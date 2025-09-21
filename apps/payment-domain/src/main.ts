// Payment Domain Service - SahaCare Niger Mobile Money Integration
// Main entry point for pre-authorization holds and payment processing

import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import compression from 'compression';
import rateLimit from 'express-rate-limit';
import { PaymentsController } from './controllers/payments.controller';
import PaymentOrchestrationService from './services/payment-orchestration.service';

const app = express();
const PORT = process.env.PORT || 3001;

// Security and performance middleware
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      scriptSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      imgSrc: ["'self'", "data:", "https:"]
    }
  }
}));

app.use(cors({
  origin: process.env.CORS_ORIGIN?.split(',') || [
    'http://localhost:3000', // Clinic interface
    'http://localhost:3002', // Communication domain
    'http://localhost:3003'  // Appointment domain
  ],
  credentials: true
}));

app.use(compression());

// Rate limiting for payment endpoints
const paymentRateLimit = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 50, // 50 requests per window per IP
  message: {
    success: false,
    error: 'TOO_MANY_REQUESTS',
    message: 'Too many payment requests. Please try again later.',
    messageHausa: 'Yawan buƙatun biyan kuɗi. Ka sake gwadawa bayan ɗan lokaci.',
    messageFrench: 'Trop de demandes de paiement. Veuillez réessayer plus tard.'
  }
});

// Body parsing middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Health check endpoint
app.get('/health', (_req, res) => {
  res.status(200).json({
    success: true,
    service: 'payment-domain',
    status: 'healthy',
    timestamp: new Date().toISOString(),
    version: process.env.npm_package_version || '1.0.0',
    environment: process.env.NODE_ENV || 'development'
  });
});

// Initialize services
const paymentOrchestrationService = new PaymentOrchestrationService();
const paymentsController = new PaymentsController({
  paymentService: paymentOrchestrationService
});

// Payment routes with rate limiting
app.use('/payments', paymentRateLimit);

// Pre-authorization endpoints
app.post('/payments/authorize', async (req, res, next) => {
  await paymentsController.preAuthorizeAirtel(req, res, next);
});

app.post('/payments/preauth', async (req, res, next) => {
  await paymentsController.preAuthorizeMoov(req, res, next);
});

// Payment status check
app.get('/payments/:transactionId/status', async (req, res) => {
  await paymentsController.getPaymentStatus(req, res, (err) => {
    if (err) {
      res.status(500).json({ error: 'Internal server error' });
    }
  });
});

// Hold release endpoint
app.post('/payments/:transactionId/release', async (req, res) => {
  await paymentsController.releaseHold(req, res);
});

// Payment summary for appointments
app.get('/payments/appointment/:appointmentId/summary', async (req, res) => {
  await paymentsController.getPaymentSummary(req, res);
});

// Provider information
app.get('/payments/providers/info', async (req, res) => {
  await paymentsController.getProviderInfo(req, res);
});

// Refund processing endpoints (Story 4.2)
app.post('/payments/refunds', async (req, res, next) => {
  await paymentsController.processRefund(req, res, next);
});

app.get('/patients/:patientId/refunds/status', async (req, res, next) => {
  await paymentsController.checkRefundStatus(req, res, next);
});

app.post('/payments/refunds/manual', async (req, res, next) => {
  await paymentsController.initiateManualRefund(req, res, next);
});

app.get('/payments/refund-policy', async (req, res) => {
  await paymentsController.getRefundPolicy(req, res);
});

// Health check for payment providers
app.get('/payments/health', async (req, res) => {
  await paymentsController.healthCheck(req, res);
});

// Payment verification and receipt endpoints (Story 4.3)
app.post('/payments/verify-and-receipt', async (req, res, next) => {
  await paymentsController.verifyPaymentAndGenerateReceipt(req, res, next);
});

app.get('/payments/verification-summary', async (req, res, next) => {
  await paymentsController.getPaymentVerificationSummary(req, res, next);
});

app.post('/payments/:transactionId/retry-verification', async (req, res, next) => {
  await paymentsController.retryPaymentVerification(req, res, next);
});

app.get('/payments/receipts/:receiptNumber/verify', async (req, res, next) => {
  await paymentsController.verifyReceipt(req, res, next);
});

// Webhook endpoints (no rate limiting for provider notifications)
app.post('/payments/webhooks/moov-money', async (req, res) => {
  await paymentsController.handleMoovWebhook(req, res);
});

// Global error handler
app.use((error: Error, req: express.Request, res: express.Response, _next: express.NextFunction) => {
  console.error('Payment domain error:', {
    error: error.message,
    stack: error.stack,
    url: req.url,
    method: req.method,
    timestamp: new Date().toISOString()
  });

  // Don't expose internal errors in production
  const isDevelopment = process.env.NODE_ENV === 'development';
  
  res.status(500).json({
    success: false,
    error: 'INTERNAL_SERVER_ERROR',
    message: isDevelopment ? error.message : 'An internal error occurred while processing payment',
    messageHausa: 'Matsala ta faru wajen sarrafa biyan kuɗi',
    messageFrench: 'Une erreur interne s\'est produite lors du traitement du paiement',
    ...(isDevelopment && { stack: error.stack })
  });
});

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({
    success: false,
    error: 'NOT_FOUND',
    message: `Endpoint ${req.method} ${req.originalUrl} not found`,
    messageHausa: 'Ba a samu wannan hanyar ba',
    messageFrench: 'Point de terminaison non trouvé'
  });
});

// Start server
const server = app.listen(PORT, () => {
  console.log(`🏦 Payment Domain Service started on port ${PORT}`);
  console.log(`📱 Mobile money providers: ${process.env.USE_MOCK_AIRTEL_MONEY === 'true' ? 'MOCK' : 'LIVE'} Airtel, ${process.env.USE_MOCK_MOOV_MONEY === 'true' ? 'MOCK' : 'LIVE'} Moov`);
  console.log(`🌍 Environment: ${process.env.NODE_ENV || 'development'}`);
  console.log(`🔐 CORS origins: ${process.env.CORS_ORIGIN || 'localhost development'}`);
});

// Graceful shutdown
const gracefulShutdown = (signal: string) => {
  console.log(`\n📤 Received ${signal}. Gracefully shutting down Payment Domain Service...`);
  
  server.close((err) => {
    if (err) {
      console.error('❌ Error during server shutdown:', err);
      process.exit(1);
    }
    
    console.log('✅ Payment Domain Service shut down successfully');
    process.exit(0);
  });
  
  // Force shutdown after 30 seconds
  setTimeout(() => {
    console.error('⏰ Forced shutdown after 30 seconds');
    process.exit(1);
  }, 30000);
};

process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
process.on('SIGINT', () => gracefulShutdown('SIGINT'));

export default app;