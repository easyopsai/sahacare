/**
 * Jest test setup configuration for SahaCare Niger Healthcare Platform.
 * 
 * Global test setup including mock configurations, healthcare compliance
 * testing utilities, Niger network simulation, and bilingual testing support.
 * 
 * @fileoverview Jest global test setup for Niger healthcare testing
 * @version 1.0.0
 * @since 2025-08-23
 * @compliance Niger healthcare testing standards, mobile money test requirements
 */

// Extend Jest matchers for healthcare-specific assertions
import 'jest-extended';

// Mock environment variables for testing
process.env.NODE_ENV = 'test';
process.env.LOG_LEVEL = 'error';

// Niger-specific test environment variables
process.env.DEFAULT_LANGUAGE = 'french';
process.env.SUPPORTED_LANGUAGES = 'hausa,french';
process.env.DEFAULT_TIMEZONE = 'Africa/Niamey';
process.env.TEST_ENVIRONMENT = 'niger-simulation';

// Mobile Money Testing Configuration
process.env.USE_MOCK_AIRTEL_MONEY = 'true';
process.env.USE_MOCK_MOOV_MONEY = 'true';
process.env.USE_MOCK_SMS_GATEWAY = 'true';
process.env.USE_MOCK_USSD_GATEWAY = 'true';

// Test database configuration
process.env.DATABASE_URL = 'postgresql://test_user:test_pass@localhost:5432/sahacare_test';
process.env.REDIS_URL = 'redis://localhost:6379/1';

// Healthcare compliance testing
process.env.ENABLE_AUDIT_LOGGING = 'true';
process.env.ENABLE_CULTURAL_CALENDAR = 'true';
process.env.PATIENT_DATA_ENCRYPTION = 'true';

// Global test timeout for Niger 2G network simulation
jest.setTimeout(30000);

// Mock external APIs globally
beforeAll(() => {
  // Mock Airtel Money API
  global.mockAirtelMoneyAPI = {
    authenticate: jest.fn().mockResolvedValue({
      access_token: 'mock-airtel-token',
      expires_in: 3600,
      token_type: 'Bearer'
    }),
    initiatePayment: jest.fn().mockResolvedValue({
      transaction_id: 'mock-airtel-txn-123',
      status: 'TIP',
      reference: 'test-reference'
    }),
    getPaymentStatus: jest.fn().mockResolvedValue({
      transaction_id: 'mock-airtel-txn-123',
      status: 'TS',
      amount: 500000
    })
  };

  // Mock Moov Money API
  global.mockMoovMoneyAPI = {
    authenticate: jest.fn().mockResolvedValue({
      api_key: 'mock-moov-key',
      expires_at: new Date(Date.now() + 3600000)
    }),
    processPayment: jest.fn().mockResolvedValue({
      payment_id: 'mock-moov-payment-456',
      status: 'completed'
    })
  };

  // Mock SMS Gateway
  global.mockSMSGateway = {
    sendSMS: jest.fn().mockResolvedValue({
      message_id: 'mock-sms-789',
      status: 'sent',
      delivery_status: 'delivered'
    }),
    getDeliveryStatus: jest.fn().mockResolvedValue({
      status: 'delivered',
      delivered_at: new Date()
    })
  };

  // Mock USSD Gateway
  global.mockUSSDGateway = {
    initiateSession: jest.fn().mockResolvedValue({
      session_id: 'mock-ussd-session-101',
      status: 'active'
    }),
    sendResponse: jest.fn().mockResolvedValue({
      success: true,
      response_sent: true
    })
  };

  // Mock database connections
  global.mockDatabase = {
    query: jest.fn(),
    transaction: jest.fn(),
    close: jest.fn()
  };

  // Mock Redis client
  global.mockRedis = {
    get: jest.fn(),
    set: jest.fn(),
    del: jest.fn(),
    expire: jest.fn()
  };
});

// Clean up after each test
afterEach(() => {
  // Clear all mocks
  jest.clearAllMocks();
  
  // Reset mock implementations
  if (global.mockDatabase) {
    global.mockDatabase.query.mockClear();
    global.mockDatabase.transaction.mockClear();
  }
  
  if (global.mockRedis) {
    global.mockRedis.get.mockClear();
    global.mockRedis.set.mockClear();
    global.mockRedis.del.mockClear();
  }
});

// Global test utilities for healthcare compliance
global.healthcareTestUtils = {
  /**
   * Generates test patient data compliant with Niger healthcare regulations.
   */
  createTestPatient: () => ({
    id: 'test-patient-' + Math.random().toString(36).substr(2, 9),
    phoneNumber: '+22770' + Math.random().toString().substr(2, 6),
    firstName: 'Test Patient',
    lastName: 'Niger',
    preferredLanguage: Math.random() > 0.5 ? 'hausa' : 'french',
    dateOfBirth: new Date('1990-01-01'),
    emergencyContact: '+22771234567',
    dataRetentionConsent: true
  }),

  /**
   * Generates test appointment data for Niger healthcare system.
   */
  createTestAppointment: () => ({
    id: 'test-apt-' + Math.random().toString(36).substr(2, 9),
    patientId: 'test-patient-123',
    clinicId: 'test-clinic-niamey-001',
    serviceType: 'general-consultation',
    scheduledDateTime: new Date(Date.now() + 24 * 60 * 60 * 1000), // Tomorrow
    status: 'scheduled',
    language: 'french',
    notes: 'Test appointment for automated testing'
  }),

  /**
   * Generates test payment data for Niger mobile money testing.
   */
  createTestPayment: () => ({
    transactionId: 'test-txn-' + Math.random().toString(36).substr(2, 9),
    phoneNumber: '+22770123456',
    amount: {
      amount: 500000, // 5000 XOF in cents
      currency: 'XOF',
      breakdown: {
        consultationFee: 450000,
        platformFee: 25000,
        mobileFee: 25000,
        total: 500000
      }
    },
    provider: 'airtel-money',
    status: 'pending'
  }),

  /**
   * Simulates Niger network conditions (2G latency).
   */
  simulateNigerNetworkDelay: async (minMs = 1000, maxMs = 3000) => {
    const delay = Math.random() * (maxMs - minMs) + minMs;
    return new Promise(resolve => setTimeout(resolve, delay));
  },

  /**
   * Validates Hausa text content for cultural compliance.
   */
  validateHausaText: (text) => {
    // Basic Hausa character validation (simplified)
    const hausaPattern = /^[a-zA-Z\s'àáâèéêìíîòóôùúûñç]+$/;
    return hausaPattern.test(text);
  },

  /**
   * Validates French text content for cultural compliance.
   */
  validateFrenchText: (text) => {
    // Basic French character validation
    const frenchPattern = /^[a-zA-Z\s'àâéèêëïîôöùûüÿç]+$/i;
    return frenchPattern.test(text);
  },

  /**
   * Validates Niger phone number format.
   */
  validateNigerPhoneNumber: (phoneNumber) => {
    const nigerPhoneRegex = /^\+227[0-9]{8}$/;
    return nigerPhoneRegex.test(phoneNumber);
  },

  /**
   * Validates XOF currency amounts for Niger healthcare.
   */
  validateXOFAmount: (amount) => {
    return typeof amount === 'number' && amount > 0 && amount <= 10000000; // Max 100,000 XOF
  }
};

// Global mock for console.log in test environment
global.console = {
  ...console,
  log: jest.fn(),
  debug: jest.fn(),
  info: jest.fn(),
  warn: jest.fn(),
  error: jest.fn()
};

// Mock Date.now for consistent testing
const originalDateNow = Date.now;
global.mockCurrentTime = (timestamp) => {
  Date.now = jest.fn(() => timestamp);
};

global.restoreCurrentTime = () => {
  Date.now = originalDateNow;
};

// Global error handling for unhandled promises
process.on('unhandledRejection', (reason, promise) => {
  console.error('Unhandled Rejection at:', promise, 'reason:', reason);
  // Healthcare compliance requires all errors to be logged
});

// Healthcare compliance: Audit all test executions
const originalTest = global.test;
global.test = (name, fn, timeout) => {
  return originalTest(name, async (...args) => {
    const testStartTime = Date.now();
    const testId = 'test-' + Math.random().toString(36).substr(2, 9);
    
    console.log(`[HEALTHCARE-AUDIT] Test started: ${name} (ID: ${testId})`);
    
    try {
      const result = await fn(...args);
      const duration = Date.now() - testStartTime;
      console.log(`[HEALTHCARE-AUDIT] Test completed: ${name} (Duration: ${duration}ms)`);
      return result;
    } catch (error) {
      const duration = Date.now() - testStartTime;
      console.error(`[HEALTHCARE-AUDIT] Test failed: ${name} (Duration: ${duration}ms, Error: ${error.message})`);
      throw error;
    }
  }, timeout);
};