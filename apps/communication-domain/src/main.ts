/**
 * SahaCare Communication Domain Service Entry Point.
 * 
 * USSD and SMS communication service for Niger healthcare appointments.
 * Handles bilingual messaging, cultural calendar integration, and
 * optimized 2G network communication protocols with <2s response times.
 * 
 * @fileoverview Communication domain microservice main entry point
 * @version 1.0.0
 * @since 2025-08-23
 * @performance <2s USSD response time, SMS delivery optimization
 * @compliance Niger telecom integration, healthcare communication standards
 */

import express from 'express';
import { SMSController } from './controllers/sms.controller';
import { USSDController } from './controllers/ussd.controller';
import { SMSDeliveryService } from './services/sms-delivery.service';

const app = express();
const PORT = process.env.PORT || 3002;

// Parse JSON with larger limits for USSD session data
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Initialize services (reserved for future SMS delivery workflow integration)
const _smsDeliveryService = new SMSDeliveryService({
  maxRetries: 3,
  initialDelay: 5,
  retryIntervals: [5, 15, 60],
  respectCulturalCalendar: true,
  respectPrayerTimes: true,
  retryWindowStart: '08:00',
  retryWindowEnd: '20:00'
});

// Initialize controllers
const smsController = new SMSController({
  gatewayUrl: process.env.SMS_GATEWAY_API_URL || 'https://api.orange.ne/smsmessaging/v1',
  gatewayApiKey: process.env.SMS_GATEWAY_API_KEY || 'mock-api-key',
  webhookSecret: process.env.SMS_GATEWAY_WEBHOOK_SECRET || 'mock-webhook-secret',
  senderId: process.env.SMS_GATEWAY_SENDER_ID || 'SAHACARE'
});

const ussdController = new USSDController({
  redisUrl: process.env.REDIS_URL || 'redis://localhost:6379',
  telecomGatewayUrl: process.env.NIGER_TELECOM_GATEWAY_URL || 'https://api.niger-telecom.ne/ussd/v1',
  telecomApiKey: process.env.NIGER_TELECOM_API_KEY || 'mock-telecom-key'
});

/**
 * Health check endpoint for service monitoring
 */
app.get('/health', (_req, res) => {
  res.json({
    service: 'communication-domain',
    status: 'healthy',
    timestamp: new Date().toISOString(),
    version: '1.0.0',
    features: {
      ussd: true,
      sms: true,
      bilingual: true,
      culturalCalendar: true
    }
  });
});

/**
 * Root endpoint with service information
 */
app.get('/', (_req, res) => {
  res.json({
    service: 'SahaCare Communication Domain',
    description: 'USSD and SMS communication service for Niger healthcare',
    version: '1.0.0',
    endpoints: [
      '/health',
      '/api/sms/send',
      '/api/sms/:messageId/status',
      '/api/sms/webhooks/delivery-status',
      '/api/sms/history',
      '/api/ussd/session',
      '/api/ussd/session/:sessionId/status'
    ],
    features: [
      'USSD session management (<2s response)',
      'SMS delivery with cultural calendar optimization',
      'Bilingual support (Hausa/French)',
      'Niger telecom integration',
      'Healthcare compliance logging'
    ]
  });
});

// SMS API routes
app.post('/api/sms/send', (req, res, next) => smsController.sendSMS(req, res, next));
app.get('/api/sms/:messageId/status', (req, res, next) => smsController.getSMSStatus(req, res, next));
app.post('/api/sms/webhooks/delivery-status', (req, res, next) => smsController.handleDeliveryWebhook(req, res, next));
app.get('/api/sms/history', (req, res, next) => smsController.getSMSHistory(req, res, next));

// USSD API routes
app.post('/api/ussd/session', (req, res, next) => ussdController.handleUSSDSession(req, res, next));
app.get('/api/ussd/session/:sessionId/status', (req, res, next) => ussdController.getUSSDSessionStatus(req, res, next));
app.delete('/api/ussd/session/:sessionId', (req, res, next) => ussdController.terminateUSSDSession(req, res, next));

// Error handling middleware
app.use((err: Error, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  console.error('Communication Domain Error:', err);
  
  res.status(500).json({
    success: false,
    error: 'Internal server error',
    message: process.env.NODE_ENV === 'development' ? err.message : 'An error occurred',
    timestamp: new Date().toISOString()
  });
});

// 404 handler
app.use((_req, res) => {
  res.status(404).json({
    success: false,
    error: 'Endpoint not found',
    timestamp: new Date().toISOString()
  });
});

app.listen(PORT, () => {
  console.log(`🚀 Communication Domain Service running on port ${PORT}`);
  console.log(`📱 SMS API: http://localhost:${PORT}/api/sms`);
  console.log(`📞 USSD API: http://localhost:${PORT}/api/ussd`);
  console.log(`🔧 Health check: http://localhost:${PORT}/health`);
  console.log(`🌍 Niger telecom integration ready`);
  console.log(`🗣️  Bilingual support: Hausa + French`);
  console.log(`⚡ Performance target: <2s USSD response time`);
});

export default app;