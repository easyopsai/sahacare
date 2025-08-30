/**
 * Audit and compliance types for SahaCare Niger Healthcare Platform.
 * 
 * Defines comprehensive audit logging interfaces, compliance tracking types,
 * and healthcare regulation monitoring with 7-year retention requirements
 * and Niger Ministry of Health compliance standards.
 * 
 * @fileoverview Audit trail types with Niger healthcare compliance
 * @version 1.0.0
 * @since 2025-08-25
 * @compliance Niger healthcare audit and data retention regulations
 * @security All audit entries require encryption and immutable storage
 * @audit Self-referential: Audit trail system requires its own audit logging
 */

/**
 * Core audit trail entry for healthcare compliance.
 * 
 * Immutable audit record capturing all healthcare system interactions
 * with patient data, appointments, payments, and system access for
 * Niger Ministry of Health compliance and 7-year retention requirements.
 * 
 * @interface AuditEntry
 */
export interface AuditEntry {
  /** Unique audit entry identifier (UUID format) */
  id: string;
  
  /** Timestamp of audited event (ISO 8601 format) */
  timestamp: Date;
  
  /** Type of event being audited */
  eventType: AuditEventType;
  
  /** Category of audited action */
  eventCategory: AuditEventCategory;
  
  /** Identifier of user/system performing action */
  actorId: string;
  
  /** Type of actor performing action */
  actorType: ActorType;
  
  /** Target resource being accessed or modified */
  resourceId?: string;
  
  /** Type of resource being audited */
  resourceType?: AuditResourceType;
  
  /** Detailed description of audited event */
  description: string;
  
  /** IP address of client/system making request */
  clientIpAddress?: string;
  
  /** User agent or system identifier */
  userAgent?: string;
  
  /** Geographic location if available */
  location?: AuditLocation;
  
  /** Event outcome status */
  outcome: AuditOutcome;
  
  /** Additional context data */
  contextData: AuditContextData;
  
  /** Data classification level */
  dataClassification: DataClassification;
  
  /** Regulatory compliance tags */
  complianceTags: string[];
  
  /** Hash of previous audit entry for chain integrity */
  previousEntryHash?: string;
  
  /** Cryptographic hash of this entry for integrity */
  entryHash: string;
}

/**
 * Types of events requiring audit logging.
 * 
 * Comprehensive enumeration of healthcare system events that must
 * be logged for Niger regulatory compliance and security monitoring.
 */
export enum AuditEventType {
  /** User authentication and authorization events */
  USER_AUTHENTICATION = 'user_authentication',
  
  /** Patient data access events */
  PATIENT_DATA_ACCESS = 'patient_data_access',
  
  /** Patient registration and profile updates */
  PATIENT_MANAGEMENT = 'patient_management',
  
  /** Appointment booking and modifications */
  APPOINTMENT_MANAGEMENT = 'appointment_management',
  
  /** Payment processing and financial transactions */
  PAYMENT_PROCESSING = 'payment_processing',
  
  /** System configuration changes */
  SYSTEM_CONFIGURATION = 'system_configuration',
  
  /** Data export and backup operations */
  DATA_EXPORT = 'data_export',
  
  /** Security policy violations */
  SECURITY_VIOLATION = 'security_violation',
  
  /** System errors and failures */
  SYSTEM_ERROR = 'system_error',
  
  /** Compliance report generation */
  COMPLIANCE_REPORTING = 'compliance_reporting',
  
  /** Data retention and deletion */
  DATA_LIFECYCLE = 'data_lifecycle',
  
  /** USSD session interactions */
  USSD_INTERACTION = 'ussd_interaction',
  
  /** SMS delivery and communications */
  SMS_COMMUNICATION = 'sms_communication',
  
  /** Mobile money transaction processing */
  MOBILE_MONEY_TRANSACTION = 'mobile_money_transaction'
}

/**
 * Categories of audited events for organizational purposes.
 */
export enum AuditEventCategory {
  /** Authentication and access control */
  AUTHENTICATION = 'authentication',
  
  /** Patient healthcare data */
  PATIENT_DATA = 'patient_data',
  
  /** Clinical operations */
  CLINICAL_OPERATIONS = 'clinical_operations',
  
  /** Financial transactions */
  FINANCIAL = 'financial',
  
  /** System administration */
  SYSTEM_ADMIN = 'system_admin',
  
  /** Security and compliance */
  SECURITY_COMPLIANCE = 'security_compliance',
  
  /** Communication channels */
  COMMUNICATIONS = 'communications'
}

/**
 * Types of actors performing audited actions.
 */
export enum ActorType {
  /** Healthcare staff member */
  HEALTHCARE_STAFF = 'healthcare_staff',
  
  /** Patient using system */
  PATIENT = 'patient',
  
  /** System administrator */
  SYSTEM_ADMIN = 'system_admin',
  
  /** Automated system process */
  SYSTEM_PROCESS = 'system_process',
  
  /** External API integration */
  EXTERNAL_API = 'external_api',
  
  /** Anonymous user */
  ANONYMOUS = 'anonymous'
}

/**
 * Types of resources being audited.
 */
export enum AuditResourceType {
  /** Patient healthcare record */
  PATIENT_RECORD = 'patient_record',
  
  /** Healthcare appointment */
  APPOINTMENT = 'appointment',
  
  /** Payment transaction */
  PAYMENT_TRANSACTION = 'payment_transaction',
  
  /** Healthcare clinic information */
  CLINIC = 'clinic',
  
  /** System configuration */
  SYSTEM_CONFIG = 'system_config',
  
  /** User account */
  USER_ACCOUNT = 'user_account',
  
  /** Audit log entry */
  AUDIT_LOG = 'audit_log',
  
  /** USSD session */
  USSD_SESSION = 'ussd_session',
  
  /** SMS message */
  SMS_MESSAGE = 'sms_message'
}

/**
 * Audit event outcome status.
 */
export enum AuditOutcome {
  /** Operation completed successfully */
  SUCCESS = 'success',
  
  /** Operation failed due to error */
  FAILURE = 'failure',
  
  /** Operation was denied due to permissions */
  DENIED = 'denied',
  
  /** Operation was cancelled by user */
  CANCELLED = 'cancelled',
  
  /** Operation is pending completion */
  PENDING = 'pending'
}

/**
 * Geographic location context for audit entries.
 */
export interface AuditLocation {
  /** Country code (NE for Niger) */
  countryCode: string;
  
  /** Niger administrative region */
  region?: string;
  
  /** City or locality */
  city?: string;
  
  /** GPS coordinates if available */
  coordinates?: {
    latitude: number;
    longitude: number;
  };
}

/**
 * Additional context data for audit entries.
 * 
 * Flexible structure for storing event-specific metadata
 * while maintaining structured audit trail requirements.
 */
export interface AuditContextData {
  /** Session identifier if applicable */
  sessionId?: string;
  
  /** Request identifier for correlation */
  requestId?: string;
  
  /** Changed data fields */
  changedFields?: string[];
  
  /** Previous values for changed fields */
  previousValues?: { [key: string]: any };
  
  /** New values for changed fields */
  newValues?: { [key: string]: any };
  
  /** Error details if applicable */
  errorDetails?: {
    errorCode: string;
    errorMessage: string;
    stackTrace?: string;
  };
  
  /** Performance metrics */
  performanceMetrics?: {
    responseTimeMs: number;
    queryCount?: number;
  };
  
  /** Integration context */
  integrationContext?: {
    externalSystemId: string;
    externalReferenceId?: string;
    apiEndpoint?: string;
  };
}

/**
 * Data classification levels for privacy protection.
 */
export enum DataClassification {
  /** Public information with no privacy concerns */
  PUBLIC = 'public',
  
  /** Internal system data */
  INTERNAL = 'internal',
  
  /** Confidential healthcare information */
  CONFIDENTIAL = 'confidential',
  
  /** Highly sensitive patient data */
  HIGHLY_SENSITIVE = 'highly_sensitive',
  
  /** Restricted access only */
  RESTRICTED = 'restricted'
}

/**
 * Compliance report generation interface.
 * 
 * Interface for generating regulatory compliance reports
 * from audit trail data for Niger healthcare authorities.
 */
export interface ComplianceReport {
  /** Report identifier */
  reportId: string;
  
  /** Report generation timestamp */
  generatedAt: Date;
  
  /** Report type */
  reportType: ComplianceReportType;
  
  /** Reporting period start */
  periodStart: Date;
  
  /** Reporting period end */
  periodEnd: Date;
  
  /** Report summary statistics */
  summary: ComplianceReportSummary;
  
  /** Detailed audit entries */
  auditEntries: AuditEntry[];
  
  /** Compliance violations identified */
  violations: ComplianceViolation[];
  
  /** Report generation context */
  generationContext: {
    generatedBy: string;
    generatorType: ActorType;
    requestingAuthority?: string;
  };
  
  /** Digital signature for report integrity */
  digitalSignature: string;
}

/**
 * Types of compliance reports.
 */
export enum ComplianceReportType {
  /** Monthly regulatory compliance report */
  MONTHLY_COMPLIANCE = 'monthly_compliance',
  
  /** Patient data access report */
  PATIENT_DATA_ACCESS = 'patient_data_access',
  
  /** Financial transaction audit */
  FINANCIAL_AUDIT = 'financial_audit',
  
  /** Security incident report */
  SECURITY_INCIDENT = 'security_incident',
  
  /** Data breach notification */
  DATA_BREACH = 'data_breach',
  
  /** Annual compliance assessment */
  ANNUAL_ASSESSMENT = 'annual_assessment',
  
  /** Custom regulatory inquiry response */
  REGULATORY_INQUIRY = 'regulatory_inquiry'
}

/**
 * Compliance report summary statistics.
 */
export interface ComplianceReportSummary {
  /** Total audit entries in period */
  totalAuditEntries: number;
  
  /** Successful operations count */
  successfulOperations: number;
  
  /** Failed operations count */
  failedOperations: number;
  
  /** Security violations count */
  securityViolations: number;
  
  /** Patient data access count */
  patientDataAccesses: number;
  
  /** Unique users/systems active */
  activeUsers: number;
  
  /** Average response time */
  averageResponseTimeMs: number;
  
  /** Compliance score percentage */
  complianceScore: number;
}

/**
 * Compliance violation tracking.
 */
export interface ComplianceViolation {
  /** Violation identifier */
  violationId: string;
  
  /** Timestamp of violation */
  timestamp: Date;
  
  /** Type of compliance violation */
  violationType: ComplianceViolationType;
  
  /** Severity level */
  severity: ViolationSeverity;
  
  /** Description of violation */
  description: string;
  
  /** Related audit entry */
  relatedAuditEntryId: string;
  
  /** Affected resources */
  affectedResources: string[];
  
  /** Remediation actions taken */
  remediationActions: string[];
  
  /** Current status */
  status: ViolationStatus;
  
  /** Assigned investigator */
  assignedInvestigator?: string;
  
  /** Resolution timestamp */
  resolvedAt?: Date;
}

/**
 * Types of compliance violations.
 */
export enum ComplianceViolationType {
  /** Unauthorized data access */
  UNAUTHORIZED_ACCESS = 'unauthorized_access',
  
  /** Data retention policy violation */
  DATA_RETENTION_VIOLATION = 'data_retention_violation',
  
  /** Privacy policy breach */
  PRIVACY_BREACH = 'privacy_breach',
  
  /** Security policy violation */
  SECURITY_VIOLATION = 'security_violation',
  
  /** Audit trail tampering */
  AUDIT_TAMPERING = 'audit_tampering',
  
  /** Regulatory reporting failure */
  REPORTING_FAILURE = 'reporting_failure',
  
  /** Patient consent violation */
  CONSENT_VIOLATION = 'consent_violation'
}

/**
 * Violation severity levels.
 */
export enum ViolationSeverity {
  /** Low impact violation */
  LOW = 'low',
  
  /** Medium impact violation */
  MEDIUM = 'medium',
  
  /** High impact violation requiring immediate attention */
  HIGH = 'high',
  
  /** Critical violation requiring urgent remediation */
  CRITICAL = 'critical'
}

/**
 * Violation status tracking.
 */
export enum ViolationStatus {
  /** Violation identified and recorded */
  IDENTIFIED = 'identified',
  
  /** Under investigation */
  UNDER_INVESTIGATION = 'under_investigation',
  
  /** Remediation in progress */
  REMEDIATION_IN_PROGRESS = 'remediation_in_progress',
  
  /** Violation resolved */
  RESOLVED = 'resolved',
  
  /** False positive - not a violation */
  FALSE_POSITIVE = 'false_positive'
}

/**
 * Audit trail search and filtering criteria.
 */
export interface AuditSearchCriteria {
  /** Filter by event type */
  eventType?: AuditEventType;
  
  /** Filter by event category */
  eventCategory?: AuditEventCategory;
  
  /** Filter by actor ID */
  actorId?: string;
  
  /** Filter by actor type */
  actorType?: ActorType;
  
  /** Filter by resource ID */
  resourceId?: string;
  
  /** Filter by resource type */
  resourceType?: AuditResourceType;
  
  /** Filter by outcome */
  outcome?: AuditOutcome;
  
  /** Filter by date range start */
  dateFrom?: Date;
  
  /** Filter by date range end */
  dateTo?: Date;
  
  /** Filter by data classification */
  dataClassification?: DataClassification;
  
  /** Filter by compliance tags */
  complianceTags?: string[];
  
  /** Search in description text */
  descriptionContains?: string;
  
  /** Pagination offset */
  offset?: number;
  
  /** Pagination limit (max 1000) */
  limit?: number;
  
  /** Sort field */
  sortBy?: 'timestamp' | 'eventType' | 'actorId';
  
  /** Sort direction */
  sortDirection?: 'asc' | 'desc';
}

/**
 * Audit trail integrity validation.
 */
export interface AuditIntegrityCheck {
  /** Validation timestamp */
  validatedAt: Date;
  
  /** Range of entries validated */
  validationRange: {
    startEntryId: string;
    endEntryId: string;
    entryCount: number;
  };
  
  /** Validation results */
  validationResults: {
    isValid: boolean;
    brokenChainCount: number;
    corruptedEntries: string[];
    missingEntries: string[];
  };
  
  /** Validation method used */
  validationMethod: 'hash_chain' | 'digital_signature' | 'merkle_tree';
  
  /** Validator information */
  validatedBy: {
    validatorId: string;
    validatorType: ActorType;
  };
}