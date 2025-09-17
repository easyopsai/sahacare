# Requirements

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
