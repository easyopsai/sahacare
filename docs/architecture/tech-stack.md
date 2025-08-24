# Tech Stack

This is the DEFINITIVE technology selection for the entire project. All development must use these exact versions.

## Technology Stack Table

| Category | Technology | Version | Purpose | Rationale |
|----------|------------|---------|---------|-----------|
| Frontend Language | TypeScript | 5.3+ | Type safety for clinic dashboard | Prevents runtime errors in critical healthcare workflows |
| Frontend Framework | React | 18.2+ | Clinic dashboard UI | Proven performance for offline-first PWAs with large button interfaces |
| UI Component Library | Custom CSS + Headless UI | Latest | Large-button clinic interface | Custom components optimized for 1024x768+ displays and Hausa character support |
| State Management | Zustand | 4.4+ | Lightweight client state | Minimal bundle size for 2G optimization while supporting offline sync |
| Backend Language | Node.js | 20 LTS | USSD gateway and API services | Excellent async performance for concurrent USSD sessions |
| Backend Framework | Express.js | 4.18+ | RESTful APIs and USSD endpoints | Mature ecosystem with Niger telecom integration libraries |
| API Style | REST | OpenAPI 3.0 | Standard HTTP APIs | Simple integration with mobile money providers and telecom APIs |
| Database | PostgreSQL | 15+ | Primary data store | ACID compliance essential for appointment booking and payment processing |
| Cache | Redis | 7.0+ | SlotSnapshot caching | Sub-millisecond appointment availability lookups for <2s USSD response |
| File Storage | AWS S3 | Latest | Document storage | Backup rosters, medical forms, and audit logs with Niger data residency |
| Authentication | JWT + bcrypt | Latest | Clinic staff auth | Stateless tokens work well with offline-first dashboard approach |
| Frontend Testing | Vitest + Testing Library | Latest | Component and integration tests | Fast testing for PWA functionality and offline scenarios |
| Backend Testing | Jest + Supertest | Latest | API and service tests | Mobile money integration testing and USSD simulation |
| E2E Testing | Playwright | Latest | Full user journey testing | USSD flow simulation and clinic workflow validation |
| Build Tool | Vite | 5.0+ | Frontend build optimization | Superior 2G performance with tree shaking and code splitting |
| Bundler | esbuild (via Vite) | Latest | Fast TypeScript compilation | Essential for rapid development cycles in resource-constrained environment |
| IaC Tool | AWS CDK | 2.100+ | Infrastructure as code | TypeScript-based infrastructure matching application code |
| CI/CD | GitHub Actions | Latest | Automated deployment | Staging/production deployment with Niger compliance checks |
| Monitoring | AWS CloudWatch + Custom | Latest | USSD latency and SMS delivery | Niger-specific metrics for network performance and payment success rates |
| Logging | Winston + AWS CloudWatch | Latest | Structured application logs | Audit trail for healthcare compliance and payment reconciliation |
| CSS Framework | Custom CSS | N/A | Performance-optimized styling | No CSS frameworks to minimize bundle size and support Hausa characters |

**Critical Technology Decisions:**

1. **Node.js over Python/Java**: USSD gateway libraries and Niger telecom integrations are primarily Node.js-based
2. **PostgreSQL over MongoDB**: Healthcare data requires ACID transactions for appointment booking integrity
3. **Redis Caching Strategy**: SlotSnapshot pattern is impossible without sub-millisecond cache performance
4. **Custom CSS over Tailwind**: Bundle size constraints for 2G networks require minimal CSS footprint
5. **JWT over Sessions**: Offline-first dashboard needs stateless authentication for sync workflows

## Coding Standards

This section defines MANDATORY coding standards for all SahaCare development. All code must adhere to these standards for consistency, maintainability, and healthcare compliance.

### JSDoc Documentation Requirements

**MANDATORY**: All public functions, classes, interfaces, and types MUST have comprehensive JSDoc comments.

**Public Function Documentation:**
```typescript
/**
 * Creates a new patient appointment with bilingual SMS confirmation.
 * 
 * Validates patient information, reserves appointment slot, and triggers
 * SMS confirmation delivery respecting Niger cultural calendar timing.
 * 
 * @param patientData - Patient information including language preference
 * @param appointmentSlot - Selected appointment slot with clinic/service details
 * @param language - Preferred language for SMS confirmation ('hausa' | 'french')
 * @returns Promise resolving to appointment confirmation with SMS delivery status
 * 
 * @throws {ValidationError} When patient data is incomplete or invalid
 * @throws {SlotUnavailableError} When selected slot is no longer available
 * @throws {SMSDeliveryError} When SMS confirmation delivery fails after retries
 * 
 * @example
 * ```typescript
 * const appointment = await createAppointment(
 *   { firstName: 'Aisha', phoneNumber: '+22770123456', preferredLanguage: 'hausa' },
 *   { clinicId: 'clinic-1', serviceType: 'general', date: '2024-08-26', time: '09:00' },
 *   'hausa'
 * );
 * ```
 */
```

**Interface Documentation:**
```typescript
/**
 * Patient entity supporting bilingual healthcare workflows in Niger.
 * 
 * Stores patient information with cultural naming conventions, language
 * preferences, and healthcare compliance fields for Niger regulations.
 * 
 * @interface Patient
 */
interface Patient {
  /** Unique patient identifier (UUID format) */
  id: string;
  
  /** Niger phone number in +227XXXXXXXX format */
  phoneNumber: string;
  
  /** Persistent language preference for all patient communications */
  preferredLanguage: 'hausa' | 'french';
  
  /** Patient first name in preferred language */
  firstName: string;
  
  /** Patient last name in preferred language */
  lastName: string;
  
  /** Date of birth for appointment scheduling and medical records */
  dateOfBirth: Date;
  
  /** Emergency contact information (encrypted field) */
  emergencyContact: string;
  
  /** Consent for data retention per Niger healthcare regulations */
  dataRetentionConsent: boolean;
}
```

**Class Documentation:**
```typescript
/**
 * USSD session management service handling Niger telecom integration.
 * 
 * Manages USSD session lifecycle with 45-second timeout handling,
 * bilingual message formatting, and cultural calendar integration
 * for optimal patient appointment booking experience.
 * 
 * @class USSDSessionService
 */
class USSDSessionService {
  /**
   * Initializes new USSD session with language preference detection.
   * 
   * @param phoneNumber - Patient phone number in Niger format
   * @param sessionId - Unique session identifier from telecom gateway
   * @returns Promise resolving to initialized session context
   */
  async initializeSession(phoneNumber: string, sessionId: string): Promise<SessionContext> {
    // Implementation
  }
}
```

### Required JSDoc Tags

**All public functions MUST include:**
- `@param` - Parameter descriptions with types and constraints
- `@returns` - Return value description with type information
- `@throws` - All possible exceptions with specific error conditions
- `@example` - Working code example demonstrating usage
- `@since` - Version when function was introduced (for tracking)

**Healthcare-Specific Functions MUST also include:**
- `@compliance` - Niger healthcare regulation compliance notes
- `@security` - Data encryption and privacy handling details
- `@audit` - Audit trail and logging requirements

**Performance-Critical Functions MUST include:**
- `@performance` - Performance requirements and optimization notes
- `@complexity` - Time/space complexity for algorithmic functions

### Code Organization Standards

**File Structure:**
- All service files MUST begin with comprehensive file-level JSDoc
- Export statements MUST be documented with brief descriptions
- Complex algorithms MUST have inline comments explaining business logic

**Healthcare Compliance:**
- Functions handling patient data MUST document encryption requirements
- Audit logging functions MUST specify retention periods
- Data validation functions MUST reference Niger healthcare regulations

**Cultural Integration:**
- Bilingual functions MUST document language handling approach
- Date/time functions MUST specify cultural calendar considerations
- SMS/USSD functions MUST document character optimization strategies
