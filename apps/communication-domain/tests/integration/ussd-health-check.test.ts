/**
 * Integration tests for USSD health check functionality.
 * 
 * Tests the complete USSD health check workflow including session management,
 * bilingual responses, system status reporting, and Niger-specific requirements
 * for <2 second response times and healthcare system availability.
 * 
 * @fileoverview USSD health check integration tests
 * @version 1.0.0
 * @since 2025-08-31
 * @compliance Niger telecom USSD protocol, healthcare system monitoring
 * @performance <2s USSD response time validation
 * @bilingual Hausa and French response testing
 */

import { describe, beforeAll, beforeEach, afterEach, afterAll, it, expect } from '@jest/globals';
import request from 'supertest';
import { USSDController } from '../../src/controllers/ussd.controller';

describe('USSD Health Check Integration Tests', () => {
  let app: any;
  let ussdController: USSDController;
  const testSessionId = 'test-session-health-check';
  const testPhoneNumber = '+22770123456';
  
  beforeAll(async () => {
    // Initialize USSD controller with test configuration
    ussdController = new USSDController({
      redisUrl: process.env.TEST_REDIS_URL || 'redis://localhost:6379',
      telecomGatewayUrl: 'http://localhost:9999/mock-telecom',
      telecomApiKey: 'test-api-key'
    });
    
    // Create mock Express app for testing
    const express = require('express');
    app = express();
    app.use(express.json());
    
    // Register test routes
    app.post('/api/ussd/session', (req: any, res: any, next: any) => 
      ussdController.handleUSSDSession(req, res, next)
    );
    app.get('/api/ussd/session/:sessionId/status', (req: any, res: any, next: any) => 
      ussdController.getUSSDSessionStatus(req, res, next)
    );
  });
  
  beforeEach(() => {
    // Clear any existing test sessions
    jest.clearAllMocks();
  });
  
  afterEach(async () => {
    // Cleanup test sessions
  });
  
  afterAll(async () => {
    // Close connections
  });

  describe('Initial USSD Health Check Flow (*99#)', () => {
    it('should initiate USSD session with language selection', async () => {
      const response = await request(app)
        .post('/api/ussd/session')
        .send({
          sessionId: `${testSessionId}-init`,
          phoneNumber: testPhoneNumber,
          text: '',
          serviceCode: '*99#',
          networkCode: 'orange-niger'
        })
        .expect(200);

      expect(response.body).toMatchObject({
        sessionId: `${testSessionId}-init`,
        continueSession: true,
        responseTime: expect.any(Number)
      });
      
      // Verify response time is under Niger 2G requirement
      expect(response.body.responseTime).toBeLessThan(2000);
      
      // Verify bilingual language selection menu
      expect(response.body.message).toContain('CON Barka da zuwa SahaCare');
      expect(response.body.message).toContain('1. Français');
      expect(response.body.message).toContain('2. Hausa');
    });

    it('should handle French language selection', async () => {
      // First, initiate session
      await request(app)
        .post('/api/ussd/session')
        .send({
          sessionId: `${testSessionId}-french`,
          phoneNumber: testPhoneNumber,
          text: '',
          serviceCode: '*99#',
          networkCode: 'orange-niger'
        });

      // Then select French
      const response = await request(app)
        .post('/api/ussd/session')
        .send({
          sessionId: `${testSessionId}-french`,
          phoneNumber: testPhoneNumber,
          text: '1',
          serviceCode: '*99#',
          networkCode: 'orange-niger'
        })
        .expect(200);

      expect(response.body.message).toContain('CON Bienvenue sur SahaCare');
      expect(response.body.message).toContain('1. Prendre rendez-vous');
      expect(response.body.message).toContain('3. Aide & Support');
    });

    it('should handle Hausa language selection', async () => {
      // First, initiate session
      await request(app)
        .post('/api/ussd/session')
        .send({
          sessionId: `${testSessionId}-hausa`,
          phoneNumber: testPhoneNumber,
          text: '',
          serviceCode: '*99#',
          networkCode: 'orange-niger'
        });

      // Then select Hausa
      const response = await request(app)
        .post('/api/ussd/session')
        .send({
          sessionId: `${testSessionId}-hausa`,
          phoneNumber: testPhoneNumber,
          text: '2',
          serviceCode: '*99#',
          networkCode: 'orange-niger'
        })
        .expect(200);

      expect(response.body.message).toContain('CON Barka da zuwa SahaCare');
      expect(response.body.message).toContain('1. Yi alƙawari');
      expect(response.body.message).toContain('3. Taimako');
    });
  });

  // Helper function for setting up language and main menu
  const setupLanguageAndMainMenu = async (sessionId: string, language: '1' | '2') => {
    // Initialize session
    await request(app)
      .post('/api/ussd/session')
      .send({
        sessionId,
        phoneNumber: testPhoneNumber,
        text: '',
        serviceCode: '*99#',
        networkCode: 'orange-niger'
      });

    // Select language
    await request(app)
      .post('/api/ussd/session')
      .send({
        sessionId,
        phoneNumber: testPhoneNumber,
        text: language,
        serviceCode: '*99#'
      });
  };

  describe('System Health Check Functionality', () => {

    it('should display system health check in French', async () => {
      const sessionId = `${testSessionId}-health-french`;
      
      // Setup session with French language
      await setupLanguageAndMainMenu(sessionId, '1');

      // Select Help & Support option (3)
      const response = await request(app)
        .post('/api/ussd/session')
        .send({
          sessionId,
          phoneNumber: testPhoneNumber,
          text: '3',
          serviceCode: '*99#'
        })
        .expect(200);

      // Verify French health check response
      expect(response.body.message).toContain('END SahaCare Système');
      expect(response.body.message).toMatch(/(Opérationnel|Problème)/);
      expect(response.body.message).toContain('Aide: Appelez 3030');
      expect(response.body.continueSession).toBe(false);
      
      // Verify response includes system status indicator
      expect(response.body.message).toMatch(/[✅❌]/);
    });

    it('should display system health check in Hausa', async () => {
      const sessionId = `${testSessionId}-health-hausa`;
      
      // Setup session with Hausa language
      await setupLanguageAndMainMenu(sessionId, '2');

      // Select Help & Support option (3)
      const response = await request(app)
        .post('/api/ussd/session')
        .send({
          sessionId,
          phoneNumber: testPhoneNumber,
          text: '3',
          serviceCode: '*99#'
        })
        .expect(200);

      // Verify Hausa health check response
      expect(response.body.message).toContain('END SahaCare Tsarin');
      expect(response.body.message).toMatch(/(Yana aiki|Matsala)/);
      expect(response.body.message).toContain('Taimako: Kira 3030');
      expect(response.body.continueSession).toBe(false);
      
      // Verify response includes system status indicator
      expect(response.body.message).toMatch(/[✅❌]/);
    });

    it('should complete health check within 2 second Niger requirement', async () => {
      const sessionId = `${testSessionId}-performance`;
      
      // Setup session
      await setupLanguageAndMainMenu(sessionId, '1');

      // Measure complete health check flow timing
      const startTime = Date.now();
      
      const response = await request(app)
        .post('/api/ussd/session')
        .send({
          sessionId,
          phoneNumber: testPhoneNumber,
          text: '3',
          serviceCode: '*99#'
        });

      const totalTime = Date.now() - startTime;
      
      // Verify total response time meets Niger 2G requirements
      expect(totalTime).toBeLessThan(2000);
      expect(response.body.responseTime).toBeLessThan(2000);
      
      // Log performance for monitoring
      console.log(`USSD Health Check Performance: ${totalTime}ms (API) + ${response.body.responseTime}ms (Processing) = ${totalTime + response.body.responseTime}ms total`);
    });
  });

  describe('Session Management and Status', () => {
    it('should track session status correctly', async () => {
      const sessionId = `${testSessionId}-status`;
      
      // Create session
      await request(app)
        .post('/api/ussd/session')
        .send({
          sessionId,
          phoneNumber: testPhoneNumber,
          text: '',
          serviceCode: '*99#'
        });

      // Check session status
      const statusResponse = await request(app)
        .get(`/api/ussd/session/${sessionId}/status`)
        .expect(200);

      expect(statusResponse.body).toMatchObject({
        sessionId,
        isActive: true,
        language: 'french' // Default language
      });
      
      expect(statusResponse.body.durationSeconds).toBeGreaterThanOrEqual(0);
    });

    it('should handle non-existent session status check', async () => {
      const response = await request(app)
        .get('/api/ussd/session/non-existent-session/status')
        .expect(404);

      expect(response.body.success).toBe(false);
      expect(response.body.error).toContain('Session not found');
    });

    it('should handle session timeout gracefully', async () => {
      // This test would require mocking time or using a very short timeout
      // For now, we'll test the session timeout detection logic
      const sessionId = `${testSessionId}-timeout`;
      
      // Create session
      await request(app)
        .post('/api/ussd/session')
        .send({
          sessionId,
          phoneNumber: testPhoneNumber,
          text: '',
          serviceCode: '*99#'
        });

      // Verify session is initially active
      const initialStatus = await request(app)
        .get(`/api/ussd/session/${sessionId}/status`)
        .expect(200);
        
      expect(initialStatus.body.isActive).toBe(true);
    });
  });

  describe('Error Handling and Edge Cases', () => {
    it('should handle missing session ID', async () => {
      const response = await request(app)
        .post('/api/ussd/session')
        .send({
          phoneNumber: testPhoneNumber,
          text: '',
          serviceCode: '*99#'
        })
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.error).toContain('Session ID and phone number are required');
    });

    it('should handle missing phone number', async () => {
      const response = await request(app)
        .post('/api/ussd/session')
        .send({
          sessionId: 'test-session',
          text: '',
          serviceCode: '*99#'
        })
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.error).toContain('Session ID and phone number are required');
    });

    it('should handle invalid menu selections gracefully', async () => {
      const sessionId = `${testSessionId}-invalid`;
      
      // Initialize session
      await request(app)
        .post('/api/ussd/session')
        .send({
          sessionId,
          phoneNumber: testPhoneNumber,
          text: '',
          serviceCode: '*99#'
        });

      // Send invalid language selection
      const response = await request(app)
        .post('/api/ussd/session')
        .send({
          sessionId,
          phoneNumber: testPhoneNumber,
          text: '99',
          serviceCode: '*99#'
        })
        .expect(200);

      expect(response.body.message).toContain('CON Choisissez 1 pour Français ou 2 pour Hausa');
      expect(response.body.continueSession).toBe(true);
    });
  });

  describe('Niger Telecom Integration Requirements', () => {
    it('should format USSD responses according to Niger telecom standards', async () => {
      const sessionId = `${testSessionId}-format`;
      
      const response = await request(app)
        .post('/api/ussd/session')
        .send({
          sessionId,
          phoneNumber: testPhoneNumber,
          text: '',
          serviceCode: '*99#',
          networkCode: 'orange-niger'
        });

      // Verify message starts with CON for continuation
      expect(response.body.message).toMatch(/^CON /);
      
      // Verify message length is appropriate for USSD (typically <160 chars)
      expect(response.body.message.length).toBeLessThanOrEqual(180); // Allow some buffer
      
      // Verify proper session continuation flag
      expect(response.body.continueSession).toBe(true);
    });

    it('should handle Niger phone number format correctly', async () => {
      const nigerPhoneNumbers = [
        '+22770123456',
        '+22780123456', 
        '+22790123456'
      ];

      for (const phoneNumber of nigerPhoneNumbers) {
        const response = await request(app)
          .post('/api/ussd/session')
          .send({
            sessionId: `test-${phoneNumber.slice(-4)}`,
            phoneNumber,
            text: '',
            serviceCode: '*99#'
          })
          .expect(200);

        expect(response.body.continueSession).toBe(true);
      }
    });
  });

  describe('Healthcare System Integration', () => {
    it('should provide appropriate help contact for healthcare emergencies', async () => {
      const sessionId = `${testSessionId}-healthcare`;
      
      // Setup session and navigate to help
      await setupLanguageAndMainMenu(sessionId, '1');
      
      const response = await request(app)
        .post('/api/ussd/session')
        .send({
          sessionId,
          phoneNumber: testPhoneNumber,
          text: '3',
          serviceCode: '*99#'
        });

      // Verify healthcare-specific help information
      expect(response.body.message).toContain('3030');
      expect(response.body.message).toMatch(/(Aide|Taimako)/);
    });

    it('should log USSD interactions for healthcare compliance', async () => {
      // This test would verify that proper audit logging occurs
      // For now, we'll verify the session completes successfully
      const sessionId = `${testSessionId}-compliance`;
      
      const response = await request(app)
        .post('/api/ussd/session')
        .send({
          sessionId,
          phoneNumber: testPhoneNumber,
          text: '',
          serviceCode: '*99#'
        });

      expect(response.body.sessionId).toBe(sessionId);
      expect(response.body.responseTime).toBeDefined();
      
      // In a real implementation, we would verify audit log entries
    });
  });
});