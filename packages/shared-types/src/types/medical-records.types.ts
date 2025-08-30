/**
 * Electronic Medical Records (EMR) Types for SahaCare Healthcare Platform
 * Supporting Niger's healthcare compliance and digital health record requirements
 */

import { SupportedLanguage, NigerRegion, UrgencyLevel, ReferralStatus } from './provider-network.types';

// Core Medical Record Types
export interface MedicalRecord {
  id: string;
  patient_id: string;
  facility_id: string;
  provider_id: string;
  record_type: MedicalRecordType;
  record_date: Date;
  title: string;
  description: string;
  status: RecordStatus;
  confidentiality_level: ConfidentialityLevel;
  language: SupportedLanguage;
  version: number;
  previous_version_id?: string;
  metadata: RecordMetadata;
  content: MedicalRecordContent;
  attachments: MedicalAttachment[];
  digital_signature: DigitalSignature;
  audit_trail: AuditEntry[];
  access_permissions: AccessPermission[];
  retention_policy: RetentionPolicy;
  created_at: Date;
  updated_at: Date;
  archived_at?: Date;
}

export interface PatientMedicalHistory {
  patient_id: string;
  summary: MedicalHistorySummary;
  chronic_conditions: ChronicCondition[];
  allergies: Allergy[];
  medications: CurrentMedication[];
  vaccinations: VaccinationRecord[];
  family_history: FamilyMedicalHistory[];
  social_history: SocialHistory;
  vital_signs_history: VitalSigns[];
  lab_results: LabResult[];
  imaging_studies: ImagingStudy[];
  procedures: MedicalProcedure[];
  hospitalizations: Hospitalization[];
  referrals: MedicalReferral[];
  emergency_contacts: EmergencyContact[];
  insurance_info: InsuranceInformation[];
  cultural_considerations: CulturalConsiderations;
  last_updated: Date;
  data_completeness_score: number;
}

// EMR Enums
export enum MedicalRecordType {
  CONSULTATION_NOTE = 'consultation_note',
  DIAGNOSIS = 'diagnosis',
  PRESCRIPTION = 'prescription',
  LAB_RESULT = 'lab_result',
  IMAGING_REPORT = 'imaging_report',
  SURGICAL_REPORT = 'surgical_report',
  DISCHARGE_SUMMARY = 'discharge_summary',
  VACCINATION_RECORD = 'vaccination_record',
  VITAL_SIGNS = 'vital_signs',
  PROGRESS_NOTE = 'progress_note',
  REFERRAL = 'referral',
  EMERGENCY_REPORT = 'emergency_report',
  MATERNAL_HEALTH = 'maternal_health',
  PEDIATRIC_RECORD = 'pediatric_record',
  TRADITIONAL_MEDICINE = 'traditional_medicine'
}

export enum RecordStatus {
  DRAFT = 'draft',
  ACTIVE = 'active',
  AMENDED = 'amended',
  CANCELLED = 'cancelled',
  ARCHIVED = 'archived',
  UNDER_REVIEW = 'under_review'
}

export enum ConfidentialityLevel {
  PUBLIC = 'public',
  RESTRICTED = 'restricted',
  CONFIDENTIAL = 'confidential',
  HIGHLY_CONFIDENTIAL = 'highly_confidential'
}

export enum SeverityLevel {
  MILD = 'mild',
  MODERATE = 'moderate',
  SEVERE = 'severe',
  LIFE_THREATENING = 'life_threatening'
}

export enum AllergyType {
  FOOD = 'food',
  MEDICATION = 'medication',
  ENVIRONMENTAL = 'environmental',
  LATEX = 'latex',
  OTHER = 'other'
}

export enum MedicationFrequency {
  ONCE_DAILY = 'once_daily',
  TWICE_DAILY = 'twice_daily',
  THREE_TIMES_DAILY = 'three_times_daily',
  FOUR_TIMES_DAILY = 'four_times_daily',
  AS_NEEDED = 'as_needed',
  WEEKLY = 'weekly',
  MONTHLY = 'monthly'
}

export enum VitalSignType {
  BLOOD_PRESSURE = 'blood_pressure',
  HEART_RATE = 'heart_rate',
  TEMPERATURE = 'temperature',
  RESPIRATORY_RATE = 'respiratory_rate',
  OXYGEN_SATURATION = 'oxygen_saturation',
  WEIGHT = 'weight',
  HEIGHT = 'height',
  BMI = 'bmi',
  BLOOD_GLUCOSE = 'blood_glucose'
}

export enum LabTestCategory {
  BLOOD_CHEMISTRY = 'blood_chemistry',
  HEMATOLOGY = 'hematology',
  MICROBIOLOGY = 'microbiology',
  IMMUNOLOGY = 'immunology',
  ENDOCRINOLOGY = 'endocrinology',
  CARDIOLOGY = 'cardiology',
  NEPHROLOGY = 'nephrology',
  HEPATOLOGY = 'hepatology'
}

// Detailed Interfaces
export interface RecordMetadata {
  facility_name: string;
  department: string;
  room_number?: string;
  encounter_id?: string;
  billing_code?: string;
  coding_system: CodingSystem;
  tags: string[];
  keywords: string[];
  urgency_level: UrgencyLevel;
  follow_up_required: boolean;
  follow_up_date?: Date;
}

export interface CodingSystem {
  icd_10_codes: string[];
  snomed_codes: string[];
  loinc_codes: string[];
  cpt_codes: string[];
  local_codes: string[];
}

// UrgencyLevel imported from provider-network.types.ts

export interface MedicalRecordContent {
  chief_complaint?: string;
  history_of_present_illness?: string;
  review_of_systems?: ReviewOfSystems;
  physical_examination?: PhysicalExamination;
  assessment_and_plan?: AssessmentAndPlan;
  vital_signs?: VitalSigns;
  laboratory_results?: LabResult[];
  imaging_results?: ImagingStudy[];
  procedures_performed?: MedicalProcedure[];
  medications_prescribed?: PrescribedMedication[];
  patient_instructions?: PatientInstruction[];
  diagnosis_codes?: DiagnosisCode[];
  prognosis?: string;
  cultural_notes?: string;
}

export interface ReviewOfSystems {
  constitutional: boolean;
  cardiovascular: boolean;
  respiratory: boolean;
  gastrointestinal: boolean;
  genitourinary: boolean;
  musculoskeletal: boolean;
  neurological: boolean;
  psychiatric: boolean;
  dermatological: boolean;
  endocrine: boolean;
  hematologic: boolean;
  allergic_immunologic: boolean;
  details: { [system: string]: string };
}

export interface PhysicalExamination {
  general_appearance: string;
  vital_signs: VitalSigns;
  head_neck: string;
  cardiovascular: string;
  respiratory: string;
  abdominal: string;
  neurological: string;
  musculoskeletal: string;
  skin: string;
  extremities: string;
  additional_findings: string;
}

export interface AssessmentAndPlan {
  primary_diagnosis: DiagnosisCode;
  secondary_diagnoses: DiagnosisCode[];
  differential_diagnoses: DiagnosisCode[];
  treatment_plan: TreatmentPlan;
  medications: PrescribedMedication[];
  procedures_ordered: OrderedProcedure[];
  follow_up_instructions: string;
  patient_education: PatientEducation[];
  referrals: MedicalReferral[];
  return_visit: ReturnVisit;
}

export interface DiagnosisCode {
  code: string;
  system: 'ICD-10' | 'SNOMED-CT' | 'Local';
  description: string;
  severity: SeverityLevel;
  onset_date?: Date;
  resolution_date?: Date;
  notes?: string;
}

export interface TreatmentPlan {
  goals: string[];
  interventions: Intervention[];
  monitoring_parameters: MonitoringParameter[];
  expected_outcomes: string[];
  duration: string;
  success_criteria: string[];
}

export interface Intervention {
  type: InterventionType;
  description: string;
  frequency: string;
  duration: string;
  provider: string;
  cultural_adaptation?: string;
}

export enum InterventionType {
  MEDICATION = 'medication',
  PROCEDURE = 'procedure',
  THERAPY = 'therapy',
  LIFESTYLE = 'lifestyle',
  EDUCATION = 'education',
  MONITORING = 'monitoring',
  TRADITIONAL_MEDICINE = 'traditional_medicine'
}

export interface MonitoringParameter {
  parameter: string;
  target_value: string;
  frequency: string;
  alert_threshold: string;
  last_measured?: Date;
  trend: 'improving' | 'stable' | 'worsening';
}

export interface VitalSigns {
  recorded_at: Date;
  systolic_bp?: number;
  diastolic_bp?: number;
  heart_rate?: number;
  temperature?: number;
  temperature_unit: 'celsius' | 'fahrenheit';
  respiratory_rate?: number;
  oxygen_saturation?: number;
  weight?: number;
  weight_unit: 'kg' | 'lbs';
  height?: number;
  height_unit: 'cm' | 'inches';
  bmi?: number;
  pain_scale?: number;
  blood_glucose?: number;
  notes?: string;
  recorded_by: string;
}

export interface ChronicCondition {
  condition_id: string;
  name: string;
  icd_10_code: string;
  diagnosis_date: Date;
  severity: SeverityLevel;
  status: 'active' | 'inactive' | 'resolved';
  managing_provider: string;
  current_treatment: string;
  last_reviewed: Date;
  complications: string[];
  cultural_management_notes?: string;
}

export interface Allergy {
  allergy_id: string;
  allergen: string;
  allergy_type: AllergyType;
  severity: SeverityLevel;
  reaction_symptoms: string[];
  onset_date?: Date;
  notes?: string;
  verified_by: string;
  verification_date: Date;
}

export interface CurrentMedication {
  medication_id: string;
  name: string;
  generic_name: string;
  dosage: string;
  frequency: MedicationFrequency;
  route: MedicationRoute;
  start_date: Date;
  end_date?: Date;
  prescribing_provider: string;
  indication: string;
  side_effects_experienced: string[];
  adherence_status: AdherenceStatus;
  cultural_considerations?: string;
  traditional_alternative?: string;
}

export enum MedicationRoute {
  ORAL = 'oral',
  INTRAVENOUS = 'intravenous',
  INTRAMUSCULAR = 'intramuscular',
  SUBCUTANEOUS = 'subcutaneous',
  TOPICAL = 'topical',
  INHALATION = 'inhalation',
  RECTAL = 'rectal',
  OPHTHALMIC = 'ophthalmic',
  OTIC = 'otic'
}

export enum AdherenceStatus {
  EXCELLENT = 'excellent',
  GOOD = 'good',
  FAIR = 'fair',
  POOR = 'poor',
  UNKNOWN = 'unknown'
}

export interface VaccinationRecord {
  vaccination_id: string;
  vaccine_name: string;
  vaccine_code: string;
  administration_date: Date;
  lot_number: string;
  manufacturer: string;
  site_of_administration: string;
  route: MedicationRoute;
  dose: string;
  series_status: SeriesStatus;
  administering_provider: string;
  facility: string;
  adverse_reactions: string[];
  next_due_date?: Date;
  cultural_notes?: string;
}

export enum SeriesStatus {
  COMPLETE = 'complete',
  INCOMPLETE = 'incomplete',
  UNKNOWN = 'unknown',
  NOT_APPLICABLE = 'not_applicable'
}

export interface FamilyMedicalHistory {
  relationship: FamilyRelationship;
  condition: string;
  age_of_onset?: number;
  age_at_death?: number;
  cause_of_death?: string;
  notes?: string;
  genetic_risk_factor: boolean;
}

export enum FamilyRelationship {
  MOTHER = 'mother',
  FATHER = 'father',
  SISTER = 'sister',
  BROTHER = 'brother',
  DAUGHTER = 'daughter',
  SON = 'son',
  MATERNAL_GRANDMOTHER = 'maternal_grandmother',
  MATERNAL_GRANDFATHER = 'maternal_grandfather',
  PATERNAL_GRANDMOTHER = 'paternal_grandmother',
  PATERNAL_GRANDFATHER = 'paternal_grandfather',
  AUNT = 'aunt',
  UNCLE = 'uncle',
  COUSIN = 'cousin'
}

export interface SocialHistory {
  smoking_status: SmokingStatus;
  alcohol_use: AlcoholUse;
  substance_use: SubstanceUse[];
  occupation: string;
  education_level: EducationLevel;
  marital_status: MaritalStatus;
  living_situation: LivingSituation;
  social_support: SocialSupportLevel;
  economic_status: EconomicStatus;
  cultural_practices: string[];
  religious_considerations: string[];
  language_preferences: SupportedLanguage[];
}

export enum SmokingStatus {
  NEVER = 'never',
  CURRENT = 'current',
  FORMER = 'former',
  PASSIVE = 'passive',
  UNKNOWN = 'unknown'
}

export interface AlcoholUse {
  status: 'never' | 'current' | 'former';
  frequency?: string;
  amount_per_occasion?: string;
  type?: string[];
  last_use?: Date;
}

export interface SubstanceUse {
  substance: string;
  status: 'never' | 'current' | 'former';
  frequency?: string;
  method?: string;
  last_use?: Date;
  treatment_history?: string;
}

export enum EducationLevel {
  NO_FORMAL_EDUCATION = 'no_formal_education',
  PRIMARY = 'primary',
  SECONDARY = 'secondary',
  VOCATIONAL = 'vocational',
  UNIVERSITY = 'university',
  GRADUATE = 'graduate',
  UNKNOWN = 'unknown'
}

export enum MaritalStatus {
  SINGLE = 'single',
  MARRIED = 'married',
  DIVORCED = 'divorced',
  WIDOWED = 'widowed',
  SEPARATED = 'separated',
  UNKNOWN = 'unknown'
}

export enum LivingSituation {
  ALONE = 'alone',
  WITH_SPOUSE = 'with_spouse',
  WITH_FAMILY = 'with_family',
  WITH_FRIENDS = 'with_friends',
  ASSISTED_LIVING = 'assisted_living',
  NURSING_HOME = 'nursing_home',
  HOMELESS = 'homeless',
  OTHER = 'other'
}

export enum SocialSupportLevel {
  EXCELLENT = 'excellent',
  GOOD = 'good',
  FAIR = 'fair',
  POOR = 'poor',
  NONE = 'none'
}

export enum EconomicStatus {
  WELL_OFF = 'well_off',
  COMFORTABLE = 'comfortable',
  STRUGGLING = 'struggling',
  POOR = 'poor',
  DESTITUTE = 'destitute'
}

export interface LabResult {
  result_id: string;
  test_name: string;
  test_code: string;
  category: LabTestCategory;
  ordered_date: Date;
  collected_date: Date;
  resulted_date: Date;
  value: string;
  unit: string;
  reference_range: string;
  abnormal_flag: AbnormalFlag;
  interpretation: string;
  ordering_provider: string;
  performing_lab: string;
  specimen_type: SpecimenType;
  collection_method: string;
  critical_value: boolean;
  delta_check_flag: boolean;
  comments: string;
}

export enum AbnormalFlag {
  NORMAL = 'normal',
  LOW = 'low',
  HIGH = 'high',
  CRITICAL_LOW = 'critical_low',
  CRITICAL_HIGH = 'critical_high',
  ABNORMAL = 'abnormal'
}

export enum SpecimenType {
  BLOOD = 'blood',
  URINE = 'urine',
  STOOL = 'stool',
  SPUTUM = 'sputum',
  CEREBROSPINAL_FLUID = 'cerebrospinal_fluid',
  TISSUE = 'tissue',
  SWAB = 'swab',
  OTHER = 'other'
}

export interface ImagingStudy {
  study_id: string;
  study_type: ImagingType;
  body_part: string;
  ordered_date: Date;
  performed_date: Date;
  ordering_provider: string;
  performing_facility: string;
  radiologist: string;
  findings: string;
  impression: string;
  recommendations: string;
  images: ImageFile[];
  reports: DocumentAttachment[];
  comparison_studies: string[];
  technique: string;
  contrast_used: boolean;
  contrast_type?: string;
}

export enum ImagingType {
  X_RAY = 'x_ray',
  CT_SCAN = 'ct_scan',
  MRI = 'mri',
  ULTRASOUND = 'ultrasound',
  MAMMOGRAPHY = 'mammography',
  NUCLEAR_MEDICINE = 'nuclear_medicine',
  PET_SCAN = 'pet_scan',
  FLUOROSCOPY = 'fluoroscopy'
}

export interface ImageFile {
  file_id: string;
  file_name: string;
  file_type: string;
  file_size: number;
  file_url: string;
  thumbnail_url?: string;
  dicom_metadata?: any;
  annotations: ImageAnnotation[];
}

export interface ImageAnnotation {
  annotation_id: string;
  type: 'arrow' | 'circle' | 'text' | 'measurement';
  coordinates: number[];
  text?: string;
  measurement_value?: string;
  created_by: string;
  created_at: Date;
}

export interface MedicalProcedure {
  procedure_id: string;
  procedure_name: string;
  procedure_code: string;
  coding_system: string;
  performed_date: Date;
  performing_provider: string;
  assisting_staff: string[];
  facility: string;
  location: string;
  indication: string;
  technique: string;
  findings: string;
  complications: string[];
  outcome: ProcedureOutcome;
  follow_up_required: boolean;
  follow_up_instructions: string;
  cultural_considerations?: string;
}

export enum ProcedureOutcome {
  SUCCESSFUL = 'successful',
  PARTIALLY_SUCCESSFUL = 'partially_successful',
  UNSUCCESSFUL = 'unsuccessful',
  COMPLICATED = 'complicated'
}

export interface Hospitalization {
  admission_id: string;
  admission_date: Date;
  discharge_date?: Date;
  facility: string;
  attending_physician: string;
  admission_diagnosis: string[];
  discharge_diagnosis: string[];
  length_of_stay?: number;
  admission_type: AdmissionType;
  discharge_disposition: DischargeDisposition;
  procedures_performed: string[];
  complications: string[];
  discharge_summary: string;
  follow_up_arrangements: string;
}

export enum AdmissionType {
  ELECTIVE = 'elective',
  EMERGENCY = 'emergency',
  URGENT = 'urgent',
  TRANSFER = 'transfer',
  OBSERVATION = 'observation'
}

export enum DischargeDisposition {
  HOME = 'home',
  HOME_WITH_SERVICES = 'home_with_services',
  SKILLED_NURSING_FACILITY = 'skilled_nursing_facility',
  REHABILITATION = 'rehabilitation',
  ANOTHER_HOSPITAL = 'another_hospital',
  DECEASED = 'deceased',
  AGAINST_MEDICAL_ADVICE = 'against_medical_advice',
  OTHER = 'other'
}

export interface MedicalReferral {
  referral_id: string;
  referring_provider: string;
  referred_to_provider: string;
  referred_to_facility: string;
  referral_date: Date;
  reason: string;
  urgency: UrgencyLevel;
  clinical_information: string;
  requested_services: string[];
  patient_instructions: string;
  status: ReferralStatus;
  appointment_scheduled?: Date;
  outcome: string;
  cultural_considerations?: string;
}

// ReferralStatus imported from provider-network.types.ts

export interface EmergencyContact {
  contact_id: string;
  name: string;
  relationship: string;
  phone_primary: string;
  phone_secondary?: string;
  address?: string;
  language_preference: SupportedLanguage;
  priority: number;
  notes?: string;
  verified: boolean;
  last_verified: Date;
}

export interface InsuranceInformation {
  insurance_id: string;
  provider_name: string;
  policy_number: string;
  group_number?: string;
  effective_date: Date;
  termination_date?: Date;
  coverage_type: CoverageType;
  copay_amount?: number;
  deductible_amount?: number;
  coverage_details: CoverageDetail[];
  verification_status: VerificationStatus;
  last_verified: Date;
}

export enum CoverageType {
  PRIMARY = 'primary',
  SECONDARY = 'secondary',
  GOVERNMENT = 'government',
  PRIVATE = 'private',
  SELF_PAY = 'self_pay'
}

export interface CoverageDetail {
  service_type: string;
  coverage_percentage: number;
  copay_amount?: number;
  limitations?: string;
  prior_authorization_required: boolean;
}

export enum VerificationStatus {
  VERIFIED = 'verified',
  PENDING = 'pending',
  EXPIRED = 'expired',
  INVALID = 'invalid'
}

export interface CulturalConsiderations {
  preferred_language: SupportedLanguage;
  interpreter_needed: boolean;
  religious_dietary_restrictions: string[];
  prayer_time_accommodations: boolean;
  family_involvement_preferences: FamilyInvolvementLevel;
  traditional_medicine_use: boolean;
  traditional_healers_consulted: TraditionalHealer[];
  cultural_health_beliefs: string[];
  modesty_requirements: ModestyRequirement[];
  end_of_life_preferences: EndOfLifePreference[];
}

export enum FamilyInvolvementLevel {
  MINIMAL = 'minimal',
  MODERATE = 'moderate',
  HIGH = 'high',
  DECISION_MAKER = 'decision_maker'
}

export interface TraditionalHealer {
  healer_name: string;
  specialization: string;
  location: string;
  last_consultation: Date;
  treatments_received: string[];
  coordination_with_modern_medicine: boolean;
}

export interface ModestyRequirement {
  requirement_type: 'gender_preference' | 'covering' | 'privacy' | 'chaperone';
  description: string;
  severity: 'preferred' | 'required';
}

export interface EndOfLifePreference {
  preference_type: string;
  description: string;
  religious_considerations: string;
  family_involvement: boolean;
  documentation_date: Date;
}

// EMR Management Interfaces
export interface MedicalAttachment {
  attachment_id: string;
  file_name: string;
  file_type: string;
  file_size: number;
  description: string;
  category: AttachmentCategory;
  upload_date: Date;
  uploaded_by: string;
  file_url: string;
  thumbnail_url?: string;
  metadata: AttachmentMetadata;
  virus_scan_status: VirusScanStatus;
  access_permissions: AccessPermission[];
}

export enum AttachmentCategory {
  LABORATORY_REPORT = 'laboratory_report',
  IMAGING_STUDY = 'imaging_study',
  CONSULTATION_NOTE = 'consultation_note',
  PRESCRIPTION = 'prescription',
  INSURANCE_DOCUMENT = 'insurance_document',
  CONSENT_FORM = 'consent_form',
  PHOTOGRAPH = 'photograph',
  AUDIO_RECORDING = 'audio_recording',
  VIDEO_RECORDING = 'video_recording',
  OTHER = 'other'
}

export interface AttachmentMetadata {
  original_file_name: string;
  mime_type: string;
  checksum: string;
  encryption_status: boolean;
  compression_ratio?: number;
  ocr_text?: string;
  keywords: string[];
}

export enum VirusScanStatus {
  PENDING = 'pending',
  CLEAN = 'clean',
  INFECTED = 'infected',
  QUARANTINED = 'quarantined',
  ERROR = 'error'
}

export interface DigitalSignature {
  signature_id: string;
  signer_id: string;
  signer_name: string;
  signer_role: string;
  signature_date: Date;
  signature_method: SignatureMethod;
  certificate_details: CertificateDetails;
  hash_algorithm: string;
  signature_hash: string;
  verification_status: SignatureVerificationStatus;
  witnessed_by?: string[];
}

export enum SignatureMethod {
  DIGITAL_CERTIFICATE = 'digital_certificate',
  BIOMETRIC = 'biometric',
  PIN_BASED = 'pin_based',
  SMS_OTP = 'sms_otp',
  EMAIL_CONFIRMATION = 'email_confirmation'
}

export interface CertificateDetails {
  issuer: string;
  serial_number: string;
  valid_from: Date;
  valid_until: Date;
  thumbprint: string;
}

export enum SignatureVerificationStatus {
  VALID = 'valid',
  INVALID = 'invalid',
  EXPIRED = 'expired',
  REVOKED = 'revoked',
  PENDING = 'pending'
}

export interface AuditEntry {
  audit_id: string;
  action: AuditAction;
  actor_id: string;
  actor_name: string;
  actor_role: string;
  timestamp: Date;
  ip_address: string;
  user_agent?: string;
  session_id: string;
  resource_affected: string;
  previous_values?: any;
  new_values?: any;
  reason?: string;
  outcome: AuditOutcome;
  location?: AuditLocation;
}

export enum AuditAction {
  CREATE = 'create',
  READ = 'read',
  UPDATE = 'update',
  DELETE = 'delete',
  EXPORT = 'export',
  PRINT = 'print',
  SIGN = 'sign',
  SHARE = 'share',
  ACCESS_DENIED = 'access_denied',
  LOGIN = 'login',
  LOGOUT = 'logout'
}

export enum AuditOutcome {
  SUCCESS = 'success',
  FAILURE = 'failure',
  WARNING = 'warning',
  BLOCKED = 'blocked'
}

export interface AuditLocation {
  facility_id: string;
  facility_name: string;
  region: NigerRegion;
  ip_geolocation?: string;
}

export interface AccessPermission {
  permission_id: string;
  user_id: string;
  user_role: string;
  access_level: AccessLevel;
  granted_date: Date;
  expiry_date?: Date;
  granted_by: string;
  reason: string;
  conditions: AccessCondition[];
  is_active: boolean;
}

export enum AccessLevel {
  VIEW_ONLY = 'view_only',
  LIMITED_EDIT = 'limited_edit',
  FULL_EDIT = 'full_edit',
  ADMIN = 'admin',
  EMERGENCY_ACCESS = 'emergency_access'
}

export interface AccessCondition {
  condition_type: ConditionType;
  value: string;
  description: string;
}

export enum ConditionType {
  TIME_BASED = 'time_based',
  LOCATION_BASED = 'location_based',
  ROLE_BASED = 'role_based',
  PATIENT_CONSENT = 'patient_consent',
  EMERGENCY_OVERRIDE = 'emergency_override'
}

export interface RetentionPolicy {
  policy_id: string;
  retention_period_years: number;
  destruction_date: Date;
  legal_hold: boolean;
  compliance_requirements: string[];
  archive_requirements: ArchiveRequirement;
  destruction_method: DestructionMethod;
  certified_destruction: boolean;
}

export interface ArchiveRequirement {
  archive_after_years: number;
  archive_location: ArchiveLocation;
  format_migration_schedule: string;
  integrity_check_frequency: string;
}

export enum ArchiveLocation {
  LOCAL_STORAGE = 'local_storage',
  CLOUD_STORAGE = 'cloud_storage',
  OFFSITE_FACILITY = 'offsite_facility',
  DISTRIBUTED = 'distributed'
}

export enum DestructionMethod {
  SECURE_DELETE = 'secure_delete',
  PHYSICAL_DESTRUCTION = 'physical_destruction',
  CRYPTO_SHREDDING = 'crypto_shredding',
  DEGAUSSING = 'degaussing'
}

// EMR Search and Analytics
export interface EMRSearchCriteria {
  patient_id?: string;
  provider_id?: string;
  facility_id?: string;
  record_types?: MedicalRecordType[];
  date_range?: DateRange;
  diagnosis_codes?: string[];
  keywords?: string[];
  severity_level?: SeverityLevel;
  urgency_level?: UrgencyLevel;
  status?: RecordStatus[];
  has_attachments?: boolean;
  language?: SupportedLanguage;
  region?: NigerRegion;
}

export interface DateRange {
  start_date: Date;
  end_date: Date;
}

export interface EMRSearchResult {
  record_id: string;
  patient_name: string;
  patient_id: string;
  record_type: MedicalRecordType;
  title: string;
  date: Date;
  provider_name: string;
  facility_name: string;
  relevance_score: number;
  snippet: string;
  highlights: string[];
  access_restricted: boolean;
}

export interface EMRAnalytics {
  total_records: number;
  records_by_type: { [key in MedicalRecordType]?: number };
  records_by_facility: { [facility_id: string]: number };
  records_by_provider: { [provider_id: string]: number };
  records_by_date: { [date: string]: number };
  most_common_diagnoses: DiagnosisFrequency[];
  patient_demographics: PatientDemographics;
  system_performance: SystemPerformance;
  quality_metrics: QualityMetrics;
  cultural_insights: CulturalInsights;
}

export interface DiagnosisFrequency {
  diagnosis_code: string;
  diagnosis_description: string;
  frequency: number;
  percentage: number;
  trend: 'increasing' | 'stable' | 'decreasing';
}

export interface PatientDemographics {
  total_patients: number;
  age_distribution: AgeDistribution;
  gender_distribution: GenderDistribution;
  region_distribution: RegionDistribution;
  language_distribution: LanguageDistribution;
}

export interface AgeDistribution {
  '0-5': number;
  '6-17': number;
  '18-35': number;
  '36-55': number;
  '56-75': number;
  '75+': number;
}

export interface GenderDistribution {
  male: number;
  female: number;
  other: number;
  not_specified: number;
}

export interface RegionDistribution {
  [key: string]: number; // region name to count
}

export interface LanguageDistribution {
  [key: string]: number; // language to count
}

export interface SystemPerformance {
  average_response_time_ms: number;
  uptime_percentage: number;
  error_rate_percentage: number;
  storage_utilization_percentage: number;
  backup_success_rate: number;
  data_integrity_score: number;
}

export interface QualityMetrics {
  completeness_score: number;
  accuracy_score: number;
  timeliness_score: number;
  consistency_score: number;
  duplicate_record_rate: number;
  signature_compliance_rate: number;
  audit_trail_completeness: number;
}

export interface CulturalInsights {
  language_preference_trends: LanguageDistribution;
  traditional_medicine_usage_rate: number;
  family_involvement_patterns: { [level: string]: number };
  religious_accommodation_requests: number;
  cultural_barrier_indicators: CulturalBarrier[];
}

export interface CulturalBarrier {
  barrier_type: string;
  frequency: number;
  impact_level: 'low' | 'medium' | 'high';
  mitigation_strategies: string[];
}

// Additional supporting types
export interface PrescribedMedication {
  medication_name: string;
  dosage: string;
  frequency: MedicationFrequency;
  duration: string;
  instructions: string;
  refills: number;
  generic_substitution_allowed: boolean;
  cultural_considerations?: string;
}

export interface OrderedProcedure {
  procedure_name: string;
  procedure_code: string;
  urgency: UrgencyLevel;
  scheduled_date?: Date;
  instructions: string;
  preparation_required: string;
  cultural_accommodations?: string[];
}

export interface PatientInstruction {
  instruction_type: InstructionType;
  description: string;
  language: SupportedLanguage;
  delivery_method: DeliveryMethod[];
  follow_up_required: boolean;
  cultural_adaptation: string;
}

export enum InstructionType {
  MEDICATION = 'medication',
  DIET = 'diet',
  ACTIVITY = 'activity',
  WOUND_CARE = 'wound_care',
  FOLLOW_UP = 'follow_up',
  WARNING_SIGNS = 'warning_signs',
  LIFESTYLE = 'lifestyle'
}

export enum DeliveryMethod {
  VERBAL = 'verbal',
  WRITTEN = 'written',
  DEMONSTRATION = 'demonstration',
  VIDEO = 'video',
  INTERPRETER = 'interpreter'
}

export interface PatientEducation {
  topic: string;
  materials_provided: string[];
  language: SupportedLanguage;
  comprehension_verified: boolean;
  cultural_adaptation: string;
  follow_up_assessment_date?: Date;
}

export interface ReturnVisit {
  recommended_timeframe: string;
  specific_date?: Date;
  reason: string;
  provider_preference?: string;
  urgency: UrgencyLevel;
  cultural_timing_considerations?: string;
}

export interface MedicalHistorySummary {
  major_illnesses: string[];
  surgeries: string[];
  hospitalizations: Hospitalization[];
  significant_findings: string[];
  risk_factors: string[];
  preventive_care_status: PreventiveCareStatus;
  last_comprehensive_exam: Date;
  care_gaps: CareGap[];
}

export interface PreventiveCareStatus {
  mammography: CareStatus;
  colonoscopy: CareStatus;
  pap_smear: CareStatus;
  blood_pressure_check: CareStatus;
  cholesterol_check: CareStatus;
  diabetes_screening: CareStatus;
  immunizations: CareStatus;
}

export interface CareStatus {
  status: 'current' | 'due' | 'overdue' | 'not_applicable';
  last_performed?: Date;
  next_due?: Date;
  notes?: string;
}

export interface CareGap {
  gap_type: string;
  description: string;
  priority: 'high' | 'medium' | 'low';
  recommended_action: string;
  cultural_barriers?: string[];
}

export interface DocumentAttachment {
  document_id: string;
  title: string;
  type: string;
  url: string;
  size: number;
  created_date: Date;
}