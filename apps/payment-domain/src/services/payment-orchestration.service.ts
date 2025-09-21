// Payment Orchestration Service for SahaCare Niger Mobile Money Integration
// Coordinates Airtel Money and Moov Money pre-authorization workflows

import { AirtelMoneyService } from './airtel-money.service';
import { MoovMoneyService } from './moov-money.service';

export interface PaymentRequest {
  appointmentId: string;
  patientId: string;
  amount: number;
  currency: 'XOF'; // West African CFA Franc
  provider: 'airtel' | 'moov';
  phoneNumber: string;
  consultationFee: number;
  depositPercentage: 25 | 50 | 100;
  language: 'hausa' | 'french';
}

export interface PreAuthorizationResponse {
  success: boolean;
  transactionId: string;
  providerTransactionId?: string;
  holdAmount: number;
  expirationTime: Date;
  status: 'pending' | 'authorized' | 'failed' | 'expired';
  message: string;
  messageHausa?: string;
  messageFrench?: string;
  fallbackAllowed: boolean;
}

export interface PaymentProvider {
  name: 'airtel' | 'moov';
  isAvailable(): Promise<boolean>;
  preAuthorize(request: PaymentRequest): Promise<PreAuthorizationResponse>;
  checkStatus(transactionId: string): Promise<'pending' | 'authorized' | 'failed' | 'expired'>;
  releaseHold(transactionId: string): Promise<boolean>;
  capturePayment(transactionId: string, amount: number): Promise<boolean>;
}

export class PaymentOrchestrationService {
  private static instance: PaymentOrchestrationService;
  private airtelService: AirtelMoneyService;
  private moovService: MoovMoneyService;
  private providers: Map<string, PaymentProvider>;

  constructor() {
    this.airtelService = new AirtelMoneyService();
    this.moovService = new MoovMoneyService();
    
    this.providers = new Map();
    this.providers.set('airtel', this.airtelService);
    this.providers.set('moov', this.moovService);
  }

  /**
   * Get singleton instance of PaymentOrchestrationService
   */
  static getInstance(): PaymentOrchestrationService {
    if (!PaymentOrchestrationService.instance) {
      PaymentOrchestrationService.instance = new PaymentOrchestrationService();
    }
    return PaymentOrchestrationService.instance;
  }

  /**
   * Main orchestration method for pre-authorization holds
   * Implements AC: 1, 4, 6 from Story 4.1
   */
  async processPreAuthorization(request: PaymentRequest): Promise<PreAuthorizationResponse> {
    console.log(`Processing pre-authorization for appointment ${request.appointmentId} via ${request.provider}`);
    
    try {
      // Validate request
      this.validatePaymentRequest(request);
      
      // Calculate exact hold amount
      const holdAmount = this.calculateHoldAmount(request.consultationFee, request.depositPercentage);
      const updatedRequest = { ...request, amount: holdAmount };
      
      // Get provider service
      const provider = this.providers.get(request.provider);
      if (!provider) {
        throw new Error(`Unsupported payment provider: ${request.provider}`);
      }

      // Check provider availability
      const isAvailable = await provider.isAvailable();
      if (!isAvailable) {
        return this.createFailureResponse(
          request,
          'Provider temporarily unavailable',
          true // Allow fallback to appointment without payment
        );
      }

      // Attempt pre-authorization
      const result = await provider.preAuthorize(updatedRequest);
      
      // Log transaction for audit trail (AC: 7)
      await this.logPaymentAttempt(request, result);
      
      return result;

    } catch (error) {
      console.error('Pre-authorization failed:', error);
      
      const errorResponse = this.createFailureResponse(
        request,
        'Payment processing failed',
        true // Always allow fallback for failed payments (AC: 6)
      );
      
      await this.logPaymentAttempt(request, errorResponse);
      return errorResponse;
    }
  }

  /**
   * Calculate deposit amount based on consultation fee and percentage
   * Implements AC: 2 from Story 4.1
   */
  private calculateHoldAmount(consultationFee: number, percentage: 25 | 50 | 100): number {
    const amount = Math.round(consultationFee * (percentage / 100));
    
    // Minimum deposit is 500 CFA (about $0.85)
    // Maximum deposit is 50,000 CFA (about $85)
    return Math.max(500, Math.min(50000, amount));
  }

  /**
   * Validate payment request structure and business rules
   */
  private validatePaymentRequest(request: PaymentRequest): void {
    if (!request.appointmentId) {
      throw new Error('Appointment ID is required');
    }
    
    if (!request.patientId) {
      throw new Error('Patient ID is required');
    }
    
    if (request.consultationFee < 1000 || request.consultationFee > 100000) {
      throw new Error('Invalid consultation fee amount');
    }
    
    if (![25, 50, 100].includes(request.depositPercentage)) {
      throw new Error('Invalid deposit percentage');
    }
    
    if (!this.isValidNigerPhoneNumber(request.phoneNumber)) {
      throw new Error('Invalid Niger phone number format');
    }
    
    if (!['airtel', 'moov'].includes(request.provider)) {
      throw new Error('Unsupported payment provider');
    }
  }

  /**
   * Validate Niger phone number format (+227XXXXXXXX)
   */
  private isValidNigerPhoneNumber(phoneNumber: string): boolean {
    const nigerPhoneRegex = /^\+227[0-9]{8}$/;
    return nigerPhoneRegex.test(phoneNumber);
  }

  /**
   * Create standardized failure response with bilingual messaging
   * Implements AC: 6 from Story 4.1
   */
  private createFailureResponse(
    request: PaymentRequest, 
    errorMessage: string, 
    fallbackAllowed: boolean = true
  ): PreAuthorizationResponse {
    const messages = this.getErrorMessages(request.language, errorMessage);
    
    return {
      success: false,
      transactionId: this.generateTransactionId(),
      holdAmount: 0,
      expirationTime: new Date(),
      status: 'failed',
      message: messages.primary,
      messageHausa: messages.hausa,
      messageFrench: messages.french,
      fallbackAllowed
    };
  }

  /**
   * Get bilingual error messages for payment failures
   */
  private getErrorMessages(language: 'hausa' | 'french', errorType: string): {
    primary: string;
    hausa: string;
    french: string;
  } {
    const errorMessages = {
      'Provider temporarily unavailable': {
        hausa: 'Sabis ɗin biyan kuɗi ba ya samuwa a yanzu. Za ka iya ci gaba da alƙawari.',
        french: 'Service de paiement temporairement indisponible. Vous pouvez continuer sans dépôt.'
      },
      'Payment processing failed': {
        hausa: 'Biyan kuɗi ya kasa. Za ka iya ci gaba da alƙawari.',
        french: 'Échec du traitement du paiement. Vous pouvez continuer sans dépôt.'
      },
      'Insufficient funds': {
        hausa: 'Babu isasshen kuɗi. Za ka iya ci gaba da alƙawari.',
        french: 'Fonds insuffisants. Vous pouvez continuer sans dépôt.'
      }
    };

    const messages = errorMessages[errorType as keyof typeof errorMessages] || errorMessages['Payment processing failed'];
    
    return {
      primary: language === 'hausa' ? messages.hausa : messages.french,
      hausa: messages.hausa,
      french: messages.french
    };
  }

  /**
   * Generate unique transaction ID for SahaCare system
   */
  private generateTransactionId(): string {
    const timestamp = Date.now().toString(36);
    const random = Math.random().toString(36).substring(2, 8);
    return `SC_${timestamp}_${random}`.toUpperCase();
  }

  /**
   * Log payment attempt for audit trail and customer service
   * Implements AC: 7 from Story 4.1
   */
  private async logPaymentAttempt(
    request: PaymentRequest, 
    response: PreAuthorizationResponse
  ): Promise<void> {
    try {
      const auditLog = {
        transactionId: response.transactionId,
        appointmentId: request.appointmentId,
        patientId: request.patientId,
        provider: request.provider,
        amount: response.holdAmount,
        currency: 'XOF',
        status: response.status,
        timestamp: new Date(),
        phoneNumber: this.maskPhoneNumber(request.phoneNumber),
        providerTransactionId: response.providerTransactionId,
        errorMessage: response.success ? null : response.message,
        userAgent: 'SahaCare-Mobile-Money-v1.0',
        ipAddress: '127.0.0.1', // TODO: Get from request context
        sessionId: `ussd_${request.appointmentId}`,
      };

      // TODO: Send to audit service
      console.log('Payment audit log:', JSON.stringify(auditLog, null, 2));
      
      // TODO: Send to payment analytics service
      await this.trackPaymentMetrics(request, response);
      
    } catch (error) {
      console.error('Failed to log payment attempt:', error);
      // Don't throw - logging failure shouldn't block payment flow
    }
  }

  /**
   * Mask phone number for logging (show last 4 digits only)
   */
  private maskPhoneNumber(phoneNumber: string): string {
    if (phoneNumber.length < 8) return phoneNumber;
    const visibleDigits = phoneNumber.slice(-4);
    const maskedPart = '*'.repeat(phoneNumber.length - 4);
    return maskedPart + visibleDigits;
  }

  /**
   * Track payment metrics for business intelligence
   */
  private async trackPaymentMetrics(
    request: PaymentRequest, 
    response: PreAuthorizationResponse
  ): Promise<void> {
    const metrics = {
      provider: request.provider,
      amount: response.holdAmount,
      depositPercentage: request.depositPercentage,
      success: response.success,
      responseTime: Date.now(), // TODO: Calculate actual response time
      language: request.language,
      fallbackUsed: !response.success && response.fallbackAllowed
    };

    // TODO: Send to analytics service
    console.log('Payment metrics:', metrics);
  }

  /**
   * Check payment status across all providers
   * Used for payment status polling and reconciliation
   */
  async checkPaymentStatus(transactionId: string, provider: 'airtel' | 'moov'): Promise<string> {
    try {
      const providerService = this.providers.get(provider);
      if (!providerService) {
        return 'failed';
      }

      return await providerService.checkStatus(transactionId);
    } catch (error) {
      console.error(`Failed to check payment status for ${transactionId}:`, error);
      return 'failed';
    }
  }

  /**
   * Release hold for cancelled appointments or expired transactions
   * Implements transparent refund policy from Story 4.2
   */
  async releaseHold(transactionId: string, provider: 'airtel' | 'moov', reason: string): Promise<boolean> {
    try {
      const providerService = this.providers.get(provider);
      if (!providerService) {
        console.error(`Provider ${provider} not found for hold release`);
        return false;
      }

      const released = await providerService.releaseHold(transactionId);
      
      // Log hold release for audit
      await this.logHoldRelease(transactionId, provider, reason, released);
      
      return released;
    } catch (error) {
      console.error(`Failed to release hold for ${transactionId}:`, error);
      return false;
    }
  }

  /**
   * Log hold release for audit compliance
   */
  private async logHoldRelease(
    transactionId: string, 
    provider: string, 
    reason: string, 
    success: boolean
  ): Promise<void> {
    const releaseLog = {
      transactionId,
      provider,
      reason,
      success,
      timestamp: new Date(),
      action: 'hold_release'
    };

    // TODO: Send to audit service
    console.log('Hold release audit log:', JSON.stringify(releaseLog, null, 2));
  }

  /**
   * Get payment summary for clinic dashboard
   * Shows deposit status for appointments
   */
  async getPaymentSummary(appointmentId: string): Promise<{
    hasDeposit: boolean;
    amount?: number;
    provider?: string;
    status?: string;
    transactionId?: string;
  }> {
    try {
      // TODO: Query payment database for appointment
      // For now, return mock data
      return {
        hasDeposit: false
      };
    } catch (error) {
      console.error(`Failed to get payment summary for appointment ${appointmentId}:`, error);
      return {
        hasDeposit: false
      };
    }
  }

  /**
   * Verify payment status and generate receipt for completed payments.
   * Implements Story 4.3: Payment Verification and Receipt Generation
   */
  async verifyPaymentAndGenerateReceipt(
    transactionId: string,
    appointmentData: {
      reference: string;
      clinicName: string;
      serviceType: string;
      scheduledDateTime: Date;
    },
    patientData: {
      name: string;
      phoneNumber: string;
      language: 'hausa' | 'french';
    }
  ): Promise<{
    success: boolean;
    verified: boolean;
    receipt?: any;
    error?: string;
  }> {
    try {
      console.log(`Verifying payment and generating receipt for transaction ${transactionId}`);

      // In a real implementation, this would:
      // 1. Query payment database for transaction details
      // 2. Call payment verification service
      // 3. Generate receipt if payment is verified
      // 4. Send receipt via SMS

      // Mock verification response for now
      const isVerified = Math.random() > 0.2; // 80% success rate for demo

      if (!isVerified) {
        return {
          success: false,
          verified: false,
          error: 'Payment verification failed or payment not found'
        };
      }

      // Mock receipt generation
      const receipt = {
        receiptId: `rcpt_${Date.now()}_${Math.random().toString(36).substring(2, 8)}`,
        receiptNumber: `SCR${Date.now().toString(36).toUpperCase()}${Math.random().toString(36).substring(2, 5).toUpperCase()}`,
        transactionId,
        verificationStatus: 'verified',
        generatedAt: new Date(),
        appointment: appointmentData,
        patient: {
          name: patientData.name,
          phoneNumber: this.maskPhoneNumber(patientData.phoneNumber),
          language: patientData.language
        }
      };

      console.log(`Receipt generated successfully: ${receipt.receiptNumber}`);

      return {
        success: true,
        verified: true,
        receipt
      };

    } catch (error) {
      console.error('Payment verification and receipt generation failed:', error);
      return {
        success: false,
        verified: false,
        error: error.message
      };
    }
  }

  /**
   * Get payment verification status for multiple transactions.
   */
  async getPaymentVerificationSummary(transactionIds: string[]): Promise<{
    totalTransactions: number;
    verifiedCount: number;
    pendingCount: number;
    failedCount: number;
    verificationRate: number;
  }> {
    try {
      // In a real implementation, this would query the payment verification service
      // For now, return mock data
      const totalTransactions = transactionIds.length;
      const verifiedCount = Math.floor(totalTransactions * 0.8);
      const pendingCount = Math.floor(totalTransactions * 0.15);
      const failedCount = totalTransactions - verifiedCount - pendingCount;

      return {
        totalTransactions,
        verifiedCount,
        pendingCount,
        failedCount,
        verificationRate: totalTransactions > 0 ? verifiedCount / totalTransactions : 0
      };

    } catch (error) {
      console.error('Failed to get payment verification summary:', error);
      return {
        totalTransactions: transactionIds.length,
        verifiedCount: 0,
        pendingCount: 0,
        failedCount: transactionIds.length,
        verificationRate: 0
      };
    }
  }

  /**
   * Retry payment verification for failed transactions.
   */
  async retryPaymentVerification(transactionId: string): Promise<{
    success: boolean;
    retryAttempt: number;
    nextRetryAt?: Date;
    error?: string;
  }> {
    try {
      console.log(`Retrying payment verification for transaction ${transactionId}`);

      // Mock retry logic
      const retryAttempt = Math.floor(Math.random() * 3) + 1;
      const success = Math.random() > 0.3; // 70% success rate on retry

      if (success) {
        return {
          success: true,
          retryAttempt
        };
      }

      const nextRetryAt = new Date();
      nextRetryAt.setMinutes(nextRetryAt.getMinutes() + (retryAttempt * 5)); // Exponential backoff

      return {
        success: false,
        retryAttempt,
        nextRetryAt,
        error: 'Payment verification still pending'
      };

    } catch (error) {
      console.error('Retry payment verification failed:', error);
      return {
        success: false,
        retryAttempt: 0,
        error: error.message
      };
    }
  }
}

export default PaymentOrchestrationService;