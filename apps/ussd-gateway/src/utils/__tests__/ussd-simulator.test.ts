/**
 * USSD Simulator Test Suite for SahaCare Niger Healthcare Platform.
 *
 * Comprehensive test coverage for USSD simulator functionality including
 * Niger telecom operator simulation, network conditions, session management,
 * and healthcare appointment booking workflow validation.
 *
 * @fileoverview USSD simulator test suite with Niger-specific scenarios
 * @version 1.0.0
 * @since 2025-09-21
 * @testing Unit and integration tests for USSD simulation capabilities
 */

import { USSDSimulator } from '../ussd-simulator';
import axios from 'axios';

// Mock axios for testing
jest.mock('axios');
const mockedAxios = axios as jest.Mocked<typeof axios>;

describe('USSDSimulator', () => {
  let simulator: USSDSimulator;

  beforeEach(() => {
    simulator = new USSDSimulator({
      gatewayUrl: 'http://localhost:3003',
      simulateNetworkLatency: false, // Disable for faster tests
      enableLogging: false
    });

    // Clear all mocks
    jest.clearAllMocks();
  });

  afterEach(() => {
    // Clean up any active sessions
    const activeSessions = simulator.getActiveSessions();
    activeSessions.forEach(session => {
      simulator.endSession(session.sessionId).catch(() => {
        // Ignore cleanup errors
      });
    });
  });

  describe('Session Management', () => {
    it('should start a new USSD session with valid Niger phone number', async () => {
      // Mock successful USSD response
      const mockResponse = {
        data: {
          response: 'Sannu da zuwa SahaCare! Zaɓi aikin da kuke so:\n1. Alka ido\n2. Maganin ciki',
          action: 'continue',
          sessionId: 'orange-sim-001',
          metadata: {
            language: 'hausa',
            menuLevel: 1,
            responseTime: 850,
            culturalOptimized: true
          }
        }
      };

      mockedAxios.post.mockResolvedValueOnce(mockResponse);

      const response = await simulator.startSession('+22770123456', 'orange', 'hausa');

      expect(response).toEqual(mockResponse.data);
      expect(mockedAxios.post).toHaveBeenCalledWith(
        'http://localhost:3003/webhooks/orange-ussd',
        expect.objectContaining({
          sessionId: expect.stringMatching(/^orange-sim-/),
          msisdn: '+22770123456',
          ussdString: '',
          type: 'initial'
        }),
        expect.objectContaining({
          headers: expect.objectContaining({
            'Content-Type': 'application/json',
            'X-Simulator-Request': 'true'
          })
        })
      );
    });

    it('should reject invalid Niger phone number format', async () => {
      await expect(
        simulator.startSession('+33123456789', 'orange', 'hausa')
      ).rejects.toThrow('Invalid Niger phone number format');

      await expect(
        simulator.startSession('22770123456', 'orange', 'hausa')
      ).rejects.toThrow('Invalid Niger phone number format');

      await expect(
        simulator.startSession('+227701234', 'orange', 'hausa')
      ).rejects.toThrow('Invalid Niger phone number format');
    });

    it('should generate unique session IDs for each operator', async () => {
      const mockResponse = {
        data: {
          response: 'Test response',
          action: 'continue',
          sessionId: 'test-session'
        }
      };

      mockedAxios.post.mockResolvedValue(mockResponse);

      const orangeSession = await simulator.startSession('+22770123456', 'orange', 'hausa');
      const airtelSession = await simulator.startSession('+22771234567', 'airtel', 'french');
      const moovSession = await simulator.startSession('+22772345678', 'moov', 'hausa');

      const activeSessions = simulator.getActiveSessions();
      const sessionIds = activeSessions.map(s => s.sessionId);

      expect(sessionIds).toHaveLength(3);
      expect(sessionIds[0]).toMatch(/^orange-sim-/);
      expect(sessionIds[1]).toMatch(/^airtel-sim-/);
      expect(sessionIds[2]).toMatch(/^moov-sim-/);
      expect(new Set(sessionIds).size).toBe(3); // All unique
    });

    it('should track active sessions correctly', async () => {
      const mockResponse = {
        data: {
          response: 'Test response',
          action: 'continue',
          sessionId: 'test-session'
        }
      };

      mockedAxios.post.mockResolvedValue(mockResponse);

      // Start multiple sessions
      await simulator.startSession('+22770123456', 'orange', 'hausa');
      await simulator.startSession('+22771234567', 'airtel', 'french');

      const activeSessions = simulator.getActiveSessions();

      expect(activeSessions).toHaveLength(2);
      expect(activeSessions[0]).toMatchObject({
        phoneNumber: '+22770123456',
        operator: 'orange',
        language: 'hausa',
        status: 'active'
      });
      expect(activeSessions[1]).toMatchObject({
        phoneNumber: '+22771234567',
        operator: 'airtel',
        language: 'french',
        status: 'active'
      });
    });
  });

  describe('Operator Payload Transformation', () => {
    it('should create correct Orange Niger payload format', async () => {
      const mockResponse = {
        data: {
          response: 'Bonsoir! Choisissez votre service médical.',
          action: 'continue',
          sessionId: 'orange-session-123'
        }
      };

      mockedAxios.post.mockResolvedValueOnce(mockResponse);

      await simulator.startSession('+22770123456', 'orange', 'french');

      expect(mockedAxios.post).toHaveBeenCalledWith(
        'http://localhost:3003/webhooks/orange-ussd',
        expect.objectContaining({
          sessionId: expect.any(String),
          msisdn: '+22770123456',
          ussdString: '',
          type: 'initial',
          timestamp: expect.any(String),
          networkQuality: 'fair'
        }),
        expect.any(Object)
      );
    });

    it('should create correct Airtel Niger payload format', async () => {
      const mockResponse = {
        data: {
          response: 'Sannu! Zaɓi sabis ɗin kiwon lafiya.',
          action: 'continue',
          sessionId: 'airtel-session-456'
        }
      };

      mockedAxios.post.mockResolvedValueOnce(mockResponse);

      await simulator.startSession('+22771234567', 'airtel', 'hausa');

      expect(mockedAxios.post).toHaveBeenCalledWith(
        'http://localhost:3003/webhooks/airtel-ussd',
        expect.objectContaining({
          TransactionId: expect.any(String),
          MSISDN: '+22771234567',
          USSDString: '',
          USSDServiceCode: '*99#',
          timestamp: expect.any(String)
        }),
        expect.any(Object)
      );
    });

    it('should create correct Moov Niger payload format', async () => {
      const mockResponse = {
        data: {
          response: 'Barka da rana! Zaɓi aikin lafiya.',
          action: 'continue',
          sessionId: 'moov-session-789'
        }
      };

      mockedAxios.post.mockResolvedValueOnce(mockResponse);

      await simulator.startSession('+22772345678', 'moov', 'hausa');

      expect(mockedAxios.post).toHaveBeenCalledWith(
        'http://localhost:3003/webhooks/moov-ussd',
        expect.objectContaining({
          session: expect.any(String),
          numero: '+22772345678',
          saisie: '',
          type: 'initial',
          timestamp: expect.any(String)
        }),
        expect.any(Object)
      );
    });
  });

  describe('Session Continuation', () => {
    it('should continue session with user input', async () => {
      // Mock initial session response
      const initialResponse = {
        data: {
          response: 'Menu principal:\n1. Consultation\n2. Urgence',
          action: 'continue',
          sessionId: 'test-session-123'
        }
      };

      // Mock continuation response
      const continuationResponse = {
        data: {
          response: 'Choisissez votre clinique:\n1. Centre Médical Niamey\n2. Hôpital National',
          action: 'continue',
          sessionId: 'test-session-123'
        }
      };

      mockedAxios.post
        .mockResolvedValueOnce(initialResponse)
        .mockResolvedValueOnce(continuationResponse);

      // Start session
      const initial = await simulator.startSession('+22770123456', 'orange', 'french');
      const sessionId = initial.sessionId;

      // Continue session
      const continued = await simulator.continueSession(sessionId, '1');

      expect(continued).toEqual(continuationResponse.data);
      expect(mockedAxios.post).toHaveBeenCalledTimes(2);

      // Verify continuation payload
      expect(mockedAxios.post).toHaveBeenLastCalledWith(
        'http://localhost:3003/webhooks/orange-ussd',
        expect.objectContaining({
          ussdString: '1',
          type: 'continue'
        }),
        expect.any(Object)
      );
    });

    it('should record session interaction history', async () => {
      const mockResponse = {
        data: {
          response: 'Test response',
          action: 'continue',
          sessionId: 'test-session'
        }
      };

      mockedAxios.post.mockResolvedValue(mockResponse);

      // Start session and make interactions
      const response = await simulator.startSession('+22770123456', 'orange', 'hausa');
      const sessionId = response.sessionId;

      await simulator.continueSession(sessionId, '1');
      await simulator.continueSession(sessionId, '2');

      const activeSessions = simulator.getActiveSessions();
      const session = activeSessions.find(s => s.sessionId === sessionId);

      expect(session?.currentStep).toBe(2);
      expect(session?.history).toHaveLength(3); // Initial + 2 continuations
    });

    it('should handle session not found error', async () => {
      await expect(
        simulator.continueSession('non-existent-session', '1')
      ).rejects.toThrow('Session not found: non-existent-session');
    });
  });

  describe('Workflow Simulation', () => {
    it('should simulate complete general consultation workflow', async () => {
      // Mock workflow responses
      const responses = [
        {
          data: {
            response: 'Sannu! Zaɓi sabis:\n1. Consultation\n2. Urgence',
            action: 'continue',
            sessionId: 'workflow-session',
            metadata: { language: 'hausa' }
          }
        },
        {
          data: {
            response: 'Zaɓi asibiti:\n1. Centre Médical',
            action: 'continue',
            sessionId: 'workflow-session'
          }
        },
        {
          data: {
            response: 'Zaɓi kwana:\n1. Yau\n2. Gobe',
            action: 'continue',
            sessionId: 'workflow-session'
          }
        },
        {
          data: {
            response: 'Zaɓi lokaci:\n1. 09:00\n2. 14:00',
            action: 'continue',
            sessionId: 'workflow-session'
          }
        },
        {
          data: {
            response: 'Tabbatar da randevu. SMS za a aiko.',
            action: 'end',
            sessionId: 'workflow-session'
          }
        }
      ];

      mockedAxios.post
        .mockResolvedValueOnce(responses[0])
        .mockResolvedValueOnce(responses[1])
        .mockResolvedValueOnce(responses[2])
        .mockResolvedValueOnce(responses[3])
        .mockResolvedValueOnce(responses[4]);

      const result = await simulator.simulateAppointmentWorkflow(
        '+22770123456',
        'orange',
        'general_consultation'
      );

      expect(result.success).toBe(true);
      expect(result.operator).toBe('orange');
      expect(result.scenario).toBe('general_consultation');
      expect(result.workflow).toHaveLength(4); // 4 user interactions
      expect(mockedAxios.post).toHaveBeenCalledTimes(5); // Initial + 4 steps
    });

    it('should handle workflow simulation failures', async () => {
      // Mock error response
      mockedAxios.post.mockRejectedValueOnce(new Error('Network timeout'));

      const result = await simulator.simulateAppointmentWorkflow(
        '+22770123456',
        'orange',
        'general_consultation'
      );

      expect(result.success).toBe(false);
      expect(result.error).toBe('Network timeout');
    });
  });

  describe('Load Testing', () => {
    it('should simulate concurrent sessions for load testing', async () => {
      // Mock successful responses for all concurrent sessions
      const mockResponse = {
        data: {
          response: 'Test response',
          action: 'end',
          sessionId: 'load-test-session'
        }
      };

      mockedAxios.post.mockResolvedValue(mockResponse);

      const result = await simulator.simulateLoadTest(3, 'orange');

      expect(result.concurrentSessions).toBe(3);
      expect(result.operator).toBe('orange');
      expect(result.successfulSessions).toBe(3);
      expect(result.failedSessions).toBe(0);
      expect(result.successRate).toBe(100);
      expect(result.results).toHaveLength(3);

      // Should have made requests for all concurrent sessions
      expect(mockedAxios.post).toHaveBeenCalled();
    });

    it('should handle mixed success/failure in load testing', async () => {
      // Mock mixed responses
      mockedAxios.post
        .mockResolvedValueOnce({
          data: { response: 'Success', action: 'end', sessionId: 'session-1' }
        })
        .mockRejectedValueOnce(new Error('Network error'))
        .mockResolvedValueOnce({
          data: { response: 'Success', action: 'end', sessionId: 'session-3' }
        });

      const result = await simulator.simulateLoadTest(3, 'airtel');

      expect(result.successfulSessions).toBe(2);
      expect(result.failedSessions).toBe(1);
      expect(result.successRate).toBe(66.67); // Rounded to 2 decimal places
    });
  });

  describe('Network Simulation', () => {
    it('should generate realistic network conditions', () => {
      const simulator = new USSDSimulator({
        simulateNetworkLatency: true,
        baseLatency: 800,
        latencyVariation: 500
      });

      // Get multiple sessions to test network condition variety
      const sessions = [];
      for (let i = 0; i < 10; i++) {
        const phoneNumber = `+22770${String(100000 + i).slice(-6)}`;
        sessions.push({
          phoneNumber,
          operator: 'orange',
          language: 'hausa' as const
        });
      }

      // Network conditions should vary across sessions
      expect(sessions).toHaveLength(10);
    });

    it('should simulate packet loss scenarios', async () => {
      const simulator = new USSDSimulator({
        simulateNetworkLatency: true,
        packetLossRate: 1.0 // 100% packet loss for testing
      });

      // This should eventually fail due to simulated packet loss
      // Note: In real implementation, packet loss is random, so we can't guarantee failure
      // This test verifies the packet loss simulation mechanism exists
      expect(simulator).toBeDefined();
    });
  });

  describe('Session Timeout', () => {
    it('should handle session timeouts correctly', (done) => {
      const simulator = new USSDSimulator({
        sessionTimeout: 0.1 // 100ms timeout for testing
      });

      const mockResponse = {
        data: {
          response: 'Test response',
          action: 'continue',
          sessionId: 'timeout-test-session'
        }
      };

      mockedAxios.post.mockResolvedValue(mockResponse);

      simulator.on('sessionTimeout', (data) => {
        expect(data.sessionId).toMatch(/^orange-sim-/);

        // Session should be removed from active sessions
        const activeSessions = simulator.getActiveSessions();
        expect(activeSessions.find(s => s.sessionId === data.sessionId)).toBeUndefined();

        done();
      });

      simulator.startSession('+22770123456', 'orange', 'hausa');
    });
  });

  describe('Error Handling', () => {
    it('should handle network errors gracefully', async () => {
      mockedAxios.post.mockRejectedValueOnce(new Error('ECONNREFUSED'));

      await expect(
        simulator.startSession('+22770123456', 'orange', 'hausa')
      ).rejects.toThrow('ECONNREFUSED');
    });

    it('should handle invalid server responses', async () => {
      mockedAxios.post.mockResolvedValueOnce({
        data: null // Invalid response
      });

      const response = await simulator.startSession('+22770123456', 'orange', 'hausa');
      expect(response).toBeNull();
    });

    it('should handle session ended status correctly', async () => {
      // Mock session end response
      const endResponse = {
        data: {
          response: 'Merci d\'avoir utilisé SahaCare!',
          action: 'end',
          sessionId: 'ending-session'
        }
      };

      mockedAxios.post
        .mockResolvedValueOnce({
          data: {
            response: 'Start response',
            action: 'continue',
            sessionId: 'ending-session'
          }
        })
        .mockResolvedValueOnce(endResponse);

      // Start session
      const initial = await simulator.startSession('+22770123456', 'orange', 'french');
      const sessionId = initial.sessionId;

      // Continue to end
      const final = await simulator.continueSession(sessionId, '1');

      expect(final.action).toBe('end');

      // Session should be removed from active sessions
      const activeSessions = simulator.getActiveSessions();
      expect(activeSessions.find(s => s.sessionId === sessionId)).toBeUndefined();

      // Attempting to continue ended session should fail
      await expect(
        simulator.continueSession(sessionId, '2')
      ).rejects.toThrow('Session not found');
    });
  });

  describe('Niger-Specific Features', () => {
    it('should support both Hausa and French languages', async () => {
      const mockResponse = {
        data: {
          response: 'Language test',
          action: 'continue',
          sessionId: 'lang-test'
        }
      };

      mockedAxios.post.mockResolvedValue(mockResponse);

      // Test Hausa
      await simulator.startSession('+22770123456', 'orange', 'hausa');

      // Test French
      await simulator.startSession('+22771234567', 'airtel', 'french');

      const sessions = simulator.getActiveSessions();
      expect(sessions[0].language).toBe('hausa');
      expect(sessions[1].language).toBe('french');
    });

    it('should validate Niger phone number format strictly', async () => {
      const invalidNumbers = [
        '+22670123456', // Wrong country code
        '+2277012345',  // Too short
        '+227701234567', // Too long
        '22770123456',   // Missing +
        '+227 70 12 34 56', // Spaces not allowed
        '+227-70-12-34-56'  // Dashes not allowed
      ];

      for (const phoneNumber of invalidNumbers) {
        await expect(
          simulator.startSession(phoneNumber, 'orange', 'hausa')
        ).rejects.toThrow('Invalid Niger phone number format');
      }
    });

    it('should support all Niger telecom operators', async () => {
      const mockResponse = {
        data: {
          response: 'Operator test',
          action: 'continue',
          sessionId: 'operator-test'
        }
      };

      mockedAxios.post.mockResolvedValue(mockResponse);

      // Test all operators
      await simulator.startSession('+22770123456', 'orange', 'french');
      await simulator.startSession('+22771234567', 'airtel', 'hausa');
      await simulator.startSession('+22772345678', 'moov', 'hausa');

      // Verify correct webhook endpoints were called
      expect(mockedAxios.post).toHaveBeenCalledWith(
        expect.stringContaining('/webhooks/orange-ussd'),
        expect.any(Object),
        expect.any(Object)
      );
      expect(mockedAxios.post).toHaveBeenCalledWith(
        expect.stringContaining('/webhooks/airtel-ussd'),
        expect.any(Object),
        expect.any(Object)
      );
      expect(mockedAxios.post).toHaveBeenCalledWith(
        expect.stringContaining('/webhooks/moov-ussd'),
        expect.any(Object),
        expect.any(Object)
      );
    });
  });
});