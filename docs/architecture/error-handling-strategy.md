# Error Handling Strategy

Define unified error handling across SahaCare's fullstack system to ensure consistent user experience, comprehensive logging, and graceful degradation across USSD, mobile money, and clinic workflows.

## **Unified Error Response Format**

```typescript
// Standardized error format across all SahaCare services
export interface SahaCareApiError {
  error: {
    code: string;                    // Machine-readable error identifier
    message: string;                 // Human-readable message in user's language
    details?: Record<string, any>;   // Additional context for debugging
    timestamp: string;               // ISO timestamp
    requestId: string;               // Unique request identifier for tracing
    service: string;                 // Originating service name
    severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
    userAction?: string;             // Suggested user action
    retryable: boolean;              // Whether the operation can be retried
    complianceFlags?: {
      patientDataInvolved: boolean;
      auditRequired: boolean;
      regulatoryNotificationRequired: boolean;
    };
  };
}

// Localized error messages for Niger users
export class SahaCareErrorHandler {
  private readonly errorMessages = {
    hausa: {
      'USSD_SESSION_TIMEOUT': 'Lokacin taɗi ya ƙare. Ka sake gwadawa.',
      'PAYMENT_FAILED': 'Biyan kuɗi ya kasa. Ka duba asusun wayar ka.',
      'APPOINTMENT_CONFLICT': 'Lokacin da ka zaɓa ya riga ya cika. Ka zaɓi wani lokaci.',
      'PATIENT_NOT_FOUND': 'Ba mu samun bayanan majiyyaci ba.',
      'CLINIC_OFFLINE': 'Asibitin baya kan layi yanzu. Ka sake gwadawa.',
      'SYSTEM_MAINTENANCE': 'Muna gyara tsarin. Ka sake gwadawa bayan ɗan lokaci.'
    },
    french: {
      'USSD_SESSION_TIMEOUT': 'Session USSD expirée. Veuillez réessayer.',
      'PAYMENT_FAILED': 'Paiement échoué. Vérifiez votre solde mobile money.',
      'APPOINTMENT_CONFLICT': 'Créneau sélectionné déjà pris. Choisissez un autre.',
      'PATIENT_NOT_FOUND': 'Données patient non trouvées.',
      'CLINIC_OFFLINE': 'Clinique hors ligne actuellement. Réessayez plus tard.',
      'SYSTEM_MAINTENANCE': 'Maintenance système. Réessayez dans quelques minutes.'
    }
  };

  // Generate localized error response
  formatError(
    code: string,
    details: any,
    language: 'hausa' | 'french',
    requestId: string,
    service: string
  ): SahaCareApiError {
    const message = this.errorMessages[language][code] || 
                   this.errorMessages['french'][code] || 
                   'Une erreur est survenue';

    return {
      error: {
        code,
        message,
        details: this.sanitizeDetails(details),
        timestamp: new Date().toISOString(),
        requestId,
        service,
        severity: this.determineSeverity(code),
        userAction: this.getUserAction(code, language),
        retryable: this.isRetryable(code),
        complianceFlags: this.getComplianceFlags(code, details)
      }
    };
  }

  private determineSeverity(code: string): 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL' {
    const severityMap: Record<string, 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL'> = {
      'USSD_SESSION_TIMEOUT': 'LOW',
      'PAYMENT_FAILED': 'HIGH',
      'APPOINTMENT_CONFLICT': 'MEDIUM',
      'PATIENT_NOT_FOUND': 'MEDIUM',
      'CLINIC_OFFLINE': 'HIGH',
      'SYSTEM_MAINTENANCE': 'CRITICAL',
      'DATABASE_CONNECTION_LOST': 'CRITICAL',
      'MOBILE_MONEY_API_DOWN': 'CRITICAL'
    };
    return severityMap[code] || 'MEDIUM';
  }

  private getUserAction(code: string, language: 'hausa' | 'french'): string {
    const actions = {
      hausa: {
        'USSD_SESSION_TIMEOUT': 'Ka danna *99# ka sake farawa',
        'PAYMENT_FAILED': 'Ka duba asusun wayar ka ka sake gwadawa',
        'APPOINTMENT_CONFLICT': 'Ka zaɓi wani lokaci',
        'CLINIC_OFFLINE': 'Ka sake gwadawa bayan minti 30'
      },
      french: {
        'USSD_SESSION_TIMEOUT': 'Composez *99# pour recommencer',
        'PAYMENT_FAILED': 'Vérifiez votre solde et réessayez',
        'APPOINTMENT_CONFLICT': 'Sélectionnez un autre créneau',
        'CLINIC_OFFLINE': 'Réessayez dans 30 minutes'
      }
    };
    return actions[language][code] || '';
  }
}
```

## **USSD-Specific Error Handling**

```typescript
// USSD error handling optimized for Niger telecom constraints
export class USSDErrorHandler {
  private readonly maxRetries = 2;
  private readonly retryDelayMs = 1000;

  // Handle USSD session errors with automatic recovery
  async handleUSSDError(
    error: Error,
    sessionId: string,
    phoneNumber: string,
    currentStep: string,
    language: 'hausa' | 'french'
  ): Promise<{
    shouldRetry: boolean;
    userMessage: string;
    fallbackToSMS: boolean;
    sessionRecoverable: boolean;
  }> {
    const errorCode = this.classifyUSSDError(error);
    
    switch (errorCode) {
      case 'NETWORK_TIMEOUT':
        // Common in Niger - attempt session recovery
        const recovered = await this.attemptSessionRecovery(sessionId, phoneNumber);
        return {
          shouldRetry: !recovered,
          userMessage: this.getTimeoutMessage(language),
          fallbackToSMS: !recovered,
          sessionRecoverable: recovered
        };

      case 'CARRIER_OVERLOAD':
        // Niger network congestion - immediate SMS fallback
        await this.sendSMSFallback(phoneNumber, currentStep, language);
        return {
          shouldRetry: false,
          userMessage: this.getOverloadMessage(language),
          fallbackToSMS: true,
          sessionRecoverable: false
        };

      case 'INVALID_INPUT':
        // User input error - show guidance
        return {
          shouldRetry: true,
          userMessage: this.getInputGuidanceMessage(currentStep, language),
          fallbackToSMS: false,
          sessionRecoverable: true
        };

      case 'SESSION_EXPIRED':
        // Session timeout - offer restart
        return {
          shouldRetry: false,
          userMessage: this.getRestartMessage(language),
          fallbackToSMS: true,
          sessionRecoverable: false
        };

      default:
        // Unknown error - graceful fallback
        await this.logUnknownUSSDError(error, sessionId, phoneNumber);
        return {
          shouldRetry: false,
          userMessage: this.getGenericErrorMessage(language),
          fallbackToSMS: true,
          sessionRecoverable: false
        };
    }
  }

  // SMS fallback for failed USSD sessions
  private async sendSMSFallback(
    phoneNumber: string,
    currentStep: string,
    language: 'hausa' | 'french'
  ): Promise<void> {
    const fallbackMessages = {
      hausa: {
        'clinic_selection': 'USSD ya kasa. Ka tura SMS zuwa 12345 da sunan asibitin da kake so.',
        'appointment_booking': 'USSD ya kasa. Ka kira 0800-SAHACARE don kammala appointment.'
      },
      french: {
        'clinic_selection': 'USSD échoué. Envoyez SMS au 12345 avec le nom de la clinique.',
        'appointment_booking': 'USSD échoué. Appelez 0800-SAHACARE pour finaliser le RDV.'
      }
    };

    const message = fallbackMessages[language][currentStep] || 
                   fallbackMessages['french']['appointment_booking'];

    await this.smsService.sendFallbackMessage({
      phoneNumber,
      message,
      messageType: 'ussd_fallback',
      language,
      priority: 'high'
    });
  }
}
```

## **Mobile Money Error Handling**

```typescript
// Mobile money payment error handling with provider-specific logic
export class MobileMoneyErrorHandler {
  // Handle mobile money API errors with automatic retries
  async handlePaymentError(
    error: any,
    provider: 'airtel' | 'moov',
    transactionId: string,
    phoneNumber: string,
    amount: number
  ): Promise<{
    shouldRetry: boolean;
    retryDelay: number;
    userNotification: string;
    requiresManualIntervention: boolean;
    complianceReporting: boolean;
  }> {
    const providerError = this.parseProviderError(error, provider);
    
    switch (providerError.code) {
      case 'INSUFFICIENT_BALANCE':
        // Common error - notify user, don't retry
        await this.notifyInsufficientBalance(phoneNumber, amount);
        return {
          shouldRetry: false,
          retryDelay: 0,
          userNotification: 'insufficient_balance',
          requiresManualIntervention: false,
          complianceReporting: false
        };

      case 'PROVIDER_MAINTENANCE':
        // API maintenance - retry with exponential backoff
        const retryDelay = this.calculateBackoffDelay(transactionId);
        await this.schedulePaymentRetry(transactionId, retryDelay);
        return {
          shouldRetry: true,
          retryDelay,
          userNotification: 'provider_maintenance',
          requiresManualIntervention: false,
          complianceReporting: false
        };

      case 'TRANSACTION_LIMIT_EXCEEDED':
        // Daily/monthly limits - requires compliance reporting
        await this.reportTransactionLimitIssue(transactionId, phoneNumber, amount);
        return {
          shouldRetry: false,
          retryDelay: 0,
          userNotification: 'transaction_limit',
          requiresManualIntervention: true,
          complianceReporting: true
        };

      case 'FRAUDULENT_ACTIVITY_SUSPECTED':
        // High-risk transaction flagged
        await this.initiateSecurityReview(transactionId, phoneNumber);
        return {
          shouldRetry: false,
          retryDelay: 0,
          userNotification: 'security_review',
          requiresManualIntervention: true,
          complianceReporting: true
        };

      case 'NETWORK_TIMEOUT':
        // Niger network issues - retry with status check
        const statusCheck = await this.checkTransactionStatus(transactionId, provider);
        if (statusCheck.isProcessing) {
          return {
            shouldRetry: false,
            retryDelay: 30000, // Wait 30 seconds for processing
            userNotification: 'processing_wait',
            requiresManualIntervention: false,
            complianceReporting: false
          };
        }
        return {
          shouldRetry: true,
          retryDelay: 5000,
          userNotification: 'network_retry',
          requiresManualIntervention: false,
          complianceReporting: false
        };

      default:
        // Unknown provider error - manual investigation needed
        await this.escalateUnknownPaymentError(error, provider, transactionId);
        return {
          shouldRetry: false,
          retryDelay: 0,
          userNotification: 'payment_error',
          requiresManualIntervention: true,
          complianceReporting: true
        };
    }
  }

  // Provider-specific error parsing
  private parseProviderError(error: any, provider: 'airtel' | 'moov'): {
    code: string;
    message: string;
    retryable: boolean;
  } {
    if (provider === 'airtel') {
      return this.parseAirtelError(error);
    } else {
      return this.parseMoovError(error);
    }
  }

  private parseAirtelError(error: any): { code: string; message: string; retryable: boolean } {
    const airtelErrorMap: Record<string, { code: string; retryable: boolean }> = {
      'DP00800001003': { code: 'INSUFFICIENT_BALANCE', retryable: false },
      'DP00800001002': { code: 'INVALID_PIN', retryable: false },
      'DP00800001006': { code: 'TRANSACTION_LIMIT_EXCEEDED', retryable: false },
      'DP00800001001': { code: 'ACCOUNT_BLOCKED', retryable: false },
      'DP00800001999': { code: 'PROVIDER_MAINTENANCE', retryable: true }
    };

    const airtelCode = error.response?.data?.status?.code;
    const mapped = airtelErrorMap[airtelCode];
    
    return {
      code: mapped?.code || 'UNKNOWN_AIRTEL_ERROR',
      message: error.response?.data?.status?.message || error.message,
      retryable: mapped?.retryable || false
    };
  }
}
```

## **Clinic Dashboard Error Handling**

```typescript
// Offline-capable error handling for clinic dashboard
export class ClinicDashboardErrorHandler {
  // Handle clinic dashboard errors with offline support
  async handleDashboardError(
    error: Error,
    operation: string,
    offlineCapable: boolean,
    clinicId: string
  ): Promise<{
    showToUser: boolean;
    message: string;
    storeForOffline: boolean;
    degradedMode: boolean;
    retryWhenOnline: boolean;
  }> {
    const errorType = this.classifyDashboardError(error);
    
    switch (errorType) {
      case 'NETWORK_DISCONNECTED':
        if (offlineCapable) {
          // Switch to offline mode gracefully
          await this.switchToOfflineMode(clinicId);
          return {
            showToUser: true,
            message: 'Switching to offline mode. Changes will sync when connection restored.',
            storeForOffline: true,
            degradedMode: true,
            retryWhenOnline: true
          };
        }
        return {
          showToUser: true,
          message: 'Network connection lost. Please check your internet connection.',
          storeForOffline: false,
          degradedMode: false,
          retryWhenOnline: true
        };

      case 'API_SERVER_DOWN':
        // Backend service unavailable - attempt graceful degradation
        const cacheData = await this.loadFromCache(operation, clinicId);
        return {
          showToUser: true,
          message: 'Using cached data. Some features may be limited.',
          storeForOffline: false,
          degradedMode: true,
          retryWhenOnline: true
        };

      case 'AUTHORIZATION_EXPIRED':
        // JWT token expired - redirect to login
        await this.initiateReauthentication();
        return {
          showToUser: true,
          message: 'Session expired. Please log in again.',
          storeForOffline: false,
          degradedMode: false,
          retryWhenOnline: false
        };

      case 'PATIENT_DATA_CONFLICT':
        // Data conflict during sync - manual resolution required
        await this.flagDataConflict(operation, clinicId);
        return {
          showToUser: true,
          message: 'Data conflict detected. Please resolve conflicts before continuing.',
          storeForOffline: false,
          degradedMode: true,
          retryWhenOnline: false
        };

      default:
        // Unknown error - log for investigation
        await this.logDashboardError(error, operation, clinicId);
        return {
          showToUser: true,
          message: 'An unexpected error occurred. Please try again.',
          storeForOffline: false,
          degradedMode: false,
          retryWhenOnline: true
        };
    }
  }

  // Power outage detection and handling
  async handlePowerOutage(clinicId: string): Promise<void> {
    // Detect power outage through network connectivity loss patterns
    const isPowerOutage = await this.detectPowerOutagePattern();
    
    if (isPowerOutage) {
      // Prepare for extended offline operation
      await this.prepareExtendedOfflineMode(clinicId);
      
      // Cache critical data locally
      await this.cacheEssentialData(clinicId);
      
      // Enable emergency print mode
      await this.enableEmergencyPrintMode();
      
      // Notify staff about power outage procedures
      this.notifyPowerOutageProcedures();
    }
  }
}
```

## **Error Flow Diagram**

```mermaid
sequenceDiagram
    participant U as User/Patient
    participant CD as Communication Domain
    participant AD as Appointment Domain
    participant PD as Payment Domain
    participant EH as Error Handler
    participant SMS as SMS Gateway
    participant LOG as Audit Logger

    U->>CD: USSD Request
    CD->>AD: Get appointment slots
    
    AD-->>CD: Database timeout error
    CD->>EH: Handle database error
    
    EH->>EH: Classify error severity
    EH->>LOG: Log error with compliance flags
    
    alt Retryable Error
        EH->>AD: Retry with backoff
        AD->>CD: Success response
        CD->>U: Continue USSD flow
    else Non-retryable Error
        EH->>SMS: Send SMS fallback
        EH->>CD: Return graceful error
        CD->>U: "Using SMS fallback..."
        SMS->>U: SMS with booking instructions
    end
    
    Note over EH,LOG: All errors logged for<br/>healthcare compliance
```

**Error Handling Strategy Summary:**
- **Unified Error Format**: Consistent error structure across all services with localized messages (Hausa/French)
- **USSD Recovery**: Automatic session recovery and SMS fallback for Niger network challenges
- **Mobile Money Resilience**: Provider-specific error handling with fraud detection and compliance reporting
- **Offline Dashboard Support**: Graceful degradation with local caching and sync capabilities
- **Cultural Awareness**: Error messages and recovery procedures adapted to Niger's user expectations

**Detailed Rationale**: This error handling strategy ensures SahaCare provides reliable service despite Niger's infrastructure challenges. The unified approach maintains consistency across all user touchpoints while the specialized handlers address the unique constraints of USSD networks, mobile money systems, and intermittent power supply. The comprehensive logging supports both debugging and healthcare compliance requirements.