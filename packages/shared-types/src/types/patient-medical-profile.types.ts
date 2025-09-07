/**
 * Patient Medical Profile Types for SahaCare Niger Healthcare Platform
 * 
 * Core medical profile interface focused on healthcare compliance,
 * emergency contact information, and Niger-specific medical requirements
 * for appointment booking and basic healthcare delivery.
 * 
 * @fileoverview Core patient medical profile with healthcare compliance
 * @version 1.0.0 
 * @since 2025-08-31
 * @compliance Niger healthcare data protection and retention standards
 * @security Medical profile fields require AES-256-GCM encryption at rest
 * @audit All medical profile access requires audit logging for 7-year retention
 */

/**
 * Core patient medical profile for healthcare compliance and emergency care.
 * 
 * Simplified medical profile focused on essential health information
 * required for appointment booking, emergency situations, and healthcare
 * compliance in Niger healthcare system context.
 * 
 * @interface PatientMedicalProfile
 */
export interface PatientMedicalProfile {
  /** Unique medical profile identifier (UUID format) */
  id: string;
  
  /** Associated patient identifier */
  patientId: string;
  
  /** Blood type if known */
  bloodType?: BloodType;
  
  /** Known allergies with severity levels */
  allergies: MedicalAllergy[];
  
  /** Current chronic conditions */
  chronicConditions: ChronicCondition[];
  
  /** Current medications being taken */
  currentMedications: CurrentMedication[];
  
  /** Emergency contact information (encrypted) */
  emergencyContacts: EmergencyContact[];
  
  /** Emergency medical information (encrypted) */
  emergencyMedicalInfo?: string;
  
  /** Insurance provider information */
  insuranceProvider?: string;
  
  /** Insurance policy number (encrypted) */
  insurancePolicyNumber?: string;
  
  /** Medical profile creation consent */
  medicalConsentGiven: boolean;
  
  /** Family contact sharing consent */
  familyContactConsent: boolean;
  
  /** Data retention consent per Niger healthcare regulations */
  dataRetentionConsent: boolean;
  
  /** Last medical profile update */
  lastUpdated: Date;
  
  /** Healthcare provider who last updated profile */
  lastUpdatedBy: string;
  
  /** Profile completeness score (0-100) */
  completenessScore: number;
  
  /** Profile verification status */
  verificationStatus: ProfileVerificationStatus;
  
  /** Cultural and religious healthcare considerations */
  culturalConsiderations: CulturalHealthcarePreferences;
  
  /** Profile creation timestamp */
  createdAt: Date;
  
  /** Profile last modification timestamp */
  updatedAt: Date;
}

/**
 * Blood type enumeration for emergency medical care.
 */
export enum BloodType {
  A_POSITIVE = 'A+',
  A_NEGATIVE = 'A-',
  B_POSITIVE = 'B+',
  B_NEGATIVE = 'B-',
  AB_POSITIVE = 'AB+',
  AB_NEGATIVE = 'AB-',
  O_POSITIVE = 'O+',
  O_NEGATIVE = 'O-',
  UNKNOWN = 'unknown'
}

/**
 * Medical allergy with Niger-specific considerations.
 */
export interface MedicalAllergy {
  /** Allergy identifier */
  id: string;
  
  /** Allergen name */
  allergen: string;
  
  /** Allergy type category */
  type: AllergyType;
  
  /** Severity level of allergic reaction */
  severity: AllergySeverity;
  
  /** Typical reaction symptoms */
  symptoms: string[];
  
  /** Date allergy was first identified */
  identifiedDate: Date;
  
  /** Healthcare provider who identified allergy */
  identifiedBy: string;
  
  /** Treatment or management notes */
  managementNotes?: string;
}

/**
 * Allergy type categories common in Niger healthcare.
 */
export enum AllergyType {
  /** Food allergies */
  FOOD = 'food',
  
  /** Medication allergies */
  MEDICATION = 'medication',
  
  /** Environmental allergies */
  ENVIRONMENTAL = 'environmental',
  
  /** Traditional medicine allergies */
  TRADITIONAL_MEDICINE = 'traditional_medicine',
  
  /** Other allergy types */
  OTHER = 'other'
}

/**
 * Allergy severity levels for emergency response.
 */
export enum AllergySeverity {
  /** Mild reaction, monitoring required */
  MILD = 'mild',
  
  /** Moderate reaction, treatment may be needed */
  MODERATE = 'moderate',
  
  /** Severe reaction, immediate treatment required */
  SEVERE = 'severe',
  
  /** Life-threatening, emergency response required */
  ANAPHYLACTIC = 'anaphylactic'
}

/**
 * Chronic medical condition affecting ongoing care.
 */
export interface ChronicCondition {
  /** Condition identifier */
  id: string;
  
  /** Medical condition name */
  conditionName: string;
  
  /** ICD-10 code if available */
  icd10Code?: string;
  
  /** Date condition was diagnosed */
  diagnosisDate: Date;
  
  /** Current condition status */
  status: ConditionStatus;
  
  /** Severity level */
  severity: ConditionSeverity;
  
  /** Managing healthcare provider */
  managingProvider?: string;
  
  /** Current treatment approach */
  currentTreatment?: string;
  
  /** Impact on appointment scheduling */
  schedulingConsiderations?: string;
}

/**
 * Medical condition status tracking.
 */
export enum ConditionStatus {
  /** Condition is actively being treated */
  ACTIVE = 'active',
  
  /** Condition is stable/managed */
  STABLE = 'stable',
  
  /** Condition is in remission */
  REMISSION = 'remission',
  
  /** Condition has been resolved */
  RESOLVED = 'resolved'
}

/**
 * Medical condition severity levels.
 */
export enum ConditionSeverity {
  /** Mild condition with minimal impact */
  MILD = 'mild',
  
  /** Moderate condition requiring regular care */
  MODERATE = 'moderate',
  
  /** Severe condition requiring intensive management */
  SEVERE = 'severe',
  
  /** Critical condition requiring immediate attention */
  CRITICAL = 'critical'
}

/**
 * Current medication information for healthcare providers.
 */
export interface CurrentMedication {
  /** Medication identifier */
  id: string;
  
  /** Medication name */
  medicationName: string;
  
  /** Dosage information */
  dosage: string;
  
  /** Frequency of administration */
  frequency: MedicationFrequency;
  
  /** Date medication was started */
  startDate: Date;
  
  /** Prescribing healthcare provider */
  prescribedBy: string;
  
  /** Reason for medication */
  indication: string;
  
  /** Important medication notes */
  notes?: string;
}

/**
 * Medication frequency options.
 */
export enum MedicationFrequency {
  /** Once daily */
  ONCE_DAILY = 'once_daily',
  
  /** Twice daily */
  TWICE_DAILY = 'twice_daily',
  
  /** Three times daily */
  THREE_TIMES_DAILY = 'three_times_daily',
  
  /** Four times daily */
  FOUR_TIMES_DAILY = 'four_times_daily',
  
  /** As needed */
  AS_NEEDED = 'as_needed',
  
  /** Weekly */
  WEEKLY = 'weekly',
  
  /** Monthly */
  MONTHLY = 'monthly'
}

/**
 * Emergency contact information (encrypted fields).
 */
export interface EmergencyContact {
  /** Emergency contact identifier */
  id: string;
  
  /** Contact person's full name (encrypted) */
  name: string;
  
  /** Relationship to patient */
  relationship: ContactRelationship;
  
  /** Primary contact phone number (encrypted) */
  phoneNumber: string;
  
  /** Secondary contact phone number (encrypted) */
  alternatePhoneNumber?: string;
  
  /** Contact priority order (1 = primary, 2 = secondary, etc.) */
  priority: number;
  
  /** Contact person's preferred language */
  preferredLanguage: 'hausa' | 'french';
  
  /** Additional contact notes */
  notes?: string;
  
  /** Whether contact has been verified */
  verified: boolean;
  
  /** Last verification date */
  lastVerified?: Date;
}

/**
 * Emergency contact relationship types.
 */
export enum ContactRelationship {
  /** Spouse/partner */
  SPOUSE = 'spouse',
  
  /** Parent */
  PARENT = 'parent',
  
  /** Child */
  CHILD = 'child',
  
  /** Sibling */
  SIBLING = 'sibling',
  
  /** Other family member */
  FAMILY_MEMBER = 'family_member',
  
  /** Friend */
  FRIEND = 'friend',
  
  /** Community leader/elder */
  COMMUNITY_LEADER = 'community_leader',
  
  /** Other relationship */
  OTHER = 'other'
}

/**
 * Profile verification status for healthcare compliance.
 */
export enum ProfileVerificationStatus {
  /** Profile has been verified by healthcare provider */
  VERIFIED = 'verified',
  
  /** Profile verification is pending */
  PENDING = 'pending',
  
  /** Profile requires updates/reverification */
  NEEDS_UPDATE = 'needs_update',
  
  /** Profile is incomplete */
  INCOMPLETE = 'incomplete'
}

/**
 * Cultural and religious healthcare preferences for Niger context.
 */
export interface CulturalHealthcarePreferences {
  /** Gender preference for healthcare provider */
  providerGenderPreference?: 'male' | 'female' | 'no_preference';
  
  /** Religious dietary restrictions */
  dietaryRestrictions: string[];
  
  /** Prayer time accommodation needs */
  prayerTimeAccommodation: boolean;
  
  /** Traditional medicine integration preferences */
  traditionalMedicineIntegration: boolean;
  
  /** Family involvement in healthcare decisions */
  familyInvolvementLevel: FamilyInvolvementLevel;
  
  /** Language preference for medical discussions */
  medicalLanguagePreference: 'hausa' | 'french';
  
  /** Cultural considerations for treatment */
  culturalNotes?: string;
}

/**
 * Family involvement levels in healthcare decisions.
 */
export enum FamilyInvolvementLevel {
  /** Patient makes all decisions independently */
  MINIMAL = 'minimal',
  
  /** Family consulted but patient decides */
  CONSULTATIVE = 'consultative',
  
  /** Family heavily involved in decisions */
  COLLABORATIVE = 'collaborative',
  
  /** Family makes primary healthcare decisions */
  FAMILY_DIRECTED = 'family_directed'
}

/**
 * Medical profile creation request interface.
 */
export interface CreateMedicalProfileRequest {
  /** Patient identifier */
  patientId: string;
  
  /** Blood type if known */
  bloodType?: BloodType;
  
  /** Known allergies */
  allergies: Omit<MedicalAllergy, 'id'>[];
  
  /** Chronic conditions */
  chronicConditions: Omit<ChronicCondition, 'id'>[];
  
  /** Current medications */
  currentMedications: Omit<CurrentMedication, 'id'>[];
  
  /** Emergency contacts */
  emergencyContacts: Omit<EmergencyContact, 'id'>[];
  
  /** Emergency medical information */
  emergencyMedicalInfo?: string;
  
  /** Insurance information */
  insuranceProvider?: string;
  insurancePolicyNumber?: string;
  
  /** Required consent acknowledgments */
  medicalConsentGiven: boolean;
  familyContactConsent: boolean;
  dataRetentionConsent: boolean;
  
  /** Cultural healthcare preferences */
  culturalConsiderations: CulturalHealthcarePreferences;
  
  /** Creating healthcare provider identifier */
  createdBy: string;
}

/**
 * Medical profile update request interface.
 */
export interface UpdateMedicalProfileRequest {
  /** Updated blood type */
  bloodType?: BloodType;
  
  /** Updated allergies */
  allergies?: MedicalAllergy[];
  
  /** Updated chronic conditions */
  chronicConditions?: ChronicCondition[];
  
  /** Updated current medications */
  currentMedications?: CurrentMedication[];
  
  /** Updated emergency contacts */
  emergencyContacts?: EmergencyContact[];
  
  /** Updated emergency medical information */
  emergencyMedicalInfo?: string;
  
  /** Updated insurance information */
  insuranceProvider?: string;
  insurancePolicyNumber?: string;
  
  /** Updated cultural preferences */
  culturalConsiderations?: CulturalHealthcarePreferences;
  
  /** Updating healthcare provider identifier */
  updatedBy: string;
}