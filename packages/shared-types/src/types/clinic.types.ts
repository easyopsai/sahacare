/**
 * Clinic-related types for SahaCare Niger Healthcare Platform.
 * 
 * Defines healthcare facility interfaces, operating hours management,
 * and clinic staff types with Niger regional healthcare context and
 * cultural considerations including Islamic calendar integration.
 * 
 * @fileoverview Clinic entity types with Niger regional healthcare context
 * @version 1.0.0
 * @since 2025-08-25
 * @compliance Niger healthcare facility licensing regulations
 * @security Clinic data requires encryption and secure staff authentication
 * @audit Healthcare facility operations require comprehensive audit logging
 */

import { HealthcareServiceType } from './appointment.types';

/**
 * Healthcare clinic entity for Niger regional healthcare system.
 * 
 * Represents medical facilities with location information, services offered,
 * operating hours with cultural calendar integration, and staff management.
 * 
 * @interface Clinic
 */
export interface Clinic {
  /** Unique clinic identifier (UUID format) */
  id: string;
  
  /** Clinic name in primary language */
  name: string;
  
  /** Clinic name in secondary language */
  nameSecondaryLanguage?: string;
  
  /** Primary communication language */
  primaryLanguage: 'hausa' | 'french';
  
  /** Physical address of clinic */
  address: string;
  
  /** Niger region where clinic is located */
  region: NigerRegion;
  
  /** Clinic contact phone number */
  phoneNumber: string;
  
  /** Healthcare services offered */
  services: HealthcareService[];
  
  /** Operating hours and availability */
  operatingHours: OperatingHours;
  
  /** Clinic staff members */
  staff: ClinicStaff[];
  
  /** Healthcare facility license information */
  licenseInfo: ClinicLicense;
  
  /** Clinic operational status */
  status: ClinicStatus;
  
  /** Clinic registration timestamp */
  createdAt: Date;
  
  /** Last clinic information update */
  updatedAt: Date;
  
  /** GPS coordinates for location services */
  coordinates?: {
    latitude: number;
    longitude: number;
  };
  
  /** Emergency contact information */
  emergencyContact?: string;
  
  /** Clinic capacity and patient limits */
  capacity: ClinicCapacity;
}

/**
 * Niger administrative regions for healthcare facility organization.
 * 
 * Administrative divisions of Niger for regional healthcare
 * coordination and resource allocation.
 */
export enum NigerRegion {
  /** Agadez region */
  AGADEZ = 'agadez',
  
  /** Diffa region */
  DIFFA = 'diffa',
  
  /** Dosso region */
  DOSSO = 'dosso',
  
  /** Maradi region */
  MARADI = 'maradi',
  
  /** Niamey capital district */
  NIAMEY = 'niamey',
  
  /** Tahoua region */
  TAHOUA = 'tahoua',
  
  /** Tillabéri region */
  TILLABERI = 'tillaberi',
  
  /** Zinder region */
  ZINDER = 'zinder'
}

/**
 * Healthcare service offering at clinic facility.
 * 
 * Defines medical services available with pricing, duration,
 * and cultural considerations for Niger healthcare context.
 */
export interface HealthcareService {
  /** Service type identifier */
  type: HealthcareServiceType;
  
  /** Service name in primary language */
  name: string;
  
  /** Service name in secondary language */
  nameSecondaryLanguage?: string;
  
  /** Service description */
  description?: string;
  
  /** Service duration in minutes */
  durationMinutes: number;
  
  /** Service cost in West African CFA franc (XOF) */
  costXOF?: number;
  
  /** Whether service accepts mobile money payments */
  acceptsMobilePayment: boolean;
  
  /** Whether service is currently available */
  isAvailable: boolean;
  
  /** Required staff qualifications for service */
  requiredStaffQualifications: StaffQualification[];
}

// HealthcareServiceType is imported from appointment.types.ts to avoid duplication

/**
 * Clinic operating hours with cultural calendar integration.
 * 
 * Defines clinic availability with Islamic prayer time awareness
 * and Niger cultural holiday considerations.
 */
export interface OperatingHours {
  /** Regular weekly schedule */
  weeklySchedule: DaySchedule[];
  
  /** Holiday schedule overrides */
  holidaySchedule: HolidaySchedule[];
  
  /** Emergency hours availability */
  emergencyHours?: EmergencyHours;
  
  /** Prayer time break periods */
  prayerTimeBreaks: boolean;
  
  /** Ramadan schedule modifications */
  ramadanScheduleActive: boolean;
}

/**
 * Daily operating schedule for clinic.
 */
export interface DaySchedule {
  /** Day of week (0 = Sunday, 6 = Saturday) */
  dayOfWeek: number;
  
  /** Whether clinic is open this day */
  isOpen: boolean;
  
  /** Opening time */
  openTime?: string; // Format: HH:mm
  
  /** Closing time */
  closeTime?: string; // Format: HH:mm
  
  /** Break periods during the day */
  breaks: BreakPeriod[];
}

/**
 * Break period during clinic operations.
 */
export interface BreakPeriod {
  /** Break start time */
  startTime: string; // Format: HH:mm
  
  /** Break end time */
  endTime: string; // Format: HH:mm
  
  /** Reason for break (prayer, lunch, etc.) */
  reason: 'prayer' | 'lunch' | 'maintenance' | 'other';
  
  /** Whether break applies to all services */
  affectsAllServices: boolean;
}

/**
 * Holiday schedule override for special dates.
 */
export interface HolidaySchedule {
  /** Holiday date */
  date: Date;
  
  /** Holiday name */
  name: string;
  
  /** Whether clinic is closed */
  isClosed: boolean;
  
  /** Modified operating hours if open */
  modifiedHours?: {
    openTime: string;
    closeTime: string;
  };
}

/**
 * Emergency hours availability configuration.
 */
export interface EmergencyHours {
  /** Whether emergency services are available */
  available: boolean;
  
  /** Emergency contact phone number */
  emergencyPhone: string;
  
  /** Emergency hours description */
  description: string;
}

/**
 * Clinic staff member information.
 * 
 * Healthcare personnel working at clinic facility with
 * qualifications and scheduling information.
 */
export interface ClinicStaff {
  /** Staff member identifier */
  id: string;
  
  /** Staff first name */
  firstName: string;
  
  /** Staff last name */
  lastName: string;
  
  /** Staff role in clinic */
  role: StaffRole;
  
  /** Professional qualifications */
  qualifications: StaffQualification[];
  
  /** Languages spoken by staff member */
  languages: ('hausa' | 'french')[];
  
  /** Staff contact information */
  contactInfo: StaffContact;
  
  /** Staff working schedule */
  schedule: StaffSchedule;
  
  /** Staff employment status */
  status: StaffStatus;
}

/**
 * User roles for clinic dashboard authentication and authorization.
 * 
 * Unified role definitions used across all clinic interface components
 * for consistent access control and feature visibility management.
 */
export type UserRole = 
  | 'receptionist'  // Front desk staff - patient registration, appointments
  | 'nurse'         // Nursing staff - patient care, basic medical records
  | 'doctor'        // Medical practitioners - full patient care access
  | 'admin'         // System administrators - full system access
  | 'manager'       // Clinic managers - staff management, reports
  | 'hr';           // Human resources - staff administration

/**
 * Staff roles in healthcare facility.
 */
export enum StaffRole {
  /** Licensed medical doctor */
  DOCTOR = 'doctor',
  
  /** Registered nurse */
  NURSE = 'nurse',
  
  /** Medical assistant */
  MEDICAL_ASSISTANT = 'medical_assistant',
  
  /** Clinic administrator */
  ADMINISTRATOR = 'administrator',
  
  /** Receptionist/front desk */
  RECEPTIONIST = 'receptionist',
  
  /** Laboratory technician */
  LAB_TECHNICIAN = 'lab_technician',
  
  /** Pharmacy technician */
  PHARMACY_TECHNICIAN = 'pharmacy_technician'
}

/**
 * Professional qualifications for healthcare staff.
 */
export enum StaffQualification {
  /** General medical practice license */
  MEDICAL_LICENSE = 'medical_license',
  
  /** Nursing certification */
  NURSING_CERTIFICATION = 'nursing_certification',
  
  /** Pediatrics specialization */
  PEDIATRICS_SPECIALTY = 'pediatrics_specialty',
  
  /** Women's health specialization */
  WOMENS_HEALTH_SPECIALTY = 'womens_health_specialty',
  
  /** Dental practice license */
  DENTAL_LICENSE = 'dental_license',
  
  /** Laboratory certification */
  LAB_CERTIFICATION = 'lab_certification',
  
  /** Pharmacy license */
  PHARMACY_LICENSE = 'pharmacy_license',
  
  /** Emergency medicine certification */
  EMERGENCY_CERTIFICATION = 'emergency_certification'
}

/**
 * Staff contact information.
 */
export interface StaffContact {
  /** Staff phone number */
  phoneNumber: string;
  
  /** Staff email address */
  email?: string;
  
  /** Emergency contact information */
  emergencyContact?: string;
}

/**
 * Staff working schedule.
 */
export interface StaffSchedule {
  /** Days of week staff is scheduled (0 = Sunday) */
  workDays: number[];
  
  /** Shift start time */
  shiftStart: string; // Format: HH:mm
  
  /** Shift end time */
  shiftEnd: string; // Format: HH:mm
  
  /** Break periods during shift */
  breaks: BreakPeriod[];
}

/**
 * Staff employment status.
 */
export enum StaffStatus {
  /** Active employee */
  ACTIVE = 'active',
  
  /** On leave */
  ON_LEAVE = 'on_leave',
  
  /** Suspended */
  SUSPENDED = 'suspended',
  
  /** Terminated */
  TERMINATED = 'terminated'
}

/**
 * Healthcare facility license information.
 * 
 * Niger healthcare facility licensing and regulatory compliance
 * information for legal operation validation.
 */
export interface ClinicLicense {
  /** Niger healthcare facility license number */
  licenseNumber: string;
  
  /** License issue date */
  issueDate: Date;
  
  /** License expiration date */
  expirationDate: Date;
  
  /** Licensing authority */
  issuingAuthority: string;
  
  /** License status */
  status: LicenseStatus;
  
  /** Licensed services */
  authorizedServices: HealthcareServiceType[];
}

/**
 * Healthcare facility license status.
 */
export enum LicenseStatus {
  /** License is valid and current */
  VALID = 'valid',
  
  /** License is expired */
  EXPIRED = 'expired',
  
  /** License is suspended */
  SUSPENDED = 'suspended',
  
  /** License is revoked */
  REVOKED = 'revoked',
  
  /** License renewal is pending */
  RENEWAL_PENDING = 'renewal_pending'
}

/**
 * Clinic operational status.
 */
export enum ClinicStatus {
  /** Clinic is operational */
  OPERATIONAL = 'operational',
  
  /** Temporarily closed */
  TEMPORARILY_CLOSED = 'temporarily_closed',
  
  /** Permanently closed */
  PERMANENTLY_CLOSED = 'permanently_closed',
  
  /** Under renovation */
  UNDER_RENOVATION = 'under_renovation',
  
  /** Pending licensing */
  PENDING_LICENSE = 'pending_license'
}

/**
 * Clinic capacity and patient limits.
 */
export interface ClinicCapacity {
  /** Maximum daily patient capacity */
  dailyPatientLimit: number;
  
  /** Concurrent appointment slots available */
  concurrentAppointmentSlots: number;
  
  /** Waiting room capacity */
  waitingRoomCapacity: number;
  
  /** Emergency bed capacity */
  emergencyBedCapacity?: number;
}

/**
 * Clinic search and filtering criteria.
 */
export interface ClinicSearchCriteria {
  /** Filter by region */
  region?: NigerRegion;
  
  /** Filter by available services */
  services?: HealthcareServiceType[];
  
  /** Filter by operational status */
  status?: ClinicStatus;
  
  /** Filter by language support */
  language?: 'hausa' | 'french';
  
  /** Search by clinic name */
  name?: string;
  
  /** Filter by staff qualifications */
  staffQualifications?: StaffQualification[];
  
  /** Pagination offset */
  offset?: number;
  
  /** Pagination limit (max 50) */
  limit?: number;
}