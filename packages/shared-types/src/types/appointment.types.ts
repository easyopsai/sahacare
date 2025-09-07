/**
 * Appointment-related types for SahaCare Niger Healthcare Platform.
 * 
 * Defines appointment booking interfaces, time slot management types,
 * and appointment status enums with Niger healthcare workflows and
 * cultural considerations including Islamic prayer time integration.
 * 
 * @fileoverview Appointment entity types with cultural calendar integration
 * @version 1.0.0
 * @since 2025-08-25
 * @compliance Niger healthcare scheduling regulations
 * @security Appointment data requires encrypted storage and audit logging
 * @audit 7-year retention requirement for all healthcare appointments
 */

import { PaymentStatus } from './payment.types';
import { CulturalEvent } from './cultural-calendar.types';

/**
 * Core appointment entity for healthcare service booking.
 * 
 * Represents scheduled healthcare appointments with patient information,
 * clinic details, SlotSnapshot versioning for conflict resolution, 
 * USSD booking channel tracking, and cultural calendar considerations for Niger context.
 * 
 * @interface Appointment
 */
export interface Appointment {
  /** Unique appointment identifier (UUID format) */
  id: string;
  
  /** Associated patient identifier */
  patientId: string;
  
  /** Clinic providing healthcare service */
  clinicId: string;
  
  /** Healthcare service type being provided */
  serviceType: HealthcareServiceType;
  
  /** Scheduled appointment date */
  appointmentDate: Date;
  
  /** Appointment start time */
  startTime: string; // Format: HH:mm
  
  /** Appointment end time */
  endTime: string; // Format: HH:mm
  
  /** Current appointment status */
  status: AppointmentStatus;
  
  /** Patient's preferred communication language */
  preferredLanguage: 'hausa' | 'french';
  
  /** Appointment creation timestamp */
  createdAt: Date;
  
  /** Last status update timestamp */
  updatedAt: Date;
  
  /** Optional appointment notes for healthcare staff */
  notes?: string;
  
  /** SMS confirmation delivery status */
  smsConfirmationSent: boolean;
  
  /** SMS reminder delivery status */
  smsReminderSent: boolean;
  
  /** Payment status for paid services */
  paymentStatus?: PaymentStatus;
  
  /** Payment transaction reference if applicable */
  paymentTransactionId?: string;
  
  /** SlotSnapshot version for atomic booking operations and conflict resolution */
  slotVersion: number;
  
  /** Booking channel used to create appointment */
  bookingChannel: BookingChannel;
  
  /** USSD session ID if booked via USSD */
  ussdSessionId?: string;
}

/**
 * Appointment status enumeration.
 * 
 * Tracks appointment lifecycle from booking through completion
 * with healthcare compliance requirements and Niger-specific statuses.
 */
export enum AppointmentStatus {
  /** Appointment is pending confirmation */
  PENDING = 'pending',
  
  /** Appointment confirmed and scheduled */
  CONFIRMED = 'confirmed',
  
  /** Patient has arrived for appointment */
  ARRIVED = 'arrived',
  
  /** Appointment currently in progress */
  IN_PROGRESS = 'in_progress',
  
  /** Appointment completed successfully */
  COMPLETED = 'completed',
  
  /** Appointment cancelled by patient or clinic */
  CANCELLED = 'cancelled',
  
  /** Patient did not attend scheduled appointment */
  NO_SHOW = 'no_show',
  
  /** Appointment rescheduled to different time */
  RESCHEDULED = 'rescheduled'
}

/**
 * Booking channel enumeration for appointment creation tracking.
 * 
 * Identifies the channel used to create the appointment for
 * analytics and workflow optimization.
 */
export enum BookingChannel {
  /** Appointment booked via USSD (*99#) */
  USSD = 'ussd',
  
  /** Appointment booked via web interface */
  WEB = 'web',
  
  /** Appointment booked by clinic staff */
  STAFF = 'staff',
  
  /** Appointment booked via mobile app */
  MOBILE = 'mobile',
  
  /** Appointment booked via phone call */
  PHONE = 'phone'
}

/**
 * Healthcare service types available in Niger clinics.
 * 
 * Categorizes medical services with appropriate cultural
 * and regional healthcare considerations.
 */
export enum HealthcareServiceType {
  /** General medical consultation */
  GENERAL_CONSULTATION = 'general_consultation',
  
  /** Pediatric medical care */
  PEDIATRICS = 'pediatrics',
  
  /** Women's health services */
  WOMENS_HEALTH = 'womens_health',
  
  /** Vaccination services */
  VACCINATION = 'vaccination',
  
  /** Dental care services */
  DENTAL = 'dental',
  
  /** Eye care and vision services */
  OPHTHALMOLOGY = 'ophthalmology',
  
  /** Emergency medical care */
  EMERGENCY = 'emergency',
  
  /** Laboratory testing services */
  LABORATORY = 'laboratory',
  
  /** Pharmacy consultation */
  PHARMACY = 'pharmacy'
}

// PaymentStatus is imported from payment.types.ts to avoid duplication


/**
 * Appointment booking request payload.
 * 
 * Input interface for new appointment creation via USSD (*99#)
 * and clinic management interfaces with slot validation and version control.
 */
export interface CreateAppointmentRequest {
  /** Patient requesting appointment */
  patientId: string;
  
  /** Target clinic for appointment */
  clinicId: string;
  
  /** Requested healthcare service */
  serviceType: HealthcareServiceType;
  
  /** Preferred appointment date */
  appointmentDate: Date;
  
  /** Preferred start time */
  startTime: string; // Format: HH:mm
  
  /** Patient's communication language preference */
  preferredLanguage: 'hausa' | 'french';
  
  /** Optional appointment notes */
  notes?: string;
  
  /** SlotSnapshot version for conflict prevention */
  slotVersion: number;
  
  /** Booking channel being used */
  bookingChannel: BookingChannel;
  
  /** USSD session ID if booking via USSD */
  ussdSessionId?: string;
}

/**
 * Available appointment time slot.
 * 
 * Represents clinic availability for appointment booking
 * with cultural calendar integration and prayer time awareness.
 */
export interface AppointmentSlot {
  /** Clinic offering the time slot */
  clinicId: string;
  
  /** Available date */
  date: Date;
  
  /** Slot start time */
  startTime: string; // Format: HH:mm
  
  /** Slot end time */
  endTime: string; // Format: HH:mm
  
  /** Available healthcare service types */
  availableServices: HealthcareServiceType[];
  
  /** Whether slot is currently available */
  isAvailable: boolean;
  
  /** Prayer time conflicts if any */
  prayerTimeConflict?: boolean;
  
  /** Slot capacity for concurrent appointments */
  capacity: number;
  
  /** Current bookings count */
  currentBookings: number;
}

/**
 * SlotSnapshot for Redis-based appointment availability caching.
 * 
 * Pre-computed appointment availability with version control
 * for conflict-free concurrent booking and sub-2s USSD response times.
 */
export interface SlotSnapshot {
  /** Unique snapshot identifier */
  id: string;
  
  /** Clinic identifier */
  clinicId: string;
  
  /** Snapshot generation date */
  snapshotDate: Date;
  
  /** Snapshot version for optimistic locking */
  version: number;
  
  /** Available appointment slots */
  availableSlots: AppointmentSlot[];
  
  /** Total available capacity for the day */
  totalCapacity: number;
  
  /** Currently reserved slots */
  reservedSlots: number;
  
  /** Snapshot validity period (Redis TTL) */
  expiresAt: Date;
  
  /** Last update timestamp */
  updatedAt: Date;
  
  /** Snapshot generation source */
  generatedBy: string;
  
  /** Cultural calendar events affecting availability */
  culturalEvents: CulturalEvent[];
}

/**
 * Appointment search and filtering criteria.
 * 
 * Search interface for clinic staff to find and manage
 * patient appointments with date and status filtering.
 */
export interface AppointmentSearchCriteria {
  /** Filter by patient ID */
  patientId?: string;
  
  /** Filter by clinic ID */
  clinicId?: string;
  
  /** Filter by service type */
  serviceType?: HealthcareServiceType;
  
  /** Filter by appointment status */
  status?: AppointmentStatus;
  
  /** Filter by date range start */
  dateFrom?: Date;
  
  /** Filter by date range end */
  dateTo?: Date;
  
  /** Filter by payment status */
  paymentStatus?: PaymentStatus;
  
  /** Pagination offset */
  offset?: number;
  
  /** Pagination limit (max 100) */
  limit?: number;
}

/**
 * Appointment update request payload.
 * 
 * Interface for modifying existing appointments with status
 * changes, rescheduling, and note updates.
 */
export interface UpdateAppointmentRequest {
  /** Updated appointment status */
  status?: AppointmentStatus;
  
  /** Reschedule to new date */
  appointmentDate?: Date;
  
  /** Reschedule to new start time */
  startTime?: string;
  
  /** Updated appointment notes */
  notes?: string;
  
  /** Updated payment status */
  paymentStatus?: PaymentStatus;
  
  /** Payment transaction reference */
  paymentTransactionId?: string;
}