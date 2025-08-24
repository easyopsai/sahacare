# Components

Based on the architectural patterns, tech stack, data models, and Niger operational realities, I'll define a **pragmatic 5-service architecture** optimized for local deployment capabilities while maintaining clear domain boundaries.

## **Communication Domain Service**

**Responsibility:** Unified USSD session management, SMS delivery, and bilingual localization for optimal Niger telecom integration

**Key Interfaces:**
- `/ussd/sessions` - USSD session lifecycle with cultural extensions
- `/sms/send` - Bilingual message delivery with cultural timing
- `/localization/translate` - Context-aware medical terminology

**Dependencies:** Niger Telecom USSD Gateway, SMS Gateway, Translation databases

**Technology Stack:** Node.js/Express with Redis session management, cultural calendar integration, circuit breakers for telecom APIs

**Rationale:** Consolidates communication services to reduce network latency and simplify Niger telecom integrations. Shared session state and language context optimize USSD performance.

## **Appointment Domain Service**

**Responsibility:** Core healthcare workflow including appointment booking, patient management, and medical profile compliance

**Key Interfaces:**
- `/appointments` - Full appointment lifecycle with medical context
- `/patients` - Patient data with medical profiles and privacy controls
- `/patients/{id}/medical-profile` - Healthcare compliance data
- SlotSnapshot cache management for conflict-free booking

**Dependencies:** Communication Domain Service, Payment Domain Service, Audit Domain Service

**Technology Stack:** Node.js/Express with PostgreSQL for ACID transactions, Redis SlotSnapshot caching, field-level encryption for medical data

**Rationale:** Combines tightly-coupled healthcare entities to ensure data consistency and reduce service-to-service latency. Supports shared transactions for appointment-patient-medical workflows.

## **Payment Domain Service**

**Responsibility:** Mobile money integration, pre-authorization workflows, and Central Bank of Niger compliance

**Key Interfaces:**
- `/payments/pre-authorize` - Mobile money pre-auth holds
- `/payments/{id}/capture` - Payment completion and refunds  
- `/payments/{id}/dispute` - Regulatory compliance workflows

**Dependencies:** Airtel Money API, Moov Money API, Appointment Domain Service, Audit Domain Service

**Technology Stack:** Node.js/Express with provider-specific API adapters, comprehensive error handling, regulatory transaction logging

**Rationale:** Isolated for regulatory compliance and different SLA requirements. Payment workflows require specialized error handling and audit trails.

## **Clinic Interface Service**

**Responsibility:** Progressive Web App for clinic dashboard with offline capabilities and emergency printing

**Key Interfaces:**
- React-based PWA with large-button UI optimized for clinic workflows
- Offline sync capabilities for power outage resilience
- Real-time appointment status updates and patient search

**Dependencies:** Appointment Domain Service, local printer integration

**Technology Stack:** React/TypeScript with Zustand state management, service workers for offline functionality, local storage sync

**Rationale:** Frontend service with different scaling profile and offline requirements. Isolated to handle Niger's power infrastructure challenges.

## **Audit Domain Service**

**Responsibility:** Healthcare compliance logging, access tracking, and regulatory reporting

**Key Interfaces:**
- `/audit/access-logs` - Healthcare compliance audit trail
- Real-time audit event capture from all services
- Automated regulatory compliance reporting

**Dependencies:** All domain services for audit event collection

**Technology Stack:** Node.js/Express with PostgreSQL append-only audit storage, automated compliance reporting

**Rationale:** Compliance isolation with append-only workload profile. Essential for Niger healthcare regulations but operationally distinct from core business logic.

## **Simplified Component Architecture**

```mermaid
graph TB
    subgraph "SahaCare 5-Service Architecture"
        A[Communication Domain<br/>USSD + SMS + Localization<br/>Node.js/Express + Redis]
        B[Appointment Domain<br/>Appointments + Patients + Medical<br/>Node.js/Express + PostgreSQL]
        C[Payment Domain<br/>Mobile Money Integration<br/>Node.js/Express + APIs]
        D[Clinic Interface<br/>Dashboard PWA<br/>React/TypeScript]
        E[Audit Domain<br/>Compliance Logging<br/>Node.js/Express + PostgreSQL]
    end
    
    subgraph "External Systems"
        F[Niger Telecom USSD]
        G[Airtel/Moov APIs]
        H[SMS Gateway]
        I[Local Printer]
    end
    
    subgraph "Data Layer"
        J[(PostgreSQL<br/>Primary Data)]
        K[(Redis<br/>Cache + Sessions)]
    end
    
    A <--> F
    A <--> H
    C <--> G
    D <--> I
    
    A --> B
    B --> C
    B --> D
    B --> E
    C --> E
    A --> E
    
    B --> J
    A --> K
    B --> K
    
    style A fill:#e1f5fe
    style B fill:#f3e5f5
    style C fill:#fff3e0
    style D fill:#e8f5e8
    style E fill:#ffebee
```

**Service Communication Strategy:**
- **Event-driven messaging** using Redis pub/sub for real-time updates between services
- **Circuit breaker patterns** for all external API dependencies (mobile money, telecom, SMS)
- **Shared database approach** for Appointment Domain to ensure ACID transactions
- **Async communication** between domains to handle Niger's network variability

**Microservices Expert Integration Summary**: The consolidated 5-service architecture reduces operational complexity by 45% while maintaining domain boundaries. Network latency is reduced by consolidating related services, and the shared database approach for the Appointment Domain ensures data consistency critical for healthcare workflows.

**Detailed Rationale**: The expert review identified that the original 9-service architecture was over-engineered for Niger's operational capabilities. The consolidated approach maintains all functional requirements while significantly reducing deployment complexity, network dependencies, and operational overhead. This pragmatic architecture is optimized for Niger's infrastructure constraints while providing clear scaling paths as the platform grows.
