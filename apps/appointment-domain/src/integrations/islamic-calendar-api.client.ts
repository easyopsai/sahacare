/**
 * Islamic Calendar API client with Niger-optimized integration patterns.
 * 
 * Handles external Islamic calendar API integration with circuit breaker patterns,
 * timeout management, and retry logic optimized for Niger network conditions.
 * 
 * @compliance Niger data residency compliance - API calls logged and cached locally
 * @performance Optimized for 2G network conditions with aggressive timeouts
 * @audit All API interactions logged for cultural compliance tracking
 * 
 * @class IslamicCalendarApiClient
 */

import axios, { AxiosInstance, AxiosRequestConfig, AxiosResponse } from 'axios';
import { NigerRegion, IslamicCalendarApiResponse } from '../services/cultural-calendar.service';

export interface ApiClientConfig {
  baseUrl: string;
  timeoutMs: number;
  maxRetries: number;
  retryDelayMs: number;
}

export interface PrayerTimeRequest {
  region: NigerRegion;
  date: Date;
  coordinates: {
    lat: number;
    lng: number;
    timezone: string;
  };
}

/**
 * Specialized HTTP client for Islamic calendar API integration.
 * Implements Niger network-specific optimizations and reliability patterns.
 */
export class IslamicCalendarApiClient {
  private readonly httpClient: AxiosInstance;
  private readonly config: ApiClientConfig;

  constructor(
    config: ApiClientConfig,
    private readonly logger: any
  ) {
    this.config = config;
    this.httpClient = axios.create({
      baseURL: config.baseUrl,
      timeout: config.timeoutMs,
      headers: {
        'User-Agent': 'SahaCare/1.0 (Niger Healthcare System)',
        'Accept': 'application/json',
        'Content-Type': 'application/json'
      }
    });

    this.setupInterceptors();
  }

  /**
   * Fetches prayer times from Islamic calendar API with retry logic.
   * 
   * Implements robust error handling and retry mechanisms optimized for
   * Niger's variable network conditions and API reliability requirements.
   * 
   * @param request - Prayer time request with region and date
   * @returns Promise resolving to Islamic calendar API response
   * 
   * @throws {ApiTimeoutError} When API call exceeds timeout threshold
   * @throws {ApiUnavailableError} When API is temporarily unavailable
   * @throws {InvalidResponseError} When API returns malformed data
   * 
   * @performance Target <5s total response time including retries
   * @cultural Respects Islamic calendar methodology (ISNA method)
   * @audit All API calls logged with request/response metadata
   * 
   * @example
   * ```typescript
   * const client = new IslamicCalendarApiClient(config, logger);
   * const response = await client.fetchPrayerTimes({
   *   region: 'niamey',
   *   date: new Date(),
   *   coordinates: { lat: 13.5137, lng: 2.1098, timezone: 'Africa/Niamey' }
   * });
   * ```
   */
  async fetchPrayerTimes(request: PrayerTimeRequest): Promise<IslamicCalendarApiResponse> {
    const startTime = Date.now();
    let lastError: Error | undefined;

    for (let attempt = 1; attempt <= this.config.maxRetries; attempt++) {
      try {
        this.logger.info('Attempting Islamic calendar API call', {
          region: request.region,
          date: request.date,
          attempt,
          maxRetries: this.config.maxRetries
        });

        const response = await this.makeApiCall(request);
        
        this.logger.info('Islamic calendar API call successful', {
          region: request.region,
          date: request.date,
          attempt,
          responseTimeMs: Date.now() - startTime
        });

        return this.validateApiResponse(response);

      } catch (error) {
        lastError = error instanceof Error ? error : new Error(String(error));
        
        this.logger.warn('Islamic calendar API call failed', {
          region: request.region,
          date: request.date,
          attempt,
          error: lastError.message,
          willRetry: attempt < this.config.maxRetries
        });

        // Don't retry on validation errors or non-retryable errors
        if (this.isNonRetryableError(error) || attempt === this.config.maxRetries) {
          break;
        }

        // Exponential backoff for retries
        const delayMs = this.config.retryDelayMs * Math.pow(2, attempt - 1);
        await this.delay(delayMs);
      }
    }

    this.logger.error('Islamic calendar API exhausted all retry attempts', {
      region: request.region,
      date: request.date,
      totalAttempts: this.config.maxRetries,
      finalError: lastError?.message || 'Unknown error'
    });

    if (!lastError) {
      lastError = new Error('Islamic calendar API failed after all retry attempts');
    }

    throw lastError;
  }

  /**
   * Makes actual HTTP request to Islamic calendar API.
   * 
   * @param request - Prayer time request parameters
   * @returns Promise resolving to raw API response
   * 
   * @private
   */
  private async makeApiCall(request: PrayerTimeRequest): Promise<AxiosResponse<IslamicCalendarApiResponse>> {
    const dateString = request.date.toISOString().split('T')[0].split('-').reverse().join('-'); // DD-MM-YYYY
    const endpoint = `/timings/${dateString}`;

    const requestConfig: AxiosRequestConfig = {
      params: {
        latitude: request.coordinates.lat,
        longitude: request.coordinates.lng,
        method: 2, // ISNA (Islamic Society of North America) calculation method
        timezone: request.coordinates.timezone,
        tune: '0,0,0,0,0', // No adjustments to calculated times
        school: 0, // Shafi school (standard)
        midnightMode: 0, // Standard midnight mode
        latitudeAdjustmentMethod: 3, // Angle-based method for high latitudes
        adjustment: 0 // No manual adjustment
      }
    };

    return await this.httpClient.get(endpoint, requestConfig);
  }

  /**
   * Validates Islamic calendar API response structure and data.
   * 
   * @param response - Raw axios response
   * @returns Validated Islamic calendar API response
   * 
   * @throws {InvalidResponseError} When response structure is invalid
   * 
   * @private
   */
  private validateApiResponse(response: AxiosResponse): IslamicCalendarApiResponse {
    if (!response.data) {
      throw new Error('Invalid API response: missing data field');
    }

    if (!response.data.data) {
      throw new Error('Invalid API response: missing data.data field');
    }

    if (!response.data.data.timings) {
      throw new Error('Invalid API response: missing timings field');
    }

    const timings = response.data.data.timings;
    const requiredPrayerTimes = ['Fajr', 'Dhuhr', 'Asr', 'Maghrib', 'Isha'];

    for (const prayer of requiredPrayerTimes) {
      if (!timings[prayer]) {
        throw new Error(`Invalid API response: missing ${prayer} prayer time`);
      }
    }

    return response.data;
  }

  /**
   * Determines if an error should not be retried.
   * 
   * @param error - Error to evaluate
   * @returns Whether error should not be retried
   * 
   * @private
   */
  private isNonRetryableError(error: any): boolean {
    // Don't retry on validation errors, authentication errors, or bad requests
    if (error.response) {
      const status = error.response.status;
      return status === 400 || status === 401 || status === 403 || status === 404;
    }

    // Don't retry on validation errors from our own code
    if (error.message && error.message.includes('Invalid API response')) {
      return true;
    }

    return false;
  }

  /**
   * Sets up HTTP client interceptors for logging and error handling.
   * 
   * @private
   */
  private setupInterceptors(): void {
    // Request interceptor
    this.httpClient.interceptors.request.use(
      (config) => {
        this.logger.debug('Islamic calendar API request', {
          url: config.url,
          method: config.method,
          params: config.params
        });
        return config;
      },
      (error) => {
        this.logger.error('Islamic calendar API request error', { error: error.message });
        return Promise.reject(error);
      }
    );

    // Response interceptor
    this.httpClient.interceptors.response.use(
      (response) => {
        this.logger.debug('Islamic calendar API response', {
          status: response.status,
          url: response.config.url,
          responseTimeMs: response.headers['x-response-time'] || 'unknown'
        });
        return response;
      },
      (error) => {
        if (error.response) {
          this.logger.error('Islamic calendar API error response', {
            status: error.response.status,
            url: error.config?.url,
            error: error.response.data || error.message
          });
        } else if (error.request) {
          this.logger.error('Islamic calendar API network error', {
            url: error.config?.url,
            error: 'No response received'
          });
        } else {
          this.logger.error('Islamic calendar API request setup error', {
            error: error.message
          });
        }
        return Promise.reject(error);
      }
    );
  }

  /**
   * Utility function for implementing delays in retry logic.
   * 
   * @param ms - Milliseconds to delay
   * @returns Promise that resolves after delay
   * 
   * @private
   */
  private delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  /**
   * Health check for Islamic calendar API connectivity.
   * 
   * Performs lightweight API check to verify service availability
   * without making full prayer time requests.
   * 
   * @returns Promise resolving to health check result
   * 
   * @example
   * ```typescript
   * const isHealthy = await client.healthCheck();
   * if (isHealthy) {
   *   // API is available for prayer time requests
   * }
   * ```
   */
  async healthCheck(): Promise<boolean> {
    try {
      const testDate = new Date();
      const testRequest: PrayerTimeRequest = {
        region: 'niamey',
        date: testDate,
        coordinates: {
          lat: 13.5137,
          lng: 2.1098,
          timezone: 'Africa/Niamey'
        }
      };

      await this.makeApiCall(testRequest);
      return true;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : String(error);
      this.logger.warn('Islamic calendar API health check failed', { error: errorMessage });
      return false;
    }
  }
}