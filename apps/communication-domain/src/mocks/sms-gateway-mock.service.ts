/**
 * Orange Niger SMS Gateway Mock Service for SahaCare Development.
 *
 * Comprehensive mock service simulating Orange Niger SMS Gateway API with
 * realistic delivery scenarios, cultural calendar integration, bilingual
 * support (French/Hausa), and Niger telecom network conditions.
 *
 * @fileoverview Orange Niger SMS Gateway mock service for development
 * @version 1.0.0
 * @since 2025-09-21
 * @testing Mock service for Orange Niger SMS Gateway integration
 */

import express, { Request, Response, NextFunction } from 'express';
import { v4 as uuidv4 } from 'uuid';
import rateLimit from 'express-rate-limit';

/**
 * SMS delivery status enumeration.
 */
export enum SMSDeliveryStatus {
  PENDING = 'PENDING',
  SENT = 'SENT',
  DELIVERED = 'DELIVERED',
  FAILED = 'FAILED',
  EXPIRED = 'EXPIRED',
  REJECTED = 'REJECTED',
  UNKNOWN = 'UNKNOWN'
}

/**
 * SMS priority levels for healthcare messages.
 */
export enum SMSPriority {
  LOW = 'LOW',
  NORMAL = 'NORMAL',
  HIGH = 'HIGH',
  URGENT = 'URGENT'
}

/**
 * Mock SMS message interface.
 */
export interface MockSMSMessage {
  messageId: string;
  clientMessageId?: string;
  recipient: string;
  sender: string;
  message: string;
  language: 'french' | 'hausa';
  priority: SMSPriority;
  status: SMSDeliveryStatus;
  submitTime: Date;
  deliveryTime?: Date;
  statusUpdateTime: Date;
  deliveryReport?: {
    networkOperator: string;
    deliveryCode: string;
    deliveryDescription: string;
    deliveryTimestamp: Date;
  };
  metadata: {
    nigerNetworkLatency: number;
    culturalOptimized: boolean;
    healthcareMessage: boolean;
    prayerTimeConsidered: boolean;
    retryCount: number;
  };
}

/**
 * Cultural calendar events that affect SMS delivery timing.
 */
interface CulturalEvent {
  name: string;
  date: Date;
  impact: 'high' | 'medium' | 'low';
  description: string;
}

/**
 * Orange Niger SMS Gateway Mock Service.
 *
 * Provides realistic simulation of Orange Niger SMS Gateway API with
 * healthcare message delivery, cultural calendar integration, bilingual
 * support, and comprehensive Niger telecom network condition simulation.
 */
export class SMSGatewayMockService {
  private app: express.Application;
  private port: number;
  private messages: Map<string, MockSMSMessage>;
  private requestCount: number;
  private deliveryRate: number;
  private culturalEvents: CulturalEvent[];

  /**
   * Creates SMS Gateway mock service instance.
   *
   * @param port - Port number for mock service (default: 3102)
   */
  constructor(port: number = 3102) {
    this.app = express();
    this.port = port;
    this.messages = new Map();
    this.requestCount = 0;
    this.deliveryRate = 0.92; // 92% delivery rate for Orange Niger
    this.culturalEvents = this.initializeCulturalCalendar();

    this.setupMiddleware();
    this.setupRoutes();
    this.setupErrorHandling();
    this.startDeliverySimulation();
  }

  /**
   * Sets up Express middleware with Niger-specific configurations.
   *
   * @private
   */
  private setupMiddleware(): void {
    // Body parsing
    this.app.use(express.json({ limit: '1mb' }));
    this.app.use(express.urlencoded({ extended: true, limit: '1mb' }));
    this.app.use(express.text({ type: 'text/plain' }));

    // CORS for development
    this.app.use((req, res, next) => {
      res.header('Access-Control-Allow-Origin', '*');
      res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
      res.header('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept, Authorization, X-API-Key, Accept-Language');

      if (req.method === 'OPTIONS') {
        return res.status(200).end();
      }
      next();
    });

    // Request logging with Niger timezone
    this.app.use((req, res, next) => {
      const timestamp = new Date().toLocaleString('fr-FR', { timeZone: 'Africa/Niamey' });
      console.log(`[SMS_GATEWAY_MOCK] ${timestamp} ${req.method} ${req.path}`);
      this.requestCount++;
      next();
    });

    // Simulate Niger SMS network latency
    this.app.use(this.simulateNigerSMSLatency.bind(this));

    // Rate limiting to simulate Orange Niger SMS limits
    const smsRateLimit = rateLimit({
      windowMs: 60 * 1000, // 1 minute
      max: 200, // 200 SMS per minute (Orange Niger limit)
      message: {
        error: 'SMS_RATE_LIMIT_EXCEEDED',
        message: 'Limite de taux SMS dépassée',
        message_hausa: 'Yawan SMS ya wuce iyaka',
        retry_after: 60
      },
      standardHeaders: true,
      legacyHeaders: false
    });

    this.app.use('/smsmessaging/v1', smsRateLimit);

    // Authentication middleware
    this.app.use('/smsmessaging/v1', this.authenticateRequest.bind(this));
  }

  /**
   * Simulates Niger SMS network latency and conditions.
   *
   * @private
   */
  private async simulateNigerSMSLatency(req: Request, res: Response, next: NextFunction): Promise<void> {
    // SMS delivery in Niger varies by time of day and network congestion
    const currentHour = new Date().getHours();
    let baseLatency = 2000; // 2 seconds base latency

    // Peak hours simulation (7-9 AM, 12-2 PM, 7-10 PM)
    if ((currentHour >= 7 && currentHour <= 9) ||
        (currentHour >= 12 && currentHour <= 14) ||
        (currentHour >= 19 && currentHour <= 22)) {
      baseLatency *= 1.5; // 50% slower during peak hours
    }

    // Prayer times consideration (5 daily prayers)
    if (this.isPrayerTime()) {
      baseLatency *= 1.2; // 20% slower during prayer times
    }

    const variation = Math.random() * 3000; // Up to 3 seconds variation
    const networkLatency = baseLatency + variation;

    // Simulate SMS delivery failures (8% failure rate)
    if (Math.random() < 0.08) {
      return res.status(503).json({
        error: 'SMS_DELIVERY_FAILURE',
        message: 'Échec de livraison SMS - problème réseau Niger',
        message_hausa: 'Gazawa na isar da SMS - matsalar hanyar sadarwar Niger',
        timestamp: new Date().toISOString()
      });
    }

    // Add realistic delay
    setTimeout(() => {
      req.nigerNetworkLatency = networkLatency;
      next();
    }, Math.min(networkLatency, 5000)); // Cap at 5 seconds for development
  }

  /**
   * Authenticates Orange Niger SMS API requests.
   *
   * @private
   */
  private authenticateRequest(req: Request, res: Response, next: NextFunction): void {
    const authorization = req.headers.authorization as string;
    const apiKey = req.headers['x-api-key'] as string;

    // Check for required authentication
    if (!authorization && !apiKey) {
      return res.status(401).json({
        error: 'AUTHENTICATION_REQUIRED',
        message: 'Authentification requise pour Orange Niger SMS API',
        message_hausa: 'Ana buƙatar tabbatarwa don Orange Niger SMS API',
        timestamp: new Date().toISOString()
      });
    }

    // Validate mock credentials
    const validAuth = authorization === 'Bearer mock-orange-sms-token' ||
                     apiKey === 'mock-orange-niger-api-key';

    if (!validAuth) {
      return res.status(401).json({
        error: 'INVALID_CREDENTIALS',
        message: 'Identifiants invalides pour Orange Niger SMS API',
        message_hausa: 'Bayanan shiga marasa inganci don Orange Niger SMS API',
        timestamp: new Date().toISOString()
      });
    }

    next();
  }

  /**
   * Sets up Orange Niger SMS API mock routes.
   *
   * @private
   */
  private setupRoutes(): void {
    // Health check endpoint
    this.app.get('/health', (req, res) => {
      res.json({
        service: 'Orange Niger SMS Gateway Mock API',
        status: 'healthy',
        version: '1.0.0',
        timestamp: new Date().toISOString(),
        niger_network_simulation: true,
        cultural_calendar_integration: true,
        active_messages: this.messages.size,
        delivery_rate: this.deliveryRate,
        languages: ['french', 'hausa'],
        features: {
          healthcare_sms: true,
          bilingual_support: true,
          cultural_optimization: true,
          delivery_reports: true,
          prayer_time_awareness: true
        }
      });
    });

    // Send SMS endpoint
    this.app.post('/smsmessaging/v1/outbound/:sender/requests', this.sendSMS.bind(this));

    // Bulk SMS endpoint
    this.app.post('/smsmessaging/v1/outbound/:sender/requests/bulk', this.sendBulkSMS.bind(this));

    // Get SMS status
    this.app.get('/smsmessaging/v1/outbound/:sender/requests/:messageId', this.getSMSStatus.bind(this));

    // Get delivery reports
    this.app.get('/smsmessaging/v1/outbound/:sender/requests/:messageId/deliveryInfos', this.getDeliveryReport.bind(this));

    // Cancel SMS
    this.app.delete('/smsmessaging/v1/outbound/:sender/requests/:messageId', this.cancelSMS.bind(this));

    // Get account balance
    this.app.get('/smsmessaging/v1/account/balance', this.getAccountBalance.bind(this));

    // Get sending history
    this.app.get('/smsmessaging/v1/outbound/:sender/requests', this.getSendingHistory.bind(this));

    // Cultural calendar endpoint
    this.app.get('/smsmessaging/v1/cultural/calendar', this.getCulturalCalendar.bind(this));

    // Optimal sending time endpoint
    this.app.get('/smsmessaging/v1/cultural/optimal-time', this.getOptimalSendingTime.bind(this));

    // Mock service management endpoints
    this.app.get('/mock/status', this.getMockStatus.bind(this));
    this.app.post('/mock/delivery-rate/:rate', this.setDeliveryRate.bind(this));
    this.app.post('/mock/scenarios/:scenario', this.setMockScenario.bind(this));
    this.app.delete('/mock/messages', this.clearMessages.bind(this));
  }

  /**
   * Sends SMS message.
   *
   * @private
   */
  private async sendSMS(req: Request, res: Response): Promise<void> {
    const { sender } = req.params;
    const {
      outboundSMSMessageRequest
    } = req.body;

    const {
      address,
      senderAddress = sender,
      outboundSMSTextMessage,
      clientCorrelator,
      senderName,
      receiptRequest
    } = outboundSMSMessageRequest || {};

    // Validate required fields
    if (!address || !outboundSMSTextMessage?.message) {
      return res.status(400).json({
        error: 'INVALID_REQUEST',
        message: 'Destinataire et message requis',
        message_hausa: 'Ana buƙatar wanda za a aiko masa da saƙo',
        timestamp: new Date().toISOString()
      });
    }

    // Validate Niger phone numbers
    const recipients = Array.isArray(address) ? address : [address];
    for (const recipient of recipients) {
      if (!this.isValidNigerPhoneNumber(recipient)) {
        return res.status(400).json({
          error: 'INVALID_PHONE_NUMBER',
          message: `Numéro de téléphone Niger invalide: ${recipient}`,
          message_hausa: `Lambar wayar Niger maras inganci: ${recipient}`,
          timestamp: new Date().toISOString()
        });
      }
    }

    // Detect message language
    const messageText = outboundSMSTextMessage.message;
    const detectedLanguage = this.detectLanguage(messageText);

    // Check cultural and prayer time optimization
    const culturalOptimization = this.checkCulturalOptimization();

    const messageId = `SMS_NE_${Date.now()}_${Math.random().toString(36).substring(7)}`;

    // Create SMS message record
    const smsMessage: MockSMSMessage = {
      messageId,
      clientMessageId: clientCorrelator,
      recipient: recipients[0], // For simplicity, handle first recipient
      sender: senderAddress,
      message: messageText,
      language: detectedLanguage,
      priority: this.determinePriority(messageText),
      status: SMSDeliveryStatus.PENDING,
      submitTime: new Date(),
      statusUpdateTime: new Date(),
      metadata: {
        nigerNetworkLatency: req.nigerNetworkLatency || 2000,
        culturalOptimized: culturalOptimization.optimized,
        healthcareMessage: this.isHealthcareMessage(messageText),
        prayerTimeConsidered: culturalOptimization.prayerTimeConsidered,
        retryCount: 0
      }
    };

    this.messages.set(messageId, smsMessage);

    // Schedule delivery simulation
    this.scheduleDeliverySimulation(messageId);

    // Orange Niger API response format
    res.status(201).json({
      outboundSMSMessageRequest: {
        address: recipients,
        deliveryInfoList: {
          deliveryInfo: recipients.map(recipient => ({
            address: recipient,
            deliveryStatus: 'DeliveryPending'
          }))
        },
        senderAddress: senderAddress,
        outboundSMSTextMessage: {
          message: messageText
        },
        receiptRequest: receiptRequest || {},
        resourceURL: `/smsmessaging/v1/outbound/${sender}/requests/${messageId}`
      },
      messageId,
      timestamp: new Date().toISOString(),
      culturalOptimization: {
        optimized: culturalOptimization.optimized,
        prayerTimeConsidered: culturalOptimization.prayerTimeConsidered,
        recommendedDelay: culturalOptimization.recommendedDelay
      }
    });
  }

  /**
   * Sends bulk SMS messages.
   *
   * @private
   */
  private async sendBulkSMS(req: Request, res: Response): Promise<void> {
    const { sender } = req.params;
    const { outboundSMSMessageRequests } = req.body;

    if (!outboundSMSMessageRequests || !Array.isArray(outboundSMSMessageRequests)) {
      return res.status(400).json({
        error: 'INVALID_REQUEST',
        message: 'Liste de requêtes SMS requise pour envoi groupé',
        message_hausa: 'Ana buƙatar jerin buƙatun SMS don aikawa da yawa',
        timestamp: new Date().toISOString()
      });
    }

    const results = [];

    for (const smsRequest of outboundSMSMessageRequests) {
      try {
        // Simulate individual SMS sending
        const mockReq = {
          ...req,
          body: { outboundSMSMessageRequest: smsRequest },
          params: { sender }
        };

        // Process each SMS (simplified for bulk)
        const messageId = `BULK_SMS_NE_${Date.now()}_${Math.random().toString(36).substring(7)}`;

        results.push({
          messageId,
          clientCorrelator: smsRequest.clientCorrelator,
          status: 'ACCEPTED',
          address: smsRequest.address
        });

      } catch (error) {
        results.push({
          clientCorrelator: smsRequest.clientCorrelator,
          status: 'REJECTED',
          error: (error as Error).message,
          address: smsRequest.address
        });
      }
    }

    res.status(201).json({
      bulkSMSResults: results,
      totalRequests: outboundSMSMessageRequests.length,
      acceptedRequests: results.filter(r => r.status === 'ACCEPTED').length,
      rejectedRequests: results.filter(r => r.status === 'REJECTED').length,
      timestamp: new Date().toISOString()
    });
  }

  /**
   * Gets SMS delivery status.
   *
   * @private
   */
  private getSMSStatus(req: Request, res: Response): void {
    const { messageId } = req.params;
    const language = req.headers['accept-language']?.includes('ha') ? 'hausa' : 'french';
    const message = this.messages.get(messageId);

    if (!message) {
      return res.status(404).json({
        error: 'MESSAGE_NOT_FOUND',
        message: language === 'hausa' ?
          'Ba a sami saƙon ba' :
          'Message introuvable',
        timestamp: new Date().toISOString()
      });
    }

    res.json({
      messageId: message.messageId,
      status: message.status,
      recipient: message.recipient,
      sender: message.sender,
      submitTime: message.submitTime.toISOString(),
      deliveryTime: message.deliveryTime?.toISOString(),
      statusUpdateTime: message.statusUpdateTime.toISOString(),
      language: message.language,
      priority: message.priority,
      metadata: {
        culturalOptimized: message.metadata.culturalOptimized,
        healthcareMessage: message.metadata.healthcareMessage,
        retryCount: message.metadata.retryCount,
        nigerNetworkLatency: message.metadata.nigerNetworkLatency
      },
      timestamp: new Date().toISOString()
    });
  }

  /**
   * Gets detailed delivery report.
   *
   * @private
   */
  private getDeliveryReport(req: Request, res: Response): void {
    const { messageId } = req.params;
    const language = req.headers['accept-language']?.includes('ha') ? 'hausa' : 'french';
    const message = this.messages.get(messageId);

    if (!message) {
      return res.status(404).json({
        error: 'MESSAGE_NOT_FOUND',
        message: language === 'hausa' ?
          'Ba a sami saƙon ba' :
          'Message introuvable',
        timestamp: new Date().toISOString()
      });
    }

    // Orange Niger delivery info format
    res.json({
      deliveryInfoList: {
        deliveryInfo: [{
          address: message.recipient,
          deliveryStatus: this.mapStatusToOrangeFormat(message.status),
          description: this.getStatusDescription(message.status, language),
          deliveryTimestamp: message.deliveryTime?.toISOString() || null
        }]
      },
      messageId: message.messageId,
      networkOperator: message.deliveryReport?.networkOperator || 'Orange Niger',
      deliveryCode: message.deliveryReport?.deliveryCode || this.getDeliveryCode(message.status),
      culturalFactors: {
        prayerTimeConsidered: message.metadata.prayerTimeConsidered,
        culturalOptimized: message.metadata.culturalOptimized,
        language: message.language
      },
      timestamp: new Date().toISOString()
    });
  }

  /**
   * Cancels SMS message.
   *
   * @private
   */
  private cancelSMS(req: Request, res: Response): void {
    const { messageId } = req.params;
    const language = req.headers['accept-language']?.includes('ha') ? 'hausa' : 'french';
    const message = this.messages.get(messageId);

    if (!message) {
      return res.status(404).json({
        error: 'MESSAGE_NOT_FOUND',
        message: language === 'hausa' ?
          'Ba a sami saƙon ba' :
          'Message introuvable',
        timestamp: new Date().toISOString()
      });
    }

    if (message.status === SMSDeliveryStatus.DELIVERED ||
        message.status === SMSDeliveryStatus.FAILED) {
      return res.status(400).json({
        error: 'CANNOT_CANCEL',
        message: language === 'hausa' ?
          'Ba za a iya soke saƙon ba' :
          'Impossible d\'annuler le message',
        timestamp: new Date().toISOString()
      });
    }

    message.status = SMSDeliveryStatus.REJECTED;
    message.statusUpdateTime = new Date();

    res.json({
      messageId,
      status: 'CANCELLED',
      message: language === 'hausa' ?
        'Saƙon ya soke' :
        'Message annulé',
      timestamp: new Date().toISOString()
    });
  }

  /**
   * Gets account balance.
   *
   * @private
   */
  private getAccountBalance(req: Request, res: Response): void {
    const language = req.headers['accept-language']?.includes('ha') ? 'hausa' : 'french';

    // Mock account balance for Orange Niger
    const mockBalance = {
      currency: 'XOF',
      balance: 125000, // 125,000 XOF
      smsCredits: 2500, // 2,500 SMS credits
      lastUpdated: new Date().toISOString()
    };

    res.json({
      accountBalance: mockBalance,
      message: language === 'hausa' ?
        'Bayanan asusu an samu' :
        'Solde du compte récupéré',
      timestamp: new Date().toISOString()
    });
  }

  /**
   * Gets sending history.
   *
   * @private
   */
  private getSendingHistory(req: Request, res: Response): void {
    const { sender } = req.params;
    const { limit = 50, offset = 0, status, startDate, endDate } = req.query;
    const language = req.headers['accept-language']?.includes('ha') ? 'hausa' : 'french';

    let messages = Array.from(this.messages.values()).filter(m => m.sender === sender);

    // Apply filters
    if (status) {
      messages = messages.filter(m => m.status === status);
    }

    if (startDate) {
      const start = new Date(startDate as string);
      messages = messages.filter(m => m.submitTime >= start);
    }

    if (endDate) {
      const end = new Date(endDate as string);
      messages = messages.filter(m => m.submitTime <= end);
    }

    // Sort by submit time (newest first)
    messages.sort((a, b) => b.submitTime.getTime() - a.submitTime.getTime());

    // Apply pagination
    const paginatedMessages = messages.slice(
      Number(offset),
      Number(offset) + Number(limit)
    );

    res.json({
      messages: paginatedMessages.map(m => ({
        messageId: m.messageId,
        recipient: m.recipient,
        message: m.message.substring(0, 50) + (m.message.length > 50 ? '...' : ''),
        status: m.status,
        language: m.language,
        submitTime: m.submitTime.toISOString(),
        deliveryTime: m.deliveryTime?.toISOString(),
        healthcareMessage: m.metadata.healthcareMessage
      })),
      pagination: {
        total: messages.length,
        limit: Number(limit),
        offset: Number(offset),
        hasMore: Number(offset) + Number(limit) < messages.length
      },
      statistics: {
        totalSent: messages.length,
        delivered: messages.filter(m => m.status === SMSDeliveryStatus.DELIVERED).length,
        failed: messages.filter(m => m.status === SMSDeliveryStatus.FAILED).length,
        pending: messages.filter(m => m.status === SMSDeliveryStatus.PENDING).length
      },
      message: language === 'hausa' ?
        'Tarihin aikawa da SMS an samu' :
        'Historique d\'envoi SMS récupéré',
      timestamp: new Date().toISOString()
    });
  }

  /**
   * Gets cultural calendar information.
   *
   * @private
   */
  private getCulturalCalendar(req: Request, res: Response): void {
    const language = req.headers['accept-language']?.includes('ha') ? 'hausa' : 'french';
    const { days = 30 } = req.query;

    const upcomingEvents = this.culturalEvents.filter(event => {
      const daysDiff = (event.date.getTime() - Date.now()) / (1000 * 60 * 60 * 24);
      return daysDiff >= 0 && daysDiff <= Number(days);
    });

    res.json({
      culturalEvents: upcomingEvents.map(event => ({
        name: event.name,
        date: event.date.toISOString(),
        impact: event.impact,
        description: event.description,
        smsRecommendation: this.getSMSRecommendation(event, language)
      })),
      prayerTimes: this.getTodayPrayerTimes(),
      message: language === 'hausa' ?
        'Kalandar al\'adu an samu' :
        'Calendrier culturel récupéré',
      timestamp: new Date().toISOString()
    });
  }

  /**
   * Gets optimal SMS sending time.
   *
   * @private
   */
  private getOptimalSendingTime(req: Request, res: Response): void {
    const language = req.headers['accept-language']?.includes('ha') ? 'hausa' : 'french';
    const { messageType = 'general' } = req.query;

    const optimal = this.calculateOptimalSendingTime(messageType as string);

    res.json({
      optimalTime: optimal.time.toISOString(),
      recommendation: optimal.recommendation,
      factors: optimal.factors,
      culturalConsiderations: optimal.culturalConsiderations,
      message: language === 'hausa' ?
        'Lokacin mafi kyau an samu' :
        'Temps optimal récupéré',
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
      service: 'Orange Niger SMS Gateway Mock API',
      version: '1.0.0',
      status: 'running',
      uptime: process.uptime(),
      statistics: {
        totalRequests: this.requestCount,
        activeMessages: this.messages.size,
        deliveryRate: this.deliveryRate,
        culturalEventsToday: this.getTodayCulturalEvents().length
      },
      networkSimulation: {
        baseLatency: '2000ms',
        variation: '0-3000ms',
        failureRate: '8%',
        target: 'Niger SMS networks'
      },
      features: {
        bilingual_support: true,
        cultural_calendar: true,
        prayer_time_optimization: true,
        healthcare_messages: true,
        delivery_reports: true
      },
      endpoints: {
        send: '/smsmessaging/v1/outbound/:sender/requests',
        bulk: '/smsmessaging/v1/outbound/:sender/requests/bulk',
        status: '/smsmessaging/v1/outbound/:sender/requests/:id',
        delivery: '/smsmessaging/v1/outbound/:sender/requests/:id/deliveryInfos',
        balance: '/smsmessaging/v1/account/balance',
        cultural: '/smsmessaging/v1/cultural/calendar'
      },
      timestamp: new Date().toISOString()
    });
  }

  /**
   * Sets delivery rate for testing.
   *
   * @private
   */
  private setDeliveryRate(req: Request, res: Response): void {
    const { rate } = req.params;
    const deliveryRate = parseFloat(rate);

    if (isNaN(deliveryRate) || deliveryRate < 0 || deliveryRate > 1) {
      return res.status(400).json({
        error: 'INVALID_DELIVERY_RATE',
        message: 'Taux de livraison doit être entre 0 et 1',
        timestamp: new Date().toISOString()
      });
    }

    this.deliveryRate = deliveryRate;

    res.json({
      message: `Taux de livraison défini à ${(deliveryRate * 100).toFixed(1)}%`,
      deliveryRate: this.deliveryRate,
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
    const validScenarios = ['high_delivery', 'low_delivery', 'prayer_time', 'cultural_event', 'network_congestion'];

    if (!validScenarios.includes(scenario)) {
      return res.status(400).json({
        error: 'INVALID_SCENARIO',
        message: `Scénarios valides: ${validScenarios.join(', ')}`,
        timestamp: new Date().toISOString()
      });
    }

    // Apply scenario settings
    switch (scenario) {
      case 'high_delivery':
        this.deliveryRate = 0.98;
        break;
      case 'low_delivery':
        this.deliveryRate = 0.65;
        break;
      case 'prayer_time':
        // Simulate prayer time delays
        break;
      case 'cultural_event':
        // Simulate cultural event impact
        break;
      case 'network_congestion':
        this.deliveryRate = 0.75;
        break;
    }

    res.json({
      message: `Scénario '${scenario}' activé`,
      scenario,
      deliveryRate: this.deliveryRate,
      description: this.getScenarioDescription(scenario),
      timestamp: new Date().toISOString()
    });
  }

  /**
   * Clears all mock messages.
   *
   * @private
   */
  private clearMessages(req: Request, res: Response): void {
    const cleared = this.messages.size;
    this.messages.clear();

    res.json({
      message: 'Tous les messages mock supprimés',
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
   * Detects message language (French/Hausa).
   *
   * @private
   */
  private detectLanguage(message: string): 'french' | 'hausa' {
    const hausaKeywords = ['sannu', 'ina', 'kwana', 'don allah', 'na gode', 'barka', 'lafiya'];
    const frenchKeywords = ['bonjour', 'merci', 'rendez-vous', 'santé', 'docteur', 'hôpital'];

    const messageLower = message.toLowerCase();

    const hausaMatches = hausaKeywords.filter(keyword => messageLower.includes(keyword)).length;
    const frenchMatches = frenchKeywords.filter(keyword => messageLower.includes(keyword)).length;

    return hausaMatches > frenchMatches ? 'hausa' : 'french';
  }

  /**
   * Determines message priority based on content.
   *
   * @private
   */
  private determinePriority(message: string): SMSPriority {
    const messageLower = message.toLowerCase();

    if (messageLower.includes('urgence') || messageLower.includes('gaggawa')) {
      return SMSPriority.URGENT;
    }

    if (messageLower.includes('rendez-vous') || messageLower.includes('appointment') ||
        messageLower.includes('alka') || messageLower.includes('doctor')) {
      return SMSPriority.HIGH;
    }

    if (this.isHealthcareMessage(message)) {
      return SMSPriority.NORMAL;
    }

    return SMSPriority.LOW;
  }

  /**
   * Checks if message is healthcare-related.
   *
   * @private
   */
  private isHealthcareMessage(message: string): boolean {
    const healthcareKeywords = [
      // French
      'santé', 'médecin', 'docteur', 'hôpital', 'clinique', 'rendez-vous', 'traitement',
      'médicament', 'consultation', 'patient', 'urgence', 'vaccination',
      // Hausa
      'lafiya', 'likita', 'asibiti', 'magani', 'alka', 'maganin', 'gaggawa'
    ];

    const messageLower = message.toLowerCase();
    return healthcareKeywords.some(keyword => messageLower.includes(keyword));
  }

  /**
   * Checks current time for prayer time.
   *
   * @private
   */
  private isPrayerTime(): boolean {
    const now = new Date();
    const hour = now.getHours();
    const minute = now.getMinutes();

    // Approximate Niger prayer times (Niamey)
    const prayerTimes = [
      { start: 5, end: 6 },    // Fajr
      { start: 12, end: 13 },  // Dhuhr
      { start: 15, end: 16 },  // Asr
      { start: 18, end: 19 },  // Maghrib
      { start: 19, end: 20 }   // Isha
    ];

    return prayerTimes.some(prayer => hour >= prayer.start && hour < prayer.end);
  }

  /**
   * Checks cultural optimization for SMS timing.
   *
   * @private
   */
  private checkCulturalOptimization() {
    const isPrayer = this.isPrayerTime();
    const culturalEvents = this.getTodayCulturalEvents();

    return {
      optimized: !isPrayer && culturalEvents.length === 0,
      prayerTimeConsidered: isPrayer,
      recommendedDelay: isPrayer ? 3600000 : 0 // 1 hour delay during prayer
    };
  }

  /**
   * Schedules delivery simulation for SMS.
   *
   * @private
   */
  private scheduleDeliverySimulation(messageId: string): void {
    const message = this.messages.get(messageId);
    if (!message) return;

    // Simulate realistic delivery timing
    const deliveryDelay = Math.random() * 30000 + 5000; // 5-35 seconds

    setTimeout(() => {
      const shouldDeliver = Math.random() < this.deliveryRate;

      if (shouldDeliver) {
        message.status = SMSDeliveryStatus.SENT;
        message.statusUpdateTime = new Date();

        // Schedule final delivery
        setTimeout(() => {
          message.status = SMSDeliveryStatus.DELIVERED;
          message.deliveryTime = new Date();
          message.statusUpdateTime = new Date();
          message.deliveryReport = {
            networkOperator: 'Orange Niger',
            deliveryCode: 'DELIVRD',
            deliveryDescription: 'Message delivered successfully',
            deliveryTimestamp: new Date()
          };
        }, Math.random() * 10000 + 2000); // 2-12 seconds for final delivery

      } else {
        message.status = SMSDeliveryStatus.FAILED;
        message.statusUpdateTime = new Date();
        message.deliveryReport = {
          networkOperator: 'Orange Niger',
          deliveryCode: 'FAILED',
          deliveryDescription: 'Message delivery failed',
          deliveryTimestamp: new Date()
        };
      }
    }, deliveryDelay);
  }

  /**
   * Starts background delivery simulation process.
   *
   * @private
   */
  private startDeliverySimulation(): void {
    // Update message statuses every 10 seconds
    setInterval(() => {
      this.messages.forEach((message, messageId) => {
        if (message.status === SMSDeliveryStatus.PENDING) {
          // Update some pending messages
          if (Math.random() < 0.3) { // 30% chance to update
            this.scheduleDeliverySimulation(messageId);
          }
        }
      });
    }, 10000);
  }

  /**
   * Initializes cultural calendar events.
   *
   * @private
   */
  private initializeCulturalCalendar(): CulturalEvent[] {
    const now = new Date();
    const events: CulturalEvent[] = [];

    // Add major Islamic holidays (approximate dates)
    events.push({
      name: 'Eid al-Fitr',
      date: new Date(now.getFullYear(), 4, 10), // May 10 (approximate)
      impact: 'high',
      description: 'End of Ramadan celebration'
    });

    events.push({
      name: 'Eid al-Adha',
      date: new Date(now.getFullYear(), 6, 17), // July 17 (approximate)
      impact: 'high',
      description: 'Festival of Sacrifice'
    });

    events.push({
      name: 'Mawlid an-Nabi',
      date: new Date(now.getFullYear(), 9, 12), // October 12 (approximate)
      impact: 'medium',
      description: 'Prophet Muhammad\'s birthday'
    });

    // Add weekly Friday prayers
    for (let i = 0; i < 8; i++) { // Next 8 weeks
      const friday = new Date();
      friday.setDate(friday.getDate() + (5 - friday.getDay() + 7 * i) % 7);
      friday.setHours(12, 0, 0, 0);

      events.push({
        name: 'Jumma Prayer',
        date: friday,
        impact: 'medium',
        description: 'Friday congregational prayer'
      });
    }

    return events.sort((a, b) => a.date.getTime() - b.date.getTime());
  }

  /**
   * Gets today's cultural events.
   *
   * @private
   */
  private getTodayCulturalEvents(): CulturalEvent[] {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    return this.culturalEvents.filter(event =>
      event.date >= today && event.date < tomorrow
    );
  }

  /**
   * Gets today's prayer times.
   *
   * @private
   */
  private getTodayPrayerTimes() {
    return {
      fajr: '05:30',
      dhuhr: '12:30',
      asr: '15:45',
      maghrib: '18:30',
      isha: '19:45',
      timezone: 'Africa/Niamey'
    };
  }

  /**
   * Gets SMS recommendation for cultural event.
   *
   * @private
   */
  private getSMSRecommendation(event: CulturalEvent, language: 'french' | 'hausa') {
    if (event.impact === 'high') {
      return language === 'hausa' ?
        'A guje da aikawa da SMS a wannan rana' :
        'Éviter d\'envoyer des SMS ce jour';
    } else if (event.impact === 'medium') {
      return language === 'hausa' ?
        'Aikawa da SMS da hankali' :
        'Envoyer des SMS avec prudence';
    }
    return language === 'hausa' ?
      'Ba komai ba da aikawa da SMS' :
      'Aucun impact sur l\'envoi de SMS';
  }

  /**
   * Calculates optimal SMS sending time.
   *
   * @private
   */
  private calculateOptimalSendingTime(messageType: string) {
    const now = new Date();
    const optimal = new Date();

    // Avoid prayer times
    if (this.isPrayerTime()) {
      optimal.setHours(optimal.getHours() + 1);
    }

    // Healthcare messages - send immediately unless prayer time
    if (messageType === 'healthcare' || messageType === 'urgent') {
      if (!this.isPrayerTime()) {
        optimal.setTime(now.getTime() + 60000); // 1 minute
      }
    } else {
      // General messages - optimal times are 10 AM, 2 PM, 8 PM
      const hour = now.getHours();
      if (hour < 10) {
        optimal.setHours(10, 0, 0, 0);
      } else if (hour < 14) {
        optimal.setHours(14, 0, 0, 0);
      } else if (hour < 20) {
        optimal.setHours(20, 0, 0, 0);
      } else {
        optimal.setDate(optimal.getDate() + 1);
        optimal.setHours(10, 0, 0, 0);
      }
    }

    return {
      time: optimal,
      recommendation: optimal.getTime() > now.getTime() ? 'DELAY' : 'SEND_NOW',
      factors: {
        prayerTime: this.isPrayerTime(),
        culturalEvents: this.getTodayCulturalEvents().length > 0,
        messageType
      },
      culturalConsiderations: {
        respectsPrayerTimes: true,
        considersCulturalEvents: true,
        bilingualOptimized: true
      }
    };
  }

  /**
   * Maps internal status to Orange API format.
   *
   * @private
   */
  private mapStatusToOrangeFormat(status: SMSDeliveryStatus): string {
    const mapping = {
      [SMSDeliveryStatus.PENDING]: 'DeliveryPending',
      [SMSDeliveryStatus.SENT]: 'DeliveryPending',
      [SMSDeliveryStatus.DELIVERED]: 'DeliveredToNetwork',
      [SMSDeliveryStatus.FAILED]: 'DeliveryFailed',
      [SMSDeliveryStatus.EXPIRED]: 'DeliveryExpired',
      [SMSDeliveryStatus.REJECTED]: 'DeliveryRejected',
      [SMSDeliveryStatus.UNKNOWN]: 'DeliveryUnknown'
    };

    return mapping[status] || 'DeliveryUnknown';
  }

  /**
   * Gets status description in specified language.
   *
   * @private
   */
  private getStatusDescription(status: SMSDeliveryStatus, language: 'french' | 'hausa'): string {
    const descriptions = {
      [SMSDeliveryStatus.PENDING]: {
        french: 'Message en attente d\'envoi',
        hausa: 'Saƙon yana jiran aikawa'
      },
      [SMSDeliveryStatus.SENT]: {
        french: 'Message envoyé',
        hausa: 'Saƙon ya aiko'
      },
      [SMSDeliveryStatus.DELIVERED]: {
        french: 'Message livré avec succès',
        hausa: 'Saƙon ya kai cikin nasara'
      },
      [SMSDeliveryStatus.FAILED]: {
        french: 'Échec de livraison du message',
        hausa: 'Saƙon ya ci tura'
      },
      [SMSDeliveryStatus.EXPIRED]: {
        french: 'Message expiré',
        hausa: 'Saƙon ya ƙare'
      },
      [SMSDeliveryStatus.REJECTED]: {
        french: 'Message rejeté',
        hausa: 'An ƙi saƙon'
      },
      [SMSDeliveryStatus.UNKNOWN]: {
        french: 'Statut du message inconnu',
        hausa: 'Ba a san matsayin saƙon ba'
      }
    };

    return descriptions[status]?.[language] || descriptions[SMSDeliveryStatus.UNKNOWN][language];
  }

  /**
   * Gets delivery code for status.
   *
   * @private
   */
  private getDeliveryCode(status: SMSDeliveryStatus): string {
    const codes = {
      [SMSDeliveryStatus.PENDING]: 'PENDING',
      [SMSDeliveryStatus.SENT]: 'SENT',
      [SMSDeliveryStatus.DELIVERED]: 'DELIVRD',
      [SMSDeliveryStatus.FAILED]: 'FAILED',
      [SMSDeliveryStatus.EXPIRED]: 'EXPIRED',
      [SMSDeliveryStatus.REJECTED]: 'REJECTD',
      [SMSDeliveryStatus.UNKNOWN]: 'UNKNOWN'
    };

    return codes[status] || 'UNKNOWN';
  }

  /**
   * Gets scenario description.
   *
   * @private
   */
  private getScenarioDescription(scenario: string): string {
    const descriptions = {
      high_delivery: 'Taux de livraison élevé (98%)',
      low_delivery: 'Taux de livraison faible (65%)',
      prayer_time: 'Simulation des heures de prière',
      cultural_event: 'Simulation d\'événement culturel',
      network_congestion: 'Simulation de congestion réseau'
    };

    return descriptions[scenario] || 'Scénario inconnu';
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

      res.status(404).json({
        error: 'ENDPOINT_NOT_FOUND',
        message: language === 'hausa' ?
          'Ba a sami hanyar ba' :
          'Point de terminaison introuvable',
        requestedEndpoint: `${req.method} ${req.originalUrl}`,
        availableEndpoints: [
          'POST /smsmessaging/v1/outbound/:sender/requests',
          'GET /smsmessaging/v1/outbound/:sender/requests/:id',
          'GET /smsmessaging/v1/account/balance',
          'GET /smsmessaging/v1/cultural/calendar',
          'GET /mock/status',
          'GET /health'
        ],
        timestamp: new Date().toISOString()
      });
    });

    // Global error handler
    this.app.use((error: any, req: Request, res: Response, next: NextFunction) => {
      console.error('[SMS_GATEWAY_MOCK_ERROR]', error);

      const language = req.headers['accept-language']?.includes('ha') ? 'hausa' : 'french';

      res.status(500).json({
        error: 'INTERNAL_SERVER_ERROR',
        message: language === 'hausa' ?
          'Kuskuren cibiyar sadarwa' :
          'Erreur interne du serveur',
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
        console.log(`🚀 Orange Niger SMS Gateway Mock API started on port ${this.port}`);
        console.log(`📍 Health check: http://localhost:${this.port}/health`);
        console.log(`🔧 Mock status: http://localhost:${this.port}/mock/status`);
        console.log(`📱 Niger SMS simulation ready (French/Hausa, Cultural Calendar)`);
        resolve();
      });
    });
  }

  /**
   * Stops the mock service server.
   */
  stop(): void {
    console.log('🛑 Orange Niger SMS Gateway Mock API stopped');
  }
}

// Export for use in tests and development
export default SMSGatewayMockService;

// Type declarations
declare global {
  namespace Express {
    interface Request {
      nigerNetworkLatency?: number;
    }
  }
}