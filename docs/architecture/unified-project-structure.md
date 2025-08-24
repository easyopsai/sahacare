# Unified Project Structure

Nx-managed monorepo structure accommodating both frontend and backend services optimized for Niger deployment.

```
sahacare/
├── .github/                           # CI/CD workflows for Niger deployment
│   └── workflows/
│       ├── ci.yaml                   # Testing and linting pipeline
│       ├── deploy-staging.yaml       # Staging deployment (local Niger servers)
│       └── deploy-production.yaml    # Production deployment (AWS Lagos)
├── apps/                             # Application services
│   ├── communication-domain/         # USSD + SMS + Localization service
│   │   ├── src/
│   │   │   ├── controllers/          # USSD session and SMS controllers
│   │   │   │   ├── ussd.controller.ts
│   │   │   │   ├── sms.controller.ts
│   │   │   │   └── localization.controller.ts
│   │   │   ├── services/             # Business logic
│   │   │   │   ├── ussd-session.service.ts
│   │   │   │   ├── sms-delivery.service.ts
│   │   │   │   ├── cultural-calendar.service.ts
│   │   │   │   └── translation.service.ts
│   │   │   ├── integrations/         # External API clients
│   │   │   │   ├── niger-telecom.client.ts
│   │   │   │   └── sms-gateway.client.ts
│   │   │   ├── middleware/           # USSD session handling
│   │   │   ├── utils/               # Communication utilities
│   │   │   └── main.ts              # Service entry point
│   │   ├── tests/                   # Service-specific tests
│   │   ├── Dockerfile              # Container configuration
│   │   └── package.json
│   ├── appointment-domain/           # Appointments + Patients + Medical service
│   │   ├── src/
│   │   │   ├── controllers/
│   │   │   │   ├── appointments.controller.ts
│   │   │   │   ├── patients.controller.ts
│   │   │   │   └── medical-profiles.controller.ts
│   │   │   ├── services/
│   │   │   │   ├── appointment-booking.service.ts
│   │   │   │   ├── slot-snapshot.service.ts
│   │   │   │   ├── patient-management.service.ts
│   │   │   │   └── medical-profile.service.ts
│   │   │   ├── repositories/        # Data access layer
│   │   │   │   ├── appointment.repository.ts
│   │   │   │   ├── patient.repository.ts
│   │   │   │   └── medical-profile.repository.ts
│   │   │   ├── middleware/          # Healthcare compliance middleware
│   │   │   ├── utils/              # Healthcare utilities
│   │   │   └── main.ts
│   │   ├── tests/
│   │   ├── Dockerfile
│   │   └── package.json
│   ├── payment-domain/              # Mobile money integration service
│   │   ├── src/
│   │   │   ├── controllers/
│   │   │   │   └── payments.controller.ts
│   │   │   ├── services/
│   │   │   │   ├── payment-orchestration.service.ts
│   │   │   │   ├── airtel-money.service.ts
│   │   │   │   ├── moov-money.service.ts
│   │   │   │   └── dispute-resolution.service.ts
│   │   │   ├── integrations/
│   │   │   │   ├── airtel-money.client.ts
│   │   │   │   ├── moov-money.client.ts
│   │   │   │   └── central-bank-niger.client.ts
│   │   │   ├── middleware/          # Payment security middleware
│   │   │   ├── utils/              # Payment utilities
│   │   │   └── main.ts
│   │   ├── tests/
│   │   ├── Dockerfile
│   │   └── package.json
│   ├── clinic-interface/            # React PWA dashboard
│   │   ├── src/
│   │   │   ├── components/         # UI components
│   │   │   │   ├── common/         # Shared components
│   │   │   │   │   ├── Button/     # Large clinic button component
│   │   │   │   │   ├── PatientSearch/
│   │   │   │   │   └── OfflineIndicator/
│   │   │   │   ├── dashboard/      # Dashboard-specific components
│   │   │   │   │   ├── AppointmentGrid/
│   │   │   │   │   ├── PatientArrival/
│   │   │   │   │   └── EmergencyPrint/
│   │   │   │   └── appointments/   # Appointment management
│   │   │   ├── pages/             # Page components
│   │   │   │   ├── Dashboard.tsx
│   │   │   │   ├── AppointmentDetails.tsx
│   │   │   │   └── PatientProfile.tsx
│   │   │   ├── hooks/             # Custom React hooks
│   │   │   │   ├── useOfflineSync.ts
│   │   │   │   ├── useAppointments.ts
│   │   │   │   └── usePrinter.ts
│   │   │   ├── services/          # API client services
│   │   │   │   ├── appointment-api.ts
│   │   │   │   ├── patient-api.ts
│   │   │   │   └── printer-service.ts
│   │   │   ├── stores/            # Zustand state management
│   │   │   │   ├── appointment.store.ts
│   │   │   │   ├── patient.store.ts
│   │   │   │   └── offline.store.ts
│   │   │   ├── styles/            # Global styles
│   │   │   │   ├── globals.css    # Base styles with Hausa font support
│   │   │   │   └── clinic-theme.css
│   │   │   ├── utils/             # Frontend utilities
│   │   │   │   ├── offline-sync.ts
│   │   │   │   ├── date-formatting.ts
│   │   │   │   └── language-utils.ts
│   │   │   ├── workers/           # Service workers
│   │   │   │   └── offline-sw.ts  # PWA offline functionality
│   │   │   └── main.tsx           # React app entry point
│   │   ├── public/                # Static assets
│   │   │   ├── icons/            # PWA icons
│   │   │   └── sounds/           # Notification sounds
│   │   ├── tests/                # Frontend tests
│   │   ├── Dockerfile            # Nginx container for PWA
│   │   ├── package.json
│   │   └── vite.config.ts        # Vite configuration
│   └── audit-domain/              # Compliance logging service
│       ├── src/
│       │   ├── controllers/
│       │   │   └── audit.controller.ts
│       │   ├── services/
│       │   │   ├── audit-logging.service.ts
│       │   │   └── compliance-reporting.service.ts
│       │   ├── middleware/        # Audit capture middleware
│       │   ├── utils/            # Audit utilities
│       │   └── main.ts
│       ├── tests/
│       ├── Dockerfile
│       └── package.json
├── packages/                       # Shared libraries
│   ├── shared-types/              # Shared TypeScript interfaces
│   │   ├── src/
│   │   │   ├── types/
│   │   │   │   ├── patient.types.ts
│   │   │   │   ├── appointment.types.ts
│   │   │   │   ├── payment.types.ts
│   │   │   │   ├── sms.types.ts
│   │   │   │   └── audit.types.ts
│   │   │   ├── constants/         # Shared constants
│   │   │   │   ├── languages.ts
│   │   │   │   ├── appointment-status.ts
│   │   │   │   └── payment-providers.ts
│   │   │   └── utils/            # Shared utilities
│   │   │       ├── validation.ts
│   │   │       ├── formatting.ts
│   │   │       └── encryption.ts
│   │   └── package.json
│   ├── database/                  # Database management
│   │   ├── src/
│   │   │   ├── migrations/       # Database schema migrations
│   │   │   │   ├── 001_initial_schema.sql
│   │   │   │   ├── 002_add_medical_profiles.sql
│   │   │   │   └── 003_add_audit_partitioning.sql
│   │   │   ├── seeders/          # Test data seeders
│   │   │   │   ├── clinics.ts
│   │   │   │   └── test-patients.ts
│   │   │   ├── connection.ts     # Database connection management
│   │   │   └── query-builder.ts  # Query utilities
│   │   └── package.json
│   ├── localization/             # Translation and cultural utilities
│   │   ├── src/
│   │   │   ├── translations/
│   │   │   │   ├── hausa/
│   │   │   │   │   ├── medical-terms.json
│   │   │   │   │   ├── ui-messages.json
│   │   │   │   │   └── ussd-flows.json
│   │   │   │   └── french/
│   │   │   │       ├── medical-terms.json
│   │   │   │       ├── ui-messages.json
│   │   │   │       └── ussd-flows.json
│   │   │   ├── cultural-calendar/
│   │   │   │   ├── islamic-calendar.ts
│   │   │   │   └── prayer-times.ts
│   │   │   ├── translator.ts     # Translation service
│   │   │   └── cultural-utils.ts # Cultural helper functions
│   │   └── package.json
│   ├── monitoring/               # Monitoring and observability
│   │   ├── src/
│   │   │   ├── metrics/         # Custom metrics for Niger
│   │   │   │   ├── ussd-performance.ts
│   │   │   │   ├── sms-delivery.ts
│   │   │   │   └── payment-success.ts
│   │   │   ├── logging/         # Structured logging
│   │   │   │   ├── healthcare-logger.ts
│   │   │   │   └── audit-logger.ts
│   │   │   └── alerts/          # Alert configuration
│   │   │       ├── network-alerts.ts
│   │   │       └── payment-alerts.ts
│   │   └── package.json
│   └── testing/                  # Shared testing utilities
│       ├── src/
│       │   ├── fixtures/        # Test data fixtures
│       │   │   ├── patients.ts
│       │   │   ├── appointments.ts
│       │   │   └── mock-apis.ts
│       │   ├── utils/          # Test utilities
│       │   │   ├── database-test-utils.ts
│       │   │   ├── api-test-utils.ts
│       │   │   └── ussd-simulator.ts
│       │   └── mocks/          # API mocks
│       │       ├── airtel-money.mock.ts
│       │       ├── moov-money.mock.ts
│       │       └── sms-gateway.mock.ts
│       └── package.json
├── infrastructure/               # Infrastructure as Code
│   ├── aws-cdk/                 # AWS CDK for Lagos deployment
│   │   ├── lib/
│   │   │   ├── vpc-stack.ts
│   │   │   ├── database-stack.ts
│   │   │   ├── ecs-stack.ts
│   │   │   └── monitoring-stack.ts
│   │   ├── bin/
│   │   │   └── deploy.ts
│   │   └── package.json
│   ├── local-niger/             # Local Niger server configurations
│   │   ├── docker-compose.yml   # Local development setup
│   │   ├── docker-compose.prod.yml # Production Niger deployment
│   │   └── nginx/              # Nginx configurations
│   │       ├── clinic-dashboard.conf
│   │       └── api-gateway.conf
│   └── monitoring/              # Monitoring configurations
│       ├── prometheus/
│       │   └── config.yml
│       └── grafana/
│           └── dashboards/
│               ├── ussd-performance.json
│               └── healthcare-metrics.json
├── scripts/                     # Build and deployment scripts
│   ├── build-all.sh            # Build all services
│   ├── deploy-niger.sh         # Deploy to local Niger servers
│   ├── deploy-aws.sh           # Deploy to AWS Lagos
│   ├── test-e2e.sh            # End-to-end testing
│   └── backup-db.sh           # Database backup utilities
├── docs/                       # Documentation
│   ├── api/                    # API documentation
│   │   ├── communication-domain.md
│   │   ├── appointment-domain.md
│   │   ├── payment-domain.md
│   │   └── clinic-interface.md
│   ├── deployment/             # Deployment guides
│   │   ├── niger-setup.md
│   │   ├── aws-setup.md
│   │   └── monitoring-setup.md
│   ├── prd/                    # Sharded PRD documents
│   ├── architecture.md         # This architecture document
│   └── README.md              # Project overview
├── .env.example                # Environment template
├── .gitignore                  # Git ignore rules
├── nx.json                     # Nx workspace configuration
├── package.json               # Root package.json with workspace dependencies
├── tsconfig.base.json         # Base TypeScript configuration
└── README.md                  # Project root documentation
```

**Project Structure Rationale:**
- **Domain-driven organization** with clear service boundaries matching the 5-service architecture
- **Shared packages** for common functionality reducing code duplication across services
- **Niger-specific optimizations** including cultural calendar, bilingual translations, and local deployment configs
- **Healthcare compliance** with dedicated audit, monitoring, and medical terminology packages
- **Development efficiency** with shared testing utilities, database management, and build scripts
- **Deployment flexibility** supporting both AWS Lagos and local Niger server deployments

This structure provides clear separation of concerns while enabling efficient development and deployment for Niger's unique infrastructure requirements.
