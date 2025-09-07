/**
 * Shared types and interfaces for SahaCare Niger Healthcare Platform.
 * 
 * Central export point for all TypeScript interfaces, types, and utilities
 * used across the SahaCare monorepo with Niger healthcare compliance and
 * cultural context considerations.
 * 
 * @fileoverview Main export file for shared types across SahaCare services
 * @version 1.0.0
 * @since 2025-08-23
 * @compliance Niger healthcare data protection standards
 */

// Core entity types
export * from './types/patient.types';
export * from './types/appointment.types';
export * from './types/clinic.types';
export * from './types/payment.types';
export * from './types/sms.types';
export * from './types/ussd.types';
export * from './types/audit.types';
export * from './types/patient-medical-profile.types';

// Shared constants
export * from './constants/languages';
export * from './constants/appointment-status';
export * from './constants/payment-providers';
export * from './constants/niger-regions';

// Utility types and functions
// TODO: Implement utility modules
// export * from './utils/validation';
// export * from './utils/formatting'; 
// export * from './utils/encryption';
// export * from './utils/api-resilience';

// Cultural and localization types
export * from './types/cultural-calendar.types';
export * from './types/localization.types';

// Epic 3: Advanced healthcare features  
export type {
  HealthcareProvider,
  HealthcareFacility,
  ProviderNetworkMembership,
  PatientReferral,
  CrossClinicAppointment,
  ProviderType,
  FacilityType,
  MedicalSpecialization,
  VerificationStatus as ProviderVerificationStatus,
  ReferralStatus,
  UrgencyLevel,
  ProviderNetworkStats,
  AppointmentPreference,
  TransportArrangement,
  CulturalAccommodation
} from './types/provider-network.types';
export type {
  MedicalRecord,
  PatientMedicalHistory,
  MedicalRecordType,
  RecordStatus,
  ConfidentialityLevel,
  SeverityLevel
} from './types/medical-records.types';