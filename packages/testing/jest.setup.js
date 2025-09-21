// Jest setup for Niger Healthcare Platform Testing
const { MockServiceRegistry } = require('./src/mock-service-registry');

// Global test configuration for Niger healthcare platform
global.NIGER_TEST_CONFIG = {
  enableNetworkSimulation: process.env.ENABLE_NETWORK_SIMULATION !== 'false',
  enableCulturalSimulation: process.env.ENABLE_CULTURAL_SIMULATION !== 'false',
  defaultTimezone: process.env.DEFAULT_TIMEZONE || 'Africa/Niamey',
  supportedLanguages: (process.env.SUPPORTED_LANGUAGES || 'french,hausa').split(','),
  testTimeout: parseInt(process.env.TEST_TIMEOUT || '30000'),
  mockOperatorDistribution: {
    orange: 0.45,
    airtel: 0.35,
    moov: 0.20
  }
};

// Global mock service registry
global.mockServiceRegistry = null;

// Setup before all tests
beforeAll(async () => {
  console.log('🇳🇪 Setting up Niger Healthcare Platform test environment');

  // Initialize mock service registry
  global.mockServiceRegistry = new MockServiceRegistry({
    enableNetworkSimulation: global.NIGER_TEST_CONFIG.enableNetworkSimulation,
    testingMode: 'development'
  });

  // Wait for services to be ready
  let attempts = 0;
  const maxAttempts = 10;

  while (attempts < maxAttempts) {
    try {
      const healthStatuses = await global.mockServiceRegistry.getHealthStatus();
      const healthyServices = healthStatuses.filter(s => s.status === 'healthy').length;

      if (healthyServices >= 4) {
        console.log('✅ All mock services are ready for testing');
        break;
      }

      console.log(`⏳ Waiting for services... (${healthyServices}/4 ready)`);
      await new Promise(resolve => setTimeout(resolve, 1000));

    } catch (error) {
      console.warn('⚠️ Error checking service health:', error.message);
    }

    attempts++;
  }

  if (attempts >= maxAttempts) {
    console.warn('⚠️ Some services may not be fully ready, proceeding with tests');
  }

  // Set default network conditions for testing
  if (global.mockServiceRegistry.setNetworkCondition) {
    global.mockServiceRegistry.setNetworkCondition('good');
  }

  console.log('🚀 Niger Healthcare Platform test environment ready');
}, 60000); // 60 second timeout for setup

// Cleanup after all tests
afterAll(async () => {
  console.log('🧹 Cleaning up Niger Healthcare Platform test environment');

  if (global.mockServiceRegistry && typeof global.mockServiceRegistry.shutdown === 'function') {
    await global.mockServiceRegistry.shutdown();
  }

  console.log('✅ Test environment cleanup complete');
}, 30000);

// Setup before each test
beforeEach(() => {
  // Reset any test-specific configurations
  if (global.mockServiceRegistry) {
    // Reset to default network conditions
    if (global.mockServiceRegistry.setNetworkCondition) {
      global.mockServiceRegistry.setNetworkCondition('good');
    }

    // Reset to normal cultural events
    if (global.mockServiceRegistry.setCulturalEvent) {
      global.mockServiceRegistry.setCulturalEvent('normal');
    }
  }
});

// Setup after each test
afterEach(() => {
  // Log any test-specific cleanup
  if (process.env.NODE_ENV === 'development') {
    // Optional: Log test completion stats
  }
});

// Global error handlers for unhandled promises
process.on('unhandledRejection', (reason, promise) => {
  console.error('Unhandled Rejection at:', promise, 'reason:', reason);
});

process.on('uncaughtException', (error) => {
  console.error('Uncaught Exception:', error);
  process.exit(1);
});

// Set default test timeout
jest.setTimeout(global.NIGER_TEST_CONFIG.testTimeout);

// Mock environment variables for consistent testing
process.env.NODE_ENV = 'test';
process.env.TZ = global.NIGER_TEST_CONFIG.defaultTimezone;
process.env.DEFAULT_LANGUAGE = 'french';
process.env.SUPPORTED_LANGUAGES = global.NIGER_TEST_CONFIG.supportedLanguages.join(',');

// Mock external services to prevent real API calls during testing
process.env.USE_MOCK_AIRTEL_MONEY = 'true';
process.env.USE_MOCK_MOOV_MONEY = 'true';
process.env.USE_MOCK_SMS_GATEWAY = 'true';
process.env.USE_MOCK_USSD_GATEWAY = 'true';

// Niger healthcare compliance testing flags
process.env.NIGER_HEALTHCARE_COMPLIANCE_MODE = 'true';
process.env.ENABLE_AUDIT_LOGGING = 'true';
process.env.PATIENT_DATA_ENCRYPTION = 'true';
process.env.SEVEN_YEAR_RETENTION = 'true';

// Network simulation configuration
process.env.SIMULATE_NIGER_2G_CONDITIONS = global.NIGER_TEST_CONFIG.enableNetworkSimulation.toString();
process.env.NIGER_BASE_LATENCY = '800'; // 800ms for 2G
process.env.NIGER_PACKET_LOSS_RATE = '0.03'; // 3% packet loss

// Cultural simulation configuration
process.env.SIMULATE_PRAYER_TIMES = global.NIGER_TEST_CONFIG.enableCulturalSimulation.toString();
process.env.ISLAMIC_CALENDAR_INTEGRATION = global.NIGER_TEST_CONFIG.enableCulturalSimulation.toString();
process.env.CULTURAL_EVENT_AWARENESS = global.NIGER_TEST_CONFIG.enableCulturalSimulation.toString();

console.log('🇳🇪🧪 Niger Healthcare Platform Jest setup completed');
console.log(`⚙️ Network simulation: ${global.NIGER_TEST_CONFIG.enableNetworkSimulation ? 'enabled' : 'disabled'}`);
console.log(`🕌 Cultural simulation: ${global.NIGER_TEST_CONFIG.enableCulturalSimulation ? 'enabled' : 'disabled'}`);
console.log(`🌍 Timezone: ${global.NIGER_TEST_CONFIG.defaultTimezone}`);
console.log(`🗣️ Languages: ${global.NIGER_TEST_CONFIG.supportedLanguages.join(', ')}`);

// Export utility functions for tests
global.testUtils = {
  // Create test phone numbers for different regions
  createNigerPhoneNumber: (region = 'niamey', operator = 'orange') => {
    const prefixes = {
      niamey: { orange: '22770', airtel: '22780', moov: '22790' },
      maradi: { orange: '22771', airtel: '22781', moov: '22791' },
      zinder: { orange: '22772', airtel: '22782', moov: '22792' },
      tahoua: { orange: '22773', airtel: '22783', moov: '22793' },
      agadez: { orange: '22774', airtel: '22784', moov: '22794' }
    };

    const prefix = prefixes[region]?.[operator] || prefixes.niamey.orange;
    const suffix = Math.floor(Math.random() * 999999).toString().padStart(6, '0');
    return `${prefix}${suffix}`;
  },

  // Create test payment amounts in XOF
  createTestAmount: (type = 'consultation') => {
    const amounts = {
      consultation: 1000,    // 1000 XOF (~$1.67)
      vaccination: 500,      // 500 XOF (~$0.83)
      medication: 2000,      // 2000 XOF (~$3.33)
      surgery: 50000,        // 50000 XOF (~$83.33)
      emergency: 5000        // 5000 XOF (~$8.33)
    };
    return amounts[type] || amounts.consultation;
  },

  // Create test messages in supported languages
  createTestMessage: (key, language = 'french') => {
    const messages = {
      appointment_confirmation: {
        french: 'Votre rendez-vous est confirmé pour demain à 9h00.',
        hausa: 'Alwalan ku ya tabbata don gobe da karfe 9:00.'
      },
      payment_success: {
        french: 'Paiement réussi. Merci!',
        hausa: 'Biyan kuɗi ya yi nasara. Na gode!'
      },
      appointment_reminder: {
        french: 'Rappel: Votre rendez-vous est dans 1 heure.',
        hausa: 'Tunawa: Alwalan ku ya rage sa\'a ɗaya.'
      }
    };

    return messages[key]?.[language] || messages[key]?.french || 'Test message';
  },

  // Simulate Niger network conditions
  simulateNigerNetwork: async (condition = 'normal') => {
    const delays = {
      excellent: 200,
      good: 500,
      normal: 800,
      poor: 1500,
      very_poor: 3000
    };

    const delay = delays[condition] || delays.normal;
    await new Promise(resolve => setTimeout(resolve, delay));
  },

  // Check if current time respects prayer schedule
  isRespectfulTime: () => {
    const now = new Date();
    const hour = now.getHours();

    // Approximate prayer times for Niamey (varies by season)
    const prayerHours = [5, 12, 15, 18, 19]; // Fajr, Dhuhr, Asr, Maghrib, Isha

    // Avoid sending during prayer times (±30 minutes)
    return !prayerHours.some(prayerHour =>
      Math.abs(hour - prayerHour) < 0.5
    );
  }
};

// Custom Jest matchers will be loaded in separate file
console.log('🔧 Global test utilities loaded and ready');