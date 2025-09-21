/**
 * USSD-related types for SahaCare Niger Healthcare Platform.
 * 
 * Defines USSD session management interfaces, menu navigation types,
 * and Niger telecom integration with cultural language support and
 * <2 second response time optimization for 2G networks.
 * 
 * @fileoverview USSD session types with Niger telecom integration
 * @version 1.0.0
 * @since 2025-08-25
 * @compliance Niger telecom USSD protocol standards
 * @security USSD sessions require secure state management and validation
 * @performance <2 second response time requirement for 2G network optimization
 */

/**
 * USSD session context for Niger telecom integration.
 * 
 * Manages stateful USSD conversations with 45-second timeout handling,
 * bilingual menu navigation, and appointment booking workflows optimized
 * for Niger's 2G network infrastructure.
 * 
 * @interface USSDSession
 */
export interface USSDSession {
  /** Unique session identifier from Niger telecom gateway */
  sessionId: string;
  
  /** Patient phone number in +227XXXXXXXX format */
  phoneNumber: string;
  
  /** Detected or selected language for session */
  language: 'hausa' | 'french';
  
  /** Current menu state in USSD flow */
  currentMenu: USSDMenuState;
  
  /** Session creation timestamp */
  createdAt: Date;
  
  /** Last interaction timestamp for timeout management */
  lastInteractionAt: Date;
  
  /** Session data context for multi-step workflows */
  sessionData: USSDSessionData;
  
  /** Whether session is still active */
  isActive: boolean;
  
  /** Session completion status */
  status: USSDSessionStatus;
  
  /** Associated patient ID if authenticated */
  patientId?: string;
  
  /** Current step in appointment booking workflow */
  currentStep?: AppointmentBookingStep;
  
  /** Menu navigation history */
  navigationHistory: USSDMenuState[];
}

/**
 * USSD session status enumeration.
 */
export enum USSDSessionStatus {
  /** Session is active and awaiting user input */
  ACTIVE = 'active',
  
  /** Session completed successfully */
  COMPLETED = 'completed',
  
  /** Session timed out (45 second limit) */
  TIMED_OUT = 'timed_out',
  
  /** Session terminated by user */
  TERMINATED = 'terminated',
  
  /** Session failed due to error */
  FAILED = 'failed'
}

/**
 * USSD menu states for navigation flow.
 * 
 * Hierarchical menu structure supporting bilingual healthcare
 * appointment booking and patient information management.
 */
export enum USSDMenuState {
  /** Main menu - language selection and primary options */
  MAIN_MENU = 'main_menu',
  
  /** Language selection menu */
  LANGUAGE_SELECTION = 'language_selection',
  
  /** Patient registration workflow */
  PATIENT_REGISTRATION = 'patient_registration',
  
  /** Patient authentication */
  PATIENT_AUTH = 'patient_auth',
  
  /** Appointment booking main menu */
  APPOINTMENT_BOOKING = 'appointment_booking',
  
  /** Clinic selection menu */
  CLINIC_SELECTION = 'clinic_selection',
  
  /** Service type selection */
  SERVICE_SELECTION = 'service_selection',
  
  /** Date selection for appointment */
  DATE_SELECTION = 'date_selection',
  
  /** Time slot selection */
  TIME_SELECTION = 'time_selection',
  
  /** Appointment confirmation */
  APPOINTMENT_CONFIRMATION = 'appointment_confirmation',
  
  /** Payment method selection */
  PAYMENT_SELECTION = 'payment_selection',

  /** Deposit amount selection for mobile money */
  DEPOSIT_AMOUNT_SELECTION = 'deposit_amount_selection',

  /** Payment processing and confirmation */
  PAYMENT_PROCESSING = 'payment_processing',

  /** Existing appointments management */
  MANAGE_APPOINTMENTS = 'manage_appointments',

  /** View list of patient's appointments */
  APPOINTMENT_LIST = 'appointment_list',

  /** Select appointment for modification */
  APPOINTMENT_SELECTION = 'appointment_selection',

  /** Choose modification action (reschedule/cancel/view) */
  APPOINTMENT_ACTION = 'appointment_action',

  /** Reschedule appointment - date selection */
  RESCHEDULE_DATE = 'reschedule_date',

  /** Reschedule appointment - time selection */
  RESCHEDULE_TIME = 'reschedule_time',

  /** Confirm appointment reschedule */
  RESCHEDULE_CONFIRMATION = 'reschedule_confirmation',

  /** Confirm appointment cancellation */
  CANCEL_CONFIRMATION = 'cancel_confirmation',

  /** Patient profile management */
  PROFILE_MANAGEMENT = 'profile_management',

  /** Help and support menu */
  HELP_SUPPORT = 'help_support',

  /** Session termination confirmation */
  SESSION_END = 'session_end'
}

/**
 * Appointment booking workflow steps.
 * 
 * Sequential steps in USSD appointment booking process with
 * validation and confirmation requirements.
 */
export enum AppointmentBookingStep {
  /** Patient authentication or registration */
  AUTHENTICATION = 'authentication',
  
  /** Select healthcare clinic */
  CLINIC_SELECTION = 'clinic_selection',
  
  /** Select type of healthcare service */
  SERVICE_SELECTION = 'service_selection',
  
  /** Select appointment date */
  DATE_SELECTION = 'date_selection',
  
  /** Select available time slot */
  TIME_SELECTION = 'time_selection',
  
  /** Confirm appointment details */
  CONFIRMATION = 'confirmation',
  
  /** Process payment if required */
  PAYMENT = 'payment',
  
  /** Final booking confirmation */
  COMPLETION = 'completion'
}

/**
 * USSD session data context for workflow state.
 * 
 * Temporary data storage for multi-step USSD workflows with
 * appointment booking information and user selections.
 */
export interface USSDSessionData {
  /** Selected clinic for appointment */
  selectedClinicId?: string;
  
  /** Selected healthcare service type */
  selectedServiceType?: string;
  
  /** Selected appointment date */
  selectedDate?: string; // Format: YYYY-MM-DD
  
  /** Selected time slot */
  selectedTimeSlot?: string; // Format: HH:mm
  
  /** Patient registration data */
  registrationData?: PatientRegistrationData;
  
  /** Appointment confirmation details */
  appointmentDetails?: AppointmentDetails;
  
  /** Payment information */
  paymentData?: PaymentData;
  
  /** User input validation errors */
  validationErrors?: string[];
  
  /** Current menu page for pagination */
  currentPage?: number;
  
  /** Items per page for list displays */
  itemsPerPage?: number;
  
  /** Selected mobile money payment provider */
  selectedPaymentProvider?: 'airtel' | 'moov';

  /** Selected deposit amount for mobile money pre-authorization */
  selectedDepositAmount?: number;

  /** Selected deposit percentage (25%, 50%, 100%) */
  selectedDepositPercentage?: number;

  /** Payment transaction ID from mobile money provider */
  paymentTransactionId?: string;

  /** Selected appointment for modification */
  selectedAppointment?: any;

  /** Reschedule data */
  rescheduleData?: {
    selectedDate?: string;
    selectedTime?: string;
  };

  /** Authenticated patient information */
  authenticatedPatient?: any;
}

/**
 * Patient registration data from USSD input.
 */
export interface PatientRegistrationData {
  /** Patient first name */
  firstName?: string;
  
  /** Patient last name */
  lastName?: string;
  
  /** Date of birth input */
  dateOfBirth?: string;
  
  /** Emergency contact number */
  emergencyContact?: string;
  
  /** Data retention consent */
  dataRetentionConsent?: boolean;
  
  /** Preferred clinic selection */
  preferredClinicId?: string;
}

/**
 * Appointment confirmation details.
 */
export interface AppointmentDetails {
  /** Appointment unique identifier */
  id?: string;

  /** Patient identifier */
  patientId: string;
  
  /** Clinic identifier */
  clinicId: string;
  
  /** Service type */
  serviceType: string;
  
  /** Appointment date */
  date: string;
  
  /** Appointment time */
  time: string;
  
  /** Estimated cost if applicable */
  estimatedCost?: number;
  
  /** Payment required flag */
  paymentRequired: boolean;
}

/**
 * Mobile money payment data.
 */
export interface PaymentData {
  /** Payment amount in XOF */
  amount: number;
  
  /** Selected payment provider */
  provider: 'airtel_money' | 'moov_money';
  
  /** Payment reference number */
  referenceNumber?: string;
  
  /** Payment status */
  status: 'pending' | 'completed' | 'failed';
}

/**
 * USSD menu item definition.
 * 
 * Defines individual menu options with multilingual text
 * and navigation actions for USSD interface generation.
 */
export interface USSDMenuItem {
  /** Menu item identifier */
  id: string;
  
  /** Display text in Hausa */
  textHausa: string;
  
  /** Display text in French */
  textFrench: string;
  
  /** User input option number */
  optionNumber: number;
  
  /** Target menu state when selected */
  targetMenu?: USSDMenuState;
  
  /** Action to execute when selected */
  action?: USSDMenuAction;
  
  /** Whether item is currently available */
  isEnabled: boolean;
  
  /** Item display order */
  sortOrder: number;
}

/**
 * USSD menu actions for user selections.
 */
export enum USSDMenuAction {
  /** Navigate to different menu */
  NAVIGATE = 'navigate',
  
  /** Set language preference */
  SET_LANGUAGE = 'set_language',
  
  /** Start patient registration */
  START_REGISTRATION = 'start_registration',
  
  /** Authenticate existing patient */
  AUTHENTICATE_PATIENT = 'authenticate_patient',
  
  /** Select clinic for appointment */
  SELECT_CLINIC = 'select_clinic',
  
  /** Select healthcare service */
  SELECT_SERVICE = 'select_service',
  
  /** Select appointment date */
  SELECT_DATE = 'select_date',
  
  /** Select time slot */
  SELECT_TIME_SLOT = 'select_time_slot',
  
  /** Confirm appointment booking */
  CONFIRM_APPOINTMENT = 'confirm_appointment',
  
  /** Process payment */
  PROCESS_PAYMENT = 'process_payment',
  
  /** Terminate USSD session */
  END_SESSION = 'end_session',
  
  /** Return to previous menu */
  GO_BACK = 'go_back'
}

/**
 * USSD response message with formatting.
 * 
 * Response interface for Niger telecom USSD gateway with
 * character optimization for 2G network constraints.
 */
export interface USSDResponse {
  /** Session identifier (optional for ended sessions) */
  sessionId?: string;
  
  /** Response message text */
  message: string;
  
  /** Response type */
  type: USSDResponseType;
  
  /** Whether session should continue */
  continueSession: boolean;
  
  /** Message character count for optimization */
  characterCount: number;
  
  /** Expected user input format */
  expectedInputFormat?: USSDInputFormat;
  
  /** Menu options if applicable */
  menuOptions?: USSDMenuItem[];
}

/**
 * USSD response types.
 */
export enum USSDResponseType {
  /** Menu with selectable options */
  MENU = 'menu',
  
  /** Input request from user */
  INPUT_REQUEST = 'input_request',
  
  /** Information display */
  INFORMATION = 'information',
  
  /** Confirmation message */
  CONFIRMATION = 'confirmation',
  
  /** Error message */
  ERROR = 'error',
  
  /** Session termination message */
  TERMINATION = 'termination'
}

/**
 * Expected user input format validation.
 */
export interface USSDInputFormat {
  /** Input type expected */
  type: USSDInputType;
  
  /** Minimum input length */
  minLength?: number;
  
  /** Maximum input length */
  maxLength?: number;
  
  /** Regular expression pattern */
  pattern?: string;
  
  /** Valid option numbers for menu */
  validOptions?: number[];
  
  /** Input validation error message */
  errorMessage?: string;
}

/**
 * USSD user input types.
 */
export enum USSDInputType {
  /** Numeric menu selection */
  MENU_SELECTION = 'menu_selection',
  
  /** Text input */
  TEXT = 'text',
  
  /** Phone number input */
  PHONE_NUMBER = 'phone_number',
  
  /** Date input (DD/MM/YYYY) */
  DATE = 'date',
  
  /** Yes/No confirmation */
  CONFIRMATION = 'confirmation',
  
  /** Numeric input only */
  NUMERIC = 'numeric'
}

/**
 * USSD analytics and performance metrics.
 * 
 * Tracking interface for USSD session performance and user
 * behavior analytics optimized for Niger healthcare context.
 */
export interface USSDSessionMetrics {
  /** Session identifier */
  sessionId: string;
  
  /** Total session duration in seconds */
  sessionDurationSeconds: number;
  
  /** Number of menu interactions */
  menuInteractions: number;
  
  /** Response time measurements */
  responseTimesMs: number[];
  
  /** Whether appointment was successfully booked */
  appointmentCompleted: boolean;
  
  /** Session language used */
  languageUsed: 'hausa' | 'french';
  
  /** Network performance indicators */
  networkMetrics: USSDNetworkMetrics;
  
  /** User experience indicators */
  userExperienceMetrics: USSDUserExperienceMetrics;
}

/**
 * USSD network performance metrics.
 */
export interface USSDNetworkMetrics {
  /** Average response time in milliseconds */
  averageResponseTimeMs: number;
  
  /** Maximum response time in milliseconds */
  maxResponseTimeMs: number;
  
  /** Network timeout occurrences */
  timeoutCount: number;
  
  /** Connection retry count */
  retryCount: number;
  
  /** Network provider */
  networkProvider: 'airtel' | 'orange' | 'moov';
}

/**
 * USSD user experience metrics.
 */
export interface USSDUserExperienceMetrics {
  /** Number of navigation errors */
  navigationErrors: number;
  
  /** Number of input validation failures */
  validationFailures: number;
  
  /** Menu depth reached */
  maxMenuDepth: number;
  
  /** Whether user reached completion */
  completedSuccessfully: boolean;
  
  /** Exit point if session was abandoned */
  exitPoint?: USSDMenuState;
  
  /** Session abandonment reason */
  abandonmentReason?: 'timeout' | 'user_termination' | 'system_error';
}