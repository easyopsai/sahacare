# Development Workflow

Define the development setup and workflow for the SahaCare fullstack application optimized for Niger's infrastructure simulation and healthcare compliance testing.

## **Local Development Setup**

### **Prerequisites**

```bash
# System requirements for SahaCare development
node --version  # Node.js 20 LTS required
npm --version   # npm 10+ required
docker --version # Docker 24+ for service containers
postgresql --version # PostgreSQL 15+ for local development

# Niger-specific development tools
npm install -g @kayvan/markdown-tree-parser  # Already installed for PRD sharding
npm install -g nx  # Nx CLI for monorepo management
npm install -g @playwright/test  # E2E testing for clinic workflows

# Install Redis for local development (SlotSnapshot caching)
# Windows (using Chocolatey)
choco install redis-64

# Verify Redis installation
redis-cli ping  # Should return PONG
```

### **Initial Setup**

```bash
# Clone and setup SahaCare monorepo
git clone https://github.com/sahacare/sahacare-platform.git
cd sahacare-platform

# Install all dependencies across monorepo
npm install

# Setup local environment files
cp .env.example .env.local
cp apps/communication-domain/.env.example apps/communication-domain/.env.local  
cp apps/appointment-domain/.env.example apps/appointment-domain/.env.local
cp apps/payment-domain/.env.example apps/payment-domain/.env.local
cp apps/clinic-interface/.env.example apps/clinic-interface/.env.local
cp apps/audit-domain/.env.example apps/audit-domain/.env.local

# Initialize local PostgreSQL database
npm run db:setup

# Run database migrations and seed test data
npm run db:migrate
npm run db:seed

# Build shared packages
npm run build:shared

# Verify setup by running health checks
npm run health-check
```

### **Development Commands**

```bash
# Start all services in development mode (recommended)
npm run dev

# Individual service development commands

# Start Communication Domain (USSD + SMS + Localization)
npm run dev:communication

# Start Appointment Domain (Appointments + Patients + Medical)  
npm run dev:appointments

# Start Payment Domain (Mobile Money Integration)
npm run dev:payments

# Start Clinic Interface (React PWA Dashboard)
npm run dev:clinic

# Start Audit Domain (Compliance Logging)
npm run dev:audit

# Background services for development
npm run dev:redis      # Start Redis for caching
npm run dev:postgres   # Start PostgreSQL database

# Niger-specific testing services
npm run dev:ussd-simulator    # Mock USSD gateway for testing
npm run dev:sms-simulator     # Mock SMS gateway
npm run dev:payment-mocks     # Mock Airtel Money/Moov Money APIs

# Testing commands
npm run test           # Run all unit tests
npm run test:integration # Integration tests with mocked APIs
npm run test:e2e       # End-to-end tests with Playwright
npm run test:ussd      # USSD flow testing with simulator

# Code quality and linting
npm run lint           # ESLint across all services
npm run lint:fix       # Auto-fix linting issues
npm run type-check     # TypeScript compilation check
npm run format         # Prettier code formatting

# Database management
npm run db:migrate     # Run pending migrations
npm run db:rollback    # Rollback last migration
npm run db:seed        # Seed test data for development
npm run db:reset       # Reset database to clean state
```

## **Environment Configuration**

### **Required Environment Variables**

**Root Environment (.env.local):**
```bash
# Development environment configuration
NODE_ENV=development
LOG_LEVEL=debug

# Database connection (shared across appointment/audit domains)
DATABASE_URL=postgresql://sahacare:dev_password@localhost:5432/sahacare_dev

# Redis connection (shared across communication/appointment domains)  
REDIS_URL=redis://localhost:6379

# Niger development settings
NIGER_TIMEZONE=Africa/Niamey
DEFAULT_LANGUAGE=hausa
CULTURAL_CALENDAR_ENABLED=true

# Development security
JWT_SECRET=dev_jwt_secret_change_in_production
ENCRYPTION_KEY=dev_encryption_key_32_chars_long

# Monitoring and logging
ENABLE_DEBUG_LOGGING=true
PERFORMANCE_MONITORING=development
```

**Communication Domain (.env.local):**
```bash
# USSD Gateway configuration (development mocks)
USSD_GATEWAY_URL=http://localhost:3001/mock-ussd
USSD_SHORTCODE=*99#
USSD_SESSION_TIMEOUT=45000  # 45 seconds for Niger telecom

# SMS Gateway configuration (development mocks)
SMS_GATEWAY_URL=http://localhost:3002/mock-sms
SMS_GATEWAY_API_KEY=dev_sms_api_key
SMS_RATE_LIMIT=10  # SMS per minute for development

# Translation service
TRANSLATION_CACHE_TTL=3600
HAUSA_DICTIONARY_PATH=./packages/localization/src/translations/hausa/
FRENCH_DICTIONARY_PATH=./packages/localization/src/translations/french/

# Cultural calendar settings
ISLAMIC_CALENDAR_ENABLED=true
PRAYER_TIME_BUFFER_MINUTES=30
RAMADAN_SMS_RESTRICTIONS=true
```

**Appointment Domain (.env.local):**
```bash
# SlotSnapshot caching configuration
SLOT_CACHE_TTL=300  # 5 minutes for development
SLOT_VERSION_CONFLICT_RETRIES=3
APPOINTMENT_BOOKING_TIMEOUT=30000

# Medical profile compliance
MEDICAL_DATA_ENCRYPTION=AES-256-GCM
AUDIT_LOG_RETENTION_DAYS=2555  # 7 years for Niger healthcare compliance
PATIENT_CONSENT_REQUIRED=true

# Fuzzy search configuration
PATIENT_SEARCH_THRESHOLD=0.3
SEARCH_RESULTS_LIMIT=10
```

**Payment Domain (.env.local):**
```bash
# Airtel Money API (sandbox)
AIRTEL_MONEY_BASE_URL=https://openapiuat.airtel.africa/mfs/sma/v1
AIRTEL_MONEY_CLIENT_ID=dev_airtel_client_id
AIRTEL_MONEY_CLIENT_SECRET=dev_airtel_client_secret
AIRTEL_MONEY_WEBHOOK_SECRET=dev_airtel_webhook_secret

# Moov Money API (sandbox)
MOOV_MONEY_BASE_URL=https://sandbox-api.moovmoney.ne/v2
MOOV_MONEY_API_KEY=dev_moov_api_key
MOOV_MONEY_WEBHOOK_SECRET=dev_moov_webhook_secret

# Payment processing
PRE_AUTH_EXPIRY_HOURS=48
PAYMENT_RETRY_ATTEMPTS=3
DISPUTE_RESOLUTION_TIMEOUT_DAYS=7

# Central Bank Niger compliance (mock)
BCEAO_COMPLIANCE_URL=http://localhost:3003/mock-compliance
BCEAO_REPORTING_ENABLED=false  # Disable for development
TRANSACTION_REPORTING_THRESHOLD=50000  # CFA
```

**Clinic Interface (.env.local):**
```bash
# PWA configuration
VITE_APP_NAME=SahaCare Clinic Dashboard
VITE_APP_VERSION=1.0.0
VITE_PWA_ENABLED=true
VITE_OFFLINE_SUPPORT=true

# API endpoints
VITE_APPOINTMENT_API_URL=http://localhost:3100
VITE_PATIENT_API_URL=http://localhost:3100
VITE_PAYMENT_API_URL=http://localhost:3200

# Clinic-specific settings
VITE_LARGE_BUTTON_MODE=true
VITE_OFFLINE_CACHE_SIZE=100  # Number of appointments to cache
VITE_SYNC_INTERVAL_SECONDS=30
VITE_PRINT_SERVER_URL=http://localhost:8080  # Local printer service

# Performance optimization
VITE_BUNDLE_SIZE_LIMIT=500kb  # For 2G network optimization
VITE_IMAGE_OPTIMIZATION=true
```

**Audit Domain (.env.local):**
```bash
# Audit logging configuration
AUDIT_LOG_LEVEL=debug
AUDIT_RETENTION_POLICY=7_years
AUDIT_COMPRESSION_ENABLED=true

# Compliance reporting
COMPLIANCE_REPORT_SCHEDULE=daily
HEALTHCARE_AUDIT_ENABLED=true
FINANCIAL_AUDIT_ENABLED=true

# Alert thresholds
FAILED_LOGIN_THRESHOLD=5
PATIENT_ACCESS_ANOMALY_THRESHOLD=10
PAYMENT_FAILURE_ALERT_THRESHOLD=3
```

## **Niger-Specific Development Tools**

### **USSD Session Simulator**

```bash
# Start USSD simulator for local testing
npm run dev:ussd-simulator

# Test USSD appointment booking flow
curl -X POST http://localhost:3001/mock-ussd/session \
  -H "Content-Type: application/json" \
  -d '{
    "phoneNumber": "+22770123456",
    "shortcode": "*99#",
    "sessionId": "test_session_001"
  }'

# Simulate user responses
curl -X POST http://localhost:3001/mock-ussd/session/test_session_001/response \
  -H "Content-Type: application/json" \
  -d '{
    "userInput": "1",
    "phoneNumber": "+22770123456"
  }'
```

### **Mobile Money Payment Mocking**

```bash
# Start payment gateway mocks
npm run dev:payment-mocks

# Test Airtel Money pre-authorization
curl -X POST http://localhost:3003/mock-airtel/authorize \
  -H "Content-Type: application/json" \
  -d '{
    "phoneNumber": "+22770123456",
    "amount": 2000,
    "currency": "XOF",
    "description": "Appointment deposit"
  }'

# Test Moov Money integration
curl -X POST http://localhost:3004/mock-moov/preauth \
  -H "Content-Type: application/json" \
  -d '{
    "phoneNumber": "+22770123456", 
    "amount": 2000,
    "reference": "appointment_123"
  }'
```

### **Cultural Calendar Testing**

```bash
# Test prayer time calculations
npm run test:prayer-times

# Test Ramadan SMS scheduling restrictions
npm run test:cultural-calendar

# Simulate Islamic calendar date calculations
node scripts/test-cultural-calendar.js --date="2024-03-15" --location="Niamey"
```

## **Development Workflow Best Practices**

### **Code Development Cycle**

1. **Feature Development:**
   ```bash
   # Create feature branch
   git checkout -b feature/ussd-session-recovery
   
   # Start relevant services for feature
   npm run dev:communication
   npm run dev:ussd-simulator
   
   # Implement feature with tests
   npm run test:watch -- --testPathPattern=ussd
   
   # Lint and type-check
   npm run lint:fix
   npm run type-check
   ```

2. **Testing Workflow:**
   ```bash
   # Unit tests during development
   npm run test:watch
   
   # Integration tests with mocked APIs
   npm run test:integration:communication
   npm run test:integration:payments
   
   # End-to-end testing with full system
   npm run test:e2e:appointment-booking
   npm run test:e2e:clinic-dashboard
   ```

3. **Pre-commit Validation:**
   ```bash
   # Run complete validation suite
   npm run pre-commit
   # This runs: lint, type-check, unit tests, integration tests
   
   # Healthcare compliance validation
   npm run validate:healthcare-compliance
   
   # Niger-specific validation
   npm run validate:cultural-requirements
   npm run validate:ussd-performance
   ```

### **Debugging and Troubleshooting**

```bash
# Enable debug logging for specific services
DEBUG=communication:* npm run dev:communication
DEBUG=appointment:* npm run dev:appointments  
DEBUG=payment:* npm run dev:payments

# Database query debugging
DEBUG=db:* npm run dev

# USSD session debugging
DEBUG=ussd:* npm run dev:ussd-simulator

# Monitor Redis cache for SlotSnapshot debugging
redis-cli monitor

# Health check for all services
npm run health-check:detailed

# Performance profiling for USSD response times
npm run profile:ussd-performance
```

### **Niger Network Simulation**

```bash
# Simulate 2G network conditions for clinic dashboard
npm run dev:network-throttle

# Test USSD timeout scenarios
npm run test:ussd-timeouts

# Simulate power outage scenarios
npm run test:offline-mode

# Test SMS delivery delays
npm run test:sms-congestion
```

**Development Environment Health Checks:**
- **USSD Response Time**: <2s for all simulated interactions
- **Mobile Money Mock**: 100% success rate for pre-auth/capture flows
- **Database Query Performance**: <50ms for appointment availability queries
- **PWA Offline Mode**: Successful sync after network restoration
- **Cultural Calendar**: Accurate prayer time calculations for Niamey timezone

**Detailed Rationale**: This development workflow section provides comprehensive setup instructions specifically tailored for SahaCare's unique requirements. The Niger-specific tooling (USSD simulator, cultural calendar testing, network throttling) enables developers to build and test the system under realistic conditions. The environment configuration ensures proper isolation between services while maintaining the shared data layer essential for healthcare workflows. The workflow emphasizes healthcare compliance validation and cultural requirements testing throughout the development cycle.
