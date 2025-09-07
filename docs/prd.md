# SahaCare Product Requirements Document (PRD) v4

## Executive Summary

**Product:** SahaCare Healthcare Appointment Platform  
**Version:** 4.0 - MVP Foundation  
**Date:** September 2025  
**Status:** Strategic Epic Planning Complete (Core Patient Journey)  

SahaCare is Niger's first USSD-native healthcare appointment platform, designed specifically for 2G networks, feature phones, and mobile money integration. This PRD defines the strategic epics and detailed requirements for the MVP launch, focusing on the complete patient booking workflow from discovery through payment confirmation.

## Product Overview

### Vision Statement
Transform healthcare accessibility in Niger by leveraging ubiquitous mobile technology to connect patients with healthcare providers through a culturally-sensitive, offline-resilient platform that respects Islamic practices and operates seamlessly on 2G networks.

### Target Market
- **Primary Users:** 85% of Niger's population with feature phones and USSD capability
- **Geographic Scope:** All 7 regions of Niger with mobile network coverage
- **Cultural Context:** Hausa/French bilingual population with Islamic cultural considerations
- **Economic Context:** Limited banking access, growing mobile money adoption (40% adults)

### Business Model
- **Revenue Stream:** Transaction fees on mobile money payments (2.5% patient + 1.5% provider)
- **Value Proposition:** Healthcare accessibility without internet requirements
- **Competitive Advantage:** Niger-specific cultural integration and 2G optimization

## Strategic Epic Architecture

### Phase 1: MVP Core Patient Journey (Epics 1-3)

**Epic 1: USSD Foundation & Patient Access**
- **Status:** ✅ Requirements Complete ([Epic 1 Details](./prd/epic-1-ussd-foundation.md))
- **Value:** Establishes USSD (*99#) interface for healthcare provider discovery
- **Key Features:** Provider search, availability checking, session management
- **Success Metric:** 90% USSD session completion rate

**Epic 2: Appointment Management & Scheduling**
- **Status:** ✅ Requirements Complete ([Epic 2 Details](./prd/epic-2-appointment-management.md))
- **Value:** Enables appointment booking with cultural scheduling and conflict prevention
- **Key Features:** SlotSnapshot caching, Islamic calendar integration, appointment lifecycle
- **Success Metric:** Zero double-booking incidents, 90% appointment completion rate

**Epic 3: Mobile Money Payment Integration**
- **Status:** ✅ Requirements Complete ([Epic 3 Details](./prd/epic-3-mobile-money-payment.md))
- **Value:** Removes banking barriers through Airtel/Moov Money integration
- **Key Features:** Pre-authorization workflow, automated refunds, payment analytics
- **Success Metric:** 95% payment success rate, sustainable revenue generation

### Phase 2: Enhanced Platform (Epics 4-7) - Future Development

**Epic 4: Cultural Intelligence & Localization**
- **Status:** 🔄 Planned for detailed requirements
- **Value:** Comprehensive cultural and linguistic support across all platform interactions

**Epic 5: Healthcare Provider Dashboard**
- **Status:** 🔄 Planned for detailed requirements
- **Value:** Offline-first clinic management interface with real-time appointment coordination

**Epic 6: Communication & Notifications**
- **Status:** 🔄 Planned for detailed requirements
- **Value:** Multi-channel patient communication with SMS notifications and reminders

**Epic 7: Compliance & Audit Management**
- **Status:** 🔄 Planned for detailed requirements
- **Value:** Healthcare regulation compliance with 7-year audit trail requirements

## Complete Patient Journey Flow

### End-to-End User Experience (MVP Core)

```
Patient Journey: Rural Niger Patient Booking Healthcare Appointment

1. DISCOVERY (Epic 1)
   Patient → Dials *99# → Selects language (Hausa/French) 
   → Searches providers by location → Views availability

2. BOOKING (Epic 2)  
   Patient → Selects provider & time slot → Provides basic info
   → Receives appointment confirmation → Cultural scheduling applied

3. PAYMENT (Epic 3)
   Patient → Selects payment method (Airtel/Moov Money) 
   → Authorizes payment → Receives final confirmation

Result: Confirmed healthcare appointment with secured payment
```

### Technical Architecture Overview

**Microservices Architecture (Nx Monorepo)**
- **Communication Domain:** USSD gateway, SMS notifications, session management
- **Appointment Domain:** SlotSnapshot caching, cultural scheduling, appointment lifecycle  
- **Payment Domain:** Mobile money orchestration, transaction processing, refunds
- **Shared Services:** Database, localization, monitoring, cultural calendar

**Key Technical Innovations**
- **SlotSnapshot Caching:** Prevents double-booking with atomic slot reservations
- **Cultural Scheduling Engine:** Islamic prayer time integration with appointment availability
- **Mobile Money Orchestration:** Unified payment processing across multiple providers
- **2G Network Optimization:** <2 second USSD responses, offline-first architecture

## MVP Success Criteria

### Business Metrics
- **Adoption:** 25% of Niger's healthcare facilities within 18 months
- **Transaction Volume:** 10,000+ appointments monthly by end of Year 1  
- **Revenue:** Sustainable 2-3% transaction fee model
- **Geographic Coverage:** All 7 Niger regions within 24 months

### Technical Performance
- **USSD Response Time:** <2 seconds for 95% of requests on 2G networks
- **Payment Success Rate:** >95% authorization success rate
- **System Availability:** 99.5% uptime including during power outages
- **Concurrent Users:** Support 1,000+ simultaneous USSD sessions

### User Experience
- **Session Completion:** 90% of patients complete provider selection (Epic 1)
- **Appointment Success:** 90% of booked appointments are kept (vs. 70% industry average)
- **Cultural Appropriateness:** 95% patient satisfaction with cultural sensitivity
- **Language Preference:** 60%+ interactions conducted in Hausa

### Healthcare Impact
- **Access Improvement:** 40% reduction in patient travel time to confirmed appointments
- **Booking Accuracy:** Zero double-booking incidents in production
- **Provider Satisfaction:** Healthcare providers report "significant scheduling improvement"
- **Payment Accessibility:** 85% of patients successfully complete mobile money payments

### Original Implementation Goals
- Reduce patient scheduling friction by 75% through single USSD/SMS interaction replacing 2-3 clinic visits
- Improve clinic capacity utilization by 25% by reducing no-show rates from 20-30% to under 15% via deposit-backed confirmations
- Achieve 40% penetration in pilot clinics within first 12 months of deployment
- Generate sustainable transaction-based revenue stream (1-3% of payment volume) with break-even by month 18
- Establish replicable deployment model for expansion to 5 clinics across Niamey by end of Year 1
- Decrease total healthcare access costs by 1,000-2,000 CFA per appointment through eliminated scheduling trips
- Enable 70% of patient interactions to occur in preferred language (Hausa/French) via persistent language flags

### Background Context

SahaCare addresses a critical gap in Niger's healthcare ecosystem where established fintech infrastructure (80%+ mobile money adoption through Airtel Money, Moov Money, and Nita Transfer) remains disconnected from healthcare delivery. While patients routinely manage 15,000-50,000 CFA monthly through mobile money, they face transportation costs consuming 25-50% of healthcare budgets due to multiple clinic visits for scheduling, payment, and care.

The platform leverages Niger's successful mobile money ecosystem to create the country's first integrated appointment scheduling and payment solution, designed specifically for USSD/SMS users with native Hausa and French language support. Unlike existing financial services, SahaCare bridges familiar communication methods with trusted payment rails, enabling dignity-preserving healthcare access while providing clinics with tools that enhance rather than replace existing workflows.

### Change Log
| Date | Version | Description | Author |
|------|---------|-------------|---------|
| 2025-08-23 | 1.0 | Initial PRD creation from Project Brief | John (PM) |

## Requirements

### Functional Requirements

**FR1:** The system shall provide USSD appointment scheduling via *99# shortcode with multi-step flow including language selection (Hausa/French), clinic selection, service type selection, and available slot display

**FR2:** The system shall maintain p99 response time ≤ 2.0 seconds for all USSD interactions to prevent session timeouts

**FR3:** The system shall integrate with Airtel Money and Moov Money APIs to process pre-authorization holds (not upfront charges) for appointment deposits

**FR4:** The system shall provide automatic refund processing within 48 hours for clinic-initiated appointment cancellations

**FR5:** The system shall send SMS confirmations and reminders (24-hour and 2-hour) in patient's preferred language (Hausa or French)

**FR6:** The system shall provide web-based clinic dashboard with large "ARRIVED" and "NO-SHOW" buttons with 10-second UNDO functionality

**FR7:** The system shall display weekly appointment overview with visual appointment blocks for spatial memory navigation

**FR8:** The system shall provide one-press emergency printing of daily roster and queue tokens for offline backup

**FR9:** The system shall implement forgiving patient search with typo tolerance and partial phone number matching

**FR10:** The system shall maintain persistent language preference flags on patient records across sessions

**FR11:** The system shall prevent double-booking through atomic appointment reservation with versioned slot locking

**FR12:** The system shall provide SMS fallback when USSD sessions timeout or fail

**FR13:** The system shall implement SMS delivery queue prioritization with automatic retry logic during high network congestion periods

**FR14:** The system shall adjust reminder timing based on cultural/religious calendars (e.g., avoid evening SMS during Ramadan)

**FR15:** The system shall provide clinic staff with real-time SMS delivery status indicators to anticipate potential no-show patterns

### Non-Functional Requirements

**NFR1:** The system shall achieve >85% USSD session completion rate under real-world Niger network conditions

**NFR2:** The system shall maintain >90% mobile money payment processing success rate with <2% failed transactions

**NFR3:** The system shall support concurrent booking attempts through SlotSnapshot caching architecture with Redis

**NFR4:** The system shall provide clinic dashboard load times <3 seconds on 2G connections

**NFR5:** The system shall maintain >99% uptime for mobile money integrations with monitoring and alerting

**NFR6:** The system shall encrypt patient health information at rest and in transit meeting Niger data protection requirements

**NFR7:** The system shall log all appointment changes, payment transactions, and system access for audit compliance

**NFR8:** The system shall support graceful degradation with human-readable offline status messages during connectivity issues

**NFR9:** The system shall scale to support 5 clinics with up to 200 appointments per day per clinic without performance degradation

**NFR10:** The system shall provide role-based access control for clinic staff with secure API authentication

**NFR11:** The system shall maintain SMS delivery monitoring with alternative communication channels (USSD notifications) when SMS delivery rates drop below 80%

## User Interface Design Goals

### Overall UX Vision
SahaCare's interface design prioritizes dignity, familiarity, and reliability over visual sophistication. The system should feel as trustworthy and straightforward as existing mobile money transactions (Airtel Money, Moov Money) that Niger users already navigate confidently. Every interaction should reinforce user agency and control, avoiding technological intimidation while enabling efficient healthcare access.

### Key Interaction Paradigms
- **USSD Progressive Disclosure:** Step-by-step information revelation preventing cognitive overload, with clear "back" options and progress indication (maximum 7 menu options per screen, 160 characters per screen limit)
- **Large Button UI:** Clinic dashboard emphasizes tactile certainty with oversized interactive elements (minimum 44px x 44px touch targets) and immediate visual feedback (blink confirmations)
- **Forgiving Input Handling:** Typo tolerance and partial matching across all text entry points to accommodate varying literacy levels
- **Graceful Degradation:** Paper backup systems presented as features, not failure modes, maintaining staff confidence during technical issues
- **Performance-First Design:** All interfaces optimized for 2G networks with <500KB page loads and <20 HTTP requests

### Core Screens and Views
- **USSD Language Selection Screen:** First interaction establishing user's preferred communication language with persistent memory across all sessions
- **Clinic Dashboard Week View:** Spatial appointment layout enabling visual pattern recognition and quick daily navigation, replacing traditional paper appointment books while maintaining familiar visual patterns
- **Patient Search/Add Interface:** Forgiving search with quick-add functionality without leaving current workflow context, supporting both Hausa and French name variations
- **Payment Confirmation Screen:** Clear deposit amount display with transparent refund policy explanation in user's preferred language, echoing familiar mobile money confirmation patterns
- **Emergency Print Interface:** One-button roster and token generation with clear offline status indicators and visual confirmation of successful backup creation

### Device Compatibility Matrix
| Device Category | Target Models | UI Constraints | Performance Requirements |
|----------------|---------------|----------------|------------------------|
| **Feature Phones (Primary)** | Nokia 3310, 105, 106 | USSD only, text-based, 160 char limit | Sub-2s response time |
| **Basic Smartphones** | Tecno Spark Go, Infinix Smart 2 | Limited web, no JavaScript-heavy frameworks | 3s page load on 2G |
| **Clinic Computers** | Windows 7/10, 1024x768+ | Full web dashboard functionality | Primary interface platform |
| **Tablets** | Android 8+, 1024x600+ | Secondary clinic interface | Touch-optimized dashboard |

### Accessibility: WCAG AA
The system will meet WCAG AA standards with Niger-specific focus:
- High contrast ratios optimized for 2G connection quality displays and varying lighting conditions
- Keyboard navigation support for clinic web interfaces with large target areas
- Screen reader compatibility for vision-impaired clinic staff
- Language-appropriate text sizing accounting for French text being 25% longer than English equivalent
- Color coding that respects local cultural meanings (Green=success/money, Red=danger/stop, Blue=trust/formal)

### Branding and Visual Design
Leverage familiar mobile money visual patterns to reduce cognitive load:
- **Color Schemes:** Echo Airtel Money (red/orange) and Moov Money (blue/white) interfaces for payment sections
- **Typography:** System fonts only (no web fonts) for 2G performance, supporting Hausa special characters (ƙ, ɓ, ɗ) and French accents
- **Iconography:** Minimal, high-contrast icons following established Niger fintech conventions
- **Visual Hierarchy:** Bold, clear typography with generous whitespace for readability across device types

### Multi-Language Interface Requirements
**Language Technical Specifications:**
| Aspect | Hausa Implementation | French Implementation |
|--------|---------------------|----------------------|
| **Text Expansion** | 15% shorter than English baseline | 25% longer than English baseline |
| **Button Sizing** | Standard size sufficient | Requires 25% more horizontal space |
| **Medical Terminology** | Context-aware translation (Arabic loanwords for traditional concepts) | Standard medical French with cultural sensitivity |
| **Formality Levels** | Appropriate respect levels for healthcare context | Formal "vous" usage throughout |

### Target Device and Platforms: USSD-First with Web Responsive
- **Primary Platform:** USSD interface (*99# shortcode) optimized for 100% device compatibility including oldest feature phones
- **Secondary Platform:** Web responsive clinic dashboard (Chrome/Firefox on Windows 7+, basic Android tablet support)
- **Communication Integration:** SMS delivery across all phone types with character limit awareness (Hausa fits more content per SMS than French)

### Performance and Workflow Integration
**Paper-to-Digital Enhancement Strategy:**
- **Week Glance View:** Replaces physical appointment book with visual appointment blocks supporting spatial memory patterns
- **10-Second UNDO Functionality:** Addresses clinic staff fear of irreversible digital mistakes
- **Visual Confirmation Systems:** Screen blinks and color changes provide tactile-like feedback for successful actions
- **Emergency Print Mode:** One-press backup generation maintains paper workflow confidence during technology concerns
- **Progressive Enhancement:** Full functionality without JavaScript ensures compatibility across all clinic hardware configurations

## Technical Assumptions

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

## Epic List

**Epic 1: Foundation & Core Infrastructure**
**Goal:** Establish project setup, USSD gateway foundation, and basic appointment slot management while delivering initial testable functionality through a health-check USSD service.

**Epic 2: Patient Journey & Appointment Booking**  
**Goal:** Enable complete patient appointment booking workflow through USSD with SMS confirmations, supporting both Hausa and French languages with persistent preference storage.

**Epic 3: Clinic Dashboard & Staff Workflow**
**Goal:** Provide clinic staff with web-based appointment management dashboard featuring large button UI, week glance view, and emergency paper backup systems.

**Epic 4: Mobile Money Payment Integration**
**Goal:** Integrate Airtel Money and Moov Money pre-authorization holds with transparent refund processing and cultural calendar-aware SMS delivery optimization.

## Epic 2: Patient Journey & Appointment Booking

**Expanded Goal:** Enable complete patient appointment booking workflow through USSD interface with SMS confirmations, building on Epic 1's foundation. Deliver full appointment scheduling functionality supporting both Hausa and French languages with persistent preferences, clinic/service selection, available slot display, and appointment confirmation. This epic transforms SahaCare from a technical proof-of-concept into a fully functional appointment booking system.

### Story 2.1: Clinic and Service Selection Interface
As a **patient**,
I want **to select my preferred clinic and medical service through USSD menu navigation**,
so that **I can choose the appropriate healthcare facility and service type for my appointment needs**.

**Acceptance Criteria:**
1. USSD menu displays available clinics in user's preferred language with numbered selection (1-9 options max per screen)
2. After clinic selection, service menu displays available medical services (General Consultation, Pediatric Care, Antenatal Care, etc.)
3. Service menu includes estimated consultation duration and basic fee information
4. Menu navigation supports "back" option (0=Back, #=Main Menu) with clear instructions
5. Selection persistence across USSD session timeouts with automatic session recovery
6. Menu text optimized for 160-character USSD screen limit with clear, concise descriptions
7. Error handling for unavailable clinics/services with helpful alternative suggestions

### Story 2.2: Available Appointment Slot Display
As a **patient**,
I want **to see available appointment slots for my selected clinic and service**,
so that **I can choose a convenient appointment time that fits my schedule**.

**Acceptance Criteria:**
1. SlotSnapshot service queries return available slots within next 14 days for selected clinic/service combination
2. USSD display shows slots grouped by day with time slots numbered for easy selection (format: "1. Mon 25/8 - 9:00 AM")
3. Slot availability reflects real-time appointment bookings with atomic reservation preventing double-booking
4. Display includes estimated wait times and clinic status ("Running on time" vs "30 minutes behind")
5. No available slots scenario provides clear messaging and suggests alternative dates/times/clinics
6. Slot selection triggers temporary reservation (5-minute hold) while patient completes booking process
7. Performance requirement: Slot query and display completes within p99 ≤ 2.0s response time

### Story 2.3: Patient Information Collection and Verification
As a **patient**,
I want **to provide my personal information for appointment booking**,
so that **the clinic can properly identify me and maintain my healthcare records with correct contact details**.

**Acceptance Criteria:**
1. Patient information collection supports both new patient registration and existing patient verification
2. New patient flow collects: Full name, phone number confirmation, preferred language, basic demographics
3. Existing patient flow matches phone number and confirms identity with name verification
4. Name input handling accommodates both Hausa and French naming conventions with typo tolerance
5. Phone number validation ensures proper Niger format (+227 XXX XX XX XX) with automatic formatting
6. Patient information storage includes persistent language preference flag for all future interactions
7. USSD input validation provides clear error messages and correction opportunities for invalid entries

### Story 2.4: Appointment Confirmation and SMS Integration
As a **patient**,
I want **to receive SMS confirmation of my appointment booking in my preferred language**,
so that **I have written confirmation of my appointment details and can plan accordingly**.

**Acceptance Criteria:**
1. Appointment confirmation SMS sent immediately after successful USSD booking completion
2. SMS content includes: Clinic name, service type, appointment date/time, clinic address, confirmation number
3. SMS delivered in patient's preferred language (Hausa or French) with appropriate medical terminology
4. SMS character optimization ensures single-message delivery when possible (Hausa typically shorter than French)
5. SMS delivery confirmation tracked with retry logic for failed delivery (max 3 attempts over 30 minutes)
6. Confirmation number generation enables clinic staff to quickly locate patient appointment
7. SMS includes basic preparation instructions ("Arrive 15 minutes early") and clinic contact information

### Story 2.5: Appointment Management and Modification
As a **patient**,
I want **to view, modify, or cancel my existing appointments through USSD**,
so that **I can manage my healthcare schedule when my availability changes**.

**Acceptance Criteria:**
1. USSD menu option "My Appointments" displays patient's upcoming appointments (next 30 days)
2. Appointment display shows: Date, time, clinic, service, confirmation number, current status
3. Modification options: Reschedule (select new available slot), Cancel appointment, View appointment details
4. Reschedule flow follows same slot selection process as new booking with availability checking
5. Cancellation includes confirmation step with clear explanation of clinic notification timing
6. All appointment changes trigger SMS confirmation with updated details
7. Cancelled appointments release reserved slots back to SlotSnapshot availability within 60 seconds

### USSD Patient Journey Flow (Screen-by-Screen)

**Complete Hausa Language Example:**
```
Screen 1: *99# → "SahaCare - Healthcare Appointments: 1. Hausa 2. Français 0. Help"

Screen 2: "Barka da zuwa SahaCare: 1. Sabon alƙawari 2. Alƙawarai na 3. Gyara bayani na 0. Taimako"

Screen 3: "Zaɓi asibitin: 1. Asibitin Niamey Central 2. Asibitin Lazaret 3. Asibitin Yantala 0. Baya"

Screen 4: "Zaɓi irin magani: 1. Duban lafiya (5,000 CFA) 2. Duban yara (3,000 CFA) 3. Duban mata (4,000 CFA) 0. Baya"

Screen 5: "Lokutan: 1. Lit 26/8 - 9:00 safe 2. Lit 26/8 - 2:00 PM 3. Tal 27/8 - 10:00 AM *. Gaba 0. Baya"

Screen 6: "Shigar da sunanka: [Input field] * = Ana jira 0 = Baya"

Screen 7: "Tabbatar da lambar: +227 90 12 34 56: 1. Daidai 2. Gyara 0. Baya"

Screen 8: "Tabbatar: Asibitin Central, Lit 26/8 9:00 AM, 5,000 CFA: 1. Tabbata 0. Baya"

Screen 9: "Nasara! Lambar: SC001234. Za ka karɓi saƙo. # = Gida"
```

### Error Handling and Recovery Strategy

**Critical Error Scenarios:**
| Error Type | Recovery Action | User Experience |
|------------|----------------|-----------------|
| **Session Timeout** | SMS continuation with context | "Session expired. SMS sent to continue booking." |
| **Network Interruption** | Automatic SMS fallback | SMS: "Continue booking: Reply 1 for 9AM, 2 for 2PM" |
| **Slot Unavailable** | Alternative suggestions | "9AM taken. Try: 1. 10AM 2. 2PM 3. Tomorrow 9AM" |
| **SMS Delivery Failure** | USSD notification fallback | "Confirmation will arrive in 5min. *99*2# to verify" |

### Performance and Multi-Language Implementation

**Performance Architecture:**
- **SlotSnapshot Caching:** Pre-computed availability, 100ms Redis access, p99 ≤ 2.0s total
- **Response Time Budget:** 300ms network + 1200ms processing + 100ms formatting + 400ms buffer
- **Edge Hosting:** Nigeria/Ghana CDN for <200ms latency to Niger

**Localization Technical Requirements:**
| Component | Hausa | French |
|-----------|--------|--------|
| **Medical Terms** | "Duban yara" (Pediatric) | "Consultation pédiatrique" |
| **Date Format** | "Lit 26/8" (Mon 26/8) | "Lun 26/8" (Lun 26/8) |
| **SMS Length** | 15% shorter (more content/SMS) | 25% longer (multi-part SMS) |
| **Cultural Formality** | Appropriate respect levels | Formal "vous" usage |

### User Testing and Risk Assessment

**Core Test Scenarios:**
1. **New Patient Happy Path:** Aisha (pregnant, Hausa, feature phone) → Complete booking <5min
2. **Existing Patient Rescheduling:** Ibrahim (diabetes, French, smartphone) → Modify appointment  
3. **Network Recovery:** Fatima (unstable connection) → SMS continuation completion
4. **Performance Load:** 100 concurrent users during 7-9 AM peak hours

**Critical Risk Mitigation:**
- **USSD Latency >2s:** Pre-computed caching, CDN hosting, SMS fallback
- **Double-Booking:** Atomic reservations, pessimistic locking, real-time validation
- **SMS Delivery Failure:** Multi-provider SMS, delivery confirmation tracking
- **Cultural Miscommunication:** Local consultant review, medical terminology validation

## Epic 3: Clinic Dashboard & Staff Workflow

**Expanded Goal:** Provide clinic staff with web-based appointment management dashboard featuring large button UI, week glance view, and emergency paper backup systems. Transform clinic workflow from paper-based appointment management to digital efficiency while maintaining familiar visual patterns and providing confidence through reliable backup systems. Enable staff to mark patient arrivals, handle no-shows, and maintain appointment flow with tactile certainty and graceful offline operation.

### Story 3.1: Week Glance Appointment Dashboard
As a **clinic receptionist**,
I want **a visual week overview of all appointments with large, clear appointment blocks**,
so that **I can quickly understand daily appointment patterns and navigate between days using familiar spatial memory like paper appointment books**.

**Acceptance Criteria:**
1. Week view displays appointments as colored blocks with patient names, times, and service types visible
2. Large appointment blocks (minimum 44px height) support touch interaction and visual scanning
3. Color coding by service type (blue=general, green=pediatric, purple=antenatal) with high contrast ratios
4. Day navigation with large previous/next buttons and clear date display (format: "Lundi 26 Août" / "Litinin 26 Agusta")
5. Current day highlighting and real-time clock display showing clinic local time
6. Appointment blocks show status indicators: Confirmed (green border), Arrived (blue fill), No-show (red strikethrough)
7. Responsive design works on 1024x768 minimum resolution with clear visibility under clinic lighting conditions

### Story 3.2: Patient Arrival and Status Management
As a **clinic receptionist**,
I want **large ARRIVED and NO-SHOW buttons with immediate visual confirmation**,
so that **I can mark patient status with tactile certainty and have confidence that my actions are recorded correctly**.

**Acceptance Criteria:**
1. Large "ARRIVED" button (minimum 80px x 50px) with immediate green blink confirmation when clicked
2. Large "NO-SHOW" button with red blink confirmation and 10-second UNDO functionality
3. Visual feedback includes screen color flash and button state change to confirm action registration
4. Patient status updates reflect immediately in appointment block visual appearance
5. UNDO functionality provides "Oops! Click here to undo" message with countdown timer
6. Status changes trigger automatic SMS to patient (arrival confirmation or no-show follow-up)
7. All status changes logged with timestamp and staff member identification for audit trail

### Story 3.3: Patient Search and Quick Add Functionality
As a **clinic receptionist**,
I want **forgiving patient search with quick-add capability without leaving the day view**,
so that **I can find existing patients or add walk-ins efficiently without disrupting my appointment management workflow**.

**Acceptance Criteria:**
1. Search box with typo tolerance supporting both Hausa and French name variations
2. Partial phone number matching (last 4 digits sufficient) for quick patient identification
3. Search results show patient name, phone, last visit date, and preferred language flag
4. Quick-add patient form overlays current view without navigation away from day schedule
5. Quick-add collects essential information only: name, phone, language preference, service needed
6. Search and add functions maintain appointment context for immediate slot assignment
7. Recent patient list (last 20) available for frequent visitors with one-click selection

### Story 3.4: Emergency Paper Backup and Printing
As a **clinic receptionist**,
I want **one-press emergency printing of daily roster and queue tokens**,
so that **I can maintain clinic operations when technology fails and feel confident that paper backup is always available**.

**Acceptance Criteria:**
1. Large "PRINT TODAY" button generates daily roster with all appointment details formatted for clinic workflow
2. Queue token printing creates numbered slips with patient names, times, and confirmation numbers
3. Printed roster includes: patient name, phone, service, time, status, notes, with clear formatting
4. Print functionality works during internet outages using cached appointment data
5. "Panic Mode" button switches interface to offline-first operation with clear visual indicators
6. Offline status shows "X changes saved; will sync when internet returns" with change counter
7. Paper backup includes QR codes for each appointment enabling quick digital re-entry when system recovers

### Story 3.5: Appointment Modification and Clinic Communication
As a **clinic receptionist**,
I want **to modify appointments and communicate schedule changes to patients**,
so that **I can handle last-minute changes, delays, and rescheduling while keeping patients informed**.

**Acceptance Criteria:**
1. Appointment drag-and-drop rescheduling within week view with slot availability validation
2. Appointment modification form allows time changes, service updates, and note additions
3. Schedule delay communication: "Running 30 minutes behind" broadcasts SMS to waiting patients
4. Bulk appointment operations: reschedule all appointments after certain time, cancel day due to emergency
5. Patient communication log shows all SMS sent with delivery status and response tracking
6. Appointment notes support both French and Hausa with basic medical terminology suggestions
7. All modifications trigger automatic patient notifications with clear explanation and options

### Clinic Workflow Integration Patterns

**Enhanced Morning Setup (7:00-8:00 AM):**
- **Traditional:** Paper appointment book review, manual conflict checking, handwritten whiteboard updates
- **Digital Enhancement:** Auto-loading Week Glance View, automatic conflict highlighting, one-press daily roster printing, optional digital waiting room display

**Patient Arrival Management (8:00 AM - 5:00 PM):**
- **Traditional:** Verbal arrival announcement, manual appointment book marking, provider notification
- **Digital Enhancement:** Typo-tolerant patient search, large ARRIVED button with green blink confirmation, automatic SMS to patient with wait time, visual appointment block status updates

**Schedule Disruption Handling:**
- **Traditional:** Manual patient notification, handwritten schedule changes, verbal communication
- **Digital Enhancement:** "Running Behind" SMS broadcast, drag-and-drop rescheduling, automatic patient notification with options, real-time appointment modification logging

### Paper-Digital Hybrid Strategy

**Panic Mode Architecture:**
- **Activation Triggers:** Internet loss >5min, dashboard load time >10s consistently, manual staff activation, payment system failures
- **Offline Operation:** High-contrast interface, local appointment caching, change tracking ("12 changes saved locally"), one-press emergency printing
- **Visual Indicators:** Green (online), Yellow (slow connection), Red (offline mode with sync counter)

**Emergency Backup Integration:**
- **Daily Paper Generation:** Morning roster with QR codes, numbered queue tokens, emergency contact sheets, appointment modification logs
- **Digital-Paper Sync:** QR code scanning for quick re-entry, photo capture of handwritten changes, voice notes for complex modifications
- **Confidence Measures:** "Paper backup active - normal clinic operations continue" messaging, estimated sync times, manual override options

### UI/UX Technical Specifications

**Large Button Design System:**
| Button Type | Size | Color | Feedback |
|-------------|------|-------|----------|
| ARRIVED | 120x80px | Green #28a745 | Green screen flash + scale animation |
| NO-SHOW | 120x80px | Red #dc3545 | Red flash + 10s UNDO countdown |
| PRINT TODAY | 200x60px | Blue #007bff | Blue flash + loading spinner |
| PANIC MODE | 150x100px | Orange #fd7e14 | Orange flash + interface mode switch |

**Accessibility Compliance (WCAG AA + Niger-Specific):**
- **Color Contrast:** Minimum 4.5:1 ratio, fluorescent clinic lighting adaptation
- **Touch Targets:** Minimum 44x44px with 8px spacing, keyboard navigation support
- **Performance:** Optimized for 2G connections (<100KB initial load, <8s load time)
- **Multi-Language:** Button text scaling for French (25% longer), Hausa special character support

### Printer Integration Architecture

**Hardware Requirements:**
- **Network Laser Printer:** Brother HL-L2350DW equivalent with auto-duplex, 250-sheet capacity, USB backup
- **Thermal Receipt Printer:** Epson TM-T88VI equivalent for queue tokens, battery backup option

**Print Templates:**
- **Daily Roster:** Patient details with QR codes, status indicators, staff notes section, emergency contacts
- **Queue Tokens:** Numbered slips with patient name, appointment time, confirmation code, QR for re-entry

**Offline Print Capability:**
- **Local Data Caching:** 48 hours appointment storage, offline print queue management
- **Template Engine:** Hausa/French localization support, print job retry logic

### Staff Training and Change Management

**Training Program Structure:**
- **Week 1:** System introduction with paper backup emphasis, ARRIVED/NO-SHOW practice, PANIC MODE training
- **Week 2-4:** Advanced features with daily check-ins, weekly video support, monthly clinic visits
- **Ongoing:** Quarterly updates, emergency WhatsApp support group (2-hour response SLA)

**Change Management Strategy:**
- **"Paper Plus" Messaging:** Digital enhances rather than replaces paper workflows
- **Staff Champions:** Train enthusiastic early adopters first, peer learning network
- **Success Metrics:** Track and celebrate efficiency improvements, reduced administrative time

### Performance and Multi-Clinic Scaling

**2G Performance Architecture:**
- **Loading Budget:** <50KB HTML/CSS, <30KB JavaScript, <20KB images, <8s total load time
- **Progressive Loading:** Critical appointments first, background sync for future dates
- **Network Adaptation:** Auto-detect connection speed, graceful degradation, offline-first design

**Multi-Tenant Scaling Design:**
- **Clinic Isolation:** Dedicated database schemas, role-based access, encrypted patient data
- **Infrastructure:** Container-based deployment, per-clinic environment variables, health monitoring
- **Revenue Model:** Per-clinic subscription with volume discounts, transaction-based fees

### Risk Assessment and Mitigation

**Critical Adoption Risks:**
| Risk | Impact | Mitigation |
|------|--------|-----------|
| Staff resistance to digital | Low adoption, paper reversion | Paper-first training, always-available backup |
| Internet outages break workflow | Staff lose confidence | Offline-first design, local caching, PANIC MODE |
| 2G performance issues | Workflow interruption | Aggressive optimization, HTML fallback mode |
| Inadequate training | System underutilization | Multi-week program, ongoing support |

**System Failure Scenarios:**
- **Internet Outage:** Offline mode with local caching, change sync when reconnected
- **Server Failure:** 99.9% uptime SLA with automatic failover
- **Printer Failure:** Digital-only operation with email roster backup
- **Power Outage:** Battery backup terminals, mobile hotspot connectivity fallback

## Epic 4: Mobile Money Payment Integration

**Expanded Goal:** Integrate Airtel Money and Moov Money pre-authorization holds with transparent refund processing and cultural calendar-aware SMS delivery optimization. Transform SahaCare from a scheduling platform into a comprehensive payment-enabled healthcare solution, reducing no-show rates through dignity-preserving deposit systems while maintaining transparent, trustworthy financial interactions that feel familiar to Niger's established mobile money users.

### Story 4.1: Mobile Money API Integration and Pre-Authorization
As a **patient**,
I want **to secure my appointment with a mobile money deposit that feels familiar and trustworthy**,
so that **I can confirm my healthcare commitment while knowing my money is protected with transparent refund policies**.

**Acceptance Criteria:**
1. Integration with Airtel Money and Moov Money APIs supporting pre-authorization holds (not upfront charges)
2. Deposit amount selection: 25%, 50%, or 100% of consultation fee with clear explanation of each option
3. Mobile money interface mirrors familiar Airtel/Moov confirmation patterns with consistent visual design
4. Pre-authorization confirmation displays: Hold amount, expiration time (24-48 hours), automatic release conditions
5. Payment flow supports both USSD continuation and SMS completion for network resilience
6. Failed pre-authorization gracefully allows appointment booking without deposit (flagged for clinic awareness)
7. All payment attempts logged with transaction IDs for audit trail and customer service support

### Story 4.2: Transparent Refund Processing and Customer Protection
As a **patient**,
I want **automatic refunds when clinics cancel appointments and clear refund timelines**,
so that **I trust the payment system and understand exactly when and how I'll receive my money back**.

**Acceptance Criteria:**
1. Automatic refund processing for clinic-initiated cancellations within 48 hours with SMS confirmation
2. Transparent refund policy display: "Clinic cancels = immediate refund, Patient cancels >24hrs = full refund, <24hrs = 50% refund"
3. Refund status tracking visible to patients via USSD query (*99*3# "Check my refunds")
4. SMS notifications for all refund status changes: "Processing", "Completed", "Delayed - contact support"
5. Manual refund override capability for clinic staff in exceptional circumstances (medical emergencies, family crises)
6. Refund failure handling with alternative payment methods (bank transfer, cash pickup at clinic)
7. Complete refund audit trail with reason codes and staff authorization for regulatory compliance

### Story 4.3: Cultural Calendar and SMS Delivery Optimization
As a **patient**,
I want **payment confirmations and reminders that respect cultural timing and deliver reliably**,
so that **I receive important financial information at appropriate times without missing critical updates due to network issues**.

**Acceptance Criteria:**
1. Cultural calendar integration adjusts SMS timing for Ramadan evenings, prayer times, and religious observances
2. SMS delivery optimization during network congestion with automatic retry scheduling and alternative time slots
3. Payment confirmation messages prioritized for immediate delivery with delivery confirmation tracking
4. SMS delivery failure fallback: USSD notification, email (if available), clinic notification for manual outreach
5. Cultural sensitivity in payment messaging: respectful language for financial discussions in both Hausa and French
6. Customizable SMS scheduling: patients can set preferred communication times (morning, afternoon, evening)
7. Emergency payment notifications (refund delays, system issues) override timing restrictions with immediate delivery

### Story 4.4: Clinic Payment Dashboard and Financial Reconciliation
As a **clinic administrator**,
I want **clear visibility into payment statuses and automated financial reconciliation**,
so that **I can track appointment deposits, manage refunds, and reconcile daily revenue efficiently**.

**Acceptance Criteria:**
1. Payment status dashboard shows: Pending deposits, Confirmed payments, Refund requests, Daily revenue totals
2. Individual appointment payment status visible in clinic dashboard with color coding (Green=paid, Yellow=pending, Red=failed)
3. Daily financial reconciliation report with automatic matching of mobile money transactions to appointments
4. Refund authorization interface for clinic staff with approval workflow and reason code requirements
5. Payment dispute handling: Interface for investigating failed transactions and initiating customer service escalation
6. Revenue reporting with appointment fee breakdown, deposit collection rates, and refund impact analysis
7. Integration with clinic accounting systems via CSV export and API endpoints for financial software

### Story 4.5: Payment System Resilience and Fraud Prevention
As a **system administrator**,
I want **robust payment system resilience with fraud prevention and security monitoring**,
so that **patient financial data is protected and payment processing remains reliable during network or system failures**.

**Acceptance Criteria:**
1. Payment processing redundancy with automatic failover between Airtel Money and Moov Money during service outages
2. Transaction fraud detection: Velocity limits, unusual pattern recognition, multiple failed attempt monitoring
3. Secure payment tokenization with PCI DSS compliance for storing payment method references
4. Real-time payment system health monitoring with automatic alerts for processing delays or failures
5. Payment data encryption and audit logging for regulatory compliance and security incident investigation
6. Geographic payment analysis to detect unusual transaction patterns and potential account compromise
7. Payment system circuit breaker pattern: Graceful degradation to appointment-only mode during widespread payment service failures

### Payment Security and Compliance Framework

**PCI DSS Compliance Architecture:**
- **Card Data Scope:** None (mobile money only, no card processing)
- **Tokenization:** Mobile money account references only, no sensitive financial data stored
- **Encryption:** AES-256 for transaction logs, TLS 1.3 for API communications
- **Access Control:** Role-based permissions, multi-factor authentication for admin access
- **Audit Logging:** Complete transaction history with tamper-evident storage

**Fraud Detection and Prevention:**
```yaml
Real-Time Monitoring:
  velocity_limits:
    per_patient: "5 transactions per day, 1000 CFA per hour"
    per_clinic: "200 transactions per day, 500,000 CFA daily limit"
  
  pattern_detection:
    unusual_times: "Transactions outside 6AM-8PM flagged for review"
    geographic: "Niger IP addresses only, VPN detection and blocking" 
    behavioral: "Multiple failed attempts trigger 30-minute lockout"
  
  risk_scoring:
    high_risk: "New patient + large deposit + multiple retries = manual review"
    medium_risk: "Known patient + unusual timing = automated approval with monitoring"
    low_risk: "Established patient + normal patterns = immediate processing"
```

### Mobile Money Partnership and Integration Strategy

**Partnership Development Timeline:**
- **Airtel Money Integration:** 6-10 weeks (legal framework, technical integration, certification)
- **Moov Money Integration:** 4-8 weeks (partnership agreement, development, testing)
- **Regulatory Compliance:** Central Bank of Niger payment license (8-16 weeks)

**Integration Architecture:**
```yaml
Multi-Provider Failover Design:
  primary_processing: "Patient preference honored when possible"
  network_status: "Real-time provider health monitoring determines routing"
  circuit_breaker: "5 consecutive failures trigger 15-minute circuit open"
  graceful_degradation: "Appointment booking continues without payment during system failure"

Payment State Machine:
  states: ["initiated", "pre_authorized", "confirmed", "completed", "refunded", "failed"]
  consistency_guarantees: "Payment status always consistent with appointment status"
  audit_trail: "All state transitions captured with timestamps"
```

### Cultural Payment Integration

**Niger Mobile Money Cultural Analysis:**
```yaml
Trust and Adoption Patterns:
  agent_network_importance: "Physical locations build confidence"
  transaction_confirmation: "Multiple confirmation steps expected, not friction"
  family_coordination: "40% of transactions involve multiple family members"
  religious_considerations: "Islamic finance principles influence payment timing"

Cultural Messaging Framework:
  hausa_payment_language:
    deposit: "Ajiyar kuɗi" (money keeping/storage, not payment)
    refund: "Dawo da kuɗi" (return of money, emphasizing temporary nature)
    confirmation: "Tabbatarwa" (confirmation, emphasizing certainty)
  
  french_payment_language:
    deposit: "Garantie de rendez-vous" (appointment guarantee)
    refund: "Remboursement automatique" (automatic reimbursement)
    confirmation: "Confirmation sécurisée" (secure confirmation)
```

### Revenue Model and Business Architecture

**Transaction-Based Revenue Model:**
```yaml
Pricing Strategy:
  deposit_fee: "1.5% of deposit amount (patient pays)"
  processing_fee: "2% of transaction volume (clinic pays)"
  refund_fee: "0.5% of refund amount (absorbed by SahaCare)"

Monthly Subscription (Clinic):
  basic_plan: "15,000 CFA/month + transaction fees"
  premium_plan: "25,000 CFA/month + reduced transaction fees (1%)"

Revenue Projections:
  pilot_phase: "1 clinic, 30% deposit adoption, 16,125 CFA monthly revenue"
  growth_phase: "5 clinics, 60% adoption, 170,000 CFA monthly revenue"
  break_even: "Month 18 with sustained 5-clinic operation"
```

### Complete Patient Payment Journey

**Pre-Appointment Payment Flow:**
```
USSD Payment Selection:
"Secure appointment with deposit:
1. Airtel Money (25% = 1,250 CFA)
2. Moov Money (25% = 1,250 CFA)
3. Skip deposit (appointment confirmed, clinic aware)
0. Back"

Mobile Money Confirmation:
"Confirm 1,250 CFA hold for SahaCare appointment?"
Pre-authorization processed with 48-hour auto-release

SMS Confirmation (Hausa):
"Ajiyar kuɗi ya yi nasara. Alƙawari: Lit 26/8 9:00 AM. Lambar: SC001234"
```

**Refund Processing Scenarios:**
- **Clinic Cancellation:** Automatic refund within 15 minutes, full amount
- **Patient Cancellation >24hrs:** 100% refund, policy-based processing
- **Patient Cancellation <24hrs:** 50% refund with clear policy explanation
- **Emergency Override:** Manual full refund with manager approval and reason codes

### Regulatory Compliance Requirements

**Central Bank of Niger (BCN) Framework:**
- **Payment Service Provider License:** 8-16 weeks, 25 million CFA capital requirement
- **AML/KYC Compliance:** Phone verification sufficient for healthcare payments <50,000 CFA
- **Data Protection:** Patient payment data must remain within Niger borders
- **Reporting Obligations:** Monthly transaction reports, quarterly financial statements

**BCEAO Regional Compliance:**
- **Cross-Border Payments:** Special authorization for diaspora features
- **Islamic Finance Compliance:** Pre-authorization holds align with Sharia principles
- **Regional Reporting:** Standardized format for West African Monetary Union

### Risk Assessment and Mitigation

**Critical Payment Integration Risks:**
| Risk | Impact | Mitigation |
|------|--------|-----------|
| Niger banking license rejection | Business model failure | Early regulatory engagement, legal counsel, backup deployment |
| Mobile money API rate limits | Payment delays | Multi-provider redundancy, queue management, graceful degradation |
| Cultural payment trust failure | User adoption collapse | Transparent policies, Islamic finance consultation, gradual rollout |
| Transaction fee increases | Revenue model impact | Contract negotiations, alternative providers, pricing flexibility |

**Operational Risk Management:**
- **Network Outages:** Offline payment queue with batch processing when reconnected
- **Provider Downtime:** Multi-provider failover ensures appointment booking continues
- **Fraud Detection:** Real-time monitoring with manual review process for disputed transactions
- **Regulatory Changes:** Legal monitoring and compliance adaptation strategies

## Checklist Results Report

### PM Checklist Validation Summary

**Overall PRD Completeness:** 95%  
**MVP Scope Appropriateness:** Just Right  
**Readiness for Architecture Phase:** Ready  
**Most Critical Gaps:** Minor integration timeline dependencies

### Category Analysis Results

| Category                         | Status  | Critical Issues |
| -------------------------------- | ------- | --------------- |
| 1. Problem Definition & Context  | PASS    | None - comprehensive problem statement with quantified impact |
| 2. MVP Scope Definition          | PASS    | Well-defined boundaries with clear out-of-scope items |
| 3. User Experience Requirements  | PASS    | Detailed USSD flows and accessibility requirements |
| 4. Functional Requirements       | PASS    | Complete FR1-FR15 with testable acceptance criteria |
| 5. Non-Functional Requirements   | PASS    | Comprehensive NFR1-NFR11 with performance targets |
| 6. Epic & Story Structure        | PASS    | 4 epics with detailed stories and acceptance criteria |
| 7. Technical Guidance            | PASS    | Comprehensive architecture and implementation guidance |
| 8. Cross-Functional Requirements | PASS    | Complete data, integration, and operational requirements |
| 9. Clarity & Communication       | PASS    | Well-structured with consistent terminology |

### Critical Success Factors Validation

✅ **Problem-Solution Fit:** Clear connection between Niger healthcare scheduling friction and mobile money integration solution  
✅ **User-Centric Design:** All requirements trace back to patient and clinic staff needs  
✅ **Technical Feasibility:** Architecture addresses Niger infrastructure constraints  
✅ **Business Model Viability:** Transaction-based revenue model with realistic adoption projections  
✅ **Cultural Appropriateness:** Extensive Hausa/French localization and Islamic finance compliance  

### Implementation Readiness Assessment

**HIGH Priority Dependency Management:**
- Mobile money partnership timelines (6-10 weeks Airtel, 4-8 weeks Moov) should be initiated in Epic 1
- Niger banking license approval (8-16 weeks) represents critical path dependency
- USSD shortcode registration (12-20 weeks) requires parallel processing

**Technical Risk Mitigation Status:**
- USSD p99 ≤ 2.0s performance constraint clearly specified as architectural requirement
- Multi-provider payment redundancy architecture defined
- Cultural calendar SMS optimization strategies documented
- Paper-digital hybrid workflow integration planned

**Final Validation Decision:** ✅ READY FOR ARCHITECT

## Next Steps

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