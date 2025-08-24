# SahaCare Niger Healthcare Platform

**Comprehensive healthcare appointment booking system for Niger with USSD, mobile money, and bilingual support**

## 🏥 Project Overview

SahaCare is a comprehensive healthcare platform designed specifically for Niger's unique infrastructure and cultural requirements. The system enables patients to book appointments using USSD (*99#), receive bilingual SMS confirmations, and pay through mobile money (Airtel Money & Moov Money), while clinics manage appointments through an offline-first dashboard.

### 🎯 Key Features

- **USSD Appointment Booking** - *99# shortcode for 2G network compatibility
- **Bilingual Support** - Native Hausa and French language support
- **Mobile Money Integration** - Airtel Money and Moov Money payment processing
- **Cultural Calendar Optimization** - Respects prayer times and Islamic holidays
- **Offline-First Clinic Dashboard** - PWA with offline functionality
- **Healthcare Compliance** - Niger healthcare regulations and 7-year audit trails
- **2G Network Optimization** - Sub-2 second response times on slow networks

### 🌍 Niger-Specific Optimizations

- **Network Conditions**: Optimized for 2G networks with aggressive retry logic
- **Cultural Respect**: Prayer time awareness and Islamic calendar integration
- **Language Support**: Hausa lingua franca with French official language support
- **Regional Adaptation**: Different regions (Niamey, Maradi, Zinder, etc.) support
- **Telecom Integration**: Niger-specific telecom operator integration

## 🚀 Quick Start

### Prerequisites

- **Node.js 20 LTS** (exact version required for Niger telecom compatibility)
- **PostgreSQL 15+** (healthcare compliance and ACID transactions)
- **Redis 7.0+** (sub-millisecond SlotSnapshot caching)
- **Docker** (optional, for containerized development)

### Installation

```bash
# Clone the repository
git clone https://github.com/sahacare/niger-healthcare-platform.git
cd sahacare

# Install dependencies
npm install

# Setup environment variables
cp .env.example .env
# Edit .env with your configuration

# Initialize database
npm run db:setup
npm run db:migrate
npm run db:seed

# Start all services
npm run dev

# Or start services individually
npm run start:communication  # USSD/SMS service (port 3002)
npm run start:appointment    # Appointment service (port 3003) 
npm run start:payment        # Payment service (port 3001)
npm run start:clinic         # Clinic dashboard (port 3000)
npm run start:audit          # Audit service (port 3004)
```

### Health Check

Once running, verify the system:

```bash
# Check system health
npm run health-check

# Test USSD simulator (development)
curl -X POST http://localhost:3002/ussd/simulate \
  -H "Content-Type: application/json" \
  -d '{"phoneNumber": "+22770123456", "text": "*99#"}'

# Expected response: "SahaCare Health Check: System OK"
```

## 🏗️ Architecture

### Microservices Architecture

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│ Communication   │    │ Appointment     │    │ Payment         │
│ Domain          │    │ Domain          │    │ Domain          │
│ (USSD/SMS)      │    │ (Booking)       │    │ (Mobile Money)  │
└─────────────────┘    └─────────────────┘    └─────────────────┘
         │                       │                       │
         └───────────────────────┼───────────────────────┘
                                 │
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│ Clinic          │    │ Shared Types    │    │ Audit           │
│ Interface       │    │ & Utilities     │    │ Domain          │
│ (PWA Dashboard) │    │ (Common Logic)  │    │ (Compliance)    │
└─────────────────┘    └─────────────────┘    └─────────────────┘
```

### Technology Stack

| Component | Technology | Version | Purpose |
|-----------|------------|---------|---------|
| **Backend** | Node.js + Express | 20 LTS / 4.18+ | USSD gateway, API services |
| **Frontend** | React + TypeScript | 18.2+ / 5.3+ | Clinic dashboard PWA |
| **Database** | PostgreSQL | 15+ | Healthcare data with ACID compliance |
| **Cache** | Redis | 7.0+ | SlotSnapshot sub-2s performance |
| **State Management** | Zustand | 4.4+ | Lightweight offline-first state |
| **Testing** | Jest + Vitest + Playwright | Latest | Unit, integration, E2E testing |
| **Build** | Nx + Vite | 19.5+ / 5.0+ | Monorepo management, fast builds |

### External Integrations

- **Niger Telecom USSD Gateway** - *99# shortcode integration
- **Orange Niger SMS Gateway** - Bilingual SMS delivery
- **Airtel Money Niger** - Mobile money payment processing
- **Moov Money Niger** - Alternative mobile money provider
- **Islamic Calendar API** - Prayer times and cultural events
- **AWS Nigeria** - Production infrastructure with data residency

## 📁 Project Structure

```
sahacare/
├── apps/                           # Application services
│   ├── communication-domain/       # USSD + SMS service
│   ├── appointment-domain/         # Appointment booking logic
│   ├── payment-domain/            # Mobile money integration
│   ├── clinic-interface/          # React PWA dashboard
│   └── audit-domain/              # Compliance logging
├── packages/                      # Shared libraries
│   ├── shared-types/              # TypeScript interfaces
│   ├── database/                  # DB migrations & utilities
│   ├── localization/              # Hausa/French translations
│   ├── monitoring/                # Niger-specific metrics
│   └── testing/                   # Shared test utilities
├── infrastructure/               # Infrastructure as Code
│   ├── aws-cdk/                 # AWS deployment (Lagos region)
│   ├── local-niger/             # Local Niger server configs
│   └── monitoring/              # Grafana dashboards
├── scripts/                     # Build and deployment
└── docs/                       # Documentation
    ├── api/                    # API specifications
    ├── architecture/           # System architecture
    └── stories/               # Development stories
```

## 🔧 Development Workflow

### Available Scripts

```bash
# Development
npm run dev                 # Start all services in development
npm run build              # Build all services
npm run test               # Run all tests
npm run lint               # Lint all code
npm run typecheck          # TypeScript compilation check

# Database
npm run db:migrate         # Run database migrations
npm run db:seed           # Seed development data
npm run db:reset          # Reset database (development only)

# Individual Services
npm run start:communication  # USSD/SMS service
npm run start:appointment    # Appointment service
npm run start:payment        # Payment service
npm run start:clinic         # Clinic dashboard
npm run start:audit          # Audit service

# Testing
npm run test:unit           # Unit tests only
npm run test:integration    # Integration tests with mock services
npm run test:e2e           # End-to-end tests with Playwright

# Deployment
npm run deploy:niger       # Deploy to local Niger servers
npm run deploy:aws         # Deploy to AWS (production)

# Utilities
npm run health-check       # Verify all services are healthy
npm run credentials:validate # Validate external service credentials
```

### Development Environment Setup

1. **Clone and Install**
   ```bash
   git clone <repository-url>
   cd sahacare
   npm install
   ```

2. **Database Setup**
   ```bash
   # Start PostgreSQL (if not running)
   sudo service postgresql start
   
   # Create database
   createdb sahacare_dev
   
   # Run migrations
   npm run db:migrate
   npm run db:seed
   ```

3. **Redis Setup**
   ```bash
   # Start Redis (if not running)
   sudo service redis-server start
   
   # Verify Redis connection
   redis-cli ping  # Should return "PONG"
   ```

4. **Environment Configuration**
   ```bash
   cp .env.example .env
   # Edit .env with your local configuration
   # See "Environment Variables" section below
   ```

5. **Start Development**
   ```bash
   npm run dev
   ```

## 🌐 Environment Variables

### Core Configuration

```env
# Application
NODE_ENV=development
LOG_LEVEL=debug
DEFAULT_TIMEZONE=Africa/Niamey
DEFAULT_LANGUAGE=french
SUPPORTED_LANGUAGES=hausa,french

# Database
DATABASE_URL=postgresql://user:password@localhost:5432/sahacare_dev
REDIS_URL=redis://localhost:6379

# Services
COMMUNICATION_DOMAIN_PORT=3002
APPOINTMENT_DOMAIN_PORT=3003
PAYMENT_DOMAIN_PORT=3001
CLINIC_INTERFACE_PORT=3000
AUDIT_DOMAIN_PORT=3004
```

### External Services (Development)

```env
# Use mock services for development
USE_MOCK_AIRTEL_MONEY=true
USE_MOCK_MOOV_MONEY=true
USE_MOCK_SMS_GATEWAY=true
USE_MOCK_USSD_GATEWAY=true

# Production credentials (when ready)
AIRTEL_MONEY_CLIENT_ID=your_client_id
AIRTEL_MONEY_CLIENT_SECRET=your_client_secret
MOOV_MONEY_API_KEY=your_api_key
SMS_GATEWAY_API_KEY=your_sms_api_key
USSD_GATEWAY_API_KEY=your_ussd_api_key
```

### Niger-Specific Settings

```env
# Cultural Calendar
ENABLE_CULTURAL_CALENDAR=true
PRAYER_TIME_API_URL=https://api.aladhan.com/v1
RESPECT_PRAYER_TIMES=true

# Healthcare Compliance
ENABLE_AUDIT_LOGGING=true
DATA_RETENTION_DAYS=2555  # 7 years
PATIENT_DATA_ENCRYPTION=true

# Performance
USSD_RESPONSE_TIMEOUT=2000  # 2 seconds max
SMS_DELIVERY_WINDOW_START=08:00
SMS_DELIVERY_WINDOW_END=20:00
```

## 🧪 Testing

### Test Structure

```
apps/{service}/tests/           # Service-specific tests
├── unit/                      # Unit tests
├── integration/               # Integration tests with mocks
└── fixtures/                  # Test data and utilities

packages/testing/src/          # Shared test utilities
├── fixtures/                  # Common test data
├── mocks/                     # Mock service implementations
└── utils/                     # Test helper functions
```

### Running Tests

```bash
# All tests
npm test

# Specific test types
npm run test:unit              # Fast unit tests
npm run test:integration       # Integration with mock services
npm run test:e2e              # End-to-end user journeys

# Service-specific tests
npm test apps/communication-domain
npm test packages/shared-types

# Watch mode (development)
npm test -- --watch

# Coverage reporting
npm test -- --coverage
```

### Test Categories

- **Unit Tests**: Individual function and component testing
- **Integration Tests**: Service interaction testing with mock external APIs
- **E2E Tests**: Full user journey testing with USSD simulator
- **Performance Tests**: Response time validation for Niger 2G networks
- **Compliance Tests**: Healthcare regulation and audit trail validation

## 🌍 Niger Healthcare Context

### Healthcare Challenges

- **Infrastructure**: Limited internet connectivity, primarily 2G networks
- **Languages**: French (official) vs Hausa (preferred by patients)
- **Payment**: Cash-based economy with growing mobile money adoption
- **Cultural**: Islamic calendar and prayer time considerations
- **Geographic**: Large distances, nomadic populations, regional variations

### Our Solutions

- **USSD Interface**: Works on basic phones with 2G connectivity
- **Offline-First Dashboard**: Clinics can operate without internet
- **Mobile Money**: Reduces cash handling, increases payment convenience
- **Cultural Respect**: Prayer time awareness, Islamic calendar integration
- **Bilingual Support**: Native language preference with official language compliance
- **Regional Adaptation**: Different configurations for different Niger regions

## 🏥 Healthcare Compliance

### Niger Healthcare Regulations

- **Patient Data Protection**: Field-level encryption for sensitive information
- **Audit Requirements**: 7-year retention of all healthcare transactions
- **Consent Management**: Explicit patient consent for data processing and SMS
- **Data Residency**: Patient data must remain within Niger borders
- **Language Requirements**: Healthcare communications in patient's preferred language

### Compliance Implementation

- **Data Encryption**: AES-256 encryption for patient data at rest and in transit
- **Audit Logging**: Complete audit trail for all patient interactions
- **Consent Tracking**: Database records of patient consent with timestamps
- **Geographic Compliance**: AWS Lagos region with Niger data residency agreements
- **Regulatory Reporting**: Automated compliance reports for Niger Ministry of Health

## 📊 Performance Requirements

### Response Time Targets

| Service | Target Response Time | Niger 2G Network |
|---------|---------------------|------------------|
| USSD Session | < 2 seconds | < 3 seconds |
| SMS Delivery | < 30 seconds | < 60 seconds |
| Appointment Booking | < 5 seconds | < 8 seconds |
| Payment Processing | < 10 seconds | < 15 seconds |
| Clinic Dashboard | < 3 seconds | < 5 seconds |

### Scalability Targets

- **Concurrent USSD Sessions**: 1,000+ simultaneous
- **Daily SMS Volume**: 50,000+ messages
- **Monthly Appointments**: 100,000+ bookings
- **Payment Transactions**: 10,000+ daily
- **Clinic Users**: 500+ concurrent dashboard users

## 🔒 Security

### Security Measures

- **Data Encryption**: End-to-end encryption for patient data
- **API Security**: JWT authentication, rate limiting, input validation
- **Network Security**: HTTPS only, certificate pinning for external APIs
- **Access Control**: Role-based permissions, MFA for clinic staff
- **Audit Logging**: Complete security event logging
- **Vulnerability Management**: Regular security scans and dependency updates

### External Service Security

- **Webhook Verification**: HMAC signature verification for all webhooks
- **Credential Rotation**: Automatic rotation of external API credentials
- **Rate Limiting**: Protection against abuse and DDoS attacks
- **Network Isolation**: Services run in isolated network segments
- **Monitoring**: Real-time security event monitoring and alerting

## 🌐 Deployment

### Development Environment

```bash
# Local development with mock services
npm run dev

# Docker development environment
docker-compose up -d
npm run dev
```

### Staging Environment (Niger Local Servers)

```bash
# Deploy to local Niger infrastructure
npm run deploy:niger

# Staging uses real databases but mock external services
# Allows full system testing without affecting production
```

### Production Environment (AWS Lagos + Niger)

```bash
# Deploy to AWS with Niger data compliance
npm run deploy:aws

# Production uses:
# - AWS Lagos region for compute
# - Niger data residency compliance
# - Real external service integrations
# - Complete monitoring and alerting
```

## 📈 Monitoring and Observability

### Key Metrics

- **USSD Performance**: Session response times, timeout rates
- **SMS Delivery**: Delivery rates, failure reasons, cultural optimization effectiveness
- **Payment Success**: Transaction success rates, mobile money provider performance
- **Healthcare KPIs**: Appointment booking rates, patient satisfaction, clinic efficiency
- **System Health**: Service uptime, database performance, cache hit rates

### Monitoring Stack

- **Application Metrics**: Custom metrics for Niger-specific performance indicators
- **Infrastructure Monitoring**: AWS CloudWatch, server resource utilization
- **Log Aggregation**: Structured logging with healthcare compliance categorization
- **Alerting**: PagerDuty integration for critical system alerts
- **Dashboards**: Grafana dashboards for real-time system visibility

## 🤝 Contributing

### Development Guidelines

1. **Code Standards**: Follow established TypeScript and React patterns
2. **Testing**: Minimum 80% test coverage, comprehensive integration tests
3. **Documentation**: JSDoc comments for all public functions and interfaces
4. **Cultural Sensitivity**: Consider Niger cultural context in all features
5. **Performance**: Always consider 2G network constraints

### Pull Request Process

1. Create feature branch from `main`
2. Implement feature with comprehensive tests
3. Update documentation as needed
4. Ensure all tests pass and linting is clean
5. Create pull request with detailed description
6. Code review and approval required
7. Automated deployment to staging environment

### Issue Reporting

- **Bug Reports**: Include Niger network context and reproduction steps
- **Feature Requests**: Consider cultural and infrastructure constraints
- **Performance Issues**: Include network conditions and timing measurements
- **Security Issues**: Report privately to security@sahacare.ne

## 📚 Additional Documentation

### API Documentation
- [Communication Domain API](docs/api/communication-domain.md) - USSD and SMS endpoints
- [Appointment Domain API](docs/api/appointment-domain.md) - Booking and scheduling
- [Payment Domain API](docs/api/payment-domain.md) - Mobile money integration

### Architecture Documentation
- [High-Level Architecture](docs/architecture/high-level-architecture.md)
- [Database Schema](docs/architecture/database-schema.md)
- [External API Integration](docs/architecture/external-apis.md)
- [Security Architecture](docs/architecture/security-architecture.md)

### Operational Documentation
- [Deployment Guide](docs/deployment/niger-setup.md)
- [Monitoring Setup](docs/deployment/monitoring-setup.md)
- [Troubleshooting Guide](docs/operations/troubleshooting.md)

## 🆘 Support

### Technical Support
- **Email**: technical-support@sahacare.ne
- **Documentation**: [docs.sahacare.ne](https://docs.sahacare.ne)
- **Issue Tracker**: [GitHub Issues](https://github.com/sahacare/niger-healthcare-platform/issues)

### Healthcare Support
- **Clinical Questions**: clinical-support@sahacare.ne
- **Compliance Issues**: compliance@sahacare.ne
- **Niger Regulations**: regulatory-affairs@sahacare.ne

### Emergency Support (24/7)
- **Critical System Issues**: +227 XX XX XX XX
- **Security Incidents**: security-incident@sahacare.ne
- **Healthcare Emergencies**: emergency-support@sahacare.ne

---

## 📄 License

This project is proprietary software owned by SahaCare Niger Healthcare Platform.

**Copyright © 2025 SahaCare Development Team**

All rights reserved. This software and associated documentation files (the "Software") are proprietary and confidential. Distribution and modification are restricted to authorized personnel only.

---

**Built with ❤️ for Niger's healthcare system**

*Improving healthcare access through technology that respects culture and works within infrastructure constraints.*