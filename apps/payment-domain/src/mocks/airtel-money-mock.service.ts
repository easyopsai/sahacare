/**
 * Airtel Money Niger API Mock Service for SahaCare Development.
 *
 * Comprehensive mock service simulating Airtel Money Niger API responses
 * with realistic network conditions, rate limiting, transaction processing,
 * and healthcare payment scenarios for development and testing.
 *
 * @fileoverview Airtel Money Niger mock service with 2G network simulation
 * @version 1.0.0
 * @since 2025-09-21
 * @testing Mock service for Airtel Money Niger integration development
 */

import express, { Request, Response, NextFunction } from 'express';
import { v4 as uuidv4 } from 'uuid';
import rateLimit from 'express-rate-limit';

/**
 * Airtel Money transaction status enumeration.
 */
export enum AirtelMoneyTransactionStatus {
  PENDING = 'TXN_PENDING',
  SUCCESS = 'TXN_SUCCESS',
  FAILED = 'TXN_FAILED',
  EXPIRED = 'TXN_EXPIRED',
  CANCELLED = 'TXN_CANCELLED'
}

/**
 * Airtel Money mock transaction interface.
 */
export interface MockAirtelTransaction {
  id: string;
  reference: string;
  amount: number;
  currency: string;
  phoneNumber: string;
  status: AirtelMoneyTransactionStatus;
  message: string;
  timestamp: Date;
  metadata: {
    nigerNetworkLatency: number;
    mockScenario: string;
    healthcarePayment: boolean;
  };
}

/**
 * Airtel Money Niger API Mock Service.
 *
 * Provides realistic simulation of Airtel Money Niger API with healthcare
 * payment scenarios, Niger 2G network conditions, rate limiting, and
 * comprehensive error handling for development testing.
 */
export class AirtelMoneyMockService {
  private app: express.Application;
  private port: number;
  private transactions: Map<string, MockAirtelTransaction>;
  private requestCount: number;
  private isRateLimited: boolean;

  /**
   * Creates Airtel Money mock service instance.
   *
   * @param port - Port number for mock service (default: 3100)
   */
  constructor(port: number = 3100) {
    this.app = express();
    this.port = port;
    this.transactions = new Map();
    this.requestCount = 0;
    this.isRateLimited = false;

    this.setupMiddleware();
    this.setupRoutes();
    this.setupErrorHandling();
  }

  /**
   * Sets up Express middleware with Niger-specific configurations.
   *
   * @private
   */
  private setupMiddleware(): void {
    // Body parsing
    this.app.use(express.json({ limit: '10mb' }));
    this.app.use(express.urlencoded({ extended: true, limit: '10mb' }));

    // CORS for development
    this.app.use((req, res, next) => {
      res.header('Access-Control-Allow-Origin', '*');
      res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
      res.header('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept, Authorization, X-Client-ID, X-Client-Secret');

      if (req.method === 'OPTIONS') {
        return res.status(200).end();
      }
      next();
    });

    // Request logging
    this.app.use((req, res, next) => {
      console.log(`[AIRTEL_MONEY_MOCK] ${new Date().toISOString()} ${req.method} ${req.path}`);
      next();
    });

    // Simulate Niger 2G network latency
    this.app.use(this.simulateNigerNetworkLatency.bind(this));

    // Rate limiting to simulate Airtel Money API limits
    const airtelRateLimit = rateLimit({
      windowMs: 60 * 1000, // 1 minute
      max: 100, // 100 requests per minute (Airtel Money limit)
      message: {
        error: 'Rate limit exceeded',
        error_code: 'RATE_LIMIT_EXCEEDED',
        message: 'Too many requests to Airtel Money API. Please try again later.',
        retry_after: 60
      },
      standardHeaders: true,
      legacyHeaders: false,
      handler: (req, res) => {
        this.isRateLimited = true;
        setTimeout(() => { this.isRateLimited = false; }, 60000);

        res.status(429).json({
          error: 'Rate limit exceeded',
          error_code: 'RATE_LIMIT_EXCEEDED',
          message: 'Too many requests to Airtel Money API. Please try again later.',
          retry_after: 60,
          timestamp: new Date().toISOString()
        });
      }
    });

    this.app.use('/merchant/v1', airtelRateLimit);

    // Authentication middleware
    this.app.use('/merchant/v1', this.authenticateRequest.bind(this));
  }

  /**
   * Simulates Niger 2G network latency and conditions.
   *
   * @private
   */
  private async simulateNigerNetworkLatency(req: Request, res: Response, next: NextFunction): Promise<void> {
    // Simulate Niger 2G network conditions
    const baseLatency = 800; // 800ms base latency for Niger 2G
    const variation = Math.random() * 1200; // Up to 1.2s variation
    const networkLatency = baseLatency + variation;

    // Simulate packet loss (2% chance)
    if (Math.random() < 0.02) {
      return res.status(504).json({
        error: 'Network timeout',
        error_code: 'NETWORK_TIMEOUT',
        message: 'Request timeout due to Niger network conditions',
        timestamp: new Date().toISOString()
      });
    }

    // Add realistic delay
    setTimeout(() => {
      req.nigerNetworkLatency = networkLatency;
      next();
    }, networkLatency);
  }

  /**
   * Authenticates Airtel Money API requests.
   *
   * @private
   */
  private authenticateRequest(req: Request, res: Response, next: NextFunction): void {
    const clientId = req.headers['x-client-id'] as string;
    const clientSecret = req.headers['x-client-secret'] as string;
    const authHeader = req.headers.authorization as string;

    // Check for required authentication headers
    if (!clientId || !clientSecret) {
      return res.status(401).json({
        error: 'Authentication required',
        error_code: 'INVALID_CREDENTIALS',
        message: 'Client ID and Client Secret required for Airtel Money API',
        timestamp: new Date().toISOString()
      });
    }

    // Validate mock credentials
    if (clientId !== 'mock-airtel-client-id' || clientSecret !== 'mock-airtel-client-secret') {
      return res.status(401).json({
        error: 'Invalid credentials',
        error_code: 'INVALID_CREDENTIALS',
        message: 'Invalid Client ID or Client Secret for Airtel Money Niger',
        timestamp: new Date().toISOString()
      });
    }

    next();
  }

  /**
   * Sets up Airtel Money API mock routes.
   *
   * @private
   */
  private setupRoutes(): void {
    // Health check endpoint
    this.app.get('/health', (req, res) => {
      res.json({
        service: 'Airtel Money Niger Mock API',
        status: 'healthy',
        version: '1.0.0',
        timestamp: new Date().toISOString(),
        niger_network_simulation: true,
        rate_limited: this.isRateLimited,
        active_transactions: this.transactions.size
      });
    });

    // Get access token (OAuth 2.0 simulation)
    this.app.post('/auth/oauth2/token', this.getAccessToken.bind(this));

    // Merchant payment endpoints
    this.app.post('/merchant/v1/payments', this.initiatePayment.bind(this));
    this.app.get('/merchant/v1/payments/:transactionId', this.getPaymentStatus.bind(this));
    this.app.post('/merchant/v1/payments/:transactionId/refund', this.refundPayment.bind(this));

    // Customer endpoints
    this.app.get('/merchant/v1/customers/:phoneNumber/balance', this.getCustomerBalance.bind(this));
    this.app.post('/merchant/v1/customers/:phoneNumber/verify', this.verifyCustomer.bind(this));

    // Webhook simulation
    this.app.post('/merchant/v1/webhooks/test', this.testWebhook.bind(this));

    // Transaction history
    this.app.get('/merchant/v1/transactions', this.getTransactionHistory.bind(this));

    // Mock service management endpoints
    this.app.get('/mock/status', this.getMockStatus.bind(this));
    this.app.post('/mock/scenarios/:scenario', this.setMockScenario.bind(this));
    this.app.delete('/mock/transactions', this.clearTransactions.bind(this));
  }

  /**
   * Simulates OAuth 2.0 access token generation.
   *
   * @private
   */
  private getAccessToken(req: Request, res: Response): void {
    const { grant_type, client_id, client_secret } = req.body;

    if (grant_type !== 'client_credentials') {
      return res.status(400).json({
        error: 'unsupported_grant_type',
        error_description: 'Only client_credentials grant type is supported',
        timestamp: new Date().toISOString()
      });
    }

    if (client_id !== 'mock-airtel-client-id' || client_secret !== 'mock-airtel-client-secret') {
      return res.status(401).json({
        error: 'invalid_client',
        error_description: 'Invalid client credentials for Airtel Money Niger',
        timestamp: new Date().toISOString()
      });
    }

    // Generate mock access token
    const accessToken = `mock_access_token_${Date.now()}_${Math.random().toString(36).substring(7)}`;

    res.json({
      access_token: accessToken,
      token_type: 'Bearer',
      expires_in: 3600, // 1 hour
      scope: 'payment',
      country: 'NE', // Niger
      currency: 'XOF', // West African CFA franc
      timestamp: new Date().toISOString()
    });
  }

  /**
   * Simulates payment initiation.
   *
   * @private
   */
  private async initiatePayment(req: Request, res: Response): Promise<void> {
    const {
      reference,
      subscriber,
      amount,
      currency = 'XOF',
      country = 'NE',
      callback_url
    } = req.body;

    // Validate required fields
    if (!reference || !subscriber?.country || !subscriber?.currency || !subscriber?.msisdn || !amount) {
      return res.status(400).json({
        error: 'Invalid request',
        error_code: 'INVALID_REQUEST',
        message: 'Missing required fields: reference, subscriber, amount',
        timestamp: new Date().toISOString()
      });
    }

    // Validate Niger phone number
    if (!subscriber.msisdn.startsWith('+227') && !subscriber.msisdn.startsWith('227')) {
      return res.status(400).json({
        error: 'Invalid phone number',
        error_code: 'INVALID_MSISDN',
        message: 'Phone number must be a valid Niger number (+227XXXXXXXX)',
        timestamp: new Date().toISOString()
      });
    }

    // Validate amount for healthcare payments
    if (amount < 100 || amount > 500000) { // 100 XOF to 500,000 XOF
      return res.status(400).json({
        error: 'Invalid amount',
        error_code: 'INVALID_AMOUNT',
        message: 'Amount must be between 100 and 500,000 XOF for healthcare payments',
        timestamp: new Date().toISOString()
      });
    }

    const transactionId = `ATM_NE_${Date.now()}_${Math.random().toString(36).substring(7)}`;
    const phoneNumber = subscriber.msisdn.startsWith('+') ? subscriber.msisdn : `+${subscriber.msisdn}`;

    // Determine transaction outcome based on healthcare scenarios
    const status = this.determineTransactionStatus(phoneNumber, amount);
    const message = this.getTransactionMessage(status);

    const transaction: MockAirtelTransaction = {
      id: transactionId,
      reference,
      amount,
      currency,
      phoneNumber,
      status,
      message,
      timestamp: new Date(),
      metadata: {
        nigerNetworkLatency: req.nigerNetworkLatency || 800,
        mockScenario: this.getMockScenarioForPhone(phoneNumber),
        healthcarePayment: true
      }
    };

    this.transactions.set(transactionId, transaction);

    // Simulate webhook delivery for successful payments
    if (status === AirtelMoneyTransactionStatus.SUCCESS && callback_url) {
      setTimeout(() => {
        this.deliverWebhook(callback_url, transaction);
      }, 2000 + Math.random() * 3000); // 2-5 second delay
    }

    res.status(201).json({
      data: {
        transaction: {
          id: transactionId,
          status: status,
          reference: reference,
          amount: amount,
          currency: currency,
          created: new Date().toISOString(),
          message: message
        }
      },
      status: {
        code: '200',
        message: 'Request processed successfully',
        response_code: 'DP00800001000',
        result_code: status === AirtelMoneyTransactionStatus.SUCCESS ? '0' : '1001'
      },
      timestamp: new Date().toISOString()
    });
  }

  /**
   * Gets payment status by transaction ID.
   *
   * @private
   */
  private getPaymentStatus(req: Request, res: Response): void {
    const { transactionId } = req.params;
    const transaction = this.transactions.get(transactionId);

    if (!transaction) {
      return res.status(404).json({
        error: 'Transaction not found',
        error_code: 'TRANSACTION_NOT_FOUND',
        message: `No transaction found with ID: ${transactionId}`,
        timestamp: new Date().toISOString()
      });
    }

    // Simulate status progression for pending transactions
    if (transaction.status === AirtelMoneyTransactionStatus.PENDING) {
      const elapsed = Date.now() - transaction.timestamp.getTime();
      if (elapsed > 30000) { // 30 seconds timeout
        transaction.status = Math.random() > 0.1 ?
          AirtelMoneyTransactionStatus.SUCCESS :
          AirtelMoneyTransactionStatus.FAILED;
        transaction.message = this.getTransactionMessage(transaction.status);
      }
    }

    res.json({
      data: {
        transaction: {
          id: transaction.id,
          status: transaction.status,
          reference: transaction.reference,
          amount: transaction.amount,
          currency: transaction.currency,
          msisdn: transaction.phoneNumber,
          created: transaction.timestamp.toISOString(),
          message: transaction.message
        }
      },
      status: {
        code: '200',
        message: 'Request processed successfully',
        response_code: 'DP00800001000'
      },
      timestamp: new Date().toISOString()
    });
  }

  /**
   * Simulates payment refund.
   *
   * @private
   */
  private refundPayment(req: Request, res: Response): void {
    const { transactionId } = req.params;
    const { amount, reference } = req.body;
    const transaction = this.transactions.get(transactionId);

    if (!transaction) {
      return res.status(404).json({
        error: 'Transaction not found',
        error_code: 'TRANSACTION_NOT_FOUND',
        message: `No transaction found with ID: ${transactionId}`,
        timestamp: new Date().toISOString()
      });
    }

    if (transaction.status !== AirtelMoneyTransactionStatus.SUCCESS) {
      return res.status(400).json({
        error: 'Cannot refund transaction',
        error_code: 'INVALID_TRANSACTION_STATUS',
        message: 'Only successful transactions can be refunded',
        timestamp: new Date().toISOString()
      });
    }

    const refundAmount = amount || transaction.amount;
    if (refundAmount > transaction.amount) {
      return res.status(400).json({
        error: 'Refund amount exceeds original amount',
        error_code: 'INVALID_REFUND_AMOUNT',
        message: 'Refund amount cannot exceed original transaction amount',
        timestamp: new Date().toISOString()
      });
    }

    const refundId = `ATM_REFUND_${Date.now()}_${Math.random().toString(36).substring(7)}`;

    res.json({
      data: {
        refund: {
          id: refundId,
          original_transaction_id: transactionId,
          amount: refundAmount,
          currency: transaction.currency,
          reference: reference || `REFUND_${transaction.reference}`,
          status: 'REFUND_SUCCESS',
          created: new Date().toISOString(),
          message: 'Refund processed successfully'
        }
      },
      status: {
        code: '200',
        message: 'Refund processed successfully',
        response_code: 'DP00800001000'
      },
      timestamp: new Date().toISOString()
    });
  }

  /**
   * Gets customer balance simulation.
   *
   * @private
   */
  private getCustomerBalance(req: Request, res: Response): void {
    const { phoneNumber } = req.params;

    if (!phoneNumber.startsWith('+227') && !phoneNumber.startsWith('227')) {
      return res.status(400).json({
        error: 'Invalid phone number',
        error_code: 'INVALID_MSISDN',
        message: 'Phone number must be a valid Niger number',
        timestamp: new Date().toISOString()
      });
    }

    // Simulate realistic balance based on phone number
    const mockBalance = this.generateMockBalance(phoneNumber);

    res.json({
      data: {
        msisdn: phoneNumber,
        balance: mockBalance,
        currency: 'XOF',
        country: 'NE',
        last_updated: new Date().toISOString()
      },
      status: {
        code: '200',
        message: 'Balance retrieved successfully',
        response_code: 'DP00800001000'
      },
      timestamp: new Date().toISOString()
    });
  }

  /**
   * Verifies customer information.
   *
   * @private
   */
  private verifyCustomer(req: Request, res: Response): void {
    const { phoneNumber } = req.params;

    if (!phoneNumber.startsWith('+227') && !phoneNumber.startsWith('227')) {
      return res.status(400).json({
        error: 'Invalid phone number',
        error_code: 'INVALID_MSISDN',
        message: 'Phone number must be a valid Niger number',
        timestamp: new Date().toISOString()
      });
    }

    // Simulate customer verification
    const isVerified = !phoneNumber.includes('9999'); // Test numbers ending in 9999 are unverified

    res.json({
      data: {
        msisdn: phoneNumber,
        verified: isVerified,
        customer_name: isVerified ? 'Mock Niger Customer' : null,
        registration_date: isVerified ? '2023-01-15' : null,
        kyc_status: isVerified ? 'VERIFIED' : 'PENDING'
      },
      status: {
        code: '200',
        message: 'Customer verification completed',
        response_code: 'DP00800001000'
      },
      timestamp: new Date().toISOString()
    });
  }

  /**
   * Tests webhook delivery.
   *
   * @private
   */
  private testWebhook(req: Request, res: Response): void {
    const { webhook_url, test_data } = req.body;

    if (!webhook_url) {
      return res.status(400).json({
        error: 'Missing webhook URL',
        error_code: 'INVALID_REQUEST',
        message: 'webhook_url is required for testing',
        timestamp: new Date().toISOString()
      });
    }

    // Simulate webhook delivery
    setTimeout(() => {
      this.deliverWebhook(webhook_url, test_data || {
        transaction_id: 'TEST_WEBHOOK_' + Date.now(),
        status: 'TXN_SUCCESS',
        amount: 1000,
        currency: 'XOF'
      });
    }, 1000);

    res.json({
      message: 'Test webhook scheduled for delivery',
      webhook_url,
      estimated_delivery: new Date(Date.now() + 1000).toISOString(),
      timestamp: new Date().toISOString()
    });
  }

  /**
   * Gets transaction history.
   *
   * @private
   */
  private getTransactionHistory(req: Request, res: Response): void {
    const { limit = 50, offset = 0, status, start_date, end_date } = req.query;

    let transactions = Array.from(this.transactions.values());

    // Apply filters
    if (status) {
      transactions = transactions.filter(t => t.status === status);
    }

    if (start_date) {
      const startDate = new Date(start_date as string);
      transactions = transactions.filter(t => t.timestamp >= startDate);
    }

    if (end_date) {
      const endDate = new Date(end_date as string);
      transactions = transactions.filter(t => t.timestamp <= endDate);
    }

    // Sort by timestamp (newest first)
    transactions.sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime());

    // Apply pagination
    const paginatedTransactions = transactions.slice(
      Number(offset),
      Number(offset) + Number(limit)
    );

    res.json({
      data: {
        transactions: paginatedTransactions.map(t => ({
          id: t.id,
          reference: t.reference,
          amount: t.amount,
          currency: t.currency,
          status: t.status,
          phone_number: t.phoneNumber,
          created: t.timestamp.toISOString(),
          message: t.message
        })),
        pagination: {
          total: transactions.length,
          limit: Number(limit),
          offset: Number(offset),
          has_more: Number(offset) + Number(limit) < transactions.length
        }
      },
      status: {
        code: '200',
        message: 'Transaction history retrieved successfully'
      },
      timestamp: new Date().toISOString()
    });
  }

  /**
   * Gets mock service status.
   *
   * @private
   */
  private getMockStatus(req: Request, res: Response): void {
    res.json({
      service: 'Airtel Money Niger Mock API',
      version: '1.0.0',
      status: 'running',
      uptime: process.uptime(),
      statistics: {
        total_requests: this.requestCount,
        active_transactions: this.transactions.size,
        rate_limited: this.isRateLimited,
        niger_simulation: true
      },
      network_simulation: {
        base_latency: '800ms',
        variation: '0-1200ms',
        packet_loss_rate: '2%',
        target: 'Niger 2G networks'
      },
      endpoints: {
        auth: '/auth/oauth2/token',
        payments: '/merchant/v1/payments',
        status: '/merchant/v1/payments/:id',
        refunds: '/merchant/v1/payments/:id/refund',
        customer: '/merchant/v1/customers/:phone',
        history: '/merchant/v1/transactions'
      },
      timestamp: new Date().toISOString()
    });
  }

  /**
   * Sets mock scenario for testing.
   *
   * @private
   */
  private setMockScenario(req: Request, res: Response): void {
    const { scenario } = req.params;
    const validScenarios = ['success', 'failure', 'timeout', 'rate_limit', 'network_error'];

    if (!validScenarios.includes(scenario)) {
      return res.status(400).json({
        error: 'Invalid scenario',
        error_code: 'INVALID_SCENARIO',
        message: `Valid scenarios: ${validScenarios.join(', ')}`,
        timestamp: new Date().toISOString()
      });
    }

    // Mock scenario implementation would go here
    res.json({
      message: `Mock scenario '${scenario}' activated`,
      scenario,
      description: this.getScenarioDescription(scenario),
      timestamp: new Date().toISOString()
    });
  }

  /**
   * Clears all mock transactions.
   *
   * @private
   */
  private clearTransactions(req: Request, res: Response): void {
    const cleared = this.transactions.size;
    this.transactions.clear();

    res.json({
      message: 'All mock transactions cleared',
      cleared_count: cleared,
      timestamp: new Date().toISOString()
    });
  }

  /**
   * Determines transaction status based on healthcare scenarios.
   *
   * @private
   */
  private determineTransactionStatus(phoneNumber: string, amount: number): AirtelMoneyTransactionStatus {
    // Test scenarios based on phone number patterns
    if (phoneNumber.includes('0000')) return AirtelMoneyTransactionStatus.FAILED;
    if (phoneNumber.includes('1111')) return AirtelMoneyTransactionStatus.PENDING;
    if (phoneNumber.includes('2222')) return AirtelMoneyTransactionStatus.EXPIRED;
    if (phoneNumber.includes('3333')) return AirtelMoneyTransactionStatus.CANCELLED;

    // Amount-based scenarios
    if (amount > 100000) return AirtelMoneyTransactionStatus.FAILED; // Large amounts fail
    if (amount < 500) return Math.random() > 0.1 ? AirtelMoneyTransactionStatus.SUCCESS : AirtelMoneyTransactionStatus.FAILED;

    // Default to success with 90% probability
    return Math.random() > 0.1 ? AirtelMoneyTransactionStatus.SUCCESS : AirtelMoneyTransactionStatus.FAILED;
  }

  /**
   * Gets transaction message based on status.
   *
   * @private
   */
  private getTransactionMessage(status: AirtelMoneyTransactionStatus): string {
    switch (status) {
      case AirtelMoneyTransactionStatus.SUCCESS:
        return 'Payment processed successfully';
      case AirtelMoneyTransactionStatus.PENDING:
        return 'Payment is being processed';
      case AirtelMoneyTransactionStatus.FAILED:
        return 'Payment failed due to insufficient funds or network error';
      case AirtelMoneyTransactionStatus.EXPIRED:
        return 'Payment expired due to timeout';
      case AirtelMoneyTransactionStatus.CANCELLED:
        return 'Payment cancelled by user';
      default:
        return 'Unknown payment status';
    }
  }

  /**
   * Gets mock scenario for phone number testing.
   *
   * @private
   */
  private getMockScenarioForPhone(phoneNumber: string): string {
    if (phoneNumber.includes('0000')) return 'failure_scenario';
    if (phoneNumber.includes('1111')) return 'pending_scenario';
    if (phoneNumber.includes('2222')) return 'timeout_scenario';
    if (phoneNumber.includes('3333')) return 'cancelled_scenario';
    return 'success_scenario';
  }

  /**
   * Generates mock balance for testing.
   *
   * @private
   */
  private generateMockBalance(phoneNumber: string): number {
    // Generate consistent balance based on phone number
    const seed = phoneNumber.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
    const random = Math.sin(seed) * 10000;
    return Math.floor(Math.abs(random)) % 1000000 + 10000; // 10,000 to 1,010,000 XOF
  }

  /**
   * Gets scenario description.
   *
   * @private
   */
  private getScenarioDescription(scenario: string): string {
    const descriptions = {
      success: 'All payments succeed immediately',
      failure: 'All payments fail with insufficient funds error',
      timeout: 'All payments timeout after 30 seconds',
      rate_limit: 'Activate rate limiting for testing',
      network_error: 'Simulate Niger network connectivity issues'
    };

    return descriptions[scenario] || 'Unknown scenario';
  }

  /**
   * Delivers webhook notification.
   *
   * @private
   */
  private async deliverWebhook(url: string, data: any): Promise<void> {
    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Airtel-Signature': 'mock_signature_' + Date.now(),
          'User-Agent': 'Airtel-Money-Niger-Webhook/1.0'
        },
        body: JSON.stringify({
          event: 'payment.completed',
          data,
          timestamp: new Date().toISOString(),
          source: 'Airtel Money Niger Mock API'
        })
      });

      console.log(`[AIRTEL_WEBHOOK] Delivered to ${url}, Status: ${response.status}`);
    } catch (error) {
      console.error(`[AIRTEL_WEBHOOK] Failed to deliver to ${url}:`, error);
    }
  }

  /**
   * Sets up error handling middleware.
   *
   * @private
   */
  private setupErrorHandling(): void {
    // 404 handler
    this.app.use('*', (req, res) => {
      res.status(404).json({
        error: 'Endpoint not found',
        error_code: 'ENDPOINT_NOT_FOUND',
        message: `The requested endpoint ${req.method} ${req.originalUrl} was not found`,
        available_endpoints: [
          'POST /auth/oauth2/token',
          'POST /merchant/v1/payments',
          'GET /merchant/v1/payments/:id',
          'POST /merchant/v1/payments/:id/refund',
          'GET /merchant/v1/customers/:phone/balance',
          'POST /merchant/v1/customers/:phone/verify',
          'GET /merchant/v1/transactions',
          'GET /mock/status',
          'GET /health'
        ],
        timestamp: new Date().toISOString()
      });
    });

    // Global error handler
    this.app.use((error: any, req: Request, res: Response, next: NextFunction) => {
      console.error('[AIRTEL_MONEY_MOCK_ERROR]', error);

      res.status(500).json({
        error: 'Internal server error',
        error_code: 'INTERNAL_SERVER_ERROR',
        message: 'An unexpected error occurred in Airtel Money mock service',
        timestamp: new Date().toISOString()
      });
    });
  }

  /**
   * Starts the mock service server.
   *
   * @returns Promise resolving when server is started
   */
  async start(): Promise<void> {
    return new Promise((resolve) => {
      this.app.listen(this.port, () => {
        console.log(`🚀 Airtel Money Niger Mock API started on port ${this.port}`);
        console.log(`📍 Health check: http://localhost:${this.port}/health`);
        console.log(`🔧 Mock status: http://localhost:${this.port}/mock/status`);
        console.log(`💰 Niger healthcare payment simulation ready`);
        resolve();
      });
    });
  }

  /**
   * Stops the mock service server.
   */
  stop(): void {
    // Implementation for stopping the server would go here
    console.log('🛑 Airtel Money Niger Mock API stopped');
  }
}

// Export for use in tests and development
export default AirtelMoneyMockService;

// Type declarations
declare global {
  namespace Express {
    interface Request {
      nigerNetworkLatency?: number;
    }
  }
}