/**
 * Provider Network Types for SahaCare Healthcare Platform
 * Supporting Niger's healthcare provider ecosystem with multi-clinic integration
 */

import { AppointmentStatus, HealthcareServiceType } from './appointment.types';
// import { Patient } from './patient.types'; // TODO: Remove unused import

// Provider Network Core Types
export interface HealthcareProvider {
  id: string;
  name: string;
  type: ProviderType;
  license_number: string;
  specializations: MedicalSpecialization[];
  credentials: ProviderCredentials;
  contact_info: ProviderContactInfo;
  location: ProviderLocation;
  availability: ProviderAvailability;
  languages: SupportedLanguage[];
  status: ProviderStatus;
  rating: number;
  verification_status: VerificationStatus;
  cultural_preferences: CulturalPreferences;
  created_at: Date;
  updated_at: Date;
}

export interface HealthcareFacility {
  id: string;
  name: string;
  type: FacilityType;
  registration_number: string;
  location: FacilityLocation;
  services: MedicalService[];
  equipment: MedicalEquipment[];
  capacity: FacilityCapacity;
  operating_hours: OperatingHours;
  emergency_services: boolean;
  accreditation: FacilityAccreditation;
  contact_info: FacilityContactInfo;
  network_status: NetworkStatus;
  created_at: Date;
  updated_at: Date;
}

export interface ProviderNetworkMembership {
  provider_id: string;
  facility_id: string;
  role: ProviderRole;
  employment_type: EmploymentType;
  start_date: Date;
  end_date?: Date;
  permissions: ProviderPermissions;
  status: MembershipStatus;
}

// Provider Network Enums
export enum ProviderType {
  DOCTOR = 'doctor',
  NURSE = 'nurse',
  MIDWIFE = 'midwife',
  PHARMACIST = 'pharmacist',
  LABORATORY_TECHNICIAN = 'laboratory_technician',
  RADIOLOGIST = 'radiologist',
  SPECIALIST = 'specialist',
  TRADITIONAL_HEALER = 'traditional_healer',
  COMMUNITY_HEALTH_WORKER = 'community_health_worker'
}

export enum FacilityType {
  NATIONAL_HOSPITAL = 'national_hospital',
  REGIONAL_HOSPITAL = 'regional_hospital',
  DISTRICT_HOSPITAL = 'district_hospital',
  HEALTH_CENTER = 'health_center',
  CLINIC = 'clinic',
  MATERNITY_CENTER = 'maternity_center',
  PHARMACY = 'pharmacy',
  LABORATORY = 'laboratory',
  MOBILE_CLINIC = 'mobile_clinic',
  TRADITIONAL_MEDICINE_CENTER = 'traditional_medicine_center'
}

export enum MedicalSpecialization {
  GENERAL_MEDICINE = 'general_medicine',
  PEDIATRICS = 'pediatrics',
  OBSTETRICS_GYNECOLOGY = 'obstetrics_gynecology',
  INTERNAL_MEDICINE = 'internal_medicine',
  SURGERY = 'surgery',
  ORTHOPEDICS = 'orthopedics',
  CARDIOLOGY = 'cardiology',
  DERMATOLOGY = 'dermatology',
  OPHTHALMOLOGY = 'ophthalmology',
  ENT = 'ent',
  MENTAL_HEALTH = 'mental_health',
  INFECTIOUS_DISEASES = 'infectious_diseases',
  MATERNAL_HEALTH = 'maternal_health',
  CHILD_NUTRITION = 'child_nutrition',
  VACCINATION = 'vaccination'
}

export enum ProviderStatus {
  ACTIVE = 'active',
  INACTIVE = 'inactive',
  SUSPENDED = 'suspended',
  PENDING_VERIFICATION = 'pending_verification'
}

export enum VerificationStatus {
  VERIFIED = 'verified',
  PENDING = 'pending',
  REJECTED = 'rejected',
  EXPIRED = 'expired'
}

export enum NetworkStatus {
  CONNECTED = 'connected',
  DISCONNECTED = 'disconnected',
  MAINTENANCE = 'maintenance',
  OFFLINE = 'offline'
}

export enum ProviderRole {
  HEAD_OF_DEPARTMENT = 'head_of_department',
  SENIOR_DOCTOR = 'senior_doctor',
  JUNIOR_DOCTOR = 'junior_doctor',
  HEAD_NURSE = 'head_nurse',
  STAFF_NURSE = 'staff_nurse',
  CONSULTANT = 'consultant',
  RESIDENT = 'resident',
  INTERN = 'intern'
}

export enum EmploymentType {
  FULL_TIME = 'full_time',
  PART_TIME = 'part_time',
  CONTRACT = 'contract',
  VOLUNTEER = 'volunteer',
  CONSULTANT = 'consultant'
}

export enum MembershipStatus {
  ACTIVE = 'active',
  INACTIVE = 'inactive',
  TERMINATED = 'terminated'
}

// Provider Network Interfaces
export interface ProviderCredentials {
  medical_license: string;
  license_expiry: Date;
  education: EducationBackground[];
  certifications: Certification[];
  experience_years: number;
  previous_employment: EmploymentHistory[];
}

export interface EducationBackground {
  institution: string;
  degree: string;
  field_of_study: string;
  graduation_year: number;
  country: string;
}

export interface Certification {
  name: string;
  issuing_authority: string;
  issue_date: Date;
  expiry_date?: Date;
  certificate_number: string;
}

export interface EmploymentHistory {
  facility_name: string;
  position: string;
  start_date: Date;
  end_date?: Date;
  location: string;
}

export interface ProviderContactInfo {
  phone: string;
  email?: string;
  whatsapp?: string;
  emergency_contact: string;
}

export interface ProviderLocation {
  region: NigerRegion;
  city: string;
  address: string;
  coordinates?: {
    latitude: number;
    longitude: number;
  };
}

export interface FacilityLocation {
  region: NigerRegion;
  city: string;
  address: string;
  coordinates: {
    latitude: number;
    longitude: number;
  };
  accessibility: AccessibilityFeatures;
}

export interface AccessibilityFeatures {
  wheelchair_accessible: boolean;
  parking_available: boolean;
  public_transport_nearby: boolean;
  emergency_access: boolean;
}

export interface ProviderAvailability {
  regular_schedule: WeeklySchedule;
  exceptions: ScheduleException[];
  consultation_duration: number; // minutes
  advance_booking_days: number;
  same_day_appointments: boolean;
}

export interface WeeklySchedule {
  [key: string]: DaySchedule; // monday, tuesday, etc.
}

export interface DaySchedule {
  available: boolean;
  slots: TimeSlot[];
  break_times: TimeSlot[];
  prayer_breaks: boolean; // Niger-specific for Islamic prayers
}

export interface TimeSlot {
  start_time: string; // HH:mm format
  end_time: string;
}

export interface ScheduleException {
  date: Date;
  type: 'unavailable' | 'modified_hours';
  reason: string;
  modified_schedule?: DaySchedule;
}

export interface CulturalPreferences {
  gender_preference_accommodation: boolean;
  islamic_calendar_observance: boolean;
  traditional_medicine_integration: boolean;
  local_language_support: string[];
  cultural_sensitivity_training: boolean;
}

// Facility-specific interfaces
export interface FacilityCapacity {
  total_beds: number;
  icu_beds: number;
  maternity_beds: number;
  pediatric_beds: number;
  emergency_beds: number;
  outpatient_capacity: number;
}

export interface MedicalService {
  service_id: string;
  name: string;
  category: ServiceCategory;
  availability: boolean;
  cost: ServiceCost;
  requirements: string[];
}

export enum ServiceCategory {
  CONSULTATION = 'consultation',
  DIAGNOSTIC = 'diagnostic',
  TREATMENT = 'treatment',
  SURGERY = 'surgery',
  EMERGENCY = 'emergency',
  PREVENTIVE = 'preventive',
  REHABILITATION = 'rehabilitation'
}

export interface ServiceCost {
  base_cost: number;
  currency: 'CFA';
  insurance_covered: boolean;
  payment_methods: PaymentMethod[];
}

export enum PaymentMethod {
  CASH = 'cash',
  MOBILE_MONEY = 'mobile_money',
  INSURANCE = 'insurance',
  GOVERNMENT_SUBSIDY = 'government_subsidy'
}

export interface MedicalEquipment {
  equipment_id: string;
  name: string;
  type: EquipmentType;
  status: EquipmentStatus;
  last_maintenance: Date;
  next_maintenance: Date;
}

export enum EquipmentType {
  DIAGNOSTIC = 'diagnostic',
  SURGICAL = 'surgical',
  MONITORING = 'monitoring',
  LIFE_SUPPORT = 'life_support',
  LABORATORY = 'laboratory',
  IMAGING = 'imaging'
}

export enum EquipmentStatus {
  OPERATIONAL = 'operational',
  MAINTENANCE = 'maintenance',
  OUT_OF_ORDER = 'out_of_order'
}

export interface OperatingHours {
  regular_hours: WeeklySchedule;
  emergency_hours: EmergencyHours;
  holiday_schedule: HolidaySchedule[];
}

export interface EmergencyHours {
  available_24_7: boolean;
  emergency_contact: string;
  response_time_minutes: number;
}

export interface HolidaySchedule {
  date: Date;
  name: string;
  type: 'religious' | 'national' | 'local';
  operating_status: 'closed' | 'limited' | 'emergency_only';
}

export interface FacilityAccreditation {
  accreditation_body: string;
  accreditation_level: string;
  valid_until: Date;
  certificates: string[];
}

export interface FacilityContactInfo {
  main_phone: string;
  emergency_phone: string;
  fax?: string;
  email?: string;
  website?: string;
}

// Patient Referral System
export interface PatientReferral {
  id: string;
  patient_id: string;
  referring_provider_id: string;
  referring_facility_id: string;
  target_provider_id?: string;
  target_facility_id: string;
  referral_reason: string;
  urgency_level: UrgencyLevel;
  required_specialization: MedicalSpecialization;
  patient_condition: string;
  medical_history_summary: string;
  requested_services: string[];
  referral_date: Date;
  appointment_preference: AppointmentPreference;
  status: ReferralStatus;
  response: ReferralResponse;
  created_at: Date;
  updated_at: Date;
}

export enum UrgencyLevel {
  EMERGENCY = 'emergency',
  URGENT = 'urgent',
  ROUTINE = 'routine'
}

export enum ReferralStatus {
  PENDING = 'pending',
  ACCEPTED = 'accepted',
  REJECTED = 'rejected',
  COMPLETED = 'completed',
  CANCELLED = 'cancelled'
}

export interface AppointmentPreference {
  preferred_dates: Date[];
  time_preferences: TimePreference[];
  transport_assistance_needed: boolean;
  language_preference: SupportedLanguage;
}

export enum TimePreference {
  MORNING = 'morning',
  AFTERNOON = 'afternoon',
  EVENING = 'evening',
  ANY_TIME = 'any_time'
}

export interface ReferralResponse {
  responding_provider_id?: string;
  response_date?: Date;
  response_message?: string;
  proposed_appointment?: Date;
  alternative_providers?: string[];
  estimated_wait_time?: number; // days
}

// Multi-Clinic Appointment Booking
export interface CrossClinicAppointment {
  id: string;
  patient_id: string;
  home_facility_id: string;
  target_facility_id: string;
  provider_id: string;
  appointment_type: HealthcareServiceType;
  appointment_date: Date;
  duration_minutes: number;
  transport_arrangement: TransportArrangement;
  cost_breakdown: AppointmentCostBreakdown;
  insurance_coverage: InsuranceCoverage;
  cultural_accommodations: CulturalAccommodation[];
  status: AppointmentStatus;
  confirmation_method: ConfirmationMethod;
  reminder_preferences: ReminderPreferences;
  created_at: Date;
  updated_at: Date;
}

export interface TransportArrangement {
  needed: boolean;
  type?: TransportType;
  pickup_location?: string;
  pickup_time?: Date;
  estimated_cost?: number;
  arranged_by?: string;
}

export enum TransportType {
  AMBULANCE = 'ambulance',
  TAXI = 'taxi',
  BUS = 'bus',
  MOTORCYCLE = 'motorcycle',
  WALKING = 'walking'
}

export interface AppointmentCostBreakdown {
  consultation_fee: number;
  facility_fee: number;
  transport_cost: number;
  total_cost: number;
  patient_portion: number;
  insurance_portion: number;
  subsidy_portion: number;
}

export interface InsuranceCoverage {
  has_insurance: boolean;
  insurance_provider?: string;
  policy_number?: string;
  coverage_percentage?: number;
  pre_authorization_required?: boolean;
  pre_authorization_number?: string;
}

export interface CulturalAccommodation {
  type: AccommodationType;
  description: string;
  provider_notes: string;
}

export enum AccommodationType {
  GENDER_PREFERENCE = 'gender_preference',
  PRAYER_TIME_ACCOMMODATION = 'prayer_time_accommodation',
  LANGUAGE_INTERPRETER = 'language_interpreter',
  TRADITIONAL_MEDICINE_INTEGRATION = 'traditional_medicine_integration',
  FAMILY_PRESENCE = 'family_presence'
}

export enum ConfirmationMethod {
  SMS = 'sms',
  USSD = 'ussd',
  PHONE_CALL = 'phone_call',
  IN_PERSON = 'in_person'
}

export interface ReminderPreferences {
  methods: ConfirmationMethod[];
  timing: ReminderTiming[];
  language: SupportedLanguage;
}

export interface ReminderTiming {
  days_before: number;
  time_of_day: string; // HH:mm
}

// Provider Network Statistics
export interface ProviderNetworkStats {
  total_providers: number;
  total_facilities: number;
  providers_by_type: { [key in ProviderType]: number };
  facilities_by_type: { [key in FacilityType]: number };
  providers_by_region: { [key in NigerRegion]: number };
  average_response_time: number;
  network_uptime: number;
  patient_satisfaction_rating: number;
  referral_success_rate: number;
}

// Niger-specific enums and types
export enum NigerRegion {
  AGADEZ = 'agadez',
  DIFFA = 'diffa',
  DOSSO = 'dosso',
  MARADI = 'maradi',
  NIAMEY = 'niamey',
  TAHOUA = 'tahoua',
  TILLABERI = 'tillaberi',
  ZINDER = 'zinder'
}

export enum SupportedLanguage {
  FRENCH = 'french',
  HAUSA = 'hausa',
  ZARMA = 'zarma',
  FULFULDE = 'fulfulde',
  KANURI = 'kanuri',
  ARABIC = 'arabic'
}

export interface ProviderPermissions {
  can_create_appointments: boolean;
  can_modify_appointments: boolean;
  can_cancel_appointments: boolean;
  can_access_patient_records: boolean;
  can_prescribe_medication: boolean;
  can_refer_patients: boolean;
  can_access_billing: boolean;
  emergency_access: boolean;
}