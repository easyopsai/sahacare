/**
 * Localization types for SahaCare Niger Healthcare Platform.
 * 
 * Defines multilingual support interfaces, translation management,
 * and cultural adaptation types for Hausa and French languages
 * with healthcare-specific terminology and Niger cultural context.
 * 
 * @fileoverview Localization types with Niger healthcare terminology
 * @version 1.0.0
 * @since 2025-08-25
 * @compliance Niger language requirements and cultural sensitivity
 * @cultural Supports Hausa and French with medical terminology accuracy
 */

import { SupportedLanguage } from '../constants/languages';

// SupportedLanguage is imported from constants/languages.ts to avoid duplication

/**
 * Text direction for different languages.
 */
export enum TextDirection {
  /** Left-to-right text direction */
  LTR = 'ltr',
  
  /** Right-to-left text direction */
  RTL = 'rtl'
}

/**
 * Translation entry interface.
 * 
 * Represents a single translatable text entry with
 * support for plural forms and context-specific variations.
 */
export interface TranslationEntry {
  /** Unique identifier for the translation key */
  key: string;
  
  /** Translation namespace for organization */
  namespace: string;
  
  /** Text in Hausa */
  hausa: string;
  
  /** Text in French */
  french: string;
  
  /** Plural forms if applicable */
  plurals?: {
    hausa?: {
      zero?: string;
      one?: string;
      few?: string;
      many?: string;
      other?: string;
    };
    french?: {
      zero?: string;
      one?: string;
      few?: string;
      many?: string;
      other?: string;
    };
  };
  
  /** Context information for translators */
  context?: string;
  
  /** Maximum character length for UI constraints */
  maxLength?: number;
  
  /** Whether this text appears in USSD interfaces */
  isUSSDText: boolean;
  
  /** Medical terminology accuracy level */
  medicalTerminologyLevel?: MedicalTerminologyLevel;
  
  /** Last update timestamp */
  updatedAt: Date;
  
  /** Translation status */
  status: TranslationStatus;
}

/**
 * Medical terminology accuracy levels.
 */
export enum MedicalTerminologyLevel {
  /** General healthcare terminology */
  GENERAL = 'general',
  
  /** Specialized medical terms */
  SPECIALIZED = 'specialized',
  
  /** Clinical/professional terminology */
  CLINICAL = 'clinical',
  
  /** Patient-friendly terminology */
  PATIENT_FRIENDLY = 'patient_friendly'
}

/**
 * Translation status enumeration.
 */
export enum TranslationStatus {
  /** Translation is complete and approved */
  APPROVED = 'approved',
  
  /** Translation is complete but needs review */
  PENDING_REVIEW = 'pending_review',
  
  /** Translation is in progress */
  IN_PROGRESS = 'in_progress',
  
  /** Translation needs updating */
  NEEDS_UPDATE = 'needs_update',
  
  /** Translation is missing */
  MISSING = 'missing'
}

/**
 * Localization namespace organization.
 * 
 * Organizes translations by functional areas for better
 * management and context-specific terminology.
 */
export enum LocalizationNamespace {
  /** Common UI elements */
  COMMON = 'common',
  
  /** Patient-related terminology */
  PATIENT = 'patient',
  
  /** Appointment booking terminology */
  APPOINTMENT = 'appointment',
  
  /** Healthcare services terminology */
  HEALTHCARE = 'healthcare',
  
  /** Payment and billing terminology */
  PAYMENT = 'payment',
  
  /** USSD interface text */
  USSD = 'ussd',
  
  /** SMS message templates */
  SMS = 'sms',
  
  /** Error messages */
  ERRORS = 'errors',
  
  /** Validation messages */
  VALIDATION = 'validation',
  
  /** System notifications */
  NOTIFICATIONS = 'notifications',
  
  /** Help and support text */
  HELP = 'help',
  
  /** Medical terminology */
  MEDICAL = 'medical',
  
  /** Cultural and religious terms */
  CULTURAL = 'cultural',
  
  /** Regional and geographic terms */
  GEOGRAPHIC = 'geographic'
}

/**
 * Character encoding and display constraints.
 * 
 * Defines character set limitations and display constraints
 * for different output channels (USSD, SMS, mobile apps).
 */
export interface DisplayConstraints {
  /** Maximum characters for USSD display */
  ussdMaxChars: number;
  
  /** Maximum characters per line for USSD */
  ussdMaxCharsPerLine: number;
  
  /** Maximum characters for SMS */
  smsMaxChars: number;
  
  /** Maximum characters for mobile app display */
  mobileMaxChars?: number;
  
  /** Supported character sets */
  supportedCharSets: string[];
  
  /** Whether special characters are supported */
  supportsSpecialChars: boolean;
  
  /** Line break preferences */
  lineBreakPreference: 'lf' | 'crlf' | 'cr';
}

/**
 * Cultural adaptation settings.
 * 
 * Settings for adapting content to Niger cultural context
 * including date formats, number formats, and cultural sensitivities.
 */
export interface CulturalAdaptation {
  /** Date format preferences */
  dateFormat: {
    hausa: string;
    french: string;
  };
  
  /** Time format preferences (12h/24h) */
  timeFormat: {
    hausa: '12h' | '24h';
    french: '12h' | '24h';
  };
  
  /** Number format preferences */
  numberFormat: {
    decimalSeparator: string;
    thousandsSeparator: string;
    currencyPosition: 'before' | 'after';
  };
  
  /** Cultural sensitivity flags */
  culturalFlags: {
    /** Respect Islamic prayer times in scheduling */
    respectPrayerTimes: boolean;
    
    /** Use culturally appropriate greetings */
    culturalGreetings: boolean;
    
    /** Gender-sensitive healthcare terminology */
    genderSensitiveTerms: boolean;
    
    /** Age-appropriate communication styles */
    ageAppropriateStyles: boolean;
  };
  
  /** Regional variations */
  regionalVariations: {
    /** Region-specific terminology */
    regionSpecificTerms: boolean;
    
    /** Local dialect adaptations */
    dialectAdaptations: boolean;
  };
}

/**
 * Translation interpolation parameters.
 * 
 * Parameters for dynamic text interpolation in translations
 * with type safety and formatting support.
 */
export interface InterpolationParams {
  /** Patient name */
  patientName?: string;
  
  /** Clinic name */
  clinicName?: string;
  
  /** Appointment date */
  appointmentDate?: Date;
  
  /** Appointment time */
  appointmentTime?: string;
  
  /** Service type */
  serviceType?: string;
  
  /** Payment amount */
  paymentAmount?: number;
  
  /** Phone number */
  phoneNumber?: string;
  
  /** Region name */
  regionName?: string;
  
  /** Generic string parameters */
  [key: string]: string | number | Date | boolean | undefined;
}

/**
 * Localized content interface.
 * 
 * Container for localized content with metadata
 * and formatting information.
 */
export interface LocalizedContent {
  /** Content text in requested language */
  text: string;
  
  /** Language of the content */
  language: SupportedLanguage;
  
  /** Text direction */
  direction: TextDirection;
  
  /** Character count */
  characterCount: number;
  
  /** Whether content was truncated for display constraints */
  isTruncated: boolean;
  
  /** Original translation key */
  translationKey: string;
  
  /** Namespace of the translation */
  namespace: LocalizationNamespace;
  
  /** Applied interpolation parameters */
  interpolationParams?: InterpolationParams;
  
  /** Display constraints applied */
  appliedConstraints?: DisplayConstraints;
  
  /** Cultural adaptations applied */
  culturalAdaptations?: string[];
}

/**
 * Translation request interface.
 * 
 * Request interface for retrieving localized content
 * with interpolation and formatting options.
 */
export interface TranslationRequest {
  /** Translation key to retrieve */
  key: string;
  
  /** Target language */
  language: SupportedLanguage;
  
  /** Namespace to search in */
  namespace?: LocalizationNamespace;
  
  /** Interpolation parameters */
  params?: InterpolationParams;
  
  /** Plural count for plural forms */
  count?: number;
  
  /** Display constraints to apply */
  constraints?: Partial<DisplayConstraints>;
  
  /** Whether to apply cultural adaptations */
  applyCulturalAdaptations?: boolean;
  
  /** Fallback language if translation missing */
  fallbackLanguage?: SupportedLanguage;
}

/**
 * Bulk translation request.
 * 
 * Request interface for retrieving multiple translations
 * efficiently with shared parameters.
 */
export interface BulkTranslationRequest {
  /** Array of translation keys */
  keys: string[];
  
  /** Target language */
  language: SupportedLanguage;
  
  /** Common namespace for all keys */
  namespace?: LocalizationNamespace;
  
  /** Shared interpolation parameters */
  sharedParams?: InterpolationParams;
  
  /** Key-specific interpolation parameters */
  keySpecificParams?: Record<string, InterpolationParams>;
  
  /** Display constraints to apply to all */
  constraints?: Partial<DisplayConstraints>;
  
  /** Whether to apply cultural adaptations */
  applyCulturalAdaptations?: boolean;
  
  /** Fallback language */
  fallbackLanguage?: SupportedLanguage;
}

/**
 * Language detection result.
 * 
 * Result of automatic language detection from user input
 * or preferences with confidence scoring.
 */
export interface LanguageDetectionResult {
  /** Detected language */
  detectedLanguage: SupportedLanguage;
  
  /** Confidence score (0-1) */
  confidence: number;
  
  /** Alternative language possibilities */
  alternatives: Array<{
    language: SupportedLanguage;
    confidence: number;
  }>;
  
  /** Detection method used */
  method: LanguageDetectionMethod;
  
  /** Input text analyzed */
  inputText?: string;
  
  /** User context used in detection */
  userContext?: {
    previousLanguage?: SupportedLanguage;
    phoneNumberPrefix?: string;
    region?: string;
  };
}

/**
 * Language detection methods.
 */
export enum LanguageDetectionMethod {
  /** Based on phone number prefix */
  PHONE_PREFIX = 'phone_prefix',
  
  /** Based on text analysis */
  TEXT_ANALYSIS = 'text_analysis',
  
  /** Based on user preferences */
  USER_PREFERENCE = 'user_preference',
  
  /** Based on geographic region */
  GEOGRAPHIC = 'geographic',
  
  /** Manual user selection */
  MANUAL = 'manual',
  
  /** System default */
  DEFAULT = 'default'
}

/**
 * Medical terminology dictionary entry.
 * 
 * Specialized medical terms with accurate translations
 * and pronunciation guides for healthcare contexts.
 */
export interface MedicalTermEntry {
  /** Medical term identifier */
  termId: string;
  
  /** English medical term */
  english: string;
  
  /** Hausa medical term */
  hausa: string;
  
  /** French medical term */
  french: string;
  
  /** Pronunciation guide in IPA */
  pronunciation?: {
    hausa?: string;
    french?: string;
  };
  
  /** Medical category */
  category: MedicalTermCategory;
  
  /** Specialization area */
  specialization?: string;
  
  /** Patient-friendly alternatives */
  patientFriendly?: {
    hausa: string;
    french: string;
  };
  
  /** Usage context */
  usageContext: MedicalUsageContext;
  
  /** Accuracy verification status */
  verificationStatus: TermVerificationStatus;
  
  /** Related terms */
  relatedTerms?: string[];
}

/**
 * Medical terminology categories.
 */
export enum MedicalTermCategory {
  /** Anatomy and body parts */
  ANATOMY = 'anatomy',
  
  /** Symptoms and conditions */
  SYMPTOMS = 'symptoms',
  
  /** Diseases and disorders */
  DISEASES = 'diseases',
  
  /** Treatments and procedures */
  TREATMENTS = 'treatments',
  
  /** Medications and drugs */
  MEDICATIONS = 'medications',
  
  /** Medical equipment */
  EQUIPMENT = 'equipment',
  
  /** Healthcare staff roles */
  STAFF_ROLES = 'staff_roles',
  
  /** Medical specialties */
  SPECIALTIES = 'specialties'
}

/**
 * Medical term usage contexts.
 */
export enum MedicalUsageContext {
  /** Doctor-patient communication */
  DOCTOR_PATIENT = 'doctor_patient',
  
  /** Patient education materials */
  PATIENT_EDUCATION = 'patient_education',
  
  /** Clinical documentation */
  CLINICAL_DOCS = 'clinical_docs',
  
  /** USSD interface */
  USSD_INTERFACE = 'ussd_interface',
  
  /** SMS notifications */
  SMS_NOTIFICATIONS = 'sms_notifications',
  
  /** Appointment booking */
  APPOINTMENT_BOOKING = 'appointment_booking'
}

/**
 * Term verification status.
 */
export enum TermVerificationStatus {
  /** Verified by medical professional */
  MEDICAL_VERIFIED = 'medical_verified',
  
  /** Verified by linguist */
  LINGUISTIC_VERIFIED = 'linguistic_verified',
  
  /** Community reviewed */
  COMMUNITY_REVIEWED = 'community_reviewed',
  
  /** Pending verification */
  PENDING_VERIFICATION = 'pending_verification',
  
  /** Needs revision */
  NEEDS_REVISION = 'needs_revision'
}

/**
 * Localization quality metrics.
 * 
 * Metrics for tracking translation quality and
 * cultural adaptation effectiveness.
 */
export interface LocalizationQualityMetrics {
  /** Translation coverage percentage */
  coveragePercentage: number;
  
  /** Approved translations count */
  approvedTranslations: number;
  
  /** Pending review count */
  pendingReviews: number;
  
  /** Missing translations count */
  missingTranslations: number;
  
  /** Medical term accuracy score */
  medicalAccuracyScore: number;
  
  /** Cultural sensitivity score */
  culturalSensitivityScore: number;
  
  /** USSD character compliance rate */
  ussdComplianceRate: number;
  
  /** User feedback ratings */
  userFeedback: {
    averageRating: number;
    totalRatings: number;
    languageBreakdown: Record<SupportedLanguage, number>;
  };
  
  /** Last quality assessment date */
  lastAssessmentDate: Date;
}