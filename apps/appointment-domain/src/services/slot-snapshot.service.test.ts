/**
 * Unit tests for SlotSnapshotService
 * 
 * Tests Redis-based slot caching, version management, conflict resolution,
 * and performance monitoring for USSD <2s response requirements.
 * 
 * @fileoverview SlotSnapshot service unit tests with Redis caching
 * @version 1.0.0
 * @since 2025-08-31
 */

import { Pool, PoolClient } from 'pg';
import Redis from 'ioredis';
import { SlotSnapshotService } from './slot-snapshot.service';
import { SlotAvailability } from '@sahacare/shared-types';

// Mock dependencies
jest.mock('pg');
jest.mock('ioredis');

const MockedPool = Pool as jest.MockedClass<typeof Pool>;
const MockedRedis = Redis as jest.MockedClass<typeof Redis>;

describe('SlotSnapshotService', () => {
    let mockPool: jest.Mocked<Pool>;
    let mockClient: jest.Mocked<PoolClient>;
    let mockRedis: jest.Mocked<Redis>;
    let slotSnapshotService: SlotSnapshotService;

    const serviceConfig = {
        defaultTTL: 3600,
        performanceThresholdMs: 2000,
        cacheKeyPrefix: 'sahacare:slots:'
    };

    beforeEach(() => {
        jest.clearAllMocks();

        // Mock PostgreSQL
        mockClient = {
            query: jest.fn(),
            release: jest.fn(),
            on: jest.fn(),
            removeListener: jest.fn(),
            connect: jest.fn(),
            end: jest.fn()
        } as unknown as jest.Mocked<PoolClient>;

        mockPool = {
            connect: jest.fn().mockResolvedValue(mockClient),
            query: jest.fn(),
            end: jest.fn(),
            on: jest.fn(),
            removeListener: jest.fn(),
            totalCount: 10,
            idleCount: 5,
            waitingCount: 0
        } as unknown as jest.Mocked<Pool>;

        MockedPool.mockImplementation(() => mockPool);

        // Mock Redis
        mockRedis = {
            get: jest.fn(),
            set: jest.fn(),
            setex: jest.fn(),
            del: jest.fn(),
            exists: jest.fn(),
            expire: jest.fn(),
            multi: jest.fn(),
            exec: jest.fn(),
            pipeline: jest.fn(),
            hget: jest.fn(),
            hset: jest.fn(),
            hgetall: jest.fn(),
            hdel: jest.fn(),
            incr: jest.fn(),
            ping: jest.fn().mockResolvedValue('PONG'),
            disconnect: jest.fn(),
            on: jest.fn()
        } as unknown as jest.Mocked<Redis>;

        MockedRedis.mockImplementation(() => mockRedis);

        slotSnapshotService = new SlotSnapshotService(mockPool, mockRedis, serviceConfig);
    });

    describe('getAvailability', () => {
        it('should return cached availability for USSD performance', async () => {
            const clinicId = '550e8400-e29b-41d4-a716-446655440002';
            const date = '2025-09-15';

            const cachedData = JSON.stringify({
                clinicId,
                date,
                availableSlots: ['09:00', '10:00', '11:00'],
                bookedSlots: ['14:00'],
                totalSlots: 4,
                version: 1,
                cachedAt: new Date().toISOString()
            });

            mockRedis.get.mockResolvedValue(cachedData);

            const startTime = Date.now();
            const result = await slotSnapshotService.getAvailability(clinicId, date);
            const responseTime = Date.now() - startTime;

            expect(mockRedis.get).toHaveBeenCalledWith(`sahacare:slots:${clinicId}:${date}`);
            expect(result).toEqual({
                clinicId,
                date,
                availableSlots: ['09:00', '10:00', '11:00'],
                bookedSlots: ['14:00'],
                totalSlots: 4,
                version: 1,
                cachedAt: expect.any(String)
            });

            // Performance requirement: <2s for USSD
            expect(responseTime).toBeLessThan(100); // Cache should be very fast
            expect(mockPool.connect).not.toHaveBeenCalled(); // No DB query
        });

        it('should fetch from database and cache if not cached', async () => {
            const clinicId = '550e8400-e29b-41d4-a716-446655440002';
            const date = '2025-09-15';

            // No cache hit
            mockRedis.get.mockResolvedValue(null);

            // Mock database response
            const mockDbResult = {
                rows: [
                    { time_slot: '09:00', is_available: true },
                    { time_slot: '10:00', is_available: true },
                    { time_slot: '11:00', is_available: false },
                    { time_slot: '14:00', is_available: true }
                ]
            };

            mockClient.query.mockResolvedValue(mockDbResult);
            mockRedis.setex.mockResolvedValue('OK');

            const result = await slotSnapshotService.getAvailability(clinicId, date);

            expect(mockRedis.get).toHaveBeenCalledWith(`sahacare:slots:${clinicId}:${date}`);
            expect(mockClient.query).toHaveBeenCalledWith(
                expect.stringContaining('LEFT JOIN appointments'),
                [clinicId, date]
            );

            expect(result).toEqual({
                clinicId,
                date,
                availableSlots: ['09:00', '10:00', '14:00'],
                bookedSlots: ['11:00'],
                totalSlots: 4,
                version: 1,
                cachedAt: expect.any(String)
            });

            // Verify caching
            expect(mockRedis.setex).toHaveBeenCalledWith(
                `sahacare:slots:${clinicId}:${date}`,
                serviceConfig.defaultTTL,
                expect.stringContaining('"version":1')
            );

            expect(mockClient.release).toHaveBeenCalled();
        });

        it('should handle cache miss gracefully with fallback', async () => {
            const clinicId = '550e8400-e29b-41d4-a716-446655440002';
            const date = '2025-09-15';

            // Redis error
            mockRedis.get.mockRejectedValue(new Error('Redis connection failed'));

            // Database fallback
            const mockDbResult = {
                rows: [
                    { time_slot: '09:00', is_available: true },
                    { time_slot: '10:00', is_available: false }
                ]
            };

            mockClient.query.mockResolvedValue(mockDbResult);

            const result = await slotSnapshotService.getAvailability(clinicId, date);

            expect(result.availableSlots).toEqual(['09:00']);
            expect(result.bookedSlots).toEqual(['10:00']);
            expect(mockClient.release).toHaveBeenCalled();
        });
    });

    describe('checkVersion', () => {
        it('should validate slot version for conflict resolution', async () => {
            const clinicId = '550e8400-e29b-41d4-a716-446655440002';
            const date = '2025-09-15';
            const expectedVersion = 2;

            const cachedData = JSON.stringify({
                clinicId,
                date,
                version: 2,
                availableSlots: ['09:00', '10:00']
            });

            mockRedis.get.mockResolvedValue(cachedData);

            const isValid = await slotSnapshotService.checkVersion(clinicId, date, expectedVersion);

            expect(isValid).toBe(true);
            expect(mockRedis.get).toHaveBeenCalledWith(`sahacare:slots:${clinicId}:${date}`);
        });

        it('should return false for outdated version', async () => {
            const clinicId = '550e8400-e29b-41d4-a716-446655440002';
            const date = '2025-09-15';
            const expectedVersion = 1;

            const cachedData = JSON.stringify({
                clinicId,
                date,
                version: 2, // Current version is higher
                availableSlots: ['09:00']
            });

            mockRedis.get.mockResolvedValue(cachedData);

            const isValid = await slotSnapshotService.checkVersion(clinicId, date, expectedVersion);

            expect(isValid).toBe(false);
        });

        it('should handle missing cache entry', async () => {
            mockRedis.get.mockResolvedValue(null);

            const isValid = await slotSnapshotService.checkVersion(
                'clinic-id', 
                '2025-09-15', 
                1
            );

            expect(isValid).toBe(false);
        });
    });

    describe('invalidateSlot', () => {
        it('should invalidate specific slot and increment version', async () => {
            const clinicId = '550e8400-e29b-41d4-a716-446655440002';
            const date = '2025-09-15';
            const timeSlot = '09:00';

            const existingData = {
                clinicId,
                date,
                version: 1,
                availableSlots: ['09:00', '10:00'],
                bookedSlots: [],
                totalSlots: 2
            };

            mockRedis.get.mockResolvedValue(JSON.stringify(existingData));
            mockRedis.setex.mockResolvedValue('OK');

            await slotSnapshotService.invalidateSlot(clinicId, date, timeSlot);

            expect(mockRedis.setex).toHaveBeenCalledWith(
                `sahacare:slots:${clinicId}:${date}`,
                serviceConfig.defaultTTL,
                expect.stringContaining('"version":2')
            );

            // Verify slot was moved from available to booked
            const updatedData = JSON.parse(
                (mockRedis.setex as jest.Mock).mock.calls[0][2]
            );
            expect(updatedData.availableSlots).not.toContain('09:00');
            expect(updatedData.bookedSlots).toContain('09:00');
        });

        it('should handle invalidation of non-cached slot', async () => {
            mockRedis.get.mockResolvedValue(null);

            // Should not throw error
            await expect(
                slotSnapshotService.invalidateSlot('clinic-id', '2025-09-15', '09:00')
            ).resolves.not.toThrow();
        });
    });

    describe('warmCache', () => {
        it('should pre-warm cache for upcoming days', async () => {
            const clinicId = '550e8400-e29b-41d4-a716-446655440002';
            const days = 3;

            // Mock database responses for each day
            mockClient.query
                .mockResolvedValueOnce({
                    rows: [
                        { time_slot: '09:00', is_available: true },
                        { time_slot: '10:00', is_available: false }
                    ]
                })
                .mockResolvedValueOnce({
                    rows: [
                        { time_slot: '09:00', is_available: true },
                        { time_slot: '10:00', is_available: true }
                    ]
                })
                .mockResolvedValueOnce({
                    rows: [
                        { time_slot: '09:00', is_available: false },
                        { time_slot: '10:00', is_available: true }
                    ]
                });

            mockRedis.setex.mockResolvedValue('OK');

            const result = await slotSnapshotService.warmCache(clinicId, days);

            expect(result.cacheWarmed).toBe(3);
            expect(result.errors).toHaveLength(0);
            expect(mockClient.query).toHaveBeenCalledTimes(3);
            expect(mockRedis.setex).toHaveBeenCalledTimes(3);

            // Verify dates are consecutive
            const today = new Date();
            for (let i = 0; i < days; i++) {
                const expectedDate = new Date(today);
                expectedDate.setDate(today.getDate() + i);
                const dateString = expectedDate.toISOString().split('T')[0];
                
                expect(mockClient.query).toHaveBeenCalledWith(
                    expect.stringContaining('LEFT JOIN appointments'),
                    [clinicId, dateString]
                );
            }
        });

        it('should handle partial warming failures', async () => {
            const clinicId = '550e8400-e29b-41d4-a716-446655440002';
            const days = 2;

            mockClient.query
                .mockResolvedValueOnce({
                    rows: [{ time_slot: '09:00', is_available: true }]
                })
                .mockRejectedValueOnce(new Error('Database error'));

            mockRedis.setex.mockResolvedValue('OK');

            const result = await slotSnapshotService.warmCache(clinicId, days);

            expect(result.cacheWarmed).toBe(1);
            expect(result.errors).toHaveLength(1);
            expect(result.errors[0]).toContain('Database error');
        });
    });

    describe('getPerformanceMetrics', () => {
        it('should return comprehensive performance metrics', async () => {
            // Mock Redis metrics
            mockRedis.hgetall.mockResolvedValue({
                'cache_hits': '150',
                'cache_misses': '25',
                'total_requests': '175',
                'avg_response_time_ms': '45',
                'slow_responses': '2'
            });

            const metrics = await slotSnapshotService.getPerformanceMetrics();

            expect(mockRedis.hgetall).toHaveBeenCalledWith('sahacare:slots:performance');

            expect(metrics).toEqual({
                cacheHits: 150,
                cacheMisses: 25,
                totalRequests: 175,
                cacheHitRatio: expect.closeTo(0.857, 2), // 150/175
                avgResponseTimeMs: 45,
                slowResponses: 2,
                performanceThresholdMs: 2000,
                healthStatus: 'healthy'
            });
        });

        it('should handle missing performance data', async () => {
            mockRedis.hgetall.mockResolvedValue({});

            const metrics = await slotSnapshotService.getPerformanceMetrics();

            expect(metrics).toEqual({
                cacheHits: 0,
                cacheMisses: 0,
                totalRequests: 0,
                cacheHitRatio: 0,
                avgResponseTimeMs: 0,
                slowResponses: 0,
                performanceThresholdMs: 2000,
                healthStatus: 'healthy'
            });
        });

        it('should detect performance degradation', async () => {
            mockRedis.hgetall.mockResolvedValue({
                'cache_hits': '10',
                'cache_misses': '90',
                'total_requests': '100',
                'avg_response_time_ms': '2500', // Exceeds threshold
                'slow_responses': '45'
            });

            const metrics = await slotSnapshotService.getPerformanceMetrics();

            expect(metrics.healthStatus).toBe('degraded');
            expect(metrics.cacheHitRatio).toBe(0.1); // Poor cache hit ratio
        });
    });

    describe('updatePerformanceMetrics', () => {
        it('should track response times and cache performance', async () => {
            const responseTime = 1200;
            const cacheHit = true;

            mockRedis.multi.mockReturnValue({
                hincrby: jest.fn().mockReturnThis(),
                hincrbyfloat: jest.fn().mockReturnThis(),
                exec: jest.fn().mockResolvedValue([])
            } as any);

            await slotSnapshotService.updatePerformanceMetrics(responseTime, cacheHit);

            expect(mockRedis.multi).toHaveBeenCalled();
            
            const multi = mockRedis.multi();
            expect(multi.hincrby).toHaveBeenCalledWith('sahacare:slots:performance', 'cache_hits', 1);
            expect(multi.hincrby).toHaveBeenCalledWith('sahacare:slots:performance', 'total_requests', 1);
            expect(multi.exec).toHaveBeenCalled();
        });

        it('should track slow responses exceeding threshold', async () => {
            const responseTime = 2500; // Exceeds 2000ms threshold
            const cacheHit = false;

            mockRedis.multi.mockReturnValue({
                hincrby: jest.fn().mockReturnThis(),
                hincrbyfloat: jest.fn().mockReturnThis(),
                exec: jest.fn().mockResolvedValue([])
            } as any);

            await slotSnapshotService.updatePerformanceMetrics(responseTime, cacheHit);

            const multi = mockRedis.multi();
            expect(multi.hincrby).toHaveBeenCalledWith('sahacare:slots:performance', 'slow_responses', 1);
        });
    });

    describe('error handling', () => {
        it('should handle Redis connection failures gracefully', async () => {
            const clinicId = '550e8400-e29b-41d4-a716-446655440002';
            const date = '2025-09-15';

            mockRedis.get.mockRejectedValue(new Error('Redis unavailable'));
            
            // Database should still work
            mockClient.query.mockResolvedValue({
                rows: [{ time_slot: '09:00', is_available: true }]
            });

            const result = await slotSnapshotService.getAvailability(clinicId, date);

            expect(result.availableSlots).toEqual(['09:00']);
            // Should work without cache
        });

        it('should handle database failures with cached fallback', async () => {
            const clinicId = '550e8400-e29b-41d4-a716-446655440002';
            const date = '2025-09-15';

            // Cache is available
            const cachedData = JSON.stringify({
                clinicId,
                date,
                availableSlots: ['09:00'],
                version: 1
            });

            mockRedis.get.mockResolvedValue(cachedData);

            const result = await slotSnapshotService.getAvailability(clinicId, date);

            expect(result.availableSlots).toEqual(['09:00']);
            // Should use cache without hitting database
            expect(mockClient.query).not.toHaveBeenCalled();
        });

        it('should handle JSON parsing errors in cache', async () => {
            mockRedis.get.mockResolvedValue('invalid json');
            
            mockClient.query.mockResolvedValue({
                rows: [{ time_slot: '09:00', is_available: true }]
            });

            const result = await slotSnapshotService.getAvailability(
                'clinic-id', 
                '2025-09-15'
            );

            expect(result.availableSlots).toEqual(['09:00']);
            // Should fallback to database
            expect(mockClient.query).toHaveBeenCalled();
        });
    });
});