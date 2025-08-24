/**
 * Jest environment variable setup for SahaCare Niger Healthcare Platform.
 * 
 * Defines test environment variables for Niger healthcare compliance,
 * mobile money testing, USSD simulation, and bilingual content validation.
 * 
 * @fileoverview Jest environment configuration for Niger healthcare testing
 * @version 1.0.0
 * @since 2025-08-23
 */

// Core application environment
process.env.NODE_ENV = 'test';
process.env.LOG_LEVEL = 'error';
process.env.APP_VERSION = '1.0.0-test';

// Niger-specific configuration
process.env.DEFAULT_LANGUAGE = 'french';
process.env.SUPPORTED_LANGUAGES = 'hausa,french';
process.env.DEFAULT_TIMEZONE = 'Africa/Niamey';
process.env.ENABLE_CULTURAL_CALENDAR = 'true';
process.env.ENABLE_RTL_SUPPORT = 'false';

// Database configuration for testing
process.env.DATABASE_URL = 'postgresql://sahacare_test:test_password@localhost:5432/sahacare_test';
process.env.DATABASE_HOST = 'localhost';
process.env.DATABASE_PORT = '5432';
process.env.DATABASE_NAME = 'sahacare_test';
process.env.DATABASE_USER = 'sahacare_test';
process.env.DATABASE_PASSWORD = 'test_password';

// Redis configuration for testing
process.env.REDIS_URL = 'redis://localhost:6379/1';
process.env.REDIS_HOST = 'localhost';
process.env.REDIS_PORT = '6379';
process.env.REDIS_DB = '1';

// Mock mobile money providers
process.env.USE_MOCK_AIRTEL_MONEY = 'true';
process.env.USE_MOCK_MOOV_MONEY = 'true';
process.env.USE_MOCK_SMS_GATEWAY = 'true';
process.env.USE_MOCK_USSD_GATEWAY = 'true';

// Airtel Money test configuration
process.env.AIRTEL_MONEY_CLIENT_ID = 'test-airtel-client-id';
process.env.AIRTEL_MONEY_CLIENT_SECRET = 'test-airtel-client-secret';
process.env.AIRTEL_MONEY_API_URL = 'https://mock-airtel-api.test/merchant/v1';
process.env.AIRTEL_MONEY_WEBHOOK_SECRET = 'test-airtel-webhook-secret';
process.env.AIRTEL_MONEY_MERCHANT_ID = 'TEST-MERCHANT-001';
process.env.AIRTEL_MONEY_COUNTRY_CODE = 'NE';
process.env.AIRTEL_MONEY_CURRENCY = 'XOF';

// Moov Money test configuration
process.env.MOOV_MONEY_API_KEY = 'test-moov-api-key';
process.env.MOOV_MONEY_API_SECRET = 'test-moov-api-secret';
process.env.MOOV_MONEY_API_URL = 'https://mock-moov-api.test/v1';
process.env.MOOV_MONEY_WEBHOOK_SECRET = 'test-moov-webhook-secret';

// SMS Gateway test configuration
process.env.SMS_GATEWAY_API_URL = 'https://mock-sms-api.test/v1';
process.env.SMS_GATEWAY_API_KEY = 'test-sms-api-key';
process.env.SMS_GATEWAY_SENDER_ID = 'SAHACARE';

// USSD Gateway test configuration
process.env.USSD_GATEWAY_URL = 'https://mock-ussd-api.test/v1';
process.env.USSD_GATEWAY_API_KEY = 'test-ussd-api-key';
process.env.USSD_SHORTCODE = '*99#';
process.env.USSD_SESSION_TIMEOUT = '45000';

// Application service ports for testing
process.env.COMMUNICATION_DOMAIN_PORT = '13002';
process.env.APPOINTMENT_DOMAIN_PORT = '13003';
process.env.PAYMENT_DOMAIN_PORT = '13001';
process.env.CLINIC_INTERFACE_PORT = '13000';
process.env.AUDIT_DOMAIN_PORT = '13004';

// JWT configuration for testing
process.env.JWT_SECRET = 'test-jwt-secret-key-for-healthcare-authentication';
process.env.JWT_EXPIRES_IN = '1h';

// Encryption configuration for testing
process.env.ENCRYPTION_KEY = 'test-encryption-key-32-characters';

// Healthcare compliance configuration
process.env.ENABLE_AUDIT_LOGGING = 'true';
process.env.DATA_RETENTION_DAYS = '2555'; // 7 years for testing
process.env.PATIENT_DATA_ENCRYPTION = 'true';

// Monitoring configuration for testing
process.env.ENABLE_MONITORING = 'false';
process.env.METRICS_PORT = '19090';

// Niger cultural calendar configuration
process.env.PRAYER_TIME_API_URL = 'https://mock-prayer-times.test/v1';

// AWS configuration for testing (mocked)
process.env.AWS_REGION = 'af-south-1';
process.env.AWS_ACCESS_KEY_ID = 'test-aws-access-key';
process.env.AWS_SECRET_ACCESS_KEY = 'test-aws-secret-key';
process.env.AWS_S3_BUCKET = 'test-sahacare-documents';

// Test-specific webhook URLs
process.env.PAYMENT_WEBHOOK_BASE_URL = 'http://localhost:13001';
process.env.SMS_WEBHOOK_BASE_URL = 'http://localhost:13002';
process.env.USSD_WEBHOOK_BASE_URL = 'http://localhost:13002';

// Niger phone number validation patterns
process.env.NIGER_PHONE_REGEX = '^\\+227[0-9]{8}$';

// Healthcare appointment configuration
process.env.APPOINTMENT_SLOT_DURATION = '30'; // 30 minutes
process.env.MAX_APPOINTMENTS_PER_DAY = '48'; // 24 hours / 30 minutes
process.env.APPOINTMENT_CONFIRMATION_TIMEOUT = '900000'; // 15 minutes

// Payment configuration
process.env.PAYMENT_EXPIRATION_MINUTES = '15';
process.env.PLATFORM_FEE_PERCENTAGE = '5';
process.env.MOBILE_MONEY_FEE_PERCENTAGE = '5';
process.env.MIN_PAYMENT_AMOUNT_XOF = '10000'; // 100 XOF in cents
process.env.MAX_PAYMENT_AMOUNT_XOF = '10000000'; // 100,000 XOF in cents

// Test data seeding configuration
process.env.SEED_TEST_PATIENTS = '10';
process.env.SEED_TEST_CLINICS = '3';
process.env.SEED_TEST_APPOINTMENTS = '20';

// Performance testing configuration for Niger 2G networks
process.env.SIMULATE_2G_LATENCY = 'true';
process.env.MIN_2G_DELAY_MS = '1000';
process.env.MAX_2G_DELAY_MS = '3000';
process.env.NETWORK_TIMEOUT_MS = '30000';
process.env.RETRY_ATTEMPTS = '3';

// Bilingual content testing
process.env.TEST_HAUSA_CONTENT = 'true';
process.env.TEST_FRENCH_CONTENT = 'true';
process.env.VALIDATE_TRANSLATIONS = 'true';

// Healthcare compliance testing
process.env.TEST_HIPAA_COMPLIANCE = 'true';
process.env.TEST_NIGER_HEALTHCARE_COMPLIANCE = 'true';
process.env.TEST_MOBILE_MONEY_COMPLIANCE = 'true';
process.env.TEST_AUDIT_TRAIL_GENERATION = 'true';

// Error simulation for resilience testing
process.env.SIMULATE_NETWORK_ERRORS = 'true';
process.env.SIMULATE_PAYMENT_FAILURES = 'true';
process.env.SIMULATE_SMS_DELIVERY_FAILURES = 'true';
process.env.SIMULATE_DATABASE_ERRORS = 'true';

console.log('Jest test environment configured for Niger Healthcare Platform testing');
console.log(`- Language support: ${process.env.SUPPORTED_LANGUAGES}`);
console.log(`- Mobile money mocking: ${process.env.USE_MOCK_AIRTEL_MONEY}`);
console.log(`- Network simulation: ${process.env.SIMULATE_2G_LATENCY}`);
console.log(`- Healthcare compliance testing: ${process.env.TEST_NIGER_HEALTHCARE_COMPLIANCE}`);