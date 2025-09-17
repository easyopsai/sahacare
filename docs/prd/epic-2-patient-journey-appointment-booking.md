# Epic 2: Patient Journey & Appointment Booking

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
