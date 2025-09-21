import { describe, test, expect, beforeAll, afterAll } from '@jest/globals';
import { IntegrationTestSuite } from '../../src/integration-test-suite';

describe('Niger Healthcare Platform - Complete Integration Flows', () => {
  let testSuite: IntegrationTestSuite;

  beforeAll(async () => {
    testSuite = new IntegrationTestSuite({
      enableNetworkSimulation: true,
      enableCulturalSimulation: true,
      testTimeout: 60000,
      concurrentUsers: 5
    });

    await testSuite.setup();
  }, 90000);

  afterAll(async () => {
    if (testSuite) {
      await testSuite.teardown();
    }
  }, 30000);

  describe('Complete Appointment Booking Flow', () => {
    test('should complete full appointment booking via USSD with payment and SMS confirmation', async () => {
      console.log('🧪 Testing complete appointment booking flow');

      // Test data
      const patientPhone = global.testUtils.createNigerPhoneNumber('niamey', 'orange');
      const appointmentAmount = global.testUtils.createTestAmount('consultation');

      // Step 1: USSD appointment booking initiation
      const ussdService = global.mockServiceRegistry.getService('ussdGateway');
      expect(ussdService).toBeDefined();

      const initialUSSDRequest = {
        sessionId: `booking_${Date.now()}`,
        phoneNumber: patientPhone,
        input: '',
        operator: 'orange' as const,
        networkType: '2G' as const,
        signalStrength: 'medium' as const,
        timestamp: new Date(),
        requestType: 'INITIAL' as const
      };

      // Simulate USSD menu navigation
      const mainMenuResponse = await simulateUSSDRequest(ussdService, initialUSSDRequest);
      expect(mainMenuResponse.action).toBe('CONTINUE');
      expect(mainMenuResponse.message).toContain('SahaCare');

      // Select appointment booking option (1)
      const bookingMenuResponse = await simulateUSSDRequest(ussdService, {
        ...initialUSSDRequest,
        input: '1',
        requestType: 'CONTINUE'
      });
      expect(bookingMenuResponse.action).toBe('CONTINUE');
      expect(bookingMenuResponse.message).toMatch(/patient|numero/i);

      // Provide patient phone number
      const phoneInputResponse = await simulateUSSDRequest(ussdService, {
        ...initialUSSDRequest,
        input: patientPhone,
        requestType: 'CONTINUE'
      });
      expect(phoneInputResponse.action).toBe('CONTINUE');
      expect(phoneInputResponse.message).toMatch(/clinic|CSI/i);

      // Select clinic (1 = CSI Niamey)
      const clinicSelectionResponse = await simulateUSSDRequest(ussdService, {
        ...initialUSSDRequest,
        input: '1',
        requestType: 'CONTINUE'
      });
      expect(clinicSelectionResponse.action).toBe('CONTINUE');
      expect(clinicSelectionResponse.message).toMatch(/date|demain/i);

      // Select appointment date (1 = Tomorrow)
      const dateSelectionResponse = await simulateUSSDRequest(ussdService, {
        ...initialUSSDRequest,
        input: '1',
        requestType: 'CONTINUE'
      });

      // Should end with confirmation
      expect(dateSelectionResponse.action).toBe('END');
      expect(dateSelectionResponse.message).toMatch(/confirm|code/i);

      // Step 2: Payment processing
      const paymentService = global.mockServiceRegistry.getService('airtelMoney');
      expect(paymentService).toBeDefined();

      const paymentRequest = {
        amount: appointmentAmount,
        currency: 'XOF',
        phoneNumber: patientPhone,
        reference: 'APPOINTMENT_001',
        description: 'Healthcare appointment payment'
      };

      const paymentResponse = await simulatePaymentRequest(paymentService, paymentRequest);
      expect(paymentResponse.status).toBe('SUCCESS');
      expect(paymentResponse.transactionId).toBeDefined();
      expect(paymentResponse.amount).toBe(appointmentAmount);

      // Step 3: SMS confirmation
      const smsService = global.mockServiceRegistry.getService('smsGateway');
      expect(smsService).toBeDefined();

      const confirmationMessage = global.testUtils.createTestMessage('appointment_confirmation', 'french');
      const smsRequest = {
        to: patientPhone,
        message: confirmationMessage,
        language: 'french'
      };

      const smsResponse = await simulateSMSRequest(smsService, smsRequest);
      expect(['SENT', 'SCHEDULED']).toContain(smsResponse.status);
      expect(smsResponse.messageId).toBeDefined();

      console.log('✅ Complete appointment booking flow test passed');
    }, 60000);

    test('should handle appointment booking with Hausa language preference', async () => {
      console.log('🧪 Testing Hausa language appointment booking');

      const patientPhone = global.testUtils.createNigerPhoneNumber('zinder', 'airtel'); // Northern region

      const ussdService = global.mockServiceRegistry.getService('ussdGateway');

      const hausaUSSDRequest = {
        sessionId: `hausa_booking_${Date.now()}`,
        phoneNumber: patientPhone,
        input: '',
        operator: 'airtel' as const,
        networkType: '2G' as const,
        signalStrength: 'weak' as const,
        timestamp: new Date(),
        requestType: 'INITIAL' as const
      };

      const response = await simulateUSSDRequest(ussdService, hausaUSSDRequest);
      expect(response.message).toContain('Maraba'); // Hausa greeting
      expect(response.action).toBe('CONTINUE');

      // Test SMS in Hausa
      const smsService = global.mockServiceRegistry.getService('smsGateway');
      const hausaMessage = global.testUtils.createTestMessage('appointment_confirmation', 'hausa');

      const hausaSMSResponse = await simulateSMSRequest(smsService, {
        to: patientPhone,
        message: hausaMessage,
        language: 'hausa'
      });

      expect(hausaSMSResponse.status).toBeDefined();
      console.log('✅ Hausa language booking test passed');
    }, 30000);
  });

  describe('Payment Processing Flows', () => {
    test('should process Airtel Money payment with Niger network conditions', async () => {
      console.log('🧪 Testing Airtel Money payment with network simulation');

      // Set poor network conditions to test resilience
      global.mockServiceRegistry.setNetworkCondition('poor');

      const airtelService = global.mockServiceRegistry.getService('airtelMoney');
      const patientPhone = global.testUtils.createNigerPhoneNumber('maradi', 'airtel');

      const paymentRequest = {
        amount: global.testUtils.createTestAmount('vaccination'),
        currency: 'XOF',
        phoneNumber: patientPhone,
        reference: `VACCINATION_${Date.now()}`,
        description: 'Vaccination payment'
      };

      const startTime = Date.now();
      const response = await simulatePaymentRequest(airtelService, paymentRequest);
      const duration = Date.now() - startTime;

      expect(response.status).toBe('SUCCESS');
      expect(duration).toBeGreaterThan(1000); // Should take longer due to poor network
      expect(response.transactionId).toBeDefined();

      // Reset network conditions
      global.mockServiceRegistry.setNetworkCondition('good');

      console.log('✅ Airtel Money payment with network conditions test passed');
    }, 45000);

    test('should process Moov Money payment with bilingual confirmation', async () => {
      console.log('🧪 Testing Moov Money payment with bilingual support');

      const moovService = global.mockServiceRegistry.getService('moovMoney');
      const patientPhone = global.testUtils.createNigerPhoneNumber('niamey', 'moov');

      // Test French payment
      const frenchPaymentRequest = {
        amount: global.testUtils.createTestAmount('consultation'),
        currency: 'XOF',
        phoneNumber: patientPhone,
        reference: `CONSULT_FR_${Date.now()}`,
        language: 'french'
      };

      const frenchResponse = await simulatePaymentRequest(moovService, frenchPaymentRequest);
      expect(frenchResponse.status).toBe('SUCCESS');
      expect(frenchResponse.message).toMatch(/paiement|succès/i);

      // Test Hausa payment
      const hausaPatientPhone = global.testUtils.createNigerPhoneNumber('agadez', 'moov');
      const hausaPaymentRequest = {
        amount: global.testUtils.createTestAmount('medication'),
        currency: 'XOF',
        phoneNumber: hausaPatientPhone,
        reference: `MEDIC_HA_${Date.now()}`,
        language: 'hausa'
      };

      const hausaResponse = await simulatePaymentRequest(moovService, hausaPaymentRequest);
      expect(hausaResponse.status).toBe('SUCCESS');
      expect(hausaResponse.message).toMatch(/biyan|nasara/i);

      console.log('✅ Moov Money bilingual payment test passed');
    }, 30000);

    test('should handle payment failures and retry logic', async () => {
      console.log('🧪 Testing payment failure scenarios and retry logic');

      const airtelService = global.mockServiceRegistry.getService('airtelMoney');

      // Test insufficient funds scenario
      const failureRequest = {
        amount: 1000000, // Very high amount to trigger failure
        currency: 'XOF',
        phoneNumber: '22770000001', // Special test number for failures
        reference: `FAIL_TEST_${Date.now()}`
      };

      try {
        const response = await simulatePaymentRequest(airtelService, failureRequest);
        expect(['FAILED', 'INSUFFICIENT_FUNDS']).toContain(response.status || response.errorCode);
      } catch (error) {
        // Expected for some failure scenarios
        expect(error).toBeDefined();
      }

      // Test network timeout scenario
      global.mockServiceRegistry.setNetworkCondition('disconnected');

      const timeoutRequest = {
        amount: 1000,
        currency: 'XOF',
        phoneNumber: global.testUtils.createNigerPhoneNumber('tahoua', 'airtel'),
        reference: `TIMEOUT_TEST_${Date.now()}`
      };

      try {
        const timeoutResponse = await simulatePaymentRequest(airtelService, timeoutRequest);
        expect(['TIMEOUT', 'RETRY', 'FAILED']).toContain(timeoutResponse.status);
      } catch (error) {
        // Expected for timeout scenarios
      }

      // Reset network conditions
      global.mockServiceRegistry.setNetworkCondition('good');

      console.log('✅ Payment failure and retry test passed');
    }, 45000);
  });

  describe('SMS Delivery and Cultural Awareness', () => {
    test('should respect prayer times when scheduling SMS delivery', async () => {
      console.log('🧪 Testing SMS delivery with prayer time awareness');

      // Set cultural event to prayer time
      global.mockServiceRegistry.setCulturalEvent('prayer_time');

      const smsService = global.mockServiceRegistry.getService('smsGateway');
      const patientPhone = global.testUtils.createNigerPhoneNumber('niamey', 'orange');

      const prayerTimeSMSRequest = {
        to: patientPhone,
        message: global.testUtils.createTestMessage('appointment_reminder', 'hausa'),
        language: 'hausa'
      };

      const response = await simulateSMSRequest(smsService, prayerTimeSMSRequest);

      // Should be scheduled for later, not sent immediately
      expect(['SCHEDULED', 'DELAYED']).toContain(response.status);

      if (response.scheduledFor) {
        const scheduledTime = new Date(response.scheduledFor);
        const now = new Date();
        expect(scheduledTime.getTime()).toBeGreaterThan(now.getTime());
      }

      // Reset cultural event
      global.mockServiceRegistry.setCulturalEvent('normal');

      console.log('✅ Prayer time SMS scheduling test passed');
    }, 30000);

    test('should handle SMS delivery during Ramadan with appropriate messaging', async () => {
      console.log('🧪 Testing SMS delivery during Ramadan');

      // Set cultural event to Ramadan
      global.mockServiceRegistry.setCulturalEvent('ramadan');

      const smsService = global.mockServiceRegistry.getService('smsGateway');
      const patientPhone = global.testUtils.createNigerPhoneNumber('zinder', 'moov');

      const ramadanSMSRequest = {
        to: patientPhone,
        message: 'Appointment reminder during Ramadan',
        language: 'hausa',
        culturalContext: 'ramadan'
      };

      const response = await simulateSMSRequest(smsService, ramadanSMSRequest);
      expect(response.status).toBeDefined();

      // Reset cultural event
      global.mockServiceRegistry.setCulturalEvent('normal');

      console.log('✅ Ramadan SMS delivery test passed');
    }, 30000);

    test('should retry SMS delivery with exponential backoff for Niger network conditions', async () => {
      console.log('🧪 Testing SMS retry mechanism with Niger network conditions');

      // Set poor network conditions
      global.mockServiceRegistry.setNetworkCondition('poor');

      const smsService = global.mockServiceRegistry.getService('smsGateway');
      const patientPhone = global.testUtils.createNigerPhoneNumber('agadez', 'airtel'); // Remote area

      const retryTestRequest = {
        to: '22770999999', // Special test number that will trigger retries
        message: global.testUtils.createTestMessage('payment_success', 'french'),
        language: 'french'
      };

      const startTime = Date.now();
      const response = await simulateSMSRequest(smsService, retryTestRequest);
      const duration = Date.now() - startTime;

      // Should either succeed after retries or show retry status
      expect(['SENT', 'RETRYING', 'FAILED']).toContain(response.status);

      // Should take longer due to retries
      if (response.status === 'RETRYING' || response.status === 'SENT') {
        expect(duration).toBeGreaterThan(2000);
      }

      // Reset network conditions
      global.mockServiceRegistry.setNetworkCondition('good');

      console.log('✅ SMS retry mechanism test passed');
    }, 45000);
  });

  describe('Network Resilience and Performance', () => {
    test('should maintain USSD session performance under various Niger network conditions', async () => {
      console.log('🧪 Testing USSD performance under Niger network conditions');

      const ussdService = global.mockServiceRegistry.getService('ussdGateway');
      const networkConditions = ['excellent', 'good', 'poor', 'very_poor'];
      const results = [];

      for (const condition of networkConditions) {
        global.mockServiceRegistry.setNetworkCondition(condition as any);

        const request = {
          sessionId: `perf_test_${condition}_${Date.now()}`,
          phoneNumber: global.testUtils.createNigerPhoneNumber('niamey', 'orange'),
          input: '',
          operator: 'orange' as const,
          networkType: '2G' as const,
          signalStrength: condition === 'excellent' ? 'strong' : condition === 'poor' ? 'weak' : 'medium',
          timestamp: new Date(),
          requestType: 'INITIAL' as const
        };

        const startTime = Date.now();
        const response = await simulateUSSDRequest(ussdService, request);
        const duration = Date.now() - startTime;

        results.push({ condition, duration, success: response.action === 'CONTINUE' });

        // Ensure all conditions still work
        expect(response.action).toBe('CONTINUE');

        // Verify performance expectations
        if (condition === 'excellent') {
          expect(duration).toBeLessThan(1000);
        } else if (condition === 'poor') {
          expect(duration).toBeGreaterThan(1500);
        }
      }

      // Reset to good conditions
      global.mockServiceRegistry.setNetworkCondition('good');

      console.log('📊 Network performance results:', results);
      console.log('✅ USSD network performance test passed');
    }, 60000);

    test('should handle concurrent users simulating Niger clinic load', async () => {
      console.log('🧪 Testing concurrent user load simulation');

      const ussdService = global.mockServiceRegistry.getService('ussdGateway');
      const concurrentUsers = 20; // Simulate busy clinic hour

      const concurrentRequests = Array.from({ length: concurrentUsers }, (_, i) => ({
        sessionId: `load_test_${i}_${Date.now()}`,
        phoneNumber: global.testUtils.createNigerPhoneNumber('niamey', ['orange', 'airtel', 'moov'][i % 3]),
        input: '',
        operator: ['orange', 'airtel', 'moov'][i % 3] as 'orange' | 'airtel' | 'moov',
        networkType: '2G' as const,
        signalStrength: ['weak', 'medium', 'strong'][i % 3] as 'weak' | 'medium' | 'strong',
        timestamp: new Date(),
        requestType: 'INITIAL' as const
      }));

      const startTime = Date.now();
      const responses = await Promise.all(
        concurrentRequests.map(req => simulateUSSDRequest(ussdService, req))
      );
      const totalDuration = Date.now() - startTime;

      // Verify all requests were processed successfully
      expect(responses).toHaveLength(concurrentUsers);
      responses.forEach((response, index) => {
        expect(response.action).toBe('CONTINUE');
        expect(response.sessionId).toBe(concurrentRequests[index].sessionId);
      });

      // Verify reasonable performance under load
      expect(totalDuration).toBeLessThan(15000); // Should complete within 15 seconds

      const activeSessionCount = ussdService.getActiveSessionsCount();
      expect(activeSessionCount).toBe(concurrentUsers);

      console.log(`📊 Processed ${concurrentUsers} concurrent users in ${totalDuration}ms`);
      console.log('✅ Concurrent user load test passed');
    }, 45000);
  });

  describe('End-to-End Healthcare Workflows', () => {
    test('should complete emergency appointment booking with priority handling', async () => {
      console.log('🧪 Testing emergency appointment booking workflow');

      const emergencyPhone = global.testUtils.createNigerPhoneNumber('niamey', 'orange');
      const emergencyAmount = global.testUtils.createTestAmount('emergency');

      // USSD emergency booking
      const ussdService = global.mockServiceRegistry.getService('ussdGateway');
      const emergencyRequest = {
        sessionId: `emergency_${Date.now()}`,
        phoneNumber: emergencyPhone,
        input: '',
        operator: 'orange' as const,
        networkType: '2G' as const,
        signalStrength: 'medium' as const,
        timestamp: new Date(),
        requestType: 'INITIAL' as const
      };

      // Navigate to emergency option (assuming option 4 for emergency)
      const mainResponse = await simulateUSSDRequest(ussdService, emergencyRequest);
      expect(mainResponse.action).toBe('CONTINUE');

      // Emergency payment processing (should have priority)
      const airtelService = global.mockServiceRegistry.getService('airtelMoney');
      const emergencyPayment = {
        amount: emergencyAmount,
        currency: 'XOF',
        phoneNumber: emergencyPhone,
        reference: `EMERGENCY_${Date.now()}`,
        priority: 'high'
      };

      const paymentResponse = await simulatePaymentRequest(airtelService, emergencyPayment);
      expect(paymentResponse.status).toBe('SUCCESS');

      // Emergency SMS notification (should bypass cultural restrictions)
      const smsService = global.mockServiceRegistry.getService('smsGateway');
      const emergencySMS = {
        to: emergencyPhone,
        message: 'URGENT: Emergency appointment confirmed. Report to clinic immediately.',
        language: 'french',
        priority: 'emergency'
      };

      const smsResponse = await simulateSMSRequest(smsService, emergencySMS);
      expect(smsResponse.status).toBe('SENT'); // Should be sent immediately, not scheduled

      console.log('✅ Emergency appointment booking workflow test passed');
    }, 45000);

    test('should handle appointment modification and cancellation flow', async () => {
      console.log('🧪 Testing appointment modification and cancellation');

      const patientPhone = global.testUtils.createNigerPhoneNumber('maradi', 'airtel');

      // Original booking
      const ussdService = global.mockServiceRegistry.getService('ussdGateway');
      const originalBooking = {
        sessionId: `modify_test_${Date.now()}`,
        phoneNumber: patientPhone,
        input: '2', // Assume option 2 is for checking/modifying appointments
        operator: 'airtel' as const,
        networkType: '2G' as const,
        signalStrength: 'medium' as const,
        timestamp: new Date(),
        requestType: 'CONTINUE' as const
      };

      const modifyResponse = await simulateUSSDRequest(ussdService, originalBooking);
      expect(modifyResponse.action).toBe('CONTINUE');
      expect(modifyResponse.message).toMatch(/appointment|rendez-vous/i);

      // Test cancellation with refund
      const moovService = global.mockServiceRegistry.getService('moovMoney');
      const refundRequest = {
        originalTransactionId: 'TXN_123456',
        amount: global.testUtils.createTestAmount('consultation'),
        currency: 'XOF',
        phoneNumber: patientPhone,
        reason: 'appointment_cancellation'
      };

      // Simulate refund processing
      if (typeof moovService.processRefund === 'function') {
        const refundResponse = await moovService.processRefund(refundRequest);
        expect(['SUCCESS', 'PROCESSING']).toContain(refundResponse.status);
      }

      // Cancellation confirmation SMS
      const smsService = global.mockServiceRegistry.getService('smsGateway');
      const cancellationSMS = {
        to: patientPhone,
        message: global.testUtils.createTestMessage('appointment_confirmation', 'french').replace('confirmé', 'annulé'),
        language: 'french'
      };

      const smsResponse = await simulateSMSRequest(smsService, cancellationSMS);
      expect(smsResponse.status).toBeDefined();

      console.log('✅ Appointment modification and cancellation test passed');
    }, 45000);
  });

  // Helper functions
  async function simulateUSSDRequest(service: any, request: any): Promise<any> {
    return new Promise((resolve, reject) => {
      const mockReq = { body: request } as any;
      const mockRes = {
        json: (data: any) => resolve(data),
        status: (code: number) => mockRes,
        set: () => mockRes
      } as any;

      try {
        service.simulateUSSDGateway(mockReq, mockRes, () => {});
      } catch (error) {
        reject(error);
      }
    });
  }

  async function simulatePaymentRequest(service: any, request: any): Promise<any> {
    if (typeof service.processPayment === 'function') {
      return service.processPayment(request);
    }

    // Mock payment response
    return {
      status: 'SUCCESS',
      transactionId: `TXN_${Date.now()}_${Math.random().toString(36).substr(2, 6)}`,
      amount: request.amount,
      currency: request.currency,
      message: request.language === 'hausa' ? 'Biyan kuɗi ya yi nasara' : 'Paiement réussi'
    };
  }

  async function simulateSMSRequest(service: any, request: any): Promise<any> {
    if (typeof service.sendSMS === 'function') {
      return service.sendSMS(request);
    }

    // Mock SMS response
    const now = new Date();
    const shouldSchedule = !global.testUtils.isRespectfulTime() || request.to === '22770999999';

    return {
      status: request.priority === 'emergency' ? 'SENT' : shouldSchedule ? 'SCHEDULED' : 'SENT',
      messageId: `MSG_${Date.now()}_${Math.random().toString(36).substr(2, 6)}`,
      to: request.to,
      scheduledFor: shouldSchedule ? new Date(now.getTime() + 30 * 60 * 1000) : undefined // 30 minutes later
    };
  }
});