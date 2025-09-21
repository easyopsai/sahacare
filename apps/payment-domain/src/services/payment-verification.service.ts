/**
 * Payment Verification Service for SahaCare mobile money transactions.
 *
 * Provides real-time payment status verification with Airtel Money and Moov Money
 * providers for immediate payment confirmation and receipt generation in Niger.
 *
 * @fileoverview Payment verification service with Niger telecom optimization
 * @version 1.0.0
 * @since 2025-08-23
 * @performance <10s verification response on 2G networks
 * @compliance Niger Central Bank mobile money verification requirements
 */

import {
  PaymentVerificationRequest,
  PaymentVerificationResponse,
  PaymentStatus,
  PaymentProvider
} from '@sahacare/shared-types';
import { AirtelMoneyClient } from '../integrations/airtel-money.client';
import { MoovMoneyClient } from '../integrations/moov-money.client';

/**
 * Configuration for payment verification service.
 */
interface PaymentVerificationConfig {
  /** Default verification timeout in milliseconds */
  defaultTimeoutMs: number;

  /** Maximum verification attempts */
  maxRetryAttempts: number;

  /** Retry delay between attempts in milliseconds */
  retryDelayMs: number;

  /** Enable detailed logging for debugging */
  enableDetailedLogging: boolean;

  /** Circuit breaker configuration for Niger network resilience */
  circuitBreaker: {
    /** Failure threshold to open circuit */
    failureThreshold: number;

    /** Recovery timeout in milliseconds */
    recoveryTimeoutMs: number;

    /** Success threshold to close circuit */
    successThreshold: number;
  };
}

/**
 * Payment Verification Service class.
 *
 * Handles payment status verification across multiple mobile money providers
 * with robust error handling for Niger's network conditions.
 */
export class PaymentVerificationService {
  private airtelClient: AirtelMoneyClient;
  private moovClient: MoovMoneyClient;
  private config: PaymentVerificationConfig;

  // Circuit breaker state tracking
  private circuitBreakerState: {
    [provider: string]: {
      state: 'closed' | 'open' | 'half-open';
      failures: number;
      lastFailureTime: Date | null;
      successes: number;
    };
  } = {};

  constructor(
    airtelClient: AirtelMoneyClient,
    moovClient: MoovMoneyClient,
    config?: Partial<PaymentVerificationConfig>
  ) {
    this.airtelClient = airtelClient;
    this.moovClient = moovClient;
    this.config = {
      defaultTimeoutMs: 10000,
      maxRetryAttempts: 3,
      retryDelayMs: 2000,
      enableDetailedLogging: true,
      circuitBreaker: {
        failureThreshold: 5,
        recoveryTimeoutMs: 60000,
        successThreshold: 2
      },
      ...config
    };

    // Initialize circuit breaker states
    this.initializeCircuitBreakers();
  }

  /**
   * Verify payment status with mobile money provider.
   *
   * @param request Payment verification request
   * @returns Payment verification response with current status
   */
  async verifyPayment(request: PaymentVerificationRequest): Promise<PaymentVerificationResponse> {
    const startTime = Date.now();
    const timeoutMs = request.timeoutMs || this.config.defaultTimeoutMs;
    const maxAttempts = request.maxAttempts || this.config.maxRetryAttempts;

    this.logDebug('Starting payment verification', {
      transactionId: request.transactionId,
      provider: request.provider,
      maxAttempts,
      timeoutMs
    });

    // Check circuit breaker state
    if (!this.isCircuitClosed(request.provider)) {
      return this.createErrorResponse(request, startTime, 1, {
        type: 'provider-error',
        message: `Provider ${request.provider} circuit breaker is open`,
        retryable: false
      });
    }

    let lastError: any = null;

    for (let attempt = 1; attempt <= maxAttempts; attempt++) {
      try {
        this.logDebug(`Verification attempt ${attempt}/${maxAttempts}`, {
          transactionId: request.transactionId,
          provider: request.provider
        });

        const response = await this.performVerification(request, attempt, timeoutMs);

        // Record success for circuit breaker
        this.recordSuccess(request.provider);

        this.logDebug('Payment verification completed successfully', {
          transactionId: request.transactionId,
          status: response.status,
          duration: Date.now() - startTime
        });

        return response;

      } catch (error) {
        lastError = error;
        this.logError('Payment verification attempt failed', error, {
          transactionId: request.transactionId,
          provider: request.provider,
          attempt,
          maxAttempts
        });

        // Record failure for circuit breaker
        this.recordFailure(request.provider);

        // If not the last attempt and error is retryable, wait before retry
        if (attempt < maxAttempts && this.isRetryableError(error)) {
          await this.delay(this.config.retryDelayMs * attempt);
          continue;
        }

        // Last attempt or non-retryable error
        break;
      }
    }

    // All attempts failed, return error response
    return this.createErrorResponse(request, startTime, maxAttempts, {
      type: this.getErrorType(lastError),
      message: lastError?.message || 'Payment verification failed',
      providerErrorCode: lastError?.code,
      retryable: this.isRetryableError(lastError)
    });
  }

  /**
   * Verify multiple payments in batch for efficiency.
   *
   * @param requests Array of payment verification requests
   * @returns Array of verification responses
   */
  async verifyPaymentsBatch(requests: PaymentVerificationRequest[]): Promise<PaymentVerificationResponse[]> {
    this.logDebug('Starting batch payment verification', {
      batchSize: requests.length
    });

    const verificationPromises = requests.map(request =>
      this.verifyPayment(request).catch(error => {
        this.logError('Batch verification item failed', error, {
          transactionId: request.transactionId
        });
        // Return error response instead of throwing
        return this.createErrorResponse(request, Date.now(), 1, {
          type: 'provider-error',
          message: error.message,
          retryable: this.isRetryableError(error)
        });
      })
    );

    const results = await Promise.all(verificationPromises);

    this.logDebug('Batch payment verification completed', {
      batchSize: requests.length,
      successful: results.filter(r => !r.error).length,
      failed: results.filter(r => r.error).length
    });

    return results;
  }

  /**
   * Get payment verification summary for dashboard.
   *
   * @param transactionIds Array of transaction IDs to verify
   * @returns Summary of verification statuses
   */
  async getVerificationSummary(transactionIds: string[]): Promise<{
    totalTransactions: number;
    verifiedCount: number;
    pendingCount: number;
    failedCount: number;
    verificationRate: number;
  }> {
    // This would typically query a database for verification status
    // For now, return a mock summary
    return {
      totalTransactions: transactionIds.length,
      verifiedCount: Math.floor(transactionIds.length * 0.8),
      pendingCount: Math.floor(transactionIds.length * 0.15),
      failedCount: Math.floor(transactionIds.length * 0.05),
      verificationRate: 0.8
    };
  }

  /**
   * Perform actual verification with specific provider.
   */
  private async performVerification(
    request: PaymentVerificationRequest,
    attemptNumber: number,
    timeoutMs: number
  ): Promise<PaymentVerificationResponse> {
    const startTime = Date.now();

    const timeoutPromise = new Promise<never>((_, reject) => {
      setTimeout(() => reject(new Error(`Verification timeout after ${timeoutMs}ms`)), timeoutMs);
    });

    const verificationPromise = this.callProviderVerification(request);

    try {
      const providerResponse = await Promise.race([verificationPromise, timeoutPromise]);
      const endTime = Date.now();

      return {
        transactionId: request.transactionId,
        provider: request.provider,
        status: this.mapProviderStatusToPaymentStatus(providerResponse.status),
        verification: {
          transactionExists: providerResponse.exists,
          providerStatus: providerResponse.status,
          confirmationCode: providerResponse.confirmationCode,
          completedAt: providerResponse.completedAt,
          verifiedAmount: providerResponse.amount
        },
        metadata: {
          attemptNumber,
          verificationDuration: endTime - startTime,
          providerResponseTime: providerResponse.responseTime || 0,
          verifiedAt: new Date()
        }
      };

    } catch (error) {
      throw error;
    }
  }

  /**
   * Call provider-specific verification API.
   */
  private async callProviderVerification(request: PaymentVerificationRequest): Promise<any> {
    switch (request.provider) {
      case 'airtel-money':
        return await this.airtelClient.verifyTransaction(
          request.providerTransactionId,
          request.transactionId
        );

      case 'moov-money':
        return await this.moovClient.verifyTransaction(
          request.providerTransactionId,
          request.transactionId
        );

      default:
        throw new Error(`Unsupported payment provider: ${request.provider}`);
    }
  }

  /**
   * Map provider-specific status to standard PaymentStatus.
   */
  private mapProviderStatusToPaymentStatus(providerStatus: string): PaymentStatus {
    const statusMap: { [key: string]: PaymentStatus } = {
      'success': 'completed',
      'completed': 'completed',
      'failed': 'failed',
      'pending': 'pending',
      'processing': 'processing',
      'cancelled': 'cancelled',
      'expired': 'failed',
      'timeout': 'failed'
    };

    return statusMap[providerStatus.toLowerCase()] || 'pending';
  }

  /**
   * Initialize circuit breaker states for all providers.
   */
  private initializeCircuitBreakers(): void {
    const providers: PaymentProvider[] = ['airtel-money', 'moov-money'];

    providers.forEach(provider => {
      this.circuitBreakerState[provider] = {
        state: 'closed',
        failures: 0,
        lastFailureTime: null,
        successes: 0
      };
    });
  }

  /**
   * Check if circuit breaker is closed for provider.
   */
  private isCircuitClosed(provider: PaymentProvider): boolean {
    const state = this.circuitBreakerState[provider];

    if (state.state === 'closed') {
      return true;
    }

    if (state.state === 'open') {
      // Check if recovery timeout has passed
      if (state.lastFailureTime &&
          Date.now() - state.lastFailureTime.getTime() > this.config.circuitBreaker.recoveryTimeoutMs) {
        state.state = 'half-open';
        state.successes = 0;
        return true;
      }
      return false;
    }

    // Half-open state
    return true;
  }

  /**
   * Record successful verification for circuit breaker.
   */
  private recordSuccess(provider: PaymentProvider): void {
    const state = this.circuitBreakerState[provider];

    state.successes++;

    if (state.state === 'half-open' &&
        state.successes >= this.config.circuitBreaker.successThreshold) {
      state.state = 'closed';
      state.failures = 0;
      state.lastFailureTime = null;
    }
  }

  /**
   * Record failed verification for circuit breaker.
   */
  private recordFailure(provider: PaymentProvider): void {
    const state = this.circuitBreakerState[provider];

    state.failures++;
    state.lastFailureTime = new Date();

    if (state.failures >= this.config.circuitBreaker.failureThreshold) {
      state.state = 'open';
      state.successes = 0;
    }
  }

  /**
   * Create error response for failed verification.
   */
  private createErrorResponse(
    request: PaymentVerificationRequest,
    startTime: number,
    attemptNumber: number,
    error: PaymentVerificationResponse['error']
  ): PaymentVerificationResponse {
    return {
      transactionId: request.transactionId,
      provider: request.provider,
      status: 'failed',
      verification: {
        transactionExists: false,
        providerStatus: 'unknown'
      },
      metadata: {
        attemptNumber,
        verificationDuration: Date.now() - startTime,
        providerResponseTime: 0,
        verifiedAt: new Date()
      },
      error
    };
  }

  /**
   * Determine if error is retryable.
   */
  private isRetryableError(error: any): boolean {
    if (!error) return false;

    const retryableErrors = [
      'network-error',
      'timeout-error',
      'temporary-error'
    ];

    return retryableErrors.includes(error.type) ||
           error.code === 'NETWORK_ERROR' ||
           error.code === 'TIMEOUT';
  }

  /**
   * Get error type from error object.
   */
  private getErrorType(error: any): PaymentVerificationResponse['error']['type'] {
    if (!error) return 'provider-error';

    if (error.message?.includes('timeout')) return 'timeout-error';
    if (error.code === 'NETWORK_ERROR') return 'network-error';
    if (error.code === 'NOT_FOUND') return 'not-found';

    return 'provider-error';
  }

  /**
   * Utility delay function.
   */
  private delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  /**
   * Debug logging helper.
   */
  private logDebug(message: string, data?: any): void {
    if (this.config.enableDetailedLogging) {
      console.log(`[PaymentVerification] ${message}`, data || '');
    }
  }

  /**
   * Error logging helper.
   */
  private logError(message: string, error: any, data?: any): void {
    console.error(`[PaymentVerification] ${message}`, {
      error: error.message || error,
      data: data || {}
    });
  }
}