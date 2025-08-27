/**
 * Session management for SahaCare Niger Healthcare Platform.
 * 
 * Handles USSD session persistence, SMS workflow state management, and
 * user interaction tracking with Niger-specific optimizations for 2G networks
 * and bilingual appointment booking workflows.
 * 
 * @fileoverview Session management with Niger USSD and SMS optimization
 * @version 1.0.0
 * @since 2025-08-23
 * @compliance Niger healthcare session audit and 7-year retention
 * @ussd Manages *99# appointment booking session flows
 * @performance Optimized for Niger 2G network conditions
 */

import { RedisCacheManager, USSDSession, CacheOperationResult } from './redis-manager';
import { v4 as uuidv4 } from 'uuid';

/**
 * SMS workflow session for multi-step appointment booking.
 */
export interface SMSWorkflowSession {
  /** Session identifier */
  sessionId: string;
  
  /** User's phone number */
  phoneNumber: string;
  
  /** Current step in SMS workflow */
  currentStep: string;
  
  /** User's preferred language */
  language: 'hausa' | 'french';
  
  /** SMS workflow type */
  workflowType: 'appointment_booking' | 'appointment_confirmation' | 'payment_confirmation';
  
  /** Collected data during workflow */
  workflowData: Record<string, any>;
  
  /** Session metadata */
  metadata: {
    /** Session creation time */
    createdAt: Date;
    
    /** Last SMS interaction */
    lastSmsAt: Date;
    
    /** SMS count in session */
    smsCount: number;
    
    /** Expected next SMS format */
    expectedFormat?: string;
    
    /** Validation errors count */
    errorCount: number;
    
    /** Network quality indicator */
    networkQuality: 'good' | 'fair' | 'poor';
    
    /** Cultural context flags */
    culturalContext: {
      prayerTimeConsidered: boolean;
      ramadanScheduleAdjusted: boolean;
      hausaGreetingUsed: boolean;
    };
  };
}

/**
 * User interaction context for appointment booking.
 */
export interface UserInteractionContext {
  /** User identifier (phone number hash) */
  userId: string;
  
  /** Interaction history */
  history: {
    /** Interaction timestamp */
    timestamp: Date;
    
    /** Interaction type */
    type: 'ussd' | 'sms' | 'call';
    
    /** Menu step or action */
    action: string;
    
    /** User input */
    input?: string;
    
    /** System response */
    response?: string;
    
    /** Language used */
    language: 'hausa' | 'french';
    
    /** Interaction duration (for USSD) */
    duration?: number;
  }[];
  
  /** User preferences learned from interactions */
  preferences: {
    /** Preferred language */
    preferredLanguage: 'hausa' | 'french';
    
    /** Preferred communication method */
    preferredMethod: 'ussd' | 'sms';
    
    /** Preferred appointment times */
    preferredTimes: string[];
    
    /** Frequently used clinics */
    frequentClinics: string[];
    
    /** Cultural preferences */
    culturalPreferences: {
      avoidPrayerTimes: boolean;
      preferMorningAppointments: boolean;
      requiresInterpreter: boolean;
    };
  };
  
  /** Context metadata */
  metadata: {
    /** First interaction date */
    firstInteraction: Date;
    
    /** Last interaction date */
    lastInteraction: Date;
    
    /** Total interactions count */
    totalInteractions: number;
    
    /** Average session duration */
    avgSessionDuration: number;
    
    /** Success rate for completed bookings */
    bookingSuccessRate: number;
  };
}

/**
 * Session manager for Niger healthcare platform interactions.
 * 
 * Manages USSD and SMS session persistence with Niger-specific optimizations
 * for 2G networks, cultural considerations, and bilingual support for
 * healthcare appointment booking workflows.
 */
export class SessionManager {
  private cacheManager: RedisCacheManager;
  private smsWorkflowTimeout: number; // in seconds

  /**
   * Creates session manager instance.
   * 
   * @param cacheManager - Redis cache manager instance
   * @param options - Session configuration options
   */
  constructor(
    cacheManager: RedisCacheManager,
    options: {
      sessionTimeout?: number;
      smsWorkflowTimeout?: number;
    } = {}
  ) {
    this.cacheManager = cacheManager;
    this.smsWorkflowTimeout = options.smsWorkflowTimeout || 3600; // 1 hour for SMS workflows
  }

  /**
   * Creates new USSD session for appointment booking.
   * 
   * @param phoneNumber - User's phone number
   * @param language - User's preferred language
   * @param networkQuality - Current network quality assessment
   * @returns Promise resolving to new session data
   */
  async createUSSDSession(
    phoneNumber: string,
    language: 'hausa' | 'french' = 'hausa',
    networkQuality: 'good' | 'fair' | 'poor' = 'fair'
  ): Promise<CacheOperationResult<USSDSession>> {
    const sessionId = this.generateSessionId('ussd');
    const now = new Date();
    
    const sessionData: USSDSession = {
      sessionId,
      phoneNumber,
      currentStep: 'welcome',
      language,
      appointmentData: {},
      metadata: {
        startedAt: now,
        lastActivity: now,
        navigationHistory: ['welcome'],
        errorCount: 0,
        networkQuality
      }
    };
    
    const result = await this.cacheManager.setUSSDSession(sessionId, sessionData);
    return {
      ...result,
      data: sessionData
    };
  }

  /**
   * Updates USSD session with new step and data.
   * 
   * @param sessionId - USSD session identifier
   * @param newStep - New menu step
   * @param stepData - Data collected in this step
   * @param userInput - User's input for audit trail
   * @returns Promise resolving to updated session data
   */
  async updateUSSDSession(
    sessionId: string,
    newStep: string,
    stepData: Partial<USSDSession['appointmentData']> = {},
    userInput?: string
  ): Promise<CacheOperationResult<USSDSession | null>> {
    const sessionResult = await this.cacheManager.getUSSDSession(sessionId);
    
    if (!sessionResult.success || !sessionResult.data) {
      return {
        success: false,
        data: null,
        duration: sessionResult.duration,
        cacheStatus: 'miss',
        auditLogged: false
      };
    }
    
    const session = sessionResult.data;
    
    // Update session data
    session.currentStep = newStep;
    session.appointmentData = { ...session.appointmentData, ...stepData };
    session.metadata.lastActivity = new Date();
    session.metadata.navigationHistory.push(newStep);
    
    // Add user input to navigation history if provided
    if (userInput) {
      session.metadata.navigationHistory.push(`input:${userInput}`);
    }
    
    // Save updated session
    const updateResult = await this.cacheManager.setUSSDSession(sessionId, session);
    
    return {
      ...updateResult,
      data: updateResult.success ? session : null
    };
  }

  /**
   * Handles USSD session timeout and cleanup.
   * 
   * @param sessionId - USSD session identifier
   * @returns Promise resolving to cleanup result
   */
  async handleUSSDTimeout(sessionId: string): Promise<CacheOperationResult<void>> {
    try {
      const sessionResult = await this.cacheManager.getUSSDSession(sessionId);
      
      if (sessionResult.success && sessionResult.data) {
        const session = sessionResult.data;
        const timeoutDuration = Date.now() - session.metadata.lastActivity.getTime();
        
        // Log timeout for healthcare compliance
        console.log('[SESSION_AUDIT]', {
          event_type: 'ussd_session_timeout',
          sessionId,
          phoneNumber: this.hashPhoneNumber(session.phoneNumber),
          currentStep: session.currentStep,
          timeoutDuration,
          navigationHistory: session.metadata.navigationHistory,
          language: session.language,
          appointmentData: this.sanitizeAppointmentData(session.appointmentData)
        });
      }
      
      // Invalidate session cache
      await this.cacheManager.invalidateCache(`ussd:session:${sessionId}`);
      
      return {
        success: true,
        duration: 0,
        cacheStatus: 'delete',
        auditLogged: true
      };
      
    } catch (error) {
      return {
        success: false,
        duration: 0,
        cacheStatus: 'delete',
        auditLogged: true
      };
    }
  }

  /**
   * Creates SMS workflow session for multi-step processes.
   * 
   * @param phoneNumber - User's phone number
   * @param workflowType - Type of SMS workflow
   * @param language - User's preferred language
   * @returns Promise resolving to SMS session data
   */
  async createSMSWorkflowSession(
    phoneNumber: string,
    workflowType: SMSWorkflowSession['workflowType'],
    language: 'hausa' | 'french' = 'hausa'
  ): Promise<CacheOperationResult<SMSWorkflowSession>> {
    const sessionId = this.generateSessionId('sms');
    const now = new Date();
    
    const sessionData: SMSWorkflowSession = {
      sessionId,
      phoneNumber,
      currentStep: 'initiated',
      language,
      workflowType,
      workflowData: {},
      metadata: {
        createdAt: now,
        lastSmsAt: now,
        smsCount: 1,
        errorCount: 0,
        networkQuality: 'fair',
        culturalContext: {
          prayerTimeConsidered: false,
          ramadanScheduleAdjusted: false,
          hausaGreetingUsed: language === 'hausa'
        }
      }
    };
    
    return await this.cacheSMSWorkflowSession(sessionId, sessionData);
  }

  /**
   * Updates SMS workflow session with user response.
   * 
   * @param sessionId - SMS workflow session ID
   * @param userResponse - User's SMS response
   * @param newStep - Next step in workflow
   * @param stepData - Data collected from response
   * @returns Promise resolving to updated session
   */
  async updateSMSWorkflowSession(
    sessionId: string,
    userResponse: string,
    newStep: string,
    stepData: Record<string, any> = {}
  ): Promise<CacheOperationResult<SMSWorkflowSession | null>> {
    const sessionResult = await this.getSMSWorkflowSession(sessionId);
    
    if (!sessionResult.success || !sessionResult.data) {
      return {
        success: false,
        data: null,
        duration: sessionResult.duration,
        cacheStatus: 'miss',
        auditLogged: false
      };
    }
    
    const session = sessionResult.data;
    
    // Update session data
    session.currentStep = newStep;
    session.workflowData = { ...session.workflowData, ...stepData };
    session.metadata.lastSmsAt = new Date();
    session.metadata.smsCount++;
    
    // Validate user response format if expected
    if (session.metadata.expectedFormat && !this.validateSMSFormat(userResponse, session.metadata.expectedFormat)) {
      session.metadata.errorCount++;
    }
    
    const updateResult = await this.cacheSMSWorkflowSession(sessionId, session);
    
    return {
      ...updateResult,
      data: updateResult.success ? session : null
    };
  }

  /**
   * Records user interaction for analytics and personalization.
   * 
   * @param phoneNumber - User's phone number
   * @param interaction - Interaction details
   * @returns Promise resolving to operation result
   */
  async recordUserInteraction(
    phoneNumber: string,
    interaction: {
      type: 'ussd' | 'sms' | 'call';
      action: string;
      input?: string;
      response?: string;
      language: 'hausa' | 'french';
      duration?: number;
    }
  ): Promise<CacheOperationResult<void>> {
    const userId = this.hashPhoneNumber(phoneNumber);
    const contextKey = `user:context:${userId}`;
    
    try {
      // Get existing context
      const existingContext = await this.cacheManager.get(contextKey);
      let context: UserInteractionContext;
      
      if (existingContext) {
        const decompressed = await this.cacheManager['decompressData'](existingContext);
        context = JSON.parse(decompressed);
      } else {
        // Create new context
        context = {
          userId,
          history: [],
          preferences: {
            preferredLanguage: interaction.language,
            preferredMethod: interaction.type === 'call' ? 'sms' : interaction.type,
            preferredTimes: [],
            frequentClinics: [],
            culturalPreferences: {
              avoidPrayerTimes: false,
              preferMorningAppointments: false,
              requiresInterpreter: false
            }
          },
          metadata: {
            firstInteraction: new Date(),
            lastInteraction: new Date(),
            totalInteractions: 0,
            avgSessionDuration: 0,
            bookingSuccessRate: 0
          }
        };
      }
      
      // Add new interaction
      const historyEntry: {
        timestamp: Date;
        type: 'ussd' | 'sms' | 'call';
        action: string;
        input?: string;
        response?: string;
        language: 'hausa' | 'french';
        duration?: number;
      } = {
        timestamp: new Date(),
        type: interaction.type,
        action: interaction.action,
        language: interaction.language
      };
      
      if (interaction.input !== undefined) {
        historyEntry.input = interaction.input;
      }
      if (interaction.response !== undefined) {
        historyEntry.response = interaction.response;
      }
      if (interaction.duration !== undefined) {
        historyEntry.duration = interaction.duration;
      }
      
      context.history.push(historyEntry);
      
      // Update metadata
      context.metadata.lastInteraction = new Date();
      context.metadata.totalInteractions++;
      
      // Update preferences based on interaction patterns
      this.updateUserPreferences(context, interaction);
      
      // Keep only last 50 interactions for performance
      if (context.history.length > 50) {
        context.history = context.history.slice(-50);
      }
      
      // Cache updated context
      const serialized = JSON.stringify(context);
      const compressed = await this.cacheManager['compressData'](serialized);
      
      await this.cacheManager.setex(contextKey, compressed, 86400 * 30); // 30 days
      
      return {
        success: true,
        duration: 0,
        cacheStatus: 'set',
        auditLogged: false
      };
      
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : String(error);
      console.warn('Failed to record user interaction:', errorMessage);
      return {
        success: false,
        duration: 0,
        cacheStatus: 'set',
        auditLogged: false
      };
    }
  }

  /**
   * Gets user interaction context for personalization.
   * 
   * @param phoneNumber - User's phone number
   * @returns Promise resolving to user context
   */
  async getUserContext(phoneNumber: string): Promise<CacheOperationResult<UserInteractionContext | null>> {
    const userId = this.hashPhoneNumber(phoneNumber);
    const contextKey = `user:context:${userId}`;
    
    try {
      const cachedContext = await this.cacheManager.get(contextKey);
      
      if (!cachedContext) {
        return {
          success: true,
          data: null,
          duration: 0,
          cacheStatus: 'miss',
          auditLogged: false
        };
      }
      
      const decompressed = await this.cacheManager['decompressData'](cachedContext);
      const context: UserInteractionContext = JSON.parse(decompressed);
      
      return {
        success: true,
        data: context,
        duration: 0,
        cacheStatus: 'hit',
        auditLogged: false
      };
      
    } catch (error) {
      return {
        success: false,
        data: null,
        duration: 0,
        cacheStatus: 'miss',
        auditLogged: false
      };
    }
  }

  /**
   * Caches SMS workflow session data.
   * 
   * @private
   */
  private async cacheSMSWorkflowSession(
    sessionId: string,
    sessionData: SMSWorkflowSession
  ): Promise<CacheOperationResult<SMSWorkflowSession>> {
    const key = `sms:workflow:${sessionId}`;
    const serialized = JSON.stringify(sessionData);
    const compressed = await this.cacheManager['compressData'](serialized);
    
    try {
      await this.cacheManager.setex(key, compressed, this.smsWorkflowTimeout);
      
      return {
        success: true,
        data: sessionData,
        duration: 0,
        cacheStatus: 'set',
        auditLogged: false
      };
      
    } catch (error) {
      return {
        success: false,
        data: sessionData,
        duration: 0,
        cacheStatus: 'set',
        auditLogged: false
      };
    }
  }

  /**
   * Retrieves SMS workflow session data.
   * 
   * @private
   */
  private async getSMSWorkflowSession(sessionId: string): Promise<CacheOperationResult<SMSWorkflowSession | null>> {
    const key = `sms:workflow:${sessionId}`;
    
    try {
      const cachedData = await this.cacheManager.get(key);
      
      if (!cachedData) {
        return {
          success: true,
          data: null,
          duration: 0,
          cacheStatus: 'miss',
          auditLogged: false
        };
      }
      
      const decompressed = await this.cacheManager['decompressData'](cachedData);
      const sessionData: SMSWorkflowSession = JSON.parse(decompressed);
      
      return {
        success: true,
        data: sessionData,
        duration: 0,
        cacheStatus: 'hit',
        auditLogged: false
      };
      
    } catch (error) {
      return {
        success: false,
        data: null,
        duration: 0,
        cacheStatus: 'miss',
        auditLogged: false
      };
    }
  }

  /**
   * Generates unique session identifier.
   * 
   * @private
   */
  private generateSessionId(prefix: string): string {
    return `${prefix}_${uuidv4()}_${Date.now()}`;
  }

  /**
   * Validates SMS response format.
   * 
   * @private
   */
  private validateSMSFormat(response: string, expectedFormat: string): boolean {
    // Simple format validation - in production use more sophisticated validation
    switch (expectedFormat) {
      case 'date':
        return /^\d{2}\/\d{2}\/\d{4}$/.test(response.trim());
      case 'time':
        return /^\d{2}:\d{2}$/.test(response.trim());
      case 'number':
        return /^\d+$/.test(response.trim());
      case 'yes_no':
        return /^(oui|non|yes|no|eh|a'a)$/i.test(response.trim());
      default:
        return true;
    }
  }

  /**
   * Updates user preferences based on interaction patterns.
   * 
   * @private
   */
  private updateUserPreferences(
    context: UserInteractionContext,
    interaction: { type: 'ussd' | 'sms' | 'call'; language: 'hausa' | 'french'; action: string }
  ): void {
    // Update preferred language based on recent usage
    const recentLanguages = context.history.slice(-10).map(h => h.language);
    const hausaCount = recentLanguages.filter(l => l === 'hausa').length;
    const frenchCount = recentLanguages.filter(l => l === 'french').length;
    
    if (hausaCount > frenchCount) {
      context.preferences.preferredLanguage = 'hausa';
    } else if (frenchCount > hausaCount) {
      context.preferences.preferredLanguage = 'french';
    }
    
    // Update preferred method
    const recentMethods = context.history.slice(-10).map(h => h.type);
    const ussdCount = recentMethods.filter(m => m === 'ussd').length;
    const smsCount = recentMethods.filter(m => m === 'sms').length;
    
    if (ussdCount > smsCount) {
      context.preferences.preferredMethod = 'ussd';
    } else if (smsCount > ussdCount) {
      context.preferences.preferredMethod = 'sms';
    }
    
    // Extract time preferences from appointment bookings
    if (interaction.action.includes('time:')) {
      const timeMatch = interaction.action.match(/time:(\d{2}:\d{2})/);
      if (timeMatch && timeMatch[1]) {
        const time = timeMatch[1];
        if (!context.preferences.preferredTimes.includes(time)) {
          context.preferences.preferredTimes.push(time);
          
          // Keep only last 5 preferred times
          if (context.preferences.preferredTimes.length > 5) {
            context.preferences.preferredTimes = context.preferences.preferredTimes.slice(-5);
          }
        }
      }
    }
  }

  /**
   * Hashes phone number for privacy.
   * 
   * @private
   */
  private hashPhoneNumber(phoneNumber: string): string {
    const crypto = require('crypto');
    return crypto
      .createHash('sha256')
      .update(phoneNumber + 'sahacare-session-salt')
      .digest('hex')
      .substring(0, 16);
  }

  /**
   * Sanitizes appointment data for audit logging.
   * 
   * @private
   */
  private sanitizeAppointmentData(appointmentData: USSDSession['appointmentData']): any {
    return {
      hasClinicId: !!appointmentData.clinicId,
      hasProviderId: !!appointmentData.providerId,
      hasDate: !!appointmentData.preferredDate,
      hasTime: !!appointmentData.preferredTime,
      hasReason: !!appointmentData.reason,
      hasPatientId: !!appointmentData.patientId
    };
  }
}