# Epic 3: Clinic Dashboard & Staff Workflow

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
