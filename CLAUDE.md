# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

SahaCare is a comprehensive healthcare appointment booking system for Niger with USSD (*99#), mobile money integration, and bilingual (Hausa/French) support. The system is optimized for 2G networks and Niger's infrastructure constraints while respecting cultural and religious considerations.

## Essential Commands

### Development
- `npm run dev` - Start all services in development mode
- `npm run build` - Build all services for production
- `npm run test` - Run all tests (unit, integration, e2e)
- `npm run lint` - Lint all code (run before committing)
- `npm run typecheck` - TypeScript compilation check (run before committing)

### Service Management
- `npm run start:communication` - USSD/SMS service (port 3002)
- `npm run start:appointment` - Appointment booking service (port 3003)
- `npm run start:payment` - Mobile money payment service (port 3001)
- `npm run start:clinic` - Clinic dashboard PWA (port 3000)
- `npm run start:audit` - Compliance audit service (port 3004)
- `npm run start:ussd` - USSD gateway service

### Additional Development Commands
- `npm run lint:fix` - Auto-fix linting issues
- `npm run build:docker` - Build Docker images for services
- `docker-compose up -d` - Start development infrastructure (PostgreSQL, Redis)

### Testing
- `npm run test:unit` - Unit tests only
- `npm run test:integration` - Integration tests with mock services
- `npm run test:e2e` - End-to-end tests with Playwright

### Database
- `npm run db:migrate` - Run database migrations
- `npm run db:seed` - Seed development data

### Deployment
- `npm run deploy:niger` - Deploy to local Niger servers (staging)
- `npm run deploy:aws` - Deploy to AWS Lagos region (production)

### Utilities
- `npm run credentials:validate` - Validate external service credentials

## Architecture Overview

### Monorepo Structure (Nx-managed)
```
apps/                    # Microservices applications
├── communication-domain # USSD + SMS service
├── appointment-domain   # Appointment booking logic
├── payment-domain      # Mobile money integration (Airtel/Moov)
├── clinic-interface    # React PWA dashboard
├── ussd-gateway        # USSD protocol handler
└── audit-domain        # Healthcare compliance logging

packages/               # Shared libraries
├── shared-types/       # TypeScript interfaces and types
├── database/          # DB migrations, queries, connection management
├── localization/      # Hausa/French translations, cultural calendar
├── monitoring/        # Niger-specific metrics and alerting
├── cache/             # Redis-backed caching (SlotSnapshot pattern)
└── testing/           # Shared test utilities and mocks
```

### Key Architectural Patterns

1. **USSD-First Architecture**: Primary interface via *99# shortcode, optimized for <2 second response times on 2G networks
2. **SlotSnapshot Caching**: Pre-computed appointment availability stored in Redis to prevent double-booking and enable atomic operations
3. **Mobile Money Orchestration**: Unified abstraction over Airtel Money and Moov Money APIs with pre-authorization workflows
4. **Cultural Localization Service**: Centralized bilingual support with medical terminology and Islamic calendar integration
5. **Offline-First Clinic Dashboard**: PWA with local storage sync for Niger's power outage resilience

### External Integrations
- **Niger Telecom USSD Gateway** - *99# shortcode integration
- **Orange Niger SMS Gateway** - Bilingual SMS delivery
- **Airtel Money Niger** - Mobile money payment processing
- **Moov Money Niger** - Alternative mobile money provider
- **Islamic Calendar API** - Prayer times and cultural events

## Development Guidelines

### Niger-Specific Context
- **Network Constraints**: Always optimize for 2G networks with <2s USSD response times
- **Cultural Respect**: Consider Islamic calendar, prayer times (5 daily prayers), and cultural norms
- **Bilingual Support**: All user-facing features must support both Hausa and French
- **Healthcare Compliance**: 7-year audit trails, patient data encryption, Niger healthcare regulations

### Code Quality Requirements
- **Test Coverage**: Minimum 80% overall, 90% for payment domain, 85% for audit domain
- **TypeScript**: Strict mode enabled, exact optional property types
- **Performance**: USSD responses <2s, SMS delivery <30s, payment processing <10s

### Path Aliases (tsconfig.base.json)
```typescript
"@sahacare/shared-types": ["packages/shared-types/src/index.ts"]
"@sahacare/database": ["packages/database/src/index.ts"]
"@sahacare/localization": ["packages/localization/src/index.ts"]
"@sahacare/monitoring": ["packages/monitoring/src/index.ts"]
"@sahacare/cache": ["packages/cache/src/index.ts"]
"@sahacare/testing": ["packages/testing/src/index.ts"]
```

### Common Development Patterns

#### Error Handling
- Use circuit breaker pattern for external services (Niger network variability)
- Graceful degradation during service failures
- Healthcare-compliant error logging with audit trails

#### Localization
- All user messages through `@sahacare/localization`
- Context-aware medical terminology
- Cultural calendar integration for SMS timing

#### Performance Optimization
- Redis caching for appointment slots (SlotSnapshot pattern)
- Aggressive retry logic for Niger network conditions
- Response time monitoring with Niger-specific thresholds

#### Testing Strategy
- Unit tests: Individual components and services
- Integration tests: Service interactions with mock external APIs
- E2E tests: Full user journeys with USSD simulator
- Performance tests: 2G network simulation
- Compliance tests: Healthcare regulation validation

### Security Considerations
- **Patient Data**: AES-256 encryption at rest and in transit
- **API Security**: JWT authentication, rate limiting, input validation
- **Audit Compliance**: Complete audit trails for all healthcare interactions
- **Data Residency**: Niger data residency requirements (AWS Lagos with compliance)

### Cultural and Compliance Notes
- **Prayer Times**: Respect 5 daily Islamic prayer times in scheduling
- **Cultural Calendar**: Integration with Islamic holidays and events
- **Language Preference**: Default to patient's preferred language (Hausa preferred)
- **Healthcare Regulations**: Follow Niger Ministry of Health guidelines
- **Audit Requirements**: 7-year retention for all healthcare transactions

## Common Issues and Solutions

### USSD Response Timeouts
- Check Redis cache health (`redis-cli ping`)
- Verify SlotSnapshot cache warming
- Monitor network latency to Niger telecom gateway

### Mobile Money Integration
- Use mock services in development (`USE_MOCK_AIRTEL_MONEY=true`)
- Validate credentials with `npm run credentials:validate`
- Check pre-authorization workflows for payment failures

### Database Performance
- Monitor appointment slot queries (high concurrency)
- Check database connection pooling
- Verify migration status with `npm run db:migrate`

### Cultural Calendar Issues
- Verify Islamic calendar API connectivity
- Check prayer time calculations for Niamey timezone
- Validate Hausa/French translation completeness

## Environment Variables

### Development Setup
```env
NODE_ENV=development
DATABASE_URL=postgresql://user:password@localhost:5432/sahacare_dev
REDIS_URL=redis://localhost:6379
DEFAULT_TIMEZONE=Africa/Niamey
DEFAULT_LANGUAGE=french
SUPPORTED_LANGUAGES=hausa,french
USE_MOCK_AIRTEL_MONEY=true
USE_MOCK_MOOV_MONEY=true
USE_MOCK_SMS_GATEWAY=true
```

### Testing Configuration
- Jest configuration in `jest.config.js` with healthcare compliance thresholds
- Test timeout: 30000ms (Niger 2G network simulation)
- Coverage thresholds: 80% global, 90% payment domain, 85% audit domain

## Performance Targets

| Service | Target Response Time | Niger 2G Network |
|---------|---------------------|------------------|
| USSD Session | < 2 seconds | < 3 seconds |
| SMS Delivery | < 30 seconds | < 60 seconds |
| Appointment Booking | < 5 seconds | < 8 seconds |
| Payment Processing | < 10 seconds | < 15 seconds |
| Clinic Dashboard | < 3 seconds | < 5 seconds |

## Healthcare Compliance

### Audit Requirements
- 7-year retention of all healthcare transactions
- Complete audit trail for patient interactions
- Patient consent tracking with timestamps
- Data encryption and access logging

### Niger Regulations
- Ministry of Health compliance requirements
- Data residency within Niger borders (AWS Lagos with agreements)
- Bilingual healthcare communication requirements
- Islamic calendar and cultural respect mandates

## Testing Commands
- Run single test file: `npm test -- apps/payment-domain/tests/airtel-money.client.test.ts`
- Run tests with coverage: `npm test -- --coverage`
- Run tests in watch mode: `npm test -- --watch`
- Run specific domain tests: `npm test apps/payment-domain` or `npm test packages/shared-types`

## Docker Development
- `docker-compose -f docker-compose.dev.yml up -d` - Start PostgreSQL and Redis containers
- PostgreSQL: `postgresql://sahacare:sahacare@localhost:5432/sahacare_dev`
- Redis: `redis://localhost:6379` (password: sahacare)