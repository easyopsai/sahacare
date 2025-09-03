// Airtel Money Service for SahaCare Niger Mobile Money Integration
// Implements pre-authorization holds with Niger-specific requirements

import { PaymentProvider, PaymentRequest, PreAuthorizationResponse } from './payment-orchestration.service';

export interface AirtelMoneyConfig {
  baseUrl: string;
  clientId: string;
  clientSecret: string;
  environment: 'sandbox' | 'production';
  merchantId: string;
  useMock: boolean;
}

export interface AirtelMoneyAuthResponse {
  access_token: string;
  token_type: string;
  expires_in: number;
  scope: string;
}

export interface AirtelMoneyPreAuthRequest {
  reference: string;
  subscriber: {
    country: string;
    currency: string;
    msisdn: string;
  };
  transaction: {
    amount: string;
    country: string;
    currency: string;
    id: string;
  };
}

export interface AirtelMoneyPreAuthResponse {
  status: {
    code: string;
    message: string;
    result_code: string;
    response_code: string;
    success: boolean;
  };
  data?: {
    transaction: {
      airtel_money_id: string;
      id: string;
      status: string;
    };
  };
}

export class AirtelMoneyService implements PaymentProvider {
  name: 'airtel' = 'airtel';
  private config: AirtelMoneyConfig;
  private accessToken: string | null = null;
  private tokenExpiry: Date | null = null;

  constructor(config?: Partial<AirtelMoneyConfig>) {
    this.config = {
      baseUrl: process.env.AIRTEL_MONEY_BASE_URL || 'https://openapi.airtel.africa/mfs/sma/v1',
      clientId: process.env.AIRTEL_MONEY_CLIENT_ID || '',
      clientSecret: process.env.AIRTEL_MONEY_CLIENT_SECRET || '',
      environment: (process.env.NODE_ENV as 'sandbox' | 'production') || 'sandbox',
      merchantId: process.env.AIRTEL_MONEY_MERCHANT_ID || '',
      useMock: process.env.USE_MOCK_AIRTEL_MONEY === 'true',
      ...config
    };
  }

  /**
   * Check if Airtel Money service is available
   * Implements AC: 1 from Story 4.1
   */
  async isAvailable(): Promise<boolean> {
    if (this.config.useMock) {
      return true; // Mock service always available
    }

    try {
      const token = await this.getAccessToken();
      return !!token;
    } catch (error) {
      console.error('Airtel Money service unavailable:', error);
      return false;
    }
  }

  /**
   * Create pre-authorization hold for appointment deposit
   * Implements AC: 1, 4 from Story 4.1
   */
  async preAuthorize(request: PaymentRequest): Promise<PreAuthorizationResponse> {
    console.log(`Airtel Money pre-authorization for ${request.amount} CFA`);

    if (this.config.useMock) {
      return this.createMockResponse(request);
    }

    try {
      const token = await this.getAccessToken();
      const preAuthRequest = this.buildPreAuthRequest(request);
      
      const response = await fetch(`${this.config.baseUrl}/authorize`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
          'X-Country': 'NE',
          'X-Currency': 'XOF'
        },
        body: JSON.stringify(preAuthRequest)
      });

      const result: AirtelMoneyPreAuthResponse = await response.json();
      return this.parsePreAuthResponse(result, request);

    } catch (error) {
      console.error('Airtel Money pre-authorization failed:', error);
      return this.createFailureResponse(request, 'Payment processing failed');
    }
  }

  /**
   * Check transaction status
   * Implements status polling for async completion (AC: 5)
   */
  async checkStatus(transactionId: string): Promise<'pending' | 'authorized' | 'failed' | 'expired'> {
    if (this.config.useMock) {
      return Math.random() > 0.2 ? 'authorized' : 'pending';
    }

    try {
      const token = await this.getAccessToken();
      
      const response = await fetch(`${this.config.baseUrl}/transaction/${transactionId}/status`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
          'X-Country': 'NE',
          'X-Currency': 'XOF'
        }
      });

      const result = await response.json();
      return this.parseStatusResponse(result);

    } catch (error) {
      console.error(`Failed to check Airtel Money status for ${transactionId}:`, error);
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
      const token = await this.getAccessToken();
      
      const response = await fetch(`${this.config.baseUrl}/refund`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
          'X-Country': 'NE',
          'X-Currency': 'XOF'
        },
        body: JSON.stringify({
          transaction: {
            id: transactionId
          }
        })
      });

      const result = await response.json();
      return result.status?.success || false;

    } catch (error) {
      console.error(`Failed to release Airtel Money hold for ${transactionId}:`, error);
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
      const token = await this.getAccessToken();
      
      const response = await fetch(`${this.config.baseUrl}/payments`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
          'X-Country': 'NE',
          'X-Currency': 'XOF'
        },
        body: JSON.stringify({
          reference: transactionId,
          transaction: {
            amount: amount.toString(),
            currency: 'XOF',
            id: transactionId
          }
        })
      });

      const result = await response.json();
      return result.status?.success || false;

    } catch (error) {
      console.error(`Failed to capture Airtel Money payment for ${transactionId}:`, error);
      return false;
    }
  }

  /**
   * Get OAuth 2.0 access token for Airtel Money API
   * Implements security requirements from Story 4.1
   */
  private async getAccessToken(): Promise<string> {
    // Return cached token if still valid
    if (this.accessToken && this.tokenExpiry && new Date() < this.tokenExpiry) {
      return this.accessToken;
    }

    try {
      const response = await fetch(`${this.config.baseUrl}/auth/oauth2/token`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          client_id: this.config.clientId,
          client_secret: this.config.clientSecret,
          grant_type: 'client_credentials'
        })
      });

      const result: AirtelMoneyAuthResponse = await response.json();
      
      this.accessToken = result.access_token;
      this.tokenExpiry = new Date(Date.now() + (result.expires_in * 1000) - 60000); // 1 min buffer

      return this.accessToken;

    } catch (error) {
      console.error('Failed to get Airtel Money access token:', error);
      throw new Error('Airtel Money authentication failed');
    }
  }

  /**
   * Build pre-authorization request for Airtel Money API
   */
  private buildPreAuthRequest(request: PaymentRequest): AirtelMoneyPreAuthRequest {
    return {
      reference: `SC_${request.appointmentId}_${Date.now()}`,
      subscriber: {
        country: 'NE',
        currency: 'XOF',
        msisdn: request.phoneNumber.replace('+227', '227') // Remove + for Airtel format
      },
      transaction: {
        amount: request.amount.toString(),
        country: 'NE',
        currency: 'XOF',
        id: request.appointmentId
      }
    };
  }

  /**
   * Parse Airtel Money pre-authorization response
   */
  private parsePreAuthResponse(
    result: AirtelMoneyPreAuthResponse, 
    request: PaymentRequest
  ): PreAuthorizationResponse {
    if (result.status?.success && result.data?.transaction) {
      return {
        success: true,
        transactionId: this.generateTransactionId(),
        providerTransactionId: result.data.transaction.airtel_money_id,
        holdAmount: request.amount,
        expirationTime: new Date(Date.now() + 48 * 60 * 60 * 1000), // 48 hours
        status: 'pending',
        message: request.language === 'hausa' 
          ? 'Ajiyar kuɗi ta yi nasara. Za a riƙe kuɗin har tsawon sa\'o\'i 48.'
          : 'Dépôt autorisé avec succès. Les fonds seront retenus pendant 48 heures.',
        messageHausa: 'Ajiyar kuɗi ta yi nasara. Za a riƙe kuɗin har tsawon sa\'o\'i 48.',
        messageFrench: 'Dépôt autorisé avec succès. Les fonds seront retenus pendant 48 heures.',
        fallbackAllowed: false
      };
    }

    // Handle specific Airtel Money error codes
    const errorMessage = this.getErrorMessage(result.status?.result_code || 'UNKNOWN');
    return this.createFailureResponse(request, errorMessage);
  }

  /**
   * Parse transaction status response
   */
  private parseStatusResponse(result: any): 'pending' | 'authorized' | 'failed' | 'expired' {
    const status = result.status?.result_code;
    
    switch (status) {
      case '200':
      case 'TXN_SUCCESS':
        return 'authorized';
      case 'TXN_PENDING':
        return 'pending';
      case 'TXN_EXPIRED':
        return 'expired';
      default:
        return 'failed';
    }
  }

  /**
   * Get localized error message for Airtel Money error codes
   */
  private getErrorMessage(errorCode: string): string {
    const errorMessages: Record<string, string> = {
      'INSUFFICIENT_FUNDS': 'Insufficient funds',
      'INVALID_MSISDN': 'Invalid phone number',
      'SERVICE_UNAVAILABLE': 'Provider temporarily unavailable',
      'UNKNOWN': 'Payment processing failed'
    };

    return errorMessages[errorCode] || 'Payment processing failed';
  }

  /**
   * Create mock response for development/testing
   */
  private createMockResponse(request: PaymentRequest): PreAuthorizationResponse {
    // Simulate occasional failures for testing
    if (Math.random() < 0.1) {
      return this.createFailureResponse(request, 'Insufficient funds');
    }

    return {
      success: true,
      transactionId: this.generateTransactionId(),
      providerTransactionId: `AIRTEL_${Date.now()}`,
      holdAmount: request.amount,
      expirationTime: new Date(Date.now() + 48 * 60 * 60 * 1000),
      status: 'pending',
      message: request.language === 'hausa' 
        ? 'Ajiyar kuɗi ta yi nasara (gwaji). Za a riƙe kuɗin har tsawon sa\'o\'i 48.'
        : 'Dépôt autorisé avec succès (test). Les fonds seront retenus pendant 48 heures.',
      messageHausa: 'Ajiyar kuɗi ta yi nasara (gwaji). Za a riƙe kuɗin har tsawon sa\'o\'i 48.',
      messageFrench: 'Dépôt autorisé avec succès (test). Les fonds seront retenus pendant 48 heures.',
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
   * Get bilingual error messages for Airtel Money failures
   */
  private getLocalizedErrorMessages(language: 'hausa' | 'french', errorType: string): {
    primary: string;
    hausa: string;
    french: string;
  } {
    const errorMessages = {
      'Insufficient funds': {
        hausa: 'Babu isasshen kuɗi a cikin Airtel Money. Za ka iya ci gaba da alƙawari.',
        french: 'Fonds insuffisants sur Airtel Money. Vous pouvez continuer sans dépôt.'
      },
      'Provider temporarily unavailable': {
        hausa: 'Airtel Money ba ya samuwa a yanzu. Za ka iya ci gaba da alƙawari.',
        french: 'Airtel Money temporairement indisponible. Vous pouvez continuer sans dépôt.'
      },
      'Payment processing failed': {
        hausa: 'Biyan kuɗi ya kasa akan Airtel Money. Za ka iya ci gaba da alƙawari.',
        french: 'Échec du paiement Airtel Money. Vous pouvez continuer sans dépôt.'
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
    return `SC_AIRTEL_${timestamp}_${random}`.toUpperCase();
  }
}

export default AirtelMoneyService;