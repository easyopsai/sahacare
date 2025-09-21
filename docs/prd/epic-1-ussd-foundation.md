# Epic 1: USSD Foundation & Patient Access

## Epic Overview

**Epic Title:** USSD Foundation & Patient Access  
**Epic ID:** EPIC-001  
**Priority:** Critical (MVP Phase 1)  
**Estimated Effort:** 8-10 weeks  
**Dependencies:** None (Foundation Epic)  

## Epic Description

Establish the core USSD interface (*99#) that enables patients across Niger to discover healthcare providers, check appointment availability, and initiate booking workflows using only feature phones on 2G networks. This epic forms the foundational patient access layer for the entire SahaCare platform.

## Business Value

- **Primary Value:** Unlocks healthcare access for 85% of Niger's population with feature phones
- **Impact Metrics:** Target 1,000+ daily USSD sessions within 3 months of launch
- **Success Criteria:** <2 second response times, 90%+ session completion rate
- **Strategic Importance:** Differentiates SahaCare from smartphone-dependent competitors

## Target Users

**Primary:** Rural and semi-urban patients in Niger
- Age: 18-65 years old  
- Device: Feature phones with USSD capability
- Network: Primarily 2G with intermittent connectivity
- Language: Hausa preferred, French secondary
- Tech comfort: Basic mobile phone usage

## User Journey Scope

This epic covers the patient journey from:
1. **Discovery** → Dialing *99# and learning about SahaCare
2. **Provider Search** → Finding healthcare providers by location/specialty  
3. **Availability Check** → Viewing real-time appointment slots via SlotSnapshot
4. **Session Management** → Maintaining USSD state across menu navigation
5. **Handoff** → Transitioning to appointment booking (Epic 2) or payment (Epic 3)

## Technical Architecture

### USSD Gateway Integration
- **Niger Telecom USSD Gateway** integration via *99# shortcode
- **Session Management:** Redis-backed USSD session state with 5-minute TTL
- **Response Optimization:** <2 second target response time for 95% of requests

### Core Services
- **USSD Controller:** `/apps/ussd-gateway/src/controllers/ussd.controller.ts`
- **Session Service:** USSD session state management and menu navigation  
- **Provider Lookup Service:** `/apps/ussd-gateway/src/services/patient-lookup.service.ts`
- **Menu Service:** `/apps/ussd-gateway/src/services/ussd-menu.service.ts`

### Integration Points
- **SlotSnapshot Service** (`@sahacare/cache`) for real-time availability
- **Localization Service** (`@sahacare/localization`) for Hausa/French menus
- **Provider Network Service** (Epic 2 dependency) for healthcare provider data

## Detailed User Stories

### Story 1.1: USSD Service Discovery
**As a** patient in Niger **I want to** dial *99# on my feature phone **so that** I can access SahaCare healthcare services without internet.

**Acceptance Criteria:**
- [ ] Patient dials *99# and receives welcome menu within 2 seconds
- [ ] Welcome message displays in patient's preferred language (Hausa/French)
- [ ] Menu options are clearly numbered (1-9) for easy navigation
- [ ] Service respects Islamic prayer times (displays culturally appropriate timing)
- [ ] System handles network interruptions gracefully with session recovery

**Technical Requirements:**
- USSD gateway responds to *99# shortcode requests
- Language preference detection based on network operator or explicit selection
- Redis session storage with automatic cleanup after 5 minutes of inactivity
- Islamic calendar integration for prayer time awareness

### Story 1.2: Language Selection & Cultural Setup
**As a** patient **I want to** select my preferred language (Hausa/French) **so that** I can interact with the healthcare system in my native tongue.

**Acceptance Criteria:**
- [ ] First-time users see language selection menu: "1. Hausa, 2. Français"
- [ ] Language preference is stored for future sessions (linked to phone number)
- [ ] All subsequent menus and messages appear in selected language
- [ ] Medical terminology translations are culturally appropriate and accurate
- [ ] System remembers language choice across multiple USSD sessions

**Technical Requirements:**
- Localization service integration with medical terminology database
- Phone number-based preference storage in Redis/PostgreSQL
- Cultural context awareness for medical terms and scheduling concepts

### Story 1.3: Healthcare Provider Discovery
**As a** patient **I want to** find healthcare providers near my location **so that** I can see what medical services are available to me.

**Acceptance Criteria:**
- [ ] Patient can search providers by region/city using numbered menu selection
- [ ] Results show provider name, specialty, and general location
- [ ] Maximum 5 providers per screen to prevent USSD message overflow
- [ ] "More" option available when >5 providers match search criteria
- [ ] Each provider shows basic availability status (Available Today / Booked / Closed)

**Technical Requirements:**
- Provider network service integration
- Location-based search with Niger geographic regions
- Results pagination optimized for USSD character limits (160 chars max)
- Real-time availability integration with SlotSnapshot caching

### Story 1.4: Provider Details & Specialty Information
**As a** patient **I want to** view detailed information about a healthcare provider **so that** I can determine if they meet my medical needs.

**Acceptance Criteria:**
- [ ] Provider detail screen shows: name, specialty, location, operating hours
- [ ] Medical specialties displayed in patient's preferred language
- [ ] Operating hours respect Islamic prayer times and cultural considerations
- [ ] Contact information provided (if direct contact is allowed)
- [ ] Clear navigation back to provider list or forward to appointment booking

**Technical Requirements:**
- Provider information database integration
- Islamic prayer time calculation for operating hours display
- Medical specialty translations in Hausa and French
- Navigation state management in USSD session

### Story 1.5: Real-time Availability Check
**As a** patient **I want to** see current appointment availability **so that** I know if I can book an appointment today or this week.

**Acceptance Criteria:**
- [ ] Availability shows "Today", "Tomorrow", "This Week", "Next Available" options
- [ ] Each option displays actual available time slots (morning/afternoon/evening)
- [ ] Sold out time periods clearly marked as "Fully Booked"
- [ ] Islamic prayer times automatically excluded from available slots
- [ ] Updates reflect real-time changes from SlotSnapshot cache

**Technical Requirements:**
- SlotSnapshot cache integration for atomic availability queries
- Islamic calendar API for prayer time calculations
- Real-time cache invalidation when appointments are booked/cancelled
- Cultural time period definitions (morning = 8-12, afternoon = 2-6, evening = 6-8)

### Story 1.6: USSD Session Management
**As a** patient **I want to** navigate through multiple USSD menus **so that** I can explore options without losing my progress or having to restart.

**Acceptance Criteria:**
- [ ] Back navigation available with "0" option on all sub-menus
- [ ] Session maintains user context (language, provider selection, etc.)
- [ ] Clear menu breadcrumbs showing current location in navigation
- [ ] Session timeout after 5 minutes of inactivity with graceful recovery
- [ ] Network interruption recovery allows returning to last menu state

**Technical Requirements:**
- Redis-based session state management with 5-minute sliding expiration
- Navigation stack tracking for back button functionality
- Session recovery mechanism for network interruptions
- Breadcrumb generation optimized for USSD character limits

### Story 1.7: Appointment Booking Handoff
**As a** patient **I want to** proceed from provider selection to appointment booking **so that** I can secure a healthcare appointment.

**Acceptance Criteria:**
- [ ] After selecting provider and time slot, clear "Book Appointment" option appears
- [ ] Handoff to Epic 2 (Appointment Management) preserves all selection context
- [ ] Patient information requirements clearly communicated before proceeding
- [ ] Option to return to provider search if patient wants to explore alternatives
- [ ] Session context includes: provider ID, time slot, patient language preference

**Technical Requirements:**
- Epic 2 service integration for appointment booking workflow
- Context preservation across service boundaries
- Clear API contracts between USSD Foundation and Appointment Management
- Session data structure supporting multi-epic user journeys

## Technical Implementation Details

### USSD Message Structure
```
SahaCare Health *99#
1. Find Doctor
2. My Appointments  
3. Help
4. Language: Hausa
```

### Session Data Model
```typescript
interface USSDSession {
  sessionId: string;
  phoneNumber: string;
  language: 'hausa' | 'french';
  currentMenu: string;
  navigationStack: string[];
  selectedProvider?: string;
  selectedTimeSlot?: string;
  lastActivity: Date;
}
```

### Performance Requirements
- **Response Time:** <2 seconds for 95% of USSD requests
- **Throughput:** Support 1,000 concurrent USSD sessions
- **Availability:** 99.5% uptime including during Niger power outages
- **Session Recovery:** 95% session recovery rate after network interruptions

### Security & Privacy
- Phone number hashing for session identification
- No sensitive medical data stored in USSD sessions
- Session data encrypted in Redis cache
- Automatic session cleanup after expiration

## Definition of Done

Epic 1 is complete when:
- [ ] All 7 user stories have passed UAT with Niger test users
- [ ] USSD gateway integration fully functional with *99# shortcode
- [ ] Response times consistently <2 seconds on simulated 2G networks
- [ ] Hausa and French translations validated by native speakers
- [ ] Islamic calendar integration working correctly for Niger timezone
- [ ] SlotSnapshot integration providing real-time availability data
- [ ] Session management handles network interruptions gracefully
- [ ] 100 concurrent users can navigate USSD menus without degradation
- [ ] Epic 2 handoff successfully preserves all user context

## Risks & Mitigation

**Risk 1: Niger Telecom USSD Gateway Reliability**
- *Mitigation:* Establish SLA with Niger Telecom, implement retry mechanisms, fallback SMS option

**Risk 2: 2G Network Response Time Challenges**
- *Mitigation:* Aggressive caching, message optimization, response time monitoring

**Risk 3: Cultural/Language Accuracy**
- *Mitigation:* Native speaker validation, medical terminology review board

**Risk 4: SlotSnapshot Cache Performance**
- *Mitigation:* Load testing, cache warming strategies, Redis optimization

## Success Metrics

**Quantitative:**
- 90% USSD session completion rate (users who complete provider selection)
- <2 second average response time for USSD requests
- 95% user satisfaction with language and cultural appropriateness
- 1,000+ daily active USSD sessions within 3 months

**Qualitative:**
- Users report that USSD interface is "easy to understand"
- Healthcare providers see increase in appointment bookings via USSD
- Cultural feedback indicates respectful and appropriate healthcare access