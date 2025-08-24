/**
 * SMS domain type definitions for SahaCare bilingual healthcare communications.
 * 
 * Defines comprehensive types for SMS delivery in Niger including Orange Niger
 * SMS Gateway integration, bilingual content management, cultural calendar
 * optimization, and healthcare compliance for appointment confirmations.
 * 
 * @fileoverview SMS type definitions for Niger bilingual healthcare communications
 * @version 1.0.0
 * @since 2025-08-23
 * @compliance Niger telecom regulations, healthcare communication standards
 * @security SMS content encryption for patient data, delivery confirmation tracking
 * @audit Complete SMS delivery audit trail for healthcare compliance
 * @performance Optimized for Niger network conditions with retry mechanisms
 */

/**
 * Supported languages for SMS communications in Niger.
 * 
 * Limited to officially supported languages with proper character encoding
 * and cultural context for healthcare communications.
 */
export type SMSLanguage = 'hausa' | 'french';

/**
 * SMS delivery status lifecycle tracking.
 * 
 * Tracks SMS progression through Niger telecom networks with healthcare-specific
 * statuses for appointment confirmation dependencies and compliance logging.
 */
export type SMSDeliveryStatus = 
  | 'queued'        // SMS queued for delivery
  | 'sent'          // SMS sent to telecom provider
  | 'delivered'     // SMS delivered to recipient
  | 'failed'        // SMS delivery failed
  | 'expired'       // SMS expired without delivery
  | 'rejected';     // SMS rejected by recipient or network

/**
 * SMS message priority levels for healthcare communications.
 * 
 * Priority levels aligned with healthcare urgency and Niger telecom
 * delivery optimization for optimal patient communication.
 */
export type SMSPriority = 
  | 'low'           // General information, health tips
  | 'normal'        // Appointment reminders, confirmations
  | 'high'          // Urgent appointment changes
  | 'emergency';    // Emergency health alerts

/**
 * SMS template types for healthcare communications.
 * 
 * Categorizes SMS templates by purpose for proper cultural localization
 * and healthcare compliance tracking.
 */
export type SMSTemplateType = 
  | 'appointment_confirmation'
  | 'appointment_reminder'
  | 'appointment_cancellation'
  | 'payment_confirmation'
  | 'payment_failure'
  | 'health_education'
  | 'emergency_alert';

/**
 * SMS content structure for bilingual healthcare communications.
 * 
 * Supports bilingual content delivery with proper character encoding
 * for Hausa and French languages in Niger healthcare context.
 * 
 * @interface SMSContent
 */
export interface SMSContent {
  /** Message content in recipient's preferred language */
  text: string;
  
  /** Message language for proper encoding and delivery */
  language: SMSLanguage;
  
  /** Character count for SMS billing and splitting */
  characterCount: number;
  
  /** Number of SMS parts if message exceeds single SMS limit */
  smsPartCount: number;
  
  /** Unicode encoding indicator for non-Latin characters */
  isUnicode: boolean;
  
  /** Template type for compliance categorization */
  templateType: SMSTemplateType;
  
  /** Dynamic content variables used in template */
  templateVariables: Record<string, string>;
}

/**
 * SMS recipient information with Niger healthcare context.
 * 
 * Contains recipient details with healthcare compliance fields
 * for proper patient communication and audit trail requirements.
 * 
 * @interface SMSRecipient
 */
export interface SMSRecipient {
  /** Niger phone number in international format (+227XXXXXXXX) */
  phoneNumber: string;
  
  /** Recipient preferred language for communication */
  preferredLanguage: SMSLanguage;
  
  /** Patient identifier for healthcare compliance linking */
  patientId?: string;
  
  /** Appointment identifier for appointment-related SMS */
  appointmentId?: string;
  
  /** Clinic identifier for healthcare context */
  clinicId?: string;
  
  /** Patient consent for SMS communication */
  smsConsent: boolean;
  
  /** Timezone for delivery time optimization */
  timezone: string;
  
  /** Recipient name for personalization (encrypted) */
  recipientName?: string;
}

/**
 * SMS delivery scheduling with cultural calendar optimization.
 * 
 * Supports optimal delivery timing considering Niger cultural calendar,
 * prayer times, and healthcare appointment scheduling preferences.
 * 
 * @interface SMSScheduling
 */
export interface SMSScheduling {
  /** Immediate delivery flag */
  immediate: boolean;
  
  /** Scheduled delivery timestamp (Niger timezone) */
  scheduledAt?: Date;
  
  /** Respect prayer times for delivery timing */
  respectPrayerTimes: boolean;
  
  /** Respect cultural calendar events */
  respectCulturalCalendar: boolean;
  
  /** Delivery window start time (24-hour format) */
  deliveryWindowStart: string;
  
  /** Delivery window end time (24-hour format) */
  deliveryWindowEnd: string;
  
  /** Days of week when delivery is allowed */
  allowedDaysOfWeek: number[];
  
  /** Retry schedule if initial delivery fails */
  retrySchedule: {
    /** Maximum retry attempts */
    maxRetries: number;
    
    /** Retry intervals in minutes */
    retryIntervals: number[];
    
    /** Exponential backoff for retries */
    useExponentialBackoff: boolean;
  };
}

/**
 * SMS delivery request for Niger healthcare communications.
 * 
 * Comprehensive SMS request structure supporting bilingual content,
 * cultural optimization, healthcare compliance, and delivery tracking.
 * 
 * @interface SMSDeliveryRequest
 */
export interface SMSDeliveryRequest {
  /** Unique SMS message identifier */
  messageId: string;
  
  /** SMS recipient information */
  recipient: SMSRecipient;
  
  /** SMS content and localization */
  content: SMSContent;
  
  /** Delivery scheduling and optimization */
  scheduling: SMSScheduling;
  
  /** Message priority level */
  priority: SMSPriority;
  
  /** Webhook URL for delivery status notifications */
  webhookUrl?: string;
  
  /** Request expiration timestamp */
  expiresAt: Date;
  
  /** Request metadata for healthcare compliance */
  metadata: {
    /** Healthcare service context */
    serviceType: string;
    
    /** Request origin system */
    origin: 'ussd' | 'clinic-dashboard' | 'automated-reminder';
    
    /** Healthcare compliance category */
    complianceCategory: 'appointment' | 'payment' | 'health_education' | 'emergency';
    
    /** Request timestamp for audit trail */
    requestedAt: Date;
    
    /** Requesting user/system identifier */
    requestedBy: string;
  };
}

/**
 * SMS delivery response from Orange Niger gateway.
 * 
 * Standardizes SMS delivery responses with comprehensive status information,
 * delivery tracking, and healthcare compliance audit trail.
 * 
 * @interface SMSDeliveryResponse
 */
export interface SMSDeliveryResponse {
  /** SMS message identifier */
  messageId: string;
  
  /** Orange Niger gateway message reference */
  gatewayReference: string;
  
  /** Current delivery status */
  status: SMSDeliveryStatus;
  
  /** SMS content information */
  content: {
    /** Character count of delivered message */
    characterCount: number;
    
    /** Number of SMS parts sent */
    smsPartCount: number;
    
    /** Message language */
    language: SMSLanguage;
    
    /** Template type used */
    templateType: SMSTemplateType;
  };
  
  /** Delivery information */
  delivery: {
    /** SMS sent timestamp */
    sentAt: Date;
    
    /** SMS delivered timestamp (if delivered) */
    deliveredAt?: Date;
    
    /** Delivery attempt count */
    attemptCount: number;
    
    /** Next retry timestamp (if pending retry) */
    nextRetryAt?: Date;
    
    /** Final delivery result */
    finalStatus?: SMSDeliveryStatus;
  };
  
  /** Cost information for billing */
  cost: {
    /** SMS cost in XOF cents */
    amount: number;
    
    /** Currency (always XOF for Niger) */
    currency: 'XOF';
    
    /** Cost per SMS part */
    costPerPart: number;
    
    /** Total SMS parts charged */
    chargedParts: number;
  };
  
  /** Error information if delivery failed */
  error?: {
    /** Error code from Orange Niger gateway */
    code: string;
    
    /** Error message in requested language */
    message: string;
    
    /** Detailed error description for troubleshooting */
    details: string;
    
    /** Whether error is retryable */
    retryable: boolean;
    
    /** Recommended retry delay in seconds */
    retryAfter?: number;
  };
  
  /** Audit trail information */
  auditTrail: {
    /** SMS request initiation timestamp */
    initiatedAt: Date;
    
    /** SMS processing duration in milliseconds */
    processingDuration: number;
    
    /** Request origin system */
    origin: string;
    
    /** Associated patient ID for healthcare compliance */
    patientId?: string;
    
    /** Associated appointment ID */
    appointmentId?: string;
  };
}

/**
 * SMS webhook notification structure.
 * 
 * Handles real-time SMS delivery status updates from Orange Niger gateway
 * with signature verification and healthcare compliance logging.
 * 
 * @interface SMSWebhookNotification
 */
export interface SMSWebhookNotification {
  /** Webhook notification ID for deduplication */
  notificationId: string;
  
  /** SMS message identifier */
  messageId: string;
  
  /** Orange Niger gateway reference */
  gatewayReference: string;
  
  /** Updated delivery status */
  status: SMSDeliveryStatus;
  
  /** Notification timestamp from Orange Niger */
  timestamp: Date;
  
  /** Orange Niger specific notification data */
  gatewayData: {
    /** Original gateway response payload */
    rawResponse: object;
    
    /** Gateway signature for verification */
    signature: string;
    
    /** Gateway notification type */
    notificationType: string;
    
    /** Network operator information */
    networkOperator: string;
  };
  
  /** Delivery status update information */
  deliveryUpdate: {
    /** New delivery status */
    newStatus: SMSDeliveryStatus;
    
    /** Previous delivery status */
    previousStatus: SMSDeliveryStatus;
    
    /** Status change reason */
    statusChangeReason: string;
    
    /** Delivery confirmation timestamp */
    deliveredAt?: Date;
    
    /** Delivery attempt number */
    attemptNumber: number;
  };
  
  /** Healthcare compliance data */
  compliance: {
    /** Patient consent verification */
    patientConsent: boolean;
    
    /** SMS content category for audit */
    contentCategory: SMSTemplateType;
    
    /** Data retention acknowledgment */
    dataRetentionAcknowledged: boolean;
    
    /** Audit log reference */
    auditLogReference: string;
  };
}

/**
 * SMS template definition for bilingual healthcare communications.
 * 
 * Defines reusable SMS templates with bilingual support, variable substitution,
 * and healthcare compliance categorization for Niger healthcare communications.
 * 
 * @interface SMSTemplate
 */
export interface SMSTemplate {
  /** Unique template identifier */
  templateId: string;
  
  /** Template type for categorization */
  templateType: SMSTemplateType;
  
  /** Template name for identification */
  templateName: string;
  
  /** Template description */
  description: string;
  
  /** Bilingual template content */
  content: {
    /** Hausa language template */
    hausa: string;
    
    /** French language template */
    french: string;
  };
  
  /** Template variables for dynamic content */
  variables: {
    /** Variable name */
    name: string;
    
    /** Variable description */
    description: string;
    
    /** Variable type for validation */
    type: 'string' | 'number' | 'date' | 'phone' | 'currency';
    
    /** Whether variable is required */
    required: boolean;
    
    /** Default value if not provided */
    defaultValue?: string;
    
    /** Validation pattern for input */
    validationPattern?: string;
  }[];
  
  /** Template compliance information */
  compliance: {
    /** Healthcare category */
    category: SMSTemplateType;
    
    /** Patient consent required */
    requiresPatientConsent: boolean;
    
    /** Data retention period in days */
    dataRetentionDays: number;
    
    /** Audit logging required */
    requiresAuditLogging: boolean;
  };
  
  /** Template scheduling preferences */
  scheduling: {
    /** Optimal delivery time window */
    preferredDeliveryWindow: {
      start: string;
      end: string;
    };
    
    /** Respect prayer times */
    respectPrayerTimes: boolean;
    
    /** Respect cultural calendar */
    respectCulturalCalendar: boolean;
  };
  
  /** Template metadata */
  metadata: {
    /** Template version */
    version: string;
    
    /** Created timestamp */
    createdAt: Date;
    
    /** Last updated timestamp */
    updatedAt: Date;
    
    /** Created by user */
    createdBy: string;
    
    /** Template approval status */
    approvalStatus: 'draft' | 'approved' | 'deprecated';
    
    /** Usage statistics */
    usageStats: {
      totalSent: number;
      deliveryRate: number;
      lastUsed: Date;
    };
  };
}

/**
 * SMS delivery analytics and reporting data.
 * 
 * Provides comprehensive SMS delivery metrics for healthcare compliance
 * reporting, performance monitoring, and service optimization.
 * 
 * @interface SMSAnalytics
 */
export interface SMSAnalytics {
  /** Analytics period */
  period: {
    /** Start date of analytics period */
    startDate: Date;
    
    /** End date of analytics period */
    endDate: Date;
    
    /** Period description */
    periodDescription: string;
  };
  
  /** Overall delivery metrics */
  deliveryMetrics: {
    /** Total SMS messages sent */
    totalSent: number;
    
    /** Total SMS messages delivered */
    totalDelivered: number;
    
    /** Total SMS messages failed */
    totalFailed: number;
    
    /** Overall delivery rate percentage */
    deliveryRate: number;
    
    /** Average delivery time in seconds */
    averageDeliveryTime: number;
    
    /** SMS cost summary */
    totalCost: {
      amount: number;
      currency: 'XOF';
    };
  };
  
  /** Language-specific metrics */
  languageMetrics: {
    /** Language code */
    language: SMSLanguage;
    
    /** Messages sent in this language */
    messagesSent: number;
    
    /** Delivery rate for this language */
    deliveryRate: number;
    
    /** Average message length */
    averageLength: number;
    
    /** Unicode message percentage */
    unicodePercentage: number;
  }[];
  
  /** Template performance metrics */
  templateMetrics: {
    /** Template type */
    templateType: SMSTemplateType;
    
    /** Usage count */
    usageCount: number;
    
    /** Delivery success rate */
    successRate: number;
    
    /** Average delivery time */
    averageDeliveryTime: number;
  }[];
  
  /** Time-based delivery patterns */
  deliveryPatterns: {
    /** Hour of day (0-23) */
    hour: number;
    
    /** Messages sent in this hour */
    messagesSent: number;
    
    /** Delivery success rate */
    successRate: number;
  }[];
  
  /** Healthcare compliance metrics */
  complianceMetrics: {
    /** Total messages with patient consent */
    consentedMessages: number;
    
    /** Audit trail completeness percentage */
    auditCompleteness: number;
    
    /** Data retention compliance rate */
    retentionCompliance: number;
    
    /** Template approval compliance rate */
    templateApprovalRate: number;
  };
  
  /** Error analysis */
  errorAnalysis: {
    /** Error code */
    errorCode: string;
    
    /** Error description */
    errorDescription: string;
    
    /** Occurrence count */
    occurrenceCount: number;
    
    /** Error percentage of total failures */
    errorPercentage: number;
    
    /** Resolution recommendations */
    recommendations: string[];
  }[];
}