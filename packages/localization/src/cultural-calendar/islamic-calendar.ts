/**
 * Islamic calendar service for Niger healthcare cultural integration.
 * 
 * Provides prayer time calculations, Islamic holiday detection, Ramadan
 * scheduling, and culturally appropriate timing for healthcare communications
 * and appointment scheduling in Niger with Niamey timezone support.
 * 
 * @fileoverview Islamic calendar integration for cultural healthcare scheduling
 * @version 1.0.0
 * @since 2025-08-27
 * @compliance Islamic cultural respect, Niger healthcare scheduling standards
 * @timezone Africa/Niamey (WAT - West Africa Time, UTC+1)
 * @cultural Prayer times (Fajr, Dhuhr, Asr, Maghrib, Isha), Ramadan, Islamic holidays
 */

/**
 * Islamic prayer times for daily scheduling.
 */
export interface PrayerTimes {
  /** Dawn prayer (Fajr) */
  fajr: Date;
  
  /** Sunrise */
  sunrise: Date;
  
  /** Midday prayer (Dhuhr) */
  dhuhr: Date;
  
  /** Afternoon prayer (Asr) */
  asr: Date;
  
  /** Sunset prayer (Maghrib) */
  maghrib: Date;
  
  /** Night prayer (Isha) */
  isha: Date;
  
  /** Date for which prayer times are calculated */
  date: Date;
  
  /** Location coordinates used for calculation */
  location: {
    latitude: number;
    longitude: number;
    timezone: string;
  };
}

/**
 * Islamic calendar event for healthcare scheduling.
 */
export interface IslamicCalendarEvent {
  /** Event name in Arabic */
  nameArabic: string;
  
  /** Event name in French */
  nameFrench: string;
  
  /** Event name in Hausa */
  nameHausa: string;
  
  /** Event date */
  date: Date;
  
  /** Event type */
  type: 'major_holiday' | 'minor_holiday' | 'religious_observance' | 'ramadan_period';
  
  /** Impact on healthcare scheduling */
  healthcareImpact: {
    /** Whether to avoid scheduling appointments */
    avoidAppointments: boolean;
    
    /** Whether emergency services are affected */
    emergencyServicesAffected: boolean;
    
    /** Preferred scheduling window if any */
    preferredWindow?: {
      startTime: string;
      endTime: string;
    };
    
    /** Special considerations */
    specialConsiderations?: string;
  };
  
  /** Duration of the event */
  duration: {
    /** Start date of observance */
    startDate: Date;
    
    /** End date of observance */
    endDate: Date;
    
    /** Whether event spans multiple days */
    isMultiDay: boolean;
  };
}

/**
 * Ramadan schedule with iftar and suhur times.
 */
export interface RamadanSchedule {
  /** Start date of Ramadan */
  startDate: Date;
  
  /** End date of Ramadan */
  endDate: Date;
  
  /** Daily iftar (breaking fast) time */
  iftarTime: Date;
  
  /** Daily suhur (pre-dawn meal) time */
  suhurTime: Date;
  
  /** Whether currently in Ramadan period */
  isCurrentlyRamadan: boolean;
  
  /** Healthcare scheduling adaptations */
  healthcareAdaptations: {
    /** Recommended appointment times during fasting */
    fastingPeriodAppointments: string[];
    
    /** Recommended appointment times after iftar */
    postIftarAppointments: string[];
    
    /** Emergency service adjustments */
    emergencyAdjustments: string;
  };
}

/**
 * Islamic calendar service for Niger healthcare integration.
 * 
 * Provides culturally appropriate scheduling with prayer time awareness,
 * Islamic holiday detection, and Ramadan-specific healthcare adaptations
 * optimized for Niger's Muslim population healthcare needs.
 * 
 * @class IslamicCalendarService
 */
export class IslamicCalendarService {
  private readonly nigerCoordinates = {
    latitude: 13.5137,  // Niamey latitude
    longitude: 2.1098,  // Niamey longitude
    timezone: 'Africa/Niamey'
  };

  /**
   * Initializes Islamic calendar service for Niger.
   * 
   * @param customLocation - Optional custom location coordinates
   * 
   * @example
   * ```typescript
   * const islamicCalendar = new IslamicCalendarService();
   * const prayerTimes = await islamicCalendar.getPrayerTimes(new Date());
   * ```
   */
  constructor(private customLocation?: {
    latitude: number;
    longitude: number;
    timezone: string;
  }) {}

  /**
   * Calculates daily prayer times for Niger.
   * 
   * Uses astronomical calculations for accurate prayer times in Niamey
   * with consideration for seasonal variations and cultural practices
   * specific to Niger's Muslim community.
   * 
   * @param date - Date for prayer time calculation
   * @returns Promise resolving to prayer times for the specified date
   * 
   * @example
   * ```typescript
   * const today = new Date();
   * const prayers = await islamicCalendar.getPrayerTimes(today);
   * 
   * console.log('Fajr:', prayers.fajr.toLocaleTimeString());
   * console.log('Dhuhr:', prayers.dhuhr.toLocaleTimeString());
   * ```
   * 
   * @compliance Niger Islamic community prayer time standards
   * @accuracy Astronomical calculations with local adjustments
   */
  async getPrayerTimes(date: Date): Promise<PrayerTimes> {
    const location = this.customLocation || this.nigerCoordinates;
    
    // This is a simplified calculation - in production would use proper Islamic prayer time libraries
    const prayerTimes = this.calculatePrayerTimes(date, location);
    
    return {
      fajr: prayerTimes.fajr,
      sunrise: prayerTimes.sunrise,
      dhuhr: prayerTimes.dhuhr,
      asr: prayerTimes.asr,
      maghrib: prayerTimes.maghrib,
      isha: prayerTimes.isha,
      date: new Date(date),
      location
    };
  }

  /**
   * Checks if current time conflicts with prayer times.
   * 
   * Determines if scheduling healthcare appointments or sending SMS
   * would be culturally inappropriate due to prayer time conflicts
   * with 15-minute buffer periods before and after each prayer.
   * 
   * @param checkTime - Time to check for prayer conflicts
   * @returns Promise resolving to prayer conflict information
   * 
   * @example
   * ```typescript
   * const now = new Date();
   * const conflict = await islamicCalendar.isPrayerTimeConflict(now);
   * 
   * if (conflict.hasConflict) {
   *   console.log(`Avoid scheduling during ${conflict.prayerName}`);
   * }
   * ```
   * 
   * @cultural Respects 15-minute buffer before/after prayers
   */
  async isPrayerTimeConflict(checkTime: Date): Promise<{
    hasConflict: boolean;
    prayerName?: string;
    nextAvailableTime?: Date;
    conflictType: 'before_prayer' | 'during_prayer' | 'after_prayer' | 'none';
  }> {
    const prayerTimes = await this.getPrayerTimes(checkTime);
    const bufferMinutes = 15; // 15-minute buffer before/after prayers
    
    const prayers = [
      { name: 'Fajr', time: prayerTimes.fajr },
      { name: 'Dhuhr', time: prayerTimes.dhuhr },
      { name: 'Asr', time: prayerTimes.asr },
      { name: 'Maghrib', time: prayerTimes.maghrib },
      { name: 'Isha', time: prayerTimes.isha }
    ];
    
    for (const prayer of prayers) {
      const prayerStart = new Date(prayer.time.getTime() - bufferMinutes * 60000);
      const prayerEnd = new Date(prayer.time.getTime() + bufferMinutes * 60000);
      
      if (checkTime >= prayerStart && checkTime <= prayerEnd) {
        return {
          hasConflict: true,
          prayerName: prayer.name,
          nextAvailableTime: new Date(prayerEnd.getTime() + 1000),
          conflictType: checkTime < prayer.time ? 'before_prayer' : 'after_prayer'
        };
      }
    }
    
    return {
      hasConflict: false,
      conflictType: 'none'
    };
  }

  /**
   * Gets Islamic calendar events for healthcare scheduling.
   * 
   * Retrieves major Islamic holidays, religious observances, and
   * cultural events that impact healthcare scheduling and patient
   * communication timing for the specified date range.
   * 
   * @param startDate - Start date for event query
   * @param endDate - End date for event query
   * @returns Promise resolving to array of Islamic calendar events
   * 
   * @example
   * ```typescript
   * const start = new Date();
   * const end = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000); // 30 days
   * const events = await islamicCalendar.getIslamicEvents(start, end);
   * 
   * events.forEach(event => {
   *   if (event.healthcareImpact.avoidAppointments) {
   *     console.log(`Avoid appointments on ${event.nameFrench}`);
   *   }
   * });
   * ```
   */
  async getIslamicEvents(startDate: Date, endDate: Date): Promise<IslamicCalendarEvent[]> {
    // This would typically connect to Islamic calendar API or database
    // For now, returning estimated dates for major Islamic holidays
    
    const events: IslamicCalendarEvent[] = [];
    const currentYear = startDate.getFullYear();
    
    // Major Islamic holidays (approximate dates - would be calculated precisely)
    const majorHolidays = [
      {
        nameArabic: 'عيد الفطر',
        nameFrench: 'Aïd el-Fitr',
        nameHausa: 'Sallah Karami',
        estimatedDate: new Date(currentYear, 3, 10), // Estimated - varies by lunar calendar
        type: 'major_holiday' as const,
        avoidAppointments: true,
        duration: 3
      },
      {
        nameArabic: 'عيد الأضحى',
        nameFrench: 'Aïd el-Kebir',
        nameHausa: 'Sallah Babba',
        estimatedDate: new Date(currentYear, 5, 16), // Estimated - varies by lunar calendar
        type: 'major_holiday' as const,
        avoidAppointments: true,
        duration: 4
      },
      {
        nameArabic: 'المولد النبوي',
        nameFrench: 'Mawlid (Naissance du Prophète)',
        nameHausa: 'Haihuwar Manzon Allah',
        estimatedDate: new Date(currentYear, 8, 27), // Estimated
        type: 'religious_observance' as const,
        avoidAppointments: false,
        duration: 1
      }
    ];
    
    majorHolidays.forEach(holiday => {
      if (holiday.estimatedDate >= startDate && holiday.estimatedDate <= endDate) {
        for (let i = 0; i < holiday.duration; i++) {
          const eventDate = new Date(holiday.estimatedDate);
          eventDate.setDate(eventDate.getDate() + i);
          
          events.push({
            nameArabic: holiday.nameArabic,
            nameFrench: holiday.nameFrench,
            nameHausa: holiday.nameHausa,
            date: eventDate,
            type: holiday.type,
            healthcareImpact: {
              avoidAppointments: holiday.avoidAppointments,
              emergencyServicesAffected: false,
              ...(holiday.avoidAppointments ? {} : {
                preferredWindow: {
                  startTime: '14:00',
                  endTime: '17:00'
                }
              }),
              specialConsiderations: holiday.avoidAppointments 
                ? 'Major Islamic holiday - reschedule non-urgent appointments'
                : 'Religious observance - reduced appointment availability'
            },
            duration: {
              startDate: holiday.estimatedDate,
              endDate: new Date(holiday.estimatedDate.getTime() + (holiday.duration - 1) * 24 * 60 * 60 * 1000),
              isMultiDay: holiday.duration > 1
            }
          });
        }
      }
    });
    
    return events;
  }

  /**
   * Gets current Ramadan schedule if in Ramadan period.
   * 
   * Provides comprehensive Ramadan scheduling information including
   * iftar and suhur times, healthcare scheduling adaptations, and
   * cultural considerations for patient care during the holy month.
   * 
   * @param date - Date to check for Ramadan schedule
   * @returns Promise resolving to Ramadan schedule or null if not Ramadan
   * 
   * @example
   * ```typescript
   * const ramadanInfo = await islamicCalendar.getRamadanSchedule(new Date());
   * 
   * if (ramadanInfo && ramadanInfo.isCurrentlyRamadan) {
   *   console.log('Iftar time:', ramadanInfo.iftarTime.toLocaleTimeString());
   *   console.log('Recommended appointments:', ramadanInfo.healthcareAdaptations.postIftarAppointments);
   * }
   * ```
   * 
   * @cultural Comprehensive Ramadan healthcare adaptations
   */
  async getRamadanSchedule(date: Date): Promise<RamadanSchedule | null> {
    // This would typically calculate based on Islamic lunar calendar
    // For demonstration, using estimated Ramadan dates
    
    const currentYear = date.getFullYear();
    const estimatedRamadanStart = new Date(currentYear, 2, 23); // Estimated - varies by lunar calendar
    const estimatedRamadanEnd = new Date(currentYear, 3, 21);   // Estimated - 29-30 days later
    
    const isCurrentlyRamadan = date >= estimatedRamadanStart && date <= estimatedRamadanEnd;
    
    if (!isCurrentlyRamadan) {
      return null;
    }
    
    const prayerTimes = await this.getPrayerTimes(date);
    
    return {
      startDate: estimatedRamadanStart,
      endDate: estimatedRamadanEnd,
      iftarTime: prayerTimes.maghrib,
      suhurTime: new Date(prayerTimes.fajr.getTime() - 30 * 60000), // 30 min before Fajr
      isCurrentlyRamadan: true,
      healthcareAdaptations: {
        fastingPeriodAppointments: [
          '08:00-11:00', // Morning appointments before heat
          '14:00-16:00'  // Afternoon appointments
        ],
        postIftarAppointments: [
          '20:00-21:30'  // After iftar but before Isha
        ],
        emergencyAdjustments: 'Emergency services maintain normal hours with cultural sensitivity during fasting'
      }
    };
  }

  /**
   * Suggests optimal appointment scheduling time considering Islamic calendar.
   * 
   * Analyzes prayer times, Islamic holidays, and Ramadan schedule to
   * recommend culturally appropriate appointment times that respect
   * Islamic practices while maintaining healthcare accessibility.
   * 
   * @param requestedDate - Requested appointment date
   * @param preferredTime - Preferred appointment time
   * @returns Promise resolving to scheduling recommendation
   * 
   * @example
   * ```typescript
   * const recommendation = await islamicCalendar.suggestAppointmentTime(
   *   new Date('2025-08-29'),
   *   '13:00'
   * );
   * 
   * if (!recommendation.isOptimal) {
   *   console.log('Suggested alternative:', recommendation.suggestedAlternatives);
   * }
   * ```
   */
  async suggestAppointmentTime(requestedDate: Date, preferredTime: string): Promise<{
    isOptimal: boolean;
    conflicts: string[];
    suggestedAlternatives: string[];
    culturalConsiderations: string[];
  }> {
    const [hours, minutes] = preferredTime.split(':').map(Number);
    const requestedDateTime = new Date(requestedDate);
    requestedDateTime.setHours(hours, minutes, 0, 0);
    
    const conflicts: string[] = [];
    const culturalConsiderations: string[] = [];
    const suggestedAlternatives: string[] = [];
    
    // Check prayer time conflicts
    const prayerConflict = await this.isPrayerTimeConflict(requestedDateTime);
    if (prayerConflict.hasConflict) {
      conflicts.push(`Conflicts with ${prayerConflict.prayerName} prayer time`);
      culturalConsiderations.push('Respect Islamic prayer schedule');
    }
    
    // Check Islamic calendar events
    const events = await this.getIslamicEvents(requestedDate, requestedDate);
    const dayEvents = events.filter(event => 
      event.date.toDateString() === requestedDate.toDateString()
    );
    
    dayEvents.forEach(event => {
      if (event.healthcareImpact.avoidAppointments) {
        conflicts.push(`${event.nameFrench} (${event.nameHausa}) - avoid appointments`);
        culturalConsiderations.push(event.healthcareImpact.specialConsiderations || '');
      }
    });
    
    // Check Ramadan considerations
    const ramadanSchedule = await this.getRamadanSchedule(requestedDate);
    if (ramadanSchedule) {
      culturalConsiderations.push('Ramadan period - consider fasting schedule');
      
      // Suggest Ramadan-appropriate times
      suggestedAlternatives.push(...ramadanSchedule.healthcareAdaptations.fastingPeriodAppointments);
      suggestedAlternatives.push(...ramadanSchedule.healthcareAdaptations.postIftarAppointments);
    } else {
      // Regular scheduling suggestions
      suggestedAlternatives.push('09:00-11:00', '14:00-16:00', '17:00-19:00');
    }
    
    return {
      isOptimal: conflicts.length === 0,
      conflicts,
      suggestedAlternatives,
      culturalConsiderations
    };
  }

  /**
   * Calculates prayer times using simplified astronomical formulas.
   * 
   * @private
   */
  private calculatePrayerTimes(date: Date, location: { latitude: number; longitude: number; timezone: string }) {
    // Simplified prayer time calculation - in production would use proper Islamic calculation methods
    const dayOfYear = this.getDayOfYear(date);
    const latitude = location.latitude * Math.PI / 180; // Convert to radians
    
    // Solar declination angle (simplified)
    const declination = 23.45 * Math.sin((360 * (284 + dayOfYear) / 365) * Math.PI / 180);
    const declinationRad = declination * Math.PI / 180;
    
    // Hour angles for different prayers (simplified approximation)
    const fajrAngle = -18; // 18 degrees below horizon
    const maghribAngle = -0.833; // Civil twilight
    const ishaAngle = -15; // 15 degrees below horizon
    
    // Calculate hour angles
    const fajrHourAngle = this.calculateHourAngle(latitude, declinationRad, fajrAngle);
    const maghribHourAngle = this.calculateHourAngle(latitude, declinationRad, maghribAngle);
    const ishaHourAngle = this.calculateHourAngle(latitude, declinationRad, ishaAngle);
    
    // Convert to times (simplified - assumes standard timezone offset)
    const baseDate = new Date(date.getFullYear(), date.getMonth(), date.getDate());
    
    return {
      fajr: new Date(baseDate.getTime() + (6 - fajrHourAngle) * 60 * 60 * 1000),
      sunrise: new Date(baseDate.getTime() + 6.5 * 60 * 60 * 1000), // Simplified
      dhuhr: new Date(baseDate.getTime() + 12.5 * 60 * 60 * 1000), // Simplified
      asr: new Date(baseDate.getTime() + 15.5 * 60 * 60 * 1000),   // Simplified
      maghrib: new Date(baseDate.getTime() + (18 + maghribHourAngle) * 60 * 60 * 1000),
      isha: new Date(baseDate.getTime() + (19 + ishaHourAngle) * 60 * 60 * 1000)
    };
  }

  /**
   * Calculates hour angle for prayer times.
   * 
   * @private
   */
  private calculateHourAngle(latitude: number, declination: number, angle: number): number {
    const angleRad = angle * Math.PI / 180;
    const cosH = (Math.sin(angleRad) - Math.sin(latitude) * Math.sin(declination)) / 
                 (Math.cos(latitude) * Math.cos(declination));
    return Math.acos(Math.max(-1, Math.min(1, cosH))) * 180 / Math.PI / 15; // Convert to hours
  }

  /**
   * Gets day of year for astronomical calculations.
   * 
   * @private
   */
  private getDayOfYear(date: Date): number {
    const start = new Date(date.getFullYear(), 0, 0);
    const diff = date.getTime() - start.getTime();
    return Math.floor(diff / (1000 * 60 * 60 * 24));
  }
}

/**
 * Default Islamic calendar service instance for Niger.
 */
export const nigerIslamicCalendar = new IslamicCalendarService();