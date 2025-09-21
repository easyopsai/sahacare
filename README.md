# SahaCare - Niger Healthcare Appointment System

## Overview

SahaCare is a comprehensive healthcare appointment booking system designed specifically for Niger's infrastructure, combining USSD (*99#) accessibility, mobile money integration, and bilingual support (Hausa/French). The platform bridges familiar communication methods with trusted payment rails, enabling dignity-preserving healthcare access while providing clinics with tools that enhance existing workflows.

### Key Features

- **USSD-First Architecture**: Primary interface via *99# shortcode optimized for <2 second response times on 2G networks
- **Mobile Money Integration**: Unified abstraction over Airtel Money and Moov Money APIs with pre-authorization workflows
- **Bilingual Support**: Complete Hausa/French localization with cultural calendar integration
- **Offline-First Clinic Dashboard**: PWA with local storage sync for Niger's power outage resilience
- **Healthcare Compliance**: 7-year audit trails, patient data encryption, Niger healthcare regulations

## Quick Start

### Prerequisites

- **Node.js**: 20 LTS (exactly - required for USSD gateway compatibility)
- **PostgreSQL**: 15+ for healthcare compliance and ACID transactions
- **Redis**: 7.0+ for sub-millisecond SlotSnapshot caching performance
- **Docker**: Latest version for development services

### Installation

1. **Clone and setup**:
   ```bash
   git clone <repository-url>
   cd sahacare
   npm install
   ```

2. **Setup environment**:
   ```bash
   cp .env.example .env
   # Edit .env with your local configuration
   ```

3. **Start infrastructure**:
   ```bash
   docker-compose -f docker-compose.dev.yml up -d
   ```

4. **Initialize database**:
   ```bash
   npm run db:migrate
   npm run db:seed
   ```

5. **Start all services**:
   ```bash
   npm run dev
   ```

### Development Commands

| Command | Description |
|---------|-------------|
| `npm run dev` | Start all services in development mode |
| `npm run build` | Build all services for production |
| `npm run test` | Run all tests (unit, integration, e2e) |
| `npm run lint` | Lint all code (run before committing) |
| `npm run typecheck` | TypeScript compilation check (run before committing) |

### Service Commands

| Command | Description | Port |
|---------|-------------|------|
| `npm run start:communication` | USSD/SMS service | 3002 |
| `npm run start:appointment` | Appointment booking service | 3003 |
| `npm run start:payment` | Mobile money payment service | 3001 |
| `npm run start:clinic` | Clinic dashboard PWA | 3000 |
| `npm run start:audit` | Compliance audit service | 3004 |
| `npm run start:ussd` | USSD gateway service | 3005 |

## Architecture

### Monorepo Structure (Nx-managed)

```
sahacare/
├── apps/                    # Microservices applications
│   ├── communication-domain # USSD + SMS service
│   ├── appointment-domain   # Appointment booking logic
│   ├── payment-domain      # Mobile money integration
│   ├── clinic-interface    # React PWA dashboard
│   ├── ussd-gateway        # USSD protocol handler
│   └── audit-domain        # Healthcare compliance logging
│
├── packages/               # Shared libraries
│   ├── shared-types/       # TypeScript interfaces and types
│   ├── database/          # DB migrations, queries, connection management
│   ├── localization/      # Hausa/French translations, cultural calendar
│   ├── monitoring/        # Niger-specific metrics and alerting
│   ├── cache/             # Redis-backed caching (SlotSnapshot pattern)
│   └── testing/           # Shared test utilities and mocks
│
├── infrastructure/         # Local Niger deployment configs
├── docs/                  # Architecture and API documentation
└── scripts/               # Build and deployment scripts
```

### Key Architectural Patterns

1. **USSD-First Architecture**: Primary interface via *99# shortcode, optimized for <2 second response times on 2G networks
2. **SlotSnapshot Caching**: Pre-computed appointment availability stored in Redis to prevent double-booking
3. **Mobile Money Orchestration**: Unified abstraction over Airtel Money and Moov Money APIs
4. **Cultural Localization Service**: Centralized bilingual support with medical terminology and Islamic calendar integration
5. **Offline-First Clinic Dashboard**: PWA with local storage sync for Niger's power outage resilience

## Development Guidelines

### Niger-Specific Context

- **Network Constraints**: Always optimize for 2G networks with <2s USSD response times
- **Cultural Respect**: Consider Islamic calendar, prayer times, and cultural norms
- **Bilingual Support**: All user-facing features must support both Hausa and French
- **Healthcare Compliance**: 7-year audit trails, patient data encryption, Niger healthcare regulations

### Code Quality Requirements

- **Test Coverage**: Minimum 80% overall, 90% for payment domain, 85% for audit domain
- **TypeScript**: Strict mode enabled, exact optional property types
- **Performance**: USSD responses <2s, SMS delivery <30s, payment processing <10s
- **JSDoc**: All public functions must have comprehensive documentation

### Development Workflow

1. **Story Development**: Follow the defined story workflow in CONTRIBUTING.md
2. **Testing**: Write tests for all new functionality before implementation
3. **Performance**: Validate USSD response times and bundle sizes
4. **Cultural Compliance**: Ensure bilingual support and cultural calendar integration
5. **Healthcare Compliance**: Validate audit trails and data encryption

## Testing

### Test Structure

```
apps/{service}/
├── src/
└── tests/
    ├── unit/        # Unit tests
    ├── integration/ # Integration tests
    └── __fixtures__ # Test data
```

### Testing Commands

| Command | Description |
|---------|-------------|
| `npm test` | Run all tests |
| `npm run test:unit` | Unit tests only |
| `npm run test:integration` | Integration tests with mock services |
| `npm run test:e2e` | End-to-end tests with Playwright |
| `npm run test:coverage` | Generate coverage reports |

### Testing Strategy

- **Unit Tests**: Individual components and services
- **Integration Tests**: Service interactions with mock external APIs
- **E2E Tests**: Full user journeys with USSD simulator
- **Performance Tests**: 2G network simulation and response time validation
- **Compliance Tests**: Healthcare regulation validation

## External Integrations

- **Niger Telecom USSD Gateway**: *99# shortcode integration
- **Orange Niger SMS Gateway**: Bilingual SMS delivery
- **Airtel Money Niger**: Mobile money payment processing
- **Moov Money Niger**: Alternative mobile money provider
- **Islamic Calendar API**: Prayer times and cultural events

## Troubleshooting

### Common Issues

**USSD Response Timeouts**:
- Check Redis cache health: `redis-cli ping`
- Verify SlotSnapshot cache warming
- Monitor network latency to Niger telecom gateway

**Mobile Money Integration**:
- Use mock services in development: `USE_MOCK_AIRTEL_MONEY=true`
- Validate credentials: `npm run credentials:validate`
- Check pre-authorization workflows for payment failures

**Database Performance**:
- Monitor appointment slot queries (high concurrency)
- Check database connection pooling
- Verify migration status: `npm run db:migrate`

### Performance Monitoring

Monitor these key metrics for Niger-specific performance:

| Service | Target Response Time | Niger 2G Network |
|---------|---------------------|------------------|
| USSD Session | < 2 seconds | < 3 seconds |
| SMS Delivery | < 30 seconds | < 60 seconds |
| Appointment Booking | < 5 seconds | < 8 seconds |
| Payment Processing | < 10 seconds | < 15 seconds |
| Clinic Dashboard | < 3 seconds | < 5 seconds |

## Environment Configuration

### Development Setup

```bash
NODE_ENV=development
DATABASE_URL=postgresql://sahacare:sahacare@localhost:5432/sahacare_dev
REDIS_URL=redis://localhost:6379
DEFAULT_TIMEZONE=Africa/Niamey
DEFAULT_LANGUAGE=french
SUPPORTED_LANGUAGES=hausa,french
USE_MOCK_AIRTEL_MONEY=true
USE_MOCK_MOOV_MONEY=true
USE_MOCK_SMS_GATEWAY=true
```

### Docker Development

```bash
# Start PostgreSQL and Redis containers
docker-compose -f docker-compose.dev.yml up -d

# Database: postgresql://sahacare:sahacare@localhost:5432/sahacare_dev
# Redis: redis://localhost:6379 (password: sahacare)
```

## Documentation

- **Architecture**: [docs/architecture.md](./docs/architecture.md)
- **Frontend Architecture**: [docs/frontend-architecture.md](./docs/frontend-architecture.md)
- **Database Migration Safety**: [docs/database-migration-safety.md](./docs/database-migration-safety.md)
- **Performance Testing**: [docs/performance-testing-framework.md](./docs/performance-testing-framework.md)
- **API Documentation**: [docs/api/](./docs/api/)
- **Contributing Guide**: [CONTRIBUTING.md](./CONTRIBUTING.md)

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## Support

For development support:
- Architecture questions: Reference architecture documentation
- Performance issues: Use performance testing framework
- Niger compliance: Follow healthcare compliance guidelines
- Cultural localization: Reference localization package documentation