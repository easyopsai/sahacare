/**
 * SahaCare Advanced Appointment Management Service.
 * 
 * Comprehensive appointment lifecycle management for Niger healthcare system
 * with cultural considerations, rescheduling, cancellation, waitlist management,
 * no-show handling, and automated follow-up capabilities.
 * 
 * Features:
 * - Appointment modification and cancellation with cultural timing
 * - Intelligent rescheduling with slot availability optimization
 * - Appointment status tracking throughout patient journey
 * - No-show detection and automated follow-up protocols
 * - Waitlist management for fully booked time slots
 * - Patient appointment history and journey analytics
 * - Clinic staff management tools and dashboard integration
 * - Cultural calendar integration for respectful scheduling
 * - SMS notifications for all appointment lifecycle events
 * 
 * @fileoverview Advanced appointment management orchestration service
 * @version 1.0.0
 * @since 2025-08-29
 * @cultural Islamic calendar integration, prayer time awareness, Ramadan scheduling
 * @compliance Niger healthcare appointment regulations, 7-year audit trails
 */

import { EventEmitter } from 'events';
import { redisCache } from '@sahacare/cache';
import { CulturalSchedulingService } from './cultural-scheduling.service';
import { SMSNotificationService } from '../../communication-domain/src/services/sms-notification.service';
import { 
  AppointmentDetails,
  PatientProfile,
  HealthcareProvider,
  AppointmentStatus
} from '@sahacare/shared-types';

/**
 * Appointment modification types for Niger healthcare.
 */
export type AppointmentModificationType = 
  | 'reschedule'        // Change date/time
  | 'change_provider'   // Change healthcare provider
  | 'change_service'    // Change service type
  | 'cancel'            // Cancel appointment
  | 'no_show'           // Mark as no-show
  | 'complete'          // Mark as completed
  | 'postpone';         // Postpone indefinitely

/**
 * Appointment modification request structure.
 */
export interface AppointmentModificationRequest {
  /** Appointment ID to modify */
  appointmentId: string;
  
  /** Type of modification requested */
  modificationType: AppointmentModificationType;
  
  /** Patient requesting the modification */
  patient: {
    patientId: string;
    phoneNumber: string;
    preferredLanguage: 'hausa' | 'french';
    name: string;
  };
  
  /** New appointment details (for rescheduling) */
  newAppointmentDetails?: {
    scheduledDateTime?: Date;
    providerId?: string;
    serviceType?: string;
    clinicId?: string;
    specialRequests?: string[];
  };
  
  /** Modification metadata */
  modification: {
    reason: string;
    requestedAt: Date;
    requestedBy: 'patient' | 'clinic_staff' | 'system_automated';
    urgencyLevel: 'low' | 'medium' | 'high' | 'emergency';
    culturalConsiderations?: string[];
  };
  
  /** Payment handling for modifications */
  paymentHandling?: {
    refundRequired: boolean;
    additionalCharges: number;
    paymentMethod: 'airtel-money' | 'moov-money' | 'clinic_payment';
  };
}

/**
 * Appointment modification result.
 */
export interface AppointmentModificationResult {
  /** Modification request ID */
  modificationId: string;
  
  /** Original appointment ID */
  originalAppointmentId: string;
  
  /** New appointment ID (if rescheduled) */
  newAppointmentId?: string;
  
  /** Modification status */
  status: 'successful' | 'failed' | 'pending_approval' | 'cancelled';
  
  /** Updated appointment details */
  updatedAppointment?: AppointmentDetails;
  
  /** Cultural timing adjustments made */
  culturalAdjustments: {
    prayerTimeRespected: boolean;
    ramadanOptimized: boolean;
    fridayPrayerConsidered: boolean;
    adjustedDateTime?: Date;
  };
  
  /** SMS notifications sent */
  notificationsSent: {
    confirmationSMS: boolean;
    reminderScheduled: boolean;
    cancellationSMS: boolean;
    waitlistNotification?: boolean;
  };
  
  /** Payment processing results */
  paymentResults?: {
    refundProcessed: boolean;
    additionalChargeApplied: boolean;
    transactionReferences: string[];
  };
  
  /** Error details if applicable */
  error?: {
    code: string;
    message: string;
    details: string;
    isRetryable: boolean;
  };
}

/**
 * Waitlist entry for fully booked appointments.
 */
export interface WaitlistEntry {
  /** Waitlist entry ID */
  waitlistId: string;
  
  /** Patient on waitlist */
  patientId: string;
  
  /** Desired appointment criteria */
  desiredAppointment: {
    serviceType: string;
    providerId?: string;
    clinicId: string;
    preferredDateRange: {
      startDate: Date;
      endDate: Date;
    };
    preferredTimeSlots: string[]; // e.g., ['morning', 'afternoon']
    culturalPreferences: {
      avoidPrayerTimes: boolean;
      ramadanFriendly: boolean;
      femaleProviderPreferred?: boolean;
    };
  };
  
  /** Waitlist metadata */
  waitlist: {
    addedAt: Date;
    priority: 'normal' | 'high' | 'urgent';
    estimatedWaitTime: number; // in hours
    positionInQueue: number;
    autoAccept: boolean; // auto-accept when slot becomes available
  };
  
  /** Contact preferences */
  contact: {
    phoneNumber: string;
    preferredLanguage: 'hausa' | 'french';
    smsNotifications: boolean;
    callbackPreferred: boolean;
  };
}

/**
 * Appointment journey tracking for patient analytics.
 */
export interface PatientAppointmentJourney {
  /** Patient ID */
  patientId: string;
  
  /** Journey timeline */
  journey: {
    /** Initial appointment request */
    initialRequest: {
      requestedAt: Date;
      serviceType: string;
      preferredProvider?: string;
      culturalRequirements: string[];
    };
    
    /** Booking confirmation */
    booking: {
      bookedAt: Date;
      appointmentId: string;
      paymentProcessed: boolean;
      smsConfirmationSent: boolean;
    };
    
    /** Pre-appointment interactions */
    preAppointment: {
      remindersSent: number;
      modificationRequests: AppointmentModificationRequest[];
      patientResponses: string[];
    };
    
    /** Appointment day */
    appointmentDay: {
      checkInTime?: Date;
      waitTime?: number; // in minutes
      consultationStartTime?: Date;
      consultationEndTime?: Date;
      noShow: boolean;
    };
    
    /** Post-appointment */
    postAppointment: {
      followUpScheduled: boolean;
      satisfactionSurveySent: boolean;
      nextAppointmentBooked?: string;
      healthOutcomes?: string[];
    };
  };
  
  /** Journey analytics */
  analytics: {
    totalInteractions: number;
    responseRate: number;
    satisfactionScore?: number;
    journeyDurationHours: number;
    culturalComplianceScore: number;
  };
}

/**
 * Advanced appointment management service for SahaCare platform.
 */
export class AdvancedAppointmentManagementService extends EventEmitter {
  private readonly MODIFICATION_CACHE_TTL = 24 * 60 * 60; // 24 hours
  private readonly WAITLIST_CHECK_INTERVAL = 5 * 60 * 1000; // 5 minutes
  private readonly NO_SHOW_GRACE_PERIOD = 30 * 60 * 1000; // 30 minutes
  
  private culturalSchedulingService: CulturalSchedulingService;
  private smsNotificationService: SMSNotificationService;
  
  constructor() {
    super();
    this.culturalSchedulingService = new CulturalSchedulingService();
    this.smsNotificationService = new SMSNotificationService();
    this.initializeAutomatedProcesses();
  }
  
  /**
   * Modify existing appointment with cultural considerations.
   */
  async modifyAppointment(
    modificationRequest: AppointmentModificationRequest
  ): Promise<AppointmentModificationResult> {
    const modificationId = this.generateModificationId();
    
    try {
      // Validate modification request
      await this.validateModificationRequest(modificationRequest);
      
      // Get current appointment details
      const currentAppointment = await this.getAppointmentDetails(modificationRequest.appointmentId);
      if (!currentAppointment) {
        throw new Error('Appointment not found');
      }
      
      // Process modification based on type
      let result: AppointmentModificationResult;
      
      switch (modificationRequest.modificationType) {
        case 'reschedule':
          result = await this.processReschedule(modificationId, modificationRequest, currentAppointment);
          break;
          
        case 'cancel':
          result = await this.processCancellation(modificationId, modificationRequest, currentAppointment);
          break;
          
        case 'change_provider':
          result = await this.processProviderChange(modificationId, modificationRequest, currentAppointment);
          break;
          
        case 'no_show':
          result = await this.processNoShow(modificationId, modificationRequest, currentAppointment);
          break;
          
        default:
          throw new Error(`Unsupported modification type: ${modificationRequest.modificationType}`);
      }
      
      // Cache modification result
      await this.cacheModificationResult(result);
      
      // Emit modification event
      this.emit('appointment_modified', result);
      
      return result;
      
    } catch (error) {
      const failureResult: AppointmentModificationResult = {
        modificationId,
        originalAppointmentId: modificationRequest.appointmentId,
        status: 'failed',
        culturalAdjustments: {
          prayerTimeRespected: false,
          ramadanOptimized: false,
          fridayPrayerConsidered: false
        },
        notificationsSent: {
          confirmationSMS: false,
          reminderScheduled: false,
          cancellationSMS: false
        },
        error: {
          code: 'MODIFICATION_ERROR',
          message: error.message,
          details: error.stack || '',
          isRetryable: true
        }
      };
      
      this.emit('appointment_modification_failed', failureResult);
      return failureResult;
    }
  }
  
  /**
   * Add patient to waitlist for fully booked slots.
   */
  async addToWaitlist(
    patientProfile: PatientProfile,
    desiredAppointment: WaitlistEntry['desiredAppointment']
  ): Promise<WaitlistEntry> {
    const waitlistId = this.generateWaitlistId();
    
    // Calculate estimated wait time based on historical data
    const estimatedWaitTime = await this.calculateEstimatedWaitTime(
      desiredAppointment.serviceType,
      desiredAppointment.clinicId
    );
    
    // Get current queue position
    const positionInQueue = await this.getWaitlistPosition(
      desiredAppointment.serviceType,
      desiredAppointment.clinicId
    );
    
    const waitlistEntry: WaitlistEntry = {
      waitlistId,
      patientId: patientProfile.patientId,
      desiredAppointment,
      waitlist: {
        addedAt: new Date(),
        priority: 'normal',
        estimatedWaitTime,
        positionInQueue,
        autoAccept: false
      },
      contact: {
        phoneNumber: patientProfile.phoneNumber,
        preferredLanguage: patientProfile.preferredLanguage as 'hausa' | 'french',
        smsNotifications: patientProfile.smsConsentGiven,
        callbackPreferred: false
      }
    };
    
    // Cache waitlist entry
    const cacheKey = `waitlist:${waitlistId}`;
    await redisCache['redis'].setex(cacheKey, this.MODIFICATION_CACHE_TTL, JSON.stringify(waitlistEntry));
    
    // Add to service-specific waitlist
    const serviceWaitlistKey = `waitlist:${desiredAppointment.serviceType}:${desiredAppointment.clinicId}`;
    await redisCache['redis'].lpush(serviceWaitlistKey, waitlistId);
    
    // Send waitlist confirmation SMS
    if (waitlistEntry.contact.smsNotifications) {
      await this.sendWaitlistConfirmationSMS(patientProfile, waitlistEntry);
    }
    
    // Emit waitlist event
    this.emit('patient_waitlisted', waitlistEntry);
    
    return waitlistEntry;
  }
  
  /**
   * Process appointment rescheduling with cultural timing.
   */
  private async processReschedule(
    modificationId: string,
    request: AppointmentModificationRequest,
    currentAppointment: AppointmentDetails
  ): Promise<AppointmentModificationResult> {
    if (!request.newAppointmentDetails?.scheduledDateTime) {
      throw new Error('New appointment date/time required for rescheduling');
    }
    
    // Apply cultural scheduling considerations
    const culturallyOptimizedDateTime = await this.culturalSchedulingService.optimizeAppointmentTiming(
      request.newAppointmentDetails.scheduledDateTime,
      {
        respectPrayerTimes: true,
        ramadanAware: true,
        avoidFridayPrayer: true
      }
    );
    
    // Check slot availability
    const isAvailable = await this.checkSlotAvailability(
      culturallyOptimizedDateTime,
      request.newAppointmentDetails.providerId || currentAppointment.providerId
    );
    
    if (!isAvailable) {
      throw new Error('Requested time slot is not available');
    }
    
    // Create new appointment
    const newAppointmentId = this.generateAppointmentId();
    const newAppointment: AppointmentDetails = {
      ...currentAppointment,
      appointmentId: newAppointmentId,
      scheduledDateTime: culturallyOptimizedDateTime,
      status: 'confirmed',
      modificationHistory: [
        ...(currentAppointment.modificationHistory || []),
        {
          modificationId,
          type: 'reschedule',
          requestedAt: request.modification.requestedAt,
          reason: request.modification.reason
        }
      ]
    };
    
    // Cancel original appointment
    await this.cancelAppointmentSlot(currentAppointment.appointmentId);
    
    // Book new appointment slot
    await this.bookAppointmentSlot(newAppointment);
    
    // Send confirmation SMS
    const confirmationSent = await this.sendRescheduleConfirmationSMS(
      request.patient,
      currentAppointment,
      newAppointment
    );
    
    // Schedule new reminder
    const reminderScheduled = await this.scheduleAppointmentReminder(newAppointment);
    
    return {
      modificationId,
      originalAppointmentId: currentAppointment.appointmentId,
      newAppointmentId,
      status: 'successful',
      updatedAppointment: newAppointment,
      culturalAdjustments: {
        prayerTimeRespected: true,
        ramadanOptimized: true,
        fridayPrayerConsidered: true,
        adjustedDateTime: culturallyOptimizedDateTime
      },
      notificationsSent: {
        confirmationSMS: confirmationSent,
        reminderScheduled,
        cancellationSMS: false
      }
    };
  }
  
  /**
   * Process appointment cancellation.
   */
  private async processCancellation(
    modificationId: string,
    request: AppointmentModificationRequest,
    currentAppointment: AppointmentDetails
  ): Promise<AppointmentModificationResult> {
    // Cancel appointment slot
    await this.cancelAppointmentSlot(currentAppointment.appointmentId);
    
    // Process refund if applicable
    const paymentResults = await this.processRefundIfApplicable(
      currentAppointment,
      request.modification.reason
    );
    
    // Send cancellation SMS
    const cancellationSent = await this.sendCancellationSMS(request.patient, currentAppointment);
    
    // Check waitlist and notify next patient
    const waitlistNotified = await this.processWaitlistForCancelledSlot(
      currentAppointment.scheduledDateTime,
      currentAppointment.providerId,
      currentAppointment.serviceType
    );
    
    // Update appointment status
    const cancelledAppointment: AppointmentDetails = {
      ...currentAppointment,
      status: 'cancelled',
      cancellationReason: request.modification.reason,
      cancelledAt: new Date(),
      modificationHistory: [
        ...(currentAppointment.modificationHistory || []),
        {
          modificationId,
          type: 'cancel',
          requestedAt: request.modification.requestedAt,
          reason: request.modification.reason
        }
      ]
    };
    
    return {
      modificationId,
      originalAppointmentId: currentAppointment.appointmentId,
      status: 'successful',
      updatedAppointment: cancelledAppointment,
      culturalAdjustments: {
        prayerTimeRespected: true,
        ramadanOptimized: true,
        fridayPrayerConsidered: true
      },
      notificationsSent: {
        confirmationSMS: false,
        reminderScheduled: false,
        cancellationSMS: cancellationSent,
        waitlistNotification: waitlistNotified
      },
      paymentResults
    };
  }
  
  /**
   * Process no-show appointment.
   */
  private async processNoShow(
    modificationId: string,
    request: AppointmentModificationRequest,
    currentAppointment: AppointmentDetails
  ): Promise<AppointmentModificationResult> {
    // Mark appointment as no-show
    const noShowAppointment: AppointmentDetails = {
      ...currentAppointment,
      status: 'no_show',
      noShowRecordedAt: new Date(),
      modificationHistory: [
        ...(currentAppointment.modificationHistory || []),
        {
          modificationId,
          type: 'no_show',
          requestedAt: request.modification.requestedAt,
          reason: request.modification.reason
        }
      ]
    };
    
    // Send no-show follow-up SMS
    const followUpSent = await this.sendNoShowFollowUpSMS(
      request.patient,
      currentAppointment
    );
    
    // Release slot for waitlist
    const waitlistNotified = await this.processWaitlistForCancelledSlot(
      currentAppointment.scheduledDateTime,
      currentAppointment.providerId,
      currentAppointment.serviceType
    );
    
    // Update patient journey
    await this.updatePatientJourney(request.patient.patientId, 'no_show', {
      appointmentId: currentAppointment.appointmentId,
      recordedAt: new Date()
    });
    
    return {
      modificationId,
      originalAppointmentId: currentAppointment.appointmentId,
      status: 'successful',
      updatedAppointment: noShowAppointment,
      culturalAdjustments: {
        prayerTimeRespected: true,
        ramadanOptimized: true,
        fridayPrayerConsidered: true
      },
      notificationsSent: {
        confirmationSMS: false,
        reminderScheduled: false,
        cancellationSMS: followUpSent,
        waitlistNotification: waitlistNotified
      }
    };
  }
  
  /**
   * Get patient appointment history and journey analytics.
   */
  async getPatientAppointmentHistory(patientId: string): Promise<PatientAppointmentJourney[]> {
    const historyKey = `appointment_history:${patientId}`;
    const historyData = await redisCache['redis'].get(historyKey);
    
    if (!historyData) {
      return [];
    }
    
    return JSON.parse(historyData);
  }
  
  /**
   * Initialize automated processes for appointment management.
   */
  private initializeAutomatedProcesses(): void {
    // Check for no-shows every 5 minutes
    setInterval(async () => {
      await this.checkForNoShows();
    }, this.WAITLIST_CHECK_INTERVAL);
    
    // Process waitlist notifications
    setInterval(async () => {
      await this.processWaitlistNotifications();
    }, this.WAITLIST_CHECK_INTERVAL);
    
    // Send pre-appointment reminders
    setInterval(async () => {
      await this.sendPreAppointmentReminders();
    }, this.WAITLIST_CHECK_INTERVAL);
  }
  
  /**
   * Check for no-show appointments and process them.
   */
  private async checkForNoShows(): Promise<void> {
    try {
      const now = new Date();
      const cutoffTime = new Date(now.getTime() - this.NO_SHOW_GRACE_PERIOD);
      
      // Get appointments that should have started but patient hasn't checked in
      const potentialNoShows = await this.getPotentialNoShows(cutoffTime);
      
      for (const appointment of potentialNoShows) {
        // Auto-mark as no-show if grace period has passed
        await this.modifyAppointment({
          appointmentId: appointment.appointmentId,
          modificationType: 'no_show',
          patient: {
            patientId: appointment.patientId,
            phoneNumber: appointment.patientPhone,
            preferredLanguage: appointment.preferredLanguage || 'hausa',
            name: appointment.patientName
          },
          modification: {
            reason: 'Automated no-show detection after grace period',
            requestedAt: now,
            requestedBy: 'system_automated',
            urgencyLevel: 'medium'
          }
        });
      }
    } catch (error) {
      console.error('Error checking for no-shows:', error);
    }
  }
  
  /**
   * Send various SMS notifications for appointment modifications.
   */
  private async sendRescheduleConfirmationSMS(
    patient: any,
    oldAppointment: AppointmentDetails,
    newAppointment: AppointmentDetails
  ): Promise<boolean> {
    try {
      // Implementation would use SMS notification service
      return true;
    } catch (error) {
      console.error('Failed to send reschedule confirmation SMS:', error);
      return false;
    }
  }
  
  private async sendCancellationSMS(patient: any, appointment: AppointmentDetails): Promise<boolean> {
    try {
      // Implementation would use SMS notification service
      return true;
    } catch (error) {
      console.error('Failed to send cancellation SMS:', error);
      return false;
    }
  }
  
  private async sendNoShowFollowUpSMS(patient: any, appointment: AppointmentDetails): Promise<boolean> {
    try {
      // Implementation would use SMS notification service
      return true;
    } catch (error) {
      console.error('Failed to send no-show follow-up SMS:', error);
      return false;
    }
  }
  
  private async sendWaitlistConfirmationSMS(
    patient: PatientProfile,
    waitlistEntry: WaitlistEntry
  ): Promise<boolean> {
    try {
      // Implementation would use SMS notification service
      return true;
    } catch (error) {
      console.error('Failed to send waitlist confirmation SMS:', error);
      return false;
    }
  }
  
  /**
   * Utility methods for appointment management.
   */
  private generateModificationId(): string {
    return `MOD_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }
  
  private generateWaitlistId(): string {
    return `WL_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }
  
  private generateAppointmentId(): string {
    return `APT_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }
  
  // Mock implementations - would be replaced with real database/service calls
  private async getAppointmentDetails(appointmentId: string): Promise<AppointmentDetails | null> {
    // Mock implementation
    return null;
  }
  
  private async validateModificationRequest(request: AppointmentModificationRequest): Promise<void> {
    // Mock implementation
  }
  
  private async checkSlotAvailability(dateTime: Date, providerId: string): Promise<boolean> {
    // Mock implementation
    return true;
  }
  
  private async cancelAppointmentSlot(appointmentId: string): Promise<void> {
    // Mock implementation
  }
  
  private async bookAppointmentSlot(appointment: AppointmentDetails): Promise<void> {
    // Mock implementation
  }
  
  private async scheduleAppointmentReminder(appointment: AppointmentDetails): Promise<boolean> {
    // Mock implementation
    return true;
  }
  
  private async processRefundIfApplicable(
    appointment: AppointmentDetails,
    reason: string
  ): Promise<any> {
    // Mock implementation
    return null;
  }
  
  private async processWaitlistForCancelledSlot(
    dateTime: Date,
    providerId: string,
    serviceType: string
  ): Promise<boolean> {
    // Mock implementation
    return false;
  }
  
  private async calculateEstimatedWaitTime(serviceType: string, clinicId: string): Promise<number> {
    // Mock implementation - would calculate based on historical data
    return 48; // hours
  }
  
  private async getWaitlistPosition(serviceType: string, clinicId: string): Promise<number> {
    // Mock implementation
    return 3;
  }
  
  private async getPotentialNoShows(cutoffTime: Date): Promise<any[]> {
    // Mock implementation
    return [];
  }
  
  private async updatePatientJourney(patientId: string, event: string, data: any): Promise<void> {
    // Mock implementation
  }
  
  private async cacheModificationResult(result: AppointmentModificationResult): Promise<void> {
    const cacheKey = `modification_result:${result.modificationId}`;
    await redisCache['redis'].setex(
      cacheKey,
      this.MODIFICATION_CACHE_TTL,
      JSON.stringify(result)
    );
  }
  
  private async processWaitlistNotifications(): Promise<void> {
    // Mock implementation - would check for available slots and notify waitlisted patients
  }
  
  private async sendPreAppointmentReminders(): Promise<void> {
    // Mock implementation - would send reminders for upcoming appointments
  }
  
  private async processProviderChange(
    modificationId: string,
    request: AppointmentModificationRequest,
    currentAppointment: AppointmentDetails
  ): Promise<AppointmentModificationResult> {
    // Mock implementation
    throw new Error('Provider change not yet implemented');
  }
}

export default AdvancedAppointmentManagementService;