# Technical Assumptions

### Repository Structure: Monorepo
**Rationale:** Based on your brief's architecture requirements, a monorepo approach with separate packages (ussd-gateway, clinic-dashboard, payment-integration, sms-service) enables shared libraries for language localization and appointment logic while maintaining deployment consistency across clinic installations.

### Service Architecture
**Architecture Decision:** SlotSnapshot-based microservices within monorepo structure
- **SlotSnapshot Service:** Precomputed appointment availability with versioned Redis caching for sub-2-second USSD response times
- **Payment Orchestration Service:** Abstraction layer over Airtel Money/Moov Money APIs with pre-authorization hold logic and automatic refund workflows
- **USSD Gateway Service:** Custom integration with Niger telecom USSD infrastructure, performance-first design with circuit breakers and graceful SMS fallback
- **Localization Service:** Centralized Hausa/French translation management with context-aware medical terminology

### Testing Requirements
**Testing Strategy:** Unit + Integration with Niger-specific performance testing
- **Unit Testing:** Core business logic (appointment scheduling, payment processing, language handling)
- **Integration Testing:** Mobile money API integrations, SMS delivery, USSD session simulation
- **Performance Testing:** Real-world USSD latency testing with SIM-farm probes across Niger network conditions
- **Manual Testing Convenience:** Emergency backup systems, paper workflow integration, offline-to-online synchronization

### Integration Timeline and Partnership Requirements

**Mobile Money Partnership Timelines:**
| Provider | Integration Steps | Estimated Timeline | Key Requirements |
|----------|------------------|-------------------|------------------|
| **Airtel Money** | API approval → sandbox testing → production certification | 6-10 weeks | Legal entity in Niger, insurance bond (5M CFA), compliance audit |
| **Moov Money** | Technical review → pilot program → full integration | 4-8 weeks | Local partnership agreement, transaction volume projections |
| **Regulatory Approval** | Central Bank of Niger payment processing license | 8-16 weeks | Healthcare-specific exemption application, audit requirements |

**USSD Infrastructure Partnerships:**
- **Shortcode Registration:** 12-20 weeks (involves ARCEP Niger telecommunications regulator)
- **Performance SLAs:** Telecom providers require 3-month pilot period before guaranteeing <2s response times
- **Revenue Sharing:** Standard 15-20% of USSD session fees to telecoms (impacts business model)

**Critical Timeline Risks:**
- Banking license requirements could extend mobile money approval to 6+ months
- USSD shortcode availability limited - may require alternative shortcodes (*88#, *77#)
- Ramadan/cultural periods create approval delays of 2-4 additional weeks

### Performance Benchmarking Strategy

**USSD Performance Testing Framework:**
- **Real-World Test Conditions:** Peak hours (7-9 AM, 5-7 PM), network load during Ramadan evenings, geographic coverage from urban Niamey to peripheral neighborhoods
- **Test Metrics:** Session initiation <500ms, menu navigation <1.5s per step, transaction completion <2.0s total (p99), session abandonment rate <15%
- **Device Coverage:** Nokia 3310, basic smartphones, network operator differences

**SMS Delivery Performance Testing:**
- **Bilingual Message Testing:** Hausa vs. French character encoding and multi-part message handling
- **Network Congestion Impact:** Delivery delays during peak mobile money hours and cultural periods
- **Cultural Calendar Awareness:** Ramadan evening delivery success rates and timing optimization
- **Test Infrastructure:** SIM farm with 50+ SIMs across Airtel/Moov networks, geographic distribution across 10+ Niamey neighborhoods

### Security and Compliance Framework

**Niger-Specific Compliance Requirements:**
- **Data Protection (Niger Data Protection Act):** Patient data residency within Niger borders, explicit opt-in for SMS communications, 7-year medical data retention limit
- **Mobile Money Security (BCEAO Regulations):** 10-year transaction logging, real-time fraud monitoring, OAuth 2.0 + Niger Central Bank security tokens
- **Healthcare Security:** HIPAA-equivalent privacy standards, role-based clinic-specific access, complete audit logging with user attribution
- **Encryption Standards:** AES-256 at rest, TLS 1.3 in transit, 90-day key rotation

**Cross-Border Payment Compliance:**
- **Diaspora Payment Features:** Special authorization required for USD/EUR to XOF conversion
- **Data Residency:** Health data must remain in Niger while payment routing may involve regional infrastructure

### Development Environment Requirements

**Niger-Specific Development Setup:**
- **USSD Simulator:** Custom Niger telecom protocol simulation for local development
- **Mobile Money Sandbox:** Local Airtel/Moov API mocking with realistic response times
- **SMS Testing:** Local gateway with bilingual message validation and cultural calendar simulation
- **Performance Simulation:** 2G network speed throttling for realistic clinic dashboard testing
- **Cultural Testing Data:** Realistic Hausa/French names, Niger phone numbers (+227), local medical services, Islamic calendar integration

**Infrastructure Setup:**
- **Docker Compose:** Full-stack local development with Redis SlotSnapshot caching simulation
- **Mock Services:** Mobile money and SMS gateway simulation with failure scenario testing
- **Language Validation:** Hausa character encoding (ƙ, ɓ, ɗ) and medical terminology testing

### Cultural Technology Adaptation

**Niger Technology Adoption Patterns:**
- **Mobile Money Trust:** Users prefer services with physical agent networks (Airtel Money: 2,000+ agents, Moov: 1,200+ agents)
- **Transaction Timing:** Peak usage during market hours (6-11 AM, 4-7 PM) - healthcare appointment patterns follow similar timing
- **Family Coordination:** 40% of transactions involve multiple family members - appointment booking must accommodate group decision-making
- **Language Preferences:** 60% prefer Hausa for financial discussions, 40% use French for formal transactions

**Healthcare Technology Expectations:**
- **Confirmation Requirements:** Multiple confirmation steps expected and trusted (not friction)
- **Paper Backup Necessity:** Digital systems only accepted when paper alternatives remain available
- **Islamic Calendar Integration:** Appointment scheduling must respect prayer times and religious observances
- **Cultural Design Elements:** Green = prosperity/health, Red = danger/emergency, Blue = formal/governmental

**Technical Infrastructure Realities:**
- **Power Outages:** Average 2-4 hours daily in peripheral neighborhoods affecting clinic dashboard reliability
- **Connectivity Constraints:** 2G speeds common, 3G inconsistent, WiFi rare in clinics
- **Device Distribution:** 70% feature phones, 25% basic smartphones, 5% mid-range smartphones
- **Digital Literacy:** High mobile money competency but limited web browsing experience

### Additional Technical Assumptions and Requests

**Frontend Technology Stack:**
- **Clinic Dashboard:** React.js with large button UI components, optimized for 1024x768+ displays with progressive enhancement
- **Build Tools:** Webpack with aggressive optimization for 2G performance (CSS sprites, asset compression, minimal JavaScript bundles)
- **Styling:** CSS-only approach (no CSS-in-JS) for maximum performance, system fonts supporting Hausa special characters

**Backend Technology Stack:**
- **Runtime:** Node.js/Express for USSD gateway integration and API services
- **Database:** PostgreSQL primary with Redis caching layer for SlotSnapshot architecture
- **Message Queue:** Redis-based queue system for SMS delivery and payment processing resilience with cultural calendar awareness
- **Monitoring:** Custom Niger-specific monitoring for USSD latency and SMS delivery success rates

**Infrastructure and Deployment:**
- **Hosting:** West Africa edge hosting (Nigeria/Ghana) for USSD latency optimization with Niger ISP connectivity redundancy
- **Deployment:** Infrastructure-as-code approach ensuring consistent deployment across clinic installations
- **Backup Systems:** Local database replication at clinic level for emergency offline operation during power outages
- **Cultural Integration:** SMS delivery timing adjustments for Ramadan and cultural periods with automatic network congestion detection
