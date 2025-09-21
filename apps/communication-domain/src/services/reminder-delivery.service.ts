/**
 * Reminder Delivery Service for SahaCare SMS Reminder System.
 *
 * Coordinates SMS reminder delivery with cultural calendar integration,
 * prayer time respect, rate limiting, and Niger-specific network optimization.
 *
 * @fileoverview SMS delivery coordination with Islamic calendar integration
 * @version 1.0.0
 * @since 2025-08-23
 * @performance Optimized for Niger 2G networks with smart retry logic
 * @compliance Niger healthcare communication standards
 */

import { EventEmitter } from 'events';
import {
  ReminderInstance,
  ReminderStatus,
  ReminderDeliveryConfig,
  CulturalTimingPreferences
} from '@sahacare/shared-types';

/**
 * SMS delivery result interface.
 */
interface SmsDeliveryResult {
  success: boolean;
  messageId?: string;
  deliveryTime: Date;
  providerResponse?: any;
  errorMessage?: string;
  retryAfter?: Date;
}

/**
 * Cultural calendar API response interface.
 */
interface CulturalCalendarResponse {
  prayerTimes: {
    fajr: string;
    dhuhr: string;
    asr: string;
    maghrib: string;
    isha: string;
  };
  islamicDate: {
    day: number;
    month: number;
    year: number;
    monthName: string;
  };
  isHoliday: boolean;
  holidayName?: string;
  isRamadan: boolean;
  ramadanDay?: number;
}

/**
 * Delivery queue item interface.
 */
interface DeliveryQueueItem {
  reminder: ReminderInstance;
  scheduledDelivery: Date;
  priority: number;
  attempts: number;
  maxAttempts: number;
  nextRetry?: Date;
}

/**
 * Delivery statistics interface.
 */
interface DeliveryStats {
  totalDelivered: number;
  totalFailed: number;
  averageDeliveryTime: number;
  dailyDeliveryCount: number;
  rateLimitHits: number;
  culturalAvoidanceCount: number;
  lastDeliveryTime: Date | null;
}

/**
 * SMS provider interface for delivery abstraction.
 */
interface SmsProvider {
  name: string;
  isAvailable(): Promise<boolean>;
  sendSms(phoneNumber: string, message: string, options?: any): Promise<SmsDeliveryResult>;
  getDeliveryStatus(messageId: string): Promise<'delivered' | 'failed' | 'pending'>;
}

/**
 * Reminder Delivery Service class.
 *
 * Handles SMS reminder delivery with comprehensive cultural calendar integration,
 * rate limiting, retry logic, and Niger-specific network optimizations.
 */
export class ReminderDeliveryService extends EventEmitter {
  private config: ReminderDeliveryConfig;
  private deliveryQueue: Map<string, DeliveryQueueItem> = new Map();
  private activeDeliveries: Set<string> = new Set();
  private stats: DeliveryStats;
  private isDelivering: boolean = false;
  private deliveryInterval: NodeJS.Timeout | null = null;
  private smsProvider: SmsProvider;
  private culturalCalendarCache: Map<string, CulturalCalendarResponse> = new Map();

  constructor(config: ReminderDeliveryConfig, smsProvider: SmsProvider) {
    super();
    this.config = config;
    this.smsProvider = smsProvider;
    this.initializeStats();
  }

  /**
   * Initialize delivery statistics.
   */
  private initializeStats(): void {
    this.stats = {
      totalDelivered: 0,
      totalFailed: 0,
      averageDeliveryTime: 0,
      dailyDeliveryCount: 0,
      rateLimitHits: 0,
      culturalAvoidanceCount: 0,
      lastDeliveryTime: null
    };
  }

  /**
   * Start reminder delivery service.
   */
  async startDelivery(): Promise<void> {
    if (this.isDelivering) {
      console.warn('[ReminderDelivery] Service already delivering');
      return;
    }

    try {
      console.log('[ReminderDelivery] Starting reminder delivery service...');

      // Verify SMS provider availability
      const providerAvailable = await this.smsProvider.isAvailable();
      if (!providerAvailable) {
        throw new Error('SMS provider is not available');
      }

      // Start delivery processing loop
      this.startDeliveryProcessing();

      this.isDelivering = true;
      this.emit('delivery_started');

      console.log('[ReminderDelivery] Reminder delivery service started successfully');
    } catch (error) {
      console.error('[ReminderDelivery] Failed to start delivery service:', error);
      throw new Error(`Reminder delivery startup failed: ${error.message}`);
    }
  }

  /**
   * Queue reminders for delivery.
   */
  async queueRemindersForDelivery(reminders: ReminderInstance[]): Promise<void> {
    console.log(`[ReminderDelivery] Queueing ${reminders.length} reminders for delivery`);

    for (const reminder of reminders) {
      await this.queueSingleReminder(reminder);
    }

    console.log(`[ReminderDelivery] Queued ${reminders.length} reminders. Queue size: ${this.deliveryQueue.size}`);
    this.emit('reminders_queued', { count: reminders.length, queueSize: this.deliveryQueue.size });
  }

  /**
   * Queue single reminder for delivery.
   */
  private async queueSingleReminder(reminder: ReminderInstance): Promise<void> {
    try {
      // Calculate optimal delivery time with cultural considerations
      const optimalDeliveryTime = await this.calculateOptimalDeliveryTime(
        reminder.optimizedDeliveryAt || reminder.scheduledAt,
        reminder.culturalPreferences
      );

      // Create queue item
      const queueItem: DeliveryQueueItem = {
        reminder,
        scheduledDelivery: optimalDeliveryTime,
        priority: this.getPriorityScore(reminder),
        attempts: 0,
        maxAttempts: reminder.deliveryAttempts.maxAttempts
      };

      this.deliveryQueue.set(reminder.reminderId, queueItem);

      console.log(`[ReminderDelivery] Queued reminder ${reminder.reminderId} for delivery at ${optimalDeliveryTime.toISOString()}`);
    } catch (error) {
      console.error(`[ReminderDelivery] Failed to queue reminder ${reminder.reminderId}:`, error);
      this.emit('reminder_queue_error', {
        reminderId: reminder.reminderId,
        error: error.message
      });
    }
  }

  /**
   * Calculate optimal delivery time with cultural considerations.
   */
  private async calculateOptimalDeliveryTime(
    requestedTime: Date,
    culturalPreferences: CulturalTimingPreferences
  ): Promise<Date> {
    let optimalTime = new Date(requestedTime);

    try {
      // Get cultural calendar data for the delivery date
      const culturalData = await this.getCulturalCalendarData(optimalTime, culturalPreferences.timeZone);

      // Apply cultural timing rules
      optimalTime = await this.applyCulturalTimingRules(optimalTime, culturalData, culturalPreferences);

      // Ensure within delivery window
      optimalTime = this.applyDeliveryWindow(optimalTime, culturalPreferences.deliveryWindow);

      // Apply rate limiting considerations
      optimalTime = await this.applyRateLimitingDelay(optimalTime);

      console.log(`[ReminderDelivery] Optimized delivery time: ${requestedTime.toISOString()} -> ${optimalTime.toISOString()}`);

    } catch (error) {
      console.error('[ReminderDelivery] Failed to optimize delivery time, using requested time:', error);
    }

    return optimalTime;
  }

  /**
   * Get cultural calendar data for delivery optimization.
   */
  private async getCulturalCalendarData(
    date: Date,
    timeZone: string
  ): Promise<CulturalCalendarResponse> {
    const cacheKey = `${date.toDateString()}_${timeZone}`;

    // Check cache first
    if (this.culturalCalendarCache.has(cacheKey)) {
      return this.culturalCalendarCache.get(cacheKey)!;
    }

    try {
      // In production, this would call Islamic calendar and prayer times APIs
      // For now, return mock data based on time and date patterns
      const mockResponse: CulturalCalendarResponse = {
        prayerTimes: {
          fajr: '05:30',
          dhuhr: '12:15',
          asr: '15:45',
          maghrib: '18:30',
          isha: '19:45'
        },
        islamicDate: {
          day: 15,
          month: 8,
          year: 1446,
          monthName: 'Sha\'ban'
        },
        isHoliday: false,
        isRamadan: false
      };

      // Simple Ramadan detection (approximate)
      const month = date.getMonth() + 1;
      if (month === 3 || month === 4) {
        mockResponse.isRamadan = true;
        mockResponse.ramadanDay = Math.floor(Math.random() * 30) + 1;
      }

      // Cache for 1 day
      this.culturalCalendarCache.set(cacheKey, mockResponse);

      // Clear old cache entries
      if (this.culturalCalendarCache.size > 30) {
        const oldestKey = this.culturalCalendarCache.keys().next().value;
        this.culturalCalendarCache.delete(oldestKey);
      }

      return mockResponse;

    } catch (error) {
      console.error('[ReminderDelivery] Failed to fetch cultural calendar data:', error);

      // Return default safe times
      return {
        prayerTimes: {
          fajr: '05:30',
          dhuhr: '12:15',
          asr: '15:45',
          maghrib: '18:30',
          isha: '19:45'
        },
        islamicDate: {
          day: 1,
          month: 1,
          year: 1446,
          monthName: 'Unknown'
        },
        isHoliday: false,
        isRamadan: false
      };
    }
  }

  /**
   * Apply cultural timing rules to delivery time.
   */
  private async applyCulturalTimingRules(
    deliveryTime: Date,
    culturalData: CulturalCalendarResponse,
    preferences: CulturalTimingPreferences
  ): Promise<Date> {
    let adjustedTime = new Date(deliveryTime);

    // Respect prayer times
    if (preferences.respectPrayerTimes) {
      adjustedTime = this.avoidPrayerTimes(adjustedTime, culturalData.prayerTimes);
    }

    // Respect Ramadan fasting hours
    if (preferences.respectRamadanHours && culturalData.isRamadan) {
      adjustedTime = this.respectRamadanFasting(adjustedTime, culturalData.prayerTimes);
    }

    // Avoid Islamic holidays
    if (preferences.avoidIslamicHolidays && culturalData.isHoliday) {
      adjustedTime = this.avoidHoliday(adjustedTime);
      this.stats.culturalAvoidanceCount++;
    }

    return adjustedTime;
  }

  /**
   * Avoid prayer times for SMS delivery.
   */
  private avoidPrayerTimes(deliveryTime: Date, prayerTimes: CulturalCalendarResponse['prayerTimes']): Date {
    const hour = deliveryTime.getHours();
    const minute = deliveryTime.getMinutes();
    const currentMinutes = hour * 60 + minute;

    // Define prayer time windows (15 minutes before and after each prayer)
    const prayerWindows = [
      this.timeToMinutes(prayerTimes.fajr),
      this.timeToMinutes(prayerTimes.dhuhr),
      this.timeToMinutes(prayerTimes.asr),
      this.timeToMinutes(prayerTimes.maghrib),
      this.timeToMinutes(prayerTimes.isha)
    ];

    for (const prayerMinutes of prayerWindows) {
      const windowStart = prayerMinutes - 15;
      const windowEnd = prayerMinutes + 15;

      if (currentMinutes >= windowStart && currentMinutes <= windowEnd) {
        // Move to 30 minutes after prayer time
        const adjustedTime = new Date(deliveryTime);
        const newMinutes = prayerMinutes + 30;
        adjustedTime.setHours(Math.floor(newMinutes / 60), newMinutes % 60, 0, 0);

        console.log(`[ReminderDelivery] Avoiding prayer time: ${deliveryTime.toTimeString()} -> ${adjustedTime.toTimeString()}`);
        return adjustedTime;
      }
    }

    return deliveryTime;
  }

  /**
   * Respect Ramadan fasting hours.
   */
  private respectRamadanFasting(
    deliveryTime: Date,
    prayerTimes: CulturalCalendarResponse['prayerTimes']
  ): Date {
    const hour = deliveryTime.getHours();
    const fajrHour = parseInt(prayerTimes.fajr.split(':')[0]);
    const maghribHour = parseInt(prayerTimes.maghrib.split(':')[0]);

    // During fasting hours (Fajr to Maghrib), move to after Maghrib
    if (hour >= fajrHour && hour < maghribHour) {
      const adjustedTime = new Date(deliveryTime);
      const maghribMinutes = this.timeToMinutes(prayerTimes.maghrib);

      // Deliver 30 minutes after Maghrib (iftar time)
      const deliveryMinutes = maghribMinutes + 30;
      adjustedTime.setHours(Math.floor(deliveryMinutes / 60), deliveryMinutes % 60, 0, 0);

      console.log(`[ReminderDelivery] Respecting Ramadan fasting: ${deliveryTime.toTimeString()} -> ${adjustedTime.toTimeString()}`);
      return adjustedTime;
    }

    return deliveryTime;
  }

  /**
   * Avoid delivery on Islamic holidays.
   */
  private avoidHoliday(deliveryTime: Date): Date {
    const adjustedTime = new Date(deliveryTime);
    adjustedTime.setDate(adjustedTime.getDate() + 1);
    adjustedTime.setHours(9, 0, 0, 0); // 9 AM next day

    console.log(`[ReminderDelivery] Avoiding holiday: ${deliveryTime.toDateString()} -> ${adjustedTime.toDateString()}`);
    return adjustedTime;
  }

  /**
   * Apply delivery window constraints.
   */
  private applyDeliveryWindow(
    deliveryTime: Date,
    deliveryWindow: { startTime: string; endTime: string }
  ): Date {
    const hour = deliveryTime.getHours();
    const minute = deliveryTime.getMinutes();
    const currentMinutes = hour * 60 + minute;

    const windowStart = this.timeToMinutes(deliveryWindow.startTime);
    const windowEnd = this.timeToMinutes(deliveryWindow.endTime);

    if (currentMinutes < windowStart) {
      // Move to window start
      const adjustedTime = new Date(deliveryTime);
      adjustedTime.setHours(Math.floor(windowStart / 60), windowStart % 60, 0, 0);
      return adjustedTime;
    }

    if (currentMinutes > windowEnd) {
      // Move to next day window start
      const adjustedTime = new Date(deliveryTime);
      adjustedTime.setDate(adjustedTime.getDate() + 1);
      adjustedTime.setHours(Math.floor(windowStart / 60), windowStart % 60, 0, 0);
      return adjustedTime;
    }

    return deliveryTime;
  }

  /**
   * Apply rate limiting delay.
   */
  private async applyRateLimitingDelay(deliveryTime: Date): Promise<Date> {
    // Check current delivery rate
    const now = new Date();
    const hourlyLimit = this.config.rateLimiting.maxSmsPerHour;
    const minutelyLimit = this.config.rateLimiting.maxSmsPerMinute;

    // For simplicity, add small delay if approaching limits
    if (this.stats.dailyDeliveryCount > hourlyLimit * 0.8) {
      const adjustedTime = new Date(deliveryTime);
      adjustedTime.setMinutes(adjustedTime.getMinutes() + 5);
      return adjustedTime;
    }

    return deliveryTime;
  }

  /**
   * Start delivery processing loop.
   */
  private startDeliveryProcessing(): void {
    this.deliveryInterval = setInterval(() => {
      this.processDeliveryQueue();
    }, 30000); // Process every 30 seconds

    console.log('[ReminderDelivery] Started delivery processing with 30-second intervals');
  }

  /**
   * Process delivery queue.
   */
  private async processDeliveryQueue(): Promise<void> {
    if (this.deliveryQueue.size === 0) return;

    const now = new Date();
    const readyItems: DeliveryQueueItem[] = [];

    // Find items ready for delivery
    for (const item of this.deliveryQueue.values()) {
      if (item.scheduledDelivery <= now && !this.activeDeliveries.has(item.reminder.reminderId)) {
        readyItems.push(item);
      }
    }

    if (readyItems.length === 0) return;

    // Sort by priority (higher priority first)
    readyItems.sort((a, b) => b.priority - a.priority);

    // Process items up to batch size
    const batchSize = Math.min(readyItems.length, this.config.batchSize);
    const batch = readyItems.slice(0, batchSize);

    console.log(`[ReminderDelivery] Processing batch of ${batch.length} reminders`);

    // Process batch with rate limiting
    const deliveryPromises = batch.map(item => this.deliverReminder(item));
    await Promise.allSettled(deliveryPromises);
  }

  /**
   * Deliver individual reminder.
   */
  private async deliverReminder(queueItem: DeliveryQueueItem): Promise<void> {
    const { reminder } = queueItem;
    const startTime = Date.now();

    try {
      // Mark as active delivery
      this.activeDeliveries.add(reminder.reminderId);

      console.log(`[ReminderDelivery] Delivering reminder ${reminder.reminderId} to ${reminder.phoneNumber}`);

      // Check rate limits
      if (await this.isRateLimited()) {
        await this.rescheduleReminder(queueItem, 'Rate limit reached');
        return;
      }

      // Attempt SMS delivery
      const deliveryResult = await this.smsProvider.sendSms(
        reminder.phoneNumber,
        reminder.messageContent.text,
        {
          priority: reminder.priority,
          language: reminder.culturalPreferences.preferredLanguage,
          reminderId: reminder.reminderId
        }
      );

      if (deliveryResult.success) {
        // Successful delivery
        await this.handleSuccessfulDelivery(reminder, deliveryResult, Date.now() - startTime);
        this.deliveryQueue.delete(reminder.reminderId);
      } else {
        // Failed delivery
        await this.handleFailedDelivery(queueItem, deliveryResult);
      }

    } catch (error) {
      console.error(`[ReminderDelivery] Failed to deliver reminder ${reminder.reminderId}:`, error);
      await this.handleDeliveryError(queueItem, error);
    } finally {
      // Remove from active deliveries
      this.activeDeliveries.delete(reminder.reminderId);
    }
  }

  /**
   * Handle successful reminder delivery.
   */
  private async handleSuccessfulDelivery(
    reminder: ReminderInstance,
    deliveryResult: SmsDeliveryResult,
    deliveryTime: number
  ): Promise<void> {
    // Update statistics
    this.stats.totalDelivered++;
    this.stats.lastDeliveryTime = new Date();
    this.stats.dailyDeliveryCount++;

    // Update average delivery time
    const totalDeliveries = this.stats.totalDelivered;
    this.stats.averageDeliveryTime =
      (this.stats.averageDeliveryTime * (totalDeliveries - 1) + deliveryTime) / totalDeliveries;

    // Emit success event
    this.emit('reminder_delivered', {
      reminderId: reminder.reminderId,
      phoneNumber: reminder.phoneNumber,
      messageId: deliveryResult.messageId,
      deliveryTime,
      appointmentId: reminder.appointmentId
    });

    console.log(`[ReminderDelivery] Successfully delivered reminder ${reminder.reminderId} in ${deliveryTime}ms`);
  }

  /**
   * Handle failed reminder delivery.
   */
  private async handleFailedDelivery(
    queueItem: DeliveryQueueItem,
    deliveryResult: SmsDeliveryResult
  ): Promise<void> {
    queueItem.attempts++;

    if (queueItem.attempts >= queueItem.maxAttempts) {
      // Max attempts reached, mark as failed
      this.stats.totalFailed++;
      this.deliveryQueue.delete(queueItem.reminder.reminderId);

      this.emit('reminder_delivery_failed', {
        reminderId: queueItem.reminder.reminderId,
        phoneNumber: queueItem.reminder.phoneNumber,
        error: deliveryResult.errorMessage || 'Max delivery attempts reached',
        attempts: queueItem.attempts
      });

      console.error(`[ReminderDelivery] Failed to deliver reminder ${queueItem.reminder.reminderId} after ${queueItem.attempts} attempts`);
    } else {
      // Schedule retry
      await this.rescheduleReminder(queueItem, deliveryResult.errorMessage || 'Delivery failed');
    }
  }

  /**
   * Handle delivery error.
   */
  private async handleDeliveryError(queueItem: DeliveryQueueItem, error: any): Promise<void> {
    queueItem.attempts++;

    if (queueItem.attempts >= queueItem.maxAttempts) {
      this.stats.totalFailed++;
      this.deliveryQueue.delete(queueItem.reminder.reminderId);

      this.emit('reminder_delivery_failed', {
        reminderId: queueItem.reminder.reminderId,
        phoneNumber: queueItem.reminder.phoneNumber,
        error: error.message,
        attempts: queueItem.attempts
      });
    } else {
      await this.rescheduleReminder(queueItem, error.message);
    }
  }

  /**
   * Reschedule reminder for retry.
   */
  private async rescheduleReminder(queueItem: DeliveryQueueItem, reason: string): Promise<void> {
    const retryDelay = this.calculateRetryDelay(queueItem.attempts);
    queueItem.nextRetry = new Date(Date.now() + retryDelay);
    queueItem.scheduledDelivery = queueItem.nextRetry;

    console.log(`[ReminderDelivery] Rescheduling reminder ${queueItem.reminder.reminderId} for retry in ${retryDelay / 1000}s: ${reason}`);

    this.emit('reminder_rescheduled', {
      reminderId: queueItem.reminder.reminderId,
      nextRetry: queueItem.nextRetry,
      attempt: queueItem.attempts,
      reason
    });
  }

  /**
   * Calculate retry delay with exponential backoff.
   */
  private calculateRetryDelay(attemptNumber: number): number {
    const baseDelay = this.config.retryConfig.initialDelay * 60 * 1000; // Convert to milliseconds
    const multiplier = this.config.retryConfig.backoffMultiplier;
    const maxDelay = this.config.retryConfig.maxDelay * 60 * 1000;

    const delay = baseDelay * Math.pow(multiplier, attemptNumber - 1);
    return Math.min(delay, maxDelay);
  }

  /**
   * Check if rate limited.
   */
  private async isRateLimited(): Promise<boolean> {
    // Simple rate limiting check
    // In production, would use Redis or similar for distributed rate limiting
    const now = new Date();
    const hourlyCount = this.stats.dailyDeliveryCount; // Simplified
    const minutelyLimit = this.config.rateLimiting.maxSmsPerMinute;

    if (hourlyCount >= this.config.rateLimiting.maxSmsPerHour) {
      this.stats.rateLimitHits++;
      return true;
    }

    return false;
  }

  /**
   * Get priority score for reminder.
   */
  private getPriorityScore(reminder: ReminderInstance): number {
    const priorityScores = { urgent: 100, high: 75, normal: 50, low: 25 };
    return priorityScores[reminder.priority] || 50;
  }

  /**
   * Convert time string to minutes.
   */
  private timeToMinutes(timeString: string): number {
    const [hours, minutes] = timeString.split(':').map(Number);
    return hours * 60 + minutes;
  }

  /**
   * Get delivery statistics.
   */
  getDeliveryStats(): DeliveryStats & { queueSize: number; activeDeliveries: number } {
    return {
      ...this.stats,
      queueSize: this.deliveryQueue.size,
      activeDeliveries: this.activeDeliveries.size
    };
  }

  /**
   * Stop reminder delivery service.
   */
  async stopDelivery(): Promise<void> {
    console.log('[ReminderDelivery] Stopping reminder delivery service...');

    this.isDelivering = false;

    if (this.deliveryInterval) {
      clearInterval(this.deliveryInterval);
      this.deliveryInterval = null;
    }

    // Wait for active deliveries to complete
    const maxWait = 30000; // 30 seconds
    const start = Date.now();

    while (this.activeDeliveries.size > 0 && Date.now() - start < maxWait) {
      await new Promise(resolve => setTimeout(resolve, 1000));
    }

    this.emit('delivery_stopped');
    console.log('[ReminderDelivery] Reminder delivery service stopped successfully');
  }
}

export default ReminderDeliveryService;