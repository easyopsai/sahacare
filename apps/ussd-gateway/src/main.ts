/**
 * USSD Gateway Service for SahaCare Niger Healthcare Platform.
 * 
 * Main entry point for the *99# USSD appointment booking service with
 * Niger-specific optimizations for 2G networks, bilingual support (Hausa/French),
 * cultural calendar integration, and healthcare compliance features.
 * 
 * @fileoverview USSD Gateway main application server
 * @version 1.0.0
 * @since 2025-08-23
 * @compliance Niger healthcare USSD regulations and accessibility
 * @ussd *99# shortcode for healthcare appointment booking
 * @performance 2G network optimized with sub-2 second response times
 */

import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import rateLimit from 'express-rate-limit';
import { createServer } from 'http';
import { USSDController } from './controllers/ussd.controller';
import { USSDMenuService } from './services/ussd-menu.service';
import { USSDSessionService } from './services/ussd-session.service';
import { HealthCheckController } from './controllers/health-check.controller';
import { requestLoggerMiddleware } from './middleware/request-logger.middleware';
import { ussdValidationMiddleware } from './middleware/ussd-validation.middleware';
import { nigerNetworkOptimizationMiddleware } from './middleware/niger-network-optimization.middleware';
import { redisCache } from '@sahacare/cache';
import { db } from '@sahacare/database';
import { localizationService, type SupportedLanguage } from '@sahacare/localization';

/**
 * USSD Gateway Application for Niger healthcare appointment booking.
 * 
 * Handles *99# USSD requests with comprehensive bilingual menu system,
 * session management, and healthcare-compliant appointment booking
 * workflows optimized for Niger's 2G network infrastructure.
 */


type USSDErrorTranslationKey = Extract<Parameters<typeof localizationService.translateUSSD>[0], 'systemError' | 'sessionTimeout' | 'invalidSelection' | 'networkError' | 'rateLimitExceeded'>;

const translateUSSDError = (
  key: USSDErrorTranslationKey,
  language: SupportedLanguage,
  useShortVersion = false
): string => localizationService.translateUSSD(key, language, useShortVersion);

const RATE_LIMIT_MESSAGES = {
  french: translateUSSDError('rateLimitExceeded', 'french'),
  hausa: translateUSSDError('rateLimitExceeded', 'hausa')
} as const;

const normalizeSupportedLanguage = (language?: unknown): SupportedLanguage =>
  language === 'french' ? 'french' : 'hausa';

class USSDGatewayApp {
  private app: express.Application;
  private server: any;
  private port: number;
  private ussdController: USSDController;

  /**
   * Initializes USSD Gateway application.
   */
  constructor() {
    this.app = express();
    this.port = parseInt(process.env.USSD_GATEWAY_PORT || '3003');
    
    this.setupMiddleware();
    this.initializeServices();
    this.setupRoutes();
    this.setupErrorHandling();
  }

  /**
   * Sets up Express middleware with Niger-specific optimizations.
   * 
   * @private
   */
  private setupMiddleware(): void {
    // Security middleware
    this.app.use(helmet({
      contentSecurityPolicy: false, // Disable for USSD responses
      crossOriginEmbedderPolicy: false // Allow USSD gateway integration
    }));
    
    // CORS configuration for telecom operator integration
    this.app.use(cors({
      origin: [
        'https://ussd.orange.ne',
        'https://ussd.airtel.ne',
        'https://ussd.moov.ne',
        'http://localhost:3000', // Development
        process.env.ALLOWED_USSD_ORIGINS?.split(',') || []
      ].flat().filter(Boolean),
      credentials: true,
      methods: ['POST', 'GET', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'Authorization', 'X-USSD-Session-ID']
    }));
    
    // Rate limiting for USSD requests (Niger telecom requirements)
    const ussdRateLimit = rateLimit({
      windowMs: 1000, // 1 second window
      max: 5, // Max 5 requests per second per IP
      message: {
        error: RATE_LIMIT_MESSAGES.french,
        error_hausa: RATE_LIMIT_MESSAGES.hausa
      },
      standardHeaders: true,
      legacyHeaders: false,
      skip: (req) => {
        // Skip rate limiting for health checks
        return req.path === '/health' || req.path === '/health/ready';
      }
    });
    
    this.app.use('/ussd', ussdRateLimit);
    
    // Body parsing with size limits (USSD payload optimization)
    this.app.use(express.json({ 
      limit: '1kb', // Small payloads for 2G optimization
      verify: (req, res, buf) => {
        // Validate JSON structure for USSD requests
        if (buf.length === 0) {
          throw new Error('Empty USSD payload');
        }
      }
    }));
    
    this.app.use(express.urlencoded({ 
      extended: true, 
      limit: '1kb' 
    }));
    
    // Niger network optimization middleware
    this.app.use(nigerNetworkOptimizationMiddleware);
    
    // Request logging for healthcare compliance
    this.app.use(requestLoggerMiddleware);
    
    // Trust proxy for accurate IP addresses from telecom operators
    this.app.set('trust proxy', ['127.0.0.1', '::1', 'loopback']);
  }

  /**
   * Initializes USSD services and dependencies.
   * 
   * @private
   */
  private initializeServices(): void {
    // Initialize session service
    const sessionService = new USSDSessionService();
    
    // Initialize menu service with bilingual support
    const menuService = new USSDMenuService({
      defaultLanguage: 'hausa',
      supportedLanguages: ['hausa', 'french'],
      culturalOptimizations: {
        enablePrayerTimeAvoidance: true,
        enableRamadanScheduling: true,
        enableCulturalGreetings: true
      }
    });
    
    // Initialize USSD controller
    this.ussdController = new USSDController(sessionService, menuService);
  }

  /**
   * Sets up application routes for USSD and health checks.
   * 
   * @private
   */
  private setupRoutes(): void {
    // Health check routes (no authentication required)
    const healthController = new HealthCheckController();
    this.app.get('/health', healthController.healthCheck.bind(healthController));
    this.app.get('/health/ready', healthController.readinessCheck.bind(healthController));
    this.app.get('/health/live', healthController.livenessCheck.bind(healthController));
    
    // USSD gateway routes with validation middleware
    this.app.post('/ussd', 
      ussdValidationMiddleware,
      this.ussdController.handleUSSDRequest.bind(this.ussdController)
    );
    
    this.app.post('/ussd/continue',
      ussdValidationMiddleware,
      this.ussdController.handleUSSDContinue.bind(this.ussdController)
    );
    
    this.app.post('/ussd/end',
      this.ussdController.handleUSSDEnd.bind(this.ussdController)
    );
    
    // USSD session management routes (for debugging/monitoring)
    if (process.env.NODE_ENV !== 'production') {
      this.app.get('/ussd/sessions/:sessionId',
        this.ussdController.getSessionInfo.bind(this.ussdController)
      );
      
      this.app.delete('/ussd/sessions/:sessionId',
        this.ussdController.terminateSession.bind(this.ussdController)
      );
    }
    
    // Niger telecom operator webhook endpoints
    this.app.post('/webhooks/orange-ussd',
      this.ussdController.handleOrangeWebhook.bind(this.ussdController)
    );
    
    this.app.post('/webhooks/airtel-ussd',
      this.ussdController.handleAirtelWebhook.bind(this.ussdController)
    );
    
    this.app.post('/webhooks/moov-ussd',
      this.ussdController.handleMoovWebhook.bind(this.ussdController)
    );
    
    // Root endpoint with service information
    this.app.get('/', (req, res) => {
      res.json({
        service: 'SahaCare USSD Gateway',
        version: '1.0.0',
        description: 'Niger healthcare appointment booking via *99#',
        endpoints: {
          ussd: '/ussd',
          health: '/health',
          ready: '/health/ready'
        },
        languages: ['hausa', 'french'],
        culturalFeatures: {
          prayerTimeIntegration: true,
          ramadanScheduling: true,
          islamicCalendar: true
        },
        networkOptimization: {
          target: 'Niger 2G networks',
          responseTime: '< 2 seconds',
          payloadSize: 'Optimized for low bandwidth'
        }
      });
    });
    
    // 404 handler
    this.app.use('*', (req, res) => {
      res.status(404).json({
        error: 'Endpoint not found',
        error_french: 'Point de terminaison introuvable',
        error_hausa: 'Ba a sami hanyar amfani ba',
        availableEndpoints: ['/ussd', '/health', '/health/ready']
      });
    });
  }

  /**
   * Sets up global error handling for USSD gateway.
   * 
   * @private
   */
  private setupErrorHandling(): void {
    // Global error handler
    this.app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
      console.error('[USSD_GATEWAY_ERROR]', {
        error: err.message,
        stack: err.stack,
        url: req.url,
        method: req.method,
        body: req.body,
        sessionId: req.body?.sessionId || 'unknown',
        timestamp: new Date().toISOString()
      });
      
      // For USSD requests, return appropriate error response
      if (req.path.startsWith('/ussd')) {
        const language = normalizeSupportedLanguage(req.body?.language);
        const errorResponse = this.createUSSDErrorResponse(err, language);
        return res.status(200).json(errorResponse); // USSD always returns 200
      }
      
      // For other requests, return standard error
      res.status(err.status || 500).json({
        error: 'Internal server error',
        error_french: 'Erreur interne du serveur',
        error_hausa: 'Kuskuren cibiyar sadarwa',
        timestamp: new Date().toISOString(),
        requestId: req.headers['x-request-id'] || 'unknown'
      });
    });
    
    // Graceful shutdown handlers
    process.on('SIGTERM', this.gracefulShutdown.bind(this));
    process.on('SIGINT', this.gracefulShutdown.bind(this));
    
    // Uncaught exception handler
    process.on('uncaughtException', (error) => {
      console.error('[UNCAUGHT_EXCEPTION]', error);
      this.gracefulShutdown();
    });
    
    // Unhandled promise rejection handler
    process.on('unhandledRejection', (reason, promise) => {
      console.error('[UNHANDLED_REJECTION]', { reason, promise });
    });
  }

  /**
   * Starts the USSD gateway server.
   * 
   * @returns Promise resolving when server is started
   */
  async start(): Promise<void> {
    try {
      // Connect to Redis cache
      await redisCache.connect();
      console.log('✅ Redis cache connected');
      
      // Connect to database
      await db.connect();
      console.log('✅ Database connected');
      
      // Start HTTP server
      this.server = createServer(this.app);
      
      await new Promise<void>((resolve) => {
        this.server.listen(this.port, '0.0.0.0', () => {
          console.log(`🚀 USSD Gateway started successfully`);
          console.log(`📞 USSD endpoint: http://0.0.0.0:${this.port}/ussd`);
          console.log(`❤️  Health check: http://0.0.0.0:${this.port}/health`);
          console.log(`🌍 Supporting Niger telecom operators: Orange, Airtel, Moov`);
          console.log(`🗣️  Bilingual support: Hausa, French`);
          console.log(`🕌 Cultural features: Prayer times, Ramadan, Islamic calendar`);
          console.log(`📱 2G optimized for Niger network conditions`);
          resolve();
        });
      });
      
      console.log(`\n🎯 SahaCare USSD Gateway v1.0.0 ready for healthcare appointments!`);
      console.log(`   Dial *99# from your phone to book appointments`);
      console.log(`   Service supports all Niger regions with bilingual menus\n`);
      
    } catch (error) {
      console.error('❌ Failed to start USSD Gateway:', error);
      process.exit(1);
    }
  }

  /**
   * Performs graceful shutdown of the server.
   * 
   * @private
   */
  private async gracefulShutdown(): Promise<void> {
    console.log('🔄 Starting graceful shutdown...');
    
    try {
      // Close HTTP server
      if (this.server) {
        await new Promise<void>((resolve) => {
          this.server.close((err: any) => {
            if (err) {
              console.error('Error closing HTTP server:', err);
            }
            resolve();
          });
        });
        console.log('✅ HTTP server closed');
      }
      
      // Close Redis connections
      await redisCache.disconnect();
      console.log('✅ Redis connections closed');
      
      // Close database connections
      await db.disconnect();
      console.log('✅ Database connections closed');
      
      console.log('✅ Graceful shutdown completed');
      process.exit(0);
      
    } catch (error) {
      console.error('❌ Error during graceful shutdown:', error);
      process.exit(1);
    }
  }

  /**
   * Creates USSD error response in appropriate language.
   * 
   * @private
   */
  private createUSSDErrorResponse(error: any, language: SupportedLanguage) {
    const safeLanguage = normalizeSupportedLanguage(language);
    const normalizedMessage = String(error?.message ?? '').toLowerCase();

    let translationKey: USSDErrorTranslationKey = 'systemError';

    if (normalizedMessage.includes('session')) {
      translationKey = 'sessionTimeout';
    } else if (normalizedMessage.includes('validation') || normalizedMessage.includes('invalid')) {
      translationKey = 'invalidSelection';
    } else if (normalizedMessage.includes('network') || normalizedMessage.includes('timeout')) {
      translationKey = 'networkError';
    }

    return {
      response: translateUSSDError(translationKey, safeLanguage),
      action: 'end',
      sessionId: null
    };
  }

}
// Create and start the application
const app = new USSDGatewayApp();

// Start server if this file is run directly
if (require.main === module) {
  app.start().catch((error) => {
    console.error('Failed to start application:', error);
    process.exit(1);
  });
}

export { USSDGatewayApp };
