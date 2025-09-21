/**
 * Reminder System Types for SahaCare SMS Appointment Reminders.
 *
 * Defines comprehensive types for automated SMS reminder system with cultural calendar
 * integration, bilingual support, and Niger-specific healthcare workflow optimization.
 *
 * @fileoverview Reminder system types with cultural and healthcare compliance
 * @version 1.0.0
 * @since 2025-08-23
 * @performance Optimized for 2G networks with smart delivery timing
 * @compliance Niger healthcare communication standards, prayer time respect
 */

/**
 * Reminder types supported by the system.
 */
export type ReminderType =
  | 'appointment_confirmation'  // Immediate confirmation after booking
  | 'appointment_reminder_24h'  // 24 hours before appointment
  | 'appointment_reminder_2h'   // 2 hours before appointment
  | 'payment_reminder'          // Payment follow-up reminder
  | 'missed_appointment'        // No-show follow-up
  | 'rescheduling_reminder'     // Rescheduling options reminder
  | 'clinic_announcement'       // General clinic announcements
  | 'health_education';         // Health tips and education

/**
 * Reminder delivery status tracking.
 */
export type ReminderStatus =
  | 'scheduled'    // Reminder scheduled for future delivery
  | 'pending'      // Ready for delivery, waiting for optimal timing
  | 'sent'         // Successfully sent to SMS gateway
  | 'delivered'    // Confirmed delivery to patient
  | 'failed'       // Delivery failed
  | 'cancelled'    // Reminder cancelled due to appointment changes
  | 'expired';     // Reminder expired (appointment time passed)

/**
 * Reminder priority levels for delivery scheduling.
 */
export type ReminderPriority =
  | 'low'          // Health education, announcements
  | 'normal'       // Standard appointment reminders
  | 'high'         // Payment reminders, rescheduling
  | 'urgent';      // Emergency notifications, critical updates

/**
 * Cultural timing preferences for reminder delivery.
 */
export interface CulturalTimingPreferences {
  /** Respect Islamic prayer times for delivery */
  respectPrayerTimes: boolean;

  /** Avoid delivery during Ramadan fasting hours */
  respectRamadanHours: boolean;

  /** Preferred delivery time window */
  deliveryWindow: {
    /** Start time in 24-hour format (e.g., "08:00") */
    startTime: string;

    /** End time in 24-hour format (e.g., "20:00") */
    endTime: string;
  };

  /** Avoid delivery on Islamic holidays */
  avoidIslamicHolidays: boolean;

  /** Preferred language for reminders */
  preferredLanguage: 'hausa' | 'french';

  /** Time zone for delivery scheduling */
  timeZone: string; // Default: "Africa/Niamey"
}

/**
 * Reminder rule configuration for automated scheduling.
 */
export interface ReminderRule {
  /** Unique identifier for the reminder rule */
  ruleId: string;

  /** Type of reminder this rule applies to */
  reminderType: ReminderType;

  /** When to trigger the reminder relative to appointment */
  triggerOffset: {
    /** Number of time units before appointment */
    value: number;

    /** Time unit (minutes, hours, days) */
    unit: 'minutes' | 'hours' | 'days';
  };

  /** Conditions that must be met for reminder to trigger */
  conditions: {
    /** Only for appointments with specific service types */
    serviceTypes?: string[];

    /** Only for patients with specific languages */
    languages?: ('hausa' | 'french')[];

    /** Only for appointments with payment status */
    paymentStatuses?: string[];

    /** Only for first-time vs returning patients */
    patientType?: 'new' | 'returning' | 'all';
  };

  /** Reminder priority level */
  priority: ReminderPriority;

  /** Whether this rule is currently active */
  isActive: boolean;

  /** Cultural timing preferences for this rule */
  culturalTiming: CulturalTimingPreferences;
}

/**
 * Individual reminder instance for specific patient/appointment.
 */
export interface ReminderInstance {
  /** Unique reminder identifier */
  reminderId: string;

  /** Reference to the reminder rule that created this instance */
  ruleId: string;

  /** Type of reminder */
  reminderType: ReminderType;

  /** Associated appointment ID */
  appointmentId: string;

  /** Patient ID for this reminder */
  patientId: string;

  /** Patient phone number for SMS delivery */
  phoneNumber: string;

  /** Current status of the reminder */
  status: ReminderStatus;

  /** Priority level for delivery scheduling */
  priority: ReminderPriority;

  /** Scheduled delivery timestamp */
  scheduledAt: Date;

  /** Optimal delivery timestamp (after cultural optimization) */
  optimizedDeliveryAt?: Date;

  /** Actual delivery timestamp */
  deliveredAt?: Date;

  /** SMS message content */
  messageContent: {
    /** Message in patient's preferred language */
    text: string;

    /** Backup language message */
    alternateText?: string;

    /** SMS template ID used */
    templateId: string;

    /** Template variables used */
    templateVariables: Record<string, string>;
  };

  /** Cultural timing preferences applied */
  culturalPreferences: CulturalTimingPreferences;

  /** Delivery attempt tracking */
  deliveryAttempts: {
    /** Number of delivery attempts made */
    count: number;

    /** Maximum attempts allowed */
    maxAttempts: number;

    /** Timestamps of each attempt */
    attempts: Date[];

    /** Last failure reason if applicable */
    lastFailureReason?: string;
  };

  /** Reminder metadata */
  metadata: {
    /** When reminder was created */
    createdAt: Date;

    /** Last update timestamp */
    updatedAt: Date;

    /** System that created the reminder */
    createdBy: string;

    /** Additional context data */
    context?: Record<string, any>;
  };
}

/**
 * Reminder delivery configuration for batch processing.
 */
export interface ReminderDeliveryConfig {
  /** Batch size for processing reminders */
  batchSize: number;

  /** Interval between batch processing runs (minutes) */
  processingInterval: number;

  /** Maximum concurrent SMS deliveries */
  maxConcurrentDeliveries: number;

  /** Retry configuration for failed deliveries */
  retryConfig: {
    /** Maximum retry attempts */
    maxRetries: number;

    /** Initial retry delay (minutes) */
    initialDelay: number;

    /** Backoff multiplier for subsequent retries */
    backoffMultiplier: number;

    /** Maximum retry delay (minutes) */
    maxDelay: number;
  };

  /** Rate limiting configuration */
  rateLimiting: {
    /** Maximum SMS per minute */
    maxSmsPerMinute: number;

    /** Maximum SMS per hour */
    maxSmsPerHour: number;

    /** Maximum SMS per day */
    maxSmsPerDay: number;
  };

  /** Cultural calendar integration */
  culturalCalendar: {
    /** API endpoint for Islamic calendar data */
    islamicCalendarApi: string;

    /** Prayer times API endpoint */
    prayerTimesApi: string;

    /** Default location for prayer times */
    defaultLocation: {
      city: string;
      country: string;
      latitude: number;
      longitude: number;
    };
  };
}

/**
 * Reminder effectiveness analytics data.
 */
export interface ReminderAnalytics {
  /** Time period for analytics */
  period: {
    /** Start date for analytics period */
    startDate: Date;

    /** End date for analytics period */
    endDate: Date;
  };

  /** Overall reminder statistics */
  overallStats: {
    /** Total reminders sent */
    totalSent: number;

    /** Successfully delivered reminders */
    totalDelivered: number;

    /** Failed delivery count */
    totalFailed: number;

    /** Delivery success rate (0-1) */
    deliveryRate: number;

    /** Average delivery time (minutes) */
    averageDeliveryTime: number;
  };

  /** Effectiveness metrics */
  effectiveness: {
    /** Appointments kept after reminder */
    appointmentsKept: number;

    /** Total appointments with reminders */
    totalAppointments: number;

    /** No-show rate with reminders (0-1) */
    noShowRate: number;

    /** No-show rate improvement vs no reminders */
    noShowImprovement: number;

    /** Patient satisfaction score (1-5) */
    patientSatisfaction?: number;
  };

  /** Breakdown by reminder type */
  typeBreakdown: {
    [reminderType in ReminderType]?: {
      sent: number;
      delivered: number;
      effectiveness: number;
    };
  };

  /** Cultural timing analysis */
  culturalTiming: {
    /** Delivery timing distribution */
    timingDistribution: {
      timeSlot: string; // e.g., "08:00-09:00"
      count: number;
      deliveryRate: number;
    }[];

    /** Prayer time avoidance effectiveness */
    prayerTimeRespect: {
      avoided: number;
      total: number;
      respectRate: number;
    };

    /** Language preference accuracy */
    languageAccuracy: {
      correct: number;
      total: number;
      accuracyRate: number;
    };
  };
}

/**
 * Reminder system configuration for clinic customization.
 */
export interface ReminderSystemConfig {
  /** Clinic identifier */
  clinicId: string;

  /** Active reminder rules for this clinic */
  activeRules: ReminderRule[];

  /** Delivery configuration */
  deliveryConfig: ReminderDeliveryConfig;

  /** Default cultural preferences */
  defaultCulturalPreferences: CulturalTimingPreferences;

  /** System-wide settings */
  systemSettings: {
    /** Enable/disable reminder system */
    enabled: boolean;

    /** Debug mode for testing */
    debugMode: boolean;

    /** Logging level */
    logLevel: 'error' | 'warn' | 'info' | 'debug';

    /** Analytics collection enabled */
    analyticsEnabled: boolean;
  };

  /** Integration endpoints */
  integrations: {
    /** SMS service endpoint */
    smsServiceUrl: string;

    /** Appointment service endpoint */
    appointmentServiceUrl: string;

    /** Patient service endpoint */
    patientServiceUrl: string;

    /** Cultural calendar service endpoint */
    culturalCalendarUrl: string;
  };
}

/**
 * Reminder template for dynamic message generation.
 */
export interface ReminderTemplate {
  /** Unique template identifier */
  templateId: string;

  /** Template name for management */
  templateName: string;

  /** Reminder type this template is for */
  reminderType: ReminderType;

  /** Template content in multiple languages */
  content: {
    /** French message template */
    french: string;

    /** Hausa message template */
    hausa: string;
  };

  /** Available template variables */
  variables: {
    /** Variable name */
    name: string;

    /** Variable description */
    description: string;

    /** Whether variable is required */
    required: boolean;

    /** Default value if not provided */
    defaultValue?: string;
  }[];

  /** Template metadata */
  metadata: {
    /** Creation timestamp */
    createdAt: Date;

    /** Last update timestamp */
    updatedAt: Date;

    /** Template version */
    version: string;

    /** Whether template is active */
    isActive: boolean;
  };
}