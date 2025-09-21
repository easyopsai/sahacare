/**
 * USSD Simulator for SahaCare Niger Healthcare Platform Development.
 *
 * Comprehensive USSD testing utility that simulates Orange, Airtel, and Moov
 * Niger telecom operator gateways with realistic network conditions, payload
 * formats, and 2G latency simulation for thorough development testing.
 *
 * @fileoverview USSD development simulator with Niger operator emulation
 * @version 1.0.0
 * @since 2025-09-21
 * @testing Development and integration testing for USSD workflows
 * @performance 2G network condition simulation with configurable latency
 */

import axios, { AxiosResponse } from 'axios';
import { EventEmitter } from 'events';

/**
 * Simulated USSD session representing a user interaction.
 */
export interface SimulatedUSSDSession {
  /** Unique session identifier */
  sessionId: string;

  /** Simulated user phone number */
  phoneNumber: string;

  /** Telecom operator being simulated */
  operator: 'orange' | 'airtel' | 'moov';

  /** User's language preference */
  language: 'hausa' | 'french';

  /** Session start timestamp */
  startTime: Date;

  /** Current menu level/step */
  currentStep: number;

  /** Session interaction history */
  history: Array<{
    input: string;
    response: string;
    timestamp: Date;
    responseTime: number;
  }>;

  /** Session status */
  status: 'active' | 'ended' | 'timeout';

  /** Network simulation parameters */
  networkConditions: {
    latency: number;
    quality: 'good' | 'fair' | 'poor';
    packetLoss: number;
  };
}

/**
 * USSD Simulator configuration options.
 */
export interface USSDSimulatorConfig {
  /** USSD Gateway endpoint URL */
  gatewayUrl: string;

  /** Enable network latency simulation */
  simulateNetworkLatency: boolean;

  /** Base latency in milliseconds for 2G simulation */
  baseLatency: number;

  /** Maximum latency variation */
  latencyVariation: number;

  /** Simulate packet loss percentage */
  packetLossRate: number;

  /** Enable detailed logging */
  enableLogging: boolean;

  /** Session timeout in seconds */
  sessionTimeout: number;
}

/**
 * Niger Telecom Operator USSD Simulator.
 *
 * Provides comprehensive testing capabilities for USSD workflows with
 * realistic simulation of Orange, Airtel, and Moov Niger gateway behaviors,
 * network conditions, and payload formats for thorough development testing.
 */
export class USSDSimulator extends EventEmitter {
  private config: USSDSimulatorConfig;
  private activeSessions: Map<string, SimulatedUSSDSession>;
  private sessionCounter: number;

  /**
   * Creates USSD simulator instance.
   *
   * @param config - Simulator configuration options
   */
  constructor(config: Partial<USSDSimulatorConfig> = {}) {
    super();

    this.config = {
      gatewayUrl: 'http://localhost:3003',
      simulateNetworkLatency: true,
      baseLatency: 800, // 2G baseline latency in Niger
      latencyVariation: 500,
      packetLossRate: 0.02, // 2% packet loss simulation
      enableLogging: true,
      sessionTimeout: 45, // Niger USSD standard timeout
      ...config
    };

    this.activeSessions = new Map();
    this.sessionCounter = 0;
  }

  /**
   * Starts a new USSD session simulation.
   *
   * @param phoneNumber - Niger phone number (+227XXXXXXXX)
   * @param operator - Telecom operator to simulate
   * @param language - User's preferred language
   * @returns Promise resolving to initial USSD response
   *
   * @example
   * ```typescript
   * const simulator = new USSDSimulator();
   * const response = await simulator.startSession('+22770123456', 'orange', 'hausa');
   * console.log('USSD Response:', response.response);
   * ```
   */
  async startSession(
    phoneNumber: string,
    operator: 'orange' | 'airtel' | 'moov',
    language: 'hausa' | 'french' = 'hausa'
  ): Promise<any> {
    // Validate Niger phone number format
    if (!this.isValidNigerPhoneNumber(phoneNumber)) {
      throw new Error(`Invalid Niger phone number format: ${phoneNumber}. Expected +227XXXXXXXX`);
    }

    // Generate unique session ID
    const sessionId = this.generateSessionId(operator);

    // Create simulated session
    const session: SimulatedUSSDSession = {
      sessionId,
      phoneNumber,
      operator,
      language,
      startTime: new Date(),
      currentStep: 0,
      history: [],
      status: 'active',
      networkConditions: this.generateNetworkConditions()
    };

    this.activeSessions.set(sessionId, session);

    // Setup session timeout
    setTimeout(() => {
      this.timeoutSession(sessionId);
    }, this.config.sessionTimeout * 1000);

    // Send initial USSD request
    const initialPayload = this.createOperatorPayload(operator, {
      sessionId,
      phoneNumber,
      text: '',
      type: 'initial'
    });

    const response = await this.sendUSSDRequest(operator, 'initial', initialPayload);

    // Record interaction
    this.recordInteraction(sessionId, '', response.data.response, Date.now() - session.startTime.getTime());

    this.log(`Session started: ${sessionId} (${operator}) for ${phoneNumber}`);
    this.emit('sessionStarted', { sessionId, phoneNumber, operator, language });

    return response.data;
  }

  /**
   * Continues an existing USSD session with user input.
   *
   * @param sessionId - Session identifier
   * @param userInput - User's menu selection or input
   * @returns Promise resolving to USSD response
   *
   * @example
   * ```typescript
   * const response = await simulator.continueSession('orange-sim-001', '1');
   * console.log('Next Menu:', response.response);
   * ```
   */
  async continueSession(sessionId: string, userInput: string): Promise<any> {
    const session = this.activeSessions.get(sessionId);

    if (!session) {
      throw new Error(`Session not found: ${sessionId}`);
    }

    if (session.status !== 'active') {
      throw new Error(`Session is not active: ${sessionId} (status: ${session.status})`);
    }

    const startTime = Date.now();

    // Create operator-specific payload
    const payload = this.createOperatorPayload(session.operator, {
      sessionId,
      phoneNumber: session.phoneNumber,
      text: userInput,
      type: 'continue'
    });

    // Simulate network latency and conditions
    await this.simulateNetworkDelay(session.networkConditions);

    const response = await this.sendUSSDRequest(session.operator, 'continue', payload);
    const responseTime = Date.now() - startTime;

    // Record interaction
    this.recordInteraction(sessionId, userInput, response.data.response, responseTime);

    // Update session step
    session.currentStep++;

    // Check if session ended
    if (response.data.action === 'end') {
      session.status = 'ended';
      this.activeSessions.delete(sessionId);
      this.emit('sessionEnded', { sessionId, reason: 'completed' });
    }

    this.log(`Session continued: ${sessionId} - Input: "${userInput}", Response time: ${responseTime}ms`);

    return response.data;
  }

  /**
   * Ends an active USSD session.
   *
   * @param sessionId - Session identifier
   * @returns Promise resolving when session is ended
   */
  async endSession(sessionId: string): Promise<void> {
    const session = this.activeSessions.get(sessionId);

    if (!session) {
      throw new Error(`Session not found: ${sessionId}`);
    }

    // Send end request to gateway
    const payload = this.createOperatorPayload(session.operator, {
      sessionId,
      phoneNumber: session.phoneNumber,
      text: '',
      type: 'end'
    });

    await this.sendUSSDRequest(session.operator, 'end', payload);

    session.status = 'ended';
    this.activeSessions.delete(sessionId);

    this.log(`Session ended: ${sessionId}`);
    this.emit('sessionEnded', { sessionId, reason: 'user_ended' });
  }

  /**
   * Simulates complete appointment booking workflow.
   *
   * @param phoneNumber - Patient phone number
   * @param operator - Telecom operator
   * @param scenario - Predefined test scenario
   * @returns Promise resolving to complete workflow result
   *
   * @example
   * ```typescript
   * const result = await simulator.simulateAppointmentWorkflow(
   *   '+22770123456',
   *   'orange',
   *   'general_consultation'
   * );
   * ```
   */
  async simulateAppointmentWorkflow(
    phoneNumber: string,
    operator: 'orange' | 'airtel' | 'moov',
    scenario: 'general_consultation' | 'emergency' | 'pediatric' | 'cultural_conflict'
  ): Promise<any> {
    const language = operator === 'orange' ? 'french' : 'hausa'; // Realistic language distribution

    // Start session
    let response = await this.startSession(phoneNumber, operator, language);
    const sessionId = response.sessionId;
    const workflow = [];

    try {
      // Navigate through predefined scenario
      const steps = this.getScenarioSteps(scenario, language);

      for (const step of steps) {
        await new Promise(resolve => setTimeout(resolve, this.getRandomDelay(100, 300)));
        response = await this.continueSession(sessionId, step.input);

        workflow.push({
          input: step.input,
          response: response.response,
          expected: step.expected,
          timestamp: new Date(),
          success: response.response.includes(step.expected)
        });

        // Break if session ended
        if (response.action === 'end') {
          break;
        }
      }

      return {
        sessionId,
        operator,
        scenario,
        language,
        success: workflow.every(step => step.success),
        workflow,
        totalSteps: workflow.length,
        duration: Date.now() - this.activeSessions.get(sessionId)?.startTime.getTime() || 0
      };

    } catch (error) {
      this.log(`Workflow simulation failed: ${sessionId} - ${error}`);
      return {
        sessionId,
        operator,
        scenario,
        success: false,
        error: (error as Error).message,
        workflow
      };
    }
  }

  /**
   * Simulates high-load concurrent sessions.
   *
   * @param concurrentSessions - Number of simultaneous sessions
   * @param operator - Telecom operator to test
   * @returns Promise resolving to load test results
   */
  async simulateLoadTest(
    concurrentSessions: number,
    operator: 'orange' | 'airtel' | 'moov'
  ): Promise<any> {
    const startTime = Date.now();
    const results = [];

    this.log(`Starting load test: ${concurrentSessions} concurrent sessions on ${operator}`);

    // Create concurrent session promises
    const sessionPromises = Array.from({ length: concurrentSessions }, (_, index) => {
      const phoneNumber = `+22770${String(100000 + index).slice(-6)}`;
      return this.simulateAppointmentWorkflow(phoneNumber, operator, 'general_consultation')
        .catch(error => ({ error: error.message, phoneNumber }));
    });

    // Execute all sessions concurrently
    const sessionResults = await Promise.all(sessionPromises);

    const totalDuration = Date.now() - startTime;
    const successfulSessions = sessionResults.filter(result => result.success).length;
    const failedSessions = sessionResults.filter(result => result.error).length;

    return {
      concurrentSessions,
      operator,
      totalDuration,
      successfulSessions,
      failedSessions,
      successRate: (successfulSessions / concurrentSessions) * 100,
      averageResponseTime: sessionResults.reduce((sum, result) => sum + (result.duration || 0), 0) / concurrentSessions,
      results: sessionResults
    };
  }

  /**
   * Gets current active sessions information.
   *
   * @returns Array of active session summaries
   */
  getActiveSessions(): Array<any> {
    return Array.from(this.activeSessions.values()).map(session => ({
      sessionId: session.sessionId,
      phoneNumber: session.phoneNumber,
      operator: session.operator,
      language: session.language,
      currentStep: session.currentStep,
      duration: Date.now() - session.startTime.getTime(),
      status: session.status,
      networkQuality: session.networkConditions.quality
    }));
  }

  /**
   * Generates realistic network conditions for 2G simulation.
   *
   * @private
   */
  private generateNetworkConditions() {
    const conditions = ['good', 'fair', 'poor'];
    const quality = conditions[Math.floor(Math.random() * conditions.length)] as 'good' | 'fair' | 'poor';

    let latency, packetLoss;

    switch (quality) {
      case 'good':
        latency = this.config.baseLatency + Math.random() * 200;
        packetLoss = 0.01;
        break;
      case 'fair':
        latency = this.config.baseLatency + Math.random() * this.config.latencyVariation;
        packetLoss = this.config.packetLossRate;
        break;
      case 'poor':
        latency = this.config.baseLatency + this.config.latencyVariation + Math.random() * 1000;
        packetLoss = 0.05;
        break;
    }

    return { latency, quality, packetLoss };
  }

  /**
   * Simulates network delay based on session conditions.
   *
   * @private
   */
  private async simulateNetworkDelay(conditions: any): Promise<void> {
    if (!this.config.simulateNetworkLatency) return;

    // Simulate packet loss
    if (Math.random() < conditions.packetLoss) {
      throw new Error('Simulated packet loss - request failed');
    }

    // Add realistic latency
    const delay = conditions.latency + (Math.random() - 0.5) * 200;
    await new Promise(resolve => setTimeout(resolve, Math.max(50, delay)));
  }

  /**
   * Creates operator-specific payload format.
   *
   * @private
   */
  private createOperatorPayload(operator: string, baseData: any): any {
    switch (operator) {
      case 'orange':
        return {
          sessionId: baseData.sessionId,
          msisdn: baseData.phoneNumber,
          ussdString: baseData.text,
          type: baseData.type,
          timestamp: new Date().toISOString(),
          networkQuality: 'fair'
        };

      case 'airtel':
        return {
          TransactionId: baseData.sessionId,
          MSISDN: baseData.phoneNumber,
          USSDString: baseData.text,
          USSDServiceCode: baseData.type === 'initial' ? '*99#' : undefined,
          timestamp: new Date().toISOString()
        };

      case 'moov':
        return {
          session: baseData.sessionId,
          numero: baseData.phoneNumber,
          saisie: baseData.text,
          type: baseData.type,
          timestamp: new Date().toISOString()
        };

      default:
        throw new Error(`Unsupported operator: ${operator}`);
    }
  }

  /**
   * Sends USSD request to appropriate webhook endpoint.
   *
   * @private
   */
  private async sendUSSDRequest(operator: string, type: string, payload: any): Promise<AxiosResponse> {
    const endpoint = `${this.config.gatewayUrl}/webhooks/${operator}-ussd`;

    return axios.post(endpoint, payload, {
      headers: {
        'Content-Type': 'application/json',
        'X-Simulator-Request': 'true'
      },
      timeout: 5000
    });
  }

  /**
   * Generates unique session ID for operator.
   *
   * @private
   */
  private generateSessionId(operator: string): string {
    const timestamp = Date.now();
    const counter = String(++this.sessionCounter).padStart(3, '0');
    return `${operator}-sim-${timestamp}-${counter}`;
  }

  /**
   * Validates Niger phone number format.
   *
   * @private
   */
  private isValidNigerPhoneNumber(phoneNumber: string): boolean {
    const nigerPhoneRegex = /^\+227[0-9]{8}$/;
    return nigerPhoneRegex.test(phoneNumber);
  }

  /**
   * Records session interaction.
   *
   * @private
   */
  private recordInteraction(sessionId: string, input: string, response: string, responseTime: number): void {
    const session = this.activeSessions.get(sessionId);
    if (session) {
      session.history.push({
        input,
        response,
        timestamp: new Date(),
        responseTime
      });
    }
  }

  /**
   * Handles session timeout.
   *
   * @private
   */
  private timeoutSession(sessionId: string): void {
    const session = this.activeSessions.get(sessionId);
    if (session && session.status === 'active') {
      session.status = 'timeout';
      this.activeSessions.delete(sessionId);
      this.log(`Session timeout: ${sessionId}`);
      this.emit('sessionTimeout', { sessionId });
    }
  }

  /**
   * Gets predefined scenario steps.
   *
   * @private
   */
  private getScenarioSteps(scenario: string, language: 'hausa' | 'french'): Array<any> {
    const scenarios = {
      general_consultation: {
        hausa: [
          { input: '1', expected: 'Asibiti' }, // Select clinic
          { input: '1', expected: 'Kwanan' }, // Select date
          { input: '2', expected: 'Lokaci' }, // Select time
          { input: '1', expected: 'Tabbatar' } // Confirm
        ],
        french: [
          { input: '1', expected: 'Clinique' }, // Select clinic
          { input: '1', expected: 'Date' }, // Select date
          { input: '2', expected: 'Heure' }, // Select time
          { input: '1', expected: 'Confirmer' } // Confirm
        ]
      },
      emergency: {
        hausa: [
          { input: '3', expected: 'Gaggawa' }, // Emergency
          { input: '1', expected: 'Asibiti' } // Nearest clinic
        ],
        french: [
          { input: '3', expected: 'Urgence' }, // Emergency
          { input: '1', expected: 'Clinique' } // Nearest clinic
        ]
      }
    };

    return scenarios[scenario]?.[language] || [];
  }

  /**
   * Gets random delay for realistic interaction timing.
   *
   * @private
   */
  private getRandomDelay(min: number, max: number): number {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }

  /**
   * Logs simulator activity.
   *
   * @private
   */
  private log(message: string): void {
    if (this.config.enableLogging) {
      console.log(`[USSD_SIMULATOR] ${new Date().toISOString()}: ${message}`);
    }
  }
}

export default USSDSimulator;