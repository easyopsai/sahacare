/**
 * Patient-related types for SahaCare Niger Healthcare Platform.
 * 
 * Defines patient entity interfaces, phone number validation types,
 * and patient status enums with Niger healthcare compliance and
 * cultural considerations including Islamic naming conventions.
 * 
 * @fileoverview Patient entity types with Niger healthcare compliance
 * @version 1.0.0
 * @since 2025-08-25
 * @compliance Niger healthcare data protection standards
 * @security Patient data fields require encryption at rest and in transit
 * @audit All patient data access must be logged for 7-year retention
 */

/**
 * Core patient entity supporting bilingual healthcare workflows in Niger.
 * 
 * Stores patient information with cultural naming conventions, language
 * preferences, and healthcare compliance fields for Niger regulations.
 * 
 * @interface Patient
 */
export interface Patient {
  /** Unique patient identifier (UUID format) */
  id: string;
  
  /** Niger phone number in +227XXXXXXXX format */
  phoneNumber: string;
  
  /** Persistent language preference for all patient communications */
  preferredLanguage: 'hausa' | 'french';
  
  /** Patient first name in preferred language */
  firstName: string;
  
  /** Patient last name in preferred language */
  lastName: string;
  
  /** Date of birth for appointment scheduling and medical records */
  dateOfBirth: Date;
  
  /** Emergency contact information (encrypted field) */
  emergencyContact?: string;
  
  /** Consent for data retention per Niger healthcare regulations */
  dataRetentionConsent: boolean;
  
  /** Patient registration timestamp */
  createdAt: Date;
  
  /** Last profile update timestamp */
  updatedAt: Date;
  
  /** Account status for healthcare access control */
  status: PatientStatus;
  
  /** Preferred clinic for regular appointments */
  preferredClinicId?: string;
}

/**
 * Patient account status enumeration.
 * 
 * Controls patient access to healthcare services with compliance
 * tracking for Niger healthcare regulations.
 */
export enum PatientStatus {
  /** Active patient with full healthcare access */
  ACTIVE = 'active',
  
  /** Inactive patient requiring reactivation */
  INACTIVE = 'inactive',
  
  /** Suspended account pending review */
  SUSPENDED = 'suspended',
  
  /** Blocked patient access due to compliance issues */
  BLOCKED = 'blocked'
}

/**
 * Patient creation request payload for registration workflows.
 * 
 * Input validation interface for new patient registration via
 * USSD (*99#) and mobile interfaces with required consent fields.
 */
export interface CreatePatientRequest {
  /** Niger phone number in +227XXXXXXXX format */
  phoneNumber: string;
  
  /** Preferred communication language */
  preferredLanguage: 'hausa' | 'french';
  
  /** Patient first name */
  firstName: string;
  
  /** Patient last name */
  lastName: string;
  
  /** Patient date of birth */
  dateOfBirth: Date;
  
  /** Emergency contact phone number (optional) */
  emergencyContact?: string;
  
  /** Required consent for healthcare data processing */
  dataRetentionConsent: boolean;
  
  /** Optional preferred clinic selection */
  preferredClinicId?: string;
}

/**
 * Patient profile update payload.
 * 
 * Partial update interface allowing modification of mutable
 * patient profile fields with audit trail requirements.
 */
export interface UpdatePatientRequest {
  /** Updated first name */
  firstName?: string;
  
  /** Updated last name */
  lastName?: string;
  
  /** Updated language preference */
  preferredLanguage?: 'hausa' | 'french';
  
  /** Updated emergency contact */
  emergencyContact?: string;
  
  /** Updated preferred clinic */
  preferredClinicId?: string;
  
  /** Updated account status (admin only) */
  status?: PatientStatus;
}

/**
 * Patient search criteria for clinic management interfaces.
 * 
 * Search interface supporting phone number lookup, name search,
 * and clinic-based patient filtering for healthcare staff workflows.
 */
export interface PatientSearchCriteria {
  /** Search by phone number (exact match) */
  phoneNumber?: string;
  
  /** Search by first name (partial match) */
  firstName?: string;
  
  /** Search by last name (partial match) */
  lastName?: string;
  
  /** Filter by patient status */
  status?: PatientStatus;
  
  /** Filter by preferred clinic */
  preferredClinicId?: string;
  
  /** Filter by language preference */
  preferredLanguage?: 'hausa' | 'french';
  
  /** Pagination offset */
  offset?: number;
  
  /** Pagination limit (max 50) */
  limit?: number;
}

/**
 * Niger phone number validation result.
 * 
 * Validation interface for Niger telecom provider detection
 * and phone number format compliance.
 */
export interface PhoneNumberValidation {
  /** Whether phone number is valid Niger format */
  isValid: boolean;
  
  /** Detected telecom provider */
  provider: 'airtel' | 'orange' | 'moov' | 'unknown';
  
  /** Normalized phone number in +227XXXXXXXX format */
  normalized: string;
  
  /** Validation error message if invalid */
  error?: string;
}