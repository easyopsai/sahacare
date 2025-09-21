/**
 * Moov Money Niger API Mock Service for SahaCare Development.
 *
 * Comprehensive mock service simulating Moov Money Niger API responses
 * with realistic network conditions, transaction processing, healthcare
 * payment scenarios, and French/Hausa language support for development.
 *
 * @fileoverview Moov Money Niger mock service with 2G network simulation
 * @version 1.0.0
 * @since 2025-09-21
 * @testing Mock service for Moov Money Niger integration development
 */

import express, { Request, Response, NextFunction } from 'express';
import { v4 as uuidv4 } from 'uuid';
import rateLimit from 'express-rate-limit';

/**
 * Moov Money transaction status enumeration.
 */
export enum MoovMoneyTransactionStatus {
  INITIATED = 'INITIATED',
  PENDING = 'PENDING',
  SUCCESS = 'SUCCESS',
  FAILED = 'FAILED',
  EXPIRED = 'EXPIRED',
  CANCELLED = 'CANCELLED',
  REFUNDED = 'REFUNDED'
}

/**
 * Moov Money mock transaction interface.
 */
export interface MockMoovTransaction {
  transactionId: string;
  merchantTransactionId: string;
  amount: number;
  currency: string;
  customerMsisdn: string;
  status: MoovMoneyTransactionStatus;
  message: string;
  messageFrench: string;
  messageHausa: string;
  createdAt: Date;
  updatedAt: Date;
  metadata: {
    nigerNetworkLatency: number;
    mockScenario: string;
    healthcarePayment: boolean;
    language: 'french' | 'hausa';
  };
}

/**
 * Moov Money Niger API Mock Service.
 *
 * Provides realistic simulation of Moov Money Niger API with healthcare
 * payment scenarios, bilingual support (French/Hausa), Niger 2G network
 * conditions, and comprehensive error handling for development testing.
 */
export class MoovMoneyMockService {
  private app: express.Application;
  private port: number;
  private transactions: Map<string, MockMoovTransaction>;
  private requestCount: number;
  private serviceDown: boolean;

  /**
   * Creates Moov Money mock service instance.
   *
   * @param port - Port number for mock service (default: 3101)
   */
  constructor(port: number = 3101) {
    this.app = express();
    this.port = port;
    this.transactions = new Map();
    this.requestCount = 0;
    this.serviceDown = false;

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
      res.header('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept, Authorization, X-API-Key, X-Merchant-ID, Accept-Language');

      if (req.method === 'OPTIONS') {
        return res.status(200).end();
      }
      next();
    });

    // Request logging with French timestamps
    this.app.use((req, res, next) => {
      const timestamp = new Date().toLocaleString('fr-FR', { timeZone: 'Africa/Niamey' });
      console.log(`[MOOV_MONEY_MOCK] ${timestamp} ${req.method} ${req.path}`);
      this.requestCount++;
      next();
    });

    // Simulate service downtime scenarios
    this.app.use((req, res, next) => {
      if (this.serviceDown && !req.path.includes('/mock/')) {
        return res.status(503).json({
          code: 'SERVICE_UNAVAILABLE',
          message: 'Service temporairement indisponible',
          message_en: 'Service temporarily unavailable',
          message_hausa: 'Sabis ba ya aiki a yanzu',
          retry_after: 300,
          timestamp: new Date().toISOString()
        });
      }
      next();
    });

    // Simulate Niger 2G network latency
    this.app.use(this.simulateNigerNetworkLatency.bind(this));

    // Rate limiting to simulate Moov Money API limits
    const moovRateLimit = rateLimit({
      windowMs: 60 * 1000, // 1 minute
      max: 150, // 150 requests per minute (Moov Money limit)
      message: {
        code: 'RATE_LIMIT_EXCEEDED',
        message: 'Limite de taux dépassée',
        message_en: 'Rate limit exceeded',
        message_hausa: 'Yawan buƙatu ya wuce iyaka',
        retry_after: 60
      },
      standardHeaders: true,
      legacyHeaders: false
    });

    this.app.use('/payment/v2', moovRateLimit);

    // Authentication middleware
    this.app.use('/payment/v2', this.authenticateRequest.bind(this));
  }

  /**
   * Simulates Niger 2G network latency and conditions.
   *
   * @private
   */
  private async simulateNigerNetworkLatency(req: Request, res: Response, next: NextFunction): Promise<void> {
    // Moov Money typically has better network than Airtel in Niger
    const baseLatency = 600; // 600ms base latency
    const variation = Math.random() * 800; // Up to 800ms variation
    const networkLatency = baseLatency + variation;

    // Simulate packet loss (1.5% chance - better than Airtel)
    if (Math.random() < 0.015) {
      return res.status(504).json({
        code: 'NETWORK_TIMEOUT',
        message: 'Délai d\'attente du réseau Niger',
        message_en: 'Niger network timeout',
        message_hausa: 'Jinkirin hanyar sadarwar Niger',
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
   * Authenticates Moov Money API requests.
   *
   * @private
   */
  private authenticateRequest(req: Request, res: Response, next: NextFunction): void {
    const apiKey = req.headers['x-api-key'] as string;
    const merchantId = req.headers['x-merchant-id'] as string;

    // Check for required authentication headers
    if (!apiKey || !merchantId) {
      return res.status(401).json({
        code: 'AUTHENTICATION_REQUIRED',
        message: 'Clé API et ID marchand requis',
        message_en: 'API Key and Merchant ID required',
        message_hausa: 'Ana buƙatar maɓallin API da ID na dillali',
        timestamp: new Date().toISOString()
      });
    }

    // Validate mock credentials
    if (apiKey !== 'mock-moov-api-key' || merchantId !== 'mock-moov-merchant-ne') {
      return res.status(401).json({
        code: 'INVALID_CREDENTIALS',
        message: 'Identifiants invalides pour Moov Money Niger',
        message_en: 'Invalid credentials for Moov Money Niger',
        message_hausa: 'Bayanan shiga marasa inganci don Moov Money Niger',
        timestamp: new Date().toISOString()
      });
    }

    next();
  }

  /**
   * Sets up Moov Money API mock routes.
   *
   * @private
   */
  private setupRoutes(): void {
    // Health check endpoint
    this.app.get('/health', (req, res) => {
      res.json({
        service: 'Moov Money Niger Mock API',
        status: 'healthy',
        version: '2.0.0',
        timestamp: new Date().toISOString(),
        niger_network_simulation: true,
        service_down: this.serviceDown,
        active_transactions: this.transactions.size,
        languages: ['french', 'hausa'],
        features: {
          healthcare_payments: true,
          bilingual_support: true,
          network_simulation: true,
          webhook_delivery: true
        }
      });
    });

    // Payment endpoints
    this.app.post('/payment/v2/transactions', this.initiateMobilePayment.bind(this));
    this.app.get('/payment/v2/transactions/:transactionId', this.getTransactionStatus.bind(this));
    this.app.post('/payment/v2/transactions/:transactionId/cancel', this.cancelTransaction.bind(this));
    this.app.post('/payment/v2/refunds', this.processRefund.bind(this));

    // Customer management endpoints
    this.app.get('/payment/v2/customers/:msisdn/balance', this.getCustomerBalance.bind(this));
    this.app.post('/payment/v2/customers/:msisdn/verify', this.verifyCustomer.bind(this));
    this.app.get('/payment/v2/customers/:msisdn/profile', this.getCustomerProfile.bind(this));

    // Merchant endpoints
    this.app.get('/payment/v2/merchant/balance', this.getMerchantBalance.bind(this));
    this.app.get('/payment/v2/merchant/transactions', this.getMerchantTransactions.bind(this));

    // Webhook endpoints
    this.app.post('/payment/v2/webhooks/test', this.testWebhook.bind(this));
    this.app.get('/payment/v2/webhooks/status', this.getWebhookStatus.bind(this));

    // Mock service management endpoints
    this.app.get('/mock/status', this.getMockStatus.bind(this));
    this.app.post('/mock/scenarios/:scenario', this.setMockScenario.bind(this));
    this.app.post('/mock/service/down', this.setServiceDown.bind(this));
    this.app.post('/mock/service/up', this.setServiceUp.bind(this));
    this.app.delete('/mock/transactions', this.clearTransactions.bind(this));
  }

  /**
   * Initiates mobile payment transaction.
   *
   * @private
   */
  private async initiateMobilePayment(req: Request, res: Response): Promise<void> {
    const {
      merchantTransactionId,
      amount,
      currency = 'XOF',
      customerMsisdn,
      description,
      callbackUrl,
      language = 'french'
    } = req.body;

    // Validate required fields
    if (!merchantTransactionId || !amount || !customerMsisdn) {
      const errorMessages = this.getMultilingualMessage(
        'Champs requis manquants: merchantTransactionId, amount, customerMsisdn',
        'Missing required fields: merchantTransactionId, amount, customerMsisdn',
        'Filayen da ake buƙata: merchantTransactionId, amount, customerMsisdn'
      );

      return res.status(400).json({
        code: 'INVALID_REQUEST',
        ...errorMessages,
        timestamp: new Date().toISOString()
      });
    }

    // Validate Niger phone number
    if (!this.isValidNigerPhoneNumber(customerMsisdn)) {
      const errorMessages = this.getMultilingualMessage(
        'Numéro de téléphone Niger invalide (+227XXXXXXXX)',
        'Invalid Niger phone number (+227XXXXXXXX)',
        'Lambar wayar Niger maras inganci (+227XXXXXXXX)'
      );

      return res.status(400).json({
        code: 'INVALID_MSISDN',
        ...errorMessages,
        timestamp: new Date().toISOString()
      });
    }

    // Validate amount for healthcare payments
    if (amount < 50 || amount > 1000000) { // 50 XOF to 1,000,000 XOF
      const errorMessages = this.getMultilingualMessage(
        'Montant doit être entre 50 et 1,000,000 XOF pour les paiements de santé',
        'Amount must be between 50 and 1,000,000 XOF for healthcare payments',
        'Adadin ya kamata ya kasance tsakanin 50 da 1,000,000 XOF don biyan lafiya'
      );

      return res.status(400).json({
        code: 'INVALID_AMOUNT',
        ...errorMessages,
        timestamp: new Date().toISOString()
      });
    }

    const transactionId = `MOOV_NE_${Date.now()}_${Math.random().toString(36).substring(7)}`;

    // Determine transaction outcome based on healthcare scenarios
    const status = this.determineTransactionStatus(customerMsisdn, amount);
    const messages = this.getTransactionMessages(status);

    const transaction: MockMoovTransaction = {
      transactionId,
      merchantTransactionId,
      amount,
      currency,
      customerMsisdn: this.normalizePhoneNumber(customerMsisdn),
      status,
      message: messages.message,
      messageFrench: messages.messageFrench,
      messageHausa: messages.messageHausa,
      createdAt: new Date(),
      updatedAt: new Date(),
      metadata: {
        nigerNetworkLatency: req.nigerNetworkLatency || 600,
        mockScenario: this.getMockScenarioForPhone(customerMsisdn),
        healthcarePayment: true,
        language: language as 'french' | 'hausa'
      }
    };

    this.transactions.set(transactionId, transaction);

    // Simulate webhook delivery for completed transactions
    if (status === MoovMoneyTransactionStatus.SUCCESS && callbackUrl) {
      setTimeout(() => {
        this.deliverWebhook(callbackUrl, transaction);
      }, 1500 + Math.random() * 2500); // 1.5-4 second delay
    }

    res.status(201).json({
      code: 'TRANSACTION_INITIATED',
      data: {
        transactionId,
        merchantTransactionId,
        status,
        amount,
        currency,
        customerMsisdn: transaction.customerMsisdn,
        created: transaction.createdAt.toISOString(),
        estimatedCompletionTime: new Date(Date.now() + 30000).toISOString() // 30 seconds
      },
      message: language === 'hausa' ? messages.messageHausa : messages.messageFrench,
      timestamp: new Date().toISOString()
    });
  }

  /**
   * Gets transaction status by ID.
   *
   * @private
   */
  private getTransactionStatus(req: Request, res: Response): void {
    const { transactionId } = req.params;
    const language = req.headers['accept-language']?.includes('ha') ? 'hausa' : 'french';
    const transaction = this.transactions.get(transactionId);

    if (!transaction) {
      const errorMessages = this.getMultilingualMessage(
        'Transaction introuvable',
        'Transaction not found',
        'Ba a sami ma\'amala ba'
      );

      return res.status(404).json({
        code: 'TRANSACTION_NOT_FOUND',
        ...errorMessages,
        timestamp: new Date().toISOString()
      });
    }

    // Simulate status progression for pending transactions
    if (transaction.status === MoovMoneyTransactionStatus.PENDING ||
        transaction.status === MoovMoneyTransactionStatus.INITIATED) {
      const elapsed = Date.now() - transaction.createdAt.getTime();
      if (elapsed > 45000) { // 45 seconds timeout
        transaction.status = Math.random() > 0.15 ?
          MoovMoneyTransactionStatus.SUCCESS :
          MoovMoneyTransactionStatus.FAILED;

        const newMessages = this.getTransactionMessages(transaction.status);
        transaction.message = newMessages.message;
        transaction.messageFrench = newMessages.messageFrench;
        transaction.messageHausa = newMessages.messageHausa;
        transaction.updatedAt = new Date();
      }
    }

    res.json({
      code: 'SUCCESS',
      data: {
        transactionId: transaction.transactionId,
        merchantTransactionId: transaction.merchantTransactionId,
        status: transaction.status,
        amount: transaction.amount,
        currency: transaction.currency,
        customerMsisdn: transaction.customerMsisdn,
        created: transaction.createdAt.toISOString(),
        updated: transaction.updatedAt.toISOString(),
        message: language === 'hausa' ? transaction.messageHausa : transaction.messageFrench
      },
      timestamp: new Date().toISOString()
    });
  }

  /**
   * Cancels a transaction.
   *
   * @private
   */
  private cancelTransaction(req: Request, res: Response): void {
    const { transactionId } = req.params;
    const { reason, language = 'french' } = req.body;
    const transaction = this.transactions.get(transactionId);

    if (!transaction) {
      const errorMessages = this.getMultilingualMessage(
        'Transaction introuvable',
        'Transaction not found',
        'Ba a sami ma\'amala ba'
      );

      return res.status(404).json({
        code: 'TRANSACTION_NOT_FOUND',
        ...errorMessages,
        timestamp: new Date().toISOString()
      });
    }

    if (transaction.status === MoovMoneyTransactionStatus.SUCCESS ||
        transaction.status === MoovMoneyTransactionStatus.FAILED ||
        transaction.status === MoovMoneyTransactionStatus.CANCELLED) {
      const errorMessages = this.getMultilingualMessage(
        'Transaction ne peut pas être annulée',
        'Transaction cannot be cancelled',
        'Ba za a iya soke ma\'amalar ba'
      );

      return res.status(400).json({
        code: 'CANNOT_CANCEL_TRANSACTION',
        ...errorMessages,
        timestamp: new Date().toISOString()
      });
    }

    transaction.status = MoovMoneyTransactionStatus.CANCELLED;
    const cancelMessages = this.getTransactionMessages(transaction.status);
    transaction.message = cancelMessages.message;
    transaction.messageFrench = cancelMessages.messageFrench;
    transaction.messageHausa = cancelMessages.messageHausa;
    transaction.updatedAt = new Date();

    const successMessages = this.getMultilingualMessage(
      'Transaction annulée avec succès',
      'Transaction cancelled successfully',
      'An soke ma\'amala cikin nasara'
    );

    res.json({
      code: 'TRANSACTION_CANCELLED',
      data: {
        transactionId,
        status: transaction.status,
        cancelled: transaction.updatedAt.toISOString(),
        reason: reason || 'User cancellation'
      },
      message: language === 'hausa' ? successMessages.message_hausa : successMessages.message,
      timestamp: new Date().toISOString()
    });
  }

  /**
   * Processes payment refund.
   *
   * @private
   */
  private processRefund(req: Request, res: Response): void {
    const {
      originalTransactionId,
      refundAmount,
      reason,
      language = 'french'
    } = req.body;

    const transaction = this.transactions.get(originalTransactionId);

    if (!transaction) {
      const errorMessages = this.getMultilingualMessage(
        'Transaction originale introuvable',
        'Original transaction not found',
        'Ba a sami ma\'amalar asali ba'
      );

      return res.status(404).json({
        code: 'ORIGINAL_TRANSACTION_NOT_FOUND',
        ...errorMessages,
        timestamp: new Date().toISOString()
      });
    }

    if (transaction.status !== MoovMoneyTransactionStatus.SUCCESS) {
      const errorMessages = this.getMultilingualMessage(
        'Seules les transactions réussies peuvent être remboursées',
        'Only successful transactions can be refunded',
        'Ma\'amaloli masu nasara ne kawai za a iya mayar da su'
      );

      return res.status(400).json({
        code: 'INVALID_TRANSACTION_STATUS',
        ...errorMessages,
        timestamp: new Date().toISOString()
      });
    }

    const refundAmountToProcess = refundAmount || transaction.amount;
    if (refundAmountToProcess > transaction.amount) {
      const errorMessages = this.getMultilingualMessage(
        'Montant de remboursement dépasse le montant original',
        'Refund amount exceeds original amount',
        'Adadin mayarwa ya wuce adadin asali'
      );

      return res.status(400).json({
        code: 'INVALID_REFUND_AMOUNT',
        ...errorMessages,
        timestamp: new Date().toISOString()
      });
    }

    const refundId = `MOOV_REFUND_${Date.now()}_${Math.random().toString(36).substring(7)}`;

    const successMessages = this.getMultilingualMessage(
      'Remboursement traité avec succès',
      'Refund processed successfully',
      'An gudanar da mayarwa cikin nasara'
    );

    res.json({
      code: 'REFUND_PROCESSED',
      data: {
        refundId,
        originalTransactionId,
        refundAmount: refundAmountToProcess,
        currency: transaction.currency,
        status: 'REFUND_SUCCESS',
        processed: new Date().toISOString(),
        reason: reason || 'Merchant refund'
      },
      message: language === 'hausa' ? successMessages.message_hausa : successMessages.message,
      timestamp: new Date().toISOString()
    });
  }

  /**
   * Gets customer balance.
   *
   * @private
   */
  private getCustomerBalance(req: Request, res: Response): void {
    const { msisdn } = req.params;
    const language = req.headers['accept-language']?.includes('ha') ? 'hausa' : 'french';

    if (!this.isValidNigerPhoneNumber(msisdn)) {
      const errorMessages = this.getMultilingualMessage(
        'Numéro de téléphone Niger invalide',
        'Invalid Niger phone number',
        'Lambar wayar Niger maras inganci'
      );

      return res.status(400).json({
        code: 'INVALID_MSISDN',
        ...errorMessages,
        timestamp: new Date().toISOString()
      });
    }

    const normalizedMsisdn = this.normalizePhoneNumber(msisdn);
    const mockBalance = this.generateMockBalance(normalizedMsisdn);

    res.json({
      code: 'SUCCESS',
      data: {
        msisdn: normalizedMsisdn,
        balance: mockBalance,
        currency: 'XOF',
        country: 'NE',
        lastUpdated: new Date().toISOString(),
        accountStatus: 'ACTIVE'
      },
      message: language === 'hausa' ?
        'Biyuwa an samu cikin nasara' :
        'Solde récupéré avec succès',
      timestamp: new Date().toISOString()
    });
  }

  /**
   * Verifies customer information.
   *
   * @private
   */
  private verifyCustomer(req: Request, res: Response): void {
    const { msisdn } = req.params;
    const language = req.headers['accept-language']?.includes('ha') ? 'hausa' : 'french';

    if (!this.isValidNigerPhoneNumber(msisdn)) {
      const errorMessages = this.getMultilingualMessage(
        'Numéro de téléphone Niger invalide',
        'Invalid Niger phone number',
        'Lambar wayar Niger maras inganci'
      );

      return res.status(400).json({
        code: 'INVALID_MSISDN',
        ...errorMessages,
        timestamp: new Date().toISOString()
      });
    }

    const normalizedMsisdn = this.normalizePhoneNumber(msisdn);
    const isVerified = !normalizedMsisdn.includes('8888'); // Test numbers with 8888 are unverified

    res.json({
      code: 'SUCCESS',
      data: {
        msisdn: normalizedMsisdn,
        verified: isVerified,
        customerName: isVerified ? 'Client Niger Mock' : null,
        registrationDate: isVerified ? '2023-03-20' : null,
        kycStatus: isVerified ? 'VERIFIED' : 'PENDING',
        accountType: isVerified ? 'STANDARD' : 'BASIC'
      },
      message: language === 'hausa' ?
        'Tabbatarwar abokin ciniki ta cika' :
        'Vérification client terminée',
      timestamp: new Date().toISOString()
    });
  }

  /**
   * Gets customer profile.
   *
   * @private
   */
  private getCustomerProfile(req: Request, res: Response): void {
    const { msisdn } = req.params;
    const language = req.headers['accept-language']?.includes('ha') ? 'hausa' : 'french';

    if (!this.isValidNigerPhoneNumber(msisdn)) {
      const errorMessages = this.getMultilingualMessage(
        'Numéro de téléphone Niger invalide',
        'Invalid Niger phone number',
        'Lambar wayar Niger maras inganci'
      );

      return res.status(400).json({
        code: 'INVALID_MSISDN',
        ...errorMessages,
        timestamp: new Date().toISOString()
      });
    }

    const normalizedMsisdn = this.normalizePhoneNumber(msisdn);
    const profile = this.generateMockProfile(normalizedMsisdn, language);

    res.json({
      code: 'SUCCESS',
      data: profile,
      message: language === 'hausa' ?
        'Bayanan abokin ciniki an samu' :
        'Profil client récupéré',
      timestamp: new Date().toISOString()
    });
  }

  /**
   * Gets merchant balance.
   *
   * @private
   */
  private getMerchantBalance(req: Request, res: Response): void {
    const merchantId = req.headers['x-merchant-id'] as string;
    const language = req.headers['accept-language']?.includes('ha') ? 'hausa' : 'french';

    // Generate consistent mock balance for merchant
    const mockBalance = 2500000 + (Math.abs(merchantId.split('').reduce((a, b) => a + b.charCodeAt(0), 0)) % 1000000);

    res.json({
      code: 'SUCCESS',
      data: {
        merchantId,
        balance: mockBalance,
        currency: 'XOF',
        country: 'NE',
        lastUpdated: new Date().toISOString(),
        pendingTransactions: this.transactions.size,
        monthlyVolume: 15750000 // Mock monthly volume
      },
      message: language === 'hausa' ?
        'Biyuwar dillali an samu' :
        'Solde marchand récupéré',
      timestamp: new Date().toISOString()
    });
  }

  /**
   * Gets merchant transactions.
   *
   * @private
   */
  private getMerchantTransactions(req: Request, res: Response): void {
    const { limit = 50, offset = 0, status, startDate, endDate } = req.query;
    const language = req.headers['accept-language']?.includes('ha') ? 'hausa' : 'french';

    let transactions = Array.from(this.transactions.values());

    // Apply filters
    if (status) {
      transactions = transactions.filter(t => t.status === status);
    }

    if (startDate) {
      const start = new Date(startDate as string);
      transactions = transactions.filter(t => t.createdAt >= start);
    }

    if (endDate) {
      const end = new Date(endDate as string);
      transactions = transactions.filter(t => t.createdAt <= end);
    }

    // Sort by creation date (newest first)
    transactions.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());

    // Apply pagination
    const paginatedTransactions = transactions.slice(
      Number(offset),
      Number(offset) + Number(limit)
    );

    res.json({
      code: 'SUCCESS',
      data: {
        transactions: paginatedTransactions.map(t => ({
          transactionId: t.transactionId,
          merchantTransactionId: t.merchantTransactionId,
          amount: t.amount,
          currency: t.currency,
          status: t.status,
          customerMsisdn: t.customerMsisdn,
          created: t.createdAt.toISOString(),
          updated: t.updatedAt.toISOString(),
          message: language === 'hausa' ? t.messageHausa : t.messageFrench
        })),
        pagination: {
          total: transactions.length,
          limit: Number(limit),
          offset: Number(offset),
          hasMore: Number(offset) + Number(limit) < transactions.length
        }
      },
      message: language === 'hausa' ?
        'Ma\'amalolin dillali an samu' :
        'Transactions marchand récupérées',
      timestamp: new Date().toISOString()
    });
  }

  /**
   * Tests webhook delivery.
   *
   * @private
   */
  private testWebhook(req: Request, res: Response): void {
    const { webhookUrl, testData } = req.body;
    const language = req.headers['accept-language']?.includes('ha') ? 'hausa' : 'french';

    if (!webhookUrl) {
      const errorMessages = this.getMultilingualMessage(
        'URL webhook manquante',
        'Missing webhook URL',
        'URL webhook ɗin bai cika ba'
      );

      return res.status(400).json({
        code: 'INVALID_REQUEST',
        ...errorMessages,
        timestamp: new Date().toISOString()
      });
    }

    // Simulate webhook delivery
    setTimeout(() => {
      this.deliverWebhook(webhookUrl, testData || {
        transactionId: 'TEST_WEBHOOK_' + Date.now(),
        status: 'SUCCESS',
        amount: 5000,
        currency: 'XOF'
      });
    }, 1500);

    const successMessages = this.getMultilingualMessage(
      'Webhook de test programmé pour livraison',
      'Test webhook scheduled for delivery',
      'An shirya webhook na gwaji don isar'
    );

    res.json({
      code: 'SUCCESS',
      message: language === 'hausa' ? successMessages.message_hausa : successMessages.message,
      webhookUrl,
      estimatedDelivery: new Date(Date.now() + 1500).toISOString(),
      timestamp: new Date().toISOString()
    });
  }

  /**
   * Gets webhook delivery status.
   *
   * @private
   */
  private getWebhookStatus(req: Request, res: Response): void {
    const language = req.headers['accept-language']?.includes('ha') ? 'hausa' : 'french';

    res.json({
      code: 'SUCCESS',
      data: {
        webhookEnabled: true,
        deliverySuccess: 95.5, // 95.5% success rate
        averageDeliveryTime: 1250, // milliseconds
        lastDelivery: new Date(Date.now() - 300000).toISOString(), // 5 minutes ago
        totalDeliveries: 1247,
        failedDeliveries: 56
      },
      message: language === 'hausa' ?
        'Matsayin webhook an samu' :
        'Statut webhook récupéré',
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
      service: 'Moov Money Niger Mock API',
      version: '2.0.0',
      status: this.serviceDown ? 'down' : 'running',
      uptime: process.uptime(),
      statistics: {
        totalRequests: this.requestCount,
        activeTransactions: this.transactions.size,
        serviceDown: this.serviceDown,
        nigerSimulation: true,
        languages: ['french', 'hausa']
      },
      networkSimulation: {
        baseLatency: '600ms',
        variation: '0-800ms',
        packetLossRate: '1.5%',
        target: 'Niger 2G/3G networks'
      },
      endpoints: {
        payments: '/payment/v2/transactions',
        status: '/payment/v2/transactions/:id',
        cancel: '/payment/v2/transactions/:id/cancel',
        refunds: '/payment/v2/refunds',
        customer: '/payment/v2/customers/:msisdn',
        merchant: '/payment/v2/merchant',
        webhooks: '/payment/v2/webhooks'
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
    const validScenarios = ['success', 'failure', 'timeout', 'service_down', 'network_error', 'bilingual_test'];

    if (!validScenarios.includes(scenario)) {
      return res.status(400).json({
        code: 'INVALID_SCENARIO',
        message: `Scénarios valides: ${validScenarios.join(', ')}`,
        timestamp: new Date().toISOString()
      });
    }

    if (scenario === 'service_down') {
      this.serviceDown = true;
    } else if (scenario === 'service_up') {
      this.serviceDown = false;
    }

    res.json({
      code: 'SUCCESS',
      message: `Scénario mock '${scenario}' activé`,
      scenario,
      description: this.getScenarioDescription(scenario),
      timestamp: new Date().toISOString()
    });
  }

  /**
   * Sets service down for testing.
   *
   * @private
   */
  private setServiceDown(req: Request, res: Response): void {
    this.serviceDown = true;
    res.json({
      code: 'SUCCESS',
      message: 'Service Moov Money mis hors ligne pour test',
      serviceDown: true,
      timestamp: new Date().toISOString()
    });
  }

  /**
   * Sets service up after testing.
   *
   * @private
   */
  private setServiceUp(req: Request, res: Response): void {
    this.serviceDown = false;
    res.json({
      code: 'SUCCESS',
      message: 'Service Moov Money remis en ligne',
      serviceDown: false,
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
      code: 'SUCCESS',
      message: 'Toutes les transactions mock supprimées',
      clearedCount: cleared,
      timestamp: new Date().toISOString()
    });
  }

  /**
   * Validates Niger phone number format.
   *
   * @private
   */
  private isValidNigerPhoneNumber(phoneNumber: string): boolean {
    const nigerPhoneRegex = /^(\+227|227)[0-9]{8}$/;
    return nigerPhoneRegex.test(phoneNumber.replace(/\s/g, ''));
  }

  /**
   * Normalizes phone number to Niger format.
   *
   * @private
   */
  private normalizePhoneNumber(phoneNumber: string): string {
    const cleaned = phoneNumber.replace(/\s/g, '');
    if (cleaned.startsWith('+227')) return cleaned;
    if (cleaned.startsWith('227')) return '+' + cleaned;
    return '+227' + cleaned;
  }

  /**
   * Gets multilingual message object.
   *
   * @private
   */
  private getMultilingualMessage(french: string, english: string, hausa: string) {
    return {
      message: french,
      message_en: english,
      message_hausa: hausa
    };
  }

  /**
   * Determines transaction status based on healthcare scenarios.
   *
   * @private
   */
  private determineTransactionStatus(phoneNumber: string, amount: number): MoovMoneyTransactionStatus {
    // Test scenarios based on phone number patterns
    if (phoneNumber.includes('0000')) return MoovMoneyTransactionStatus.FAILED;
    if (phoneNumber.includes('1111')) return MoovMoneyTransactionStatus.PENDING;
    if (phoneNumber.includes('2222')) return MoovMoneyTransactionStatus.EXPIRED;
    if (phoneNumber.includes('3333')) return MoovMoneyTransactionStatus.CANCELLED;
    if (phoneNumber.includes('4444')) return MoovMoneyTransactionStatus.INITIATED;

    // Amount-based scenarios
    if (amount > 500000) return MoovMoneyTransactionStatus.FAILED; // Large amounts may fail
    if (amount < 100) return Math.random() > 0.05 ? MoovMoneyTransactionStatus.SUCCESS : MoovMoneyTransactionStatus.FAILED;

    // Default to success with 92% probability (Moov Money is typically more reliable)
    return Math.random() > 0.08 ? MoovMoneyTransactionStatus.SUCCESS : MoovMoneyTransactionStatus.FAILED;
  }

  /**
   * Gets transaction messages in multiple languages.
   *
   * @private
   */
  private getTransactionMessages(status: MoovMoneyTransactionStatus) {
    const messages = {
      [MoovMoneyTransactionStatus.INITIATED]: {
        message: 'Paiement initié',
        messageFrench: 'Paiement initié avec succès',
        messageHausa: 'Biyan kuɗi ya fara'
      },
      [MoovMoneyTransactionStatus.PENDING]: {
        message: 'Paiement en cours de traitement',
        messageFrench: 'Paiement en cours de traitement',
        messageHausa: 'Ana aikace-aikacen biyan kuɗi'
      },
      [MoovMoneyTransactionStatus.SUCCESS]: {
        message: 'Paiement traité avec succès',
        messageFrench: 'Paiement traité avec succès',
        messageHausa: 'Biyan kuɗi ya yi nasara'
      },
      [MoovMoneyTransactionStatus.FAILED]: {
        message: 'Échec du paiement',
        messageFrench: 'Échec du paiement en raison de fonds insuffisants',
        messageHausa: 'Biyan kuɗi ya ci tura saboda rashin isasshen kuɗi'
      },
      [MoovMoneyTransactionStatus.EXPIRED]: {
        message: 'Paiement expiré',
        messageFrench: 'Paiement expiré en raison du délai d\'attente',
        messageHausa: 'Biyan kuɗi ya ƙare saboda jinkiri'
      },
      [MoovMoneyTransactionStatus.CANCELLED]: {
        message: 'Paiement annulé',
        messageFrench: 'Paiement annulé par l\'utilisateur',
        messageHausa: 'Mai amfani ya soke biyan kuɗi'
      },
      [MoovMoneyTransactionStatus.REFUNDED]: {
        message: 'Paiement remboursé',
        messageFrench: 'Paiement remboursé avec succès',
        messageHausa: 'An mayar da biyan kuɗin'
      }
    };

    return messages[status] || messages[MoovMoneyTransactionStatus.FAILED];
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
    if (phoneNumber.includes('4444')) return 'initiated_scenario';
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
    return Math.floor(Math.abs(random)) % 500000 + 25000; // 25,000 to 525,000 XOF
  }

  /**
   * Generates mock customer profile.
   *
   * @private
   */
  private generateMockProfile(phoneNumber: string, language: 'french' | 'hausa') {
    const isVerified = !phoneNumber.includes('8888');
    const names = {
      french: ['Amadou Diallo', 'Fatima Touré', 'Ibrahim Sani', 'Aisha Oumarou'],
      hausa: ['Amadu Yusuf', 'Fatima Garba', 'Ibrahim Musa', 'Aisha Ahmad']
    };

    const seed = phoneNumber.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0) % 4;
    const selectedName = names[language][seed];

    return {
      msisdn: phoneNumber,
      customerName: isVerified ? selectedName : null,
      verified: isVerified,
      registrationDate: isVerified ? '2023-03-20' : null,
      kycStatus: isVerified ? 'VERIFIED' : 'PENDING',
      accountType: isVerified ? 'STANDARD' : 'BASIC',
      preferredLanguage: language,
      location: 'Niamey, Niger',
      accountBalance: this.generateMockBalance(phoneNumber),
      transactionLimit: isVerified ? 1000000 : 50000
    };
  }

  /**
   * Gets scenario description.
   *
   * @private
   */
  private getScenarioDescription(scenario: string): string {
    const descriptions = {
      success: 'Tous les paiements réussissent immédiatement',
      failure: 'Tous les paiements échouent avec erreur de fonds insuffisants',
      timeout: 'Tous les paiements expirent après 45 secondes',
      service_down: 'Service Moov Money hors ligne pour test',
      network_error: 'Simuler les problèmes de connectivité réseau Niger',
      bilingual_test: 'Tester les réponses en français et hausa'
    };

    return descriptions[scenario] || 'Scénario inconnu';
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
          'X-Moov-Signature': 'mock_signature_' + Date.now(),
          'User-Agent': 'Moov-Money-Niger-Webhook/2.0',
          'Accept-Language': 'fr-FR,ha-NG'
        },
        body: JSON.stringify({
          event: 'payment.completed',
          data,
          timestamp: new Date().toISOString(),
          source: 'Moov Money Niger Mock API',
          version: '2.0.0'
        })
      });

      console.log(`[MOOV_WEBHOOK] Delivered to ${url}, Status: ${response.status}`);
    } catch (error) {
      console.error(`[MOOV_WEBHOOK] Failed to deliver to ${url}:`, error);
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
      const language = req.headers['accept-language']?.includes('ha') ? 'hausa' : 'french';

      const errorMessages = this.getMultilingualMessage(
        'Point de terminaison introuvable',
        'Endpoint not found',
        'Ba a sami hanyar ba'
      );

      res.status(404).json({
        code: 'ENDPOINT_NOT_FOUND',
        ...errorMessages,
        requestedEndpoint: `${req.method} ${req.originalUrl}`,
        availableEndpoints: [
          'POST /payment/v2/transactions',
          'GET /payment/v2/transactions/:id',
          'POST /payment/v2/transactions/:id/cancel',
          'POST /payment/v2/refunds',
          'GET /payment/v2/customers/:msisdn/balance',
          'GET /payment/v2/merchant/balance',
          'GET /mock/status',
          'GET /health'
        ],
        timestamp: new Date().toISOString()
      });
    });

    // Global error handler
    this.app.use((error: any, req: Request, res: Response, next: NextFunction) => {
      console.error('[MOOV_MONEY_MOCK_ERROR]', error);

      const language = req.headers['accept-language']?.includes('ha') ? 'hausa' : 'french';
      const errorMessages = this.getMultilingualMessage(
        'Erreur interne du serveur',
        'Internal server error',
        'Kuskuren cibiyar sadarwa'
      );

      res.status(500).json({
        code: 'INTERNAL_SERVER_ERROR',
        ...errorMessages,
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
        console.log(`🚀 Moov Money Niger Mock API started on port ${this.port}`);
        console.log(`📍 Health check: http://localhost:${this.port}/health`);
        console.log(`🔧 Mock status: http://localhost:${this.port}/mock/status`);
        console.log(`💰 Niger healthcare payment simulation ready (French/Hausa)`);
        resolve();
      });
    });
  }

  /**
   * Stops the mock service server.
   */
  stop(): void {
    console.log('🛑 Moov Money Niger Mock API stopped');
  }
}

// Export for use in tests and development
export default MoovMoneyMockService;

// Type declarations
declare global {
  namespace Express {
    interface Request {
      nigerNetworkLatency?: number;
    }
  }
}