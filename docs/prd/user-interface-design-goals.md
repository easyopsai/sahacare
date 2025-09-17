# User Interface Design Goals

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
