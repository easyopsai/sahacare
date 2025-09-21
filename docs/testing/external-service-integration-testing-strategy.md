# Niger Healthcare Platform - External Service Integration Testing Strategy

## Document Information

| Field | Value |
|-------|--------|
| **Document Type** | Testing Strategy |
| **Version** | 1.0 |
| **Last Updated** | 2025-08-23 |
| **Owner** | SahaCare QA Team |
| **Classification** | Internal - Technical |

## Table of Contents

1. [Overview](#overview)
2. [Testing Approach by Service](#testing-approach-by-service)
3. [Test Scenarios and Cases](#test-scenarios-and-cases)
4. [Failure Testing Strategy](#failure-testing-strategy)
5. [Performance Testing](#performance-testing)
6. [Niger Compliance Testing](#niger-compliance-testing)
7. [Automation Framework](#automation-framework)
8. [Monitoring and Alerting](#monitoring-and-alerting)

## Overview

This document outlines the comprehensive testing strategy for external service integrations in the SahaCare Niger healthcare platform. Our approach ensures reliable integration with Niger's telecom and financial service providers while maintaining healthcare compliance and optimal performance under 2G network conditions.

### Testing Objectives

- **Reliability**: Ensure 99.9% uptime for critical healthcare appointment booking
- **Performance**: Validate <2s USSD response times on Niger 2G networks
- **Compliance**: Verify Niger healthcare and financial regulations adherence
- **Resilience**: Test failure scenarios and recovery mechanisms
- **Cultural Awareness**: Validate prayer time and cultural calendar integration

### External Services Under Test

1. **Airtel Money Niger** - Mobile money payment processing
2. **Moov Money Niger** - Alternative mobile money provider
3. **Orange Niger SMS Gateway** - Bilingual SMS delivery
4. **Niger USSD Gateway** - *99# shortcode integration
5. **AWS Services** - Cloud infrastructure and compliance

## Testing Approach by Service

### Airtel Money Niger Integration Testing

#### Test Categories

**1. Authentication and Authorization Testing**
```typescript
describe('Airtel Money Authentication', () => {
  test('should authenticate with valid Niger credentials', async () => {
    const authResponse = await airtelMoneyClient.authenticate({
      clientId: process.env.AIRTEL_MONEY_CLIENT_ID,
      clientSecret: process.env.AIRTEL_MONEY_CLIENT_SECRET,
      countryCode: 'NE'
    });

    expect(authResponse.status).toBe('SUCCESS');
    expect(authResponse.accessToken).toBeDefined();
    expect(authResponse.expiresIn).toBeGreaterThan(0);
  });

  test('should handle invalid credentials gracefully', async () => {
    const authResponse = await airtelMoneyClient.authenticate({
      clientId: 'invalid_client',
      clientSecret: 'invalid_secret',
      countryCode: 'NE'
    });

    expect(authResponse.status).toBe('FAILED');
    expect(authResponse.errorCode).toBe('INVALID_CREDENTIALS');
  });
});
```

**2. Payment Processing Testing**
```typescript
describe('Airtel Money Payment Processing', () => {
  test('should process consultation payment in XOF', async () => {
    const paymentRequest = {
      amount: 1000, // 1000 XOF
      currency: 'XOF',
      phoneNumber: '+22770123456',
      reference: 'CONSULTATION_001',
      description: 'Healthcare consultation payment',
      countryCode: 'NE'
    };

    const result = await airtelMoneyClient.processPayment(paymentRequest);

    expect(result.status).toBe('SUCCESS');
    expect(result.transactionId).toBeDefined();
    expect(result.amount).toBe(1000);
    expect(result.currency).toBe('XOF');
  });

  test('should handle insufficient funds scenario', async () => {
    const paymentRequest = {
      amount: 1000000, // Very high amount
      currency: 'XOF',
      phoneNumber: '+22770000001', // Test number for insufficient funds
      reference: 'TEST_INSUFFICIENT_FUNDS'
    };

    const result = await airtelMoneyClient.processPayment(paymentRequest);

    expect(result.status).toBe('FAILED');
    expect(result.errorCode).toBe('INSUFFICIENT_FUNDS');
  });
});
```

**3. Niger Network Condition Testing**
```typescript
describe('Airtel Money Niger Network Resilience', () => {
  test('should handle 2G network latency', async () => {
    // Simulate Niger 2G conditions (800ms+ latency)
    await nigerNetworkSimulator.setCondition('2G_Niger_Peak');

    const startTime = Date.now();
    const result = await airtelMoneyClient.processPayment(standardPaymentRequest);
    const duration = Date.now() - startTime;

    expect(result.status).toBe('SUCCESS');
    expect(duration).toBeGreaterThan(1000); // Should reflect network conditions
    expect(duration).toBeLessThan(10000); // But still complete within timeout
  });

  test('should retry on network timeouts', async () => {
    await nigerNetworkSimulator.setCondition('intermittent_outage');

    const result = await airtelMoneyClient.processPayment(standardPaymentRequest);

    expect(result.status).toBe('SUCCESS');
    expect(result.retryCount).toBeGreaterThan(0);
  });
});
```

### Moov Money Niger Integration Testing

#### Bilingual Support Testing
```typescript
describe('Moov Money Bilingual Integration', () => {
  test('should process payment with French language support', async () => {
    const paymentRequest = {
      amount: 2000,
      currency: 'XOF',
      phoneNumber: '+22770123456',
      language: 'french',
      description: 'Paiement consultation médicale'
    };

    const result = await moovMoneyClient.processPayment(paymentRequest);

    expect(result.status).toBe('SUCCESS');
    expect(result.confirmationMessage).toMatch(/paiement.*réussi/i);
  });

  test('should process payment with Hausa language support', async () => {
    const paymentRequest = {
      amount: 2000,
      currency: 'XOF',
      phoneNumber: '+22790123456', // Northern Niger prefix
      language: 'hausa',
      description: 'Biyan kuɗin shawarwarin lafiya'
    };

    const result = await moovMoneyClient.processPayment(paymentRequest);

    expect(result.status).toBe('SUCCESS');
    expect(result.confirmationMessage).toMatch(/biyan.*nasara/i);
  });
});
```

### Orange Niger SMS Gateway Testing

#### Cultural Awareness Testing
```typescript
describe('SMS Gateway Cultural Integration', () => {
  test('should delay SMS during prayer times', async () => {
    // Set current time to Maghrib prayer (18:30 Niamey time)
    jest.useFakeTimers();
    jest.setSystemTime(new Date('2023-08-23T18:30:00+01:00'));

    const smsRequest = {
      to: '+22770123456',
      message: 'Your appointment is confirmed for tomorrow',
      language: 'french'
    };

    const result = await smsGateway.sendSMS(smsRequest);

    expect(result.status).toBe('SCHEDULED');
    expect(result.scheduledFor).toBeDefined();
    expect(new Date(result.scheduledFor)).toBeAfter(new Date());

    jest.useRealTimers();
  });

  test('should respect Ramadan scheduling', async () => {
    await culturalCalendar.setEvent('ramadan');

    const smsRequest = {
      to: '+22790123456',
      message: 'Appointment reminder',
      language: 'hausa'
    };

    const result = await smsGateway.sendSMS(smsRequest);

    expect(result.status).toBe('SCHEDULED');
    expect(result.culturalContext).toBe('ramadan');
  });

  test('should send emergency SMS immediately regardless of prayer times', async () => {
    const emergencySMS = {
      to: '+22770123456',
      message: 'URGENT: Emergency appointment confirmation',
      priority: 'emergency',
      language: 'french'
    };

    const result = await smsGateway.sendSMS(emergencySMS);

    expect(result.status).toBe('SENT');
    expect(result.deliveredAt).toBeDefined();
  });
});
```

### Niger USSD Gateway Testing

#### Session Management Testing
```typescript
describe('USSD Gateway Session Management', () => {
  test('should handle 45-second session timeout', async () => {
    const sessionId = await ussdGateway.initiateSession('+22770123456', '*99#');

    // Wait for 46 seconds
    await new Promise(resolve => setTimeout(resolve, 46000));

    const sessionStatus = await ussdGateway.getSessionStatus(sessionId);
    expect(sessionStatus.status).toBe('EXPIRED');
  });

  test('should support concurrent sessions from different operators', async () => {
    const sessions = await Promise.all([
      ussdGateway.initiateSession('+22770123456', '*99#', 'orange'),
      ussdGateway.initiateSession('+22780123456', '*99#', 'airtel'),
      ussdGateway.initiateSession('+22790123456', '*99#', 'moov')
    ]);

    sessions.forEach(session => {
      expect(session.status).toBe('ACTIVE');
      expect(session.sessionId).toBeDefined();
    });
  });

  test('should handle network operator switching', async () => {
    const sessionId = await ussdGateway.initiateSession('+22770123456', '*99#', 'orange');

    // Simulate user switching to Airtel network
    const switchResult = await ussdGateway.handleOperatorSwitch(sessionId, 'airtel');

    expect(switchResult.status).toBe('TRANSFERRED');
    expect(switchResult.newOperator).toBe('airtel');
  });
});
```

#### Multi-language USSD Testing
```typescript
describe('USSD Multi-language Support', () => {
  test('should detect language from phone number prefix', async () => {
    // Test Hausa region (northern Niger)
    const hausaSession = await ussdGateway.initiateSession('+22790123456', '*99#');
    expect(hausaSession.language).toBe('hausa');
    expect(hausaSession.welcomeMessage).toContain('Maraba');

    // Test French region (southern Niger)
    const frenchSession = await ussdGateway.initiateSession('+22770123456', '*99#');
    expect(frenchSession.language).toBe('french');
    expect(frenchSession.welcomeMessage).toContain('Bienvenue');
  });

  test('should allow manual language switching', async () => {
    const sessionId = await ussdGateway.initiateSession('+22770123456', '*99#');

    const languageSwitch = await ussdGateway.processInput(sessionId, '#LANG#HAUSA');

    expect(languageSwitch.language).toBe('hausa');
    expect(languageSwitch.message).toContain('Harshe ya canza zuwa Hausa');
  });
});
```

## Test Scenarios and Cases

### Critical Path Test Scenarios

#### Scenario 1: Complete Appointment Booking Flow
```typescript
describe('Complete Appointment Booking Flow', () => {
  test('should complete end-to-end appointment booking with payment', async () => {
    // Step 1: USSD session initiation
    const sessionId = await ussdGateway.initiateSession('+22770123456', '*99#');

    // Step 2: Navigate appointment booking menu
    await ussdGateway.processInput(sessionId, '1'); // Book appointment
    await ussdGateway.processInput(sessionId, '+22770123456'); // Patient phone
    await ussdGateway.processInput(sessionId, '1'); // CSI Niamey clinic
    await ussdGateway.processInput(sessionId, '1'); // Tomorrow date

    const bookingConfirmation = await ussdGateway.processInput(sessionId, '1'); // Confirm

    expect(bookingConfirmation.appointmentId).toBeDefined();
    expect(bookingConfirmation.status).toBe('CONFIRMED');

    // Step 3: Process payment
    const paymentResult = await airtelMoneyClient.processPayment({
      amount: 1000,
      currency: 'XOF',
      phoneNumber: '+22770123456',
      reference: bookingConfirmation.appointmentId
    });

    expect(paymentResult.status).toBe('SUCCESS');

    // Step 4: SMS confirmation
    const smsResult = await smsGateway.sendSMS({
      to: '+22770123456',
      message: `Appointment confirmed. ID: ${bookingConfirmation.appointmentId}`,
      language: 'french'
    });

    expect(smsResult.status).toBe('SENT');
  });
});
```

#### Scenario 2: Emergency Appointment Priority Flow
```typescript
describe('Emergency Appointment Flow', () => {
  test('should prioritize emergency appointments', async () => {
    const emergencySession = await ussdGateway.initiateSession('+22770123456', '*99#');

    // Navigate to emergency option
    await ussdGateway.processInput(emergencySession, '9'); // Emergency option

    const emergencyBooking = await ussdGateway.processInput(emergencySession, '1'); // Confirm emergency

    expect(emergencyBooking.priority).toBe('EMERGENCY');
    expect(emergencyBooking.appointmentTime).toBeLessThan(Date.now() + 3600000); // Within 1 hour

    // Emergency payment should have priority processing
    const emergencyPayment = await airtelMoneyClient.processPayment({
      amount: 5000, // Emergency consultation fee
      currency: 'XOF',
      phoneNumber: '+22770123456',
      priority: 'HIGH',
      reference: emergencyBooking.appointmentId
    });

    expect(emergencyPayment.processingTime).toBeLessThan(5000); // Under 5 seconds
  });
});
```

### Edge Case Test Scenarios

#### Network Failure Scenarios
```typescript
describe('Network Failure Scenarios', () => {
  test('should handle complete network outage', async () => {
    await nigerNetworkSimulator.simulateOutage(30000); // 30-second outage

    const sessionId = await ussdGateway.initiateSession('+22770123456', '*99#');

    // Should queue the session
    expect(sessionId).toBeDefined();

    // Wait for network restoration
    await nigerNetworkSimulator.restoreNetwork();

    const sessionStatus = await ussdGateway.getSessionStatus(sessionId);
    expect(sessionStatus.status).toBe('ACTIVE');
  });

  test('should handle partial service degradation', async () => {
    await nigerNetworkSimulator.setCondition('partial_degradation');

    // USSD should still work
    const ussdResult = await ussdGateway.initiateSession('+22770123456', '*99#');
    expect(ussdResult).toBeDefined();

    // Payments should have increased retry logic
    const paymentResult = await airtelMoneyClient.processPayment(standardPaymentRequest);
    expect(paymentResult.status).toBe('SUCCESS');
    expect(paymentResult.retryCount).toBeGreaterThan(0);

    // SMS should be queued
    const smsResult = await smsGateway.sendSMS(standardSMSRequest);
    expect(['SENT', 'QUEUED']).toContain(smsResult.status);
  });
});
```

## Failure Testing Strategy

### Service Unavailability Testing

#### Airtel Money Service Failure
```typescript
describe('Airtel Money Failure Scenarios', () => {
  test('should fallback to Moov Money when Airtel is unavailable', async () => {
    // Simulate Airtel Money service outage
    await airtelMoneyMock.simulateOutage();

    const paymentResult = await paymentOrchestrator.processPayment({
      amount: 1000,
      currency: 'XOF',
      phoneNumber: '+22770123456',
      preferredProvider: 'airtel'
    });

    expect(paymentResult.status).toBe('SUCCESS');
    expect(paymentResult.actualProvider).toBe('moov');
    expect(paymentResult.fallbackUsed).toBe(true);
  });

  test('should handle concurrent payment provider failures', async () => {
    await airtelMoneyMock.simulateOutage();
    await moovMoneyMock.simulateOutage();

    const paymentResult = await paymentOrchestrator.processPayment(standardPaymentRequest);

    expect(paymentResult.status).toBe('FAILED');
    expect(paymentResult.errorCode).toBe('ALL_PROVIDERS_UNAVAILABLE');
    expect(paymentResult.retryAfter).toBeDefined();
  });
});
```

#### SMS Gateway Failure Testing
```typescript
describe('SMS Gateway Failure Scenarios', () => {
  test('should queue messages during SMS gateway outage', async () => {
    await smsGatewayMock.simulateOutage();

    const smsResult = await smsGateway.sendSMS({
      to: '+22770123456',
      message: 'Test message during outage',
      language: 'french'
    });

    expect(smsResult.status).toBe('QUEUED');
    expect(smsResult.queuePosition).toBeDefined();

    // Restore service and verify message delivery
    await smsGatewayMock.restoreService();

    const queueStatus = await smsGateway.getQueueStatus();
    expect(queueStatus.processing).toBe(true);
  });

  test('should handle SMS delivery failures with retry logic', async () => {
    await smsGatewayMock.simulateDeliveryFailures(0.5); // 50% failure rate

    const smsResult = await smsGateway.sendSMS(standardSMSRequest);

    expect(['SENT', 'RETRYING']).toContain(smsResult.status);

    if (smsResult.status === 'RETRYING') {
      expect(smsResult.nextRetryAt).toBeDefined();
      expect(smsResult.retryCount).toBeGreaterThan(0);
    }
  });
});
```

## Performance Testing

### Niger Network Performance Testing

#### 2G Network Simulation
```typescript
describe('Niger 2G Network Performance', () => {
  test('should maintain USSD performance under 2G conditions', async () => {
    await nigerNetworkSimulator.setCondition('2G_Peak_Traffic');

    const performanceMetrics = [];

    for (let i = 0; i < 100; i++) {
      const startTime = Date.now();
      const sessionId = await ussdGateway.initiateSession(`+2277012345${i.toString().padStart(2, '0')}`, '*99#');
      const duration = Date.now() - startTime;

      performanceMetrics.push(duration);
      expect(duration).toBeLessThan(2000); // Under 2 seconds
    }

    const averageResponseTime = performanceMetrics.reduce((a, b) => a + b) / performanceMetrics.length;
    expect(averageResponseTime).toBeLessThan(1500); // Average under 1.5s
  });

  test('should handle concurrent users during peak hours', async () => {
    await nigerNetworkSimulator.setCondition('Peak_Hour_Traffic');

    const concurrentSessions = [];

    // Simulate 50 concurrent users
    for (let i = 0; i < 50; i++) {
      concurrentSessions.push(
        ussdGateway.initiateSession(`+2277012345${i.toString().padStart(2, '0')}`, '*99#')
      );
    }

    const results = await Promise.allSettled(concurrentSessions);
    const successfulSessions = results.filter(r => r.status === 'fulfilled');

    expect(successfulSessions.length).toBeGreaterThan(45); // 90% success rate minimum
  });
});
```

### Payment Processing Performance
```typescript
describe('Payment Processing Performance', () => {
  test('should process payments within SLA under network stress', async () => {
    await nigerNetworkSimulator.setCondition('High_Latency');

    const paymentTimes = [];

    for (let i = 0; i < 20; i++) {
      const startTime = Date.now();

      const result = await airtelMoneyClient.processPayment({
        amount: 1000,
        currency: 'XOF',
        phoneNumber: `+2277012345${i.toString().padStart(2, '0')}`,
        reference: `PERF_TEST_${i}`
      });

      const duration = Date.now() - startTime;
      paymentTimes.push(duration);

      expect(result.status).toBe('SUCCESS');
      expect(duration).toBeLessThan(10000); // Under 10 seconds SLA
    }

    const averageTime = paymentTimes.reduce((a, b) => a + b) / paymentTimes.length;
    expect(averageTime).toBeLessThan(8000); // Average under 8 seconds
  });
});
```

## Niger Compliance Testing

### Healthcare Data Protection Testing
```typescript
describe('Niger Healthcare Compliance', () => {
  test('should encrypt all patient data in transit and at rest', async () => {
    const patientData = {
      phoneNumber: '+22770123456',
      appointmentDetails: 'Consultation with Dr. Smith',
      medicalNotes: 'Patient has diabetes'
    };

    const encryptedData = await healthcareEncryption.encrypt(patientData);
    expect(encryptedData).not.toContain('+22770123456');
    expect(encryptedData).not.toContain('diabetes');

    const decryptedData = await healthcareEncryption.decrypt(encryptedData);
    expect(decryptedData).toEqual(patientData);
  });

  test('should maintain 7-year audit trail', async () => {
    const appointmentId = await createTestAppointment();

    const auditRecords = await auditService.getRecords(appointmentId);
    expect(auditRecords.length).toBeGreaterThan(0);

    const oldestRecord = auditRecords[0];
    expect(oldestRecord.retentionUntil).toBeAfter(
      new Date(Date.now() + 7 * 365 * 24 * 60 * 60 * 1000) // 7 years from now
    );
  });

  test('should comply with Niger data residency requirements', async () => {
    const dataLocation = await cloudProvider.getDataLocation();
    expect(dataLocation.region).toBe('af-south-1'); // Closest to Niger
    expect(dataLocation.compliance.nigerDataResidency).toBe(true);
  });
});
```

## Automation Framework

### Test Execution Pipeline
```yaml
# .github/workflows/integration-tests.yml
name: Niger Healthcare Integration Tests

on:
  push:
    branches: [main, develop]
  pull_request:
    branches: [main]
  schedule:
    - cron: '0 */6 * * *' # Every 6 hours

jobs:
  integration-tests:
    runs-on: ubuntu-latest
    strategy:
      matrix:
        test-suite:
          - airtel-money
          - moov-money
          - sms-gateway
          - ussd-gateway
          - niger-compliance
          - performance
        network-condition:
          - 2G_Normal
          - 2G_Peak
          - 3G_Normal
          - Network_Degraded

    steps:
      - uses: actions/checkout@v3

      - name: Setup Node.js
        uses: actions/setup-node@v3
        with:
          node-version: '20'

      - name: Install dependencies
        run: npm ci

      - name: Start Niger Network Simulator
        run: npm run niger:network:simulate -- --condition ${{ matrix.network-condition }}

      - name: Start Mock Services
        run: npm run mock:services

      - name: Run Integration Tests
        run: npm run test:integration:${{ matrix.test-suite }}
        env:
          NIGER_NETWORK_CONDITION: ${{ matrix.network-condition }}
          ENABLE_NETWORK_SIMULATION: true
          ENABLE_CULTURAL_SIMULATION: true

      - name: Generate Test Report
        run: npm run test:report:generate

      - name: Upload Test Results
        uses: actions/upload-artifact@v3
        with:
          name: test-results-${{ matrix.test-suite }}-${{ matrix.network-condition }}
          path: reports/
```

### Continuous Integration Test Scripts
```bash
#!/bin/bash
# scripts/run-integration-tests.sh

set -e

echo "🇳🇪 Starting Niger Healthcare Integration Tests"

# Start infrastructure
echo "🚀 Starting test infrastructure..."
docker-compose -f docker-compose.test.yml up -d

# Wait for services to be ready
echo "⏳ Waiting for services to be ready..."
npm run health:check:all

# Start Niger network simulator
echo "🌐 Starting Niger network simulation..."
npm run niger:network:simulate -- --condition 2G_Normal &

# Start mock services
echo "🎭 Starting mock services..."
npm run mock:services &

# Wait for mock services to be ready
sleep 10

# Run test suites in sequence
TEST_SUITES=(
  "airtel-money"
  "moov-money"
  "sms-gateway"
  "ussd-gateway"
  "niger-compliance"
  "performance"
  "cultural-awareness"
  "end-to-end"
)

FAILED_TESTS=()

for suite in "${TEST_SUITES[@]}"; do
  echo "🧪 Running $suite integration tests..."

  if npm run test:integration:$suite; then
    echo "✅ $suite tests passed"
  else
    echo "❌ $suite tests failed"
    FAILED_TESTS+=("$suite")
  fi
done

# Generate comprehensive report
echo "📊 Generating test report..."
npm run test:report:comprehensive

# Cleanup
echo "🧹 Cleaning up test environment..."
docker-compose -f docker-compose.test.yml down

# Exit with appropriate code
if [ ${#FAILED_TESTS[@]} -eq 0 ]; then
  echo "🎉 All integration tests passed!"
  exit 0
else
  echo "💥 Failed test suites: ${FAILED_TESTS[*]}"
  exit 1
fi
```

## Monitoring and Alerting

### External Service Health Monitoring
```typescript
// monitoring/external-service-monitor.ts
export class ExternalServiceMonitor {
  private healthChecks = new Map<string, HealthCheck>();

  constructor() {
    this.setupHealthChecks();
    this.startMonitoring();
  }

  private setupHealthChecks() {
    this.healthChecks.set('airtel-money', {
      name: 'Airtel Money Niger',
      url: process.env.AIRTEL_MONEY_API_URL + '/health',
      timeout: 5000,
      interval: 60000, // 1 minute
      expectedStatusCode: 200,
      criticalityLevel: 'HIGH'
    });

    this.healthChecks.set('moov-money', {
      name: 'Moov Money Niger',
      url: process.env.MOOV_MONEY_API_URL + '/health',
      timeout: 5000,
      interval: 60000,
      expectedStatusCode: 200,
      criticalityLevel: 'HIGH'
    });

    this.healthChecks.set('sms-gateway', {
      name: 'Orange Niger SMS Gateway',
      url: process.env.SMS_GATEWAY_API_URL + '/health',
      timeout: 3000,
      interval: 30000, // 30 seconds
      expectedStatusCode: 200,
      criticalityLevel: 'MEDIUM'
    });

    this.healthChecks.set('ussd-gateway', {
      name: 'Niger USSD Gateway',
      url: process.env.USSD_GATEWAY_URL + '/health',
      timeout: 2000,
      interval: 15000, // 15 seconds
      expectedStatusCode: 200,
      criticalityLevel: 'CRITICAL'
    });
  }

  private async performHealthCheck(service: string, config: HealthCheck): Promise<HealthCheckResult> {
    const startTime = Date.now();

    try {
      const response = await axios.get(config.url, {
        timeout: config.timeout,
        headers: {
          'User-Agent': 'SahaCare-Niger-HealthCheck/1.0'
        }
      });

      const duration = Date.now() - startTime;

      return {
        service,
        status: response.status === config.expectedStatusCode ? 'HEALTHY' : 'UNHEALTHY',
        responseTime: duration,
        timestamp: new Date(),
        details: {
          statusCode: response.status,
          responseSize: JSON.stringify(response.data).length
        }
      };

    } catch (error) {
      const duration = Date.now() - startTime;

      return {
        service,
        status: 'UNHEALTHY',
        responseTime: duration,
        timestamp: new Date(),
        error: error instanceof Error ? error.message : 'Unknown error',
        details: {
          errorType: error.constructor.name
        }
      };
    }
  }

  private startMonitoring() {
    for (const [service, config] of this.healthChecks.entries()) {
      setInterval(async () => {
        const result = await this.performHealthCheck(service, config);

        // Send metrics to CloudWatch
        await this.sendMetrics(result);

        // Trigger alerts if needed
        if (result.status === 'UNHEALTHY') {
          await this.triggerAlert(result, config);
        }

      }, config.interval);
    }
  }

  private async triggerAlert(result: HealthCheckResult, config: HealthCheck) {
    const alertMessage = {
      service: result.service,
      status: result.status,
      timestamp: result.timestamp,
      error: result.error,
      criticalityLevel: config.criticalityLevel,
      nigerHealthcare: true
    };

    // Send to Slack/Teams
    await this.sendSlackAlert(alertMessage);

    // Send email for critical services
    if (config.criticalityLevel === 'CRITICAL') {
      await this.sendEmailAlert(alertMessage);
    }

    // Log to audit system
    await this.logToAuditSystem(alertMessage);
  }
}
```

### SLA Monitoring Dashboard
```typescript
// monitoring/sla-dashboard.ts
export class SLADashboard {
  private slaTargets = {
    'ussd-response-time': { target: 2000, unit: 'ms' },
    'payment-processing-time': { target: 10000, unit: 'ms' },
    'sms-delivery-time': { target: 30000, unit: 'ms' },
    'service-availability': { target: 99.9, unit: '%' },
    'niger-compliance-score': { target: 100, unit: '%' }
  };

  async generateSLAReport(period: 'daily' | 'weekly' | 'monthly'): Promise<SLAReport> {
    const metrics = await this.collectMetrics(period);

    return {
      period,
      generatedAt: new Date(),
      slaResults: Object.entries(this.slaTargets).map(([metric, target]) => ({
        metric,
        target: target.target,
        actual: metrics[metric],
        unit: target.unit,
        compliance: metrics[metric] <= target.target ? 'COMPLIANT' : 'NON_COMPLIANT',
        nigerHealthcareImpact: this.assessNigerHealthcareImpact(metric, metrics[metric], target.target)
      })),
      overallCompliance: this.calculateOverallCompliance(metrics),
      recommendations: this.generateRecommendations(metrics)
    };
  }

  private assessNigerHealthcareImpact(metric: string, actual: number, target: number): string {
    const impactMap = {
      'ussd-response-time': actual > target ? 'Patient experience degraded on 2G networks' : 'Good patient experience',
      'payment-processing-time': actual > target ? 'Payment delays affect appointment booking' : 'Payments processing smoothly',
      'sms-delivery-time': actual > target ? 'Appointment confirmations delayed' : 'Timely notifications',
      'service-availability': actual < target ? 'Healthcare access interrupted' : 'Healthcare services available',
      'niger-compliance-score': actual < target ? 'Regulatory compliance at risk' : 'Fully compliant with Niger regulations'
    };

    return impactMap[metric] || 'Unknown impact';
  }
}
```

This comprehensive testing strategy ensures the SahaCare Niger healthcare platform meets all performance, compliance, and reliability requirements for Niger's unique healthcare and infrastructure environment.

## Conclusion

This testing strategy provides a robust framework for validating external service integrations while ensuring Niger healthcare compliance and optimal performance under local network conditions. The combination of automated testing, continuous monitoring, and comprehensive reporting ensures the platform delivers reliable healthcare services to Niger's population.

---

**Document Status**: Active
**Next Review**: 2025-11-23
**Owner**: SahaCare QA Team
**Distribution**: Development Team, Operations Team, Compliance Team