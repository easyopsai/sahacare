/**
 * Comprehensive test suite for Cultural Scheduling Service.
 * 
 * Tests prayer time integration, cultural scoring, appointment validation,
 * and Niger-specific scheduling recommendations with mock Islamic calendar data.
 */

import { CulturalSchedulingService } from '../cultural-scheduling.service';
import type { NigerRegion } from '../cultural-calendar.service';

// Mock dependencies
const mockCulturalCalendarService = {
  getPrayerTimes: jest.fn()
};

const mockLogger = {
  info: jest.fn(),
  warn: jest.fn(),
  error: jest.fn(),
  debug: jest.fn()
};

describe('CulturalSchedulingService', () => {
  let service: CulturalSchedulingService;

  beforeEach(() => {
    jest.clearAllMocks();
    service = new CulturalSchedulingService(
      mockCulturalCalendarService as any,
      mockLogger
    );
  });

  describe('validateAppointmentSlot', () => {
    const testDate = new Date('2024-08-28T10:00:00.000Z');
    const mockPrayerTimes = {
      fajr: '05:45',
      dhuhr: '13:15',
      asr: '16:30',
      maghrib: '19:15',
      isha: '20:30'
    };

    beforeEach(() => {
      mockCulturalCalendarService.getPrayerTimes.mockResolvedValue({
        location: 'niamey',
        date: '2024-08-28',
        prayerTimes: mockPrayerTimes,
        source: 'api',
        cached: false
      });
    });

    it('should approve appointment outside prayer times with high score', async () => {
      // Arrange
      const request = {
        requestedTime: new Date('2024-08-28T10:00:00.000Z'), // 10:00 AM - safe time
        region: 'niamey' as const,
        serviceType: 'general',
        durationMinutes: 30
      };

      // Act
      const result = await service.validateAppointmentSlot(request);

      // Assert
      expect(result.isAppropriate).toBe(true);
      expect(result.culturalScore).toBeGreaterThan(70);
      expect(result.conflicts.hasConflict).toBe(false);
      expect(result.conflicts.conflictingPrayers).toHaveLength(0);
      expect(mockLogger.info).toHaveBeenCalledWith(
        'Cultural scheduling decision',
        expect.objectContaining({
          operation: 'cultural_scheduling_validation',
          isAppropriate: true,
          hasConflicts: false
        })
      );
    });

    it('should reject appointment conflicting with Dhuhr prayer', async () => {
      // Arrange
      const request = {
        requestedTime: new Date('2024-08-28T13:10:00.000Z'), // 13:10 - conflicts with Dhuhr (13:15)
        region: 'niamey' as const,
        serviceType: 'general',
        durationMinutes: 30
      };

      // Act
      const result = await service.validateAppointmentSlot(request);

      // Assert
      expect(result.isAppropriate).toBe(false);
      expect(result.conflicts.hasConflict).toBe(true);
      expect(result.conflicts.bufferViolations).toContainEqual(
        expect.objectContaining({
          prayer: 'dhuhr',
          recommendedBuffer: 15
        })
      );
      expect(result.recommendations).toContain(
        expect.objectContaining({
          reason: expect.stringContaining('dhuhr')
        })
      );
    });

    it('should handle buffer violations near prayer times', async () => {
      // Arrange
      const request = {
        requestedTime: new Date('2024-08-28T13:05:00.000Z'), // 13:05 - within 15min buffer of Dhuhr
        region: 'niamey' as const,
        serviceType: 'general',
        durationMinutes: 15
      };

      // Act
      const result = await service.validateAppointmentSlot(request);

      // Assert
      expect(result.conflicts.hasConflict).toBe(true);
      expect(result.conflicts.bufferViolations).toContainEqual(
        expect.objectContaining({
          prayer: 'dhuhr',
          minutesFromPrayer: expect.any(Number),
          recommendedBuffer: 15
        })
      );
      expect(result.culturalScore).toBeLessThan(70);
    });

    it('should provide alternative appointment suggestions', async () => {
      // Arrange
      const request = {
        requestedTime: new Date('2024-08-28T13:15:00.000Z'), // Exact Dhuhr time
        region: 'niamey' as const,
        serviceType: 'general',
        durationMinutes: 30
      };

      // Act
      const result = await service.validateAppointmentSlot(request);

      // Assert
      expect(result.conflicts.alternatives).toContainEqual(
        expect.objectContaining({
          reason: 'Before dhuhr prayer',
          culturalScore: 85
        })
      );
      expect(result.conflicts.alternatives).toContainEqual(
        expect.objectContaining({
          reason: 'After dhuhr prayer',
          culturalScore: 80
        })
      );
      expect(result.recommendations).toContain(
        expect.objectContaining({
          reason: expect.stringContaining('dhuhr')
        })
      );
    });

    it('should handle Friday (Jummah) cultural considerations', async () => {
      // Arrange
      const fridayRequest = {
        requestedTime: new Date('2024-08-30T12:00:00.000Z'), // Friday noon
        region: 'niamey' as const,
        serviceType: 'general',
        durationMinutes: 30
      };

      // Act
      const result = await service.validateAppointmentSlot(fridayRequest);

      // Assert
      expect(result.context.dayContext.isJummah).toBe(true);
      expect(result.context.dayContext.culturalPreference).toBe('less_preferred');
      expect(result.context.dayContext.recommendedHours).toContain('Jummah');
      expect(result.culturalScore).toBeLessThan(85); // Reduced score for Friday
    });

    it('should optimize for maternal health service timing', async () => {
      // Arrange
      const maternalRequest = {
        requestedTime: new Date('2024-08-28T09:00:00.000Z'), // 9:00 AM - optimal for maternal
        region: 'niamey' as const,
        serviceType: 'maternal',
        durationMinutes: 45
      };

      // Act
      const result = await service.validateAppointmentSlot(maternalRequest);

      // Assert
      expect(result.context.demographicFactors.maternalHealthOptimal).toBe(true);
      expect(result.culturalScore).toBeGreaterThan(80);
      expect(result.isAppropriate).toBe(true);
    });

    it('should optimize for pediatric service timing', async () => {
      // Arrange
      const pediatricRequest = {
        requestedTime: new Date('2024-08-28T15:30:00.000Z'), // 3:30 PM - good for children
        region: 'niamey' as const,
        serviceType: 'pediatric',
        durationMinutes: 20
      };

      // Act
      const result = await service.validateAppointmentSlot(pediatricRequest);

      // Assert
      expect(result.context.demographicFactors.pediatricAppropriate).toBe(true);
      expect(result.culturalScore).toBeGreaterThan(75);
    });

    it('should allow emergency appointments regardless of prayer times', async () => {
      // Arrange
      const emergencyRequest = {
        requestedTime: new Date('2024-08-28T13:15:00.000Z'), // Exact Dhuhr time
        region: 'niamey' as const,
        serviceType: 'emergency',
        durationMinutes: 60
      };

      // Act
      const result = await service.validateAppointmentSlot(emergencyRequest);

      // Assert
      // Emergency should still score reasonably well despite conflicts
      expect(result.culturalScore).toBeGreaterThan(50);
      expect(result.isAppropriate).toBe(false); // Still flagged but with context
    });

    it('should validate request parameters', async () => {
      // Test invalid requested time
      await expect(service.validateAppointmentSlot({
        requestedTime: new Date('invalid'),
        region: 'niamey',
        serviceType: 'general',
        durationMinutes: 30
      })).rejects.toThrow('Invalid requested time');

      // Test missing region
      await expect(service.validateAppointmentSlot({
        requestedTime: testDate,
        region: '' as any,
        serviceType: 'general',
        durationMinutes: 30
      })).rejects.toThrow('Region is required');

      // Test invalid duration
      await expect(service.validateAppointmentSlot({
        requestedTime: testDate,
        region: 'niamey',
        serviceType: 'general',
        durationMinutes: 600 // Too long
      })).rejects.toThrow('Duration must be between 1 and 480 minutes');
    });

    it('should handle prayer time service failures gracefully', async () => {
      // Arrange
      mockCulturalCalendarService.getPrayerTimes.mockRejectedValueOnce(
        new Error('Prayer time service unavailable')
      );

      const request = {
        requestedTime: testDate,
        region: 'niamey' as const,
        serviceType: 'general',
        durationMinutes: 30
      };

      // Act & Assert
      await expect(service.validateAppointmentSlot(request))
        .rejects
        .toThrow('Prayer time service unavailable');

      expect(mockLogger.error).toHaveBeenCalledWith(
        'Cultural scheduling validation failed',
        expect.objectContaining({
          request,
          error: 'Prayer time service unavailable'
        })
      );
    });

    it('should include performance metadata', async () => {
      // Arrange
      const request = {
        requestedTime: testDate,
        region: 'niamey' as const,
        serviceType: 'general',
        durationMinutes: 30
      };

      // Act
      const result = await service.validateAppointmentSlot(request);

      // Assert
      expect(result.metadata).toEqual({
        validatedAt: expect.any(Date),
        region: 'niamey',
        prayerTimesSource: 'api',
        processingTimeMs: expect.any(Number)
      });
      expect(result.metadata.processingTimeMs).toBeLessThan(1000); // Should be fast
    });
  });

  describe('generateOptimalAppointmentSlots', () => {
    const testDate = new Date('2024-08-28T00:00:00.000Z');
    const mockPrayerTimes = {
      fajr: '05:45',
      dhuhr: '13:15',
      asr: '16:30',
      maghrib: '19:15',
      isha: '20:30'
    };

    beforeEach(() => {
      mockCulturalCalendarService.getPrayerTimes.mockResolvedValue({
        location: 'niamey',
        date: '2024-08-28',
        prayerTimes: mockPrayerTimes,
        source: 'api',
        cached: false
      });
    });

    it('should generate optimal morning and afternoon slots', async () => {
      // Act
      const slots = await service.generateOptimalAppointmentSlots(
        testDate,
        'niamey',
        'general',
        30
      );

      // Assert
      expect(slots).toHaveLength(10); // Limited to 10 suggestions
      expect(slots[0].culturalScore).toBeGreaterThanOrEqual(slots[1].culturalScore); // Sorted by score
      
      // Should have morning slots (8:00-11:30)
      const morningSlots = slots.filter(slot => 
        slot.startTime.getHours() >= 8 && slot.startTime.getHours() < 12
      );
      expect(morningSlots.length).toBeGreaterThan(0);

      // Should have afternoon slots (14:30-17:00)
      const afternoonSlots = slots.filter(slot => 
        slot.startTime.getHours() >= 14 && slot.startTime.getHours() < 17
      );
      expect(afternoonSlots.length).toBeGreaterThan(0);
    });

    it('should generate service-specific optimal slots for maternal health', async () => {
      // Act
      const slots = await service.generateOptimalAppointmentSlots(
        testDate,
        'niamey',
        'maternal',
        45
      );

      // Assert
      expect(slots.length).toBeGreaterThan(0);
      
      // Maternal slots should be in optimal hours (8:30-11:00, 15:00-16:30)
      const optimalSlots = slots.filter(slot => {
        const hour = slot.startTime.getHours();
        const minute = slot.startTime.getMinutes();
        return (hour >= 8 && (hour < 11 || (hour === 11 && minute === 0))) ||
               (hour >= 15 && hour < 17);
      });
      
      expect(optimalSlots.length).toBeGreaterThan(0);
      expect(slots.every(slot => slot.serviceType === 'maternal')).toBe(true);
    });

    it('should generate culturally-scored slots with proper metadata', async () => {
      // Act
      const slots = await service.generateOptimalAppointmentSlots(
        testDate,
        'niamey',
        'general',
        30
      );

      // Assert
      slots.forEach(slot => {
        expect(slot).toMatchObject({
          id: expect.stringMatching(/^slot-niamey-\d{4}-\d{2}-\d{2}-\d{2}-\d{2}$/),
          startTime: expect.any(Date),
          endTime: expect.any(Date),
          region: 'niamey',
          clinicId: 'clinic-niamey',
          serviceType: 'general',
          durationMinutes: 30,
          culturalScore: expect.any(Number),
          prayerConflict: expect.objectContaining({
            hasConflict: expect.any(Boolean),
            conflictingPrayers: expect.any(Array),
            bufferViolations: expect.any(Array),
            alternatives: expect.any(Array)
          }),
          recommendation: expect.stringMatching(/^(optimal|acceptable|discouraged|avoid)$/),
          culturalContext: expect.objectContaining({
            prayerTimes: mockPrayerTimes,
            dayContext: expect.any(Object),
            seasonalAdjustments: expect.any(Object),
            demographicFactors: expect.any(Object)
          })
        });
        
        expect(slot.culturalScore).toBeGreaterThanOrEqual(0);
        expect(slot.culturalScore).toBeLessThanOrEqual(100);
      });
    });

    it('should avoid slots conflicting with prayer times', async () => {
      // Act
      const slots = await service.generateOptimalAppointmentSlots(
        testDate,
        'niamey',
        'general',
        60 // Longer duration increases conflict probability
      );

      // Assert
      const conflictingSlots = slots.filter(slot => slot.prayerConflict.hasConflict);
      const nonConflictingSlots = slots.filter(slot => !slot.prayerConflict.hasConflict);
      
      // Non-conflicting slots should have higher scores
      if (nonConflictingSlots.length > 0 && conflictingSlots.length > 0) {
        expect(nonConflictingSlots[0].culturalScore)
          .toBeGreaterThan(conflictingSlots[0].culturalScore);
      }
    });
  });

  describe('Cultural Scoring Algorithm', () => {
    const mockPrayerTimes = {
      fajr: '05:45',
      dhuhr: '13:15',
      asr: '16:30',
      maghrib: '19:15',
      isha: '20:30'
    };

    beforeEach(() => {
      mockCulturalCalendarService.getPrayerTimes.mockResolvedValue({
        location: 'niamey',
        date: '2024-08-28',
        prayerTimes: mockPrayerTimes,
        source: 'api',
        cached: false
      });
    });

    it('should score optimal times above 90', async () => {
      // Arrange - Perfect time: 10:00 AM, no conflicts, preferred service hours
      const request = {
        requestedTime: new Date('2024-08-28T10:00:00.000Z'),
        region: 'niamey' as const,
        serviceType: 'general',
        durationMinutes: 30
      };

      // Act
      const result = await service.validateAppointmentSlot(request);

      // Assert
      expect(result.culturalScore).toBeGreaterThan(90);
      expect(result.recommendations.length).toBeGreaterThan(0);
    });

    it('should score acceptable times between 70-90', async () => {
      // Arrange - Good but not perfect time
      const request = {
        requestedTime: new Date('2024-08-28T11:45:00.000Z'), // Late morning
        region: 'niamey' as const,
        serviceType: 'general',
        durationMinutes: 30
      };

      // Act
      const result = await service.validateAppointmentSlot(request);

      // Assert
      expect(result.culturalScore).toBeGreaterThanOrEqual(70);
      expect(result.culturalScore).toBeLessThan(90);
    });

    it('should score discouraged times between 50-70', async () => {
      // Arrange - Suboptimal time (very early)
      const request = {
        requestedTime: new Date('2024-08-28T07:00:00.000Z'), // 7 AM - early
        region: 'niamey' as const,
        serviceType: 'general',
        durationMinutes: 30
      };

      // Act
      const result = await service.validateAppointmentSlot(request);

      // Assert
      expect(result.culturalScore).toBeGreaterThanOrEqual(50);
      expect(result.culturalScore).toBeLessThan(70);
    });

    it('should score avoided times below 50', async () => {
      // Arrange - Bad time (conflicts with prayer)
      const request = {
        requestedTime: new Date('2024-08-28T13:15:00.000Z'), // Dhuhr prayer time
        region: 'niamey' as const,
        serviceType: 'general',
        durationMinutes: 30
      };

      // Act
      const result = await service.validateAppointmentSlot(request);

      // Assert
      expect(result.culturalScore).toBeLessThan(50);
    });
  });

  describe('Performance Requirements', () => {
    const mockPrayerTimes = {
      fajr: '05:45',
      dhuhr: '13:15',
      asr: '16:30',
      maghrib: '19:15',
      isha: '20:30'
    };

    beforeEach(() => {
      mockCulturalCalendarService.getPrayerTimes.mockResolvedValue({
        location: 'niamey',
        date: '2024-08-28',
        prayerTimes: mockPrayerTimes,
        source: 'cached',
        cached: true
      });
    });

    it('should validate appointments within 200ms target', async () => {
      // Arrange
      const testDate = new Date('2024-08-28T10:00:00.000Z');
      const request = {
        requestedTime: testDate,
        region: 'niamey' as const,
        serviceType: 'general',
        durationMinutes: 30
      };

      // Act
      const startTime = Date.now();
      const result = await service.validateAppointmentSlot(request);
      const duration = Date.now() - startTime;

      // Assert
      expect(duration).toBeLessThan(200);
      expect(result.metadata.processingTimeMs).toBeLessThan(200);
    });

    it('should generate optimal slots within 300ms target', async () => {
      // Act
      const testDate = new Date('2024-08-28T10:00:00.000Z');
      const startTime = Date.now();
      const slots = await service.generateOptimalAppointmentSlots(
        testDate,
        'niamey',
        'general',
        30
      );
      const duration = Date.now() - startTime;

      // Assert
      expect(duration).toBeLessThan(300);
      expect(slots.length).toBeLessThanOrEqual(10); // Performance constraint
    });

    it('should handle concurrent validation requests efficiently', async () => {
      // Arrange
      const testDate = new Date('2024-08-28T10:00:00.000Z');
      const requests = Array(5).fill(null).map((_, index) => ({
        requestedTime: new Date(testDate.getTime() + index * 60 * 60 * 1000), // Hourly intervals
        region: 'niamey' as const,
        serviceType: 'general',
        durationMinutes: 30
      }));

      // Act
      const startTime = Date.now();
      const results = await Promise.all(
        requests.map(req => service.validateAppointmentSlot(req))
      );
      const duration = Date.now() - startTime;

      // Assert
      expect(results).toHaveLength(5);
      expect(duration).toBeLessThan(1000); // All 5 requests within 1 second
      results.forEach(result => {
        expect(result.metadata.processingTimeMs).toBeLessThan(300);
      });
    });
  });

  describe('Niger Regional Integration', () => {
    it('should handle all Niger regions correctly', async () => {
      const regions: NigerRegion[] = ['niamey', 'maradi', 'zinder', 'tahoua', 'agadez', 'diffa', 'dosso', 'tillaberi'];
      const mockPrayerTimes = {
        fajr: '05:45',
        dhuhr: '13:15',
        asr: '16:30',
        maghrib: '19:15',
        isha: '20:30'
      };

      for (const region of regions) {
        // Arrange
        mockCulturalCalendarService.getPrayerTimes.mockResolvedValueOnce({
          location: region,
          date: '2024-08-28',
          prayerTimes: mockPrayerTimes,
          source: 'api',
          cached: false
        });

        const request = {
          requestedTime: new Date('2024-08-28T10:00:00.000Z'),
          region: region as any,
          serviceType: 'general',
          durationMinutes: 30
        };

        // Act
        const result = await service.validateAppointmentSlot(request);

        // Assert
        expect(result.metadata.region).toBe(region);
        expect(result.isAppropriate).toBe(true);
      }
    });
  });

  describe('Error Handling and Resilience', () => {
    it('should handle invalid prayer time data gracefully', async () => {
      // Arrange
      mockCulturalCalendarService.getPrayerTimes.mockResolvedValueOnce({
        location: 'niamey',
        date: '2024-08-28',
        prayerTimes: null, // Invalid data
        source: 'offline',
        cached: false
      });

      const request = {
        requestedTime: new Date('2024-08-28T10:00:00.000Z'),
        region: 'niamey' as const,
        serviceType: 'general',
        durationMinutes: 30
      };

      // Act & Assert
      await expect(service.validateAppointmentSlot(request))
        .rejects
        .toThrow();
    });

    it('should provide meaningful error messages for validation failures', async () => {
      const invalidRequests = [
        {
          requestedTime: null as any,
          region: 'niamey' as const,
          serviceType: 'general',
          durationMinutes: 30,
          expectedError: 'Invalid requested time'
        },
        {
          requestedTime: new Date(),
          region: null as any,
          serviceType: 'general',
          durationMinutes: 30,
          expectedError: 'Region is required'
        },
        {
          requestedTime: new Date(),
          region: 'niamey' as const,
          serviceType: '',
          durationMinutes: 30,
          expectedError: 'Service type is required'
        }
      ];

      for (const { expectedError, ...request } of invalidRequests) {
        await expect(service.validateAppointmentSlot(request))
          .rejects
          .toThrow(expectedError);
      }
    });
  });
});