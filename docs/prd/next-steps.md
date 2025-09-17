# Next Steps

### UX Expert Prompt

"Please review the completed SahaCare PRD (docs/prd.md) and create detailed UX specifications focusing on:

**USSD Interface Design:**
- Screen-by-screen wireframes for the complete patient journey (9 USSD screens documented in Epic 2)
- Hausa/French localization with 160-character optimization per screen
- Error state handling and network interruption recovery flows
- Cultural calendar integration for SMS delivery timing

**Clinic Dashboard UX:**
- Large button interface design (120x80px minimum) with visual feedback systems
- Week Glance View layout supporting spatial memory patterns from paper workflows  
- Paper-digital hybrid interface design for PANIC MODE operation
- 2G performance optimization requiring <100KB page loads

**Key UX Constraints from PRD:**
- p99 ≤ 2.0s USSD response times (affects user flow design)
- WCAG AA accessibility with Niger-specific adaptations (fluorescent lighting, 2G displays)
- Device compatibility matrix (Nokia 3310 to Windows 7 computers)
- Cultural design elements respecting Islamic finance principles and family decision-making

**Deliverables Needed:**
1. USSD flow wireframes with exact character counts
2. Clinic dashboard mockups with large button specifications
3. Multi-language content strategy for medical terminology
4. Emergency backup interface designs for offline operation

Use this PRD as your complete specification - no additional requirements gathering needed."

### Architect Prompt

"Please review the completed SahaCare PRD (docs/prd.md) and create the technical architecture focusing on:

**Core Architecture Requirements:**
- SlotSnapshot caching system with Redis for p99 ≤ 2.0s USSD performance
- Multi-provider payment integration (Airtel Money, Moov Money) with failover redundancy
- Niger-specific infrastructure optimization (West Africa edge hosting, 2G connectivity adaptation)
- Monorepo structure with shared localization and appointment logic libraries

**Critical Performance Constraints:**
- USSD response time p99 ≤ 2.0 seconds (highest technical risk identified)
- SMS delivery optimization during cultural periods (Ramadan, prayer times)
- Clinic dashboard <8 seconds load time on 2G connections
- Offline-first design with local caching and sync capabilities

**Integration Architecture:**
- Mobile money API integration with circuit breaker patterns
- SMS delivery with cultural calendar awareness and retry logic
- Paper backup systems with QR code scanning for digital re-entry
- Niger telecom USSD infrastructure requirements

**Key Technical Decisions from PRD:**
- Node.js/Express for USSD gateway and API services
- PostgreSQL primary with Redis caching layer
- React.js for clinic dashboard with progressive enhancement
- Docker-based deployment with infrastructure-as-code

**Security & Compliance:**
- Niger data residency requirements and Central Bank compliance
- PCI DSS considerations for mobile money integration
- Role-based access control for multi-clinic architecture
- Audit logging and regulatory reporting requirements

**Deliverables Needed:**
1. System architecture diagram with component interactions
2. Database schema design with appointment and payment entities
3. API specifications for mobile money and SMS integrations  
4. Deployment architecture for Niger infrastructure requirements
5. Performance optimization strategy for USSD latency constraints

Use this PRD as your complete technical specification - all architectural constraints and requirements are documented."