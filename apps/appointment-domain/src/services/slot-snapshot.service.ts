/**
 * SlotSnapshot Caching Service for SahaCare Niger Healthcare Platform
 * 
 * Redis-based appointment availability caching service with version control
 * for conflict-free concurrent booking and sub-2s USSD response time requirements.
 * 
 * @fileoverview SlotSnapshot service for Redis-based appointment availability caching
 * @version 1.0.0
 * @since 2025-08-31
 * @compliance Niger healthcare performance requirements (<2s USSD response)
 * @performance Optimized for concurrent booking with atomic operations
 * @caching Redis-based with TTL management and version control
 */

import { Pool } from 'pg';
import Redis from 'ioredis';
import { 
    SlotSnapshot, 
    AppointmentSlot, 
    CulturalEvent,
    HealthcareServiceType 
} from '@sahacare/shared-types';

/**
 * Slot cache configuration for Redis storage.
 */
export interface SlotCacheConfig {
    defaultTTL: number; // Time to live in seconds
    maxVersionHistory: number;
    cacheKeyPrefix: string;
    performanceThresholdMs: number; // Performance monitoring threshold
}

/**
 * Cache performance metrics.
 */
export interface CachePerformanceMetrics {
    totalRequests: number;
    cacheHits: number;
    cacheMisses: number;
    averageResponseTime: number;
    p99ResponseTime: number;
    versionConflicts: number;
    cacheRegenerations: number;
}

/**
 * Slot availability update event.
 */
export interface SlotAvailabilityUpdate {
    clinicId: string;
    date: Date;
    updatedSlots: AppointmentSlot[];
    version: number;
    reason: 'booking' | 'cancellation' | 'rescheduling' | 'system_update';
}

/**
 * SlotSnapshot service interface for cache operations.
 */
export interface ISlotSnapshotService {
    // Cache operations
    generateSnapshot(clinicId: string, date: Date): Promise<SlotSnapshot>;
    getSnapshot(clinicId: string, date: Date): Promise<SlotSnapshot | null>;
    invalidateSnapshot(clinicId: string, date: Date): Promise<boolean>;
    updateSnapshot(update: SlotAvailabilityUpdate): Promise<SlotSnapshot>;
    
    // Version management
    incrementVersion(clinicId: string, date: Date): Promise<number>;
    checkVersion(clinicId: string, date: Date, expectedVersion: number): Promise<boolean>;
    
    // Performance monitoring
    getPerformanceMetrics(): Promise<CachePerformanceMetrics>;
    warmCache(clinicId: string, days: number): Promise<number>;
}

/**
 * SlotSnapshot caching service implementation with Redis and performance optimization.
 */
export class SlotSnapshotService implements ISlotSnapshotService {
    private readonly db: Pool;
    private readonly redis: Redis;
    private readonly config: SlotCacheConfig;
    private performanceMetrics: CachePerformanceMetrics;

    constructor(db: Pool, redis: Redis, config?: Partial<SlotCacheConfig>) {
        this.db = db;
        this.redis = redis;
        this.config = {
            defaultTTL: 3600, // 1 hour
            maxVersionHistory: 10,
            cacheKeyPrefix: 'sahacare:slots:',
            performanceThresholdMs: 2000, // 2 seconds for USSD requirement
            ...config
        };
        
        this.performanceMetrics = {
            totalRequests: 0,
            cacheHits: 0,
            cacheMisses: 0,
            averageResponseTime: 0,
            p99ResponseTime: 0,
            versionConflicts: 0,
            cacheRegenerations: 0
        };
    }

    /**
     * Generates a new SlotSnapshot for a clinic and date.
     */
    async generateSnapshot(clinicId: string, date: Date): Promise<SlotSnapshot> {
        const startTime = Date.now();
        
        try {
            // Get clinic information and operating hours
            const clinicQuery = `
                SELECT c.*, 
                       array_agg(
                           json_build_object(
                               'type', cs.service_type,
                               'name', cs.name,
                               'durationMinutes', cs.duration_minutes,
                               'isAvailable', cs.is_available
                           )
                       ) as services
                FROM clinics c
                LEFT JOIN clinic_services cs ON c.id = cs.clinic_id AND cs.is_available = true
                WHERE c.id = $1 AND c.status = 'operational'
                GROUP BY c.id
            `;
            
            const clinicResult = await this.db.query(clinicQuery, [clinicId]);
            
            if (clinicResult.rows.length === 0) {
                throw new Error('Clinic not found or not operational');
            }

            const clinic = clinicResult.rows[0];
            const operatingHours = JSON.parse(clinic.operating_hours || '{}');

            // Check if clinic is open on this date
            const dayOfWeek = date.getDay();
            const daySchedule = operatingHours.weeklySchedule?.find((s: any) => s.dayOfWeek === dayOfWeek);
            
            if (!daySchedule || !daySchedule.isOpen) {
                return this.createEmptySnapshot(clinicId, date, 'Clinic closed');
            }

            // Get existing appointments for the date
            const appointmentsQuery = `
                SELECT scheduled_time, estimated_duration_minutes, status
                FROM appointments 
                WHERE clinic_id = $1 AND scheduled_date = $2 
                AND status NOT IN ('cancelled', 'no_show')
                ORDER BY scheduled_time
            `;
            
            const appointmentsResult = await this.db.query(appointmentsQuery, [clinicId, date]);
            const existingAppointments = appointmentsResult.rows;

            // Generate available slots
            const availableSlots = this.generateAvailableSlots(
                daySchedule,
                existingAppointments,
                clinic.services,
                clinic.concurrent_appointment_slots
            );

            // Get cultural events for the date
            const culturalEvents = await this.getCulturalEventsForDate(date);

            // Get current version
            const version = await this.getCurrentVersion(clinicId, date);

            // Create snapshot
            const snapshot: SlotSnapshot = {
                id: `snapshot_${clinicId}_${date.toISOString().split('T')[0]}_v${version}`,
                clinicId,
                snapshotDate: date,
                version,
                availableSlots,
                totalCapacity: clinic.concurrent_appointment_slots,
                reservedSlots: existingAppointments.length,
                expiresAt: new Date(Date.now() + this.config.defaultTTL * 1000),
                updatedAt: new Date(),
                generatedBy: 'system',
                culturalEvents
            };

            // Store in Redis
            await this.storeSnapshotInCache(snapshot);

            // Store in database for persistence
            await this.storeSnapshotInDatabase(snapshot);

            // Update performance metrics
            const responseTime = Date.now() - startTime;
            this.updatePerformanceMetrics(false, responseTime); // Cache miss since we generated new

            return snapshot;

        } catch (error) {
            const responseTime = Date.now() - startTime;
            this.updatePerformanceMetrics(false, responseTime);
            throw error;
        }
    }

    /**
     * Retrieves SlotSnapshot from cache or generates new one if not found.
     */
    async getSnapshot(clinicId: string, date: Date): Promise<SlotSnapshot | null> {
        const startTime = Date.now();
        
        try {
            this.performanceMetrics.totalRequests++;

            // Try to get from Redis cache first
            const cacheKey = this.getCacheKey(clinicId, date);
            const cachedData = await this.redis.get(cacheKey);

            if (cachedData) {
                const snapshot = JSON.parse(cachedData) as SlotSnapshot;
                
                // Check if snapshot is still valid
                if (new Date(snapshot.expiresAt) > new Date()) {
                    const responseTime = Date.now() - startTime;
                    this.updatePerformanceMetrics(true, responseTime);
                    return snapshot;
                }
            }

            // Cache miss or expired - try database
            const dbSnapshot = await this.getSnapshotFromDatabase(clinicId, date);
            
            if (dbSnapshot && new Date(dbSnapshot.expiresAt) > new Date()) {
                // Restore to cache
                await this.storeSnapshotInCache(dbSnapshot);
                const responseTime = Date.now() - startTime;
                this.updatePerformanceMetrics(false, responseTime);
                return dbSnapshot;
            }

            // Need to generate new snapshot
            const newSnapshot = await this.generateSnapshot(clinicId, date);
            const responseTime = Date.now() - startTime;
            this.updatePerformanceMetrics(false, responseTime);
            
            return newSnapshot;

        } catch (error) {
            const responseTime = Date.now() - startTime;
            this.updatePerformanceMetrics(false, responseTime);
            throw error;
        }
    }

    /**
     * Invalidates SlotSnapshot from cache and database.
     */
    async invalidateSnapshot(clinicId: string, date: Date): Promise<boolean> {
        const cacheKey = this.getCacheKey(clinicId, date);
        
        // Remove from Redis
        await this.redis.del(cacheKey);
        
        // Mark as expired in database
        const query = `
            UPDATE slot_snapshots 
            SET expires_at = NOW()
            WHERE clinic_id = $1 AND snapshot_date = $2
        `;
        
        const result = await this.db.query(query, [clinicId, date]);
        
        return result.rowCount > 0;
    }

    /**
     * Updates SlotSnapshot based on availability changes.
     */
    async updateSnapshot(update: SlotAvailabilityUpdate): Promise<SlotSnapshot> {
        // Invalidate current snapshot
        await this.invalidateSnapshot(update.clinicId, update.date);
        
        // Generate new snapshot with updated data
        const newSnapshot = await this.generateSnapshot(update.clinicId, update.date);
        
        // Increment version
        newSnapshot.version = await this.incrementVersion(update.clinicId, update.date);
        
        return newSnapshot;
    }

    /**
     * Increments version number for a clinic/date combination.
     */
    async incrementVersion(clinicId: string, date: Date): Promise<number> {
        const versionKey = `${this.config.cacheKeyPrefix}version:${clinicId}:${date.toISOString().split('T')[0]}`;
        
        return await this.redis.incr(versionKey);
    }

    /**
     * Checks if the expected version matches current version.
     */
    async checkVersion(clinicId: string, date: Date, expectedVersion: number): Promise<boolean> {
        const currentVersion = await this.getCurrentVersion(clinicId, date);
        
        if (currentVersion !== expectedVersion) {
            this.performanceMetrics.versionConflicts++;
            return false;
        }
        
        return true;
    }

    /**
     * Gets current performance metrics.
     */
    async getPerformanceMetrics(): Promise<CachePerformanceMetrics> {
        return { ...this.performanceMetrics };
    }

    /**
     * Warms cache by pre-generating snapshots for upcoming days.
     */
    async warmCache(clinicId: string, days: number): Promise<number> {
        let warmedCount = 0;
        const today = new Date();
        
        for (let i = 0; i < days; i++) {
            const date = new Date(today);
            date.setDate(today.getDate() + i);
            
            try {
                await this.generateSnapshot(clinicId, date);
                warmedCount++;
            } catch (error) {
                console.error(`Failed to warm cache for ${clinicId} on ${date}:`, error);
            }
        }
        
        return warmedCount;
    }

    /**
     * Gets current version for a clinic/date combination.
     */
    private async getCurrentVersion(clinicId: string, date: Date): Promise<number> {
        const versionKey = `${this.config.cacheKeyPrefix}version:${clinicId}:${date.toISOString().split('T')[0]}`;
        const version = await this.redis.get(versionKey);
        
        return version ? parseInt(version) : 1;
    }

    /**
     * Generates cache key for a clinic and date.
     */
    private getCacheKey(clinicId: string, date: Date): string {
        return `${this.config.cacheKeyPrefix}${clinicId}:${date.toISOString().split('T')[0]}`;
    }

    /**
     * Stores snapshot in Redis cache.
     */
    private async storeSnapshotInCache(snapshot: SlotSnapshot): Promise<void> {
        const cacheKey = this.getCacheKey(snapshot.clinicId, snapshot.snapshotDate);
        const ttl = Math.floor((new Date(snapshot.expiresAt).getTime() - Date.now()) / 1000);
        
        if (ttl > 0) {
            await this.redis.setex(cacheKey, ttl, JSON.stringify(snapshot));
        }
    }

    /**
     * Stores snapshot in database for persistence.
     */
    private async storeSnapshotInDatabase(snapshot: SlotSnapshot): Promise<void> {
        const query = `
            INSERT INTO slot_snapshots (
                id, clinic_id, snapshot_date, version, total_capacity, reserved_slots,
                expires_at, generated_by, cultural_events, available_slots, created_at, updated_at
            ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, NOW(), NOW())
            ON CONFLICT (clinic_id, snapshot_date, version) 
            DO UPDATE SET 
                total_capacity = EXCLUDED.total_capacity,
                reserved_slots = EXCLUDED.reserved_slots,
                expires_at = EXCLUDED.expires_at,
                available_slots = EXCLUDED.available_slots,
                updated_at = NOW()
        `;

        await this.db.query(query, [
            snapshot.id,
            snapshot.clinicId,
            snapshot.snapshotDate,
            snapshot.version,
            snapshot.totalCapacity,
            snapshot.reservedSlots,
            snapshot.expiresAt,
            snapshot.generatedBy,
            JSON.stringify(snapshot.culturalEvents),
            JSON.stringify(snapshot.availableSlots)
        ]);
    }

    /**
     * Gets snapshot from database.
     */
    private async getSnapshotFromDatabase(clinicId: string, date: Date): Promise<SlotSnapshot | null> {
        const query = `
            SELECT * FROM slot_snapshots 
            WHERE clinic_id = $1 AND snapshot_date = $2 
            ORDER BY version DESC 
            LIMIT 1
        `;
        
        const result = await this.db.query(query, [clinicId, date]);
        
        if (result.rows.length === 0) {
            return null;
        }

        const row = result.rows[0];
        return {
            id: row.id,
            clinicId: row.clinic_id,
            snapshotDate: row.snapshot_date,
            version: row.version,
            availableSlots: JSON.parse(row.available_slots || '[]'),
            totalCapacity: row.total_capacity,
            reservedSlots: row.reserved_slots,
            expiresAt: row.expires_at,
            updatedAt: row.updated_at,
            generatedBy: row.generated_by,
            culturalEvents: JSON.parse(row.cultural_events || '[]')
        };
    }

    /**
     * Creates empty snapshot for when clinic is closed.
     */
    private createEmptySnapshot(clinicId: string, date: Date, reason: string): SlotSnapshot {
        return {
            id: `empty_${clinicId}_${date.toISOString().split('T')[0]}`,
            clinicId,
            snapshotDate: date,
            version: 1,
            availableSlots: [],
            totalCapacity: 0,
            reservedSlots: 0,
            expiresAt: new Date(Date.now() + this.config.defaultTTL * 1000),
            updatedAt: new Date(),
            generatedBy: `system_${reason}`,
            culturalEvents: []
        };
    }

    /**
     * Generates available time slots based on operating hours and existing appointments.
     */
    private generateAvailableSlots(
        daySchedule: any, 
        existingAppointments: any[], 
        services: any[], 
        totalCapacity: number
    ): AppointmentSlot[] {
        const slots: AppointmentSlot[] = [];
        
        if (!daySchedule.openTime || !daySchedule.closeTime) {
            return slots;
        }

        const [openHour, openMinute] = daySchedule.openTime.split(':').map(Number);
        const [closeHour, closeMinute] = daySchedule.closeTime.split(':').map(Number);
        
        const slotDuration = 30; // 30-minute slots
        
        for (let hour = openHour; hour < closeHour; hour++) {
            for (let minute = 0; minute < 60; minute += slotDuration) {
                // Don't create slots that would extend past closing time
                const slotEndHour = minute + slotDuration >= 60 ? hour + 1 : hour;
                const slotEndMinute = (minute + slotDuration) % 60;
                
                if (slotEndHour > closeHour || (slotEndHour === closeHour && slotEndMinute > closeMinute)) {
                    break;
                }

                const slotTime = `${hour.toString().padStart(2, '0')}:${minute.toString().padStart(2, '0')}`;
                const slotEndTime = `${slotEndHour.toString().padStart(2, '0')}:${slotEndMinute.toString().padStart(2, '0')}`;
                
                // Check if slot conflicts with existing appointments
                const conflictsWithAppointment = existingAppointments.some(apt => {
                    const aptStart = apt.scheduled_time;
                    const aptDuration = apt.estimated_duration_minutes || 30;
                    const [aptHour, aptMinute] = aptStart.split(':').map(Number);
                    const aptEndMinute = aptMinute + aptDuration;
                    const aptEndHour = aptHour + Math.floor(aptEndMinute / 60);
                    const aptEndMinuteFinal = aptEndMinute % 60;
                    const aptEndTime = `${aptEndHour.toString().padStart(2, '0')}:${aptEndMinuteFinal.toString().padStart(2, '0')}`;
                    
                    return (slotTime < aptEndTime && slotEndTime > aptStart);
                });

                if (!conflictsWithAppointment) {
                    slots.push({
                        clinicId: '', // Will be set by caller
                        date: new Date(), // Will be set by caller
                        startTime: slotTime,
                        endTime: slotEndTime,
                        availableServices: services.map(s => s.type).filter(Boolean),
                        isAvailable: true,
                        prayerTimeConflict: false, // Would be calculated based on prayer times
                        capacity: 1,
                        currentBookings: 0
                    });
                }
            }
        }

        return slots;
    }

    /**
     * Gets cultural events that might affect the given date.
     */
    private async getCulturalEventsForDate(date: Date): Promise<CulturalEvent[]> {
        // This would integrate with cultural calendar service
        // For now, returning empty array
        return [];
    }

    /**
     * Updates performance metrics.
     */
    private updatePerformanceMetrics(cacheHit: boolean, responseTime: number): void {
        this.performanceMetrics.totalRequests++;
        
        if (cacheHit) {
            this.performanceMetrics.cacheHits++;
        } else {
            this.performanceMetrics.cacheMisses++;
        }

        // Update response time metrics (simplified moving average)
        const totalRequests = this.performanceMetrics.totalRequests;
        this.performanceMetrics.averageResponseTime = 
            ((this.performanceMetrics.averageResponseTime * (totalRequests - 1)) + responseTime) / totalRequests;

        // Update p99 (simplified - would use proper percentile calculation in production)
        if (responseTime > this.performanceMetrics.p99ResponseTime) {
            this.performanceMetrics.p99ResponseTime = responseTime;
        }

        // Check performance threshold
        if (responseTime > this.config.performanceThresholdMs) {
            console.warn(`SlotSnapshot service response time exceeded threshold: ${responseTime}ms`);
        }
    }
}