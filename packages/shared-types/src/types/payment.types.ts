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