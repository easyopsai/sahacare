# Epic 2: Appointment Management & Scheduling

## Epic Overview

**Epic Title:** Appointment Management & Scheduling  
**Epic ID:** EPIC-002  
**Priority:** Critical (MVP Phase 1)  
**Estimated Effort:** 10-12 weeks  
**Dependencies:** Epic 1 (USSD Foundation) - receives handoff context  

## Epic Description

Enable comprehensive appointment lifecycle management from booking through completion, including slot management, conflict resolution, modification capabilities, and cultural scheduling considerations. This epic transforms provider discovery (Epic 1) into confirmed healthcare appointments while preventing double-booking through the SlotSnapshot caching system.

## Business Value

- **Primary Value:** Eliminates appointment double-booking and reduces patient travel waste
- **Impact Metrics:** Target 90% appointment completion rate (vs current 70% industry average)
- **Success Criteria:** Zero double-booking incidents, 95% slot accuracy, <8 second booking completion
- **Strategic Importance:** Core differentiator enabling reliable healthcare scheduling in Niger

## Target Users

**Primary:** Patients completing appointment booking workflow
- Context: Arriving from Epic 1 with provider and time slot selections
- Need: Convert availability into confirmed appointment with payment
- Expectation: Simple, fast booking with immediate confirmation

**Secondary:** Healthcare providers managing appointment schedules
- Context: Managing daily appointment flow and patient coordination
- Need: Real-time visibility into bookings, cancellations, and modifications
- Expectation: Reliable system that prevents scheduling conflicts

## User Journey Scope

This epic covers the patient journey from:
1. **Booking Initiation** → Receiving Epic 1 handoff with provider/slot context
2. **Patient Information Capture** → Collecting minimal required patient details
3. **Appointment Confirmation** → Creating confirmed appointment in SlotSnapshot system
4. **Payment Processing Handoff** → Transitioning to Epic 3 for mobile money payment
5. **Appointment Management** → Supporting modifications, cancellations, and provider coordination

## Technical Architecture

### Core Services
- **Appointment Booking Service:** `/apps/appointment-domain/src/services/`
- **SlotSnapshot Service:** `/apps/appointment-domain/src/services/slot-snapshot.service.ts`
- **Cultural Scheduling Service:** `/apps/appointment-domain/src/services/cultural-scheduling.service.ts`
- **Provider Network Service:** `/apps/appointment-domain/src/services/provider-network.service.ts`

### Data Management
- **SlotSnapshot Caching:** Redis-backed atomic slot reservations with TTL
- **Appointment Database:** PostgreSQL with Niger timezone and cultural calendar integration
- **Conflict Resolution:** Distributed locking mechanisms for high-concurrency booking

### Integration Points
- **Epic 1 Handoff:** Receives USSD session context with provider/slot selections
- **Epic 3 Handoff:** Passes confirmed appointment to mobile money payment processing
- **Islamic Calendar API:** Prayer time and cultural event scheduling integration
- **Provider Network:** Real-time provider availability and schedule management

## Detailed User Stories

### Story 2.1: Appointment Booking Handoff Reception
**As a** patient continuing from provider selection (Epic 1) **I want to** seamlessly transition to appointment booking **so that** I can complete my healthcare scheduling without starting over.

**Acceptance Criteria:**
- [ ] Receives Epic 1 context: provider ID, selected time slot, patient language preference
- [ ] Displays booking summary: "Book with Dr. [Name] on [Date] at [Time]"
- [ ] Preserves cultural context including prayer time considerations
- [ ] Validates that selected slot is still available before proceeding
- [ ] Handles slot unavailability gracefully with alternative options

**Technical Requirements:**
- Epic 1 session context integration with preserved user state
- Real-time SlotSnapshot availability verification before booking confirmation
- Cultural calendar integration for time slot validation
- Session state preservation across service boundaries

### Story 2.2: Minimal Patient Information Collection
**As a** patient **I want to** provide only essential information for my appointment **so that** I can complete booking quickly without extensive form filling.

**Acceptance Criteria:**
- [ ] Collects only required information: name, age range, primary complaint/reason
- [ ] Age ranges provided as menu options (18-30, 31-50, 51-70, 70+) for privacy
- [ ] Primary complaint uses common medical categories in patient's language
- [ ] Phone number automatically captured from USSD session
- [ ] Optional emergency contact information with clear skip option

**Technical Requirements:**
- USSD-optimized data collection with minimal keypad input
- Medical complaint categorization in Hausa and French
- Phone number extraction from USSD session context
- Data validation with cultural considerations (name formats, etc.)

### Story 2.3: Islamic Calendar & Cultural Scheduling
**As a** patient **I want to** book appointments that respect Islamic prayer times and cultural considerations **so that** my healthcare visit aligns with my religious practices.

**Acceptance Criteria:**
- [ ] Automatically excludes prayer times from available appointment slots
- [ ] Provides buffer time before/after prayers (15 minutes minimum)
- [ ] Considers Islamic holidays and Friday prayer requirements
- [ ] Offers culturally appropriate time descriptions ("After Dhuhr prayer", "Before Maghrib")
- [ ] Allows patient to specify prayer time preferences if different from standard

**Technical Requirements:**
- Islamic calendar API integration for Niger timezone (GMT+1)
- Prayer time calculation service with seasonal adjustments
- Cultural time period mapping to standard appointment slots
- Holiday calendar integration affecting appointment availability

### Story 2.4: SlotSnapshot Atomic Booking
**As a** patient **I want to** secure my appointment slot immediately upon confirmation **so that** no other patient can book the same time while I'm completing the process.

**Acceptance Criteria:**
- [ ] Slot reservation occurs atomically when patient confirms booking intent
- [ ] Reserved slot has 10-minute TTL for payment completion
- [ ] Other patients see slot as "temporarily unavailable" during reservation
- [ ] Failed reservations immediately release slot for other patients
- [ ] Booking confirmation only occurs after successful slot lock acquisition

**Technical Requirements:**
- Redis distributed locking for atomic slot reservations
- TTL-based slot release mechanism with automatic cleanup
- Race condition handling for simultaneous booking attempts
- Rollback mechanisms for failed booking transactions

### Story 2.5: Appointment Confirmation & Summary
**As a** patient **I want to** receive clear confirmation of my booked appointment **so that** I know exactly when and where to go for my healthcare visit.

**Acceptance Criteria:**
- [ ] Confirmation displays: provider name, date, time, location, patient reference number
- [ ] Time displayed in patient's cultural context ("After Asr prayer - 3:30 PM")
- [ ] Location includes clear directions or landmarks familiar to local patients
- [ ] Reference number provided for future appointment inquiries
- [ ] Next steps clearly explained including payment process (Epic 3 handoff)

**Technical Requirements:**
- Appointment reference number generation with collision avoidance
- Cultural time formatting with Islamic prayer time references
- Provider location data with local landmark information
- Epic 3 payment handoff with appointment context preservation

### Story 2.6: Appointment Modification & Cancellation
**As a** patient **I want to** modify or cancel my appointment if my circumstances change **so that** I can manage my healthcare schedule flexibly.

**Acceptance Criteria:**
- [ ] Modification available via USSD menu option "My Appointments"
- [ ] Shows current appointments with modification options
- [ ] Reschedule option shows alternative available slots
- [ ] Cancellation option releases slot immediately for other patients
- [ ] Modification preserves payment status and patient information

**Technical Requirements:**
- Patient appointment lookup by phone number
- SlotSnapshot integration for finding alternative appointment slots
- Payment status preservation during appointment modifications
- Atomic operations for appointment updates with conflict resolution

### Story 2.7: Provider Schedule Management
**As a** healthcare provider **I want to** manage my appointment schedule in real-time **so that** I can coordinate patient flow and handle scheduling changes.

**Acceptance Criteria:**
- [ ] Real-time view of daily appointments with patient information
- [ ] Ability to mark appointments as completed, no-show, or cancelled
- [ ] Emergency rescheduling capability for provider availability changes
- [ ] Patient contact information for appointment coordination
- [ ] Integration with clinic workflow and patient arrival management

**Technical Requirements:**
- Provider dashboard integration (Epic 5 dependency preview)
- Real-time appointment status updates with SlotSnapshot synchronization
- Provider authentication and authorization for schedule access
- Patient privacy controls with minimal information exposure

### Story 2.8: High-Concurrency Booking Handling
**As the** system **I need to** handle multiple simultaneous appointment booking attempts **so that** the platform remains reliable during peak usage periods.

**Acceptance Criteria:**
- [ ] Supports 100+ concurrent booking attempts without degradation
- [ ] Prevents double-booking even under high load conditions
- [ ] Maintains <8 second booking completion times during peak usage
- [ ] Provides clear feedback when slots become unavailable during booking process
- [ ] Automatically retries failed operations with exponential backoff

**Technical Requirements:**
- Distributed locking mechanisms with Redis cluster support
- Database connection pooling optimized for Niger network conditions
- Circuit breaker pattern for external service dependencies
- Comprehensive error handling and retry mechanisms

### Story 2.9: Appointment Reminder System
**As a** patient **I want to** receive appointment reminders **so that** I don't miss my scheduled healthcare visit.

**Acceptance Criteria:**
- [ ] SMS reminder sent 24 hours before appointment via Orange Niger gateway
- [ ] Reminder includes appointment details and preparation instructions
- [ ] Cultural sensitivity in reminder timing (avoids prayer times for SMS delivery)
- [ ] Option to confirm attendance or request modification via SMS reply
- [ ] Automatic reminder for payment completion if outstanding

**Technical Requirements:**
- Integration with Epic 6 (Communication) for SMS delivery
- Scheduled task processing for reminder generation
- SMS content localization in patient's preferred language
- Payment status integration for payment reminder logic

## Technical Implementation Details

### SlotSnapshot Data Model
```typescript
interface SlotSnapshot {
  providerId: string;
  date: string; // YYYY-MM-DD
  timeSlot: string; // ISO time format
  status: 'available' | 'reserved' | 'booked' | 'blocked';
  reservedBy?: string; // phone number hash
  reservedUntil?: Date; // TTL for reservations
  culturalContext?: {
    prayerTimeBuffer: boolean;
    holidayConflict: boolean;
    customRestrictions: string[];
  };
}
```

### Appointment Entity
```typescript
interface Appointment {
  id: string;
  patientPhoneHash: string;
  providerId: string;
  appointmentDate: Date;
  timeSlot: string;
  status: 'confirmed' | 'completed' | 'cancelled' | 'no-show';
  patientInfo: {
    name: string;
    ageRange: '18-30' | '31-50' | '51-70' | '70+';
    primaryComplaint: string;
    emergencyContact?: string;
  };
  culturalPreferences: {
    language: 'hausa' | 'french';
    prayerTimeAware: boolean;
    specialRequests?: string[];
  };
  paymentStatus: 'pending' | 'authorized' | 'completed' | 'failed';
  referenceNumber: string;
  createdAt: Date;
  updatedAt: Date;
}
```

### Performance Requirements
- **Booking Completion:** <8 seconds from Epic 1 handoff to Epic 3 handoff
- **Concurrent Users:** Support 100+ simultaneous booking attempts
- **Slot Accuracy:** 99.9% accuracy in slot availability reporting
- **Double-booking Prevention:** Zero tolerance for scheduling conflicts

### Cultural Scheduling Algorithm
```typescript
interface PrayerTimeContext {
  location: 'niger'; // Supports future expansion
  timezone: 'Africa/Niamey';
  prayers: {
    fajr: string;
    dhuhr: string;
    asr: string;
    maghrib: string;
    isha: string;
  };
  bufferMinutes: 15; // Buffer before/after prayers
  fridayPrayerExtension: 60; // Extended buffer for Friday prayers
}
```

## Integration Architecture

### Epic 1 → Epic 2 Handoff
```typescript
interface Epic1Context {
  sessionId: string;
  selectedProviderId: string;
  selectedTimeSlot: string;
  patientLanguage: 'hausa' | 'french';
  culturalPreferences: {
    prayerTimeAware: boolean;
    preferredTimeDescriptions: 'cultural' | 'standard';
  };
}
```

### Epic 2 → Epic 3 Handoff
```typescript
interface Epic3Context {
  appointmentId: string;
  providerId: string;
  appointmentDetails: {
    date: string;
    time: string;
    referenceNumber: string;
  };
  paymentAmount: number;
  patientPhoneHash: string;
  culturalContext: {
    language: 'hausa' | 'french';
    paymentPreferences?: string[];
  };
}
```

## Definition of Done

Epic 2 is complete when:
- [ ] All 9 user stories have passed UAT with Niger healthcare providers and patients
- [ ] SlotSnapshot system prevents 100% of double-booking attempts under load testing
- [ ] Islamic calendar integration correctly calculates prayer times for Niger timezone
- [ ] Appointment booking completes in <8 seconds for 95% of transactions
- [ ] Cultural scheduling respects all prayer times and Islamic holidays
- [ ] 100+ concurrent users can book appointments simultaneously without conflicts
- [ ] Epic 1 handoff seamlessly preserves all user context and preferences
- [ ] Epic 3 handoff successfully passes appointment and payment context
- [ ] Appointment modifications and cancellations work reliably via USSD
- [ ] Provider dashboard shows real-time appointment updates

## Risks & Mitigation

**Risk 1: High-Concurrency Double-Booking**
- *Mitigation:* Redis distributed locking with comprehensive load testing, fallback conflict resolution

**Risk 2: Islamic Calendar API Reliability**
- *Mitigation:* Local prayer time calculation backup, cached cultural calendar data

**Risk 3: SlotSnapshot Cache Performance Under Load**
- *Mitigation:* Redis cluster setup, cache warming strategies, performance monitoring

**Risk 4: Cultural Scheduling Complexity**
- *Mitigation:* Niger cultural advisor consultation, extensive testing with local users

**Risk 5: Cross-Epic Context Preservation**
- *Mitigation:* Robust session management, context validation checkpoints, rollback mechanisms

## Success Metrics

**Quantitative:**
- 0 double-booking incidents in production
- 90% appointment completion rate (patients who show up for booked appointments)
- <8 second average booking completion time from Epic 1 to Epic 3
- 99.9% SlotSnapshot accuracy (availability matches actual provider schedules)
- 95% patient satisfaction with cultural scheduling appropriateness

**Qualitative:**
- Healthcare providers report "significant reduction in scheduling conflicts"
- Patients describe appointment booking as "respectful of our prayer times"
- Clinical staff experience "improved patient flow management"
- Cultural feedback confirms "appropriate integration of Islamic practices"

## Cultural Validation Requirements

- Prayer time calculations validated by Islamic scholars in Niger
- Medical terminology translations reviewed by bilingual healthcare professionals
- Appointment time descriptions tested with native Hausa speakers
- Cultural sensitivity training for all development team members
- Ongoing consultation with Niger Ministry of Health cultural guidelines