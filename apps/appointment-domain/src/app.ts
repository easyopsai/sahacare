/**
 * Express Application Configuration for SahaCare Niger Healthcare Platform
 * 
 * Main application setup with middleware, routing, error handling, and
 * Niger healthcare compliance features for the appointment domain service.
 * 
 * @fileoverview Express app configuration with Niger healthcare API compliance
 * @version 1.0.0
 * @since 2025-08-31
 * @compliance Niger healthcare API security and audit logging standards
 * @performance Optimized for <2s USSD response times with proper middleware
 */

import express, { Application, Request, Response, NextFunction } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import compression from 'compression';
import rateLimit from 'express-rate-limit';
import { ServiceContainer } from './services/service-container';
import { 
    PatientsController,
    validateCreatePatient,
    validateUpdatePatient,
    validatePatientSearch,
    validateGetPatient,
    validatePhoneNumber,
    validateCreateMedicalProfile
} from './controllers/patients.controller';
import {
    AppointmentsController,
    validateCreateAppointment,
    validateAvailabilityQuery,
    validateStatusUpdate,
    validateAppointmentSearch,
    validateWarmCache
} from './controllers/appointments.controller';

/**
 * Application configuration interface.
 */
interface AppConfig {
    port: number;
    nodeEnv: string;
    corsOrigins: string[];
    rateLimiting: {
        windowMs: number;
        maxRequests: number;
        ussdMaxRequests: number; // Higher limit for USSD endpoints
    };
    audit: {
        enabled: boolean;
        logLevel: string;
    };
    performance: {
        compressionEnabled: boolean;
        requestTimeoutMs: number;
    };
}

/**
 * Request context interface for audit logging.
 */
interface RequestContext {
    requestId: string;
    startTime: number;
    userId?: string;
    sessionId?: string;
    language?: 'hausa' | 'french';
    channel?: 'ussd' | 'web' | 'mobile' | 'api';
}

/**
 * Creates and configures the Express application.
 */
export function createApp(serviceContainer: ServiceContainer): Application {
    const app = express();
    const config = getAppConfig();

    // Add request context for audit logging
    app.use((req: Request & { context?: RequestContext }, _res: Response, next: NextFunction) => {
        req.context = {
            requestId: generateRequestId(),
            startTime: Date.now(),
            language: (req.headers['accept-language'] as 'hausa' | 'french') || 'french',
            channel: detectChannel(req)
        };
        next();
    });

    // Security middleware
    app.use(helmet({
        contentSecurityPolicy: {
            directives: {
                defaultSrc: ["'self'"],
                scriptSrc: ["'self'"],
                styleSrc: ["'self'", "'unsafe-inline'"],
                imgSrc: ["'self'", "data:", "https:"]
            }
        },
        hsts: {
            maxAge: 31536000,
            includeSubDomains: true,
            preload: true
        }
    }));

    // CORS configuration for Niger healthcare compliance
    app.use(cors({
        origin: config.corsOrigins,
        methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
        allowedHeaders: [
            'Content-Type', 
            'Authorization', 
            'Accept-Language',
            'X-Request-ID',
            'X-USSD-Session-ID',
            'X-Client-Version'
        ],
        credentials: true,
        maxAge: 86400 // 24 hours
    }));

    // Compression for performance
    if (config.performance.compressionEnabled) {
        app.use(compression({
            threshold: 1024, // Compress responses larger than 1KB
            level: 6, // Balanced compression level
            filter: (req: any, res: any) => {
                // Don't compress USSD responses (keep them fast)
                if (req.path.includes('/ussd')) return false;
                return compression.filter(req, res);
            }
        }));
    }

    // Body parsing middleware
    app.use(express.json({ 
        limit: '10mb',
        verify: (_req: any, _res: any, buf: any) => {
            // Verify JSON payload for healthcare compliance
            if (buf.length > 0) {
                try {
                    JSON.parse(buf.toString());
                } catch (error) {
                    throw new Error('Invalid JSON payload');
                }
            }
        }
    }));
    app.use(express.urlencoded({ extended: true, limit: '10mb' }));

    // Rate limiting with different limits for USSD vs web
    const createRateLimiter = (windowMs: number, max: number, skipUssd = false) => {
        return rateLimit({
            windowMs,
            max,
            skip: (req) => {
                if (skipUssd && req.path.includes('/ussd')) return true;
                return false;
            },
            message: {
                error: {
                    code: 'RATE_LIMIT_EXCEEDED',
                    message: 'Too many requests. Please try again later.',
                    retryAfter: Math.ceil(windowMs / 1000)
                }
            },
            standardHeaders: true,
            legacyHeaders: false,
            keyGenerator: (req) => {
                // Use USSD session ID for USSD requests, IP for others
                const ussdSessionId = req.headers['x-ussd-session-id'] as string;
                if (ussdSessionId) return `ussd:${ussdSessionId}`;
                return req.ip || 'unknown';
            }
        });
    };

    // Apply rate limiting
    app.use('/api', createRateLimiter(
        config.rateLimiting.windowMs, 
        config.rateLimiting.maxRequests
    ));

    // Special rate limiting for high-frequency USSD endpoints
    app.use('/api/appointments/availability', createRateLimiter(
        60 * 1000, // 1 minute window
        config.rateLimiting.ussdMaxRequests
    ));

    // Request timeout middleware
    app.use((_req: Request, res: Response, next: NextFunction) => {
        const timeout = setTimeout(() => {
            if (!res.headersSent) {
                res.status(408).json({
                    success: false,
                    error: {
                        code: 'REQUEST_TIMEOUT',
                        message: 'Request timeout'
                    }
                });
            }
        }, config.performance.requestTimeoutMs);

        res.on('finish', () => clearTimeout(timeout));
        res.on('close', () => clearTimeout(timeout));
        
        next();
    });

    // Audit logging middleware
    if (config.audit.enabled) {
        app.use(auditLoggingMiddleware);
    }

    // Health check endpoint
    app.get('/health', (_req: Request, res: Response) => {
        const serviceState = serviceContainer.getState();
        const healthStatus = serviceState === 'running' ? 'healthy' : 'unhealthy';
        
        res.status(healthStatus === 'healthy' ? 200 : 503).json({
            status: healthStatus,
            service: 'appointment-domain',
            version: process.env.APP_VERSION || '1.0.0',
            timestamp: new Date().toISOString(),
            uptime: process.uptime(),
            serviceState,
            environment: config.nodeEnv,
            niger: {
                timezone: 'Africa/Niamey',
                supportedLanguages: ['hausa', 'french']
            }
        });
    });

    // Deep health check endpoint
    app.get('/health/detailed', async (_req: Request, res: Response) => {
        try {
            const dbPool = serviceContainer.getDbPool();
            const redisClient = serviceContainer.getRedisClient();
            
            // Test database connection
            const dbClient = await dbPool.connect();
            const dbResult = await dbClient.query('SELECT NOW()');
            dbClient.release();
            
            // Test Redis connection
            const redisResult = await redisClient.ping();
            
            // Get performance metrics
            const slotService = serviceContainer.getSlotSnapshotService();
            const performanceMetrics = await slotService.getPerformanceMetrics();
            
            res.json({
                status: 'healthy',
                service: 'appointment-domain',
                timestamp: new Date().toISOString(),
                checks: {
                    database: {
                        status: 'healthy',
                        responseTime: Date.now() - new Date(dbResult.rows[0].now).getTime(),
                        connected: true
                    },
                    redis: {
                        status: 'healthy',
                        connected: redisResult === 'PONG'
                    },
                    slotSnapshot: {
                        status: 'healthy',
                        metrics: performanceMetrics
                    }
                }
            });
            
        } catch (error) {
            res.status(503).json({
                status: 'unhealthy',
                service: 'appointment-domain',
                timestamp: new Date().toISOString(),
                error: 'Health check failed'
            });
        }
    });

    // API Routes
    setupRoutes(app, serviceContainer);

    // 404 handler
    app.use('*', (req, res) => {
        res.status(404).json({
            success: false,
            error: {
                code: 'ENDPOINT_NOT_FOUND',
                message: `Endpoint not found: ${req.method} ${req.originalUrl}`
            }
        });
    });

    // Global error handler
    app.use((error: any, req: Request, res: Response, _next: NextFunction) => {
        const context = (req as any).context as RequestContext;
        const responseTime = Date.now() - context.startTime;
        
        console.error('API Error:', {
            requestId: context.requestId,
            error: error.message,
            stack: error.stack,
            path: req.path,
            method: req.method,
            responseTime
        });

        // Log slow responses
        if (responseTime > 2000) {
            console.warn(`Slow response detected: ${responseTime}ms for ${req.method} ${req.path}`);
        }

        const status = error.status || 500;
        const code = error.code || 'INTERNAL_ERROR';
        const message = status === 500 ? 'Internal server error' : error.message;

        res.status(status).json({
            success: false,
            error: {
                code,
                message,
                requestId: context.requestId
            },
            meta: {
                performance: {
                    responseTime,
                    threshold: responseTime > 2000 ? 'EXCEEDED' : 'OK'
                }
            }
        });
    });

    return app;
}

/**
 * Sets up API routes with controllers and validation.
 */
function setupRoutes(app: Application, serviceContainer: ServiceContainer): void {
    const patientsController = serviceContainer.getPatientsController();
    const appointmentsController = serviceContainer.getAppointmentsController();

    // Patient routes
    const patientsRouter = express.Router();
    
    patientsRouter.post('/', validateCreatePatient, 
        patientsController.createPatient.bind(patientsController));
    
    patientsRouter.get('/search', validatePatientSearch, 
        patientsController.searchPatients.bind(patientsController));
    
    patientsRouter.get('/:id', validateGetPatient, 
        patientsController.getPatientById.bind(patientsController));
    
    patientsRouter.put('/:id', validateUpdatePatient, 
        patientsController.updatePatient.bind(patientsController));
    
    patientsRouter.post('/:id/medical-profile', validateCreateMedicalProfile, 
        patientsController.createMedicalProfile.bind(patientsController));
    
    patientsRouter.get('/:id/medical-profile', validateGetPatient, 
        patientsController.getMedicalProfile.bind(patientsController));
    
    patientsRouter.post('/validate-phone', validatePhoneNumber, 
        patientsController.validatePhoneNumber.bind(patientsController));

    // Appointment routes
    const appointmentsRouter = express.Router();
    
    appointmentsRouter.post('/', validateCreateAppointment, 
        appointmentsController.createAppointment.bind(appointmentsController));
    
    appointmentsRouter.get('/availability', validateAvailabilityQuery, 
        appointmentsController.getAvailability.bind(appointmentsController));
    
    appointmentsRouter.get('/performance-metrics', 
        appointmentsController.getPerformanceMetrics.bind(appointmentsController));
    
    appointmentsRouter.post('/warm-cache', validateWarmCache, 
        appointmentsController.warmCache.bind(appointmentsController));
    
    appointmentsRouter.get('/:id', validateGetPatient, 
        appointmentsController.getAppointmentById.bind(appointmentsController));
    
    appointmentsRouter.patch('/:id/status', validateStatusUpdate, 
        appointmentsController.updateAppointmentStatus.bind(appointmentsController));
    
    appointmentsRouter.get('/', validateAppointmentSearch, 
        appointmentsController.searchAppointments.bind(appointmentsController));
    
    appointmentsRouter.put('/:id', validateCreateAppointment, 
        appointmentsController.updateAppointment.bind(appointmentsController));

    // Mount routers
    app.use('/api/patients', patientsRouter);
    app.use('/api/appointments', appointmentsRouter);
}

/**
 * Gets application configuration from environment variables.
 */
function getAppConfig(): AppConfig {
    return {
        port: parseInt(process.env.APPOINTMENT_DOMAIN_PORT || '3003'),
        nodeEnv: process.env.NODE_ENV || 'development',
        corsOrigins: (process.env.CORS_ORIGINS || 'http://localhost:3000').split(','),
        rateLimiting: {
            windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS || '60000'), // 1 minute
            maxRequests: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS || '100'),
            ussdMaxRequests: parseInt(process.env.USSD_RATE_LIMIT_MAX_REQUESTS || '500')
        },
        audit: {
            enabled: process.env.ENABLE_AUDIT_LOGGING === 'true',
            logLevel: process.env.LOG_LEVEL || 'info'
        },
        performance: {
            compressionEnabled: process.env.ENABLE_COMPRESSION !== 'false',
            requestTimeoutMs: parseInt(process.env.REQUEST_TIMEOUT_MS || '10000')
        }
    };
}

/**
 * Generates unique request ID for audit logging.
 */
function generateRequestId(): string {
    return `req_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
}

/**
 * Detects request channel from headers and path.
 */
function detectChannel(req: Request): 'ussd' | 'web' | 'mobile' | 'api' {
    const userAgent = req.headers['user-agent'] || '';
    const ussdSessionId = req.headers['x-ussd-session-id'];
    
    if (ussdSessionId) return 'ussd';
    if (userAgent.includes('Mobile')) return 'mobile';
    if (req.path.includes('/api/')) return 'api';
    return 'web';
}

/**
 * Audit logging middleware for healthcare compliance.
 */
function auditLoggingMiddleware(req: Request & { context?: RequestContext }, res: Response, next: NextFunction): void {
    const context = req.context!;
    const originalSend = res.json;

    // Override res.json to capture response data
    res.json = function(data: any) {
        const responseTime = Date.now() - context.startTime;
        
        // Log API activity for healthcare compliance
        console.log(JSON.stringify({
            type: 'api_audit',
            requestId: context.requestId,
            timestamp: new Date().toISOString(),
            method: req.method,
            path: req.path,
            statusCode: res.statusCode,
            responseTime,
            userId: context.userId,
            sessionId: context.sessionId,
            language: context.language,
            channel: context.channel,
            ipAddress: req.ip,
            userAgent: req.headers['user-agent'],
            success: res.statusCode < 400,
            performanceFlag: responseTime > 2000 ? 'SLOW' : 'OK'
        }));

        return originalSend.call(this, data);
    };

    next();
}