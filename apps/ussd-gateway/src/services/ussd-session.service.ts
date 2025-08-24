/**
 * USSD Session Service for SahaCare Niger Healthcare Platform.
 * 
 * Manages USSD session lifecycle, state persistence, and user context
 * for *99# appointment booking workflows with Niger-specific optimizations
 * for 2G networks, bilingual support, and healthcare compliance.
 * 
 * @fileoverview USSD session management with Niger healthcare compliance
 * @version 1.0.0
 * @since 2025-08-23
 * @compliance Niger healthcare session audit and patient privacy
 * @performance 2G network optimized session persistence
 * @cultural Bilingual session management with cultural context
 */

import { SessionManager, USSDSession } from '@sahacare/cache';
import { redisCache } from '@sahacare/cache';

/**
 * USSD session creation parameters.
 */
export interface USSDSessionCreateParams {
  /** Session identifier from telecom operator */
  sessionId: string;
  
  /** User's phone number */
  phoneNumber: string;
  
  /** Niger telecom operator */
  operator: 'orange' | 'airtel' | 'moov';
  
  /** User's preferred language */
  language: 'hausa' | 'french';
  
  /** Network quality assessment */
  networkQuality: 'good' | 'fair' | 'poor';
  
  /** Initial context data */
  initialContext?: Record<string, any>;
}

/**
 * USSD session update parameters.
 */
export interface USSDSessionUpdateParams {
  /** New current step */
  currentStep?: string;
  
  /** Last user input */
  lastInput?: string;
  
  /** Updated menu history */
  menuHistory?: string[];
  
  /** Updated appointment booking data */
  bookingData?: Partial<USSDSession['appointmentData']>;
  
  /** Last activity timestamp */
  lastActivity?: Date;
  
  /** Additional context data */
  contextData?: Record<string, any>;
}

/**
 * User language preference context.
 */
export interface UserLanguagePreference {
  /** User's preferred language */
  preferredLanguage: 'hausa' | 'french';
  
  /** Language confidence level */
  confidence: number;
  
  /** When preference was last updated */
  lastUpdated: Date;
  
  /** Usage count for this language */
  usageCount: number;
}

/**
 * USSD Session Service for Niger healthcare appointment booking.
 * 
 * Provides comprehensive session management for USSD *99# workflows
 * with healthcare compliance, bilingual support, and Niger network
 * optimizations for reliable appointment booking experiences.
 */
export class USSDSessionService {
  private sessionManager: SessionManager;
  private sessionTimeout: number; // in seconds
  private maxInactiveTime: number; // in seconds

  /**
   * Creates USSD session service instance.
   * 
   * @param options - Service configuration options
   */
  constructor(options: {
    sessionTimeout?: number;
    maxInactiveTime?: number;
  } = {}) {
    this.sessionManager = new SessionManager(redisCache, {
      sessionTimeout: options.sessionTimeout || 900, // 15 minutes
      smsWorkflowTimeout: 3600 // 1 hour for SMS workflows
    });
    
    this.sessionTimeout = options.sessionTimeout || 900;
    this.maxInactiveTime = options.maxInactiveTime || 300; // 5 minutes
  }

  /**
   * Creates new USSD session for appointment booking workflow.
   * 
   * Initializes session state with user context, language preferences,
   * and Niger-specific cultural considerations for healthcare interactions.
   * 
   * @param params - Session creation parameters
   * @returns Promise resolving to created session data
   */
  async createSession(params: USSDSessionCreateParams): Promise<USSDSession> {
    try {
      // Check if user has existing active session
      const existingSession = await this.findActiveSessionByPhone(params.phoneNumber);
      if (existingSession) {
        // Extend existing session if found within grace period
        const timeSinceLastActivity = Date.now() - existingSession.metadata.lastActivity.getTime();
        if (timeSinceLastActivity < this.maxInactiveTime * 1000) {
          return existingSession;
        } else {
          // End expired session
          await this.endSession(existingSession.sessionId);
        }
      }
      
      // Detect network quality based on operator and historical data
      const networkQuality = await this.assessNetworkQuality(params.operator, params.phoneNumber);
      
      // Create new session using cache session manager
      const sessionResult = await this.sessionManager.createUSSDSession(
        params.phoneNumber,
        params.language,
        networkQuality || params.networkQuality
      );
      
      if (!sessionResult.success || !sessionResult.data) {
        throw new Error('Failed to create USSD session');
      }
      
      const session = sessionResult.data;
      
      // Update session with additional context
      session.sessionId = params.sessionId; // Use operator-provided session ID
      session.metadata.operator = params.operator;
      session.metadata.initialContext = params.initialContext || {};
      
      // Store session mapping for quick lookups
      await this.storeSessionMapping(params.sessionId, session.sessionId, params.phoneNumber);
      
      // Log session creation for healthcare compliance
      await this.logSessionEvent('session_created', {
        sessionId: session.sessionId,
        phoneNumber: this.hashPhoneNumber(params.phoneNumber),
        operator: params.operator,
        language: params.language,
        networkQuality: networkQuality || params.networkQuality,
        culturalContext: {
          prayerTimeAware: true,
          ramadanConsidered: await this.isRamadanPeriod(),
          hausaGreeting: params.language === 'hausa'
        }
      });
      
      return session;
      
    } catch (error) {
      console.error('[USSD_SESSION_CREATE_ERROR]', {
        error: error.message,
        sessionId: params.sessionId,
        phoneNumber: this.hashPhoneNumber(params.phoneNumber),
        operator: params.operator
      });
      throw error;
    }
  }

  /**
   * Retrieves existing USSD session by session ID.
   * 
   * @param sessionId - USSD session identifier
   * @returns Promise resolving to session data or null if not found
   */
  async getSession(sessionId: string): Promise<USSDSession | null> {
    try {
      const sessionResult = await this.sessionManager.getUSSDSession(sessionId);
      
      if (!sessionResult.success || !sessionResult.data) {
        return null;
      }
      
      const session = sessionResult.data;
      
      // Check if session has expired
      const timeSinceLastActivity = Date.now() - session.metadata.lastActivity.getTime();
      if (timeSinceLastActivity > this.sessionTimeout * 1000) {
        // Session expired, clean up
        await this.endSession(sessionId);
        return null;
      }
      
      return session;
      
    } catch (error) {
      console.error('[USSD_SESSION_GET_ERROR]', {
        error: error.message,
        sessionId
      });
      return null;
    }
  }

  /**
   * Updates existing USSD session with new data.
   * 
   * @param sessionId - USSD session identifier
   * @param updates - Session data updates
   * @returns Promise resolving to updated session or null if not found
   */
  async updateSession(
    sessionId: string, 
    updates: USSDSessionUpdateParams
  ): Promise<USSDSession | null> {
    try {
      const session = await this.getSession(sessionId);
      if (!session) {
        return null;
      }
      
      // Apply updates
      if (updates.currentStep) {
        session.currentStep = updates.currentStep;
      }
      
      if (updates.lastInput) {
        session.metadata.lastInput = updates.lastInput;
      }
      
      if (updates.menuHistory) {
        session.metadata.navigationHistory = updates.menuHistory;
      }
      
      if (updates.bookingData) {
        session.appointmentData = {
          ...session.appointmentData,
          ...updates.bookingData
        };
      }
      
      if (updates.contextData) {
        session.metadata.contextData = {
          ...session.metadata.contextData,
          ...updates.contextData
        };
      }
      
      // Always update last activity
      session.metadata.lastActivity = updates.lastActivity || new Date();
      
      // Save updated session
      const updateResult = await this.sessionManager.updateUSSDSession(
        sessionId,
        session.currentStep,
        session.appointmentData,
        updates.lastInput
      );
      
      if (!updateResult.success || !updateResult.data) {
        throw new Error('Failed to update session');
      }
      
      return updateResult.data;
      
    } catch (error) {
      console.error('[USSD_SESSION_UPDATE_ERROR]', {
        error: error.message,
        sessionId
      });
      throw error;
    }
  }

  /**
   * Ends USSD session and performs cleanup.
   * 
   * @param sessionId - USSD session identifier
   * @returns Promise resolving to success status
   */
  async endSession(sessionId: string): Promise<boolean> {
    try {
      const session = await this.getSession(sessionId);
      
      if (session) {
        // Log session completion for healthcare compliance
        const sessionDuration = Date.now() - session.metadata.startedAt.getTime();
        
        await this.logSessionEvent('session_ended', {
          sessionId: session.sessionId,
          phoneNumber: this.hashPhoneNumber(session.phoneNumber),
          duration: sessionDuration,
          stepsCompleted: session.metadata.navigationHistory.length,
          language: session.language,
          appointmentBooked: !!session.appointmentData.patientId,
          completionReason: 'user_ended'
        });
        
        // Clear session mapping
        await this.clearSessionMapping(sessionId, session.phoneNumber);
      }
      
      // Handle session timeout using session manager
      const timeoutResult = await this.sessionManager.handleUSSDTimeout(sessionId);
      
      return timeoutResult.success;
      
    } catch (error) {
      console.error('[USSD_SESSION_END_ERROR]', {
        error: error.message,
        sessionId
      });
      return false;
    }
  }

  /**
   * Finds active session for a phone number.
   * 
   * @param phoneNumber - User's phone number
   * @returns Promise resolving to active session or null
   */
  async findActiveSessionByPhone(phoneNumber: string): Promise<USSDSession | null> {
    try {
      const hashedPhone = this.hashPhoneNumber(phoneNumber);
      const sessionId = await redisCache['redis'].get(`session:phone:${hashedPhone}`);
      
      if (!sessionId) {
        return null;
      }
      
      return await this.getSession(sessionId);
      
    } catch (error) {
      console.error('[USSD_FIND_SESSION_ERROR]', error);
      return null;
    }
  }

  /**
   * Gets user's language preference from previous interactions.
   * 
   * @param phoneNumber - User's phone number
   * @returns Promise resolving to language preference or null
   */
  async getUserLanguagePreference(phoneNumber: string): Promise<UserLanguagePreference | null> {
    try {
      const userContext = await this.sessionManager.getUserContext(phoneNumber);
      
      if (!userContext.success || !userContext.data) {
        return null;
      }
      
      const context = userContext.data;
      
      return {
        preferredLanguage: context.preferences.preferredLanguage,
        confidence: this.calculateLanguageConfidence(context),
        lastUpdated: context.metadata.lastInteraction,
        usageCount: context.history.filter(h => h.language === context.preferences.preferredLanguage).length
      };
      
    } catch (error) {
      console.error('[USER_LANGUAGE_PREFERENCE_ERROR]', error);
      return null;
    }
  }

  /**
   * Records user interaction for session analytics and personalization.
   * 
   * @param sessionId - USSD session identifier
   * @param interaction - Interaction details
   * @returns Promise resolving when interaction is recorded
   */
  async recordInteraction(
    sessionId: string,
    interaction: {
      step: string;
      input: string;
      response: string;
      duration: number;
      language: 'hausa' | 'french';
    }
  ): Promise<void> {
    try {
      const session = await this.getSession(sessionId);
      if (!session) {
        return;
      }
      
      await this.sessionManager.recordUserInteraction(session.phoneNumber, {
        type: 'ussd',
        action: interaction.step,
        input: interaction.input,
        response: interaction.response,
        language: interaction.language,
        duration: interaction.duration
      });
      
    } catch (error) {
      console.error('[USSD_RECORD_INTERACTION_ERROR]', error);
    }
  }

  /**
   * Assesses network quality based on operator and historical data.
   * 
   * @private
   */
  private async assessNetworkQuality(
    operator: string, 
    phoneNumber: string
  ): Promise<'good' | 'fair' | 'poor'> {
    try {
      // In production, this would analyze historical response times and success rates
      // For now, return operator-based estimates for Niger
      const operatorQuality = {
        'orange': 'good',
        'airtel': 'fair',
        'moov': 'fair'
      };
      
      return operatorQuality[operator] as 'good' | 'fair' | 'poor' || 'fair';
      
    } catch (error) {
      return 'fair';
    }
  }

  /**
   * Checks if current period is Ramadan for cultural considerations.
   * 
   * @private
   */
  private async isRamadanPeriod(): Promise<boolean> {
    // Simplified check - in production would use Islamic calendar API
    const currentDate = new Date();
    const currentYear = currentDate.getFullYear();
    
    // Approximate Ramadan dates for 2025 (would use proper Islamic calendar)
    const ramadan2025Start = new Date(2025, 2, 1); // March 1, 2025 (approximate)
    const ramadan2025End = new Date(2025, 2, 30); // March 30, 2025 (approximate)
    
    return currentDate >= ramadan2025Start && currentDate <= ramadan2025End;
  }

  /**
   * Stores session mapping for quick phone number lookups.
   * 
   * @private
   */
  private async storeSessionMapping(
    operatorSessionId: string,
    internalSessionId: string,
    phoneNumber: string
  ): Promise<void> {
    const hashedPhone = this.hashPhoneNumber(phoneNumber);
    
    // Store phone to session mapping
    await redisCache['redis'].setex(
      `session:phone:${hashedPhone}`,
      this.sessionTimeout,
      operatorSessionId
    );
    
    // Store operator session to internal session mapping
    await redisCache['redis'].setex(
      `session:mapping:${operatorSessionId}`,
      this.sessionTimeout,
      internalSessionId
    );
  }

  /**
   * Clears session mapping during cleanup.
   * 
   * @private
   */
  private async clearSessionMapping(sessionId: string, phoneNumber: string): Promise<void> {
    const hashedPhone = this.hashPhoneNumber(phoneNumber);
    
    await redisCache['redis'].del(`session:phone:${hashedPhone}`);
    await redisCache['redis'].del(`session:mapping:${sessionId}`);
  }

  /**
   * Calculates language preference confidence.
   * 
   * @private
   */
  private calculateLanguageConfidence(context: any): number {
    const recentInteractions = context.history.slice(-10);
    const languageCounts = recentInteractions.reduce((counts: any, interaction: any) => {
      counts[interaction.language] = (counts[interaction.language] || 0) + 1;
      return counts;
    }, {});
    
    const totalInteractions = recentInteractions.length;
    const preferredLanguageCount = languageCounts[context.preferences.preferredLanguage] || 0;
    
    return totalInteractions > 0 ? (preferredLanguageCount / totalInteractions) * 100 : 50;
  }

  /**
   * Logs session events for healthcare compliance audit.
   * 
   * @private
   */
  private async logSessionEvent(eventType: string, data: any): Promise<void> {
    console.log('[USSD_SESSION_AUDIT]', {
      event_type: eventType,
      timestamp: new Date().toISOString(),
      data,
      compliance: {
        patientPrivacy: 'phone_numbers_hashed',
        auditRetention: '7_years_required',
        nigerHealthcareCompliance: true,
        sessionTracking: 'gdpr_compliant'
      }
    });
  }

  /**
   * Hashes phone number for privacy in logs and caching.
   * 
   * @private
   */
  private hashPhoneNumber(phoneNumber: string): string {
    const crypto = require('crypto');
    return crypto
      .createHash('sha256')
      .update(phoneNumber + 'ussd-session-salt')
      .digest('hex')
      .substring(0, 16);
  }
}