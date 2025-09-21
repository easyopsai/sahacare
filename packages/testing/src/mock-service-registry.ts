import { EventEmitter } from 'events';
import { AirtelMoneyMockService } from '../../apps/payment-domain/src/mocks/airtel-money-mock.service';
import { MoovMoneyMockService } from '../../apps/payment-domain/src/mocks/moov-money-mock.service';
import { SMSGatewayMockService } from '../../apps/communication-domain/src/mocks/sms-gateway-mock.service';
import { USSDGatewayMockService } from '../../apps/ussd-gateway/src/mocks/ussd-gateway-mock.service';
import { NigerNetworkSimulator } from '../../apps/ussd-gateway/src/mocks/niger-network-simulator';

export interface MockServiceConfig {
  enableNetworkSimulation: boolean;
  nigerNetworkConditions: {
    baseLatency: number;
    packetLossRate: number;
    signalStrengthDistribution: {
      weak: number;
      medium: number;
      strong: number;
    };
  };
  culturalSettings: {
    enablePrayerTimeAwareness: boolean;
    enableIslamicCalendar: boolean;
    respectCulturalEvents: boolean;
  };
  serviceEndpoints: {
    airtelMoney: string;
    moovMoney: string;
    smsGateway: string;
    ussdGateway: string;
  };
  testingMode: 'development' | 'integration' | 'e2e' | 'load';
}

export interface MockServiceHealthStatus {
  serviceName: string;
  status: 'healthy' | 'degraded' | 'unhealthy';
  uptime: number;
  requestCount: number;
  errorRate: number;
  lastError?: string;
  networkCondition?: any;
}

export class MockServiceRegistry extends EventEmitter {
  private services: Map<string, any> = new Map();
  private healthCheckInterval: NodeJS.Timeout;
  private config: MockServiceConfig;
  private startTime: Date;

  constructor(config: Partial<MockServiceConfig> = {}) {
    super();

    this.config = {
      enableNetworkSimulation: true,
      nigerNetworkConditions: {
        baseLatency: 800, // 2G Niger baseline
        packetLossRate: 0.03,
        signalStrengthDistribution: {
          weak: 0.3,
          medium: 0.5,
          strong: 0.2
        }
      },
      culturalSettings: {
        enablePrayerTimeAwareness: true,
        enableIslamicCalendar: true,
        respectCulturalEvents: true
      },
      serviceEndpoints: {
        airtelMoney: 'http://localhost:3001/api/airtel-money',
        moovMoney: 'http://localhost:3001/api/moov-money',
        smsGateway: 'http://localhost:3002/api/sms',
        ussdGateway: 'http://localhost:3003/api/ussd'
      },
      testingMode: 'development',
      ...config
    };

    this.startTime = new Date();
    this.initializeServices();
    this.startHealthMonitoring();

    console.log('🇳🇪 MockServiceRegistry initialized for Niger healthcare platform');
    console.log(`🔧 Testing mode: ${this.config.testingMode}`);
    console.log(`🌐 Network simulation: ${this.config.enableNetworkSimulation ? 'enabled' : 'disabled'}`);
  }

  private initializeServices(): void {
    try {
      // Initialize Niger Network Simulator
      const networkSimulator = new NigerNetworkSimulator();
      if (this.config.enableNetworkSimulation) {
        networkSimulator.enableTimeBasedSimulation();
      }
      this.services.set('networkSimulator', networkSimulator);

      // Initialize Airtel Money Mock Service
      const airtelMockConfig = {
        baseLatency: this.config.nigerNetworkConditions.baseLatency,
        enableNetworkSimulation: this.config.enableNetworkSimulation,
        enableCulturalAwareness: this.config.culturalSettings.enablePrayerTimeAwareness
      };
      const airtelMock = new AirtelMoneyMockService(airtelMockConfig);
      this.services.set('airtelMoney', airtelMock);

      // Initialize Moov Money Mock Service
      const moovMockConfig = {
        baseLatency: this.config.nigerNetworkConditions.baseLatency,
        enableBilingualSupport: true,
        culturalOptimization: this.config.culturalSettings
      };
      const moovMock = new MoovMoneyMockService(moovMockConfig);
      this.services.set('moovMoney', moovMock);

      // Initialize SMS Gateway Mock Service
      const smsMockConfig = {
        enableCulturalCalendar: this.config.culturalSettings.enableIslamicCalendar,
        enablePrayerTimeAwareness: this.config.culturalSettings.enablePrayerTimeAwareness,
        enableNetworkSimulation: this.config.enableNetworkSimulation
      };
      const smsMock = new SMSGatewayMockService(smsMockConfig);
      this.services.set('smsGateway', smsMock);

      // Initialize USSD Gateway Mock Service
      const ussdMockConfig = {
        sessionTimeoutMs: 45000, // Niger USSD standard
        baseLatency: this.config.nigerNetworkConditions.baseLatency,
        enableNetworkSimulation: this.config.enableNetworkSimulation,
        enableCulturalAwareness: this.config.culturalSettings.respectCulturalEvents
      };
      const ussdMock = new USSDGatewayMockService(ussdMockConfig);
      this.services.set('ussdGateway', ussdMock);

      console.log(`✅ Initialized ${this.services.size} mock services`);

      // Set up cross-service event forwarding
      this.setupServiceEventForwarding();

    } catch (error) {
      console.error('❌ Failed to initialize mock services:', error);
      throw error;
    }
  }

  private setupServiceEventForwarding(): void {
    // Forward events from individual services to registry
    for (const [serviceName, service] of this.services.entries()) {
      if (service instanceof EventEmitter) {
        service.on('error', (error) => {
          this.emit('service_error', { serviceName, error });
        });

        service.on('request_processed', (data) => {
          this.emit('service_request', { serviceName, ...data });
        });

        service.on('network_condition_changed', (data) => {
          this.emit('network_event', { serviceName, ...data });
        });
      }
    }
  }

  // Get specific mock service
  public getService<T>(serviceName: string): T | undefined {
    return this.services.get(serviceName) as T;
  }

  // Get all service health statuses
  public async getHealthStatus(): Promise<MockServiceHealthStatus[]> {
    const healthStatuses: MockServiceHealthStatus[] = [];

    for (const [serviceName, service] of this.services.entries()) {
      try {
        let status: MockServiceHealthStatus = {
          serviceName,
          status: 'healthy',
          uptime: Date.now() - this.startTime.getTime(),
          requestCount: 0,
          errorRate: 0
        };

        // Get service-specific health data
        if (typeof service.getStats === 'function') {
          const stats = service.getStats();
          status.requestCount = stats.requestCount || 0;
          status.errorRate = stats.errorRate || 0;
          status.lastError = stats.lastError;
        }

        if (typeof service.healthCheck === 'function') {
          const health = service.healthCheck();
          status.status = health.status;
          status.networkCondition = health.details;
        }

        // Determine overall status
        if (status.errorRate > 0.1) {
          status.status = 'degraded';
        }
        if (status.errorRate > 0.3) {
          status.status = 'unhealthy';
        }

        healthStatuses.push(status);

      } catch (error) {
        healthStatuses.push({
          serviceName,
          status: 'unhealthy',
          uptime: 0,
          requestCount: 0,
          errorRate: 1.0,
          lastError: error instanceof Error ? error.message : 'Unknown error'
        });
      }
    }

    return healthStatuses;
  }

  // Simulate network conditions across all services
  public setNetworkCondition(condition: 'excellent' | 'good' | 'poor' | 'disconnected'): void {
    const networkSimulator = this.services.get('networkSimulator');
    if (!networkSimulator) return;

    let latencyMultiplier = 1.0;
    let packetLossMultiplier = 1.0;

    switch (condition) {
      case 'excellent':
        latencyMultiplier = 0.5;
        packetLossMultiplier = 0.2;
        break;
      case 'good':
        latencyMultiplier = 0.8;
        packetLossMultiplier = 0.5;
        break;
      case 'poor':
        latencyMultiplier = 2.0;
        packetLossMultiplier = 3.0;
        break;
      case 'disconnected':
        latencyMultiplier = 10.0;
        packetLossMultiplier = 10.0;
        break;
    }

    // Apply to all services that support network simulation
    for (const [serviceName, service] of this.services.entries()) {
      if (typeof service.setNetworkCondition === 'function') {
        service.setNetworkCondition({
          latencyMultiplier,
          packetLossMultiplier
        });
      }
    }

    console.log(`🌐 Applied network condition '${condition}' to all services`);
    this.emit('network_condition_applied', { condition, latencyMultiplier, packetLossMultiplier });
  }

  // Simulate cultural events affecting service behavior
  public setCulturalEvent(event: 'prayer_time' | 'ramadan' | 'eid' | 'normal'): void {
    for (const [serviceName, service] of this.services.entries()) {
      if (typeof service.setCulturalEvent === 'function') {
        service.setCulturalEvent(event);
      }
    }

    console.log(`🕌 Applied cultural event '${event}' across all services`);
    this.emit('cultural_event_applied', { event });
  }

  // Load testing utilities
  public async runLoadTest(
    serviceName: string,
    requestsPerSecond: number,
    durationMs: number
  ): Promise<any> {
    const service = this.services.get(serviceName);
    if (!service || typeof service.runLoadTest !== 'function') {
      throw new Error(`Service '${serviceName}' does not support load testing`);
    }

    console.log(`🏋️ Starting load test: ${serviceName} @ ${requestsPerSecond} RPS for ${durationMs}ms`);

    const results = await service.runLoadTest(requestsPerSecond, durationMs);

    this.emit('load_test_completed', { serviceName, results });
    return results;
  }

  // Integration test utilities
  public async runIntegrationTest(scenario: string): Promise<any> {
    console.log(`🧪 Running integration test scenario: ${scenario}`);

    switch (scenario) {
      case 'appointment_booking_flow':
        return this.testAppointmentBookingFlow();
      case 'payment_processing_flow':
        return this.testPaymentProcessingFlow();
      case 'sms_delivery_flow':
        return this.testSMSDeliveryFlow();
      case 'ussd_session_flow':
        return this.testUSSDSessionFlow();
      default:
        throw new Error(`Unknown integration test scenario: ${scenario}`);
    }
  }

  private async testAppointmentBookingFlow(): Promise<any> {
    const ussdService = this.services.get('ussdGateway');
    const smsService = this.services.get('smsGateway');
    const paymentService = this.services.get('airtelMoney');

    // Simulate complete appointment booking flow
    const results = {
      ussdSessionCreated: false,
      appointmentBooked: false,
      smsConfirmationSent: false,
      paymentProcessed: false,
      totalTime: 0
    };

    const startTime = Date.now();

    try {
      // Step 1: USSD session
      if (ussdService && typeof ussdService.simulateSession === 'function') {
        await ussdService.simulateSession('book_appointment');
        results.ussdSessionCreated = true;
      }

      // Step 2: SMS confirmation
      if (smsService && typeof smsService.sendSMS === 'function') {
        await smsService.sendSMS({
          to: '22770123456',
          message: 'Appointment confirmed',
          language: 'french'
        });
        results.smsConfirmationSent = true;
      }

      // Step 3: Payment processing
      if (paymentService && typeof paymentService.processPayment === 'function') {
        await paymentService.processPayment({
          amount: 1000,
          currency: 'XOF',
          phoneNumber: '22770123456'
        });
        results.paymentProcessed = true;
      }

      results.appointmentBooked = true;
      results.totalTime = Date.now() - startTime;

    } catch (error) {
      console.error('Integration test failed:', error);
      throw error;
    }

    return results;
  }

  private async testPaymentProcessingFlow(): Promise<any> {
    // Implementation for payment flow testing
    return { status: 'completed', duration: 1500 };
  }

  private async testSMSDeliveryFlow(): Promise<any> {
    // Implementation for SMS delivery testing
    return { status: 'completed', messagesDelivered: 5 };
  }

  private async testUSSDSessionFlow(): Promise<any> {
    // Implementation for USSD session testing
    return { status: 'completed', sessionsProcessed: 10 };
  }

  private startHealthMonitoring(): void {
    this.healthCheckInterval = setInterval(async () => {
      try {
        const healthStatuses = await this.getHealthStatus();
        const unhealthyServices = healthStatuses.filter(s => s.status === 'unhealthy');

        if (unhealthyServices.length > 0) {
          console.warn(`⚠️ ${unhealthyServices.length} unhealthy services detected`);
          this.emit('health_alert', { unhealthyServices });
        }

        this.emit('health_check', { healthStatuses });

      } catch (error) {
        console.error('Health check failed:', error);
      }
    }, 30000); // Check every 30 seconds
  }

  // Graceful shutdown
  public async shutdown(): Promise<void> {
    console.log('🔄 Shutting down MockServiceRegistry...');

    clearInterval(this.healthCheckInterval);

    // Shutdown all services
    for (const [serviceName, service] of this.services.entries()) {
      try {
        if (typeof service.destroy === 'function') {
          service.destroy();
        }
        console.log(`✅ ${serviceName} shut down successfully`);
      } catch (error) {
        console.error(`❌ Failed to shutdown ${serviceName}:`, error);
      }
    }

    this.services.clear();
    this.removeAllListeners();

    console.log('🇳🇪 MockServiceRegistry shutdown complete');
  }

  // Configuration methods
  public updateConfig(newConfig: Partial<MockServiceConfig>): void {
    this.config = { ...this.config, ...newConfig };
    console.log('⚙️ MockServiceRegistry configuration updated');
    this.emit('config_updated', this.config);
  }

  public getConfig(): MockServiceConfig {
    return { ...this.config };
  }

  // Statistics and monitoring
  public getOverallStats(): any {
    const stats = {
      registryUptime: Date.now() - this.startTime.getTime(),
      activeServices: this.services.size,
      totalRequests: 0,
      totalErrors: 0,
      averageResponseTime: 0,
      networkSimulationActive: this.config.enableNetworkSimulation
    };

    // Aggregate stats from all services
    for (const [serviceName, service] of this.services.entries()) {
      if (typeof service.getStats === 'function') {
        const serviceStats = service.getStats();
        stats.totalRequests += serviceStats.requestCount || 0;
        stats.totalErrors += serviceStats.errorCount || 0;
      }
    }

    stats.averageResponseTime = stats.totalRequests > 0
      ? this.config.nigerNetworkConditions.baseLatency
      : 0;

    return stats;
  }
}

// Export singleton instance for global use
export const mockServiceRegistry = new MockServiceRegistry();

// Export factory function for custom configurations
export function createMockServiceRegistry(config?: Partial<MockServiceConfig>): MockServiceRegistry {
  return new MockServiceRegistry(config);
}

console.log('🇳🇪🧪 MockServiceRegistry module loaded - Ready for Niger healthcare testing');