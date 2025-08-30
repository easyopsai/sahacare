/**
 * Cultural calendar types for SahaCare Niger Healthcare Platform.
 * 
 * Defines Islamic calendar integration, prayer time management, and
 * cultural event types for Niger healthcare scheduling with respect
 * for Islamic traditions and local cultural practices.
 * 
 * @fileoverview Cultural calendar types with Islamic calendar integration
 * @version 1.0.0
 * @since 2025-08-25
 * @compliance Niger cultural and religious calendar observances
 * @cultural Respects Islamic prayer times and cultural holidays
 */

/**
 * Islamic calendar date representation.
 * 
 * Represents dates in the Islamic (Hijri) calendar system
 * for cultural and religious observance tracking.
 */
export interface IslamicDate {
  /** Hijri year */
  year: number;
  
  /** Hijri month (1-12) */
  month: number;
  
  /** Hijri day of month (1-30) */
  day: number;
  
  /** Month name in Arabic */
  monthNameArabic: string;
  
  /** Month name in Hausa */
  monthNameHausa: string;
  
  /** Month name in French */
  monthNameFrench: string;
  
  /** Corresponding Gregorian date */
  gregorianDate: Date;
  
  /** Whether this is a holy month */
  isHolyMonth: boolean;
}

/**
 * Islamic months enumeration.
 */
export enum IslamicMonth {
  MUHARRAM = 1,
  SAFAR = 2,
  RABI_AL_AWWAL = 3,
  RABI_AL_THANI = 4,
  JUMADA_AL_AWWAL = 5,
  JUMADA_AL_THANI = 6,
  RAJAB = 7,
  SHABAN = 8,
  RAMADAN = 9,
  SHAWWAL = 10,
  DHU_AL_QIDAH = 11,
  DHU_AL_HIJJAH = 12
}

/**
 * Daily prayer times for Niger location.
 * 
 * Represents the five daily Islamic prayers with accurate
 * timing calculations for Niger's geographic coordinates.
 */
export interface PrayerTimes {
  /** Date for these prayer times */
  date: Date;
  
  /** Location coordinates */
  location: {
    latitude: number;
    longitude: number;
    city: string;
  };
  
  /** Fajr (Dawn) prayer time */
  fajr: string; // HH:mm format
  
  /** Sunrise time (not a prayer but important for timing) */
  sunrise: string;
  
  /** Dhuhr (Midday) prayer time */
  dhuhr: string;
  
  /** Asr (Afternoon) prayer time */
  asr: string;
  
  /** Maghrib (Sunset) prayer time */
  maghrib: string;
  
  /** Isha (Night) prayer time */
  isha: string;
  
  /** Prayer calculation method used */
  calculationMethod: PrayerCalculationMethod;
  
  /** Timezone offset from UTC */
  timezoneOffset: number; // Niger is GMT+1
}

/**
 * Prayer calculation methods for different Islamic schools.
 */
export enum PrayerCalculationMethod {
  /** World Islamic League */
  WORLD_ISLAMIC_LEAGUE = 'world_islamic_league',
  
  /** Islamic Society of North America */
  ISNA = 'isna',
  
  /** Muslim World League */
  MUSLIM_WORLD_LEAGUE = 'muslim_world_league',
  
  /** University of Islamic Sciences, Karachi */
  KARACHI = 'karachi',
  
  /** Egyptian General Authority of Survey */
  EGYPT = 'egypt'
}

/**
 * Prayer type enumeration.
 */
export enum PrayerType {
  FAJR = 'fajr',
  DHUHR = 'dhuhr',
  ASR = 'asr',
  MAGHRIB = 'maghrib',
  ISHA = 'isha'
}

/**
 * Islamic holiday and observance types.
 * 
 * Important Islamic holidays and observances that affect
 * healthcare scheduling and clinic operations in Niger.
 */
export interface IslamicHoliday {
  /** Holiday identifier */
  id: string;
  
  /** Holiday name in Arabic */
  nameArabic: string;
  
  /** Holiday name in Hausa */
  nameHausa: string;
  
  /** Holiday name in French */
  nameFrench: string;
  
  /** Holiday type */
  type: HolidayType;
  
  /** Islamic calendar date */
  islamicDate: IslamicDate;
  
  /** Corresponding Gregorian date */
  gregorianDate: Date;
  
  /** Duration in days */
  durationDays: number;
  
  /** Whether healthcare services are typically closed */
  healthcareImpact: HealthcareImpact;
  
  /** Special considerations for healthcare */
  healthcareNotes?: string;
  
  /** Observance level in Niger */
  observanceLevel: ObservanceLevel;
}

/**
 * Holiday types.
 */
export enum HolidayType {
  /** Major Islamic holiday */
  MAJOR_HOLIDAY = 'major_holiday',
  
  /** Religious observance */
  RELIGIOUS_OBSERVANCE = 'religious_observance',
  
  /** Cultural celebration */
  CULTURAL_CELEBRATION = 'cultural_celebration',
  
  /** Fasting period */
  FASTING_PERIOD = 'fasting_period',
  
  /** Pilgrimage period */
  PILGRIMAGE_PERIOD = 'pilgrimage_period'
}

/**
 * Healthcare impact levels during holidays.
 */
export enum HealthcareImpact {
  /** Full clinic closure expected */
  FULL_CLOSURE = 'full_closure',
  
  /** Reduced services only */
  REDUCED_SERVICES = 'reduced_services',
  
  /** Emergency services only */
  EMERGENCY_ONLY = 'emergency_only',
  
  /** Normal operations */
  NORMAL_OPERATIONS = 'normal_operations',
  
  /** Modified schedule */
  MODIFIED_SCHEDULE = 'modified_schedule'
}

/**
 * Observance levels in Niger society.
 */
export enum ObservanceLevel {
  /** Universally observed */
  UNIVERSAL = 'universal',
  
  /** Widely observed */
  WIDELY_OBSERVED = 'widely_observed',
  
  /** Commonly observed */
  COMMONLY_OBSERVED = 'commonly_observed',
  
  /** Selectively observed */
  SELECTIVELY_OBSERVED = 'selectively_observed',
  
  /** Limited observance */
  LIMITED_OBSERVANCE = 'limited_observance'
}

/**
 * Cultural calendar event.
 * 
 * Represents cultural events and observances that may
 * affect healthcare operations and patient availability.
 */
export interface CulturalEvent {
  /** Event identifier */
  id: string;
  
  /** Event name in local languages */
  name: {
    hausa: string;
    french: string;
    local?: string; // For regional language names
  };
  
  /** Event type */
  type: CulturalEventType;
  
  /** Event date (Gregorian) */
  date: Date;
  
  /** Event duration in days */
  durationDays: number;
  
  /** Regions where event is observed */
  regions: string[];
  
  /** Ethnic groups that observe this event */
  ethnicGroups: string[];
  
  /** Impact on healthcare services */
  healthcareImpact: HealthcareImpact;
  
  /** Event description */
  description: {
    hausa: string;
    french: string;
  };
  
  /** Whether event date varies annually */
  isVariableDate: boolean;
  
  /** Patient attendance impact */
  patientAttendanceImpact: 'high' | 'medium' | 'low' | 'none';
}

/**
 * Cultural event types.
 */
export enum CulturalEventType {
  /** Traditional harvest festival */
  HARVEST_FESTIVAL = 'harvest_festival',
  
  /** Ethnic cultural celebration */
  ETHNIC_CELEBRATION = 'ethnic_celebration',
  
  /** Market day observance */
  MARKET_DAY = 'market_day',
  
  /** Seasonal ceremony */
  SEASONAL_CEREMONY = 'seasonal_ceremony',
  
  /** Coming of age ceremony */
  COMING_OF_AGE = 'coming_of_age',
  
  /** Traditional wedding season */
  WEDDING_SEASON = 'wedding_season',
  
  /** Agricultural activity period */
  AGRICULTURAL_PERIOD = 'agricultural_period'
}

/**
 * Ramadan schedule adjustments.
 * 
 * Special scheduling considerations during the month of Ramadan
 * when fasting affects daily routines and healthcare access.
 */
export interface RamadanSchedule {
  /** Ramadan year */
  year: number;
  
  /** Ramadan start date (Gregorian) */
  startDate: Date;
  
  /** Ramadan end date (Gregorian) */
  endDate: Date;
  
  /** Daily iftar (fast-breaking) times */
  iftarTimes: Array<{
    date: Date;
    time: string; // HH:mm format
  }>;
  
  /** Daily suhur (pre-dawn meal) times */
  suhurTimes: Array<{
    date: Date;
    time: string; // HH:mm format
  }>;
  
  /** Recommended clinic schedule adjustments */
  clinicScheduleAdjustments: {
    /** Recommended morning hours start */
    morningHoursStart: string;
    
    /** Recommended morning hours end */
    morningHoursEnd: string;
    
    /** Recommended evening hours start */
    eveningHoursStart: string;
    
    /** Recommended evening hours end */
    eveningHoursEnd: string;
    
    /** Services to avoid during fasting hours */
    restrictedServices: string[];
  };
  
  /** Patient scheduling preferences */
  schedulingPreferences: {
    /** Preferred appointment times */
    preferredTimes: string[];
    
    /** Times to avoid */
    avoidTimes: string[];
    
    /** Special considerations */
    specialConsiderations: string[];
  };
}

/**
 * Cultural calendar query interface.
 * 
 * Interface for querying cultural and religious events
 * that may affect healthcare scheduling and operations.
 */
export interface CulturalCalendarQuery {
  /** Start date for query range */
  startDate: Date;
  
  /** End date for query range */
  endDate: Date;
  
  /** Specific regions to include */
  regions?: string[];
  
  /** Event types to include */
  eventTypes?: (HolidayType | CulturalEventType)[];
  
  /** Minimum impact level on healthcare */
  minHealthcareImpact?: HealthcareImpact;
  
  /** Include prayer times */
  includePrayerTimes?: boolean;
  
  /** Include Ramadan schedule if in range */
  includeRamadanSchedule?: boolean;
}

/**
 * Cultural calendar response.
 * 
 * Response containing cultural events, holidays, and
 * scheduling considerations for a specified time period.
 */
export interface CulturalCalendarResponse {
  /** Query parameters used */
  query: CulturalCalendarQuery;
  
  /** Islamic holidays in range */
  islamicHolidays: IslamicHoliday[];
  
  /** Cultural events in range */
  culturalEvents: CulturalEvent[];
  
  /** Daily prayer times if requested */
  prayerTimes?: PrayerTimes[];
  
  /** Ramadan schedule if applicable */
  ramadanSchedule?: RamadanSchedule;
  
  /** Healthcare impact summary */
  healthcareImpactSummary: {
    /** Days with full closure expected */
    fullClosureDays: Date[];
    
    /** Days with reduced services */
    reducedServiceDays: Date[];
    
    /** Days with modified schedules */
    modifiedScheduleDays: Date[];
    
    /** Peak patient impact periods */
    peakImpactPeriods: Array<{
      startDate: Date;
      endDate: Date;
      reason: string;
      impactLevel: 'high' | 'medium' | 'low';
    }>;
  };
}

/**
 * Prayer time conflict detection.
 * 
 * Utility interface for detecting appointment time
 * conflicts with prayer times.
 */
export interface PrayerConflictCheck {
  /** Appointment time to check */
  appointmentTime: string; // HH:mm format
  
  /** Date for prayer time calculation */
  date: Date;
  
  /** Location for prayer time calculation */
  location: {
    latitude: number;
    longitude: number;
  };
  
  /** Buffer time in minutes around prayers */
  bufferMinutes?: number;
}

/**
 * Prayer conflict result.
 */
export interface PrayerConflictResult {
  /** Whether there is a conflict */
  hasConflict: boolean;
  
  /** Conflicting prayer if any */
  conflictingPrayer?: {
    type: PrayerType;
    time: string;
    nameHausa: string;
    nameFrench: string;
  };
  
  /** Suggested alternative times */
  suggestedAlternatives: Array<{
    time: string;
    reason: string;
  }>;
  
  /** Buffer period details */
  bufferPeriod?: {
    start: string;
    end: string;
    durationMinutes: number;
  };
}