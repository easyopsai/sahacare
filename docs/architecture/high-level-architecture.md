# High Level Architecture

## Technical Summary

SahaCare implements a **USSD-first microservices architecture** deployed on West African edge infrastructure, combining Node.js/Express backend services with a React-based clinic dashboard. The system leverages **SlotSnapshot caching** for sub-2-second USSD response times, integrates with Niger's established mobile money APIs (Airtel Money, Moov Money), and provides bilingual (Hausa/French) support through a centralized localization service. Key integration points include real-time USSD gateway communication, mobile money pre-authorization workflows, and SMS delivery orchestration with cultural calendar awareness. The architecture achieves PRD goals through performance-optimized microservices, Redis-backed appointment caching, and offline-capable clinic workflows that gracefully degrade during Niger's frequent power outages.

## Platform and Infrastructure Choice

Based on PRD requirements for Niger-specific deployment, the platform choice prioritizes USSD performance over cost optimization:

**Platform:** AWS West Africa (Lagos Edge)  
**Key Services:** Lambda, API Gateway, RDS PostgreSQL, ElastiCache Redis, SES, CloudFront  
**Deployment Host and Regions:** Primary: AWS Africa (Lagos), Backup: Local Niger infrastructure  

**Critical Trade-off**: This choice increases infrastructure costs by 300-400% compared to local hosting but ensures <100ms USSD response times essential for Niger's network conditions. The PRD's 75% friction reduction goal is only achievable with this performance-first architecture.

## Repository Structure

**Structure:** Nx-managed monorepo with package-based service organization  
**Monorepo Tool:** Nx (optimal for Node.js/React with shared libraries)  
**Package Organization:** Services (apps/) + Shared Libraries (libs/) pattern for cross-service code reuse  

## High Level Architecture Diagram

```mermaid
graph TD
    A[USSD Users] -->|*99# Sessions| B[Telecom USSD Gateway]
    B --> C[USSD Service]
    D[Clinic Staff] --> E[Clinic Dashboard Web App]
    E --> F[API Gateway]
    C --> F
    F --> G[Appointment Service]
    F --> H[Payment Service] 
    F --> I[SMS Service]
    F --> J[Localization Service]
    
    G --> K[PostgreSQL]
    G --> L[Redis Cache]
    H --> M[Airtel Money API]
    H --> N[Moov Money API]
    I --> O[SMS Gateway]
    
    K --> P[Backup Local DB]
    E --> Q[Offline Mode]
    
    style C fill:#e1f5fe
    style E fill:#f3e5f5
    style F fill:#e8f5e8
    style L fill:#fff3e0
```

## Architectural Patterns

- **USSD-First Architecture:** Custom telecom protocol integration with <2s response optimization - _Rationale:_ Niger's 70% feature phone adoption requires USSD as primary interface
- **SlotSnapshot Pattern:** Pre-computed appointment availability with versioned Redis caching - _Rationale:_ Ensures atomic booking operations and prevents double-booking under concurrent access
- **Mobile Money Orchestration:** Abstraction layer over multiple payment providers with pre-authorization holds - _Rationale:_ Enables unified payment experience across Airtel Money/Moov Money while handling provider-specific implementations
- **Cultural Localization Service:** Centralized translation management with context-aware medical terminology - _Rationale:_ Maintains consistency across USSD/SMS/Web interfaces for Hausa/French bilingual support
- **Offline-First Clinic Dashboard:** Progressive web app with local storage and sync capabilities - _Rationale:_ Handles Niger's 2-4 hour daily power outages while maintaining clinic workflow continuity
- **Circuit Breaker Pattern:** Graceful degradation for external service failures (USSD, SMS, mobile money) - _Rationale:_ Ensures system reliability during Niger's variable network conditions
