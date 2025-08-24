/**
 * API resilience utilities for SahaCare Niger Healthcare Platform.
 * 
 * Provides comprehensive rate limiting, retry logic, and network resilience
 * utilities optimized for Niger's 2G network conditions and mobile money
 * provider API requirements with healthcare compliance considerations.
 * 
 * @fileoverview API resilience utilities for Niger healthcare platform
 * @version 1.0.0
 * @since 2025-08-23
 * @compliance Niger healthcare system resilience requirements
 * @performance Optimized for 2G network conditions with exponential backoff
 * @audit Rate limiting and retry attempts logged for healthcare compliance
 */

/**
 * Rate limiting configuration for different API providers.
 * 
 * @interface RateLimitConfig
 */
export interface RateLimitConfig {
  /** Maximum requests per minute */
  requestsPerMinute: number;
  
  /** Maximum requests per hour */
  requestsPerHour: number;
  
  /** Maximum requests per day */
  requestsPerDay: number;
  
  /** Burst allowance for urgent requests */
  burstAllowance: number;
  
  /** Cool-down period in milliseconds after rate limit hit */
  cooldownPeriod: number;
}

/**
 * Retry configuration for API requests.
 * 
 * @interface RetryConfig
 */
export interface RetryConfig {
  /** Maximum number of retry attempts */
  maxAttempts: number;
  
  /** Initial delay between retries in milliseconds */
  initialDelay: number;
  
  /** Maximum delay between retries in milliseconds */
  maxDelay: number;
  
  /** Exponential backoff multiplier */
  backoffMultiplier: number;
  
  /** Jitter factor to avoid thundering herd (0-1) */
  jitterFactor: number;
  
  /** HTTP status codes that should trigger retries */
  retryableStatusCodes: number[];
  
  /** HTTP methods that are safe to retry */
  retryableMethods: string[];
}

/**
 * Circuit breaker configuration for API endpoints.
 * 
 * @interface CircuitBreakerConfig
 */
export interface CircuitBreakerConfig {
  /** Number of failures before opening circuit */
  failureThreshold: number;
  
  /** Time in milliseconds to wait before attempting to close circuit */
  resetTimeout: number;
  
  /** Minimum number of requests in window before evaluating circuit */
  requestVolumeThreshold: number;
  
  /** Time window for failure rate calculation in milliseconds */
  rollingWindow: number;
  
  /** Success rate threshold to close circuit (0-1) */
  successThreshold: number;
}

/**
 * Network timeout configuration optimized for Niger conditions.
 * 
 * @interface NetworkTimeoutConfig
 */
export interface NetworkTimeoutConfig {
  /** Connection timeout in milliseconds */
  connectionTimeout: number;
  
  /** Read timeout in milliseconds */
  readTimeout: number;
  
  /** Total request timeout in milliseconds */
  requestTimeout: number;
  
  /** DNS resolution timeout in milliseconds */
  dnsTimeout: number;
  
  /** Keep-alive timeout for connection reuse */
  keepAliveTimeout: number;
}

/**
 * Provider-specific API configurations for Niger healthcare integrations.
 */
export const API_CONFIGURATIONS = {
  /**
   * Airtel Money API configuration optimized for Niger mobile networks.
   */
  AIRTEL_MONEY: {
    rateLimit: {
      requestsPerMinute: 60,
      requestsPerHour: 1000,
      requestsPerDay: 10000,
      burstAllowance: 10,
      cooldownPeriod: 60000
    } as RateLimitConfig,
    
    retry: {
      maxAttempts: 3,
      initialDelay: 1000,
      maxDelay: 10000,
      backoffMultiplier: 2,
      jitterFactor: 0.1,
      retryableStatusCodes: [429, 500, 502, 503, 504, 408],
      retryableMethods: ['GET', 'POST']
    } as RetryConfig,
    
    circuitBreaker: {
      failureThreshold: 5,
      resetTimeout: 60000,
      requestVolumeThreshold: 10,
      rollingWindow: 300000,
      successThreshold: 0.5
    } as CircuitBreakerConfig,
    
    timeouts: {
      connectionTimeout: 10000,
      readTimeout: 25000,
      requestTimeout: 30000,
      dnsTimeout: 5000,
      keepAliveTimeout: 60000
    } as NetworkTimeoutConfig
  },

  /**
   * Moov Money API configuration optimized for Niger networks.
   */
  MOOV_MONEY: {
    rateLimit: {
      requestsPerMinute: 50,
      requestsPerHour: 800,
      requestsPerDay: 8000,
      burstAllowance: 8,
      cooldownPeriod: 90000
    } as RateLimitConfig,
    
    retry: {
      maxAttempts: 4,
      initialDelay: 1500,
      maxDelay: 15000,
      backoffMultiplier: 2.5,
      jitterFactor: 0.15,
      retryableStatusCodes: [429, 500, 502, 503, 504, 408, 409],
      retryableMethods: ['GET', 'POST']
    } as RetryConfig,
    
    circuitBreaker: {
      failureThreshold: 3,
      resetTimeout: 120000,
      requestVolumeThreshold: 5,
      rollingWindow: 600000,
      successThreshold: 0.6
    } as CircuitBreakerConfig,
    
    timeouts: {
      connectionTimeout: 15000,
      readTimeout: 30000,
      requestTimeout: 35000,
      dnsTimeout: 8000,
      keepAliveTimeout: 90000
    } as NetworkTimeoutConfig
  },

  /**
   * SMS Gateway configuration for Orange Niger API.
   */
  SMS_GATEWAY: {
    rateLimit: {
      requestsPerMinute: 100,
      requestsPerHour: 2000,
      requestsPerDay: 20000,
      burstAllowance: 20,
      cooldownPeriod: 30000
    } as RateLimitConfig,
    
    retry: {
      maxAttempts: 2,
      initialDelay: 500,
      maxDelay: 5000,
      backoffMultiplier: 3,
      jitterFactor: 0.2,
      retryableStatusCodes: [429, 500, 502, 503, 504],
      retryableMethods: ['POST']
    } as RetryConfig,
    
    circuitBreaker: {
      failureThreshold: 10,
      resetTimeout: 30000,
      requestVolumeThreshold: 20,
      rollingWindow: 180000,
      successThreshold: 0.8
    } as CircuitBreakerConfig,
    
    timeouts: {
      connectionTimeout: 5000,
      readTimeout: 15000,
      requestTimeout: 20000,
      dnsTimeout: 3000,
      keepAliveTimeout: 30000
    } as NetworkTimeoutConfig
  },

  /**
   * USSD Gateway configuration for Niger telecom.
   */
  USSD_GATEWAY: {
    rateLimit: {
      requestsPerMinute: 200,
      requestsPerHour: 5000,
      requestsPerDay: 50000,
      burstAllowance: 50,
      cooldownPeriod: 15000
    } as RateLimitConfig,
    
    retry: {
      maxAttempts: 2,
      initialDelay: 200,
      maxDelay: 2000,
      backoffMultiplier: 4,
      jitterFactor: 0.3,
      retryableStatusCodes: [500, 502, 503, 504, 408],
      retryableMethods: ['POST']
    } as RetryConfig,
    
    circuitBreaker: {
      failureThreshold: 15,
      resetTimeout: 10000,
      requestVolumeThreshold: 30,
      rollingWindow: 60000,
      successThreshold: 0.9
    } as CircuitBreakerConfig,
    
    timeouts: {
      connectionTimeout: 3000,
      readTimeout: 5000,
      requestTimeout: 8000,
      dnsTimeout: 2000,
      keepAliveTimeout: 15000
    } as NetworkTimeoutConfig
  }
};

/**
 * Rate limiter class implementing token bucket algorithm.
 * 
 * Manages API rate limiting with burst allowance and compliance logging
 * for healthcare audit requirements.
 * 
 * @class RateLimiter
 */
export class RateLimiter {
  private tokens: number;
  private lastRefill: number;
  private requestLog: number[] = [];

  /**
   * Initializes rate limiter with provider-specific configuration.
   * 
   * @param config - Rate limiting configuration
   * @param providerId - External service provider identifier for audit logging
   * 
   * @example
   * ```typescript
   * const limiter = new RateLimiter(
   *   API_CONFIGURATIONS.AIRTEL_MONEY.rateLimit,
   *   'airtel-money'
   * );
   * 
   * if (await limiter.allowRequest()) {
   *   // Proceed with API request
   * } else {
   *   // Handle rate limit exceeded
   * }
   * ```
   */
  constructor(
    private config: RateLimitConfig,
    private providerId: string
  ) {
    this.tokens = config.burstAllowance;
    this.lastRefill = Date.now();
  }

  /**
   * Checks if request is allowed under current rate limits.
   * 
   * Implements token bucket algorithm with burst allowance and logs
   * rate limiting decisions for healthcare compliance auditing.
   * 
   * @returns Promise resolving to true if request is allowed
   * 
   * @audit Rate limiting decisions logged for compliance
   */
  async allowRequest(): Promise<boolean> {
    const now = Date.now();
    this.refillTokens(now);
    
    // Check minute-level rate limit
    if (!this.checkMinuteLimit(now)) {
      this.logRateLimitDecision('minute_limit_exceeded', false);
      return false;
    }
    
    // Check hour-level rate limit
    if (!this.checkHourLimit(now)) {
      this.logRateLimitDecision('hour_limit_exceeded', false);
      return false;
    }
    
    // Check day-level rate limit
    if (!this.checkDayLimit(now)) {
      this.logRateLimitDecision('day_limit_exceeded', false);
      return false;
    }
    
    // Consume token if available
    if (this.tokens > 0) {
      this.tokens--;
      this.requestLog.push(now);
      this.logRateLimitDecision('request_allowed', true);
      return true;
    }
    
    this.logRateLimitDecision('burst_limit_exceeded', false);
    return false;
  }

  /**
   * Refills token bucket based on elapsed time.
   * 
   * @private
   */
  private refillTokens(now: number): void {
    const timeSinceRefill = now - this.lastRefill;
    const tokensToAdd = Math.floor(timeSinceRefill / (60000 / this.config.requestsPerMinute));
    
    if (tokensToAdd > 0) {
      this.tokens = Math.min(
        this.config.burstAllowance,
        this.tokens + tokensToAdd
      );
      this.lastRefill = now;
    }
  }

  /**
   * Checks minute-level rate limit.
   * 
   * @private
   */
  private checkMinuteLimit(now: number): boolean {
    const oneMinuteAgo = now - 60000;
    const recentRequests = this.requestLog.filter(time => time > oneMinuteAgo);
    return recentRequests.length < this.config.requestsPerMinute;
  }

  /**
   * Checks hour-level rate limit.
   * 
   * @private
   */
  private checkHourLimit(now: number): boolean {
    const oneHourAgo = now - 3600000;
    const recentRequests = this.requestLog.filter(time => time > oneHourAgo);
    return recentRequests.length < this.config.requestsPerHour;
  }

  /**
   * Checks day-level rate limit.
   * 
   * @private
   */
  private checkDayLimit(now: number): boolean {
    const oneDayAgo = now - 86400000;
    const recentRequests = this.requestLog.filter(time => time > oneDayAgo);
    return recentRequests.length < this.config.requestsPerDay;
  }

  /**
   * Logs rate limiting decisions for healthcare compliance.
   * 
   * @private
   */
  private logRateLimitDecision(reason: string, allowed: boolean): void {
    // Implementation would log to healthcare audit system
    console.log(`[RATE_LIMIT] ${this.providerId}: ${reason} - ${allowed ? 'ALLOWED' : 'DENIED'}`);
  }
}

/**
 * Retry utility implementing exponential backoff with jitter.
 * 
 * Provides robust retry logic optimized for Niger network conditions
 * with healthcare compliance logging for all retry attempts.
 * 
 * @class RetryUtility
 */
export class RetryUtility {
  /**
   * Executes function with retry logic and exponential backoff.
   * 
   * Implements exponential backoff with jitter to avoid thundering herd
   * problems and logs all retry attempts for healthcare audit requirements.
   * 
   * @param fn - Async function to execute with retries
   * @param config - Retry configuration
   * @param context - Context information for audit logging
   * @returns Promise resolving to function result
   * 
   * @throws {MaxRetriesExceededError} When maximum retry attempts are reached
   * @throws Original error from function if not retryable
   * 
   * @example
   * ```typescript
   * const result = await RetryUtility.withRetry(
   *   () => airtelMoneyClient.initiatePayment(request),
   *   API_CONFIGURATIONS.AIRTEL_MONEY.retry,
   *   { operation: 'payment_initiation', transactionId: 'txn-123' }
   * );
   * ```
   * 
   * @audit All retry attempts logged with failure reasons for compliance
   * @performance Exponential backoff optimized for Niger 2G network recovery
   */
  static async withRetry<T>(
    fn: () => Promise<T>,
    config: RetryConfig,
    context: { operation: string; [key: string]: any }
  ): Promise<T> {
    let lastError: Error | null = null;
    
    for (let attempt = 1; attempt <= config.maxAttempts; attempt++) {
      try {
        const result = await fn();
        
        if (attempt > 1) {
          this.logRetrySuccess(attempt - 1, context);
        }
        
        return result;
      } catch (error) {
        lastError = error as Error;
        
        // Check if error is retryable
        if (!this.isRetryableError(error as Error, config)) {
          this.logNonRetryableError(error as Error, context);
          throw error;
        }
        
        // Don't retry on last attempt
        if (attempt === config.maxAttempts) {
          this.logMaxRetriesExceeded(attempt, lastError, context);
          break;
        }
        
        // Calculate delay with exponential backoff and jitter
        const delay = this.calculateDelay(attempt, config);
        this.logRetryAttempt(attempt, delay, lastError, context);
        
        await this.sleep(delay);
      }
    }
    
    throw new Error(`Max retries (${config.maxAttempts}) exceeded. Last error: ${lastError?.message}`);
  }

  /**
   * Determines if error is retryable based on configuration.
   * 
   * @private
   */
  private static isRetryableError(error: Error, config: RetryConfig): boolean {
    // Check for network errors
    if (error.name === 'NetworkError' || error.name === 'TimeoutError') {
      return true;
    }
    
    // Check for HTTP status codes (if error contains status)
    const status = (error as any).status || (error as any).statusCode;
    if (status && config.retryableStatusCodes.includes(status)) {
      return true;
    }
    
    // Check for specific error patterns
    const retryablePatterns = [
      /network error/i,
      /connection reset/i,
      /timeout/i,
      /econnreset/i,
      /enotfound/i
    ];
    
    return retryablePatterns.some(pattern => pattern.test(error.message));
  }

  /**
   * Calculates retry delay with exponential backoff and jitter.
   * 
   * @private
   */
  private static calculateDelay(attempt: number, config: RetryConfig): number {
    const exponentialDelay = config.initialDelay * Math.pow(config.backoffMultiplier, attempt - 1);
    const cappedDelay = Math.min(exponentialDelay, config.maxDelay);
    
    // Add jitter to prevent thundering herd
    const jitter = cappedDelay * config.jitterFactor * Math.random();
    
    return Math.floor(cappedDelay + jitter);
  }

  /**
   * Sleep utility for retry delays.
   * 
   * @private
   */
  private static sleep(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  /**
   * Logs retry attempt for healthcare compliance.
   * 
   * @private
   */
  private static logRetryAttempt(
    attempt: number, 
    delay: number, 
    error: Error, 
    context: any
  ): void {
    console.log(`[RETRY] Attempt ${attempt} failed, retrying in ${delay}ms`, {
      operation: context.operation,
      error: error.message,
      context
    });
  }

  /**
   * Logs successful retry for compliance tracking.
   * 
   * @private
   */
  private static logRetrySuccess(attempts: number, context: any): void {
    console.log(`[RETRY] Operation succeeded after ${attempts} retries`, {
      operation: context.operation,
      attempts,
      context
    });
  }

  /**
   * Logs non-retryable errors for audit trail.
   * 
   * @private
   */
  private static logNonRetryableError(error: Error, context: any): void {
    console.log(`[RETRY] Non-retryable error encountered`, {
      operation: context.operation,
      error: error.message,
      context
    });
  }

  /**
   * Logs maximum retries exceeded for compliance.
   * 
   * @private
   */
  private static logMaxRetriesExceeded(attempts: number, error: Error, context: any): void {
    console.error(`[RETRY] Max retries exceeded after ${attempts} attempts`, {
      operation: context.operation,
      error: error.message,
      context
    });
  }
}

/**
 * Circuit breaker implementation for API resilience.
 * 
 * Implements circuit breaker pattern to prevent cascading failures
 * and provide fast failure when external services are unavailable.
 * 
 * @class CircuitBreaker
 */
export class CircuitBreaker {
  private state: 'CLOSED' | 'OPEN' | 'HALF_OPEN' = 'CLOSED';
  private failureCount = 0;
  private successCount = 0;
  private requestCount = 0;
  private lastFailureTime = 0;
  private requestTimes: number[] = [];

  constructor(
    private config: CircuitBreakerConfig,
    private name: string
  ) {}

  /**
   * Executes function with circuit breaker protection.
   * 
   * @param fn - Function to execute with circuit breaker protection
   * @returns Promise resolving to function result
   * 
   * @throws {CircuitOpenError} When circuit is open
   * @throws Original error from function when circuit is closed
   * 
   * @audit Circuit breaker state changes logged for system monitoring
   */
  async execute<T>(fn: () => Promise<T>): Promise<T> {
    if (this.state === 'OPEN') {
      if (Date.now() - this.lastFailureTime < this.config.resetTimeout) {
        throw new Error(`Circuit breaker ${this.name} is OPEN`);
      }
      this.state = 'HALF_OPEN';
      this.logStateChange('HALF_OPEN');
    }

    try {
      const result = await fn();
      this.onSuccess();
      return result;
    } catch (error) {
      this.onFailure();
      throw error;
    }
  }

  /**
   * Handles successful request.
   * 
   * @private
   */
  private onSuccess(): void {
    this.successCount++;
    this.requestCount++;
    this.requestTimes.push(Date.now());
    this.cleanupOldRequests();

    if (this.state === 'HALF_OPEN') {
      if (this.successCount >= this.config.successThreshold * this.requestCount) {
        this.state = 'CLOSED';
        this.failureCount = 0;
        this.logStateChange('CLOSED');
      }
    }
  }

  /**
   * Handles failed request.
   * 
   * @private
   */
  private onFailure(): void {
    this.failureCount++;
    this.requestCount++;
    this.requestTimes.push(Date.now());
    this.lastFailureTime = Date.now();
    this.cleanupOldRequests();

    if (this.requestCount >= this.config.requestVolumeThreshold) {
      const failureRate = this.failureCount / this.requestCount;
      if (failureRate >= (1 - this.config.successThreshold)) {
        this.state = 'OPEN';
        this.logStateChange('OPEN');
      }
    }
  }

  /**
   * Cleans up old requests outside rolling window.
   * 
   * @private
   */
  private cleanupOldRequests(): void {
    const cutoff = Date.now() - this.config.rollingWindow;
    const validRequests = this.requestTimes.filter(time => time > cutoff);
    
    // Adjust counts based on remaining requests
    const removedCount = this.requestTimes.length - validRequests.length;
    if (removedCount > 0) {
      const failureRatio = this.failureCount / this.requestCount;
      const successRatio = this.successCount / this.requestCount;
      
      this.failureCount = Math.max(0, this.failureCount - Math.floor(removedCount * failureRatio));
      this.successCount = Math.max(0, this.successCount - Math.floor(removedCount * successRatio));
      this.requestCount = validRequests.length;
      this.requestTimes = validRequests;
    }
  }

  /**
   * Logs circuit breaker state changes for monitoring.
   * 
   * @private
   */
  private logStateChange(newState: string): void {
    console.log(`[CIRCUIT_BREAKER] ${this.name} state changed to ${newState}`, {
      previousState: this.state,
      failureCount: this.failureCount,
      successCount: this.successCount,
      requestCount: this.requestCount
    });
  }
}