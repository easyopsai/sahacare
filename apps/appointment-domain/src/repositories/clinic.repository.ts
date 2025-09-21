/**
 * Clinic Repository for SahaCare Niger Healthcare Platform
 * 
 * Handles clinic data operations with bilingual name support, operating hours
 * management, and Niger regional healthcare context for multi-clinic rollout.
 * 
 * @fileoverview Clinic repository with bilingual support and Niger healthcare context
 * @version 1.0.0
 * @since 2025-08-31
 * @compliance Niger healthcare facility licensing and operational requirements
 * @bilingual Full French/Hausa support for clinic information
 * @regional Niger 8-region healthcare facility organization
 */

import { Pool, PoolClient } from 'pg';
import { 
    Clinic,
    NigerRegion,
    HealthcareService,
    OperatingHours,
    ClinicStatus,
    ClinicSearchCriteria,
    HealthcareServiceType,
    StaffQualification
} from '@sahacare/shared-types';

/**
 * Clinic creation request interface for repository operations.
 */
export interface CreateClinicRequest {
    name: string;
    nameHausa?: string;
    primaryLanguage: 'hausa' | 'french';
    address: string;
    region: NigerRegion;
    phoneNumber: string;
    services: Omit<HealthcareService, 'service_id'>[];
    operatingHours: OperatingHours;
    coordinates?: {
        latitude: number;
        longitude: number;
    };
    emergencyContact?: string;
    capacity: {
        dailyPatientLimit: number;
        concurrentAppointmentSlots: number;
        waitingRoomCapacity: number;
        emergencyBedCapacity?: number;
    };
}

/**
 * Clinic update request interface.
 */
export interface UpdateClinicRequest {
    name?: string;
    nameHausa?: string;
    primaryLanguage?: 'hausa' | 'french';
    address?: string;
    phoneNumber?: string;
    services?: HealthcareService[];
    operatingHours?: OperatingHours;
    coordinates?: {
        latitude: number;
        longitude: number;
    };
    emergencyContact?: string;
    capacity?: {
        dailyPatientLimit: number;
        concurrentAppointmentSlots: number;
        waitingRoomCapacity: number;
        emergencyBedCapacity?: number;
    };
    status?: ClinicStatus;
}

/**
 * Clinic availability calculation result.
 */
export interface ClinicAvailability {
    clinicId: string;
    date: Date;
    totalSlots: number;
    availableSlots: number;
    bookedSlots: number;
    operatingHours: {
        isOpen: boolean;
        openTime?: string;
        closeTime?: string;
    };
    culturalEvents: Array<{
        name: string;
        impactsOperations: boolean;
    }>;
}

/**
 * Clinic repository interface defining data access operations.
 */
export interface IClinicRepository {
    // Core CRUD operations
    create(request: CreateClinicRequest): Promise<Clinic>;
    findById(id: string): Promise<Clinic | null>;
    update(id: string, request: UpdateClinicRequest): Promise<Clinic>;
    delete(id: string): Promise<boolean>;
    
    // Search and filtering
    search(criteria: ClinicSearchCriteria): Promise<Clinic[]>;
    findByRegion(region: NigerRegion): Promise<Clinic[]>;
    findActiveClinicsByServices(services: HealthcareServiceType[]): Promise<Clinic[]>;
    
    // Availability and scheduling
    calculateAvailability(clinicId: string, date: Date): Promise<ClinicAvailability>;
    findClinicsWithAvailability(date: Date, serviceType?: HealthcareServiceType): Promise<Clinic[]>;
    
    // Bilingual support
    getClinicName(clinicId: string, language: 'hausa' | 'french'): Promise<string>;
    
    // Multi-clinic management
    activateClinic(clinicId: string): Promise<boolean>;
    deactivateClinic(clinicId: string, reason?: string): Promise<boolean>;
}

/**
 * Clinic repository implementation with bilingual support and Niger healthcare context.
 */
export class ClinicRepository implements IClinicRepository {
    private readonly db: Pool;

    constructor(db: Pool) {
        this.db = db;
    }

    /**
     * Creates a new clinic with bilingual name support.
     */
    async create(request: CreateClinicRequest): Promise<Clinic> {
        const client = await this.db.connect();
        
        try {
            await client.query('BEGIN');

            // Validate region exists
            await this.validateRegion(request.region);

            // Insert clinic record
            const clinicQuery = `
                INSERT INTO clinics (
                    name,
                    name_hausa,
                    primary_language,
                    address,
                    region,
                    phone_number,
                    operating_hours,
                    coordinates_lat,
                    coordinates_lng,
                    emergency_contact,
                    daily_patient_limit,
                    concurrent_appointment_slots,
                    waiting_room_capacity,
                    emergency_bed_capacity,
                    status,
                    created_at,
                    updated_at
                ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, NOW(), NOW())
                RETURNING *
            `;

            const clinicValues = [
                request.name,
                request.nameHausa || null,
                request.primaryLanguage,
                request.address,
                request.region,
                request.phoneNumber,
                JSON.stringify(request.operatingHours),
                request.coordinates?.latitude || null,
                request.coordinates?.longitude || null,
                request.emergencyContact || null,
                request.capacity.dailyPatientLimit,
                request.capacity.concurrentAppointmentSlots,
                request.capacity.waitingRoomCapacity,
                request.capacity.emergencyBedCapacity || null,
                ClinicStatus.OPERATIONAL
            ];

            const clinicResult = await client.query(clinicQuery, clinicValues);
            const clinic = clinicResult.rows[0];

            // Insert clinic services
            for (const service of request.services) {
                await client.query(`
                    INSERT INTO clinic_services (
                        clinic_id, service_type, name, name_hausa, description,
                        duration_minutes, cost_xof, accepts_mobile_payment,
                        is_available, required_staff_qualifications
                    ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
                `, [
                    clinic.id,
                    service.type,
                    service.name,
                    service.nameSecondaryLanguage || null,
                    service.description || null,
                    service.durationMinutes,
                    service.costXOF || null,
                    service.acceptsMobilePayment,
                    service.isAvailable,
                    JSON.stringify(service.requiredStaffQualifications || [])
                ]);
            }

            await client.query('COMMIT');

            // Return the complete clinic with services
            return this.findById(clinic.id) as Promise<Clinic>;

        } catch (error) {
            await client.query('ROLLBACK');
            throw error;
        } finally {
            client.release();
        }
    }

    /**
     * Finds a clinic by ID with all related data.
     */
    async findById(id: string): Promise<Clinic | null> {
        const query = `
            SELECT c.*,
                   array_agg(
                       json_build_object(
                           'type', cs.service_type,
                           'name', cs.name,
                           'nameSecondaryLanguage', cs.name_hausa,
                           'description', cs.description,
                           'durationMinutes', cs.duration_minutes,
                           'costXOF', cs.cost_xof,
                           'acceptsMobilePayment', cs.accepts_mobile_payment,
                           'isAvailable', cs.is_available,
                           'requiredStaffQualifications', cs.required_staff_qualifications
                       )
                   ) FILTER (WHERE cs.clinic_id IS NOT NULL) as services
            FROM clinics c
            LEFT JOIN clinic_services cs ON c.id = cs.clinic_id
            WHERE c.id = $1 AND c.deleted_at IS NULL
            GROUP BY c.id
        `;
        
        const result = await this.db.query(query, [id]);
        
        if (result.rows.length === 0) {
            return null;
        }

        return this.mapRowToClinic(result.rows[0]);
    }

    /**
     * Updates clinic information.
     */
    async update(id: string, request: UpdateClinicRequest): Promise<Clinic> {
        const client = await this.db.connect();
        
        try {
            await client.query('BEGIN');

            // Find existing clinic
            const existingClinic = await this.findById(id);
            if (!existingClinic) {
                throw new Error('Clinic not found');
            }

            // Build dynamic update query
            const updateFields: string[] = [];
            const updateValues: any[] = [];
            let valueIndex = 1;

            if (request.name !== undefined) {
                updateFields.push(`name = $${valueIndex++}`);
                updateValues.push(request.name);
            }

            if (request.nameHausa !== undefined) {
                updateFields.push(`name_hausa = $${valueIndex++}`);
                updateValues.push(request.nameHausa);
            }

            if (request.primaryLanguage !== undefined) {
                updateFields.push(`primary_language = $${valueIndex++}`);
                updateValues.push(request.primaryLanguage);
            }

            if (request.address !== undefined) {
                updateFields.push(`address = $${valueIndex++}`);
                updateValues.push(request.address);
            }

            if (request.phoneNumber !== undefined) {
                updateFields.push(`phone_number = $${valueIndex++}`);
                updateValues.push(request.phoneNumber);
            }

            if (request.operatingHours !== undefined) {
                updateFields.push(`operating_hours = $${valueIndex++}`);
                updateValues.push(JSON.stringify(request.operatingHours));
            }

            if (request.coordinates !== undefined) {
                updateFields.push(`coordinates_lat = $${valueIndex++}`, `coordinates_lng = $${valueIndex++}`);
                updateValues.push(request.coordinates.latitude, request.coordinates.longitude);
            }

            if (request.emergencyContact !== undefined) {
                updateFields.push(`emergency_contact = $${valueIndex++}`);
                updateValues.push(request.emergencyContact);
            }

            if (request.capacity !== undefined) {
                updateFields.push(
                    `daily_patient_limit = $${valueIndex++}`,
                    `concurrent_appointment_slots = $${valueIndex++}`,
                    `waiting_room_capacity = $${valueIndex++}`
                );
                updateValues.push(
                    request.capacity.dailyPatientLimit,
                    request.capacity.concurrentAppointmentSlots,
                    request.capacity.waitingRoomCapacity
                );

                if (request.capacity.emergencyBedCapacity !== undefined) {
                    updateFields.push(`emergency_bed_capacity = $${valueIndex++}`);
                    updateValues.push(request.capacity.emergencyBedCapacity);
                }
            }

            if (request.status !== undefined) {
                updateFields.push(`status = $${valueIndex++}`);
                updateValues.push(request.status);
            }

            if (updateFields.length === 0) {
                throw new Error('No fields to update');
            }

            // Always update the updated_at timestamp
            updateFields.push(`updated_at = NOW()`);
            updateValues.push(id); // Add ID for WHERE clause

            const query = `
                UPDATE clinics 
                SET ${updateFields.join(', ')}
                WHERE id = $${valueIndex} AND deleted_at IS NULL
                RETURNING *
            `;

            const result = await client.query(query, updateValues);
            
            if (result.rows.length === 0) {
                throw new Error('Clinic not found or could not be updated');
            }

            // Update services if provided
            if (request.services !== undefined) {
                // Delete existing services
                await client.query('DELETE FROM clinic_services WHERE clinic_id = $1', [id]);
                
                // Insert new services
                for (const service of request.services) {
                    await client.query(`
                        INSERT INTO clinic_services (
                            clinic_id, service_type, name, name_hausa, description,
                            duration_minutes, cost_xof, accepts_mobile_payment,
                            is_available, required_staff_qualifications
                        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
                    `, [
                        id,
                        service.type,
                        service.name,
                        service.nameSecondaryLanguage || null,
                        service.description || null,
                        service.durationMinutes,
                        service.costXOF || null,
                        service.acceptsMobilePayment,
                        service.isAvailable,
                        JSON.stringify(service.requiredStaffQualifications || [])
                    ]);
                }
            }

            await client.query('COMMIT');

            // Return the updated clinic
            return this.findById(id) as Promise<Clinic>;

        } catch (error) {
            await client.query('ROLLBACK');
            throw error;
        } finally {
            client.release();
        }
    }

    /**
     * Soft deletes a clinic.
     */
    async delete(id: string): Promise<boolean> {
        const query = `
            UPDATE clinics 
            SET deleted_at = NOW(), updated_at = NOW(), status = 'permanently_closed'
            WHERE id = $1 AND deleted_at IS NULL
        `;
        
        const result = await this.db.query(query, [id]);
        return result.rowCount > 0;
    }

    /**
     * Searches clinics based on provided criteria.
     */
    async search(criteria: ClinicSearchCriteria): Promise<Clinic[]> {
        let query = `
            SELECT c.*,
                   array_agg(
                       json_build_object(
                           'type', cs.service_type,
                           'name', cs.name,
                           'nameSecondaryLanguage', cs.name_hausa,
                           'description', cs.description,
                           'durationMinutes', cs.duration_minutes,
                           'costXOF', cs.cost_xof,
                           'acceptsMobilePayment', cs.accepts_mobile_payment,
                           'isAvailable', cs.is_available,
                           'requiredStaffQualifications', cs.required_staff_qualifications
                       )
                   ) FILTER (WHERE cs.clinic_id IS NOT NULL) as services
            FROM clinics c
            LEFT JOIN clinic_services cs ON c.id = cs.clinic_id
            WHERE c.deleted_at IS NULL
        `;
        
        const values: any[] = [];
        const conditions: string[] = [];
        let valueIndex = 1;

        // Region filter
        if (criteria.region) {
            conditions.push(`c.region = $${valueIndex++}`);
            values.push(criteria.region);
        }

        // Status filter
        if (criteria.status) {
            conditions.push(`c.status = $${valueIndex++}`);
            values.push(criteria.status);
        }

        // Language support filter
        if (criteria.language) {
            conditions.push(`c.primary_language = $${valueIndex++}`);
            values.push(criteria.language);
        }

        // Name search (bilingual)
        if (criteria.name) {
            conditions.push(`(c.name ILIKE $${valueIndex} OR c.name_hausa ILIKE $${valueIndex})`);
            values.push(`%${criteria.name}%`);
            valueIndex++;
        }

        // Services filter
        if (criteria.services && criteria.services.length > 0) {
            conditions.push(`cs.service_type = ANY($${valueIndex++})`);
            values.push(criteria.services);
        }

        // Add conditions to query
        if (conditions.length > 0) {
            query += ` AND ${conditions.join(' AND ')}`;
        }

        query += ` GROUP BY c.id ORDER BY c.updated_at DESC`;

        // Pagination
        if (criteria.limit) {
            query += ` LIMIT $${valueIndex++}`;
            values.push(criteria.limit);
        }

        if (criteria.offset) {
            query += ` OFFSET $${valueIndex++}`;
            values.push(criteria.offset);
        }

        const result = await this.db.query(query, values);
        
        return result.rows.map(row => this.mapRowToClinic(row));
    }

    /**
     * Finds all clinics in a specific Niger region.
     */
    async findByRegion(region: NigerRegion): Promise<Clinic[]> {
        return this.search({ region });
    }

    /**
     * Finds active clinics offering specific services.
     */
    async findActiveClinicsByServices(services: HealthcareServiceType[]): Promise<Clinic[]> {
        return this.search({ 
            services, 
            status: ClinicStatus.OPERATIONAL 
        });
    }

    /**
     * Calculates clinic availability for a specific date.
     */
    async calculateAvailability(clinicId: string, date: Date): Promise<ClinicAvailability> {
        const clinic = await this.findById(clinicId);
        if (!clinic) {
            throw new Error('Clinic not found');
        }

        // Get day of week (0 = Sunday)
        const dayOfWeek = date.getDay();
        const daySchedule = clinic.operatingHours.weeklySchedule.find(
            schedule => schedule.dayOfWeek === dayOfWeek
        );

        if (!daySchedule || !daySchedule.isOpen) {
            return {
                clinicId,
                date,
                totalSlots: 0,
                availableSlots: 0,
                bookedSlots: 0,
                operatingHours: {
                    isOpen: false
                },
                culturalEvents: []
            };
        }

        // Count booked appointments for the date
        const bookedQuery = `
            SELECT COUNT(*) as booked_count
            FROM appointments 
            WHERE clinic_id = $1 AND scheduled_date = $2 AND status NOT IN ('cancelled', 'no_show')
        `;
        
        const bookedResult = await this.db.query(bookedQuery, [clinicId, date]);
        const bookedSlots = parseInt(bookedResult.rows[0].booked_count);

        const totalSlots = clinic.capacity.concurrentAppointmentSlots;
        const availableSlots = Math.max(0, totalSlots - bookedSlots);

        return {
            clinicId,
            date,
            totalSlots,
            availableSlots,
            bookedSlots,
            operatingHours: {
                isOpen: true,
                openTime: daySchedule.openTime,
                closeTime: daySchedule.closeTime
            },
            culturalEvents: [] // Would be populated from cultural calendar service
        };
    }

    /**
     * Finds clinics with availability on a specific date.
     */
    async findClinicsWithAvailability(date: Date, serviceType?: HealthcareServiceType): Promise<Clinic[]> {
        let clinics = await this.search({ status: ClinicStatus.OPERATIONAL });

        if (serviceType) {
            clinics = clinics.filter(clinic => 
                clinic.services.some(service => 
                    service.type === serviceType && service.isAvailable
                )
            );
        }

        // Filter clinics that have availability
        const availableClinics: Clinic[] = [];
        for (const clinic of clinics) {
            const availability = await this.calculateAvailability(clinic.id, date);
            if (availability.availableSlots > 0) {
                availableClinics.push(clinic);
            }
        }

        return availableClinics;
    }

    /**
     * Gets clinic name in specified language.
     */
    async getClinicName(clinicId: string, language: 'hausa' | 'french'): Promise<string> {
        const clinic = await this.findById(clinicId);
        if (!clinic) {
            throw new Error('Clinic not found');
        }

        if (language === 'hausa' && clinic.nameSecondaryLanguage) {
            return clinic.nameSecondaryLanguage;
        }

        return clinic.name;
    }

    /**
     * Activates a clinic for multi-clinic rollout.
     */
    async activateClinic(clinicId: string): Promise<boolean> {
        const query = `
            UPDATE clinics 
            SET status = 'operational', updated_at = NOW()
            WHERE id = $1 AND deleted_at IS NULL
        `;
        
        const result = await this.db.query(query, [clinicId]);
        return result.rowCount > 0;
    }

    /**
     * Deactivates a clinic with reason tracking.
     */
    async deactivateClinic(clinicId: string, reason?: string): Promise<boolean> {
        const query = `
            UPDATE clinics 
            SET status = 'temporarily_closed', updated_at = NOW(),
                deactivation_reason = $2
            WHERE id = $1 AND deleted_at IS NULL
        `;
        
        const result = await this.db.query(query, [clinicId, reason || null]);
        return result.rowCount > 0;
    }

    /**
     * Validates that a Niger region exists.
     */
    private async validateRegion(region: NigerRegion): Promise<void> {
        const query = `SELECT 1 FROM niger_regions WHERE region_code = $1`;
        const result = await this.db.query(query, [region]);
        
        if (result.rows.length === 0) {
            throw new Error(`Invalid Niger region: ${region}`);
        }
    }

    /**
     * Maps database row to Clinic interface.
     */
    private mapRowToClinic(row: any): Clinic {
        const coordinates = (row.coordinates_lat && row.coordinates_lng) ? {
            latitude: row.coordinates_lat,
            longitude: row.coordinates_lng
        } : undefined;

        const services = row.services ? row.services.filter((s: any) => s.type) : [];

        return {
            id: row.id,
            name: row.name,
            nameSecondaryLanguage: row.name_hausa,
            primaryLanguage: row.primary_language,
            address: row.address,
            region: row.region,
            phoneNumber: row.phone_number,
            services: services.map((s: any) => ({
                type: s.type,
                name: s.name,
                nameSecondaryLanguage: s.nameSecondaryLanguage,
                description: s.description,
                durationMinutes: s.durationMinutes,
                costXOF: s.costXOF,
                acceptsMobilePayment: s.acceptsMobilePayment,
                isAvailable: s.isAvailable,
                requiredStaffQualifications: JSON.parse(s.requiredStaffQualifications || '[]')
            })),
            operatingHours: JSON.parse(row.operating_hours || '{}'),
            staff: [], // Would be populated if staff management was implemented
            licenseInfo: {
                licenseNumber: row.license_number || '',
                issueDate: new Date(),
                expirationDate: new Date(),
                issuingAuthority: '',
                status: 'valid' as any,
                authorizedServices: []
            },
            status: row.status,
            createdAt: row.created_at,
            updatedAt: row.updated_at,
            coordinates,
            emergencyContact: row.emergency_contact,
            capacity: {
                dailyPatientLimit: row.daily_patient_limit,
                concurrentAppointmentSlots: row.concurrent_appointment_slots,
                waitingRoomCapacity: row.waiting_room_capacity,
                emergencyBedCapacity: row.emergency_bed_capacity
            }
        };
    }
}