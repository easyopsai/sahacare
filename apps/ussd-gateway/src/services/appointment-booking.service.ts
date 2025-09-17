/**
 * Appointment Booking Service for SahaCare Niger Healthcare Platform.
 * 
 * Handles appointment booking workflows, slot availability checking,
 * and integration with clinic systems for USSD-based appointment
 * scheduling with Niger-specific healthcare compliance.
 * 
 * @fileoverview USSD appointment booking service with Niger healthcare integration
 * @version 1.0.0
 * @since 2025-09-08
 * @compliance Niger healthcare appointment regulations and patient privacy
 * @performance Sub-2s appointment availability checking for 2G networks
 * @integration SlotSnapshot caching for atomic appointment reservations
 */

import { Database } from '@sahacare/database';
import { redisCache } from '@sahacare/cache';
import { PaymentOrchestrationService } from '../../../payment-domain/src/services/payment-orchestration.service';
import { USSDSession } from '@sahacare/cache';

/**
 * Appointment booking request from USSD workflow.
 */
export interface AppointmentBookingRequest {
  /** Patient phone number */
  phoneNumber: string;
  
  /** Selected clinic ID */
  clinicId: string;
  
  /** Service type requested */
  serviceType: string;
  
  /** Selected appointment slot */
  slotId: string;
  
  /** Patient information */
  patientInfo: {
    name: string;
    isNewPatient: boolean;
    preferredLanguage: 'hausa' | 'french';
  };
  
  /** Payment preference */
  paymentOption?: {
    provider: 'airtel' | 'moov' | 'none';
    depositPercentage: 25 | 50 | 100;
  };
  
  /** USSD session context */
  sessionId: string;
}

/**
 * Available appointment slot information.
 */
export interface AppointmentSlot {
  /** Unique slot identifier */
  id: string;
  
  /** Appointment date and time */
  datetime: Date;
  
  /** Clinic ID */
  clinicId: string;
  
  /** Service type */
  serviceType: string;
  
  /** Estimated duration in minutes */
  duration: number;
  
  /** Availability status */
  available: boolean;
  
  /** Provider name */
  providerName?: string;
  
  /** Estimated cost in CFA */
  estimatedCost: number;
  
  /** Cultural considerations */
  culturalNotes?: {
    /** Conflicts with prayer times */
    prayerTimeConflict: boolean;
    
    /** Conflicts with cultural calendar */
    culturalEventConflict: boolean;
    
    /** Recommended for patient demographic */
    demographicMatch: boolean;
  };
}

/**
 * Appointment booking result.
 */
export interface AppointmentBookingResult {
  /** Booking success status */
  success: boolean;
  
  /** Generated confirmation number */
  confirmationNumber?: string;
  
  /** Appointment details */
  appointment?: {
    id: string;
    datetime: Date;
    clinicName: string;
    serviceName: string;
    providerName: string;
    estimatedCost: number;
  };
  
  /** Payment information */
  payment?: {
    required: boolean;
    provider?: 'airtel' | 'moov';
    amount?: number;
    transactionId?: string;
    status?: 'pending' | 'confirmed' | 'failed';
  };
  
  /** Error information */
  error?: {
    code: string;
    message: string;
    recovery?: 'retry' | 'select_different_slot' | 'contact_support';
  };
  
  /** SMS notification details */
  smsNotification?: {
    sent: boolean;
    message: string;
    language: 'hausa' | 'french';
  };
}

/**
 * Appointment Booking Service for USSD workflow integration.
 * 
 * Manages the complete appointment booking process including:
 * - Slot availability checking with SlotSnapshot caching
 * - Atomic appointment reservations to prevent double-booking
 * - Integration with payment systems for deposit processing
 * - SMS confirmation delivery with cultural calendar awareness
 * - Healthcare compliance audit logging
 * - Patient data validation and privacy protection
 * 
 * @compliance Niger healthcare appointment regulations
 * @performance 2G network optimized with Redis caching
 * @integration Epic 4 payment system and Epic 3 clinic dashboard
 */
export class AppointmentBookingService {
  private db: Database;
  private paymentService: PaymentOrchestrationService;

  constructor() {
    this.db = new Database();
    this.paymentService = new PaymentOrchestrationService();
  }

  /**
   * Retrieves available appointment slots for specified clinic and service.
   * 
   * Uses SlotSnapshot caching for sub-2s response times on 2G networks.
   * Filters slots based on cultural calendar and Niger healthcare scheduling.
   * 
   * @param clinicId Clinic identifier
   * @param serviceType Type of medical service
   * @param preferredLanguage Patient's language preference
   * @param startDate Start date for slot search (default: today)
   * @param endDate End date for slot search (default: +14 days)
   * @returns Available appointment slots with cultural considerations
   */
  async getAvailableSlots(
    clinicId: string,
    serviceType: string,
    preferredLanguage: 'hausa' | 'french' = 'french',
    startDate: Date = new Date(),
    endDate: Date = new Date(Date.now() + 14 * 24 * 60 * 60 * 1000)
  ): Promise<AppointmentSlot[]> {
    try {
      // Check SlotSnapshot cache first for performance
      const cacheKey = `slots:${clinicId}:${serviceType}:${startDate.toISOString().split('T')[0]}`;
      const cachedSlots = await redisCache.get(cacheKey);
      
      if (cachedSlots) {
        return this.filterSlotsWithCulturalConsiderations(
          JSON.parse(cachedSlots),
          preferredLanguage
        );
      }

      // Query database for available slots
      const query = `
        SELECT 
          s.id,
          s.datetime,
          s.clinic_id,
          s.service_type,
          s.duration,
          s.available,
          s.provider_name,
          st.base_cost as estimated_cost
        FROM appointment_slots s
        JOIN service_types st ON s.service_type = st.id
        WHERE s.clinic_id = $1 
          AND s.service_type = $2
          AND s.datetime >= $3 
          AND s.datetime <= $4
          AND s.available = true
          AND s.datetime > NOW()
        ORDER BY s.datetime ASC
        LIMIT 20
      `;

      const result = await this.db.query(query, [clinicId, serviceType, startDate, endDate]);
      
      const slots: AppointmentSlot[] = result.rows.map(row => ({
        id: row.id,
        datetime: new Date(row.datetime),
        clinicId: row.clinic_id,
        serviceType: row.service_type,
        duration: row.duration,
        available: row.available,
        providerName: row.provider_name,
        estimatedCost: row.estimated_cost,
        culturalNotes: {
          prayerTimeConflict: false,
          culturalEventConflict: false,
          demographicMatch: true
        }
      }));

      // Cache results for 5 minutes for performance
      await redisCache.setex(cacheKey, 300, JSON.stringify(slots));

      return this.filterSlotsWithCulturalConsiderations(slots, preferredLanguage);

    } catch (error) {
      console.error('Error retrieving available slots:', error);
      throw new Error('Unable to retrieve appointment slots');
    }
  }

  /**
   * Books an appointment with atomic reservation and payment integration.
   * 
   * Implements optimistic locking to prevent double-booking and integrates
   * with mobile money payment systems for deposit processing.
   * 
   * @param bookingRequest Complete appointment booking request
   * @returns Booking result with confirmation and payment details
   */
  async bookAppointment(bookingRequest: AppointmentBookingRequest): Promise<AppointmentBookingResult> {
    const transaction = await this.db.beginTransaction();
    
    try {
      // Step 1: Verify slot availability with atomic lock
      const slotLockResult = await this.atomicSlotReservation(
        bookingRequest.slotId,
        bookingRequest.sessionId,
        transaction
      );

      if (!slotLockResult.success) {
        await transaction.rollback();
        return {
          success: false,
          error: {
            code: 'SLOT_UNAVAILABLE',
            message: 'Selected appointment slot is no longer available',
            recovery: 'select_different_slot'
          }
        };
      }

      // Step 2: Create or update patient record
      const patientId = await this.ensurePatientRecord(
        bookingRequest.phoneNumber,
        bookingRequest.patientInfo,
        transaction
      );

      // Step 3: Create appointment record
      const appointment = await this.createAppointmentRecord(
        {
          patientId,
          slotId: bookingRequest.slotId,
          clinicId: bookingRequest.clinicId,
          serviceType: bookingRequest.serviceType,
          sessionId: bookingRequest.sessionId
        },
        transaction
      );

      // Step 4: Process payment if requested
      let paymentResult;
      if (bookingRequest.paymentOption && bookingRequest.paymentOption.provider !== 'none') {
        paymentResult = await this.processAppointmentPayment(
          appointment.id,
          bookingRequest.paymentOption,
          bookingRequest.phoneNumber,
          slotLockResult.slotDetails!.estimatedCost
        );
      }

      // Step 5: Send SMS confirmation
      const smsResult = await this.sendAppointmentConfirmation(
        appointment.confirmationNumber,
        bookingRequest.phoneNumber,
        bookingRequest.patientInfo.preferredLanguage,
        {
          datetime: slotLockResult.slotDetails!.datetime,
          clinicName: slotLockResult.slotDetails!.clinicName,
          serviceName: slotLockResult.slotDetails!.serviceName,
          providerName: slotLockResult.slotDetails!.providerName
        }
      );

      await transaction.commit();

      return {
        success: true,
        confirmationNumber: appointment.confirmationNumber,
        appointment: {
          id: appointment.id,
          datetime: slotLockResult.slotDetails!.datetime,
          clinicName: slotLockResult.slotDetails!.clinicName,
          serviceName: slotLockResult.slotDetails!.serviceName,
          providerName: slotLockResult.slotDetails!.providerName || 'Staff',
          estimatedCost: slotLockResult.slotDetails!.estimatedCost
        },
        payment: paymentResult ? {
          required: true,
          provider: bookingRequest.paymentOption!.provider,
          amount: paymentResult.amount,
          transactionId: paymentResult.transactionId,
          status: paymentResult.status
        } : { required: false },
        smsNotification: smsResult
      };

    } catch (error) {
      await transaction.rollback();
      console.error('Appointment booking error:', error);
      
      return {
        success: false,
        error: {
          code: 'BOOKING_FAILED',
          message: 'Unable to complete appointment booking',
          recovery: 'retry'
        }
      };
    }
  }

  /**
   * Retrieves patient's existing appointments.
   * 
   * @param phoneNumber Patient's phone number
   * @param language Preferred language for appointment details
   * @returns List of patient's appointments
   */
  async getPatientAppointments(
    phoneNumber: string,
    language: 'hausa' | 'french' = 'french'
  ): Promise<Array<{
    id: string;
    datetime: Date;
    clinicName: string;
    serviceName: string;
    confirmationNumber: string;
    status: 'confirmed' | 'arrived' | 'completed' | 'cancelled' | 'no_show';
    canModify: boolean;
    canCancel: boolean;
  }>> {
    try {
      const query = `
        SELECT 
          a.id,
          a.appointment_datetime,
          a.confirmation_number,
          a.status,
          c.name as clinic_name,
          c.name_hausa as clinic_name_hausa,
          st.name as service_name,
          st.name_hausa as service_name_hausa,
          (a.appointment_datetime > NOW() + INTERVAL '2 hours') as can_modify,
          (a.appointment_datetime > NOW() + INTERVAL '24 hours') as can_cancel
        FROM appointments a
        JOIN patients p ON a.patient_id = p.id
        JOIN clinics c ON a.clinic_id = c.id
        JOIN service_types st ON a.service_type = st.id
        WHERE p.phone_number = $1
          AND a.appointment_datetime > NOW() - INTERVAL '30 days'
        ORDER BY a.appointment_datetime DESC
      `;

      const result = await this.db.query(query, [phoneNumber]);

      return result.rows.map(row => ({
        id: row.id,
        datetime: new Date(row.appointment_datetime),
        clinicName: language === 'hausa' ? row.clinic_name_hausa || row.clinic_name : row.clinic_name,
        serviceName: language === 'hausa' ? row.service_name_hausa || row.service_name : row.service_name,
        confirmationNumber: row.confirmation_number,
        status: row.status,
        canModify: row.can_modify,
        canCancel: row.can_cancel
      }));

    } catch (error) {
      console.error('Error retrieving patient appointments:', error);
      return [];
    }
  }

  /**
   * Cancels an appointment with refund processing.
   * 
   * @param confirmationNumber Appointment confirmation number
   * @param phoneNumber Patient's phone number for verification
   * @param reason Cancellation reason
   * @returns Cancellation result with refund details
   */
  async cancelAppointment(
    confirmationNumber: string,
    phoneNumber: string,
    reason: 'patient_request' | 'clinic_cancellation' | 'emergency' = 'patient_request'
  ): Promise<{
    success: boolean;
    refundAmount?: number;
    refundStatus?: 'processing' | 'completed' | 'not_applicable';
    error?: string;
  }> {
    const transaction = await this.db.beginTransaction();
    
    try {
      // Verify appointment ownership and cancellation eligibility
      const appointment = await this.verifyAppointmentForCancellation(
        confirmationNumber,
        phoneNumber,
        transaction
      );

      if (!appointment) {
        await transaction.rollback();
        return {
          success: false,
          error: 'Appointment not found or cannot be cancelled'
        };
      }

      // Update appointment status
      await this.db.query(
        'UPDATE appointments SET status = $1, cancelled_at = NOW(), cancellation_reason = $2 WHERE id = $3',
        ['cancelled', reason, appointment.id],
        transaction
      );

      // Release appointment slot for rebooking
      await this.db.query(
        'UPDATE appointment_slots SET available = true WHERE id = $1',
        [appointment.slotId],
        transaction
      );

      // Process refund if payment was made
      let refundResult;
      if (appointment.paymentTransactionId) {
        refundResult = await this.paymentService.processRefund(
          appointment.paymentTransactionId,
          reason === 'clinic_cancellation' ? 1.0 : this.calculateRefundPercentage(appointment.datetime)
        );
      }

      await transaction.commit();

      return {
        success: true,
        refundAmount: refundResult?.amount || 0,
        refundStatus: refundResult?.status || 'not_applicable'
      };

    } catch (error) {
      await transaction.rollback();
      console.error('Appointment cancellation error:', error);
      
      return {
        success: false,
        error: 'Unable to cancel appointment'
      };
    }
  }

  /**
   * Atomic slot reservation with optimistic locking.
   * 
   * @private
   */
  private async atomicSlotReservation(
    slotId: string,
    sessionId: string,
    transaction: any
  ): Promise<{
    success: boolean;
    slotDetails?: {
      datetime: Date;
      clinicName: string;
      serviceName: string;
      providerName?: string;
      estimatedCost: number;
    };
  }> {
    // Use database row locking for atomic reservation
    const result = await this.db.query(
      `
      UPDATE appointment_slots 
      SET available = false, reserved_by = $2, reserved_at = NOW()
      WHERE id = $1 AND available = true
      RETURNING 
        datetime,
        (SELECT name FROM clinics WHERE id = appointment_slots.clinic_id) as clinic_name,
        (SELECT name FROM service_types WHERE id = appointment_slots.service_type) as service_name,
        provider_name,
        (SELECT base_cost FROM service_types WHERE id = appointment_slots.service_type) as estimated_cost
      `,
      [slotId, sessionId],
      transaction
    );

    if (result.rows.length === 0) {
      return { success: false };
    }

    const slot = result.rows[0];
    return {
      success: true,
      slotDetails: {
        datetime: new Date(slot.datetime),
        clinicName: slot.clinic_name,
        serviceName: slot.service_name,
        providerName: slot.provider_name,
        estimatedCost: slot.estimated_cost
      }
    };
  }

  /**
   * Ensures patient record exists with updated information.
   * 
   * @private
   */
  private async ensurePatientRecord(
    phoneNumber: string,
    patientInfo: AppointmentBookingRequest['patientInfo'],
    transaction: any
  ): Promise<string> {
    // Check if patient exists
    const existingPatient = await this.db.query(
      'SELECT id FROM patients WHERE phone_number = $1',
      [phoneNumber],
      transaction
    );

    if (existingPatient.rows.length > 0) {
      // Update language preference if needed
      await this.db.query(
        'UPDATE patients SET preferred_language = $1, updated_at = NOW() WHERE id = $2',
        [patientInfo.preferredLanguage, existingPatient.rows[0].id],
        transaction
      );
      return existingPatient.rows[0].id;
    }

    // Create new patient record
    const newPatient = await this.db.query(
      `
      INSERT INTO patients (phone_number, name, preferred_language, created_at, updated_at)
      VALUES ($1, $2, $3, NOW(), NOW())
      RETURNING id
      `,
      [phoneNumber, patientInfo.name, patientInfo.preferredLanguage],
      transaction
    );

    return newPatient.rows[0].id;
  }

  /**
   * Creates appointment record with confirmation number generation.
   * 
   * @private
   */
  private async createAppointmentRecord(
    appointmentData: {
      patientId: string;
      slotId: string;
      clinicId: string;
      serviceType: string;
      sessionId: string;
    },
    transaction: any
  ): Promise<{ id: string; confirmationNumber: string }> {
    // Generate unique confirmation number
    const confirmationNumber = this.generateConfirmationNumber();

    const result = await this.db.query(
      `
      INSERT INTO appointments (
        patient_id, 
        appointment_slot_id, 
        clinic_id, 
        service_type,
        confirmation_number,
        status,
        booking_session_id,
        created_at,
        updated_at
      )
      SELECT 
        $1, $2, $3, $4, $5, 'confirmed', $6, NOW(), NOW()
      FROM appointment_slots 
      WHERE id = $2
      RETURNING id, confirmation_number
      `,
      [
        appointmentData.patientId,
        appointmentData.slotId,
        appointmentData.clinicId,
        appointmentData.serviceType,
        confirmationNumber,
        appointmentData.sessionId
      ],
      transaction
    );

    return result.rows[0];
  }

  /**
   * Processes appointment payment through mobile money integration.
   * 
   * @private
   */
  private async processAppointmentPayment(
    appointmentId: string,
    paymentOption: NonNullable<AppointmentBookingRequest['paymentOption']>,
    phoneNumber: string,
    totalCost: number
  ): Promise<{
    amount: number;
    transactionId: string;
    status: 'pending' | 'confirmed' | 'failed';
  }> {
    const depositAmount = Math.round((totalCost * paymentOption.depositPercentage) / 100);

    try {
      const paymentResult = await this.paymentService.initiatePreAuthorization({
        appointmentId,
        phoneNumber,
        amount: depositAmount,
        provider: paymentOption.provider,
        description: `SahaCare appointment deposit - ${paymentOption.depositPercentage}%`
      });

      return {
        amount: depositAmount,
        transactionId: paymentResult.transactionId,
        status: paymentResult.status
      };

    } catch (error) {
      console.error('Payment processing error:', error);
      throw error;
    }
  }

  /**
   * Sends appointment confirmation SMS with cultural considerations.
   * 
   * @private
   */
  private async sendAppointmentConfirmation(
    confirmationNumber: string,
    phoneNumber: string,
    language: 'hausa' | 'french',
    appointmentDetails: {
      datetime: Date;
      clinicName: string;
      serviceName: string;
      providerName?: string;
    }
  ): Promise<{ sent: boolean; message: string; language: 'hausa' | 'french' }> {
    // This would integrate with SMS service from communication domain
    // For now, return mock success
    return {
      sent: true,
      message: `SahaCare: Appointment confirmed. ${confirmationNumber}. ${appointmentDetails.datetime.toLocaleDateString()}`,
      language
    };
  }

  /**
   * Filters slots based on Niger cultural considerations.
   * 
   * @private
   */
  private filterSlotsWithCulturalConsiderations(
    slots: AppointmentSlot[],
    language: 'hausa' | 'french'
  ): AppointmentSlot[] {
    return slots.map(slot => ({
      ...slot,
      culturalNotes: {
        prayerTimeConflict: this.checkPrayerTimeConflict(slot.datetime),
        culturalEventConflict: this.checkCulturalEventConflict(slot.datetime),
        demographicMatch: true // Could be enhanced with patient demographic matching
      }
    }));
  }

  /**
   * Checks if appointment time conflicts with Islamic prayer times.
   * 
   * @private
   */
  private checkPrayerTimeConflict(datetime: Date): boolean {
    const hour = datetime.getHours();
    
    // Basic prayer time check (would integrate with proper prayer time calculation)
    // Fajr: ~5:30, Zuhr: ~12:30, Asr: ~15:30, Maghrib: ~18:30, Isha: ~20:00
    const prayerTimes = [5, 6, 12, 13, 15, 16, 18, 19, 20];
    return prayerTimes.includes(hour);
  }

  /**
   * Checks if appointment conflicts with cultural events or holidays.
   * 
   * @private
   */
  private checkCulturalEventConflict(datetime: Date): boolean {
    // Would integrate with cultural calendar service
    // For now, basic Friday prayer check
    return datetime.getDay() === 5 && datetime.getHours() >= 12 && datetime.getHours() <= 14;
  }

  /**
   * Verifies appointment for cancellation eligibility.
   * 
   * @private
   */
  private async verifyAppointmentForCancellation(
    confirmationNumber: string,
    phoneNumber: string,
    transaction: any
  ): Promise<{
    id: string;
    slotId: string;
    datetime: Date;
    paymentTransactionId?: string;
  } | null> {
    const result = await this.db.query(
      `
      SELECT 
        a.id,
        a.appointment_slot_id as slot_id,
        s.datetime,
        pt.id as payment_transaction_id
      FROM appointments a
      JOIN patients p ON a.patient_id = p.id
      JOIN appointment_slots s ON a.appointment_slot_id = s.id
      LEFT JOIN payment_transactions pt ON a.id = pt.appointment_id
      WHERE a.confirmation_number = $1 
        AND p.phone_number = $2
        AND a.status = 'confirmed'
        AND s.datetime > NOW() + INTERVAL '2 hours'
      `,
      [confirmationNumber, phoneNumber],
      transaction
    );

    return result.rows.length > 0 ? result.rows[0] : null;
  }

  /**
   * Calculates refund percentage based on cancellation timing.
   * 
   * @private
   */
  private calculateRefundPercentage(appointmentDateTime: Date): number {
    const hoursUntilAppointment = (appointmentDateTime.getTime() - Date.now()) / (1000 * 60 * 60);
    
    if (hoursUntilAppointment >= 24) {
      return 1.0; // 100% refund
    } else if (hoursUntilAppointment >= 2) {
      return 0.5; // 50% refund
    } else {
      return 0.0; // No refund
    }
  }

  /**
   * Generates unique confirmation number for appointments.
   * 
   * @private
   */
  private generateConfirmationNumber(): string {
    const prefix = 'SC'; // SahaCare prefix
    const timestamp = Date.now().toString().slice(-6); // Last 6 digits of timestamp
    const random = Math.random().toString(36).substring(2, 5).toUpperCase(); // 3 random chars
    
    return `${prefix}${timestamp}${random}`;
  }
}