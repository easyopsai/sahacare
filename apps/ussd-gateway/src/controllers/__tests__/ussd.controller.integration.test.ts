/**
 * USSD Controller Integration Test Suite for SahaCare Niger Healthcare Platform.
 *
 * Integration tests for USSD webhook endpoints with realistic Niger telecom
 * operator scenarios, session management, and healthcare appointment booking
 * workflows including cultural calendar and bilingual support validation.
 *
 * @fileoverview USSD controller integration tests with operator simulation
 * @version 1.0.0
 * @since 2025-09-21
 * @testing Integration tests for USSD webhook endpoints and session flows
 */

import request from 'supertest';
import { USSDGatewayApp } from '../../main';
import { redisCache } from '@sahacare/cache';
import { db } from '@sahacare/database';

// Mock external dependencies
jest.mock('@sahacare/cache');
jest.mock('@sahacare/database');

const mockedRedisCache = redisCache as jest.Mocked<typeof redisCache>;
const mockedDb = db as jest.Mocked<typeof db>;

describe('USSD Controller Integration Tests', () => {
  let app: USSDGatewayApp;
  let server: any;

  beforeAll(async () => {
    // Mock database and cache connections
    mockedDb.connect.mockResolvedValue(undefined);
    mockedRedisCache.connect.mockResolvedValue(undefined);
    mockedDb.disconnect.mockResolvedValue(undefined);
    mockedRedisCache.disconnect.mockResolvedValue(undefined);

    // Mock cache operations
    mockedRedisCache.get.mockResolvedValue(null);
    mockedRedisCache.set.mockResolvedValue('OK');
    mockedRedisCache.del.mockResolvedValue(1);

    // Create app instance
    app = new USSDGatewayApp();
    await app.start();
    server = (app as any).server;
  });

  afterAll(async () => {
    if (server) {
      await new Promise<void>((resolve) => {
        server.close(() => resolve());
      });
    }
  });

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('Health Check Endpoints', () => {
    it('should return health status', async () => {
      const response = await request(server)
        .get('/health')
        .expect(200);

      expect(response.body).toMatchObject({
        status: 'healthy',
        service: 'SahaCare USSD Gateway',
        timestamp: expect.any(String)
      });
    });

    it('should return readiness status', async () => {
      const response = await request(server)
        .get('/health/ready')
        .expect(200);

      expect(response.body).toMatchObject({
        status: 'ready',
        dependencies: expect.objectContaining({
          database: 'connected',
          cache: 'connected'
        })
      });
    });

    it('should return liveness status', async () => {
      const response = await request(server)
        .get('/health/live')
        .expect(200);

      expect(response.body).toMatchObject({
        status: 'alive',
        uptime: expect.any(Number)
      });
    });
  });

  describe('Service Information Endpoint', () => {
    it('should return service information at root endpoint', async () => {
      const response = await request(server)
        .get('/')
        .expect(200);

      expect(response.body).toMatchObject({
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
  });

  describe('Orange Niger USSD Webhook', () => {
    it('should handle Orange Niger initial USSD request', async () => {
      const orangePayload = {
        sessionId: 'orange-test-session-001',
        msisdn: '+22770123456',
        ussdString: '',
        type: 'initial',
        timestamp: new Date().toISOString(),
        networkQuality: 'good'
      };

      const response = await request(server)
        .post('/webhooks/orange-ussd')
        .send(orangePayload)
        .expect(200);

      expect(response.body).toMatchObject({
        response: expect.stringContaining('SahaCare'),
        action: 'continue',
        sessionId: expect.any(String),
        metadata: expect.objectContaining({
          language: expect.stringMatching(/^(hausa|french)$/),
          menuLevel: expect.any(Number),
          responseTime: expect.any(Number),
          culturalOptimized: true
        })
      });

      // Verify bilingual support - should contain either Hausa or French text
      const responseText = response.body.response;
      const hasHausa = responseText.includes('Sannu') || responseText.includes('Zaɓi');
      const hasFrench = responseText.includes('Bonjour') || responseText.includes('Choisissez');
      expect(hasHausa || hasFrench).toBe(true);
    });

    it('should handle Orange Niger continuation request', async () => {
      // Mock session data in cache
      const sessionData = {
        sessionId: 'orange-test-session-002',
        phoneNumber: '+22770123456',
        operator: 'orange',
        language: 'french',
        currentStep: 'welcome',
        startTime: new Date().toISOString()
      };

      mockedRedisCache.get.mockResolvedValueOnce(JSON.stringify(sessionData));

      const orangeContinuePayload = {
        sessionId: 'orange-test-session-002',
        msisdn: '+22770123456',
        ussdString: '1',
        type: 'continue',
        timestamp: new Date().toISOString(),
        networkQuality: 'fair'
      };

      const response = await request(server)
        .post('/webhooks/orange-ussd')
        .send(orangeContinuePayload)
        .expect(200);

      expect(response.body).toMatchObject({
        response: expect.any(String),
        action: expect.stringMatching(/^(continue|end)$/),
        sessionId: 'orange-test-session-002'
      });

      // Response should be in French based on session language
      expect(response.body.metadata?.language).toBe('french');
    });

    it('should handle invalid Orange Niger payload format', async () => {
      const invalidPayload = {
        // Missing required fields
        sessionId: 'orange-invalid',
        type: 'initial'
        // Missing msisdn and ussdString
      };

      const response = await request(server)
        .post('/webhooks/orange-ussd')
        .send(invalidPayload)
        .expect(200); // USSD always returns 200

      expect(response.body).toMatchObject({
        response: expect.stringContaining('Erreur'),
        action: 'end',
        sessionId: null
      });
    });
  });

  describe('Airtel Niger USSD Webhook', () => {
    it('should handle Airtel Niger initial USSD request', async () => {
      const airtelPayload = {
        TransactionId: 'ATL_Niger_Test_001',
        MSISDN: '+22771234567',
        USSDString: '',
        USSDServiceCode: '*99#',
        timestamp: new Date().toISOString()
      };

      const response = await request(server)
        .post('/webhooks/airtel-ussd')
        .send(airtelPayload)
        .expect(200);

      expect(response.body).toMatchObject({
        response: expect.stringContaining('SahaCare'),
        action: 'continue',
        sessionId: expect.stringMatching(/^ATL_Niger_Test_001/),
        metadata: expect.objectContaining({
          language: expect.stringMatching(/^(hausa|french)$/),
          menuLevel: expect.any(Number)
        })
      });

      // Verify response time is within Niger 2G limits
      expect(response.body.metadata.responseTime).toBeLessThan(2000);
    });

    it('should handle Airtel Niger continuation with XML format compatibility', async () => {
      const sessionData = {
        sessionId: 'ATL_Niger_Test_002',
        phoneNumber: '+22771234567',
        operator: 'airtel',
        language: 'hausa',
        currentStep: 'clinic_selection',
        startTime: new Date().toISOString()
      };

      mockedRedisCache.get.mockResolvedValueOnce(JSON.stringify(sessionData));

      const airtelContinuePayload = {
        TransactionId: 'ATL_Niger_Test_002',
        MSISDN: '+22771234567',
        USSDString: '2',
        timestamp: new Date().toISOString()
      };

      const response = await request(server)
        .post('/webhooks/airtel-ussd')
        .send(airtelContinuePayload)
        .expect(200);

      expect(response.body).toMatchObject({
        response: expect.any(String),
        action: expect.stringMatching(/^(continue|end)$/),
        sessionId: 'ATL_Niger_Test_002'
      });

      // Response should be in Hausa
      expect(response.body.metadata?.language).toBe('hausa');

      // Should contain Hausa text
      const responseText = response.body.response;
      const hasHausa = responseText.includes('Zaɓi') || responseText.includes('Don Allah');
      expect(hasHausa).toBe(true);
    });
  });

  describe('Moov Niger USSD Webhook', () => {
    it('should handle Moov Niger initial USSD request', async () => {
      const moovPayload = {
        session: 'moov-niger-session-001',
        numero: '+22772345678',
        saisie: '',
        type: 'initial',
        timestamp: new Date().toISOString()
      };

      const response = await request(server)
        .post('/webhooks/moov-ussd')
        .send(moovPayload)
        .expect(200);

      expect(response.body).toMatchObject({
        response: expect.stringContaining('SahaCare'),
        action: 'continue',
        sessionId: 'moov-niger-session-001',
        metadata: expect.objectContaining({
          language: expect.stringMatching(/^(hausa|french)$/),
          culturalOptimized: true
        })
      });
    });

    it('should handle Moov Niger with French field naming', async () => {
      const sessionData = {
        sessionId: 'moov-niger-session-002',
        phoneNumber: '+22772345678',
        operator: 'moov',
        language: 'french',
        currentStep: 'service_selection',
        startTime: new Date().toISOString()
      };

      mockedRedisCache.get.mockResolvedValueOnce(JSON.stringify(sessionData));

      const moovContinuePayload = {
        session: 'moov-niger-session-002',
        numero: '+22772345678',
        saisie: '1',
        type: 'continue',
        timestamp: new Date().toISOString()
      };

      const response = await request(server)
        .post('/webhooks/moov-ussd')
        .send(moovContinuePayload)
        .expect(200);

      expect(response.body).toMatchObject({
        response: expect.any(String),
        action: expect.stringMatching(/^(continue|end)$/),
        sessionId: 'moov-niger-session-002'
      });

      // Response should be in French
      expect(response.body.metadata?.language).toBe('french');
    });
  });

  describe('Rate Limiting', () => {
    it('should enforce rate limiting on USSD endpoints', async () => {
      const payload = {
        sessionId: 'rate-limit-test',
        msisdn: '+22770000000',
        ussdString: '',
        type: 'initial'
      };

      // Make multiple rapid requests
      const requests = Array.from({ length: 10 }, () =>
        request(server).post('/webhooks/orange-ussd').send(payload)
      );

      const responses = await Promise.all(requests);

      // Some requests should be rate limited
      const rateLimitedResponses = responses.filter(r => r.status === 429);
      expect(rateLimitedResponses.length).toBeGreaterThan(0);

      // Rate limited responses should have bilingual error messages
      if (rateLimitedResponses.length > 0) {
        const errorBody = rateLimitedResponses[0].body;
        expect(errorBody).toMatchObject({
          error: expect.stringContaining('demandes'),
          error_hausa: expect.stringContaining('buƙatu')
        });
      }
    });

    it('should not rate limit health check endpoints', async () => {
      // Make multiple rapid health check requests
      const requests = Array.from({ length: 10 }, () =>
        request(server).get('/health')
      );

      const responses = await Promise.all(requests);

      // All health checks should succeed
      responses.forEach(response => {
        expect(response.status).toBe(200);
      });
    });
  });

  describe('Error Handling', () => {
    it('should handle database connection errors gracefully', async () => {
      // Mock database error
      mockedDb.connect.mockRejectedValueOnce(new Error('Database connection failed'));

      const payload = {
        sessionId: 'db-error-test',
        msisdn: '+22770111111',
        ussdString: '',
        type: 'initial'
      };

      const response = await request(server)
        .post('/webhooks/orange-ussd')
        .send(payload)
        .expect(200); // USSD always returns 200

      expect(response.body).toMatchObject({
        response: expect.stringMatching(/(Erreur|Kuskure)/),
        action: 'end',
        sessionId: null
      });
    });

    it('should handle cache connection errors gracefully', async () => {
      // Mock cache error
      mockedRedisCache.get.mockRejectedValueOnce(new Error('Cache connection failed'));

      const payload = {
        sessionId: 'cache-error-test',
        msisdn: '+22770222222',
        ussdString: '',
        type: 'initial'
      };

      const response = await request(server)
        .post('/webhooks/orange-ussd')
        .send(payload)
        .expect(200);

      expect(response.body).toMatchObject({
        response: expect.any(String),
        action: expect.stringMatching(/^(continue|end)$/)
      });
    });

    it('should return 404 for non-existent endpoints', async () => {
      const response = await request(server)
        .get('/non-existent-endpoint')
        .expect(404);

      expect(response.body).toMatchObject({
        error: 'Endpoint not found',
        error_french: 'Point de terminaison introuvable',
        error_hausa: 'Ba a sami hanyar amfani ba',
        availableEndpoints: ['/ussd', '/health', '/health/ready']
      });
    });
  });

  describe('Cultural and Language Features', () => {
    it('should support dynamic language switching during session', async () => {
      // Start session in Hausa
      const initialPayload = {
        sessionId: 'lang-switch-test',
        msisdn: '+22770333333',
        ussdString: '',
        type: 'initial'
      };

      const initialResponse = await request(server)
        .post('/webhooks/orange-ussd')
        .send(initialPayload)
        .expect(200);

      // Mock session data for language switch
      const sessionData = {
        sessionId: 'lang-switch-test',
        phoneNumber: '+22770333333',
        operator: 'orange',
        language: 'hausa',
        currentStep: 'language_selection',
        startTime: new Date().toISOString()
      };

      mockedRedisCache.get.mockResolvedValueOnce(JSON.stringify({
        ...sessionData,
        language: 'french' // Language switched to French
      }));

      // Continue session with language switch
      const continuePayload = {
        sessionId: 'lang-switch-test',
        msisdn: '+22770333333',
        ussdString: '2', // Select French
        type: 'continue'
      };

      const continueResponse = await request(server)
        .post('/webhooks/orange-ussd')
        .send(continuePayload)
        .expect(200);

      expect(continueResponse.body.metadata?.language).toBe('french');
    });

    it('should provide culturally optimized responses', async () => {
      const payload = {
        sessionId: 'cultural-test',
        msisdn: '+22770444444',
        ussdString: '',
        type: 'initial'
      };

      const response = await request(server)
        .post('/webhooks/orange-ussd')
        .send(payload)
        .expect(200);

      expect(response.body.metadata?.culturalOptimized).toBe(true);

      // Response should include appropriate cultural greetings
      const responseText = response.body.response.toLowerCase();
      const hasCulturalGreeting =
        responseText.includes('sannu') || // Hausa greeting
        responseText.includes('bonsoir') || // French evening greeting
        responseText.includes('bonjour') || // French day greeting
        responseText.includes('barka'); // Hausa greeting

      expect(hasCulturalGreeting).toBe(true);
    });
  });

  describe('Performance and Network Optimization', () => {
    it('should respond within Niger 2G network limits', async () => {
      const startTime = Date.now();

      const payload = {
        sessionId: 'performance-test',
        msisdn: '+22770555555',
        ussdString: '',
        type: 'initial'
      };

      const response = await request(server)
        .post('/webhooks/orange-ussd')
        .send(payload)
        .expect(200);

      const responseTime = Date.now() - startTime;

      // Should respond within 2 seconds for 2G compatibility
      expect(responseTime).toBeLessThan(2000);
      expect(response.body.metadata?.responseTime).toBeLessThan(2000);
    });

    it('should optimize payload size for 2G networks', async () => {
      const payload = {
        sessionId: 'payload-size-test',
        msisdn: '+22770666666',
        ussdString: '',
        type: 'initial'
      };

      const response = await request(server)
        .post('/webhooks/orange-ussd')
        .send(payload)
        .expect(200);

      // Response payload should be optimized for 2G (< 1KB)
      const responseSize = JSON.stringify(response.body).length;
      expect(responseSize).toBeLessThan(1024);

      // Response text should be concise but informative
      const responseText = response.body.response;
      expect(responseText.length).toBeLessThan(160); // SMS-like length
      expect(responseText.length).toBeGreaterThan(20); // But still informative
    });
  });

  describe('Session Management in Development Mode', () => {
    beforeEach(() => {
      // Set development mode
      process.env.NODE_ENV = 'development';
    });

    afterEach(() => {
      // Reset environment
      delete process.env.NODE_ENV;
    });

    it('should expose session info endpoint in development', async () => {
      // Mock session data
      const sessionData = {
        sessionId: 'dev-session-test',
        phoneNumber: '+22770777777',
        operator: 'orange',
        language: 'hausa',
        currentStep: 'welcome',
        startTime: new Date().toISOString()
      };

      mockedRedisCache.get.mockResolvedValueOnce(JSON.stringify(sessionData));

      const response = await request(server)
        .get('/ussd/sessions/dev-session-test')
        .expect(200);

      expect(response.body).toMatchObject({
        sessionId: 'dev-session-test',
        phoneNumber: '+22770777777',
        operator: 'orange',
        language: 'hausa'
      });
    });

    it('should allow session termination in development', async () => {
      // Mock session data
      mockedRedisCache.get.mockResolvedValueOnce(JSON.stringify({
        sessionId: 'dev-terminate-test',
        status: 'active'
      }));

      const response = await request(server)
        .delete('/ussd/sessions/dev-terminate-test')
        .expect(200);

      expect(response.body).toMatchObject({
        message: expect.stringContaining('terminated'),
        sessionId: 'dev-terminate-test'
      });

      // Should have called cache delete
      expect(mockedRedisCache.del).toHaveBeenCalledWith(
        expect.stringContaining('dev-terminate-test')
      );
    });
  });
});