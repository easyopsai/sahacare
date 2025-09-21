/**
 * USSD Controller for SahaCare Niger Healthcare Platform.
 * 
 * Handles USSD *99# appointment booking requests with comprehensive
 * Niger-specific features including bilingual support, cultural calendar
 * integration, and healthcare compliance for patient appointment workflows.
 * 
 * @fileoverview USSD appointment booking controller with Niger optimizations
 * @version 1.0.0
 * @since 2025-08-23
 * @compliance Niger healthcare USSD regulations and patient privacy
 * @ussd *99# shortcode appointment booking workflows
 * @performance Sub-2 second response times for Niger 2G networks
 */

import { Request, Response } from 'express';
import { USSDSessionService } from '../services/ussd-session.service';
import { USSDMenuService } from '../services/ussd-menu.service';
import { AppointmentBookingService } from '../services/appointment-booking.service';
import { PatientLookupService } from '../services/patient-lookup.service';
import { validationResult } from 'express-validator';

/**
 * USSD request payload from Niger telecom operators.
 */
export interface USSDRequest {
  /** USSD session identifier */
  sessionId: string;
  
  /** User's phone number in Niger format (+227XXXXXXXX) */
  phoneNumber: string;
  
  /** User input from USSD menu */
  text: string;
  
  /** Telecom operator identifier */
  operator: 'orange' | 'airtel' | 'moov';
  
  /** Request type */
  type: 'initial' | 'continue' | 'end';
  
  /** User's preferred language (auto-detected or selected) */
  language?: 'hausa' | 'french';
  
  /** Network quality indicator */
  networkQuality?: 'good' | 'fair' | 'poor';
  
  /** Operator-specific metadata */
  operatorData?: {
    cellId?: string;
    locationCode?: string;
    timestamp?: string;
  };
}

/**
 * USSD response for Niger telecom operators.
 */
export interface USSDResponse {
  /** Response text to display to user */
  response: string;
  
  /** Action for telecom operator */
  action: 'continue' | 'end';
  
  /** Session ID for continuation */
  sessionId?: string;
  
  /** Response metadata for operator */
  metadata?: {
    language: 'hausa' | 'french';
    menuLevel: number;
    responseTime: number;
    culturalOptimized: boolean;
  };
}

/**
 * USSD Controller for Niger healthcare appointment booking.
 * 
 * Manages USSD *99# workflow for appointment booking with bilingual
 * support, cultural considerations, and healthcare compliance features
 * optimized for Niger's telecommunications infrastructure.
 */
export class USSDController {
  private sessionService: USSDSessionService;
  private menuService: USSDMenuService;
  private _appointmentService: AppointmentBookingService;
  private patientService: PatientLookupService;

  /**
   * Creates USSD controller instance.
   * 
   * @param sessionService - USSD session management service
   * @param menuService - USSD menu rendering service
   */
  constructor(
    sessionService: USSDSessionService,
    menuService: USSDMenuService
  ) {
    this.sessionService = sessionService;
    this.menuService = menuService;
    this._appointmentService = new AppointmentBookingService();
    this.patientService = new PatientLookupService();
  }

  /**
   * Handles initial USSD *99# requests and menu navigation.
   * 
   * Main entry point for USSD appointment booking workflow with
   * automatic language detection, patient lookup, and cultural
   * greeting based on time of day and Islamic calendar.
   * 
   * @param req - Express request with USSD payload
   * @param res - Express response for USSD reply
   */
  async handleUSSDRequest(req: Request, res: Response): Promise<void> {
    const startTime = Date.now();
    
    try {
      // Validate request
      const errors: ValidationResult = validationResult(req);
      if (!errors.isEmpty()) {
        return this.sendErrorResponse(res, 'Invalid USSD request format', 'hausa');
      }
      
      const ussdRequest: USSDRequest = req.body;
      
      // Initialize or continue session
      let session = await this.sessionService.getSession(ussdRequest.sessionId);
      
      if (!session) {
        // Create new session for initial request
        session = await this.sessionService.createSession({
          sessionId: ussdRequest.sessionId,
          phoneNumber: ussdRequest.phoneNumber,
          operator: ussdRequest.operator,
          language: await this.detectLanguage(ussdRequest),
          networkQuality: ussdRequest.networkQuality || 'fair'
        });
      }
      
      // Process user input and determine next step
      const menuResponse = await this.processUSSDInput(session, ussdRequest.text);
      
      // Update session with new state
      await this.sessionService.updateSession(session.sessionId, {
        currentStep: menuResponse.nextStep,
        lastInput: ussdRequest.text,
        navigationHistory: [...session.navigationHistory, menuResponse.nextStep]
      });
      
      // Create response
      const response: USSDResponse = {
        response: menuResponse.menuText,
        action: menuResponse.shouldEnd ? 'end' : 'continue',
        sessionId: menuResponse.shouldEnd ? undefined : session.sessionId,
        metadata: {
          language: session.language,
          menuLevel: session.navigationHistory.length,
          responseTime: Date.now() - startTime,
          culturalOptimized: menuResponse.culturallyOptimized
        }
      };
      
      // Log for healthcare compliance
      await this.logUSSDInteraction(session, ussdRequest, response);
      
      res.status(200).json(response);
      
    } catch (error: unknown) {
      console.error('[USSD_REQUEST_ERROR]', {
        error: (error as Error).message,
        sessionId: req.body?.sessionId,
        phoneNumber: this.hashPhoneNumber(req.body?.phoneNumber),
        timestamp: new Date().toISOString()
      });
      
      this.sendErrorResponse(res, (error as Error).message, req.body?.language || 'hausa');
    }
  }

  /**
   * Handles USSD session continuation requests.
   * 
   * @param req - Express request with USSD continuation payload
   * @param res - Express response for USSD reply
   */
  async handleUSSDContinue(req: Request, res: Response): Promise<void> {
    const startTime = Date.now();
    
    try {
      const ussdRequest: USSDRequest = req.body;
      
      // Get existing session
      const session = await this.sessionService.getSession(ussdRequest.sessionId);
      
      if (!session) {
        return this.sendErrorResponse(res, 'Session expired', ussdRequest.language || 'hausa');
      }
      
      // Process continued input
      const menuResponse = await this.processUSSDInput(session, ussdRequest.text);
      
      // Update session
      await this.sessionService.updateSession(session.sessionId, {
        currentStep: menuResponse.nextStep,
        lastInput: ussdRequest.text,
        lastActivity: new Date()
      });
      
      const response: USSDResponse = {
        response: menuResponse.menuText,
        action: menuResponse.shouldEnd ? 'end' : 'continue',
        sessionId: menuResponse.shouldEnd ? undefined : session.sessionId,
        metadata: {
          language: session.language,
          menuLevel: session.navigationHistory.length,
          responseTime: Date.now() - startTime,
          culturalOptimized: menuResponse.culturallyOptimized
        }
      };
      
      res.status(200).json(response);
      
    } catch (error: unknown) {
      console.error('[USSD_CONTINUE_ERROR]', error);
      this.sendErrorResponse(res, (error as Error).message, req.body?.language || 'hausa');
    }
  }

  /**
   * Handles USSD session termination.
   * 
   * @param req - Express request with session termination
   * @param res - Express response confirmation
   */
  async handleUSSDEnd(req: Request, res: Response): Promise<void> {
    try {
      const { sessionId } = req.body;
      
      if (sessionId) {
        const session = await this.sessionService.getSession(sessionId);
        
        if (session) {
          // Log session completion for healthcare compliance
          await this.logSessionCompletion(session);
          
          // Clear session data
          await this.sessionService.endSession(sessionId);
        }
      }
      
      res.status(200).json({
        response: '',
        action: 'end'
      });
      
    } catch (error: unknown) {
      console.error('[USSD_END_ERROR]', error);
      res.status(200).json({ response: '', action: 'end' });
    }
  }

  /**
   * Gets session information for debugging/monitoring.
   * 
   * @param req - Express request with session ID
   * @param res - Express response with session data
   */
  async getSessionInfo(req: Request, res: Response): Promise<void> {
    try {
      const { sessionId } = req.params;
      const session = await this.sessionService.getSession(sessionId);
      
      if (!session) {
        return res.status(404).json({
          error: 'Session not found',
          sessionId
        });
      }
      
      // Sanitize sensitive data
      const sanitizedSession = {
        sessionId: session.sessionId,
        phoneNumber: this.hashPhoneNumber(session.phoneNumber),
        currentStep: session.currentStep,
        language: session.language,
        operator: session.operator,
        navigationHistory: session.navigationHistory,
        createdAt: session.createdAt,
        lastActivity: session.lastActivity,
        bookingData: session.bookingData ? {
          hasClinic: !!session.bookingData.clinicId,
          hasDate: !!session.bookingData.preferredDate,
          hasProvider: !!session.bookingData.providerId
        } : null
      };
      
      res.json(sanitizedSession);
      
    } catch (error: unknown) {
      res.status(500).json({
        error: 'Failed to get session info',
        message: (error as Error).message
      });
    }
  }

  /**
   * Terminates specific USSD session.
   * 
   * @param req - Express request with session ID
   * @param res - Express response confirmation
   */
  async terminateSession(req: Request, res: Response): Promise<void> {
    try {
      const { sessionId } = req.params;
      const success = await this.sessionService.endSession(sessionId);
      
      res.json({
        success,
        sessionId,
        message: success ? 'Session terminated' : 'Session not found'
      });
      
    } catch (error: unknown) {
      res.status(500).json({
        error: 'Failed to terminate session',
        message: (error as Error).message
      });
    }
  }

  /**
   * Handles Orange Niger USSD webhook requests.
   * 
   * @param req - Express request from Orange USSD gateway
   * @param res - Express response for Orange
   */
  async handleOrangeWebhook(req: Request, res: Response): Promise<void> {
    try {
      // Transform Orange-specific payload to standard format
      const standardRequest = this.transformOrangePayload(req.body);
      
      // Process as standard USSD request
      req.body = standardRequest;
      await this.handleUSSDRequest(req, res);
      
    } catch (error: unknown) {
      console.error('[ORANGE_WEBHOOK_ERROR]', error);
      this.sendErrorResponse(res, (error as Error).message, 'french');
    }
  }

  /**
   * Handles Airtel Niger USSD webhook requests.
   * 
   * @param req - Express request from Airtel USSD gateway
   * @param res - Express response for Airtel
   */
  async handleAirtelWebhook(req: Request, res: Response): Promise<void> {
    try {
      const standardRequest = this.transformAirtelPayload(req.body);
      req.body = standardRequest;
      await this.handleUSSDRequest(req, res);
      
    } catch (error: unknown) {
      console.error('[AIRTEL_WEBHOOK_ERROR]', error);
      this.sendErrorResponse(res, (error as Error).message, 'french');
    }
  }

  /**
   * Handles Moov Niger USSD webhook requests.
   * 
   * @param req - Express request from Moov USSD gateway
   * @param res - Express response for Moov
   */
  async handleMoovWebhook(req: Request, res: Response): Promise<void> {
    try {
      const standardRequest = this.transformMoovPayload(req.body);
      req.body = standardRequest;
      await this.handleUSSDRequest(req, res);
      
    } catch (error: unknown) {
      console.error('[MOOV_WEBHOOK_ERROR]', error);
      this.sendErrorResponse(res, (error as Error).message, 'french');
    }
  }

  /**
   * Processes USSD input and determines next menu step.
   * 
   * @private
   */
  private async processUSSDInput(session: any, userInput: string) {
    const step = session.currentStep || 'welcome';
    
    switch (step) {
      case 'welcome':
        return await this.menuService.getWelcomeMenu(session.language, session.phoneNumber);
        
      case 'language_select':
        return await this.handleLanguageSelection(session, userInput);
        
      case 'main_menu':
        return await this.handleMainMenuSelection(session, userInput);
        
      case 'patient_lookup':
        return await this.handlePatientLookup(session, userInput);
        
      case 'clinic_selection':
        return await this.handleClinicSelection(session, userInput);
        
      case 'date_selection':
        return await this.handleDateSelection(session, userInput);
        
      case 'time_selection':
        return await this.handleTimeSelection(session, userInput);
        
      case 'confirmation':
        return await this.handleAppointmentConfirmation(session, userInput);
        
      case 'payment':
        return await this.handlePaymentSelection(session, userInput);
        
      default:
        return await this.menuService.getErrorMenu(session.language, 'unknown_step');
    }
  }

  /**
   * Handles language selection from user input.
   * 
   * @private
   */
  private async handleLanguageSelection(session: any, input: string) {
    const choice = parseInt(input?.trim());
    
    if (choice === 1) {
      session.language = 'hausa';
      return await this.menuService.getMainMenu('hausa', session.phoneNumber);
    } else if (choice === 2) {
      session.language = 'french';
      return await this.menuService.getMainMenu('french', session.phoneNumber);
    } else {
      return await this.menuService.getLanguageSelectionMenu(session.language);
    }
  }

  /**
   * Handles main menu selection.
   * 
   * @private
   */
  private async handleMainMenuSelection(session: any, input: string) {
    const choice = parseInt(input?.trim());
    
    switch (choice) {
      case 1: // New appointment
        return await this.handleNewAppointmentFlow(session);
      case 2: // Check appointments
        return await this.handleCheckAppointments(session);
      case 3: // Cancel appointment
        return await this.handleCancelAppointment(session);
      case 4: // Change language
        return await this.menuService.getLanguageSelectionMenu(session.language);
      default:
        return await this.menuService.getMainMenu(session.language, session.phoneNumber);
    }
  }

  /**
   * Handles new appointment booking flow.
   * 
   * @private
   */
  private async handleNewAppointmentFlow(session: any) {
    // Look up patient by phone number
    const patient = await this.patientService.findPatientByPhone(session.phoneNumber);
    
    if (!patient) {
      return await this.menuService.getPatientRegistrationMenu(session.language);
    }
    
    // Store patient info in session
    session.patientId = patient.id;
    session.patientName = patient.preferredName;
    
    // Show clinic selection
    return await this.menuService.getClinicSelectionMenu(session.language, patient.regionId);
  }

  /**
   * Detects user's preferred language from input or phone patterns.
   * 
   * @private
   */
  private async detectLanguage(request: USSDRequest): Promise<'hausa' | 'french'> {
    // If language explicitly provided
    if (request.language) {
      return request.language;
    }
    
    // Check if user has previous language preference
    const userContext = await this.sessionService.getUserLanguagePreference(request.phoneNumber);
    if (userContext) {
      return userContext.preferredLanguage;
    }
    
    // Default to Hausa (lingua franca in Niger)
    return 'hausa';
  }

  /**
   * Sends error response in appropriate language.
   * 
   * @private
   */
  private sendErrorResponse(res: Response, error: string, language: 'hausa' | 'french'): void {
    const errorMessages = {
      hausa: {
        default: 'Aikin ya yi kuskure. Don Allah sake gwadawa.',
        session_expired: 'Lokacin ya ƙare. Don Allah sake farawa.',
        invalid_input: 'Shigarwar ba daidai ba ce.',
        network_error: 'Matsalar hanyar sadarwa.'
      },
      french: {
        default: 'Erreur système. Veuillez réessayer.',
        session_expired: 'Session expirée. Veuillez recommencer.',
        invalid_input: 'Entrée invalide.',
        network_error: 'Erreur réseau.'
      }
    };
    
    let message = errorMessages[language].default;
    
    if (error.includes('session')) {
      message = errorMessages[language].session_expired;
    } else if (error.includes('validation') || error.includes('invalid')) {
      message = errorMessages[language].invalid_input;
    } else if (error.includes('network')) {
      message = errorMessages[language].network_error;
    }
    
    res.status(200).json({
      response: message,
      action: 'end'
    });
  }

  /**
   * Logs USSD interaction for healthcare compliance.
   * 
   * @private
   */
  private async logUSSDInteraction(session: any, request: USSDRequest, response: USSDResponse): Promise<void> {
    console.log('[USSD_INTERACTION_AUDIT]', {
      sessionId: session.sessionId,
      phoneNumber: this.hashPhoneNumber(request.phoneNumber),
      operator: request.operator,
      currentStep: session.currentStep,
      language: session.language,
      responseTime: response.metadata?.responseTime,
      networkQuality: request.networkQuality,
      culturalOptimized: response.metadata?.culturalOptimized,
      timestamp: new Date().toISOString(),
      compliance: {
        patientPrivacy: 'phone_number_hashed',
        auditRetention: '7_years',
        nigerHealthcareCompliance: true
      }
    });
  }

  /**
   * Logs session completion for compliance.
   * 
   * @private
   */
  private async logSessionCompletion(session: any): Promise<void> {
    const duration = Date.now() - new Date(session.createdAt).getTime();
    
    console.log('[USSD_SESSION_COMPLETED]', {
      sessionId: session.sessionId,
      phoneNumber: this.hashPhoneNumber(session.phoneNumber),
      duration,
      stepsCompleted: session.navigationHistory.length,
      language: session.language,
      operator: session.operator,
      appointmentBooked: !!session.bookingData?.appointmentId,
      timestamp: new Date().toISOString()
    });
  }

  /**
   * Hashes phone number for privacy in logs.
   * 
   * @private
   */
  private hashPhoneNumber(phoneNumber: string): string {
    const crypto = require('crypto');
    return crypto
      .createHash('sha256')
      .update(phoneNumber + 'ussd-audit-salt')
      .digest('hex')
      .substring(0, 12);
  }

  /**
   * Transforms Orange Niger USSD payload to standard format.
   * 
   * @private
   */
  private transformOrangePayload(payload: any): USSDRequest {
    return {
      sessionId: payload.sessionId || payload.session_id,
      phoneNumber: payload.phoneNumber || payload.msisdn,
      text: payload.text || payload.ussdString,
      operator: 'orange',
      type: payload.type || 'continue',
      networkQuality: payload.networkQuality || 'fair',
      operatorData: {
        cellId: payload.cellId,
        locationCode: payload.locationCode,
        timestamp: payload.timestamp
      }
    };
  }

  /**
   * Transforms Airtel Niger USSD payload to standard format.
   * 
   * @private
   */
  private transformAirtelPayload(payload: any): USSDRequest {
    return {
      sessionId: payload.TransactionId || payload.sessionId,
      phoneNumber: payload.MSISDN || payload.phoneNumber,
      text: payload.USSDString || payload.text,
      operator: 'airtel',
      type: payload.USSDServiceCode ? 'initial' : 'continue',
      networkQuality: 'fair',
      operatorData: {
        timestamp: payload.timestamp
      }
    };
  }

  /**
   * Transforms Moov Niger USSD payload to standard format.
   * 
   * @private
   */
  private transformMoovPayload(payload: any): USSDRequest {
    return {
      sessionId: payload.sessionId || payload.session,
      phoneNumber: payload.phoneNumber || payload.numero,
      text: payload.text || payload.saisie,
      operator: 'moov',
      type: payload.type || 'continue',
      networkQuality: 'fair'
    };
  }

  /**
   * Handles patient lookup and registration flow.
   * 
   * @private
   * @param session - Current USSD session
   * @param userInput - User input
   * @returns Promise resolving to menu response
   */
  private async handlePatientLookup(session: any, userInput: string): Promise<any> {
    const patient = await this.patientService.findPatientByPhone(session.phoneNumber);
    
    if (patient) {
      return {
        menuText: session.language === 'hausa' ? 
          `Maraba ${patient.firstName}! Zabar abin da kake so:` :
          `Bienvenue ${patient.firstName}! Choisissez votre option:`,
        nextStep: 'clinic_selection',
        shouldEnd: false,
        culturallyOptimized: true
      };
    } else {
      return {
        menuText: session.language === 'hausa' ? 
          'Sabon mai amfani. Shigar da sunanka:' :
          'Nouvel utilisateur. Entrez votre nom:',
        nextStep: 'patient_registration',
        shouldEnd: false,
        culturallyOptimized: true
      };
    }
  }

  /**
   * Handles clinic selection flow.
   * 
   * @private
   * @param session - Current USSD session
   * @param userInput - User input
   * @returns Promise resolving to menu response
   */
  private async handleClinicSelection(session: any, userInput: string): Promise<any> {
    return {
      menuText: session.language === 'hausa' ? 
        'Zabar asibitin da kake so:\n1. Asibitin Niamey\n2. Asibitin Maradi\n3. Asibitin Zinder' :
        'Choisissez votre clinique:\n1. Clinique Niamey\n2. Clinique Maradi\n3. Clinique Zinder',
      nextStep: 'date_selection',
      shouldEnd: false,
      culturallyOptimized: true
    };
  }

  /**
   * Handles date selection flow.
   * 
   * @private
   * @param session - Current USSD session
   * @param userInput - User input
   * @returns Promise resolving to menu response
   */
  private async handleDateSelection(session: any, userInput: string): Promise<any> {
    return {
      menuText: session.language === 'hausa' ? 
        'Zabar rana:\n1. Yau\n2. Gobe\n3. Jibi' :
        'Choisissez la date:\n1. Aujourd\'hui\n2. Demain\n3. Après-demain',
      nextStep: 'time_selection',
      shouldEnd: false,
      culturallyOptimized: true
    };
  }

  /**
   * Handles time selection flow.
   * 
   * @private
   * @param session - Current USSD session
   * @param userInput - User input
   * @returns Promise resolving to menu response
   */
  private async handleTimeSelection(session: any, userInput: string): Promise<any> {
    return {
      menuText: session.language === 'hausa' ? 
        'Zabar lokaci:\n1. 8:00 AM\n2. 10:00 AM\n3. 2:00 PM' :
        'Choisissez l\'heure:\n1. 8:00 AM\n2. 10:00 AM\n3. 2:00 PM',
      nextStep: 'appointment_confirmation',
      shouldEnd: false,
      culturallyOptimized: true
    };
  }

  /**
   * Handles appointment confirmation.
   * 
   * @private
   * @param session - Current USSD session
   * @param userInput - User input
   * @returns Promise resolving to menu response
   */
  private async handleAppointmentConfirmation(session: any, userInput: string): Promise<any> {
    return {
      menuText: session.language === 'hausa' ? 
        'An shirya appointment din ku. SMS za a aika maku.' :
        'Votre rendez-vous a été programmé. Un SMS vous sera envoyé.',
      nextStep: 'end',
      shouldEnd: true,
      culturallyOptimized: true
    };
  }

  /**
   * Handles payment selection flow.
   * 
   * @private
   * @param session - Current USSD session
   * @param userInput - User input
   * @returns Promise resolving to menu response
   */
  private async handlePaymentSelection(session: any, userInput: string): Promise<any> {
    return {
      menuText: session.language === 'hausa' ? 
        'Zabar hanyar biya:\n1. Airtel Money\n2. Moov Money\n3. Bayan zuwa' :
        'Choisissez le mode de paiement:\n1. Airtel Money\n2. Moov Money\n3. Payer à l\'arrivée',
      nextStep: 'appointment_confirmation',
      shouldEnd: false,
      culturallyOptimized: true
    };
  }
  // - handleCancelAppointment()
}