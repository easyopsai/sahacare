# SahaCare UI/UX Specification

This document defines the user experience goals, information architecture, user flows, and visual design specifications for SahaCare's user interface. It serves as the foundation for visual design and frontend development, ensuring a cohesive and user-centered experience.

## Overall UX Goals & Principles

### Target User Personas

**👩‍⚕️ Amina - Senior Clinic Receptionist (45, Niamey)**
- **Tech Comfort:** Medium-Low (learned mobile money, wary of new systems)
- **Language:** Hausa primary, French for formal/medical terms  
- **Islamic Practice Impact:** Checks prayer times before scheduling afternoon appointments
- **Family Dynamics:** Often deals with male family members booking for female patients
- **Error Behavior:** When system errors occur, immediately reverts to paper and waits for "expert" help
- **Network Response:** During outages, tells patients "come back after prayer time" rather than explaining technical issues
- **Language Pattern:** Uses Hausa with patients, switches to French for official documentation
- **Success Drivers:** Large buttons, visual confirmations, 10-second undo functionality

**👨‍⚕️ Ibrahim - Young Clinic Administrator (28, Maradi)**
- **Tech Comfort:** High (smartphone user, comfortable with apps)
- **Language:** French primary, Hausa conversational
- **Cultural Navigation:** Comfortable with technology but defers to senior staff on cultural protocols
- **Efficiency vs Respect:** Struggles with system speed vs patient dignity (doesn't rush elderly patients)
- **Prayer Time Integration:** Plans data-heavy tasks around prayer schedules
- **Network Adaptation:** Uses mobile hotspot as backup, but worries about data costs
- **Success Drivers:** Fast workflows, batch operations, keyboard navigation

**👵 Fatima - Rural Patient (52, Dosso Region)**
- **Tech Experience:** Mobile money only, basic feature phone
- **Language:** Hausa only (limited French)
- **Family Involvement:** Adult son helps with initial USSD setup, then she uses independently
- **Trust Patterns:** Will repeat transactions that worked before, hesitant to try new menu options
- **Economic Anxiety:** Abandons booking if costs aren't clearly shown upfront
- **Cultural Timing:** Avoids booking during farming season peaks, prefers mornings before household duties
- **Success Drivers:** Voice prompts, simple linear flows, clear pricing

**👨 Moussa - Urban Patient (35, Niamey)**
- **Tech Experience:** Smartphone user, multiple mobile money services
- **Language:** Bilingual, French-preferred for medical terms
- **Key Behaviors:** Expects efficiency, compares options, uses shortcuts
- **Pain Points:** Slow systems, limited features, poor mobile optimization
- **Success Drivers:** Quick booking, status updates, mobile-responsive design

**👨‍👧 Abdoulaye - Adult Child Proxy (32, Niamey)**
- **Role:** Books appointments for elderly parents, manages family medical coordination
- **Tech Comfort:** High, but must explain everything to parents
- **Language:** Bilingual, translates medical French terms to Hausa for parents
- **Key Behavior:** Books multiple family members in sequence, needs appointment bundling
- **Pain Points:** System doesn't recognize family relationships, can't transfer confirmations
- **Success Drivers:** Family account linking, multi-patient booking, SMS forwarding to multiple numbers

### Usability Goals

- **Ease of learning:** New clinic staff can complete core appointment booking within 5 minutes
- **Efficiency of use:** Experienced staff can book appointments in under 30 seconds
- **Error prevention:** Clear validation and confirmation for all appointment changes and cancellations  
- **Memorability:** Infrequent users can return to system after weeks without relearning
- **Cultural respect:** All interactions maintain dignity and respect for Niger healthcare traditions
- **Network resilience:** Full functionality maintained during 2G network variability
- **Language accessibility:** Seamless bilingual support with context-aware medical terminology

### Design Principles

1. **Dignity over cleverness** - Prioritize respectful, trustworthy interactions over technological sophistication
2. **Mobile money familiarity** - Leverage existing Niger fintech UI patterns to reduce cognitive load  
3. **Progressive disclosure** - Reveal information step-by-step, respecting 2G constraints and cognitive limits
4. **Paper-digital harmony** - Present backup systems as intentional features, not failure modes
5. **Cultural calendar integration** - Respect Islamic prayer times and cultural scheduling preferences
6. **Family-centered design** - Support proxy booking and family medical coordination patterns
7. **Immediate feedback** - Every action provides clear, culturally appropriate confirmation

### Change Log

| Date | Version | Description | Author |
|------|---------|-------------|---------|
| 2025-08-23 | 1.0 | Initial specification with refined Niger-specific personas | Sally (UX Expert) |

## Information Architecture (IA)

### Site Map / Screen Inventory

```mermaid
graph TD
    A[*99# USSD Entry] --> B[Language Selection]
    B --> C[Main Menu]
    
    C --> D[1. Book Appointment]
    C --> E[2. Check Appointment]
    C --> F[3. Cancel/Reschedule]
    C --> G[4. Payment Status]
    C --> H[5. Help/Support]
    
    D --> D1[Select Clinic]
    D --> D2[Select Service]
    D --> D3[Choose Date/Time]
    D --> D4[Patient Info]
    D --> D5[Payment Confirmation]
    
    I[Clinic Dashboard] --> J[Week Glance View]
    I --> K[Patient Management]
    I --> L[Appointment Management]
    I --> M[Payment Tracking]
    I --> N[System Tools]
    
    J --> J1[Today's View]
    J --> J2[Week Navigation]
    J --> J3[Quick Actions]
    
    K --> K1[Search/Add Patient]
    K --> K2[Patient History]
    K --> K3[Family Accounts]
    
    L --> L1[Today's Schedule]
    L --> L2[Upcoming Week]
    L --> L3[Slot Configuration]
    
    M --> M1[Pending Payments]
    M --> M2[Completed Transactions]
    M --> M3[Refund Management]
    
    N --> N1[Offline Backup]
    N --> N2[Print Schedules]
    N --> N3[Settings/Language]
```

### Navigation Structure

**Primary Navigation (USSD):** Single-level menu with 5 core functions, optimized for feature phone displays and 2G response times

**Primary Navigation (Clinic Dashboard):** Top-level navigation with 4 main sections, emphasizing Week Glance View as default landing page

**Secondary Navigation:** Context-sensitive sub-menus that appear within each primary section, designed for both touch and keyboard interaction

**Breadcrumb Strategy:** 
- **USSD:** Simple "Back" option on every screen with session memory
- **Dashboard:** Visual breadcrumbs showing current section with quick navigation shortcuts
- **Emergency Navigation:** Always-available "Start Over" and "Help" options

## User Flows

### Flow 1: USSD Appointment Booking (Primary Patient Journey)

**User Goal:** Book a medical appointment using *99# shortcode on feature phone

**Entry Points:** 
- Patient dials *99# directly
- Patient receives SMS with shortcode reminder
- Family member helps initiate booking

**Success Criteria:** 
- Appointment confirmed within 2 minutes
- SMS confirmation received in patient's preferred language
- Payment pre-authorization completed
- Appointment appears in clinic dashboard immediately

#### Flow Diagram

```mermaid
graph TD
    A[Patient Dials *99#] --> B{Network Available?}
    B -->|Yes| C[Language Selection Screen]
    B -->|No| D[Network Error - Try Again]
    
    C --> E[Main Menu Display]
    E --> F[Select: 1. Book Appointment]
    
    F --> G[Select Clinic From List]
    G --> H{Clinic Available?}
    H -->|Yes| I[Select Service Type]  
    H -->|No| J[Show Alternative Clinics]
    
    I --> K[Display Available Slots]
    K --> L{Slots Available?}
    L -->|Yes| M[Patient Selects Slot]
    L -->|No| N[Suggest Alternative Dates]
    
    M --> O[Enter/Confirm Patient Info]
    O --> P[Payment Amount Display]
    P --> Q{Patient Accepts Cost?}
    Q -->|Yes| R[Mobile Money Authorization]
    Q -->|No| S[Return to Slot Selection]
    
    R --> T{Payment Success?}
    T -->|Yes| U[Booking Confirmation]
    T -->|No| V[Payment Error Handling]
    
    U --> W[SMS Confirmation Sent]
    W --> X[Session Complete]
    
    V --> Y{Retry Payment?}
    Y -->|Yes| R
    Y -->|No| Z[Booking Cancelled]
```

#### Edge Cases & Error Handling:
- **Network timeout during payment** → Save session state, allow resume within 10 minutes
- **Clinic fully booked** → Automatically suggest next available clinic with same service
- **Invalid patient info** → Allow 3 correction attempts before requiring human assistance
- **Payment provider down** → Offer alternative payment methods or appointment hold option
- **Language confusion** → Always provide option to switch language mid-session

**Notes:** This flow must complete in <2 minutes on 2G networks. Each screen limited to 160 characters. Family proxy booking adds patient relationship verification step after patient info entry.

## Wireframes & Mockups

**Primary Design Files:** Low-fidelity wireframes for immediate development, detailed Figma designs to follow once core components are functional

### Key Screen Layouts

#### 1. Clinic Dashboard: Week Glance View (Primary Interface)

**Purpose:** Replace paper appointment books with familiar visual patterns while adding digital capabilities

**Key Elements:**
- **7-day horizontal timeline** with Islamic prayer time indicators
- **Appointment blocks** with color coding (confirmed, pending, cancelled)
- **Quick action buttons** (44px minimum) for common tasks
- **Emergency print button** for offline backup
- **Language toggle** (Hausa/French) prominently displayed
- **Network status indicator** showing 2G connectivity

**Interaction Notes:** Touch-optimized for tablets, keyboard shortcuts for efficiency (Ibrahim persona), large targets for senior staff (Amina persona)

**Component Requirements:** WeekGlanceView component, AppointmentBlock components, QuickActionPanel component

#### 2. USSD Language Selection Screen

**Purpose:** First user interaction establishing language preference for entire session

**Key Elements:**
- **Clear language options** (1. Hausa, 2. Français)  
- **Cultural greeting** appropriate for time of day
- **Simple instruction text** (160 character limit)
- **Session timeout warning** (visible countdown)

**Interaction Notes:** Must load in <2 seconds on 2G networks, language choice persists through session, fallback to default if no selection in 30 seconds

#### 3. Patient Search/Add Interface (Clinic Dashboard)

**Purpose:** Support both quick patient lookup and new patient registration without workflow interruption

**Key Elements:**
- **Forgiving search field** with typo tolerance
- **Recent patients list** for quick access
- **Add new patient modal** with bilingual form fields
- **Family relationship linking** (Abdoulaye proxy booking)
- **Voice search button** for names with complex spelling

**Interaction Notes:** Search results appear as user types, supports both Hausa and French name variations, family linking shows visual relationship tree

## Component Library / Design System

**Design System Approach:** Custom Niger Healthcare Design System - Creating a specialized component library optimized for 2G networks, bilingual support, and cultural sensitivity. Extends Tailwind CSS with Niger-specific utilities while maintaining performance constraints.

### Core Components

#### 1. USSDScreen Component

**Purpose:** Standardized USSD interface component with 160-character limits and 2G optimization

**Variants:**
- MenuScreen (numbered options 1-7)
- InputScreen (text entry with validation)
- ConfirmationScreen (yes/no decisions)
- ErrorScreen (recovery options)

**States:** Loading, Active, Timeout Warning, Network Error

**Usage Guidelines:** Always include "Back" and "Help" options, automatic language switching support, session state persistence

#### 2. WeekGlanceView Component

**Purpose:** Primary clinic dashboard component replacing paper appointment books

**Variants:**
- CompactWeek (mobile/tablet view)
- DetailedWeek (desktop view)
- PrintableWeek (backup PDF generation)

**States:** Loading, Populated, Empty, Offline Mode, Printing

**Usage Guidelines:** Islamic prayer time overlays, color-coded appointment types, drag-and-drop scheduling, emergency backup mode

#### 3. BilingualForm Component

**Purpose:** Form inputs with automatic Hausa/French label switching and cultural validation

**Variants:**
- PatientInfoForm (name, contact, family relationships)
- AppointmentBookingForm (service selection, timing)
- PaymentForm (mobile money integration)

**States:** Hausa Mode, French Mode, Mixed Mode, Validation Error, Success

**Usage Guidelines:** Cultural name validation, phone number formatting for Niger carriers, family relationship dropdowns

#### 4. CulturalCalendar Component

**Purpose:** Date/time picker respecting Islamic calendar and Niger cultural events

**Variants:**
- DatePicker (with Islamic holidays)
- TimePicker (with prayer time awareness)
- SchedulingCalendar (clinic availability)

**States:** Gregorian View, Islamic View, Cultural Holiday Indicators, Restricted Times

**Usage Guidelines:** Automatic prayer time exclusions, cultural holiday notifications, Ramadan scheduling adjustments

## Branding & Style Guide

### Visual Identity

**Brand Guidelines:** Leverage familiar Niger fintech visual patterns (Airtel Money/Moov Money) for payment sections while establishing healthcare-appropriate visual identity for medical interactions.

### Color Palette

| Color Type | Hex Code | Usage |
|------------|----------|-------|
| Primary | #2563EB | Healthcare trust, main navigation, system reliability |
| Secondary | #DC2626 | Airtel Money familiarity for payment sections, urgent actions |
| Accent | #059669 | Success states, money/payment confirmations, Islamic green |
| Success | #16A34A | Appointment confirmations, successful transactions |
| Warning | #D97706 | Moov Money orange, cautions, prayer time reminders |
| Error | #DC2626 | Errors, cancellations, critical alerts |
| Neutral | #374151, #6B7280, #F3F4F6 | Text hierarchy, borders, backgrounds |

### Typography

#### Font Families
- **Primary:** System fonts only (Arial, sans-serif) - 2G performance optimization
- **Secondary:** Tahoma, Verdana - Hausa special character support (ƙ, ɓ, ɗ)
- **Monospace:** Courier New - USSD screen simulation, technical displays

#### Type Scale

| Element | Size | Weight | Line Height |
|---------|------|--------|-------------|
| H1 | 32px | 700 | 1.2 |
| H2 | 24px | 600 | 1.3 |
| H3 | 20px | 600 | 1.4 |
| Body | 16px | 400 | 1.5 |
| Small | 14px | 400 | 1.4 |

### Iconography

**Icon Library:** Heroicons (already in dependencies) with custom Niger healthcare icons

**Usage Guidelines:** 
- High-contrast, minimal icons following Niger fintech conventions
- Medical icons use universally recognized symbols
- Payment icons echo Airtel Money/Moov Money visual patterns
- 24px minimum size for 2G network icon clarity

### Spacing & Layout

**Grid System:** 12-column CSS Grid with Islamic geometric proportions where appropriate

**Spacing Scale:** 
- Base unit: 4px (rem-based for accessibility)
- Touch targets: Minimum 44px (WCAG AA compliance)
- Page margins: 16px mobile, 24px tablet, 32px desktop
- Component spacing follows 8px baseline grid

## Accessibility Requirements

### Compliance Target

**Standard:** WCAG AA with Niger-specific focus on 2G network constraints, varying literacy levels, and cultural accessibility patterns

### Key Requirements

**Visual:**
- Color contrast ratios: 4.5:1 minimum for normal text, 3:1 for large text, optimized for 2G connection quality displays and varying lighting conditions
- Focus indicators: High-contrast 3px outline with cultural color awareness (avoiding red during Islamic contexts)
- Text sizing: Scalable up to 200% without horizontal scrolling, accounting for French text being 25% longer than English equivalent

**Interaction:**
- Keyboard navigation: Full keyboard accessibility for clinic web interfaces with large target areas (44px minimum)
- Screen reader support: Compatible with NVDA/JAWS for vision-impaired clinic staff, bilingual announcements
- Touch targets: Minimum 44px with 8px spacing, accommodating varying dexterity levels among clinic staff

**Content:**
- Alternative text: Comprehensive alt text for all images, icons, and visual content in both Hausa and French
- Heading structure: Logical H1-H6 hierarchy supporting screen reader navigation
- Form labels: Clear, descriptive labels with cultural context and medical terminology explanations

**Cultural & Technical Accessibility:**
- Language switching: Mid-session language changes without losing context or progress
- Network resilience: Core accessibility features function during 2G network variability
- Literacy support: Visual indicators and voice prompts supplement text-based interactions
- Family assistance: Interface supports proxy users helping elderly or less tech-savvy patients

### Testing Strategy

**Automated Testing:** Integration with axe-core for continuous accessibility monitoring during development

**Manual Testing:** 
- Screen reader testing with both English and French language settings
- Keyboard-only navigation testing on clinic dashboard interfaces
- High contrast mode testing for low-vision users
- Touch target testing on actual Niger clinic tablet hardware

**User Testing:**
- Clinic staff with varying vision abilities testing dashboard interfaces
- Family proxy scenarios testing USSD accessibility with assistance
- 2G network simulation testing to ensure accessibility features remain functional

## Responsiveness Strategy

### Breakpoints

| Breakpoint | Min Width | Max Width | Target Devices |
|------------|-----------|-----------|----------------|
| Mobile | 320px | 768px | Nokia feature phones (web-capable), Tecno Spark Go, Infinix Smart 2 |
| Tablet | 769px | 1024px | Android 8+ tablets, clinic secondary interfaces |
| Desktop | 1025px | 1440px | Windows 7/10 clinic computers, primary dashboard platform |
| Wide | 1441px | - | Large clinic displays, multi-monitor setups |

### Adaptation Patterns

**Layout Changes:**
- Mobile-First Progression: USSD-optimized layouts scale up to web interfaces
- Stacked to Side-by-Side: Patient info and appointment details stack on mobile, side-by-side on tablet+
- Single to Multi-Column: Week view shows 1 day on mobile, 3 days on tablet, 7 days on desktop
- Collapsible Navigation: Full sidebar on desktop, hamburger menu on mobile/tablet

**Navigation Changes:**
- Mobile: Bottom tab navigation for core functions, swipe gestures for week navigation
- Tablet: Left sidebar with large touch targets, gesture support maintained
- Desktop: Top navigation bar with keyboard shortcuts, mouse hover states

**Content Priority:**
- Mobile: Essential appointment info only, progressive disclosure for details
- Tablet: Core info visible, secondary details in expandable sections
- Desktop: Full information density with multiple simultaneous views

**Interaction Changes:**
- Touch-First on Mobile/Tablet: 44px minimum targets, gesture support, haptic feedback
- Keyboard-First on Desktop: Tab navigation, keyboard shortcuts, hover states
- Hybrid Support: All interfaces support both touch and keyboard interaction

## Animation & Micro-interactions

### Motion Principles

**Performance-Respectful Animation:** All animations must be CSS-based (no JavaScript animations), under 300ms duration, and enhance functionality rather than decoration. Animations respect Islamic cultural preferences for subtlety and avoid excessive motion that could distract from healthcare focus.

**Cultural Sensitivity:** Gentle, respectful motion that reinforces trust and reliability rather than flashy effects. Motion follows left-to-right reading patterns for French, right-to-left consideration for Arabic medical terminology.

**Accessibility Integration:** All animations respect `prefers-reduced-motion` settings and provide clear alternative states for users who disable motion.

### Key Animations

- **AppointmentBlock Hover/Focus:** Subtle 2px shadow growth with blue border highlight (Duration: 150ms, Easing: ease-out)
- **Form Validation Feedback:** Red border pulse for errors, green checkmark fade-in for success (Duration: 200ms, Easing: ease-in-out)
- **Week Navigation Transition:** Horizontal slide between week views, 3-day overlap during transition (Duration: 300ms, Easing: ease-in-out)
- **Payment Status Updates:** Loading spinner using Airtel Money/Moov Money colors, success checkmark animation (Duration: 250ms, Easing: ease-out)
- **Language Switch Indicator:** Text fade-out/fade-in during language changes to show processing (Duration: 100ms, Easing: ease-in)
- **Emergency Print Preparation:** Progress bar with printer icon animation, reassuring feedback (Duration: Variable based on generation time, Easing: linear)
- **Network Status Changes:** Connection indicator color transitions, offline mode banner slide-down (Duration: 200ms, Easing: ease-in-out)
- **USSD Screen Transitions:** Text wipe effect mimicking feature phone display updates (Duration: 100ms, Easing: ease-out)

## Performance Considerations

### Performance Goals

- **Page Load:** <3 seconds on 2G networks (500KB total page weight maximum)
- **Interaction Response:** <200ms for UI feedback, <2 seconds for USSD responses
- **Animation FPS:** 60fps minimum for essential animations, graceful degradation to 30fps on low-end devices

### Design Strategies

**Critical Performance Optimizations:**

**Asset Minimization:** System fonts only (zero web font downloads), SVG icons under 2KB each, no background images except essential medical/cultural symbols

**Progressive Loading:** Essential appointment data loads first, secondary features load after core functionality established, offline-first architecture with service workers

**Network-Aware Design:** Automatic quality reduction during poor network conditions, essential features work without JavaScript, graceful degradation for feature phones

**Cultural Performance Patterns:** Leverage browser caching for repeated interactions (typical patient rebooking patterns), optimize for Islamic calendar calculations (pre-computed prayer times), mobile money integration uses existing device payment apps when available

**2G-Specific Optimizations:** Request batching during better network windows, appointment data prefetching during prayer times (lower usage periods), SMS fallbacks for failed web interactions

**Memory Constraints:** Component lazy loading, appointment data virtualization for large clinics, automatic cache cleanup during extended sessions

## Next Steps

### Immediate Actions

1. **Stakeholder Review and Approval** - Present this specification to clinic managers, health officials, and technical stakeholders for cultural and technical validation
2. **Development Team Handoff** - Schedule technical review session with your React/TypeScript developers to discuss component architecture
3. **Priority Component Selection** - Begin with WeekGlanceView component as the foundation for clinic dashboard development
4. **Design Tool Setup** - Create Figma workspace for detailed visual designs based on these wireframes and specifications
5. **Performance Baseline Testing** - Set up 2G network simulation testing environment for continuous performance validation
6. **Cultural Validation Workshop** - Conduct review sessions with Niger healthcare staff to validate personas and user flows
7. **Accessibility Audit Preparation** - Set up axe-core integration and screen reader testing protocols

### Design Handoff Checklist

- [x] All user flows documented
- [x] Component inventory complete  
- [x] Accessibility requirements defined
- [x] Responsive strategy clear
- [x] Brand guidelines incorporated
- [x] Performance goals established

**Implementation Priority Sequence:**

**Phase 1 (Weeks 1-2):** Core component library setup, WeekGlanceView component development, basic bilingual support

**Phase 2 (Weeks 3-4):** Patient search/add interface, USSD screen components, mobile money payment integration

**Phase 3 (Weeks 5-6):** Cultural calendar integration, accessibility enhancements, performance optimization

**Phase 4 (Weeks 7-8):** Cross-device testing, clinic staff user testing, cultural validation refinements
