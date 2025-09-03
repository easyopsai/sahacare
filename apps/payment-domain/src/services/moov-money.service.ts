// Moov Money Service for SahaCare Niger Mobile Money Integration
// Implements pre-authorization holds with Niger national payment switch

import { PaymentProvider, PaymentRequest, PreAuthorizationResponse } from './payment-orchestration.service';
import { createHmac } from 'crypto';

export interface MoovMoneyConfig {
  baseUrl: string;
  apiKey: string;
  secretKey: string;
  merchantId: string;
  environment: 'sandbox' | 'production';
  useMock: boolean;
}

export interface MoovMoneyPreAuthRequest {
  merchant_transaction_id: string;
  amount: number;
  currency: string;
  customer_phone: string;
  description: string;
  return_url?: string;
  webhook_url?: string;
}

export interface MoovMoneyPreAuthResponse {
  success: boolean;
  transaction_id: string;
  merchant_transaction_id: string;
  status: 'PENDING' | 'SUCCESS' | 'FAILED' | 'EXPIRED';
  message: string;
  authorization_url?: string;
  expires_at?: string;
}

export class MoovMoneyService implements PaymentProvider {
  name: 'moov' = 'moov';
  private config: MoovMoneyConfig;

  constructor(config?: Partial<MoovMoneyConfig>) {
    this.config = {
      baseUrl: process.env.MOOV_MONEY_BASE_URL || 'https://api.moovmoney.ne/v2',
      apiKey: process.env.MOOV_MONEY_API_KEY || '',
      secretKey: process.env.MOOV_MONEY_SECRET_KEY || '',
      merchantId: process.env.MOOV_MONEY_MERCHANT_ID || '',
      environment: (process.env.NODE_ENV as 'sandbox' | 'production') || 'sandbox',
      useMock: process.env.USE_MOCK_MOOV_MONEY === 'true',
      ...config
    };
  }

  /**
   * Check if Moov Money service is available
   * Implements AC: 1 from Story 4.1
   */
  async isAvailable(): Promise<boolean> {
    if (this.config.useMock) {
      return true; // Mock service always available
    }

    try {
      const response = await fetch(`${this.config.baseUrl}/health`, {
        method: 'GET',
        headers: this.buildHeaders('GET', '/health')
      });

      return response.ok;
    } catch (error) {
      console.error('Moov Money service unavailable:', error);
      return false;
    }
  }

  /**
   * Create pre-authorization hold for appointment deposit
   * Implements AC: 1, 4 from Story 4.1
   */
  async preAuthorize(request: PaymentRequest): Promise<PreAuthorizationResponse> {
    console.log(`Moov Money pre-authorization for ${request.amount} CFA`);

    if (this.config.useMock) {
      return this.createMockResponse(request);
    }

    try {
      const preAuthRequest = this.buildPreAuthRequest(request);
      const requestBody = JSON.stringify(preAuthRequest);
      
      const response = await fetch(`${this.config.baseUrl}/preauth`, {
        method: 'POST',
        headers: {
          ...this.buildHeaders('POST', '/preauth', requestBody),
          'Content-Type': 'application/json'
        },
        body: requestBody
      });

      const result: MoovMoneyPreAuthResponse = await response.json();
      return this.parsePreAuthResponse(result, request);

    } catch (error) {
      console.error('Moov Money pre-authorization failed:', error);
      return this.createFailureResponse(request, 'Payment processing failed');
    }
  }

  /**
   * Check transaction status
   * Implements status polling for async completion (AC: 5)
   */
  async checkStatus(transactionId: string): Promise<'pending' | 'authorized' | 'failed' | 'expired'> {
    if (this.config.useMock) {
      return Math.random() > 0.15 ? 'authorized' : 'pending';
    }

    try {
      const response = await fetch(`${this.config.baseUrl}/transaction/${transactionId}/status`, {
        method: 'GET',
        headers: this.buildHeaders('GET', `/transaction/${transactionId}/status`)
      });

      const result = await response.json();
      return this.parseStatusResponse(result);

    } catch (error) {
      console.error(`Failed to check Moov Money status for ${transactionId}:`, error);
      return 'failed';
    }
  }

  /**
   * Release pre-authorization hold
   * Implements transparent refund policy from Story 4.2
   */
  async releaseHold(transactionId: string): Promise<boolean> {
    if (this.config.useMock) {
      return true; // Mock always succeeds
    }

    try {
      const requestBody = JSON.stringify({
        transaction_id: transactionId,
        reason: 'appointment_cancelled'
      });

      const response = await fetch(`${this.config.baseUrl}/reverse/${transactionId}`, {
        method: 'POST',
        headers: {
          ...this.buildHeaders('POST', `/reverse/${transactionId}`, requestBody),
          'Content-Type': 'application/json'
        },
        body: requestBody
      });

      const result = await response.json();
      return result.success || false;

    } catch (error) {
      console.error(`Failed to release Moov Money hold for ${transactionId}:`, error);
      return false;
    }
  }

  /**
   * Capture pre-authorized payment for completed appointments
   */
  async capturePayment(transactionId: string, amount: number): Promise<boolean> {
    if (this.config.useMock) {
      return true; // Mock always succeeds
    }

    try {
      const requestBody = JSON.stringify({
        amount: amount,
        currency: 'XOF'
      });

      const response = await fetch(`${this.config.baseUrl}/capture/${transactionId}`, {
        method: 'POST',
        headers: {
          ...this.buildHeaders('POST', `/capture/${transactionId}`, requestBody),
          'Content-Type': 'application/json'
        },
        body: requestBody
      });

      const result = await response.json();
      return result.success || false;

    } catch (error) {
      console.error(`Failed to capture Moov Money payment for ${transactionId}:`, error);
      return false;
    }
  }

  /**
   * Build HMAC-signed headers for Moov Money API authentication
   * Implements API Key + HMAC security requirements
   */
  private buildHeaders(method: string, path: string, body?: string): Record<string, string> {
    const timestamp = Math.floor(Date.now() / 1000).toString();
    const nonce = Math.random().toString(36).substring(2, 15);
    
    // Create signature string: method + path + timestamp + nonce + body
    const signatureData = `${method}${path}${timestamp}${nonce}${body || ''}`;
    const signature = createHmac('sha256', this.config.secretKey)
      .update(signatureData)
      .digest('hex');

    return {
      'X-API-Key': this.config.apiKey,
      'X-Timestamp': timestamp,
      'X-Nonce': nonce,
      'X-Signature': signature,
      'X-Merchant-ID': this.config.merchantId,
      'X-Country': 'NE',
      'X-Currency': 'XOF'
    };
  }

  /**
   * Build pre-authorization request for Moov Money API
   */
  private buildPreAuthRequest(request: PaymentRequest): MoovMoneyPreAuthRequest {
    return {
      merchant_transaction_id: `SC_${request.appointmentId}_${Date.now()}`,
      amount: request.amount,
      currency: 'XOF',
      customer_phone: request.phoneNumber,
      description: request.language === 'hausa'
        ? `Ajiyar kuɗi don alƙawari na likita - ${request.amount} CFA`
        : `Dépôt pour rendez-vous médical - ${request.amount} CFA`,
      webhook_url: `${process.env.PAYMENT_WEBHOOK_BASE_URL}/webhooks/moov-money`
    };
  }

  /**
   * Parse Moov Money pre-authorization response
   */
  private parsePreAuthResponse(
    result: MoovMoneyPreAuthResponse, 
    request: PaymentRequest
  ): PreAuthorizationResponse {
    if (result.success && result.transaction_id) {
      return {
        success: true,
        transactionId: this.generateTransactionId(),
        providerTransactionId: result.transaction_id,
        holdAmount: request.amount,
        expirationTime: result.expires_at 
          ? new Date(result.expires_at)
          : new Date(Date.now() + 48 * 60 * 60 * 1000), // Default 48 hours
        status: this.mapMoovStatus(result.status),
        message: request.language === 'hausa' 
          ? 'Ajiyar kuɗi ta yi nasara akan Moov Money. Za a riƙe kuɗin har tsawon sa\'o\'i 48.'
          : 'Dépôt autorisé avec succès sur Moov Money. Les fonds seront retenus pendant 48 heures.',
        messageHausa: 'Ajiyar kuɗi ta yi nasara akan Moov Money. Za a riƙe kuɗin har tsawon sa\'o\'i 48.',
        messageFrench: 'Dépôt autorisé avec succès sur Moov Money. Les fonds seront retenus pendant 48 heures.',
        fallbackAllowed: false
      };
    }

    // Handle Moov Money specific errors
    return this.createFailureResponse(request, this.parseMoovError(result.message));
  }

  /**
   * Parse transaction status response
   */
  private parseStatusResponse(result: any): 'pending' | 'authorized' | 'failed' | 'expired' {
    return this.mapMoovStatus(result.status || 'FAILED');
  }

  /**
   * Map Moov Money status to SahaCare standard status
   */
  private mapMoovStatus(moovStatus: string): 'pending' | 'authorized' | 'failed' | 'expired' {
    switch (moovStatus) {
      case 'SUCCESS':
        return 'authorized';
      case 'PENDING':
        return 'pending';
      case 'EXPIRED':
        return 'expired';
      case 'FAILED':
      default:
        return 'failed';
    }
  }

  /**
   * Parse Moov Money error messages
   */
  private parseMoovError(errorMessage: string): string {
    // Map common Moov Money error messages to standardized types
    if (errorMessage.toLowerCase().includes('insufficient')) {
      return 'Insufficient funds';
    }
    if (errorMessage.toLowerCase().includes('invalid phone') || errorMessage.toLowerCase().includes('invalid msisdn')) {
      return 'Invalid phone number';
    }
    if (errorMessage.toLowerCase().includes('service unavailable') || errorMessage.toLowerCase().includes('maintenance')) {
      return 'Provider temporarily unavailable';
    }
    
    return 'Payment processing failed';
  }

  /**
   * Create mock response for development/testing
   */
  private createMockResponse(request: PaymentRequest): PreAuthorizationResponse {
    // Simulate occasional failures for testing (lower rate than Airtel for testing variety)
    if (Math.random() < 0.05) {
      return this.createFailureResponse(request, 'Provider temporarily unavailable');
    }

    return {
      success: true,
      transactionId: this.generateTransactionId(),
      providerTransactionId: `MOOV_${Date.now()}`,
      holdAmount: request.amount,
      expirationTime: new Date(Date.now() + 48 * 60 * 60 * 1000),
      status: 'pending',
      message: request.language === 'hausa' 
        ? 'Ajiyar kuɗi ta yi nasara akan Moov Money (gwaji). Za a riƙe kuɗin har tsawon sa\'o\'i 48.'
        : 'Dépôt autorisé avec succès sur Moov Money (test). Les fonds seront retenus pendant 48 heures.',
      messageHausa: 'Ajiyar kuɗi ta yi nasara akan Moov Money (gwaji). Za a riƙe kuɗin har tsawon sa\'o\'i 48.',
      messageFrench: 'Dépôt autorisé avec succès sur Moov Money (test). Les fonds seront retenus pendant 48 heures.',
      fallbackAllowed: false
    };
  }

  /**
   * Create standardized failure response
   */
  private createFailureResponse(request: PaymentRequest, errorType: string): PreAuthorizationResponse {
    const messages = this.getLocalizedErrorMessages(request.language, errorType);
    
    return {
      success: false,
      transactionId: this.generateTransactionId(),
      holdAmount: 0,
      expirationTime: new Date(),
      status: 'failed',
      message: messages.primary,
      messageHausa: messages.hausa,
      messageFrench: messages.french,
      fallbackAllowed: true
    };
  }

  /**
   * Get bilingual error messages for Moov Money failures
   */
  private getLocalizedErrorMessages(language: 'hausa' | 'french', errorType: string): {
    primary: string;
    hausa: string;
    french: string;
  } {
    const errorMessages = {
      'Insufficient funds': {
        hausa: 'Babu isasshen kuɗi a cikin Moov Money. Za ka iya ci gaba da alƙawari.',
        french: 'Fonds insuffisants sur Moov Money. Vous pouvez continuer sans dépôt.'
      },
      'Provider temporarily unavailable': {
        hausa: 'Moov Money ba ya samuwa a yanzu. Za ka iya ci gaba da alƙawari.',
        french: 'Moov Money temporairement indisponible. Vous pouvez continuer sans dépôt.'
      },
      'Invalid phone number': {
        hausa: 'Lambar wayar ba daidai ba ce. Za ka iya ci gaba da alƙawari.',
        french: 'Numéro de téléphone invalide. Vous pouvez continuer sans dépôt.'
      },
      'Payment processing failed': {
        hausa: 'Biyan kuɗi ya kasa akan Moov Money. Za ka iya ci gaba da alƙawari.',
        french: 'Échec du paiement Moov Money. Vous pouvez continuer sans dépôt.'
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
    return `SC_MOOV_${timestamp}_${random}`.toUpperCase();
  }
}

export default MoovMoneyService;