# Niger Cultural Calendar Integration for SMS Delivery Optimization

## Overview

This document defines the comprehensive requirements for integrating Niger's cultural calendar, Islamic calendar, and prayer time schedules into SahaCare's SMS delivery system to ensure optimal timing, cultural respect, and maximum delivery success rates for healthcare communications.

## Cultural Context and Requirements

### Niger Cultural and Religious Landscape

**Primary Religious Observances:**
- **Islam (95% of population)**: Five daily prayers, Friday congregational prayers, Islamic holidays
- **Christianity (3% of population)**: Sunday services, Christian holidays  
- **Traditional African Religions (2% of population)**: Various local observances

**Official Languages:**
- **French**: Official government language, used in formal healthcare communications
- **Hausa**: Lingua franca, preferred by majority of population for healthcare
- **Other local languages**: Zarma, Fulfulde, Tamashek, Kanuri

**Cultural Considerations:**
- **Respect for prayer times**: SMS should not interrupt prayer periods
- **Family consultation hours**: Evening hours preferred for healthcare discussions
- **Market day schedules**: Varying by region, affects SMS reception patterns
- **Seasonal migration patterns**: Nomadic populations with varying connectivity

## Islamic Calendar Integration

### Prayer Time Schedule Integration

#### Five Daily Prayers (Salawat)
```yaml
prayer_times:
  fajr:
    description: "Dawn prayer"
    timing: "Before sunrise (varies by season)"
    duration: "20-30 minutes"
    sms_impact: "Avoid SMS 15 minutes before to 15 minutes after"
    
  dhuhr:
    description: "Midday prayer"
    timing: "After sun passes meridian"
    duration: "15-20 minutes" 
    sms_impact: "Avoid SMS during prayer time"
    
  asr:
    description: "Afternoon prayer"
    timing: "Late afternoon (varies by season)"
    duration: "15-20 minutes"
    sms_impact: "Avoid SMS during prayer time"
    
  maghrib:
    description: "Sunset prayer"
    timing: "Just after sunset"
    duration: "15-20 minutes"
    sms_impact: "Avoid SMS 10 minutes before to 20 minutes after"
    
  isha:
    description: "Night prayer"
    timing: "After twilight disappears"
    duration: "15-20 minutes"
    sms_impact: "Avoid SMS during prayer time"
```

#### Weekly Observances
```yaml
weekly_observances:
  friday_prayer:
    description: "Jumu'ah (congregational prayer)"
    timing: "12:00-14:00 (approximate)"
    duration: "1-2 hours including sermon"
    sms_impact: "Avoid non-urgent SMS during Jumu'ah hours"
    alternative_timing: "Send before 11:30 or after 14:30"
    
  thursday_evening:
    description: "Pre-Friday preparation"
    timing: "After Maghrib on Thursday"
    sms_impact: "Preferred time for appointment reminders"
    healthcare_optimization: "Ideal for Friday appointment confirmations"
```

#### Annual Islamic Holidays

```yaml
major_islamic_holidays:
  ramadan:
    description: "Month of fasting"
    duration: "29-30 days (varies by lunar calendar)"
    sms_optimization:
      preferred_times:
        - "After Iftar (sunset meal): 19:00-21:00"
        - "Before Suhur (pre-dawn meal): 04:00-05:00"
        - "Mid-morning: 10:00-11:30"
      avoid_times:
        - "During fasting hours: 05:30-18:30"
        - "During Tarawih prayers: 21:00-23:00"
      healthcare_considerations:
        - "Appointment scheduling adjustments needed"
        - "Medication reminder timing critical"
        - "Emergency communications exempt from restrictions"
        
  eid_al_fitr:
    description: "End of Ramadan celebration"
    duration: "3 days"
    sms_impact: "Avoid all non-emergency SMS"
    alternative_timing: "Day before or 3 days after"
    
  eid_al_adha:
    description: "Festival of Sacrifice"
    duration: "4 days"
    sms_impact: "Avoid all non-emergency SMS"
    alternative_timing: "Day before or 4 days after"
    
  mawlid:
    description: "Prophet Muhammad's birthday"
    duration: "1 day"
    sms_impact: "Avoid non-urgent SMS, reduce frequency"
    
  laylat_al_qadr:
    description: "Night of Power (last 10 nights of Ramadan)"
    timing: "Estimated nights in last 10 days of Ramadan"
    sms_impact: "Minimal SMS after 20:00"
    healthcare_priority: "Emergency only after 20:00"
```

### Islamic Calendar Calculation

#### Lunar Calendar Implementation
```typescript
interface IslamicCalendarConfig {
  /** Calendar calculation method */
  calculationMethod: 'ISNA' | 'MWL' | 'EGYPT' | 'MAKKAH' | 'KARACHI';
  
  /** Hijri adjustment for local sighting */
  hijriAdjustment: number; // days to adjust for local moon sighting
  
  /** Time zone for Niger */
  timezone: 'Africa/Niamey';
  
  /** Latitude for prayer time calculation */
  latitude: 13.5137; // Niamey coordinates
  
  /** Longitude for prayer time calculation */
  longitude: 2.1098; // Niamey coordinates
  
  /** High latitude adjustment method */
  highLatitudeAdjustment: 'MIDDLE_OF_NIGHT' | 'ONE_SEVENTH' | 'ANGLE_BASED';
}

interface PrayerTimesAPI {
  /** Get prayer times for specific date */
  getPrayerTimes(date: Date, location: Coordinates): Promise<PrayerTimes>;
  
  /** Check if current time conflicts with prayer */
  isDuringPrayerTime(currentTime: Date, location: Coordinates): Promise<boolean>;
  
  /** Get next available time after prayer */
  getNextAvailableTime(currentTime: Date, location: Coordinates): Promise<Date>;
  
  /** Get optimal SMS delivery windows for date */
  getOptimalDeliveryWindows(date: Date, location: Coordinates): Promise<TimeWindow[]>;
}
```

## Niger National Calendar Integration

### National Holidays and Observances

```yaml
niger_national_holidays:
  new_year:
    date: "January 1"
    sms_impact: "Reduce frequency, focus on health education"
    
  independence_day:
    date: "August 3"
    duration: "2 days (August 3-4)"
    sms_impact: "Avoid non-emergency SMS"
    
  republic_day:
    date: "December 18"
    sms_impact: "Normal operations with cultural sensitivity"
    
  workers_day:
    date: "May 1" 
    sms_impact: "Avoid work-related healthcare SMS"

christian_holidays:
  christmas:
    date: "December 25"
    sms_impact: "Reduce frequency for Christian patients"
    patient_segmentation: "Check patient religious preference"
    
  easter:
    date: "Variable (lunar calculation)"
    sms_impact: "Reduce frequency for Christian patients"
    
  good_friday:
    date: "Variable (lunar calculation)"
    sms_impact: "Avoid non-urgent SMS for Christian patients"
```

### Regional Market Days and Cultural Events

```yaml
regional_considerations:
  market_days:
    description: "Weekly market days vary by region"
    impact: "Higher SMS reception rates on market days"
    optimization: "Schedule appointment reminders for market day mornings"
    regional_variation:
      niamey: "Thursday and Sunday"
      maradi: "Tuesday and Saturday"
      zinder: "Wednesday and Saturday"
      tahoua: "Monday and Friday"
      agadez: "Thursday and Sunday"
      diffa: "Wednesday and Saturday"
      dosso: "Tuesday and Friday"
      tillaberi: "Monday and Thursday"
      
  seasonal_migration:
    description: "Nomadic populations seasonal movement"
    periods:
      dry_season: "November - April"
      wet_season: "May - October"
    sms_optimization:
      dry_season: "Standard delivery times"
      wet_season: "Adjust for reduced connectivity"
      transition_periods: "Increased retry attempts needed"
```

## SMS Delivery Optimization Rules

### Time-Based Optimization

#### Optimal Delivery Windows
```yaml
daily_optimal_windows:
  morning:
    time: "08:00 - 11:30"
    success_rate: "85%"
    ideal_for: 
      - "Appointment confirmations"
      - "Health education"
      - "Medication reminders"
    avoid_during:
      - "Fajr prayer time"
      - "Early morning work activities"
      
  midday:
    time: "14:30 - 16:30"
    success_rate: "75%"
    considerations:
      - "After Dhuhr prayer"
      - "Before Asr prayer"
    ideal_for:
      - "Appointment reminders"
      - "Payment confirmations"
      
  evening:
    time: "19:30 - 21:00"
    success_rate: "90%"
    considerations:
      - "After Maghrib prayer"
      - "During family time"
      - "Before Isha prayer"
    ideal_for:
      - "Important healthcare notifications"
      - "Emergency alerts"
      - "Appointment scheduling"
      
  avoid_times:
    early_morning: "05:00 - 07:00 (prayer and preparation)"
    prayer_times: "Variable based on Islamic calendar"
    late_night: "22:00 - 06:00 (rest period)"
    friday_afternoon: "12:00 - 14:00 (Jumu'ah prayer)"
```

#### Seasonal Adjustments
```yaml
seasonal_optimization:
  ramadan_month:
    preferred_times:
      - "10:00 - 11:30 (mid-morning)"
      - "19:30 - 21:00 (after Iftar)"
      - "04:00 - 05:00 (before Suhur)"
    avoid_times:
      - "05:30 - 18:30 (fasting hours)"
      - "21:00 - 23:00 (Tarawih prayers)"
    success_rate_adjustment: "-15% during fasting hours"
    
  hajj_season:
    considerations: "Some population in Mecca"
    adjustment: "Increased retry attempts for failed deliveries"
    alternative_contacts: "Use emergency contacts if available"
    
  farming_season:
    period: "May - September"
    rural_adjustment: "Early morning (06:00-08:00) or evening (18:00-20:00)"
    urban_adjustment: "Standard timing maintained"
```

### Content-Based Optimization

#### Language and Cultural Sensitivity
```yaml
language_optimization:
  french_messages:
    preferred_times: "Business hours (08:00-17:00)"
    formal_tone: "Required for official communications"
    use_cases:
      - "Official appointment confirmations"
      - "Payment receipts"
      - "Legal healthcare notifications"
      
  hausa_messages:
    preferred_times: "Family hours (19:00-21:00)"
    cultural_greetings: "Include appropriate Islamic greetings"
    use_cases:
      - "Friendly appointment reminders"
      - "Health education messages"
      - "Community health notifications"
    cultural_elements:
      greeting: "Sannu (Hello/Peace)"
      closing: "Allah ya ba ku lafiya (May Allah give you health)"
      
  message_content_adaptation:
    islamic_context:
      - "Use 'Insha'Allah' (God willing) for future appointments"
      - "Reference 'Baraka' (blessing) for health improvements"
      - "Acknowledge 'Qadar' (divine decree) in health matters"
    cultural_respect:
      - "Avoid scheduling during obvious prayer times"
      - "Acknowledge family consultation needs"
      - "Respect gender-specific healthcare preferences"
```

## Implementation Architecture

### Cultural Calendar Service

```typescript
interface CulturalCalendarService {
  /** Check if current time conflicts with cultural observances */
  hasTimeConflict(timestamp: Date, patientProfile: PatientProfile): Promise<ConflictCheck>;
  
  /** Get optimal delivery time considering cultural factors */
  getOptimalDeliveryTime(
    preferredTime: Date,
    patientProfile: PatientProfile,
    messageType: SMSTemplateType
  ): Promise<OptimizedDeliveryTime>;
  
  /** Get prayer times for patient location */
  getPrayerTimes(date: Date, location: Location): Promise<PrayerTimes>;
  
  /** Check Islamic calendar events for date */
  getIslamicEvents(date: Date): Promise<IslamicEvent[]>;
  
  /** Check Niger national calendar events */
  getNigerNationalEvents(date: Date): Promise<NationalEvent[]>;
  
  /** Get regional cultural events */
  getRegionalEvents(date: Date, region: NigerRegion): Promise<RegionalEvent[]>;
}

interface ConflictCheck {
  hasConflict: boolean;
  conflictReason: string;
  suggestedAlternativeTime: Date;
  conflictType: 'prayer' | 'islamic_holiday' | 'national_holiday' | 'regional_event';
  severityLevel: 'minor' | 'major' | 'critical';
}

interface OptimizedDeliveryTime {
  originalTime: Date;
  optimizedTime: Date;
  optimizationReason: string;
  expectedSuccessRate: number;
  culturalConsiderations: string[];
  alternativeWindows: TimeWindow[];
}

interface PatientProfile {
  phoneNumber: string;
  preferredLanguage: 'hausa' | 'french';
  region: NigerRegion;
  religiousPreference?: 'islam' | 'christianity' | 'traditional' | 'other';
  culturalSensitivityLevel: 'high' | 'medium' | 'low';
  timeZone: string;
}
```

### Prayer Time Integration

```typescript
interface PrayerTimeService {
  /** Initialize with Niger-specific configuration */
  initialize(config: PrayerTimeConfig): void;
  
  /** Get prayer times for specific date and location */
  getDailyPrayerTimes(date: Date, coordinates: Coordinates): Promise<DailyPrayerTimes>;
  
  /** Check if current time is during prayer */
  isDuringPrayerTime(currentTime: Date, coordinates: Coordinates): Promise<boolean>;
  
  /** Get next prayer time */
  getNextPrayerTime(currentTime: Date, coordinates: Coordinates): Promise<PrayerInfo>;
  
  /** Get safe SMS delivery windows avoiding prayer times */
  getSMSDeliveryWindows(date: Date, coordinates: Coordinates): Promise<TimeWindow[]>;
}

interface DailyPrayerTimes {
  date: Date;
  location: Coordinates;
  prayers: {
    fajr: { time: Date; duration: number };
    sunrise: { time: Date };
    dhuhr: { time: Date; duration: number };
    asr: { time: Date; duration: number };
    maghrib: { time: Date; duration: number };
    isha: { time: Date; duration: number };
  };
  specialEvents?: {
    isJumuah: boolean;
    jumuahTime?: { start: Date; end: Date };
  };
}
```

## Data Sources and APIs

### External API Integrations

#### Prayer Time API
```yaml
primary_api:
  provider: "Aladhan API (Islamic Network)"
  endpoint: "https://api.aladhan.com/v1"
  method: "GET /timingsByCity"
  parameters:
    city: "Niamey"
    country: "Niger"
    method: 4  # MWL (Muslim World League)
    
backup_api:
  provider: "IslamicFinder API"
  endpoint: "https://api.islamicfinder.org"
  authentication: "API key required"
  
local_calculation:
  library: "adhan-js"
  method: "Local calculation for offline capability"
  coordinates: 
    niamey: [13.5137, 2.1098]
    maradi: [13.5007, 7.1025]
    zinder: [13.8069, 8.9883]
```

#### Islamic Calendar API
```yaml
islamic_calendar_api:
  provider: "Islamic Calendar API"
  endpoint: "https://api.islamic-calendar.com"
  features:
    - "Hijri date conversion"
    - "Islamic holiday dates"
    - "Ramadan start/end dates"
    - "Eid date calculations"
    
  local_calculation:
    library: "hijri-converter"
    adjustment_days: 1  # For local moon sighting differences
```

### Local Data Requirements

#### Niger Region Database
```yaml
regions_data:
  structure:
    - region_name: string
    - capital_city: string
    - coordinates: [latitude, longitude]
    - market_days: [day_of_week]
    - cultural_events: array
    - telecom_coverage: percentage
    - preferred_language: string
    - population_density: number
    
  regions:
    - name: "Agadez"
      capital: "Agadez"
      coordinates: [16.9728, 7.9901]
      market_days: ["thursday", "sunday"]
      cultural_events: ["Festival of the Air", "Tuareg celebrations"]
      telecom_coverage: 75
      preferred_language: "french"
      
    - name: "Diffa"
      capital: "Diffa"
      coordinates: [13.3154, 12.6111]
      market_days: ["wednesday", "saturday"]
      telecom_coverage: 65
      preferred_language: "hausa"
```

## Monitoring and Analytics

### Cultural Calendar Compliance Metrics

```yaml
monitoring_metrics:
  prayer_time_compliance:
    description: "SMS delivery avoided during prayer times"
    target: "> 95%"
    measurement: "SMS sent outside prayer windows / Total SMS"
    
  cultural_sensitivity_score:
    description: "Overall cultural appropriateness of SMS timing"
    target: "> 90%"
    factors:
      - "Prayer time avoidance: 40%"
      - "Holiday respect: 30%" 
      - "Regional preference alignment: 20%"
      - "Language timing optimization: 10%"
      
  delivery_success_improvement:
    description: "Success rate improvement due to cultural optimization"
    target: "+15% vs non-optimized delivery"
    baseline: "Standard SMS delivery without cultural consideration"
    
  patient_satisfaction:
    description: "Patient feedback on SMS timing appropriateness"
    target: "> 85% positive feedback"
    measurement: "Survey responses on SMS timing respect"

analytics_dashboard:
  real_time_monitoring:
    - "Current prayer times across Niger regions"
    - "Active cultural events affecting SMS delivery"
    - "SMS queue status with cultural holds"
    - "Regional delivery success rates"
    
  historical_analysis:
    - "Delivery success correlation with cultural events"
    - "Optimal delivery window effectiveness"
    - "Seasonal pattern analysis"
    - "Language preference impact on timing"
    
  predictive_analytics:
    - "Upcoming cultural events impact forecasting"
    - "Optimal delivery time suggestions"
    - "Regional pattern prediction"
    - "Success rate optimization recommendations"
```

## Compliance and Audit Requirements

### Cultural Compliance Audit Trail

```yaml
audit_requirements:
  cultural_decision_logging:
    description: "Log all cultural calendar-based SMS timing decisions"
    retention: "7 years (healthcare compliance)"
    data_points:
      - "Original requested delivery time"
      - "Cultural factors considered"
      - "Final optimized delivery time"
      - "Cultural events affecting decision"
      - "Patient cultural preferences applied"
      - "Success/failure outcome"
      
  prayer_time_compliance:
    description: "Document prayer time avoidance decisions"
    required_fields:
      - "Prayer time window identification"
      - "SMS delay/reschedule decision"
      - "Alternative delivery window selection"
      - "Patient notification if significant delay"
      
  religious_sensitivity_compliance:
    description: "Ensure respectful handling of religious observances"
    monitoring:
      - "No SMS during major Islamic holidays"
      - "Reduced frequency during Ramadan"
      - "Appropriate greetings in Hausa messages"
      - "Gender-sensitive healthcare communications"

reporting_requirements:
  monthly_cultural_compliance_report:
    sections:
      - "Prayer time compliance statistics"
      - "Holiday observance compliance"
      - "Regional cultural adaptation effectiveness"
      - "Language optimization performance"
      - "Patient satisfaction with timing"
      - "Recommendations for improvement"
      
  quarterly_optimization_review:
    focus_areas:
      - "Delivery success rate improvements"
      - "Cultural calendar accuracy"
      - "Regional variation analysis"
      - "Seasonal optimization effectiveness"
```

## Emergency Override Protocols

### Critical Healthcare Communications

```yaml
emergency_protocols:
  life_threatening_emergencies:
    description: "Immediate delivery regardless of cultural calendar"
    triggers:
      - "Emergency room notifications"
      - "Critical test results"
      - "Urgent medication alerts"
      - "Hospital admission notifications"
    cultural_consideration: "Follow up with culturally-timed confirmation"
    
  urgent_healthcare_notifications:
    description: "Expedited delivery with minimal cultural delay"
    max_delay: "30 minutes for cultural optimization"
    triggers:
      - "Appointment cancellations within 24 hours"
      - "Important test result availability"
      - "Treatment plan changes"
    fallback: "Deliver immediately if optimization exceeds 30 minutes"
    
  standard_healthcare_communications:
    description: "Full cultural calendar optimization"
    triggers:
      - "Routine appointment reminders"
      - "Health education messages"
      - "Payment confirmations"
      - "Preventive care notifications"
    max_delay: "24 hours for optimal cultural timing"
```

## Implementation Timeline

### Phase 1: Prayer Time Integration (2 weeks)
- Islamic prayer time API integration
- Niger region prayer time calculation
- Basic prayer time avoidance for SMS delivery
- Prayer time conflict detection and resolution

### Phase 2: Islamic Calendar Integration (2 weeks)  
- Islamic holiday calendar API integration
- Ramadan-specific optimization rules
- Major Islamic holiday SMS restrictions
- Lunar calendar calculation for Niger

### Phase 3: Cultural Calendar Integration (3 weeks)
- Niger national holiday integration
- Regional market day optimization
- Seasonal migration pattern consideration
- Cultural event impact assessment

### Phase 4: Advanced Optimization (2 weeks)
- Machine learning-based delivery time optimization
- Historical success rate analysis integration
- Predictive cultural calendar event impact
- Patient preference learning algorithms

### Phase 5: Monitoring and Analytics (1 week)
- Cultural compliance monitoring dashboard
- Delivery success rate analytics
- Patient satisfaction tracking integration
- Audit trail reporting system

**Total Implementation Time**: 10 weeks

---

**Document Version**: 1.0  
**Last Updated**: 2025-08-23  
**Next Review**: 2025-11-23  
**Owner**: Communication Domain Team