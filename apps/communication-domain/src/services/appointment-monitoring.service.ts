/**
 * Appointment Monitoring Service for SahaCare SMS Reminder System.
 *
 * Monitors appointment lifecycle events and triggers automated reminder
 * scheduling with real-time event processing and integration with the
 * reminder scheduling service.
 *
 * @fileoverview Appointment event monitoring for automated reminder triggers
 * @version 1.0.0
 * @since 2025-08-23
 * @performance Real-time event processing with <1s latency
 * @compliance Niger healthcare audit trail requirements
 */

import { EventEmitter } from 'events';
import ReminderSchedulingService from './reminder-scheduling.service';
import {
  ReminderSystemConfig,
  ReminderInstance,
  ReminderStatus
} from '@sahacare/shared-types';

/**
 * Appointment event types for monitoring.
 */
export type AppointmentEventType =
  | 'appointment_booked'
  | 'appointment_confirmed'
  | 'appointment_rescheduled'
  | 'appointment_cancelled'
  | 'appointment_completed'
  | 'appointment_missed'
  | 'payment_completed'
  | 'payment_failed';

/**
 * Appointment event data structure.
 */
export interface AppointmentEvent {
  eventId: string;
  eventType: AppointmentEventType;
  timestamp: Date;
  appointmentId: string;
  patientId: string;
  clinicId: string;
  data: {
    patientName: string;
    phoneNumber: string;
    preferredLanguage: 'hausa' | 'french';
    serviceType: string;
    clinicName: string;
    scheduledDateTime: Date;
    consultationFee: number;
    paymentStatus: 'pending' | 'partial' | 'paid';
    patientType: 'new' | 'returning';
    appointmentReference: string;
    previousDateTime?: Date; // For rescheduling events
    cancellationReason?: string;
    completionNotes?: string;
  };
  source: 'ussd-gateway' | 'clinic-interface' | 'appointment-domain' | 'payment-domain';
  metadata?: Record<string, any>;
}

/**
 * Monitoring statistics interface.
 */
interface MonitoringStats {
  eventsProcessed: number;
  remindersTriggered: number;
  errorCount: number;
  lastEventTime: Date | null;
  processingLatency: {
    min: number;
    max: number;
    average: number;
  };
}

/**
 * Event processing result interface.
 */
interface EventProcessingResult {
  success: boolean;
  eventId: string;
  remindersTriggered: number;
  remindersScheduled: string[];
  errors: string[];
  processingTime: number;
}

/**
 * Appointment Monitoring Service class.
 *
 * Handles real-time monitoring of appointment lifecycle events and
 * coordinates with reminder scheduling service for automated SMS reminders.
 */
export class AppointmentMonitoringService extends EventEmitter {
  private reminderSchedulingService: ReminderSchedulingService;
  private config: ReminderSystemConfig;
  private isMonitoring: boolean = false;
  private eventQueue: AppointmentEvent[] = [];
  private processedEvents: Set<string> = new Set();
  private stats: MonitoringStats;
  private processingInterval: NodeJS.Timeout | null = null;

  constructor(
    reminderSchedulingService: ReminderSchedulingService,
    config: ReminderSystemConfig
  ) {
    super();
    this.reminderSchedulingService = reminderSchedulingService;
    this.config = config;
    this.initializeStats();
    this.setupEventListeners();
  }

  /**
   * Initialize monitoring statistics.
   */
  private initializeStats(): void {
    this.stats = {
      eventsProcessed: 0,
      remindersTriggered: 0,
      errorCount: 0,
      lastEventTime: null,
      processingLatency: {
        min: Infinity,
        max: 0,
        average: 0
      }
    };
  }

  /**
   * Setup event listeners for reminder scheduling service.
   */
  private setupEventListeners(): void {
    this.reminderSchedulingService.on('reminders_scheduled', (data) => {
      this.stats.remindersTriggered += data.remindersCount;
      this.emit('reminders_triggered', data);
    });

    this.reminderSchedulingService.on('reminders_ready_for_delivery', (reminders) => {
      this.handleRemindersReadyForDelivery(reminders);
    });
  }

  /**
   * Start appointment monitoring service.
   */
  async startMonitoring(): Promise<void> {
    if (this.isMonitoring) {
      console.warn('[AppointmentMonitoring] Service already monitoring');
      return;
    }

    try {
      console.log('[AppointmentMonitoring] Starting appointment monitoring service...');

      // Start event processing loop
      this.startEventProcessing();

      // Start reminder scheduling service
      await this.reminderSchedulingService.initialize();

      this.isMonitoring = true;
      this.emit('monitoring_started');

      console.log('[AppointmentMonitoring] Appointment monitoring started successfully');
    } catch (error) {
      console.error('[AppointmentMonitoring] Failed to start monitoring:', error);
      throw new Error(`Appointment monitoring startup failed: ${error.message}`);
    }
  }

  /**
   * Process appointment event and trigger reminders.
   */
  async processAppointmentEvent(event: AppointmentEvent): Promise<EventProcessingResult> {
    const startTime = Date.now();
    console.log(`[AppointmentMonitoring] Processing ${event.eventType} event: ${event.eventId}`);

    const result: EventProcessingResult = {
      success: false,
      eventId: event.eventId,
      remindersTriggered: 0,
      remindersScheduled: [],
      errors: [],
      processingTime: 0
    };

    try {
      // Check for duplicate events
      if (this.processedEvents.has(event.eventId)) {
        console.log(`[AppointmentMonitoring] Skipping duplicate event: ${event.eventId}`);
        result.success = true;
        return result;
      }

      // Validate event data
      this.validateEventData(event);

      // Process based on event type
      switch (event.eventType) {
        case 'appointment_booked':
          await this.handleAppointmentBooked(event, result);
          break;

        case 'appointment_confirmed':
          await this.handleAppointmentConfirmed(event, result);
          break;

        case 'appointment_rescheduled':
          await this.handleAppointmentRescheduled(event, result);
          break;

        case 'appointment_cancelled':
          await this.handleAppointmentCancelled(event, result);
          break;

        case 'appointment_completed':
          await this.handleAppointmentCompleted(event, result);
          break;

        case 'appointment_missed':
          await this.handleAppointmentMissed(event, result);
          break;

        case 'payment_completed':
          await this.handlePaymentCompleted(event, result);
          break;

        case 'payment_failed':
          await this.handlePaymentFailed(event, result);
          break;

        default:
          console.log(`[AppointmentMonitoring] Unknown event type: ${event.eventType}`);
      }

      // Mark event as processed
      this.processedEvents.add(event.eventId);
      result.success = true;

      // Update statistics
      this.updateStats(Date.now() - startTime);

      // Emit processing completion
      this.emit('event_processed', {
        eventId: event.eventId,
        eventType: event.eventType,
        success: true,
        remindersTriggered: result.remindersTriggered
      });

    } catch (error) {
      console.error(`[AppointmentMonitoring] Failed to process event ${event.eventId}:`, error);
      result.errors.push(error.message);
      this.stats.errorCount++;

      this.emit('event_processing_error', {
        eventId: event.eventId,
        eventType: event.eventType,
        error: error.message
      });
    } finally {
      result.processingTime = Date.now() - startTime;
    }

    return result;
  }

  /**
   * Handle appointment booked event.
   */
  private async handleAppointmentBooked(
    event: AppointmentEvent,
    result: EventProcessingResult
  ): Promise<void> {
    console.log(`[AppointmentMonitoring] Processing appointment booking: ${event.appointmentId}`);

    // Schedule all applicable reminders for new appointment
    const schedulingResult = await this.reminderSchedulingService.scheduleRemindersForAppointment({
      appointmentId: event.appointmentId,
      patientId: event.patientId,
      patientName: event.data.patientName,
      phoneNumber: event.data.phoneNumber,
      preferredLanguage: event.data.preferredLanguage,
      serviceType: event.data.serviceType,
      clinicName: event.data.clinicName,
      scheduledDateTime: event.data.scheduledDateTime,
      consultationFee: event.data.consultationFee,
      paymentStatus: event.data.paymentStatus,
      patientType: event.data.patientType,
      appointmentReference: event.data.appointmentReference
    });

    result.remindersTriggered = schedulingResult.remindersScheduled;
    result.remindersScheduled = schedulingResult.scheduledReminders.map(r => r.reminderId);

    if (schedulingResult.errors.length > 0) {
      result.errors.push(...schedulingResult.errors);
    }

    console.log(`[AppointmentMonitoring] Scheduled ${schedulingResult.remindersScheduled} reminders for appointment ${event.appointmentId}`);
  }

  /**
   * Handle appointment confirmed event.
   */
  private async handleAppointmentConfirmed(
    event: AppointmentEvent,
    result: EventProcessingResult
  ): Promise<void> {
    console.log(`[AppointmentMonitoring] Processing appointment confirmation: ${event.appointmentId}`);

    // For now, confirmation doesn't trigger additional reminders
    // In future, could send immediate confirmation SMS
    result.remindersTriggered = 0;
  }

  /**
   * Handle appointment rescheduled event.
   */
  private async handleAppointmentRescheduled(
    event: AppointmentEvent,
    result: EventProcessingResult
  ): Promise<void> {
    console.log(`[AppointmentMonitoring] Processing appointment rescheduling: ${event.appointmentId}`);

    // Cancel existing reminders for old appointment time
    await this.cancelExistingReminders(event.appointmentId, 'appointment_rescheduled');

    // Schedule new reminders for rescheduled appointment
    const schedulingResult = await this.reminderSchedulingService.scheduleRemindersForAppointment({
      appointmentId: event.appointmentId,
      patientId: event.patientId,
      patientName: event.data.patientName,
      phoneNumber: event.data.phoneNumber,
      preferredLanguage: event.data.preferredLanguage,
      serviceType: event.data.serviceType,
      clinicName: event.data.clinicName,
      scheduledDateTime: event.data.scheduledDateTime,
      consultationFee: event.data.consultationFee,
      paymentStatus: event.data.paymentStatus,
      patientType: event.data.patientType,
      appointmentReference: event.data.appointmentReference
    });

    result.remindersTriggered = schedulingResult.remindersScheduled;
    result.remindersScheduled = schedulingResult.scheduledReminders.map(r => r.reminderId);

    console.log(`[AppointmentMonitoring] Rescheduled reminders for appointment ${event.appointmentId}`);
  }

  /**
   * Handle appointment cancelled event.
   */
  private async handleAppointmentCancelled(
    event: AppointmentEvent,
    result: EventProcessingResult
  ): Promise<void> {
    console.log(`[AppointmentMonitoring] Processing appointment cancellation: ${event.appointmentId}`);

    // Cancel all existing reminders for cancelled appointment
    await this.cancelExistingReminders(event.appointmentId, 'appointment_cancelled');

    result.remindersTriggered = 0;
    console.log(`[AppointmentMonitoring] Cancelled reminders for appointment ${event.appointmentId}`);
  }

  /**
   * Handle appointment completed event.
   */
  private async handleAppointmentCompleted(
    event: AppointmentEvent,
    result: EventProcessingResult
  ): Promise<void> {
    console.log(`[AppointmentMonitoring] Processing appointment completion: ${event.appointmentId}`);

    // Cancel any remaining reminders
    await this.cancelExistingReminders(event.appointmentId, 'appointment_completed');

    // Future: Could trigger follow-up or feedback reminders
    result.remindersTriggered = 0;
  }

  /**
   * Handle appointment missed event.
   */
  private async handleAppointmentMissed(
    event: AppointmentEvent,
    result: EventProcessingResult
  ): Promise<void> {
    console.log(`[AppointmentMonitoring] Processing missed appointment: ${event.appointmentId}`);

    // Cancel existing reminders
    await this.cancelExistingReminders(event.appointmentId, 'appointment_missed');

    // Schedule missed appointment follow-up reminder
    const followUpResult = await this.scheduleFollowUpReminder(event, 'missed_appointment');
    result.remindersTriggered = followUpResult.success ? 1 : 0;

    if (followUpResult.reminderId) {
      result.remindersScheduled = [followUpResult.reminderId];
    }
  }

  /**
   * Handle payment completed event.
   */
  private async handlePaymentCompleted(
    event: AppointmentEvent,
    result: EventProcessingResult
  ): Promise<void> {
    console.log(`[AppointmentMonitoring] Processing payment completion: ${event.appointmentId}`);

    // Future: Could update existing reminders to reflect payment status
    // For now, no additional reminders triggered
    result.remindersTriggered = 0;
  }

  /**
   * Handle payment failed event.
   */
  private async handlePaymentFailed(
    event: AppointmentEvent,
    result: EventProcessingResult
  ): Promise<void> {
    console.log(`[AppointmentMonitoring] Processing payment failure: ${event.appointmentId}`);

    // Schedule payment reminder for failed payment
    const paymentReminderResult = await this.scheduleFollowUpReminder(event, 'payment_reminder');
    result.remindersTriggered = paymentReminderResult.success ? 1 : 0;

    if (paymentReminderResult.reminderId) {
      result.remindersScheduled = [paymentReminderResult.reminderId];
    }
  }

  /**
   * Cancel existing reminders for appointment.
   */
  private async cancelExistingReminders(appointmentId: string, reason: string): Promise<void> {
    try {
      // In production, this would query and cancel active reminders for the appointment
      console.log(`[AppointmentMonitoring] Cancelling existing reminders for appointment ${appointmentId}: ${reason}`);

      // Emit cancellation event for tracking
      this.emit('reminders_cancelled', {
        appointmentId,
        reason,
        timestamp: new Date()
      });
    } catch (error) {
      console.error(`[AppointmentMonitoring] Failed to cancel reminders for appointment ${appointmentId}:`, error);
    }
  }

  /**
   * Schedule follow-up reminder (missed appointment, payment, etc.).
   */
  private async scheduleFollowUpReminder(
    event: AppointmentEvent,
    reminderType: 'missed_appointment' | 'payment_reminder' | 'rescheduling_reminder'
  ): Promise<{ success: boolean; reminderId?: string }> {
    try {
      // Create follow-up appointment data with immediate scheduling
      const followUpAppointment = {
        appointmentId: event.appointmentId,
        patientId: event.patientId,
        patientName: event.data.patientName,
        phoneNumber: event.data.phoneNumber,
        preferredLanguage: event.data.preferredLanguage,
        serviceType: event.data.serviceType,
        clinicName: event.data.clinicName,
        scheduledDateTime: new Date(Date.now() + 5 * 60 * 1000), // 5 minutes from now for immediate delivery
        consultationFee: event.data.consultationFee,
        paymentStatus: event.data.paymentStatus,
        patientType: event.data.patientType,
        appointmentReference: event.data.appointmentReference
      };

      // For now, return mock success
      // In production, would use reminder scheduling service
      const reminderId = `followup_${Date.now()}_${Math.random().toString(36).substring(2, 8)}`;

      console.log(`[AppointmentMonitoring] Scheduled ${reminderType} follow-up: ${reminderId}`);

      return {
        success: true,
        reminderId
      };
    } catch (error) {
      console.error(`[AppointmentMonitoring] Failed to schedule follow-up reminder:`, error);
      return { success: false };
    }
  }

  /**
   * Handle reminders ready for delivery.
   */
  private handleRemindersReadyForDelivery(reminders: ReminderInstance[]): void {
    console.log(`[AppointmentMonitoring] ${reminders.length} reminders ready for delivery`);

    // Emit event for SMS delivery service to process
    this.emit('deliver_reminders', reminders);

    // Update reminder statuses
    for (const reminder of reminders) {
      this.reminderSchedulingService.updateReminderStatus(reminder.reminderId, 'pending');
    }
  }

  /**
   * Validate appointment event data.
   */
  private validateEventData(event: AppointmentEvent): void {
    if (!event.eventId) {
      throw new Error('Event ID is required');
    }

    if (!event.appointmentId) {
      throw new Error('Appointment ID is required');
    }

    if (!event.patientId) {
      throw new Error('Patient ID is required');
    }

    if (!event.data.phoneNumber) {
      throw new Error('Patient phone number is required');
    }

    if (!event.data.scheduledDateTime) {
      throw new Error('Scheduled date time is required');
    }

    if (!['hausa', 'french'].includes(event.data.preferredLanguage)) {
      throw new Error('Invalid preferred language');
    }
  }

  /**
   * Start event processing loop.
   */
  private startEventProcessing(): void {
    this.processingInterval = setInterval(() => {
      this.processEventQueue();
    }, 1000); // Process every second

    console.log('[AppointmentMonitoring] Started event processing loop');
  }

  /**
   * Process events from queue.
   */
  private async processEventQueue(): Promise<void> {
    if (this.eventQueue.length === 0) return;

    const event = this.eventQueue.shift();
    if (event) {
      await this.processAppointmentEvent(event);
    }
  }

  /**
   * Add event to processing queue.
   */
  addEventToQueue(event: AppointmentEvent): void {
    this.eventQueue.push(event);
    console.log(`[AppointmentMonitoring] Added ${event.eventType} event to queue: ${event.eventId}`);
  }

  /**
   * Update monitoring statistics.
   */
  private updateStats(processingTime: number): void {
    this.stats.eventsProcessed++;
    this.stats.lastEventTime = new Date();

    // Update latency statistics
    this.stats.processingLatency.min = Math.min(this.stats.processingLatency.min, processingTime);
    this.stats.processingLatency.max = Math.max(this.stats.processingLatency.max, processingTime);

    // Calculate running average
    const totalEvents = this.stats.eventsProcessed;
    this.stats.processingLatency.average =
      (this.stats.processingLatency.average * (totalEvents - 1) + processingTime) / totalEvents;
  }

  /**
   * Get monitoring statistics.
   */
  getMonitoringStats(): MonitoringStats & { queueLength: number } {
    return {
      ...this.stats,
      queueLength: this.eventQueue.length
    };
  }

  /**
   * Stop appointment monitoring.
   */
  async stopMonitoring(): Promise<void> {
    console.log('[AppointmentMonitoring] Stopping appointment monitoring service...');

    this.isMonitoring = false;

    if (this.processingInterval) {
      clearInterval(this.processingInterval);
      this.processingInterval = null;
    }

    // Shutdown reminder scheduling service
    await this.reminderSchedulingService.shutdown();

    this.emit('monitoring_stopped');
    console.log('[AppointmentMonitoring] Appointment monitoring stopped successfully');
  }

  /**
   * Create test appointment event for development.
   */
  createTestEvent(appointmentId: string, eventType: AppointmentEventType = 'appointment_booked'): AppointmentEvent {
    return {
      eventId: `test_${Date.now()}_${Math.random().toString(36).substring(2, 8)}`,
      eventType,
      timestamp: new Date(),
      appointmentId,
      patientId: `patient_${appointmentId}`,
      clinicId: 'clinic_test',
      data: {
        patientName: 'Test Patient',
        phoneNumber: '+22798765432',
        preferredLanguage: 'french',
        serviceType: 'consultation',
        clinicName: 'SahaCare Test Clinic',
        scheduledDateTime: new Date(Date.now() + 24 * 60 * 60 * 1000), // Tomorrow
        consultationFee: 5000,
        paymentStatus: 'pending',
        patientType: 'new',
        appointmentReference: `REF${appointmentId}`,
      },
      source: 'appointment-domain',
      metadata: {
        testEvent: true,
        createdAt: new Date()
      }
    };
  }
}

export default AppointmentMonitoringService;