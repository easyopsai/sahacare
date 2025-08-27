/**
 * Appointment data caching for SahaCare Niger Healthcare Platform.
 * 
 * Provides high-performance caching for appointment availability, booking
 * workflows, and scheduling data with Niger-specific optimizations for
 * USSD *99# appointment booking and cultural calendar considerations.
 * 
 * @fileoverview Appointment caching with Niger cultural calendar integration
 * @version 1.0.0
 * @since 2025-08-23
 * @compliance Niger healthcare scheduling and cultural considerations
 * @performance 2G network optimized appointment availability caching
 * @cultural Islamic calendar, prayer times, and Ramadan scheduling
 */

import { RedisCacheManager, CacheOperationResult } from './redis-manager';

/**
 * Appointment availability slot.
 */
export interface AppointmentSlot {
  /** Time slot (24-hour format) */
  time: string;
  
  /** Slot availability status */
  available: boolean;
  
  /** Healthcare provider details */
  provider: {
    id: string;
    name: string;
    title: string;
    specialization: string;
    languagesSpoken: string[];
  };
  
  /** Consultation fee in XOF */
  consultationFeeXOF: number;
  
  /** Estimated appointment duration */
  durationMinutes: number;
  
  /** Cultural considerations */
  culturalNotes?: {
    avoidsPrayerTime: boolean;
    ramadanAdjusted: boolean;
    culturallyAppropriate: boolean;
  };
}

/**
 * Daily appointment availability for a clinic.
 */
export interface DailyAvailability {
  /** Date (YYYY-MM-DD format) */
  date: string;
  
  /** Clinic information */
  clinic: {
    id: string;
    name: string;
    frenchName: string;
    hausaName: string;
  };
  
  /** Available appointment slots */
  slots: AppointmentSlot[];
  
  /** Day-specific information */
  dayInfo: {
    /** Day of week */
    dayOfWeek: string;
    
    /** Is Islamic holiday */
    isIslamicHoliday: boolean;
    
    /** Holiday name if applicable */
    holidayName?: string;
    
    /** Prayer times for the day */
    prayerTimes: {
      fajr: string;
      dhuhr: string;
      asr: string;
      maghrib: string;
      isha: string;
    };
    
    /** Ramadan status */
    isRamadan: boolean;
    
    /** Special clinic hours */
    specialHours?: {
      open: string;
      close: string;
      reason: string;
    };
  };
  
  /** Cache metadata */
  cacheMetadata: {
    generatedAt: Date;
    expiresAt: Date;
    lastUpdated: Date;
    version: string;
  };
}

/**
 * Appointment booking context for USSD workflows.
 */
export interface AppointmentBookingContext {
  /** Booking session identifier */
  sessionId: string;
  
  /** Patient information */
  patient: {
    id: string;
    preferredName: string;
    phoneNumber: string;
    preferredLanguage: 'hausa' | 'french';
  };
  
  /** Selected appointment details */
  appointment: {
    clinicId: string;
    providerId: string;
    date: string;
    time: string;
    reason?: string;
  };
  
  /** Booking workflow state */
  workflow: {
    currentStep: string;
    stepsCompleted: string[];
    confirmationRequired: boolean;
    paymentRequired: boolean;
    paymentMethod?: string;
  };
  
  /** Cultural preferences applied */
  culturalContext: {
    language: 'hausa' | 'french';
    avoidPrayerTimes: boolean;
    preferMorningSlots: boolean;
    ramadanConsiderations: boolean;
  };
  
  /** Booking metadata */
  metadata: {
    initiatedAt: Date;
    lastUpdated: Date;
    expiresAt: Date;
    networkQuality: 'good' | 'fair' | 'poor';
    ussdMenuPath: string[];
  };
}

/**
 * Weekly availability summary for quick USSD navigation.
 */
export interface WeeklyAvailabilityOverview {
  /** Week starting date */
  weekStarting: string;
  
  /** Clinic identifier */
  clinicId: string;
  
  /** Daily summary */
  dailySummary: {
    date: string;
    dayName: string;
    totalSlots: number;
    availableSlots: number;
    isHoliday: boolean;
    recommendedForBooking: boolean;
  }[];
  
  /** Week-level insights */
  weekInsights: {
    bestDaysForBooking: string[];
    prayerTimeOptimizedSlots: number;
    ramadanAdjustedSlots: number;
    totalAvailableSlots: number;
  };
}

/**
 * Appointment cache manager for Niger healthcare scheduling.
 * 
 * Manages high-performance caching of appointment availability with
 * Niger cultural calendar integration, prayer time avoidance, and
 * USSD-optimized data structures for quick appointment booking.
 */
export class AppointmentCacheManager {
  private cacheManager: RedisCacheManager;
  private availabilityTTL: number; // in seconds
  private bookingContextTTL: number; // in seconds

  /**
   * Creates appointment cache manager instance.
   * 
   * @param cacheManager - Redis cache manager
   * @param options - Configuration options
   */
  constructor(
    cacheManager: RedisCacheManager,
    options: {
      availabilityTTL?: number;
      bookingContextTTL?: number;
    } = {}
  ) {
    this.cacheManager = cacheManager;
    this.availabilityTTL = options.availabilityTTL || 1800; // 30 minutes default
    this.bookingContextTTL = options.bookingContextTTL || 900; // 15 minutes default
  }

  /**
   * Caches daily appointment availability for a clinic.
   * 
   * @param availability - Daily availability data
   * @returns Promise resolving to cache operation result
   */
  async cacheDailyAvailability(
    availability: DailyAvailability
  ): Promise<CacheOperationResult<void>> {
    const key = `appointments:daily:${availability.clinic.id}:${availability.date}`;
    
    try {
      // Add cultural optimizations to slots
      const optimizedAvailability = await this.applyCulturalOptimizations(availability);
      
      // Compress for 2G optimization
      const serialized = JSON.stringify(optimizedAvailability);
      const compressed = await this.cacheManager['compressData'](serialized);
      
      // Cache with TTL
      await this.cacheManager['redis'].setex(key, this.availabilityTTL, compressed);
      
      // Update weekly overview
      await this.updateWeeklyOverview(availability);
      
      // Create quick lookup indices
      await this.createAvailabilityIndices(availability);
      
      return {
        success: true,
        duration: 0,
        cacheStatus: 'set',
        auditLogged: false,
        compressionRatio: serialized.length / compressed.length
      };
      
    } catch (error) {
      return {
        success: false,
        duration: 0,
        cacheStatus: 'set',
        auditLogged: true
      };
    }
  }

  /**
   * Retrieves daily appointment availability from cache.
   * 
   * @param clinicId - Clinic identifier
   * @param date - Date in YYYY-MM-DD format
   * @param language - User's preferred language for localization
   * @returns Promise resolving to daily availability
   */
  async getDailyAvailability(
    clinicId: string,
    date: string,
    language: 'hausa' | 'french' = 'hausa'
  ): Promise<CacheOperationResult<DailyAvailability | null>> {
    const key = `appointments:daily:${clinicId}:${date}`;
    
    try {
      const cachedData = await this.cacheManager['redis'].get(key);
      
      if (!cachedData) {
        return {
          success: true,
          data: null,
          duration: 0,
          cacheStatus: 'miss',
          auditLogged: false
        };
      }
      
      const decompressed = await this.cacheManager['decompressData'](cachedData);
      const availability: DailyAvailability = JSON.parse(decompressed);
      
      // Localize clinic names based on language preference
      const localizedAvailability = this.localizeAvailability(availability, language);
      
      return {
        success: true,
        data: localizedAvailability,
        duration: 0,
        cacheStatus: 'hit',
        auditLogged: false
      };
      
    } catch (error) {
      return {
        success: false,
        data: null,
        duration: 0,
        cacheStatus: 'miss',
        auditLogged: true
      };
    }
  }

  /**
   * Gets available appointment slots for USSD quick booking.
   * 
   * @param clinicId - Clinic identifier
   * @param date - Preferred date
   * @param preferences - User preferences
   * @returns Promise resolving to available slots
   */
  async getQuickBookingSlots(
    clinicId: string,
    date: string,
    preferences: {
      language: 'hausa' | 'french';
      avoidPrayerTimes: boolean;
      preferMorningSlots: boolean;
      maxFeeXOF?: number;
      providerLanguage?: 'hausa' | 'french';
    }
  ): Promise<CacheOperationResult<AppointmentSlot[]>> {
    try {
      const availabilityResult = await this.getDailyAvailability(
        clinicId, 
        date, 
        preferences.language
      );
      
      if (!availabilityResult.success || !availabilityResult.data) {
        return {
          success: true,
          data: [],
          duration: availabilityResult.duration,
          cacheStatus: 'miss',
          auditLogged: false
        };
      }
      
      let slots = availabilityResult.data.slots.filter(slot => slot.available);
      
      // Apply preference filters
      if (preferences.avoidPrayerTimes) {
        slots = this.filterPrayerTimeSlots(slots, availabilityResult.data.dayInfo.prayerTimes);
      }
      
      if (preferences.preferMorningSlots) {
        slots = slots.filter(slot => {
          const hour = parseInt(slot.time.split(':')[0]);
          return hour >= 8 && hour <= 11;
        });
      }
      
      if (preferences.maxFeeXOF) {
        slots = slots.filter(slot => slot.consultationFeeXOF <= preferences.maxFeeXOF!);
      }
      
      if (preferences.providerLanguage) {
        slots = slots.filter(slot => 
          slot.provider.languagesSpoken.includes(preferences.providerLanguage!)
        );
      }
      
      // Sort by cultural appropriateness and time
      slots.sort((a, b) => {
        // Prioritize culturally optimized slots
        if (a.culturalNotes?.culturallyAppropriate && !b.culturalNotes?.culturallyAppropriate) {
          return -1;
        }
        if (!a.culturalNotes?.culturallyAppropriate && b.culturalNotes?.culturallyAppropriate) {
          return 1;
        }
        
        // Then sort by time
        return a.time.localeCompare(b.time);
      });
      
      // Limit to top 5 for USSD display
      const limitedSlots = slots.slice(0, 5);
      
      return {
        success: true,
        data: limitedSlots,
        duration: availabilityResult.duration,
        cacheStatus: 'hit',
        auditLogged: false
      };
      
    } catch (error) {
      return {
        success: false,
        data: [],
        duration: 0,
        cacheStatus: 'miss',
        auditLogged: true
      };
    }
  }

  /**
   * Caches appointment booking context during USSD workflow.
   * 
   * @param context - Booking context data
   * @returns Promise resolving to cache operation result
   */
  async cacheBookingContext(
    context: AppointmentBookingContext
  ): Promise<CacheOperationResult<void>> {
    const key = `booking:context:${context.sessionId}`;
    
    try {
      const serialized = JSON.stringify(context);
      const compressed = await this.cacheManager['compressData'](serialized);
      
      await this.cacheManager['redis'].setex(key, this.bookingContextTTL, compressed);
      
      // Also cache by phone number for recovery
      const phoneKey = `booking:phone:${this.hashPhoneNumber(context.patient.phoneNumber)}`;
      await this.cacheManager['redis'].setex(phoneKey, this.bookingContextTTL, context.sessionId);
      
      return {
        success: true,
        duration: 0,
        cacheStatus: 'set',
        auditLogged: false,
        compressionRatio: serialized.length / compressed.length
      };
      
    } catch (error) {
      return {
        success: false,
        duration: 0,
        cacheStatus: 'set',
        auditLogged: true
      };
    }
  }

  /**
   * Retrieves appointment booking context from cache.
   * 
   * @param sessionId - Booking session identifier
   * @returns Promise resolving to booking context
   */
  async getBookingContext(
    sessionId: string
  ): Promise<CacheOperationResult<AppointmentBookingContext | null>> {
    const key = `booking:context:${sessionId}`;
    
    try {
      const cachedData = await this.cacheManager['redis'].get(key);
      
      if (!cachedData) {
        return {
          success: true,
          data: null,
          duration: 0,
          cacheStatus: 'miss',
          auditLogged: false
        };
      }
      
      const decompressed = await this.cacheManager['decompressData'](cachedData);
      const context: AppointmentBookingContext = JSON.parse(decompressed);
      
      return {
        success: true,
        data: context,
        duration: 0,
        cacheStatus: 'hit',
        auditLogged: false
      };
      
    } catch (error) {
      return {
        success: false,
        data: null,
        duration: 0,
        cacheStatus: 'miss',
        auditLogged: true
      };
    }
  }

  /**
   * Gets weekly availability overview for USSD navigation.
   * 
   * @param clinicId - Clinic identifier
   * @param weekStarting - Week starting date (Monday)
   * @returns Promise resolving to weekly overview
   */
  async getWeeklyOverview(
    clinicId: string,
    weekStarting: string
  ): Promise<CacheOperationResult<WeeklyAvailabilityOverview | null>> {
    const key = `appointments:weekly:${clinicId}:${weekStarting}`;
    
    try {
      const cachedData = await this.cacheManager['redis'].get(key);
      
      if (!cachedData) {
        return {
          success: true,
          data: null,
          duration: 0,
          cacheStatus: 'miss',
          auditLogged: false
        };
      }
      
      const overview: WeeklyAvailabilityOverview = JSON.parse(cachedData);
      
      return {
        success: true,
        data: overview,
        duration: 0,
        cacheStatus: 'hit',
        auditLogged: false
      };
      
    } catch (error) {
      return {
        success: false,
        data: null,
        duration: 0,
        cacheStatus: 'miss',
        auditLogged: true
      };
    }
  }

  /**
   * Reserves appointment slot temporarily during booking process.
   * 
   * @param clinicId - Clinic identifier
   * @param date - Appointment date
   * @param time - Appointment time
   * @param sessionId - Booking session ID
   * @param reservationDuration - Reservation duration in seconds
   * @returns Promise resolving to reservation result
   */
  async reserveAppointmentSlot(
    clinicId: string,
    date: string,
    time: string,
    sessionId: string,
    reservationDuration: number = 300 // 5 minutes default
  ): Promise<CacheOperationResult<{ reserved: boolean; expiresAt: Date }>> {
    const reservationKey = `appointment:reservation:${clinicId}:${date}:${time}`;
    
    try {
      // Check if slot is already reserved
      const existingReservation = await this.cacheManager['redis'].get(reservationKey);
      
      if (existingReservation && existingReservation !== sessionId) {
        return {
          success: true,
          data: { reserved: false, expiresAt: new Date() },
          duration: 0,
          cacheStatus: 'hit',
          auditLogged: false
        };
      }
      
      // Create reservation
      const expiresAt = new Date(Date.now() + reservationDuration * 1000);
      await this.cacheManager['redis'].setex(reservationKey, reservationDuration, sessionId);
      
      return {
        success: true,
        data: { reserved: true, expiresAt },
        duration: 0,
        cacheStatus: 'set',
        auditLogged: false
      };
      
    } catch (error) {
      return {
        success: false,
        data: { reserved: false, expiresAt: new Date() },
        duration: 0,
        cacheStatus: 'set',
        auditLogged: true
      };
    }
  }

  /**
   * Invalidates appointment cache data for a clinic and date range.
   * 
   * @param clinicId - Clinic identifier
   * @param dateFrom - Start date (optional)
   * @param dateTo - End date (optional)
   * @returns Promise resolving to number of invalidated keys
   */
  async invalidateAppointmentCache(
    clinicId: string,
    dateFrom?: string,
    dateTo?: string
  ): Promise<number> {
    let pattern: string;
    
    if (dateFrom && dateTo) {
      // For date ranges, we need to invalidate specific dates
      const dates = this.generateDateRange(dateFrom, dateTo);
      let totalInvalidated = 0;
      
      for (const date of dates) {
        const count = await this.cacheManager.invalidateCache(`appointments:daily:${clinicId}:${date}`);
        totalInvalidated += count;
      }
      
      return totalInvalidated;
    } else {
      // Invalidate all appointment data for clinic
      pattern = `appointments:*:${clinicId}:*`;
      return await this.cacheManager.invalidateCache(pattern);
    }
  }

  /**
   * Applies cultural optimizations to appointment availability.
   * 
   * @private
   */
  private async applyCulturalOptimizations(
    availability: DailyAvailability
  ): Promise<DailyAvailability> {
    const optimized = { ...availability };
    
    optimized.slots = optimized.slots.map(slot => {
      const culturalNotes = {
        avoidsPrayerTime: !this.conflictsWithPrayerTime(slot.time, availability.dayInfo.prayerTimes),
        ramadanAdjusted: availability.dayInfo.isRamadan ? this.isRamadanAppropriate(slot.time) : true,
        culturallyAppropriate: true
      };
      
      culturalNotes.culturallyAppropriate = 
        culturalNotes.avoidsPrayerTime && culturalNotes.ramadanAdjusted;
      
      return {
        ...slot,
        culturalNotes
      };
    });
    
    return optimized;
  }

  /**
   * Localizes availability data based on language preference.
   * 
   * @private
   */
  private localizeAvailability(
    availability: DailyAvailability,
    language: 'hausa' | 'french'
  ): DailyAvailability {
    const localized = { ...availability };
    
    // Localize clinic name
    localized.clinic.name = language === 'hausa' 
      ? availability.clinic.hausaName || availability.clinic.frenchName
      : availability.clinic.frenchName;
    
    return localized;
  }

  /**
   * Filters out appointment slots that conflict with prayer times.
   * 
   * @private
   */
  private filterPrayerTimeSlots(
    slots: AppointmentSlot[],
    prayerTimes: DailyAvailability['dayInfo']['prayerTimes']
  ): AppointmentSlot[] {
    return slots.filter(slot => !this.conflictsWithPrayerTime(slot.time, prayerTimes));
  }

  /**
   * Checks if appointment time conflicts with prayer times.
   * 
   * @private
   */
  private conflictsWithPrayerTime(
    appointmentTime: string,
    prayerTimes: DailyAvailability['dayInfo']['prayerTimes']
  ): boolean {
    const appointmentMinutes = this.timeToMinutes(appointmentTime);
    const prayerTimesInMinutes = Object.values(prayerTimes).map(this.timeToMinutes);
    
    // Check if appointment time is within 30 minutes of any prayer time
    return prayerTimesInMinutes.some(prayerMinutes => 
      Math.abs(appointmentMinutes - prayerMinutes) <= 30
    );
  }

  /**
   * Checks if appointment time is appropriate during Ramadan.
   * 
   * @private
   */
  private isRamadanAppropriate(appointmentTime: string): boolean {
    const hour = parseInt(appointmentTime.split(':')[0]);
    
    // During Ramadan, avoid afternoon hours (14:00-17:00) when people may be tired from fasting
    return !(hour >= 14 && hour < 17);
  }

  /**
   * Converts time string to minutes for comparison.
   * 
   * @private
   */
  private timeToMinutes(timeString: string): number {
    const [hours, minutes] = timeString.split(':').map(Number);
    return hours * 60 + minutes;
  }

  /**
   * Updates weekly availability overview.
   * 
   * @private
   */
  private async updateWeeklyOverview(availability: DailyAvailability): Promise<void> {
    // Get week starting date (Monday)
    const date = new Date(availability.date);
    const weekStarting = this.getWeekStartingDate(date);
    const weekKey = `appointments:weekly:${availability.clinic.id}:${weekStarting}`;
    
    try {
      // Get existing overview or create new one
      let overview: WeeklyAvailabilityOverview;
      const existingData = await this.cacheManager['redis'].get(weekKey);
      
      if (existingData) {
        overview = JSON.parse(existingData);
      } else {
        overview = {
          weekStarting,
          clinicId: availability.clinic.id,
          dailySummary: [],
          weekInsights: {
            bestDaysForBooking: [],
            prayerTimeOptimizedSlots: 0,
            ramadanAdjustedSlots: 0,
            totalAvailableSlots: 0
          }
        };
      }
      
      // Update daily summary for this date
      const dayIndex = overview.dailySummary.findIndex(day => day.date === availability.date);
      const availableSlots = availability.slots.filter(slot => slot.available).length;
      const culturallyOptimizedSlots = availability.slots.filter(slot => 
        slot.available && slot.culturalNotes?.culturallyAppropriate
      ).length;
      
      const daySummary = {
        date: availability.date,
        dayName: date.toLocaleDateString('en-US', { weekday: 'long' }),
        totalSlots: availability.slots.length,
        availableSlots,
        isHoliday: availability.dayInfo.isIslamicHoliday,
        recommendedForBooking: culturallyOptimizedSlots >= 3
      };
      
      if (dayIndex >= 0) {
        overview.dailySummary[dayIndex] = daySummary;
      } else {
        overview.dailySummary.push(daySummary);
      }
      
      // Update week insights
      overview.weekInsights.totalAvailableSlots = overview.dailySummary.reduce(
        (sum, day) => sum + day.availableSlots, 0
      );
      
      overview.weekInsights.bestDaysForBooking = overview.dailySummary
        .filter(day => day.recommendedForBooking && !day.isHoliday)
        .map(day => day.date)
        .slice(0, 3);
      
      // Cache updated overview
      await this.cacheManager['redis'].setex(weekKey, this.availabilityTTL * 2, JSON.stringify(overview));
      
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : String(error);
      console.warn('Failed to update weekly overview:', errorMessage);
    }
  }

  /**
   * Creates availability indices for quick lookup.
   * 
   * @private
   */
  private async createAvailabilityIndices(availability: DailyAvailability): Promise<void> {
    try {
      // Create provider availability index
      for (const slot of availability.slots) {
        if (slot.available) {
          const providerKey = `availability:provider:${slot.provider.id}:${availability.date}`;
          const providerSlots = await this.cacheManager['redis'].get(providerKey) || '[]';
          const slots = JSON.parse(providerSlots);
          
          slots.push({
            time: slot.time,
            clinicId: availability.clinic.id,
            fee: slot.consultationFeeXOF
          });
          
          await this.cacheManager['redis'].setex(providerKey, this.availabilityTTL, JSON.stringify(slots));
        }
      }
      
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : String(error);
      console.warn('Failed to create availability indices:', errorMessage);
    }
  }

  /**
   * Gets week starting date (Monday).
   * 
   * @private
   */
  private getWeekStartingDate(date: Date): string {
    const monday = new Date(date);
    const dayOfWeek = monday.getDay();
    const diff = dayOfWeek === 0 ? -6 : 1 - dayOfWeek; // Adjust for Sunday being 0
    monday.setDate(monday.getDate() + diff);
    return monday.toISOString().split('T')[0];
  }

  /**
   * Generates date range array.
   * 
   * @private
   */
  private generateDateRange(startDate: string, endDate: string): string[] {
    const dates: string[] = [];
    const current = new Date(startDate);
    const end = new Date(endDate);
    
    while (current <= end) {
      dates.push(current.toISOString().split('T')[0]);
      current.setDate(current.getDate() + 1);
    }
    
    return dates;
  }

  /**
   * Hashes phone number for privacy.
   * 
   * @private
   */
  private hashPhoneNumber(phoneNumber: string): string {
    const crypto = require('crypto');
    return crypto
      .createHash('sha256')
      .update(phoneNumber + 'appointment-booking-salt')
      .digest('hex')
      .substring(0, 16);
  }
}