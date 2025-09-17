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
import { ValidationResult, validationResult } from 'express-validator';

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
  private appointmentService: AppointmentBookingService;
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
    this.appointmentService = new AppointmentBookingService();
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
        menuHistory: [...session.menuHistory, menuResponse.nextStep]
      });
      
      // Create response
      const response: USSDResponse = {
        response: menuResponse.menuText,
        action: menuResponse.shouldEnd ? 'end' : 'continue',
        sessionId: menuResponse.shouldEnd ? undefined : session.sessionId,
        metadata: {
          language: session.language,
          menuLevel: session.menuHistory.length,
          responseTime: Date.now() - startTime,
          culturalOptimized: menuResponse.culturallyOptimized
        }
      };
      
      // Log for healthcare compliance
      await this.logUSSDInteraction(session, ussdRequest, response);
      
      res.status(200).json(response);
      
    } catch (error) {
      console.error('[USSD_REQUEST_ERROR]', {
        error: error.message,
        sessionId: req.body?.sessionId,
        phoneNumber: this.hashPhoneNumber(req.body?.phoneNumber),
        timestamp: new Date().toISOString()
      });
      
      this.sendErrorResponse(res, error.message, req.body?.language || 'hausa');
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
          menuLevel: session.menuHistory.length,
          responseTime: Date.now() - startTime,
          culturalOptimized: menuResponse.culturallyOptimized
        }
      };
      
      res.status(200).json(response);
      
    } catch (error) {
      console.error('[USSD_CONTINUE_ERROR]', error);
      this.sendErrorResponse(res, error.message, req.body?.language || 'hausa');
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
      
    } catch (error) {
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
        menuHistory: session.menuHistory,
        createdAt: session.createdAt,
        lastActivity: session.lastActivity,
        bookingData: session.bookingData ? {
          hasClinic: !!session.bookingData.clinicId,
          hasDate: !!session.bookingData.preferredDate,
          hasProvider: !!session.bookingData.providerId
        } : null
      };
      
      res.json(sanitizedSession);
      
    } catch (error) {
      res.status(500).json({
        error: 'Failed to get session info',
        message: error.message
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
      
    } catch (error) {
      res.status(500).json({
        error: 'Failed to terminate session',
        message: error.message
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
      
    } catch (error) {
      console.error('[ORANGE_WEBHOOK_ERROR]', error);
      this.sendErrorResponse(res, error.message, 'french');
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
      
    } catch (error) {
      console.error('[AIRTEL_WEBHOOK_ERROR]', error);
      this.sendErrorResponse(res, error.message, 'french');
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
      
    } catch (error) {
      console.error('[MOOV_WEBHOOK_ERROR]', error);
      this.sendErrorResponse(res, error.message, 'french');
    }
  }

  /**
   * Processes USSD input and determines next menu step.
   * 
   * @private
   */
  private async processUSSDInput(session: any, userInput: string) {
    const currentState = session.currentState || 'initial';
    
    // Handle initial session - show language menu
    if (currentState === 'initial') {
      return await this.menuService.generateLanguageMenu(session);
    }
    
    // Process menu input using Epic 1 USSDMenuService
    const menuResponse = await this.menuService.processMenuInput(
      session, 
      userInput, 
      currentState
    );
    
    // Handle different response types
    if ('action' in menuResponse) {
      return await this.handleMenuAction(session, menuResponse.action, menuResponse.data);
    }
    
    return menuResponse;
  }

  /**
   * Handles menu actions that require service integration.
   * 
   * @private
   */
  private async handleMenuAction(session: any, action: string, data?: any) {
    switch (action) {
      case 'show_my_appointments':
        return await this.handleMyAppointments(session);
        
      case 'show_account_info':
        return await this.handleAccountInfo(session);
        
      case 'load_available_slots':
        return await this.handleSlotLoading(session, data);
        
      case 'book_appointment':
        return await this.handleAppointmentBooking(session, data);
        
      default:
        return await this.menuService.generateErrorMenu(session, 'system_error');
    }
  }

  /**
   * Handles "My Appointments" menu action using Epic 1 services.
   * 
   * @private
   */
  private async handleMyAppointments(session: any) {
    try {
      // Use Epic 1 PatientLookupService to get patient appointments
      const appointments = await this.patientService.lookupByPhoneNumber(
        session.phoneNumber, 
        session.language || 'french'
      );

      if (!appointments) {
        return {
          text: session.language === 'hausa' ? 
            'Ba a samu alƙawarai ba. 1. Sabon alƙawari 0. Baya' :
            'Aucun rendez-vous trouvé. 1. Nouveau RDV 0. Retour',
          continueSession: true,
          inputType: 'menu' as const,
          validOptions: ['1', '0'],
          nextState: 'no_appointments'
        };
      }

      // Get patient's appointments using Epic 1 AppointmentBookingService
      const appointmentsList = await this.appointmentService.getPatientAppointments(
        session.phoneNumber,
        session.language || 'french'
      );

      if (appointmentsList.length === 0) {
        return {
          text: session.language === 'hausa' ? 
            'Ba a samu alƙawarai ba. 1. Sabon alƙawari 0. Baya' :
            'Aucun rendez-vous trouvé. 1. Nouveau RDV 0. Retour',
          continueSession: true,
          inputType: 'menu' as const,
          validOptions: ['1', '0'],
          nextState: 'no_appointments'
        };
      }

      // Format appointments list for USSD display
      let menuText = session.language === 'hausa' ? 'Alƙawarai na:\n' : 'Mes rendez-vous:\n';
      
      appointmentsList.slice(0, 3).forEach((appt, index) => {
        const date = appt.datetime.toLocaleDateString();
        const time = appt.datetime.toLocaleTimeString('fr-FR', {
          hour: '2-digit',
          minute: '2-digit'
        });
        menuText += `${index + 1}. ${appt.clinicName}\n${date} ${time}\n`;
      });

      menuText += session.language === 'hausa' ? '0. Baya' : '0. Retour';

      return {
        text: menuText,
        continueSession: true,
        inputType: 'menu' as const,
        validOptions: ['1', '2', '3', '0'],
        nextState: 'appointments_list'
      };

    } catch (error) {
      console.error('Error loading patient appointments:', error);
      return await this.menuService.generateErrorMenu(session, 'system_error');
    }
  }

  /**
   * Handles slot loading using Epic 1 AppointmentBookingService.
   * 
   * @private
   */
  private async handleSlotLoading(session: any, data: { clinicId: string; serviceType: string }) {
    try {
      // Use Epic 1 AppointmentBookingService to get available slots
      const availableSlots = await this.appointmentService.getAvailableSlots(
        data.clinicId,
        data.serviceType,
        session.language || 'french'
      );

      if (availableSlots.length === 0) {
        return {
          text: session.language === 'hausa' ? 
            'Babu lokutan da ake bukata. 1. Wani irin magani 0. Baya' :
            'Aucun créneau disponible. 1. Autre service 0. Retour',
          continueSession: true,
          inputType: 'menu' as const,
          validOptions: ['1', '0'],
          nextState: 'no_slots_available'
        };
      }

      // Use Epic 1 USSDMenuService to generate slot menu
      return await this.menuService.generateSlotMenu(session, availableSlots);

    } catch (error) {
      console.error('Error loading available slots:', error);
      return await this.menuService.generateErrorMenu(session, 'system_error');
    }
  }

  /**
   * Handles appointment booking using Epic 1 services.
   * 
   * @private
   */
  private async handleAppointmentBooking(session: any, bookingData: any) {
    try {
      // Use Epic 1 PatientLookupService for patient identification
      let patient = await this.patientService.lookupByPhoneNumber(
        session.phoneNumber,
        session.language || 'french'
      );

      // Register new patient if needed
      if (!patient) {
        // This would typically collect patient name first, but for simplicity:
        const patientName = session.patientName || `Patient ${session.phoneNumber.slice(-4)}`;
        
        patient = await this.patientService.registerNewPatient({
          name: patientName,
          phoneNumber: session.phoneNumber,
          preferredLanguage: session.language || 'french'
        });
      }

      // Use Epic 1 AppointmentBookingService to book appointment
      const bookingResult = await this.appointmentService.bookAppointment({
        phoneNumber: session.phoneNumber,
        clinicId: bookingData.clinicId,
        serviceType: bookingData.serviceType,
        slotId: bookingData.slotId,
        patientInfo: {
          name: patient.name,
          isNewPatient: patient.isNewPatient,
          preferredLanguage: patient.preferredLanguage
        },
        sessionId: session.sessionId
      });

      if (bookingResult.success) {
        // Use Epic 1 USSDMenuService to generate success message
        return await this.menuService.generateSuccessMenu(
          session,
          bookingResult.confirmationNumber!
        );
      } else {
        return await this.menuService.generateErrorMenu(session, 'system_error');
      }

    } catch (error) {
      console.error('Error booking appointment:', error);
      return await this.menuService.generateErrorMenu(session, 'system_error');
    }
  }

  /**
   * Handles account info display.
   * 
   * @private
   */
  private async handleAccountInfo(session: any) {
    try {
      const patient = await this.patientService.lookupByPhoneNumber(
        session.phoneNumber,
        session.language || 'french'
      );

      if (!patient) {
        return {
          text: session.language === 'hausa' ? 
            'Ba a samu bayanan mai amfani ba. 1. Yi rijista 0. Baya' :
            'Aucune information trouvée. 1. S\'inscrire 0. Retour',
          continueSession: true,
          inputType: 'menu' as const,
          validOptions: ['1', '0'],
          nextState: 'no_patient_found'
        };
      }

      const accountInfo = session.language === 'hausa' ? 
        `Bayanan ka:\nSuna: ${patient.name}\nHarshe: ${patient.preferredLanguage === 'hausa' ? 'Hausa' : 'Faransanci'}\nAlƙawarai: ${patient.upcomingAppointments}\n0. Baya` :
        `Vos informations:\nNom: ${patient.name}\nLangue: ${patient.preferredLanguage === 'hausa' ? 'Hausa' : 'Français'}\nRDV: ${patient.upcomingAppointments}\n0. Retour`;

      return {
        text: accountInfo,
        continueSession: true,
        inputType: 'menu' as const,
        validOptions: ['0'],
        nextState: 'account_info_displayed'
      };

    } catch (error) {
      console.error('Error loading account info:', error);
      return await this.menuService.generateErrorMenu(session, 'system_error');
    }
        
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
      stepsCompleted: session.menuHistory.length,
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

  // Additional private methods would be implemented for:
  // - handlePatientLookup()
  // - handleClinicSelection() 
  // - handleDateSelection()
  // - handleTimeSelection()
  // - handleAppointmentConfirmation()
  // - handlePaymentSelection()
  // - handleCheckAppointments()
  // - handleCancelAppointment()
}