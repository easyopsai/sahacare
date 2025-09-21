/**
 * Payment domain type definitions for SahaCare mobile money integrations.
 * 
 * Defines comprehensive types for Airtel Money and Moov Money payment processing,
 * including Niger-specific payment workflows, cultural considerations, and
 * healthcare compliance requirements.
 * 
 * @fileoverview Payment type definitions supporting bilingual payment flows in Niger
 * @version 1.0.0
 * @since 2025-08-23
 * @compliance Niger Central Bank mobile money regulations
 * @security PCI-DSS Level 1 compliance for healthcare payment processing
 * @audit Full audit trail required for all payment transactions
 */

/**
 * Supported mobile money providers in Niger.
 * 
 * Limited to providers with healthcare sector partnerships and
 * regulatory approval for medical payment processing.
 */
export type PaymentProvider = 'airtel-money' | 'moov-money';

/**
 * Payment transaction status lifecycle.
 * 
 * Tracks payment progression through Niger mobile money gateway workflows
 * with healthcare-specific statuses for appointment confirmation dependencies.
 */
export type PaymentStatus = 
  | 'pending'           // Payment initiated, awaiting mobile money confirmation
  | 'processing'        // Mobile money gateway processing payment
  | 'completed'         // Payment successful, appointment confirmed
  | 'failed'            // Payment failed, appointment slot released
  | 'cancelled'         // Payment cancelled by user, slot returned to availability
  | 'disputed'          // Payment disputed, requires manual resolution
  | 'refunded';         // Payment refunded due to appointment cancellation

/**
 * Payment amounts in West African CFA Franc (XOF).
 * 
 * Healthcare service pricing aligned with Niger Ministry of Health
 * guidelines for private clinic consultation fees.
 */
export interface PaymentAmount {
  /** Amount in XOF cents (multiply by 100 for actual CFA amount) */
  amount: number;
  
  /** Currency code (always XOF for Niger operations) */
  currency: 'XOF';
  
  /** Service fee breakdown for transparency */
  breakdown: {
    /** Base consultation fee as set by clinic */
    consultationFee: number;
    
    /** Platform processing fee (5% of consultation fee) */
    platformFee: number;
    
    /** Mobile money transaction fee (varies by provider) */
    mobileFee: number;
    
    /** Total amount charged to patient */
    total: number;
  };
}

/**
 * Airtel Money payment request configuration.
 * 
 * Structures payment requests according to Airtel Money Niger API specifications
 * with healthcare sector optimizations for appointment booking workflows.
 * 
 * @interface AirtelMoneyPaymentRequest
 */
export interface AirtelMoneyPaymentRequest {
  /** Unique transaction ID for idempotency and audit trail */
  transactionId: string;
  
  /** Patient phone number in Niger format (+227XXXXXXXX) */
  phoneNumber: string;
  
  /** Payment amount details in XOF */
  amount: PaymentAmount;
  
  /** Healthcare service description for payment confirmation SMS */
  description: string;
  
  /** Patient preferred language for payment confirmation */
  language: 'hausa' | 'french';
  
  /** Appointment reference for payment-appointment linking */
  appointmentReference: string;
  
  /** Clinic identifier for payment routing */
  clinicId: string;
  
  /** Payment expiration timestamp (15 minutes from initiation) */
  expiresAt: Date;
  
  /** Webhook URL for payment status notifications */
  webhookUrl: string;
  
  /** Request metadata for audit and troubleshooting */
  metadata: {
    /** Patient ID for healthcare compliance logging */
    patientId: string;
    
    /** Service type for payment categorization */
    serviceType: string;
    
    /** Request origin (ussd, clinic-dashboard) */
    origin: 'ussd' | 'clinic-dashboard';
    
    /** Request timestamp for audit trail */
    requestedAt: Date;
  };
}

/**
 * Moov Money payment request configuration.
 * 
 * Tailored for Moov Money Niger API integration with healthcare-specific
 * payment flows and cultural calendar optimization for timing.
 * 
 * @interface MoovMoneyPaymentRequest
 */
export interface MoovMoneyPaymentRequest {
  /** Unique payment reference for Moov Money system */
  paymentReference: string;
  
  /** Patient Moov Money account identifier */
  customerMsisdn: string;
  
  /** Payment amount configuration */
  amount: PaymentAmount;
  
  /** Service description in patient's preferred language */
  serviceDescription: string;
  
  /** Language preference for payment notifications */
  language: 'hausa' | 'french';
  
  /** Linked appointment details */
  appointmentDetails: {
    /** Appointment ID for payment-appointment association */
    appointmentId: string;
    
    /** Clinic name for payment confirmation */
    clinicName: string;
    
    /** Scheduled appointment date and time */
    scheduledDateTime: Date;
  };
  
  /** Payment timeout configuration (Niger network optimization) */
  timeout: {
    /** Payment expiration in minutes (default: 15) */
    expirationMinutes: number;
    
    /** Reminder SMS timing (5 minutes before expiration) */
    reminderMinutes: number;
  };
  
  /** Callback configuration for status updates */
  callbacks: {
    /** Success callback URL */
    successUrl: string;
    
    /** Failure callback URL */
    failureUrl: string;
    
    /** Status update webhook URL */
    statusWebhookUrl: string;
  };
}

/**
 * Unified payment response from mobile money providers.
 * 
 * Standardizes payment responses across Airtel Money and Moov Money
 * for consistent handling in appointment booking workflows.
 * 
 * @interface PaymentResponse
 */
export interface PaymentResponse {
  /** Payment transaction identifier */
  transactionId: string;
  
  /** Mobile money provider that processed payment */
  provider: PaymentProvider;
  
  /** Current payment status */
  status: PaymentStatus;
  
  /** Payment amount details */
  amount: PaymentAmount;
  
  /** Provider-specific transaction reference */
  providerReference: string;
  
  /** Payment confirmation details */
  confirmation: {
    /** Provider confirmation code */
    confirmationCode: string;
    
    /** Payment completion timestamp */
    completedAt: Date;
    
    /** Provider success message */
    message: string;
  };
  
  /** Error information if payment failed */
  error?: {
    /** Provider error code */
    code: string;
    
    /** Error message in patient's preferred language */
    message: string;
    
    /** Detailed error description for troubleshooting */
    details: string;
    
    /** Whether error is retryable */
    retryable: boolean;
  };
  
  /** Audit trail information */
  auditTrail: {
    /** Payment initiation timestamp */
    initiatedAt: Date;
    
    /** Payment processing duration in milliseconds */
    processingDuration: number;
    
    /** Payment origin system */
    origin: string;
    
    /** Associated appointment ID */
    appointmentId: string;
  };
}

/**
 * Payment webhook notification structure.
 * 
 * Handles real-time payment status updates from mobile money providers
 * with signature verification and healthcare compliance logging.
 * 
 * @interface PaymentWebhookNotification
 */
export interface PaymentWebhookNotification {
  /** Webhook notification ID for deduplication */
  notificationId: string;
  
  /** Payment transaction reference */
  transactionId: string;
  
  /** Mobile money provider sending notification */
  provider: PaymentProvider;
  
  /** Updated payment status */
  status: PaymentStatus;
  
  /** Notification timestamp from provider */
  timestamp: Date;
  
  /** Provider-specific notification data */
  providerData: {
    /** Original provider response payload */
    rawResponse: object;
    
    /** Provider signature for verification */
    signature: string;
    
    /** Provider notification type */
    notificationType: string;
  };
  
  /** Payment details update */
  paymentUpdate: {
    /** Updated transaction status */
    newStatus: PaymentStatus;
    
    /** Previous transaction status */
    previousStatus: PaymentStatus;
    
    /** Status change reason */
    statusChangeReason: string;
    
    /** Provider confirmation code (if completed) */
    confirmationCode?: string;
  };
  
  /** Healthcare compliance data */
  compliance: {
    /** Patient consent verification */
    patientConsent: boolean;
    
    /** Data retention acknowledgment */
    dataRetentionAcknowledged: boolean;
    
    /** Audit log reference */
    auditLogReference: string;
  };
}

/**
 * Payment transaction entity for database persistence.
 * 
 * Core payment transaction record supporting pre-authorization holds,
 * Niger Central Bank compliance, and healthcare audit trails.
 * 
 * @interface PaymentTransaction
 */
export interface PaymentTransaction {
  /** Unique transaction identifier (UUID) */
  id: string;
  
  /** Associated appointment reference */
  appointmentId: string;
  
  /** Patient identifier for healthcare compliance */
  patientId: string;
  
  /** Mobile money provider used for transaction */
  provider: 'airtel' | 'moov';
  
  /** Transaction amount in XOF cents */
  amount: number;
  
  /** Transaction type for processing workflow */
  type: 'pre_auth' | 'capture' | 'refund';
  
  /** Current transaction status */
  status: 'pending' | 'success' | 'failed' | 'expired' | 'refunded';
  
  /** Provider-specific transaction reference */
  providerTransactionId: string | null;
  
  /** Raw API response from provider for debugging */
  providerResponse: Record<string, any>;
  
  /** Pre-authorization expiration timestamp (48 hours) */
  expiresAt: Date | null;
  
  /** Transaction processing completion timestamp */
  processedAt: Date | null;
  
  /** Transaction creation timestamp */
  createdAt: Date;
  
  /** Last update timestamp */
  updatedAt: Date;
}

/**
 * Payment dispute resolution tracking.
 * 
 * Manages payment disputes specific to healthcare appointments
 * with Niger consumer protection regulation compliance.
 * 
 * @interface PaymentDispute
 */
export interface PaymentDispute {
  /** Dispute reference ID */
  disputeId: string;
  
  /** Original payment transaction ID */
  transactionId: string;
  
  /** Payment provider involved in dispute */
  provider: PaymentProvider;
  
  /** Dispute status tracking */
  status: 'open' | 'investigating' | 'resolved' | 'closed';
  
  /** Dispute details */
  dispute: {
    /** Dispute reason category */
    reason: 'unauthorized' | 'service-not-provided' | 'amount-incorrect' | 'other';
    
    /** Patient description of dispute */
    description: string;
    
    /** Supporting evidence references */
    evidenceReferences: string[];
    
    /** Dispute filing timestamp */
    filedAt: Date;
  };
  
  /** Resolution tracking */
  resolution: {
    /** Resolution status */
    status: 'pending' | 'refund-approved' | 'dispute-rejected' | 'partial-refund';
    
    /** Resolution details */
    details: string;
    
    /** Refund amount if applicable */
    refundAmount?: PaymentAmount;
    
    /** Resolution timestamp */
    resolvedAt?: Date;
    
    /** Resolution authority */
    resolvedBy: string;
  };
  
  /** Healthcare-specific dispute data */
  healthcareContext: {
    /** Associated appointment ID */
    appointmentId: string;

    /** Clinic involved in dispute */
    clinicId: string;

    /** Service provided status */
    serviceProvided: boolean;

    /** Medical service completion status */
    serviceCompletionStatus: string;
  };
}

/**
 * Payment verification request for mobile money transaction status.
 *
 * Enables real-time verification of payment status with mobile money providers
 * for immediate payment confirmation and receipt generation.
 *
 * @interface PaymentVerificationRequest
 */
export interface PaymentVerificationRequest {
  /** Original transaction ID to verify */
  transactionId: string;

  /** Mobile money provider to query */
  provider: PaymentProvider;

  /** Provider-specific transaction reference */
  providerTransactionId: string;

  /** Maximum verification attempts (default: 3) */
  maxAttempts?: number;

  /** Verification timeout in milliseconds (default: 10000) */
  timeoutMs?: number;

  /** Verification request metadata */
  metadata: {
    /** Patient ID for healthcare compliance */
    patientId: string;

    /** Appointment ID for payment-appointment linking */
    appointmentId: string;

    /** Verification initiated by (system, clinic-staff, patient) */
    initiatedBy: 'system' | 'clinic-staff' | 'patient';

    /** Verification request timestamp */
    requestedAt: Date;
  };
}

/**
 * Payment verification response with detailed status information.
 *
 * Provides comprehensive payment status verification results from mobile money
 * providers with error handling for Niger network conditions.
 *
 * @interface PaymentVerificationResponse
 */
export interface PaymentVerificationResponse {
  /** Original transaction ID verified */
  transactionId: string;

  /** Mobile money provider response */
  provider: PaymentProvider;

  /** Current verified payment status */
  status: PaymentStatus;

  /** Provider verification details */
  verification: {
    /** Provider confirmation of transaction existence */
    transactionExists: boolean;

    /** Provider transaction status */
    providerStatus: string;

    /** Provider confirmation code (if completed) */
    confirmationCode?: string;

    /** Transaction completion timestamp from provider */
    completedAt?: Date;

    /** Amount verified by provider */
    verifiedAmount?: PaymentAmount;
  };

  /** Verification metadata */
  metadata: {
    /** Verification attempt number */
    attemptNumber: number;

    /** Verification duration in milliseconds */
    verificationDuration: number;

    /** Provider API response time */
    providerResponseTime: number;

    /** Verification timestamp */
    verifiedAt: Date;
  };

  /** Error information if verification failed */
  error?: {
    /** Verification error type */
    type: 'network-error' | 'provider-error' | 'timeout-error' | 'not-found';

    /** Error code from provider */
    providerErrorCode?: string;

    /** Error message */
    message: string;

    /** Whether verification is retryable */
    retryable: boolean;
  };
}

/**
 * Digital payment receipt with QR code verification.
 *
 * Generates standardized payment receipts for Niger healthcare transactions
 * with QR code verification and bilingual support.
 *
 * @interface PaymentReceipt
 */
export interface PaymentReceipt {
  /** Unique receipt identifier */
  receiptId: string;

  /** Receipt number for patient reference */
  receiptNumber: string;

  /** Original payment transaction ID */
  transactionId: string;

  /** Mobile money provider */
  provider: PaymentProvider;

  /** Payment details */
  payment: {
    /** Payment amount details */
    amount: PaymentAmount;

    /** Provider confirmation code */
    confirmationCode: string;

    /** Payment completion timestamp */
    completedAt: Date;

    /** Provider transaction reference */
    providerReference: string;
  };

  /** Patient information for receipt */
  patient: {
    /** Patient ID (partially masked for privacy) */
    patientId: string;

    /** Patient name */
    name: string;

    /** Patient phone number (partially masked) */
    phoneNumber: string;

    /** Preferred language for receipt */
    language: 'hausa' | 'french';
  };

  /** Appointment details on receipt */
  appointment: {
    /** Appointment reference number */
    appointmentReference: string;

    /** Clinic name */
    clinicName: string;

    /** Service type */
    serviceType: string;

    /** Scheduled appointment date and time */
    scheduledDateTime: Date;
  };

  /** Receipt verification */
  verification: {
    /** QR code for receipt verification */
    qrCode: string;

    /** QR code verification URL */
    verificationUrl: string;

    /** Receipt digital signature */
    digitalSignature: string;

    /** Receipt hash for integrity verification */
    receiptHash: string;
  };

  /** Receipt compliance information */
  compliance: {
    /** Niger Central Bank transaction reference */
    centralBankReference: string;

    /** Healthcare payment category */
    healthcareCategory: 'consultation' | 'treatment' | 'medication' | 'other';

    /** Audit trail reference */
    auditTrailReference: string;

    /** Data retention period (7 years for healthcare) */
    retentionPeriod: number;
  };

  /** Receipt generation metadata */
  metadata: {
    /** Receipt generation timestamp */
    generatedAt: Date;

    /** Receipt format version */
    formatVersion: string;

    /** System that generated receipt */
    generatedBy: string;

    /** Receipt delivery status */
    deliveryStatus: 'pending' | 'sent' | 'delivered' | 'failed';
  };
}

/**
 * Receipt delivery configuration for SMS and digital channels.
 *
 * Manages receipt delivery through multiple channels with cultural calendar
 * integration for optimal delivery timing in Niger.
 *
 * @interface ReceiptDeliveryConfig
 */
export interface ReceiptDeliveryConfig {
  /** Receipt to deliver */
  receipt: PaymentReceipt;

  /** Delivery channels configuration */
  channels: {
    /** SMS delivery configuration */
    sms: {
      /** Enable SMS receipt delivery */
      enabled: boolean;

      /** Phone number for SMS delivery */
      phoneNumber: string;

      /** SMS message language */
      language: 'hausa' | 'french';

      /** Cultural timing preferences */
      culturalTiming: {
        /** Respect prayer times for delivery */
        respectPrayerTimes: boolean;

        /** Preferred delivery time window */
        deliveryWindow: {
          /** Start time (24-hour format) */
          startTime: string;

          /** End time (24-hour format) */
          endTime: string;
        };

        /** Avoid Islamic holidays for delivery */
        avoidIslamicHolidays: boolean;
      };
    };

    /** Email delivery configuration */
    email?: {
      /** Enable email receipt delivery */
      enabled: boolean;

      /** Email address for delivery */
      emailAddress: string;

      /** Email format (html, pdf) */
      format: 'html' | 'pdf';
    };

    /** USSD delivery for receipt access */
    ussd?: {
      /** Enable USSD receipt access */
      enabled: boolean;

      /** USSD session timeout for receipt display */
      sessionTimeout: number;
    };
  };

  /** Delivery retry configuration */
  retry: {
    /** Maximum delivery attempts */
    maxAttempts: number;

    /** Retry interval in minutes */
    retryInterval: number;

    /** Backoff multiplier for retries */
    backoffMultiplier: number;
  };

  /** Delivery confirmation requirements */
  confirmation: {
    /** Require delivery confirmation */
    requireConfirmation: boolean;

    /** Confirmation timeout in hours */
    confirmationTimeout: number;

    /** Resend receipt if not confirmed */
    resendIfNotConfirmed: boolean;
  };
}