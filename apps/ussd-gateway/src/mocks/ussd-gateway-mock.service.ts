import { Request, Response, NextFunction } from 'express';
import { EventEmitter } from 'events';
import { USSDRequest, USSDResponse, USSDSessionState } from '@sahacare/shared-types';

export interface USSDSessionData {
  sessionId: string;
  phoneNumber: string;
  currentMenu: string;
  menuStack: string[];
  userData: Record<string, any>;
  startTime: Date;
  lastActivity: Date;
  operator: 'orange' | 'airtel' | 'moov';
  language: 'french' | 'hausa';
  networkType: '2G' | '3G' | '4G';
  signalStrength: 'weak' | 'medium' | 'strong';
}

export interface USSDGatewayMockConfig {
  sessionTimeoutMs: number;
  baseLatency: number;
  latencyVariation: number;
  packetLossRate: number;
  enableSessionTracking: boolean;
  enableNetworkSimulation: boolean;
  enableCulturalAwareness: boolean;
  maxConcurrentSessions: number;
  operatorDistribution: {
    orange: number;
    airtel: number;
    moov: number;
  };
}

export class USSDGatewayMockService extends EventEmitter {
  private sessions: Map<string, USSDSessionData> = new Map();
  private config: USSDGatewayMockConfig;
  private sessionCleanupInterval: NodeJS.Timeout;
  private networkSimulationActive: boolean = true;

  constructor(config: Partial<USSDGatewayMockConfig> = {}) {
    super();

    this.config = {
      sessionTimeoutMs: 45000, // 45 seconds Niger USSD standard
      baseLatency: 800, // 800ms base latency for Niger 2G
      latencyVariation: 1200, // Up to 2s total response time
      packetLossRate: 0.03, // 3% packet loss rate
      enableSessionTracking: true,
      enableNetworkSimulation: true,
      enableCulturalAwareness: true,
      maxConcurrentSessions: 1000,
      operatorDistribution: {
        orange: 0.45, // Orange Niger dominance
        airtel: 0.35, // Airtel strong presence
        moov: 0.20   // Moov growing presence
      },
      ...config
    };

    // Start session cleanup
    this.sessionCleanupInterval = setInterval(() => {
      this.cleanupExpiredSessions();
    }, 10000); // Check every 10 seconds

    console.log('🇳🇪 USSD Gateway Mock Service initialized for Niger');
    console.log(`📱 Session timeout: ${this.config.sessionTimeoutMs}ms`);
    console.log(`🌐 Network simulation: ${this.config.enableNetworkSimulation ? 'enabled' : 'disabled'}`);
  }

  // Middleware for USSD request simulation
  public simulateUSSDGateway = async (req: Request, res: Response, next: NextFunction) => {
    try {
      // Simulate network conditions
      if (this.config.enableNetworkSimulation) {
        await this.simulateNigerNetworkConditions();
      }

      // Check for packet loss
      if (Math.random() < this.config.packetLossRate) {
        console.log('📦 Simulating packet loss - request dropped');
        return res.status(408).json({
          error: 'REQUEST_TIMEOUT',
          message: 'Network timeout - typical Niger 2G condition',
          retryAfter: 2000
        });
      }

      // Extract USSD request data
      const ussdRequest = this.parseUSSDRequest(req);

      // Validate session limits
      if (this.sessions.size >= this.config.maxConcurrentSessions) {
        return res.status(503).json({
          error: 'SERVICE_UNAVAILABLE',
          message: 'Maximum concurrent sessions reached',
          currentSessions: this.sessions.size
        });
      }

      // Process USSD session
      const ussdResponse = await this.processUSSDSession(ussdRequest);

      // Add Niger-specific headers
      res.set({
        'X-USSD-Provider': 'Niger-Gateway-Mock',
        'X-Network-Operator': ussdRequest.operator,
        'X-Session-Timeout': this.config.sessionTimeoutMs.toString(),
        'X-Response-Time': Date.now().toString()
      });

      res.json(ussdResponse);

    } catch (error) {
      console.error('❌ USSD Gateway error:', error);
      res.status(500).json({
        error: 'GATEWAY_ERROR',
        message: 'Internal USSD gateway error',
        details: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  };

  private async simulateNigerNetworkConditions(): Promise<void> {
    // Simulate 2G network latency in Niger
    const baseLatency = this.config.baseLatency;
    const variation = Math.random() * this.config.latencyVariation;
    const networkLatency = Math.floor(baseLatency + variation);

    // Additional latency during peak hours (7-9 AM, 12-2 PM, 6-8 PM)
    const hour = new Date().getHours();
    const isPeakHour = (hour >= 7 && hour <= 9) ||
                      (hour >= 12 && hour <= 14) ||
                      (hour >= 18 && hour <= 20);

    const peakLatencyMultiplier = isPeakHour ? 1.5 : 1.0;
    const finalLatency = Math.floor(networkLatency * peakLatencyMultiplier);

    console.log(`🌐 Simulating Niger network latency: ${finalLatency}ms ${isPeakHour ? '(peak hour)' : ''}`);

    return new Promise(resolve => {
      setTimeout(resolve, Math.min(finalLatency, 2000)); // Cap at 2s
    });
  }

  private parseUSSDRequest(req: Request): USSDRequest {
    // Simulate different operator request formats
    const operator = this.selectRandomOperator();
    const phoneNumber = req.body.msisdn || req.body.phoneNumber || '22770123456';
    const sessionId = req.body.sessionId || `${operator}_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    const input = req.body.input || req.body.text || '';

    // Determine network type based on operator and time
    const networkType = this.determineNetworkType(operator);
    const signalStrength = this.determineSignalStrength();

    return {
      sessionId,
      phoneNumber,
      input,
      operator,
      networkType,
      signalStrength,
      timestamp: new Date(),
      requestType: input ? 'CONTINUE' : 'INITIAL'
    };
  }

  private selectRandomOperator(): 'orange' | 'airtel' | 'moov' {
    const random = Math.random();
    const dist = this.config.operatorDistribution;

    if (random < dist.orange) return 'orange';
    if (random < dist.orange + dist.airtel) return 'airtel';
    return 'moov';
  }

  private determineNetworkType(operator: string): '2G' | '3G' | '4G' {
    // Niger network distribution - mostly 2G with some 3G in cities
    const random = Math.random();

    switch (operator) {
      case 'orange':
        return random < 0.7 ? '2G' : random < 0.95 ? '3G' : '4G';
      case 'airtel':
        return random < 0.75 ? '2G' : random < 0.90 ? '3G' : '4G';
      case 'moov':
        return random < 0.85 ? '2G' : random < 0.97 ? '3G' : '4G';
      default:
        return '2G';
    }
  }

  private determineSignalStrength(): 'weak' | 'medium' | 'strong' {
    const random = Math.random();
    return random < 0.3 ? 'weak' : random < 0.7 ? 'medium' : 'strong';
  }

  private async processUSSDSession(request: USSDRequest): Promise<USSDResponse> {
    // Get or create session
    let session = this.sessions.get(request.sessionId);

    if (!session) {
      session = this.createNewSession(request);
      this.sessions.set(request.sessionId, session);
      console.log(`📱 New USSD session created: ${request.sessionId} (${request.operator})`);
    } else {
      // Update session activity
      session.lastActivity = new Date();
      if (request.input) {
        session.menuStack.push(session.currentMenu);
      }
    }

    // Simulate USSD menu navigation
    const response = await this.generateUSSDResponse(session, request);

    // Update session state
    if (response.action === 'END') {
      this.sessions.delete(request.sessionId);
      console.log(`📱 USSD session ended: ${request.sessionId}`);
    }

    this.emit('ussd_request', { session, request, response });

    return response;
  }

  private createNewSession(request: USSDRequest): USSDSessionData {
    return {
      sessionId: request.sessionId,
      phoneNumber: request.phoneNumber,
      currentMenu: 'main',
      menuStack: [],
      userData: {},
      startTime: new Date(),
      lastActivity: new Date(),
      operator: request.operator,
      language: this.determineLanguage(request.phoneNumber),
      networkType: request.networkType,
      signalStrength: request.signalStrength
    };
  }

  private determineLanguage(phoneNumber: string): 'french' | 'hausa' {
    // Simulate language preference based on region codes
    // Niger mobile prefixes: 227 70/80/90/91/92/93/94/95/96/97/98/99
    const prefix = phoneNumber.substr(-8, 2);

    // Hausa regions (northern Niger): 90, 91, 97, 98
    const hausaRegions = ['90', '91', '97', '98'];
    return hausaRegions.includes(prefix) ? 'hausa' : 'french';
  }

  private async generateUSSDResponse(session: USSDSessionData, request: USSDRequest): Promise<USSDResponse> {
    const { currentMenu, language } = session;

    // Simulate SahaCare USSD menu structure
    let message: string;
    let action: 'CONTINUE' | 'END' = 'CONTINUE';

    switch (currentMenu) {
      case 'main':
        message = this.getMainMenuMessage(language);
        session.currentMenu = 'main_selected';
        break;

      case 'main_selected':
        const choice = parseInt(request.input);
        switch (choice) {
          case 1:
            session.currentMenu = 'book_appointment';
            message = this.getBookAppointmentMessage(language);
            break;
          case 2:
            session.currentMenu = 'check_appointment';
            message = this.getCheckAppointmentMessage(language);
            break;
          case 3:
            session.currentMenu = 'clinic_info';
            message = this.getClinicInfoMessage(language);
            break;
          case 0:
            action = 'END';
            message = this.getGoodbyeMessage(language);
            break;
          default:
            message = this.getInvalidChoiceMessage(language);
            break;
        }
        break;

      case 'book_appointment':
        // Simulate appointment booking flow
        if (!session.userData.patientPhone) {
          session.userData.patientPhone = request.input;
          session.currentMenu = 'select_clinic';
          message = this.getSelectClinicMessage(language);
        } else if (!session.userData.selectedClinic) {
          session.userData.selectedClinic = request.input;
          session.currentMenu = 'select_date';
          message = this.getSelectDateMessage(language);
        } else {
          // Complete booking
          action = 'END';
          message = this.getBookingConfirmationMessage(language, session.userData);
        }
        break;

      default:
        action = 'END';
        message = this.getErrorMessage(language);
        break;
    }

    // Add operator-specific formatting
    return {
      sessionId: request.sessionId,
      message: this.formatMessageForOperator(message, session.operator),
      action,
      operator: session.operator,
      timestamp: new Date(),
      networkLatency: this.calculateNetworkLatency(session),
      sessionDuration: Date.now() - session.startTime.getTime()
    };
  }

  private getMainMenuMessage(language: 'french' | 'hausa'): string {
    if (language === 'hausa') {
      return 'Maraba zuwa SahaCare 🏥\n1. Shirya alwala\n2. Duba alwala\n3. Bayanan asibitoci\n0. Fita';
    }
    return 'Bienvenue chez SahaCare 🏥\n1. Prendre rendez-vous\n2. Vérifier rendez-vous\n3. Info cliniques\n0. Quitter';
  }

  private getBookAppointmentMessage(language: 'french' | 'hausa'): string {
    if (language === 'hausa') {
      return 'Shiryar alwala 📅\nSa lambar wayar majiyyaci:';
    }
    return 'Prise de rendez-vous 📅\nEntrez le numéro du patient:';
  }

  private getCheckAppointmentMessage(language: 'french' | 'hausa'): string {
    if (language === 'hausa') {
      return 'Duba alwala 📋\nSa lambar wayar majiyyaci:';
    }
    return 'Vérification rendez-vous 📋\nEntrez le numéro du patient:';
  }

  private getClinicInfoMessage(language: 'french' | 'hausa'): string {
    if (language === 'hausa') {
      return 'Bayanan Asibitoci 🏥\n1. CSI Niamey\n2. CHR Maradi\n3. CSI Zinder\n0. Komawa';
    }
    return 'Informations Cliniques 🏥\n1. CSI Niamey\n2. CHR Maradi\n3. CSI Zinder\n0. Retour';
  }

  private getSelectClinicMessage(language: 'french' | 'hausa'): string {
    if (language === 'hausa') {
      return 'Zaɓi asibitocin da kuke so 🏥\n1. CSI Niamey\n2. CHR Maradi\n3. CSI Zinder';
    }
    return 'Choisissez votre clinique 🏥\n1. CSI Niamey\n2. CHR Maradi\n3. CSI Zinder';
  }

  private getSelectDateMessage(language: 'french' | 'hausa'): string {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    const dayAfter = new Date();
    dayAfter.setDate(dayAfter.getDate() + 2);

    if (language === 'hausa') {
      return `Zaɓi kwanakin alwala 📅\n1. Gobe\n2. ${dayAfter.toLocaleDateString('ha-NG')}\n3. Wani lokaci`;
    }
    return `Choisissez votre date 📅\n1. Demain\n2. ${dayAfter.toLocaleDateString('fr-FR')}\n3. Autre date`;
  }

  private getBookingConfirmationMessage(language: 'french' | 'hausa', userData: any): string {
    const confirmationCode = Math.random().toString(36).substr(2, 8).toUpperCase();

    if (language === 'hausa') {
      return `Alwala ta yi nasara! ✅\nLambar tabbatarwa: ${confirmationCode}\nSMS za a aika.`;
    }
    return `Rendez-vous confirmé! ✅\nCode confirmation: ${confirmationCode}\nSMS sera envoyé.`;
  }

  private getInvalidChoiceMessage(language: 'french' | 'hausa'): string {
    if (language === 'hausa') {
      return 'Zaɓin da ba daidai ba. Sake gwadawa.';
    }
    return 'Choix invalide. Veuillez réessayer.';
  }

  private getGoodbyeMessage(language: 'french' | 'hausa'): string {
    if (language === 'hausa') {
      return 'Na gode da amfani da SahaCare! 🙏';
    }
    return 'Merci d\'utiliser SahaCare! 🙏';
  }

  private getErrorMessage(language: 'french' | 'hausa'): string {
    if (language === 'hausa') {
      return 'Matsala ta faru. Sake gwadawa.';
    }
    return 'Une erreur s\'est produite. Veuillez réessayer.';
  }

  private formatMessageForOperator(message: string, operator: 'orange' | 'airtel' | 'moov'): string {
    // Add operator-specific prefixes/suffixes
    switch (operator) {
      case 'orange':
        return `[Orange] ${message}`;
      case 'airtel':
        return `{Airtel} ${message}`;
      case 'moov':
        return `<Moov> ${message}`;
      default:
        return message;
    }
  }

  private calculateNetworkLatency(session: USSDSessionData): number {
    let baseLatency = this.config.baseLatency;

    // Adjust for network type
    switch (session.networkType) {
      case '2G':
        baseLatency *= 1.0;
        break;
      case '3G':
        baseLatency *= 0.6;
        break;
      case '4G':
        baseLatency *= 0.3;
        break;
    }

    // Adjust for signal strength
    switch (session.signalStrength) {
      case 'weak':
        baseLatency *= 1.5;
        break;
      case 'medium':
        baseLatency *= 1.0;
        break;
      case 'strong':
        baseLatency *= 0.8;
        break;
    }

    return Math.floor(baseLatency + (Math.random() * this.config.latencyVariation));
  }

  private cleanupExpiredSessions(): void {
    const now = Date.now();
    let cleanedCount = 0;

    for (const [sessionId, session] of this.sessions.entries()) {
      const sessionAge = now - session.lastActivity.getTime();

      if (sessionAge > this.config.sessionTimeoutMs) {
        this.sessions.delete(sessionId);
        cleanedCount++;
        this.emit('session_expired', { sessionId, sessionAge });
      }
    }

    if (cleanedCount > 0) {
      console.log(`🧹 Cleaned up ${cleanedCount} expired USSD sessions`);
    }
  }

  // Administrative methods
  public getActiveSessionsCount(): number {
    return this.sessions.size;
  }

  public getSessionsByOperator(): Record<string, number> {
    const counts = { orange: 0, airtel: 0, moov: 0 };

    for (const session of this.sessions.values()) {
      counts[session.operator]++;
    }

    return counts;
  }

  public forceEndSession(sessionId: string): boolean {
    const deleted = this.sessions.delete(sessionId);
    if (deleted) {
      console.log(`🔚 Force ended USSD session: ${sessionId}`);
      this.emit('session_force_ended', { sessionId });
    }
    return deleted;
  }

  public getNetworkStats(): any {
    const sessions = Array.from(this.sessions.values());

    return {
      totalSessions: sessions.length,
      networkTypes: {
        '2G': sessions.filter(s => s.networkType === '2G').length,
        '3G': sessions.filter(s => s.networkType === '3G').length,
        '4G': sessions.filter(s => s.networkType === '4G').length
      },
      signalStrength: {
        weak: sessions.filter(s => s.signalStrength === 'weak').length,
        medium: sessions.filter(s => s.signalStrength === 'medium').length,
        strong: sessions.filter(s => s.signalStrength === 'strong').length
      },
      languages: {
        french: sessions.filter(s => s.language === 'french').length,
        hausa: sessions.filter(s => s.language === 'hausa').length
      },
      operators: this.getSessionsByOperator(),
      averageSessionDuration: sessions.length > 0
        ? sessions.reduce((sum, s) => sum + (Date.now() - s.startTime.getTime()), 0) / sessions.length
        : 0
    };
  }

  public destroy(): void {
    clearInterval(this.sessionCleanupInterval);
    this.sessions.clear();
    this.removeAllListeners();
    console.log('🇳🇪 USSD Gateway Mock Service destroyed');
  }
}

// Export singleton instance
export const ussdGatewayMock = new USSDGatewayMockService();

// Express.js integration
export function createUSSDGatewayMockMiddleware(config?: Partial<USSDGatewayMockConfig>) {
  const mockService = new USSDGatewayMockService(config);
  return mockService.simulateUSSDGateway;
}

// Test utilities
export function createTestUSSDSession(overrides: Partial<USSDSessionData> = {}): USSDSessionData {
  return {
    sessionId: `test_${Date.now()}`,
    phoneNumber: '22770123456',
    currentMenu: 'main',
    menuStack: [],
    userData: {},
    startTime: new Date(),
    lastActivity: new Date(),
    operator: 'orange',
    language: 'french',
    networkType: '2G',
    signalStrength: 'medium',
    ...overrides
  };
}

console.log('🇳🇪📱 USSD Gateway Mock Service module loaded - Ready for Niger USSD simulation');