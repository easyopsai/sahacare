# SahaCare UI/UX Specification

## Introduction

This document defines the user experience goals, information architecture, user flows, and visual design specifications for SahaCare's user interface. It serves as the foundation for visual design and frontend development, ensuring a cohesive and user-centered experience optimized for Niger's 2G networks, cultural context, and healthcare requirements.

### Overall UX Goals & Principles

#### Target User Personas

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

#### Usability Goals

- **Ease of learning:** New clinic staff can complete core appointment booking within 5 minutes
- **Efficiency of use:** Experienced staff can book appointments in under 30 seconds
- **Error prevention:** Clear validation and confirmation for all appointment changes and cancellations  
- **Memorability:** Infrequent users can return to system after weeks without relearning
- **Cultural respect:** All interactions maintain dignity and respect for Niger healthcare traditions
- **Network resilience:** Full functionality maintained during 2G network variability
- **Language accessibility:** Seamless bilingual support with context-aware medical terminology

#### Design Principles

1. **Minimalist clarity** - Clean, uncluttered interfaces with essential elements only, reducing cognitive load through thoughtful white space
2. **Modern healthcare aesthetics** - Contemporary, professional design language that builds trust through simplicity and elegance
3. **Progressive disclosure** - Reveal information step-by-step with smooth, modern transitions respecting 2G constraints
4. **Purposeful interactions** - Every design element serves a specific function, removing decorative complexity
5. **Cultural integration** - Seamlessly blend modern design with Niger cultural considerations and Islamic calendar awareness
6. **Accessibility through design** - Modern design patterns that inherently improve usability for all users
7. **Performance-driven minimalism** - Beautiful design optimized for 2G networks through strategic asset reduction

### Change Log

| Date | Version | Description | Author |
|------|---------|-------------|---------|
| 2025-09-05 | 1.0 | Initial specification with refined Niger-specific personas | Sally (UX Expert) |
| 2025-09-05 | 2.0 | Updated to fresh, modern, minimalist design system | Sally (UX Expert) |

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
- **Clean timeline layout** with subtle dividers and generous white space
- **Modern appointment cards** with soft shadows, rounded corners (8px), and minimalist typography
- **Floating action buttons** with modern shadows and hover states
- **Subtle status indicators** using color and iconography without visual noise
- **Elegant language toggle** integrated into header with smooth transitions
- **Minimal network indicator** as a small, unobtrusive status dot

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

**Design System Approach:** Modern Healthcare Design System - Clean, minimalist component library built with Tailwind CSS, featuring contemporary aesthetics, subtle animations, and thoughtful micro-interactions. Optimized for both modern web standards and 2G network constraints.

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

### Modern Component Specifications

#### Design Elements

**Card Design:**
- **Background:** Clean white (#FFFFFF) with subtle shadow (0 1px 3px rgba(0, 0, 0, 0.1))
- **Border Radius:** 8px for a modern, friendly appearance
- **Padding:** Generous 24px internal spacing
- **Hover State:** Gentle elevation increase (shadow: 0 4px 6px rgba(0, 0, 0, 0.1))

**Button Design:**
- **Primary:** Solid background with accent color (#0EA5E9), white text, 8px border radius
- **Secondary:** Border outline with transparent background, colored text and border
- **Ghost:** Text-only with hover background, minimal visual weight
- **Sizes:** Small (32px), Medium (40px), Large (48px) heights
- **States:** Hover (slight opacity reduction), Active (scale down), Disabled (reduced opacity)

**Form Elements:**
- **Input Fields:** Clean border (1px #E2E8F0), rounded corners (6px), focus ring in accent color
- **Labels:** Positioned above fields, medium weight, proper contrast
- **Validation:** Inline error states with smooth transitions
- **Spacing:** 16px vertical spacing between form groups

**Navigation:**
- **Clean Tab Design:** Minimal underline active states, generous padding
- **Breadcrumbs:** Subtle with chevron separators, breadcrumb trail
- **Sidebar:** Collapsible with smooth transitions, modern spacing

#### Modern Visual Hierarchy

**Content Spacing:**
- **Page Headers:** 64px top margin, 32px bottom margin
- **Section Breaks:** 48px vertical spacing between major sections  
- **Card Spacing:** 24px gap in grid layouts
- **Text Content:** 24px spacing between paragraphs

**Modern Shadows & Depth:**
- **Level 1:** 0 1px 3px rgba(0, 0, 0, 0.1) - Cards, form elements
- **Level 2:** 0 4px 6px rgba(0, 0, 0, 0.1) - Hover states, dropdowns
- **Level 3:** 0 10px 15px rgba(0, 0, 0, 0.1) - Modals, overlays
- **Level 4:** 0 25px 50px rgba(0, 0, 0, 0.25) - High-elevation modals

## Branding & Style Guide

### Visual Identity

**Brand Guidelines:** Modern, minimalist healthcare design system with clean typography, purposeful color usage, and generous white space. Emphasis on contemporary aesthetics that feel both professional and approachable while respecting Niger's cultural context.

### Color Palette

| Color Type | Hex Code | Usage |
|------------|----------|-------|
| Primary | #0F172A | Modern dark navy for primary text, headers, and key UI elements |
| Secondary | #1E293B | Secondary text, icons, and subtle interactive elements |
| Accent | #0EA5E9 | Modern healthcare blue for CTAs, links, and active states |
| Success | #10B981 | Confirmations, successful actions, positive feedback |
| Warning | #F59E0B | Gentle warnings, attention-required states |
| Error | #EF4444 | Error states, critical alerts, destructive actions |
| Neutral Light | #F8FAFC | Background, cards, subtle separators |
| Neutral Mid | #E2E8F0 | Borders, dividers, inactive states |
| Neutral Dark | #64748B | Secondary text, placeholders, disabled states |

### Typography

#### Font Families
- **Primary:** Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", system-ui, sans-serif - Modern, highly legible sans-serif with excellent multilingual support
- **Secondary:** SF Pro Display, "Segoe UI", Roboto, sans-serif - Display headings and emphasis text
- **Monospace:** "SF Mono", Monaco, "Cascadia Code", "Roboto Mono", Consolas, monospace - Technical displays and USSD simulation

#### Type Scale

| Element | Size | Weight | Line Height | Letter Spacing |
|---------|------|--------|-------------|----------------|
| Display | 48px | 800 | 1.1 | -0.02em |
| H1 | 36px | 700 | 1.2 | -0.01em |
| H2 | 28px | 600 | 1.3 | -0.005em |
| H3 | 22px | 600 | 1.4 | 0 |
| H4 | 18px | 600 | 1.4 | 0 |
| Body Large | 18px | 400 | 1.6 | 0 |
| Body | 16px | 400 | 1.5 | 0 |
| Body Small | 14px | 400 | 1.4 | 0.01em |
| Caption | 12px | 500 | 1.3 | 0.02em |

### Iconography

**Icon Library:** Lucide React - Modern, minimalist icon set with consistent stroke width and clean aesthetic

**Usage Guidelines:** 
- **Stroke Width:** 1.5px for optimal clarity at all sizes
- **Sizes:** 16px (inline), 20px (buttons), 24px (navigation), 32px (features)
- **Style:** Outline style only - no filled icons except for active states
- **Consistency:** All icons share the same visual weight and geometric proportions
- **Cultural Adaptation:** Medical and cultural icons designed with universal recognition

### Spacing & Layout

**Grid System:** Modern 12-column CSS Grid with generous gutters and breathing room

**Spacing Scale (Modern 8-Point System):** 
- **xs:** 4px - Tight spacing, borders
- **sm:** 8px - Element internal spacing
- **md:** 16px - Component spacing
- **lg:** 24px - Section spacing  
- **xl:** 32px - Page margins
- **2xl:** 48px - Major section breaks
- **3xl:** 64px - Page-level spacing

**Modern Layout Principles:**
- **White Space:** Generous margins and padding for breathing room
- **Vertical Rhythm:** Consistent 24px baseline grid
- **Content Hierarchy:** Clear visual separation between content levels
- **Touch Targets:** Minimum 44px with 8px spacing (mobile-first)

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

- **Card Hover/Focus:** Gentle elevation change with soft shadow and 2px scale (Duration: 200ms, Easing: cubic-bezier(0.4, 0, 0.2, 1))
- **Button Interactions:** Subtle scale down (0.95) on press with spring-back effect (Duration: 150ms, Easing: ease-out)
- **Form Validation:** Smooth border color transitions with gentle shake for errors (Duration: 300ms, Easing: ease-in-out)
- **Page Transitions:** Elegant fade and slide transitions between views (Duration: 250ms, Easing: cubic-bezier(0.25, 0.46, 0.45, 0.94))
- **Loading States:** Modern skeleton loading with shimmer effect (Duration: 1500ms, Easing: linear infinite)
- **Status Changes:** Smooth color transitions with subtle pulse for attention (Duration: 200ms, Easing: ease-in-out)
- **Modal Animations:** Scale up from center with backdrop blur fade-in (Duration: 200ms, Easing: cubic-bezier(0.16, 1, 0.3, 1))
- **Notification Slides:** Smooth slide-in from top with gentle bounce (Duration: 300ms, Easing: cubic-bezier(0.68, -0.55, 0.265, 1.55))

## Performance Considerations

### Performance Goals

- **Page Load:** <3 seconds on 2G networks (500KB total page weight maximum)
- **Interaction Response:** <200ms for UI feedback, <2 seconds for USSD responses
- **Animation FPS:** 60fps minimum for essential animations, graceful degradation to 30fps on low-end devices

### Design Strategies

**Critical Performance Optimizations:**

**Asset Minimization:** Modern system font stack with fallbacks, optimized SVG icons under 1KB each, CSS-only design elements eliminating image dependencies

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