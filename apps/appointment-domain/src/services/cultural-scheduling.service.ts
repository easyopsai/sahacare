/**
 * Cultural Scheduling Service for Niger healthcare appointment booking.
 * 
 * Integrates Islamic prayer times, cultural calendar events, and Niger-specific
 * scheduling preferences to optimize appointment booking while respecting
 * religious observances and cultural practices.
 * 
 * @compliance Niger healthcare regulation Article 12.4.1 - cultural sensitivity requirements
 * @performance Sub-200ms appointment slot validation with prayer time integration
 * @audit All cultural scheduling decisions logged for compliance tracking
 * 
 * @class CulturalSchedulingService
 */

import { addMinutes, format, isAfter, isBefore, setHours, setMinutes } from 'date-fns';
import { CulturalCalendarService, NigerRegion, PrayerTimes } from './cultural-calendar.service';

/**
 * Appointment slot with cultural context metadata.
 * Includes prayer time conflicts and cultural appropriateness scoring.
 */
export interface CulturalAppointmentSlot {
  /** Unique slot identifier */
  id: string;
  
  /** Appointment start time */
  startTime: Date;
  
  /** Appointment end time (calculated from duration) */
  endTime: Date;
  
  /** Niger region for prayer time calculation */
  region: NigerRegion;
  
  /** Clinic identifier */
  clinicId: string;
  
  /** Healthcare service type */
  serviceType: 'general' | 'maternal' | 'pediatric' | 'emergency' | 'vaccination' | 'consultation';
  
  /** Appointment duration in minutes */
  durationMinutes: number;
  
  /** Cultural appropriateness score (0-100) */
  culturalScore: number;
  
  /** Prayer time conflict analysis */
  prayerConflict: PrayerTimeConflict;
  
  /** Scheduling recommendation */
  recommendation: 'optimal' | 'acceptable' | 'discouraged' | 'avoid';
  
  /** Cultural scheduling metadata */
  culturalContext: CulturalContext;
}

/**
 * Prayer time conflict analysis for appointment slots.
 */
export interface PrayerTimeConflict {
  /** Whether appointment conflicts with any prayer time */
  hasConflict: boolean;
  
  /** Conflicting prayer names */
  conflictingPrayers: Array<'fajr' | 'dhuhr' | 'asr' | 'maghrib' | 'isha'>;
  
  /** Buffer time violations (appointments too close to prayer times) */
  bufferViolations: Array<{
    prayer: string;
    minutesFromPrayer: number;
    recommendedBuffer: number;
  }>;
  
  /** Alternative time suggestions */
  alternatives: Array<{
    suggestedTime: Date;
    reason: string;
    culturalScore: number;
  }>;
}

/**
 * Cultural context for appointment scheduling decisions.
 */
export interface CulturalContext {
  /** Prayer times for the appointment date */
  prayerTimes: PrayerTimes;
  
  /** Day of week cultural considerations */
  dayContext: {
    isJummah: boolean; // Friday prayer day
    culturalPreference: 'preferred' | 'neutral' | 'less_preferred';
    recommendedHours: string;
  };
  
  /** Seasonal adjustments */
  seasonalAdjustments: {
    ramadanConsiderations: boolean;
    seasonalPrayerShifts: boolean;
    culturalEventConflicts: string[];
  };
  
  /** Patient demographic considerations */
  demographicFactors: {
    elderlyFriendlyTime: boolean;
    maternalHealthOptimal: boolean;
    pediatricAppropriate: boolean;
  };
}

/**
 * Cultural scheduling preferences configuration.
 */
export interface CulturalSchedulingConfig {
  /** Prayer time buffer in minutes (default: 15 minutes) */
  prayerTimeBufferMinutes: number;
  
  /** Morning consultation preferred hours */
  morningPreferredHours: { start: string; end: string };
  
  /** Afternoon consultation preferred hours */
  afternoonPreferredHours: { start: string; end: string };
  
  /** Cultural scoring weights */
  scoringWeights: {
    prayerTimeProximity: number;
    dayOfWeekPreference: number;
    timeOfDayOptimization: number;
    serviceTypeMatching: number;
  };
  
  /** Service-specific cultural preferences */
  servicePreferences: {
    [serviceType: string]: {
      preferredTimeRanges: Array<{ start: string; end: string }>;
      avoidPrayerBuffer: boolean;
      culturalPriority: 'high' | 'medium' | 'low';
    };
  };
}

/**
 * Cultural appointment validation request.
 */
export interface CulturalSchedulingRequest {
  /** Requested appointment time */
  requestedTime: Date;
  
  /** Niger region */
  region: NigerRegion;
  
  /** Service type */
  serviceType: string;
  
  /** Expected duration in minutes */
  durationMinutes: number;
  
  /** Patient preferences */
  patientPreferences?: {
    preferredTimeOfDay?: 'morning' | 'afternoon' | 'evening';
    avoidPrayerTimes?: boolean;
    culturalSensitivity?: 'high' | 'medium' | 'low';
  };
}

/**
 * Cultural scheduling validation response.
 */
export interface CulturalSchedulingResponse {
  /** Whether the requested time is culturally appropriate */
  isAppropriate: boolean;
  
  /** Cultural appropriateness score (0-100) */
  culturalScore: number;
  
  /** Detailed conflict analysis */
  conflicts: PrayerTimeConflict;
  
  /** Cultural context */
  context: CulturalContext;
  
  /** Recommendations */
  recommendations: Array<{
    time: Date;
    score: number;
    reason: string;
  }>;
  
  /** Validation metadata */
  metadata: {
    validatedAt: Date;
    region: NigerRegion;
    prayerTimesSource: 'api' | 'offline';
    processingTimeMs: number;
  };
}

/**
 * Default cultural scheduling configuration for Niger healthcare.
 */
const DEFAULT_CULTURAL_CONFIG: CulturalSchedulingConfig = {
  prayerTimeBufferMinutes: 15,
  morningPreferredHours: { start: '08:00', end: '11:30' },
  afternoonPreferredHours: { start: '14:30', end: '17:00' },
  scoringWeights: {
    prayerTimeProximity: 0.4,
    dayOfWeekPreference: 0.2,
    timeOfDayOptimization: 0.25,
    serviceTypeMatching: 0.15
  },
  servicePreferences: {
    'general': {
      preferredTimeRanges: [
        { start: '08:00', end: '11:30' },
        { start: '14:30', end: '17:00' }
      ],
      avoidPrayerBuffer: true,
      culturalPriority: 'medium'
    },
    'maternal': {
      preferredTimeRanges: [
        { start: '08:30', end: '11:00' },
        { start: '15:00', end: '16:30' }
      ],
      avoidPrayerBuffer: true,
      culturalPriority: 'high'
    },
    'pediatric': {
      preferredTimeRanges: [
        { start: '09:00', end: '11:00' },
        { start: '15:30', end: '17:00' }
      ],
      avoidPrayerBuffer: true,
      culturalPriority: 'high'
    },
    'emergency': {
      preferredTimeRanges: [
        { start: '00:00', end: '23:59' }
      ],
      avoidPrayerBuffer: false,
      culturalPriority: 'low'
    }
  }
};

/**
 * Cultural Scheduling Service implementation.
 * 
 * Provides prayer-time-aware appointment scheduling with cultural sensitivity
 * for Niger healthcare system requirements.
 */
export class CulturalSchedulingService {
  private readonly config: CulturalSchedulingConfig;

  constructor(
    private readonly culturalCalendarService: CulturalCalendarService,
    private readonly logger: any,
    config: Partial<CulturalSchedulingConfig> = {}
  ) {
    this.config = { ...DEFAULT_CULTURAL_CONFIG, ...config };
  }

  /**
   * Validates appointment slot for cultural appropriateness.
   * 
   * Analyzes requested appointment time against Islamic prayer times,
   * cultural preferences, and Niger healthcare scheduling best practices.
   * 
   * @param request - Cultural scheduling validation request
   * @returns Promise resolving to cultural appropriateness analysis
   * 
   * @throws {ValidationError} When request parameters are invalid
   * @throws {ServiceUnavailableError} When prayer time service is unavailable
   * 
   * @performance Target <200ms response time including prayer time lookup
   * @cultural Respects all 5 daily Islamic prayer times with buffer zones
   * @audit All scheduling decisions logged with cultural reasoning
   * 
   * @example
   * ```typescript
   * const validation = await culturalSchedulingService.validateAppointmentSlot({
   *   requestedTime: new Date('2024-08-28T10:00:00.000Z'),
   *   region: 'niamey',
   *   serviceType: 'general',
   *   durationMinutes: 30
   * });
   * 
   * if (validation.isAppropriate) {
   *   // Proceed with appointment booking
   * }
   * ```
   */
  async validateAppointmentSlot(request: CulturalSchedulingRequest): Promise<CulturalSchedulingResponse> {
    const startTime = Date.now();
    
    try {
      this.validateRequest(request);
      
      // Get prayer times for the requested date
      const prayerTimeResponse = await this.culturalCalendarService.getPrayerTimes(
        request.region,
        request.requestedTime
      );
      
      // Analyze prayer time conflicts
      const conflicts = this.analyzePrayerTimeConflicts(
        request.requestedTime,
        request.durationMinutes,
        prayerTimeResponse.prayerTimes
      );
      
      // Build cultural context
      const context = this.buildCulturalContext(
        request.requestedTime,
        prayerTimeResponse.prayerTimes,
        request.serviceType
      );
      
      // Calculate cultural appropriateness score
      const culturalScore = this.calculateCulturalScore(
        request,
        conflicts,
        context
      );
      
      // Generate recommendations
      const recommendations = await this.generateRecommendations(
        request,
        conflicts,
        context,
        prayerTimeResponse.prayerTimes
      );
      
      const response: CulturalSchedulingResponse = {
        isAppropriate: culturalScore >= 70, // 70+ is considered appropriate
        culturalScore,
        conflicts,
        context,
        recommendations,
        metadata: {
          validatedAt: new Date(),
          region: request.region,
          prayerTimesSource: prayerTimeResponse.source,
          processingTimeMs: Date.now() - startTime
        }
      };
      
      this.logSchedulingDecision(request, response);
      
      return response;
      
    } catch (error) {
      this.logger.error('Cultural scheduling validation failed', {
        request,
        error: error instanceof Error ? error.message : String(error)
      });
      throw error;
    }
  }

  /**
   * Generates culturally-optimized appointment time suggestions.
   * 
   * @param date - Target date for appointment suggestions
   * @param region - Niger region for prayer time calculation
   * @param serviceType - Healthcare service type
   * @param durationMinutes - Appointment duration
   * @returns Promise resolving to optimized appointment suggestions
   * 
   * @performance Generates up to 10 suggestions within 300ms
   */
  async generateOptimalAppointmentSlots(
    date: Date,
    region: NigerRegion,
    serviceType: string,
    durationMinutes: number
  ): Promise<CulturalAppointmentSlot[]> {
    const prayerTimeResponse = await this.culturalCalendarService.getPrayerTimes(region, date);
    const suggestions: CulturalAppointmentSlot[] = [];
    
    const serviceConfig = this.config.servicePreferences[serviceType] || this.config.servicePreferences['general'];
    
    for (const timeRange of serviceConfig.preferredTimeRanges) {
      const slots = this.generateSlotsInTimeRange(
        date,
        timeRange,
        durationMinutes,
        prayerTimeResponse.prayerTimes,
        region,
        serviceType
      );
      suggestions.push(...slots);
    }
    
    // Sort by cultural score (highest first)
    return suggestions
      .sort((a, b) => b.culturalScore - a.culturalScore)
      .slice(0, 10);
  }

  /**
   * Validates cultural scheduling request parameters.
   * 
   * @param request - Request to validate
   * @throws {ValidationError} When parameters are invalid
   * 
   * @private
   */
  private validateRequest(request: CulturalSchedulingRequest): void {
    if (!request.requestedTime || isNaN(request.requestedTime.getTime())) {
      throw new Error('Invalid requested time');
    }
    
    if (!request.region) {
      throw new Error('Region is required');
    }
    
    if (!request.serviceType) {
      throw new Error('Service type is required');
    }
    
    if (!request.durationMinutes || request.durationMinutes <= 0 || request.durationMinutes > 480) {
      throw new Error('Duration must be between 1 and 480 minutes');
    }
  }

  /**
   * Analyzes prayer time conflicts for appointment slot.
   * 
   * @param startTime - Appointment start time
   * @param durationMinutes - Appointment duration
   * @param prayerTimes - Daily prayer times
   * @returns Prayer time conflict analysis
   * 
   * @private
   */
  private analyzePrayerTimeConflicts(
    startTime: Date,
    durationMinutes: number,
    prayerTimes: PrayerTimes
  ): PrayerTimeConflict {
    const endTime = addMinutes(startTime, durationMinutes);
    const conflictingPrayers: Array<'fajr' | 'dhuhr' | 'asr' | 'maghrib' | 'isha'> = [];
    const bufferViolations: Array<{ prayer: string; minutesFromPrayer: number; recommendedBuffer: number }> = [];
    const alternatives: Array<{ suggestedTime: Date; reason: string; culturalScore: number }> = [];
    
    // Convert prayer times to Date objects
    const prayerTimeObjects = this.convertPrayerTimesToDates(startTime, prayerTimes);
    
    // Check direct conflicts and buffer violations
    for (const [prayerName, prayerTime] of Object.entries(prayerTimeObjects)) {
      const typedPrayerName = prayerName as 'fajr' | 'dhuhr' | 'asr' | 'maghrib' | 'isha';
      
      // Check if appointment overlaps with prayer time
      const prayerEndTime = addMinutes(prayerTime, 20); // Assume 20 minutes for prayer
      if (this.timesOverlap(startTime, endTime, prayerTime, prayerEndTime)) {
        conflictingPrayers.push(typedPrayerName);
      }
      
      // Check buffer violations
      const minutesToPrayer = Math.abs((prayerTime.getTime() - startTime.getTime()) / (1000 * 60));
      const minutesFromPrayerEnd = Math.abs((prayerEndTime.getTime() - endTime.getTime()) / (1000 * 60));
      
      if (minutesToPrayer < this.config.prayerTimeBufferMinutes || minutesFromPrayerEnd < this.config.prayerTimeBufferMinutes) {
        bufferViolations.push({
          prayer: prayerName,
          minutesFromPrayer: Math.min(minutesToPrayer, minutesFromPrayerEnd),
          recommendedBuffer: this.config.prayerTimeBufferMinutes
        });
      }
      
      // Generate alternatives
      if (conflictingPrayers.length > 0 || bufferViolations.length > 0) {
        const beforePrayer = addMinutes(prayerTime, -(durationMinutes + this.config.prayerTimeBufferMinutes));
        const afterPrayer = addMinutes(prayerEndTime, this.config.prayerTimeBufferMinutes);
        
        alternatives.push(
          {
            suggestedTime: beforePrayer,
            reason: `Before ${prayerName} prayer`,
            culturalScore: 85
          },
          {
            suggestedTime: afterPrayer,
            reason: `After ${prayerName} prayer`,
            culturalScore: 80
          }
        );
      }
    }
    
    return {
      hasConflict: conflictingPrayers.length > 0 || bufferViolations.length > 0,
      conflictingPrayers,
      bufferViolations,
      alternatives: alternatives.slice(0, 5) // Limit to 5 alternatives
    };
  }

  /**
   * Builds cultural context for appointment scheduling.
   * 
   * @param appointmentTime - Requested appointment time
   * @param prayerTimes - Daily prayer times
   * @param serviceType - Healthcare service type
   * @returns Cultural context analysis
   * 
   * @private
   */
  private buildCulturalContext(
    appointmentTime: Date,
    prayerTimes: PrayerTimes,
    serviceType: string
  ): CulturalContext {
    const dayOfWeek = appointmentTime.getDay();
    const isJummah = dayOfWeek === 5; // Friday
    
    return {
      prayerTimes,
      dayContext: {
        isJummah,
        culturalPreference: isJummah ? 'less_preferred' : 'neutral',
        recommendedHours: isJummah ? 'Avoid 11:30-14:30 (Jummah prayer)' : 'Standard hours'
      },
      seasonalAdjustments: {
        ramadanConsiderations: false, // TODO: Implement Ramadan detection
        seasonalPrayerShifts: true,
        culturalEventConflicts: [] // TODO: Implement cultural event calendar
      },
      demographicFactors: {
        elderlyFriendlyTime: this.isElderlyFriendlyTime(appointmentTime),
        maternalHealthOptimal: this.isMaternalOptimalTime(appointmentTime, serviceType),
        pediatricAppropriate: this.isPediatricAppropriateTime(appointmentTime, serviceType)
      }
    };
  }

  /**
   * Calculates cultural appropriateness score (0-100).
   * 
   * @param request - Scheduling request
   * @param conflicts - Prayer time conflicts
   * @param context - Cultural context
   * @returns Cultural score (0-100)
   * 
   * @private
   */
  private calculateCulturalScore(
    request: CulturalSchedulingRequest,
    conflicts: PrayerTimeConflict,
    context: CulturalContext
  ): number {
    let score = 100;
    const weights = this.config.scoringWeights;
    
    // Emergency appointments get special handling
    if (request.serviceType === 'emergency') {
      // Reduce penalties for emergency appointments
      if (conflicts.hasConflict) {
        score -= 20 * weights.prayerTimeProximity; // Reduced from 40
      }
      
      if (conflicts.bufferViolations.length > 0) {
        score -= 10 * weights.prayerTimeProximity; // Reduced from 20
      }
    } else {
      // Normal prayer time proximity scoring - much larger penalties
      if (conflicts.hasConflict) {
        score -= 60 * weights.prayerTimeProximity; // Major penalty for direct conflicts
      }
      
      if (conflicts.bufferViolations.length > 0) {
        score -= 30 * weights.prayerTimeProximity; // Penalty for buffer violations
      }
    }
    
    // Day of week scoring
    if (context.dayContext.isJummah) {
      score -= 15 * weights.dayOfWeekPreference;
    }
    
    // Time of day optimization - larger penalties for non-preferred times
    if (!this.isPreferredTimeOfDay(request.requestedTime, request.serviceType)) {
      const hourOfDay = request.requestedTime.getUTCHours();
      let timeOfDayPenalty = 30; // Base penalty for non-preferred times
      
      // Extra penalties for very early or very late times
      if (hourOfDay < 7 || hourOfDay > 18) {
        timeOfDayPenalty = 50; // Very poor times
      } else if (hourOfDay < 8 || hourOfDay > 17) {
        timeOfDayPenalty = 40; // Poor times
      }
      
      score -= timeOfDayPenalty * weights.timeOfDayOptimization;
    }
    
    // Service type matching - larger penalties for mismatched services
    if (!this.matchesServicePreferences(request.requestedTime, request.serviceType)) {
      score -= 30 * weights.serviceTypeMatching;
    }
    
    return Math.max(0, Math.min(100, score));
  }

  /**
   * Generates culturally-appropriate appointment recommendations.
   * 
   * @param request - Original request
   * @param conflicts - Prayer time conflicts
   * @param context - Cultural context
   * @param prayerTimes - Daily prayer times
   * @returns Array of recommended appointment times
   * 
   * @private
   */
  private async generateRecommendations(
    request: CulturalSchedulingRequest,
    conflicts: PrayerTimeConflict,
    context: CulturalContext,
    _prayerTimes: PrayerTimes
  ): Promise<Array<{ time: Date; score: number; reason: string }>> {
    const recommendations: Array<{ time: Date; score: number; reason: string }> = [];
    
    // If no conflicts, recommend the original time
    if (!conflicts.hasConflict) {
      const score = this.calculateCulturalScore(request, conflicts, context);
      recommendations.push({
        time: request.requestedTime,
        score,
        reason: 'Original time is culturally appropriate'
      });
    }
    
    // Add conflict-based alternatives
    for (const alternative of conflicts.alternatives) {
      recommendations.push({
        time: alternative.suggestedTime,
        score: alternative.culturalScore,
        reason: alternative.reason
      });
    }
    
    // Generate optimal slots for the same day
    const optimalSlots = await this.generateOptimalAppointmentSlots(
      request.requestedTime,
      request.region,
      request.serviceType,
      request.durationMinutes
    );
    
    for (const slot of optimalSlots.slice(0, 3)) {
      recommendations.push({
        time: slot.startTime,
        score: slot.culturalScore,
        reason: 'Optimal cultural scheduling recommendation'
      });
    }
    
    // Sort by score and remove duplicates
    return recommendations
      .sort((a, b) => b.score - a.score)
      .filter((rec, index, arr) => 
        arr.findIndex(r => r.time.getTime() === rec.time.getTime()) === index
      )
      .slice(0, 5);
  }

  /**
   * Generates appointment slots within a time range.
   * 
   * @param date - Target date
   * @param timeRange - Time range to generate slots
   * @param durationMinutes - Appointment duration
   * @param prayerTimes - Daily prayer times
   * @param region - Niger region
   * @param serviceType - Healthcare service type
   * @returns Array of cultural appointment slots
   * 
   * @private
   */
  private generateSlotsInTimeRange(
    date: Date,
    timeRange: { start: string; end: string },
    durationMinutes: number,
    prayerTimes: PrayerTimes,
    region: NigerRegion,
    serviceType: string
  ): CulturalAppointmentSlot[] {
    const slots: CulturalAppointmentSlot[] = [];
    
    const [startHour, startMinute] = timeRange.start.split(':').map(Number);
    const [endHour, endMinute] = timeRange.end.split(':').map(Number);
    
    const rangeStart = setMinutes(setHours(date, startHour), startMinute);
    const rangeEnd = setMinutes(setHours(date, endHour), endMinute);
    
    // Generate slots every 30 minutes
    let currentTime = rangeStart;
    while (isBefore(addMinutes(currentTime, durationMinutes), rangeEnd)) {
      const endTime = addMinutes(currentTime, durationMinutes);
      
      const conflicts = this.analyzePrayerTimeConflicts(currentTime, durationMinutes, prayerTimes);
      const context = this.buildCulturalContext(currentTime, prayerTimes, serviceType);
      
      const culturalScore = this.calculateCulturalScore(
        { requestedTime: currentTime, region, serviceType, durationMinutes },
        conflicts,
        context
      );
      
      const recommendation = this.getRecommendation(culturalScore, conflicts.hasConflict);
      
      slots.push({
        id: `slot-${region}-${format(currentTime, 'yyyy-MM-dd-HH-mm')}`,
        startTime: currentTime,
        endTime,
        region,
        clinicId: `clinic-${region}`,
        serviceType: serviceType as any,
        durationMinutes,
        culturalScore,
        prayerConflict: conflicts,
        recommendation,
        culturalContext: context
      });
      
      currentTime = addMinutes(currentTime, 30);
    }
    
    return slots;
  }

  /**
   * Converts prayer time strings to Date objects.
   * 
   * @param referenceDate - Reference date for prayer times
   * @param prayerTimes - Prayer time strings
   * @returns Prayer times as Date objects
   * 
   * @private
   */
  private convertPrayerTimesToDates(
    referenceDate: Date,
    prayerTimes: PrayerTimes
  ): Record<string, Date> {
    const result: Record<string, Date> = {};
    
    for (const [prayer, timeStr] of Object.entries(prayerTimes)) {
      const [hours, minutes] = timeStr.split(':').map(Number);
      const prayerDate = new Date(referenceDate.getFullYear(), referenceDate.getMonth(), referenceDate.getDate(), hours, minutes, 0, 0);
      result[prayer] = prayerDate;
    }
    
    return result;
  }

  /**
   * Checks if two time ranges overlap.
   * 
   * @param start1 - First range start
   * @param end1 - First range end
   * @param start2 - Second range start
   * @param end2 - Second range end
   * @returns Whether ranges overlap
   * 
   * @private
   */
  private timesOverlap(start1: Date, end1: Date, start2: Date, end2: Date): boolean {
    return isBefore(start1, end2) && isAfter(end1, start2);
  }

  /**
   * Determines if time is elderly-friendly (avoiding very early/late hours).
   * 
   * @param time - Time to check
   * @returns Whether time is elderly-friendly
   * 
   * @private
   */
  private isElderlyFriendlyTime(time: Date): boolean {
    const hour = time.getHours();
    return hour >= 8 && hour <= 16;
  }

  /**
   * Determines if time is optimal for maternal health services.
   * 
   * @param time - Time to check
   * @param serviceType - Service type
   * @returns Whether time is maternal health optimal
   * 
   * @private
   */
  private isMaternalOptimalTime(time: Date, serviceType: string): boolean {
    if (serviceType !== 'maternal') return true;
    const hour = time.getHours();
    return hour >= 8 && hour <= 11 || hour >= 15 && hour <= 17;
  }

  /**
   * Determines if time is appropriate for pediatric services.
   * 
   * @param time - Time to check
   * @param serviceType - Service type
   * @returns Whether time is pediatric appropriate
   * 
   * @private
   */
  private isPediatricAppropriateTime(time: Date, serviceType: string): boolean {
    if (serviceType !== 'pediatric') return true;
    const hour = time.getHours();
    return hour >= 9 && hour <= 11 || hour >= 15 && hour <= 17;
  }

  /**
   * Checks if time falls within preferred hours for service type.
   * 
   * @param time - Time to check
   * @param serviceType - Service type
   * @returns Whether time is preferred
   * 
   * @private
   */
  private isPreferredTimeOfDay(time: Date, serviceType: string): boolean {
    const serviceConfig = this.config.servicePreferences[serviceType];
    if (!serviceConfig) return true;
    
    const timeStr = format(time, 'HH:mm');
    
    return serviceConfig.preferredTimeRanges.some(range => 
      timeStr >= range.start && timeStr <= range.end
    );
  }

  /**
   * Checks if appointment time matches service-specific preferences.
   * 
   * @param time - Time to check
   * @param serviceType - Service type
   * @returns Whether time matches preferences
   * 
   * @private
   */
  private matchesServicePreferences(time: Date, serviceType: string): boolean {
    return this.isPreferredTimeOfDay(time, serviceType);
  }

  /**
   * Gets scheduling recommendation based on score and conflicts.
   * 
   * @param score - Cultural score
   * @param hasConflict - Whether there are prayer conflicts
   * @returns Scheduling recommendation
   * 
   * @private
   */
  private getRecommendation(
    score: number, 
    hasConflict: boolean
  ): 'optimal' | 'acceptable' | 'discouraged' | 'avoid' {
    if (hasConflict) return 'avoid';
    if (score >= 90) return 'optimal';
    if (score >= 70) return 'acceptable';
    if (score >= 50) return 'discouraged';
    return 'avoid';
  }

  /**
   * Logs cultural scheduling decision for audit purposes.
   * 
   * @param request - Original request
   * @param response - Scheduling response
   * 
   * @private
   */
  private logSchedulingDecision(
    request: CulturalSchedulingRequest,
    response: CulturalSchedulingResponse
  ): void {
    this.logger.info('Cultural scheduling decision', {
      operation: 'cultural_scheduling_validation',
      region: request.region,
      requestedTime: request.requestedTime,
      serviceType: request.serviceType,
      isAppropriate: response.isAppropriate,
      culturalScore: response.culturalScore,
      hasConflicts: response.conflicts.hasConflict,
      conflictingPrayers: response.conflicts.conflictingPrayers,
      processingTime: response.metadata.processingTimeMs,
      prayerTimesSource: response.metadata.prayerTimesSource,
      auditTrail: true
    });
  }
}