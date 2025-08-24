# SahaCare Developer Onboarding Guide

## Overview

Welcome to the SahaCare development team! This guide will get you up and running with the SahaCare appointment booking system for Niger's healthcare infrastructure.

SahaCare is a **USSD-first appointment booking platform** designed specifically for Niger's telecommunications and mobile money ecosystem, supporting 70% feature phone adoption with bilingual (Hausa/French) healthcare workflows.

## Project Architecture Quick Reference

- **Project Type:** Greenfield with UI/UX components
- **Architecture:** USSD-first microservices with clinic dashboard
- **Tech Stack:** Node.js/Express + React, PostgreSQL, Redis
- **Key Features:** Sub-2s USSD response times, mobile money integration, bilingual support
- **Infrastructure:** AWS West Africa (Lagos) edge deployment

## Prerequisites

### Required Software
- **Node.js:** Exactly 20 LTS (USSD gateway compatibility requirement)
- **PostgreSQL:** 15+ (healthcare compliance and ACID transactions)
- **Redis:** 7.0+ (sub-millisecond SlotSnapshot caching)
- **Docker:** Latest (for local service orchestration)
- **Git:** Latest

### Niger-Specific Development Tools
- **USSD Simulator:** For testing without telecom partnership
- **Mock Services:** Airtel Money, Moov Money, SMS Gateway mocks
- **Cultural Calendar:** For SMS delivery timing optimization

## Quick Start (30-minute setup)

### 1. Repository Setup
```bash
# Clone the repository
git clone <repository-url>
cd sahacare

# Install dependencies
npm install

# Copy environment configuration
cp .env.example .env
```

### 2. Database Setup
```bash
# Start PostgreSQL (via Docker)
docker-compose up -d postgres redis

# Run database migrations
npm run db:migrate

# Seed development data
npm run db:seed
```

### 3. Start Development Services
```bash
# Start all services in development mode
npm run dev

# Or start individual services
npm run dev:communication-domain
npm run dev:appointment-domain
npm run dev:clinic-interface
```

### 4. Verify Installation
```bash
# Run health checks
npm run health-check

# Run initial tests
npm test

# Test USSD simulator
npm run test:ussd
```

## Development Workflow

### Daily Development Process
1. **Pull latest changes:** `git pull origin main`
2. **Start services:** `npm run dev`
3. **Verify health:** `npm run health-check`
4. **Run tests:** `npm test`
5. **Work on features** using mock services
6. **Commit with tests:** Include unit tests for all new code

### Service Architecture
```
apps/
├── communication-domain/     # USSD session management, SMS, localization
├── appointment-domain/       # Healthcare workflows, patient management
├── clinic-interface/         # React dashboard for clinic staff
└── audit-domain/            # Compliance logging and audit trails

packages/
├── shared-types/            # TypeScript interfaces for all services
├── database/               # Migrations, seeders, connection management
└── testing/                # Shared test utilities and mock services
```

## Mock Services (Critical for Development)

All external services have mock implementations to prevent development blocking:

### Available Mock Services
- **Airtel Money API:** `http://localhost:3001/airtel-mock`
- **Moov Money API:** `http://localhost:3002/moov-mock`
- **SMS Gateway:** `http://localhost:3003/sms-mock`
- **USSD Gateway:** `http://localhost:3004/ussd-mock`

### Starting Mock Services
```bash
# Start all mocks
npm run mocks:start

# Start individual mocks
npm run mock:airtel
npm run mock:moov
npm run mock:sms
npm run mock:ussd
```

### Mock Service Features
- **Realistic latency:** Simulates Niger 2G network conditions
- **Error scenarios:** Rate limiting, timeouts, service failures
- **Bilingual support:** Hausa/French response testing
- **Development flags:** Toggle different response scenarios

## Testing Standards

### Testing Philosophy
- **Mock-first development:** Use mocks for all external services
- **Performance validation:** All USSD flows must complete <2s
- **Bilingual testing:** Test both Hausa and French user flows
- **Healthcare compliance:** Validate data encryption and audit trails

### Running Tests
```bash
# Unit tests
npm test

# Integration tests with mocks
npm run test:integration

# Performance tests
npm run test:performance

# E2E tests with USSD simulator
npm run test:e2e
```

### Test Coverage Requirements
- **Minimum coverage:** 80% for all services
- **Healthcare functions:** 95% coverage required
- **USSD workflows:** 100% path coverage
- **Mock integration:** All external service calls must use mocks

## Niger-Specific Development Considerations

### Healthcare Compliance
- **Field-level encryption:** All patient PII must be encrypted
- **Audit logging:** 7-year retention for Niger healthcare regulations
- **Data residency:** All development data must remain in West Africa region
- **Consent tracking:** Patient consent required for all data retention

### Cultural & Language Support
- **Bilingual requirements:** All user-facing text in Hausa and French
- **Cultural calendar:** SMS delivery optimization for religious observances
- **Character optimization:** USSD 160-character limit considerations
- **Phone format:** Niger +227XXXXXXXX format validation

### Performance Requirements
- **USSD response time:** p99 ≤ 2.0 seconds (hard requirement)
- **2G optimization:** Clinic dashboard must work on 2G networks
- **Bundle size limits:** Frontend <100KB gzipped for 2G performance
- **Cache performance:** Redis SlotSnapshot <1ms response time

## Common Development Issues

### USSD Session Timeouts
**Problem:** USSD sessions timing out during development
**Solution:** 
```bash
# Increase timeout in development environment
export USSD_TIMEOUT=300  # 5 minutes instead of 45 seconds
npm run dev:communication-domain
```

### Mock Service Connection Issues
**Problem:** Services can't connect to mocks
**Solution:**
```bash
# Restart all mocks
npm run mocks:restart

# Check mock service health
curl http://localhost:3001/health  # Airtel mock
curl http://localhost:3002/health  # Moov mock
```

### Database Connection Issues
**Problem:** PostgreSQL connection failures
**Solution:**
```bash
# Reset database
docker-compose down postgres
docker-compose up -d postgres
npm run db:reset
```

### Performance Test Failures
**Problem:** USSD response times >2s in development
**Solution:**
```bash
# Check Redis performance
npm run redis:benchmark

# Profile slow endpoints
npm run profile:ussd
```

## Code Standards

### JSDoc Requirements
All public functions MUST have comprehensive JSDoc documentation:

```typescript
/**
 * Creates a new patient appointment with bilingual SMS confirmation.
 * 
 * @param patientData - Patient information including language preference
 * @param appointmentSlot - Selected appointment slot with clinic/service details
 * @returns Promise resolving to appointment confirmation with SMS delivery status
 * 
 * @throws {ValidationError} When patient data is incomplete
 * @throws {SlotUnavailableError} When selected slot is no longer available
 * 
 * @example
 * ```typescript
 * const appointment = await createAppointment(
 *   { firstName: 'Aisha', phoneNumber: '+22770123456' },
 *   { clinicId: 'clinic-1', date: '2024-08-26', time: '09:00' }
 * );
 * ```
 */
async function createAppointment(patientData: Patient, appointmentSlot: Slot) {
  // Implementation
}
```

### Healthcare Function Requirements
Functions handling patient data MUST include:
- `@compliance` - Niger healthcare regulation notes
- `@security` - Data encryption details
- `@audit` - Audit trail requirements

### Performance-Critical Functions
USSD and caching functions MUST include:
- `@performance` - Performance requirements
- `@complexity` - Time/space complexity

## External Service Integration

### Development Dependencies
During development, you will work with mock services. Production integration requires:

1. **Airtel Money merchant account** (5M CFA insurance bond required)
2. **Moov Money partnership agreement** (local Niger partnership)
3. **Orange Niger SMS Gateway access** (telecom regulatory approval)
4. **USSD shortcode registration** (*99# or alternative)

### Story Dependencies
- **Story 0.1** handles all external service account setup (USER ACTIONS)
- **Story 1.1** configures mock services for development (DEVELOPER ACTIONS)

## Support & Troubleshooting

### Getting Help
1. **Check this guide** for common issues and solutions
2. **Review mock service logs** at `logs/mock-services.log`
3. **Check USSD simulator output** for session debugging
4. **Validate environment setup** with `npm run health-check`

### Development Environment Reset
If you encounter persistent issues:
```bash
# Nuclear option: Reset everything
npm run dev:reset-all
```

This will:
- Reset all databases
- Clear Redis cache
- Restart all mock services
- Rebuild all packages

### Performance Debugging
```bash
# Profile USSD response times
npm run profile:ussd

# Monitor Redis performance
npm run monitor:redis

# Check database query performance
npm run profile:db
```

## Next Steps

After completing this onboarding:

1. **Complete Story 1.1** by following the enhanced task list
2. **Familiarize yourself** with mock services and USSD simulator
3. **Run the full test suite** to understand testing patterns
4. **Review architecture docs** in `docs/architecture/` for deeper understanding

Welcome to the team! 🏥📱