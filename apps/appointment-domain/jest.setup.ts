/**
 * Jest Setup for SahaCare Appointment Domain Service Tests
 * 
 * Global test configuration for healthcare compliance testing
 * with Niger network simulation and performance monitoring.
 * 
 * @fileoverview Jest setup file for appointment domain tests
 * @version 1.0.0
 * @since 2025-08-31
 */

// Import required testing utilities
import 'jest-extended';

// Set timezone for consistent testing (Niger timezone)
process.env.TZ = 'Africa/Niamey';

// Set test environment variables
process.env.NODE_ENV = 'test';
process.env.DATABASE_URL = 'postgresql://test:test@localhost:5432/sahacare_test';
process.env.REDIS_URL = 'redis://localhost:6379/1';
process.env.DEFAULT_TIMEZONE = 'Africa/Niamey';
process.env.DEFAULT_LANGUAGE = 'french';
process.env.SUPPORTED_LANGUAGES = 'hausa,french';

// Mock external services for testing
process.env.USE_MOCK_AIRTEL_MONEY = 'true';
process.env.USE_MOCK_MOOV_MONEY = 'true';
process.env.USE_MOCK_SMS_GATEWAY = 'true';
process.env.USE_MOCK_USSD_GATEWAY = 'true';

// Healthcare compliance settings
process.env.ENABLE_AUDIT_LOGGING = 'true';
process.env.LOG_LEVEL = 'error'; // Reduce noise in tests
process.env.ENCRYPTION_KEY = 'test_32_character_encryption_key_';

// Performance testing configuration
process.env.USSD_RESPONSE_THRESHOLD_MS = '2000';
process.env.CACHE_DEFAULT_TTL = '300'; // Shorter for tests

// Disable cache warming during tests
process.env.WARM_CACHE_ON_STARTUP = 'false';

// Global test utilities
declare global {
    namespace jest {
        interface Matchers<R> {
            toBeValidNigerPhoneNumber(): R;
            toBeWithinPerformanceThreshold(thresholdMs: number): R;
            toContainHealthcareCompliantFields(): R;
        }
    }
}

// Custom matchers for Niger healthcare testing
expect.extend({
    /**
     * Validates Niger phone number format
     */
    toBeValidNigerPhoneNumber(received: string) {
        const nigerPhoneRegex = /^\+?227[0-9]{8}$/;
        const pass = nigerPhoneRegex.test(received);
        
        return {
            message: () =>
                pass
                    ? `Expected ${received} not to be a valid Niger phone number`
                    : `Expected ${received} to be a valid Niger phone number (+227XXXXXXXX)`,
            pass
        };
    },

    /**
     * Validates response time meets USSD performance requirements
     */
    toBeWithinPerformanceThreshold(received: number, thresholdMs: number) {
        const pass = received <= thresholdMs;
        
        return {
            message: () =>
                pass
                    ? `Expected ${received}ms to exceed ${thresholdMs}ms threshold`
                    : `Expected ${received}ms to be within ${thresholdMs}ms threshold for USSD performance`,
            pass
        };
    },

    /**
     * Validates healthcare compliance fields are present
     */
    toContainHealthcareCompliantFields(received: object) {
        const requiredFields = ['createdAt', 'updatedAt'];
        const auditFields = ['createdBy', 'updatedBy'];
        
        const hasRequiredFields = requiredFields.every(field => 
            received.hasOwnProperty(field)
        );
        
        const hasAuditTrail = auditFields.some(field => 
            received.hasOwnProperty(field)
        );
        
        const pass = hasRequiredFields && hasAuditTrail;
        
        return {
            message: () =>
                pass
                    ? `Expected object not to contain healthcare compliance fields`
                    : `Expected object to contain healthcare compliance fields: ${[...requiredFields, ...auditFields].join(', ')}`,
            pass
        };
    }
});

// Global beforeAll setup
beforeAll(async () => {
    // Initialize test logging
    console.log('🧪 Starting SahaCare Appointment Domain Tests');
    console.log(`📍 Timezone: ${process.env.TZ}`);
    console.log(`🌍 Languages: ${process.env.SUPPORTED_LANGUAGES}`);
    console.log(`⚡ USSD Threshold: ${process.env.USSD_RESPONSE_THRESHOLD_MS}ms`);
    console.log('');
});

// Global afterAll cleanup
afterAll(async () => {
    console.log('✅ SahaCare Appointment Domain Tests Completed');
    console.log('');
});

// Global beforeEach setup
beforeEach(() => {
    // Reset Date mocking for consistent testing
    jest.useRealTimers();
    
    // Set consistent test date (Niger timezone)
    const testDate = new Date('2025-09-01T08:00:00.000Z'); // 8 AM UTC = 9 AM WAT (Niger)
    jest.setSystemTime(testDate);
});

// Global afterEach cleanup
afterEach(() => {
    // Clear all mocks to prevent test pollution
    jest.clearAllMocks();
    
    // Reset timers
    jest.useRealTimers();
});

// Mock console methods for cleaner test output
const originalConsoleError = console.error;
const originalConsoleWarn = console.warn;

beforeEach(() => {
    // Only show errors/warnings in verbose mode
    if (!process.argv.includes('--verbose')) {
        console.error = jest.fn();
        console.warn = jest.fn();
    }
});

afterEach(() => {
    // Restore original console methods
    console.error = originalConsoleError;
    console.warn = originalConsoleWarn;
});

// Unhandled promise rejection handling for tests
process.on('unhandledRejection', (reason, promise) => {
    console.error('Unhandled Rejection at:', promise, 'reason:', reason);
    // Don't exit in tests, but log the issue
});

// Healthcare compliance test helpers
export const testHelpers = {
    /**
     * Creates mock patient data for testing
     */
    createMockPatient: (overrides = {}) => ({
        id: '550e8400-e29b-41d4-a716-446655440001',
        phoneNumber: '+22790123456',
        firstName: 'Aisha',
        lastName: 'Ibrahim',
        dateOfBirth: '1990-01-15',
        preferredLanguage: 'hausa' as const,
        status: 'active' as const,
        dataRetentionConsent: true,
        createdAt: new Date('2025-08-31T10:00:00Z'),
        updatedAt: new Date('2025-08-31T10:00:00Z'),
        ...overrides
    }),

    /**
     * Creates mock appointment data for testing
     */
    createMockAppointment: (overrides = {}) => ({
        id: '550e8400-e29b-41d4-a716-446655440003',
        patientId: '550e8400-e29b-41d4-a716-446655440001',
        clinicId: '550e8400-e29b-41d4-a716-446655440002',
        appointmentDate: '2025-09-15',
        timeSlot: '09:00',
        appointmentType: 'consultation' as const,
        status: 'scheduled' as const,
        reasonForVisit: 'Routine checkup',
        preferredLanguage: 'hausa' as const,
        bookingReference: 'SAH-20250915-001',
        createdAt: new Date('2025-08-31T10:00:00Z'),
        updatedAt: new Date('2025-08-31T10:00:00Z'),
        ...overrides
    }),

    /**
     * Creates mock SlotSnapshot availability data
     */
    createMockAvailability: (overrides = {}) => ({
        clinicId: '550e8400-e29b-41d4-a716-446655440002',
        date: '2025-09-15',
        availableSlots: ['09:00', '10:00', '11:00'],
        bookedSlots: ['14:00'],
        totalSlots: 4,
        version: 1,
        cachedAt: new Date().toISOString(),
        ...overrides
    }),

    /**
     * Simulates Niger 2G network latency
     */
    simulateNetworkLatency: (ms = 500) => 
        new Promise(resolve => setTimeout(resolve, ms)),

    /**
     * Validates healthcare audit trail
     */
    expectHealthcareAuditTrail: (object: any) => {
        expect(object).toHaveProperty('createdAt');
        expect(object).toHaveProperty('updatedAt');
        expect(object.createdAt).toBeInstanceOf(Date);
        expect(object.updatedAt).toBeInstanceOf(Date);
    },

    /**
     * Validates Niger phone number
     */
    expectValidNigerPhoneNumber: (phoneNumber: string) => {
        expect(phoneNumber).toBeValidNigerPhoneNumber();
    },

    /**
     * Validates USSD performance requirement
     */
    expectUSSDPerformance: (responseTimeMs: number) => {
        expect(responseTimeMs).toBeWithinPerformanceThreshold(2000);
    }
};