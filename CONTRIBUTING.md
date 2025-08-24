# Contributing to SahaCare Niger Healthcare Platform

Thank you for your interest in contributing to SahaCare! This document provides guidelines for contributing to our Niger healthcare platform, considering the unique cultural, technical, and regulatory requirements of Niger's healthcare system.

## 🌍 Cultural and Context Awareness

### Niger Healthcare Context

Before contributing, please understand the unique context of Niger's healthcare system:

- **Infrastructure Constraints**: Limited internet connectivity, primarily 2G networks
- **Cultural Considerations**: Predominantly Islamic population (95%), respect for prayer times and cultural calendar
- **Language Requirements**: French (official) and Hausa (lingua franca) bilingual support
- **Economic Context**: Cash-based economy with emerging mobile money adoption
- **Geographic Challenges**: Large distances, nomadic populations, diverse regional needs

### Development Principles

1. **Accessibility First**: Design for basic phones and 2G networks
2. **Cultural Respect**: Always consider Islamic calendar, prayer times, and cultural norms
3. **Bilingual by Default**: Every user-facing feature must support Hausa and French
4. **Offline Resilience**: Assume intermittent connectivity
5. **Healthcare Compliance**: Follow Niger healthcare regulations and audit requirements

## 🏗️ Development Setup

### Prerequisites

- **Node.js**: Exactly 20 LTS (required for Niger telecom compatibility)
- **PostgreSQL**: 15+ (healthcare compliance and ACID transactions)
- **Redis**: 7.0+ (sub-millisecond SlotSnapshot caching)
- **Git**: Latest version
- **Basic Niger Context Knowledge**: Understanding of Hausa language, Islamic calendar, and Niger geography

### Local Development Setup

```bash
# 1. Clone and setup
git clone https://github.com/sahacare/niger-healthcare-platform.git
cd sahacare
npm install

# 2. Database setup
createdb sahacare_dev
npm run db:migrate
npm run db:seed

# 3. Environment configuration
cp .env.example .env
# Edit .env with your local settings

# 4. Start services
npm run dev

# 5. Verify setup
npm run health-check
```

### Development Workflow

```bash
# Create feature branch
git checkout -b feature/appointment-hausa-localization

# Make changes with tests
npm run test:watch  # Run tests in watch mode

# Verify compliance
npm run lint        # Code standards
npm run typecheck   # TypeScript compliance
npm run test        # All tests pass

# Commit with proper message
git commit -m "feat: add Hausa localization for appointment confirmations

- Add Hausa translations for appointment SMS templates
- Respect prayer time scheduling for SMS delivery
- Include cultural calendar integration for optimal timing

Closes #123"
```

## 📝 Code Standards

### TypeScript and JavaScript

```typescript
/**
 * Healthcare appointment booking service for Niger patients.
 * 
 * Handles appointment scheduling with cultural calendar integration,
 * bilingual communication, and Niger healthcare compliance requirements.
 * 
 * @fileoverview Appointment service with Niger healthcare optimization
 * @version 1.0.0
 * @since 2025-08-23
 * @compliance Niger healthcare regulations, Islamic calendar respect
 * @security Patient data encryption, audit trail generation
 * @performance Optimized for 2G network conditions
 */

interface PatientAppointment {
  /** Unique appointment identifier (UUID format) */
  id: string;
  
  /** Niger phone number in +227XXXXXXXX format */
  patientPhone: string;
  
  /** Patient preferred language for all communications */
  preferredLanguage: 'hausa' | 'french';
  
  /** Appointment scheduling with cultural calendar respect */
  scheduledDateTime: Date;
  
  /** SMS delivery optimization for prayer times */
  respectPrayerTimes: boolean;
}

/**
 * Books healthcare appointment with cultural calendar optimization.
 * 
 * Validates appointment timing against Niger cultural calendar, respects
 * Islamic prayer times, and sends bilingual confirmation SMS with optimal
 * delivery timing for maximum patient engagement.
 * 
 * @param appointmentRequest - Patient appointment request details
 * @returns Promise resolving to appointment confirmation with SMS delivery status
 * 
 * @throws {ValidationError} When appointment data is invalid or culturally inappropriate
 * @throws {SchedulingError} When requested time conflicts with prayer times or holidays
 * @throws {ComplianceError} When patient data handling violates Niger healthcare regulations
 * 
 * @example
 * ```typescript
 * const appointment = await bookAppointment({
 *   patientPhone: '+22770123456',
 *   preferredLanguage: 'hausa',
 *   clinicId: 'clinic-niamey-central',
 *   serviceType: 'general-consultation',
 *   requestedDateTime: new Date('2025-08-24T09:00:00Z')
 * });
 * ```
 * 
 * @compliance Niger healthcare appointment booking regulations
 * @security Patient phone numbers encrypted in audit logs
 * @audit Appointment booking logged for 7-year healthcare compliance retention
 * @performance Response time < 3 seconds for Niger 2G network compatibility
 */
async function bookAppointment(appointmentRequest: AppointmentRequest): Promise<AppointmentConfirmation> {
  // Implementation with comprehensive error handling and cultural validation
}
```

### Required Documentation Tags

All public functions must include:
- `@param` - Parameter descriptions with Niger-specific constraints
- `@returns` - Return value with healthcare context
- `@throws` - All possible exceptions with cultural considerations
- `@example` - Working code example with Niger phone numbers/data
- `@compliance` - Niger healthcare regulation compliance notes
- `@security` - Data encryption and privacy handling
- `@audit` - Audit trail and logging requirements
- `@performance` - 2G network optimization notes

### React Components

```typescript
/**
 * Patient appointment confirmation component with bilingual support.
 * 
 * Displays appointment details in patient's preferred language with
 * cultural calendar integration and offline functionality for clinic staff.
 * 
 * @component AppointmentConfirmation
 */
interface AppointmentConfirmationProps {
  /** Appointment details with patient privacy protection */
  appointment: PatientAppointment;
  
  /** Display language for clinic staff (french/hausa) */
  displayLanguage: 'french' | 'hausa';
  
  /** Offline mode indicator for clinic dashboard */
  isOffline: boolean;
  
  /** Prayer time awareness for scheduling adjustments */
  prayerTimes: PrayerTimeSchedule;
}

export const AppointmentConfirmation: React.FC<AppointmentConfirmationProps> = ({
  appointment,
  displayLanguage,
  isOffline,
  prayerTimes
}) => {
  // Component implementation with accessibility and cultural considerations
  
  return (
    <div className="appointment-confirmation" role="main" aria-label="Appointment confirmation">
      {/* Bilingual content with proper RTL support if needed */}
      <h1>{t('appointment.confirmation.title', { language: displayLanguage })}</h1>
      
      {/* Cultural calendar integration */}
      {isPrayerTimeConflict(appointment.scheduledDateTime, prayerTimes) && (
        <div className="cultural-notice" role="alert">
          {t('appointment.prayer_time_notice', { language: displayLanguage })}
        </div>
      )}
      
      {/* Offline indicator */}
      {isOffline && (
        <div className="offline-indicator" aria-live="polite">
          {t('system.offline_mode', { language: displayLanguage })}
        </div>
      )}
    </div>
  );
};
```

### CSS and Styling

```css
/* Patient appointment components with Niger accessibility requirements */
.appointment-confirmation {
  /* Large touch targets for basic phone compatibility */
  min-height: 48px;
  
  /* High contrast for outdoor clinic visibility */
  background: #ffffff;
  color: #000000;
  
  /* Font size optimization for older patients */
  font-size: 16px;
  line-height: 1.5;
  
  /* Responsive design for various clinic screen sizes */
  width: 100%;
  max-width: 1024px; /* Clinic tablet optimization */
}

/* Hausa text support with proper font fallbacks */
.text-hausa {
  font-family: 'Noto Sans', 'Arial Unicode MS', sans-serif;
  direction: ltr; /* Hausa is left-to-right */
}

/* French text with proper typography */
.text-french {
  font-family: 'Segoe UI', 'Open Sans', sans-serif;
  font-feature-settings: 'liga', 'clig';
}

/* Cultural calendar integration styling */
.prayer-time-notice {
  background: #e8f4fd;
  border: 2px solid #0066cc;
  padding: 12px;
  border-radius: 4px;
  margin: 8px 0;
}

/* Offline mode indicators */
.offline-indicator {
  background: #ffeaa7;
  border: 2px solid #fdcb6e;
  padding: 8px 12px;
  font-weight: bold;
}

/* 2G network optimization */
@media (max-width: 480px) {
  .appointment-confirmation {
    /* Minimize data usage on mobile */
    background-image: none;
    box-shadow: none;
    
    /* Optimize for slow networks */
    font-display: swap;
  }
}
```

## 🧪 Testing Standards

### Test Structure

```typescript
/**
 * Comprehensive test suite for appointment booking with Niger healthcare requirements.
 * 
 * Tests cultural calendar integration, bilingual support, 2G network resilience,
 * and healthcare compliance for Niger appointment booking workflows.
 */
describe('AppointmentBookingService', () => {
  describe('Cultural Calendar Integration', () => {
    /**
     * Tests appointment scheduling respect for Islamic prayer times.
     * 
     * @compliance Niger cultural respect requirements
     */
    it('should avoid scheduling during prayer times', async () => {
      const prayerTime = new Date('2025-08-23T12:00:00Z'); // Dhuhr prayer
      const appointmentRequest = {
        patientPhone: '+22770123456',
        preferredLanguage: 'hausa' as const,
        requestedDateTime: prayerTime
      };
      
      const result = await appointmentService.bookAppointment(appointmentRequest);
      
      // Should reschedule to after prayer time
      expect(result.scheduledDateTime).toBeAfter(prayerTime);
      expect(result.culturalAdjustmentReason).toBe('prayer_time_conflict');
    });

    /**
     * Tests Islamic holiday awareness for appointment scheduling.
     * 
     * @compliance Niger Islamic calendar integration requirements
     */
    it('should handle Ramadan scheduling appropriately', async () => {
      // Mock Ramadan period
      mockIslamicCalendar.setRamadanPeriod(
        new Date('2025-03-01'),
        new Date('2025-03-30')
      );
      
      const appointmentRequest = {
        patientPhone: '+22770123456',
        preferredLanguage: 'hausa' as const,
        requestedDateTime: new Date('2025-03-15T14:00:00Z') // During Ramadan
      };
      
      const result = await appointmentService.bookAppointment(appointmentRequest);
      
      // Should adjust timing for Ramadan schedule
      expect(result.ramadanOptimization).toBeDefined();
      expect(result.smsDeliveryTiming).toMatch(/after-iftar|before-suhur/);
    });
  });

  describe('Bilingual Communication', () => {
    /**
     * Tests Hausa language appointment confirmations.
     * 
     * @compliance Niger bilingual healthcare communication requirements
     */
    it('should send Hausa confirmation SMS with proper cultural context', async () => {
      const appointmentRequest = {
        patientPhone: '+22770123456',
        preferredLanguage: 'hausa' as const,
        clinicId: 'clinic-niamey-central'
      };
      
      const result = await appointmentService.bookAppointment(appointmentRequest);
      
      // Verify Hausa SMS content
      const smsContent = result.confirmationSMS.content;
      expect(smsContent).toContain('Sannu'); // Hausa greeting
      expect(smsContent).toContain('Allah ya ba ku lafiya'); // Cultural closing
      expect(result.confirmationSMS.language).toBe('hausa');
    });
  });

  describe('Niger Network Resilience', () => {
    /**
     * Tests 2G network timeout handling for appointment booking.
     * 
     * @performance Niger 2G network optimization requirements
     */
    it('should handle 2G network delays gracefully', async () => {
      // Simulate 2G network conditions
      mockNetworkConditions.set2GLatency(3000); // 3 second delays
      
      const startTime = Date.now();
      const result = await appointmentService.bookAppointment(validAppointmentRequest);
      const duration = Date.now() - startTime;
      
      // Should complete within Niger network tolerance
      expect(duration).toBeLessThan(8000); // 8 second max for 2G
      expect(result.networkOptimization).toBe('2G_optimized');
    });
  });

  describe('Healthcare Compliance', () => {
    /**
     * Tests audit trail generation for Niger healthcare regulations.
     * 
     * @compliance Niger healthcare audit trail requirements (7-year retention)
     * @audit All appointment bookings must generate complete audit records
     */
    it('should generate comprehensive audit trail', async () => {
      const result = await appointmentService.bookAppointment(validAppointmentRequest);
      
      // Verify audit trail creation
      const auditRecord = await auditService.getAuditTrail(result.appointmentId);
      
      expect(auditRecord).toMatchObject({
        patientId: expect.any(String),
        appointmentId: result.appointmentId,
        action: 'appointment_booked',
        timestamp: expect.any(Date),
        culturalConsiderations: expect.any(Object),
        complianceFlags: {
          patientConsent: true,
          dataRetentionAcknowledged: true,
          culturalRespectValidated: true
        }
      });
    });
  });
});
```

### Testing Requirements

- **Unit Tests**: 90%+ coverage for healthcare-critical functions
- **Integration Tests**: All external service interactions mocked
- **Cultural Tests**: Prayer time, Islamic calendar, bilingual content validation
- **Performance Tests**: 2G network simulation, response time validation
- **Compliance Tests**: Audit trail generation, data encryption verification
- **Accessibility Tests**: Screen reader compatibility, keyboard navigation

## 🌍 Niger-Specific Guidelines

### Language and Localization

```typescript
// Correct: Bilingual support with cultural context
const appointmentConfirmation = {
  hausa: 'Sannu, an tabbatar da alka\'warku ranar Laraba 9:00 na safe. Allah ya ba ku lafiya.',
  french: 'Bonjour, votre rendez-vous est confirmé mercredi à 9h00. Bonne santé.'
};

// Incorrect: Only French or missing cultural context
const badConfirmation = {
  french: 'Appointment confirmed Wednesday 9am.' // Missing cultural greeting and blessing
};
```

### Cultural Calendar Integration

```typescript
// Correct: Prayer time awareness
async function scheduleAppointment(requestedTime: Date) {
  const prayerTimes = await getPrayerTimes(requestedTime);
  
  if (isDuringPrayerTime(requestedTime, prayerTimes)) {
    const adjustedTime = getNextAvailableTime(requestedTime, prayerTimes);
    return {
      scheduledTime: adjustedTime,
      culturalAdjustment: 'prayer_time_conflict',
      respectfulMessage: 'Appointment adjusted to respect prayer time'
    };
  }
  
  return { scheduledTime: requestedTime };
}

// Incorrect: Ignoring cultural considerations
function badScheduleAppointment(requestedTime: Date) {
  return { scheduledTime: requestedTime }; // No cultural validation
}
```

### Performance Optimization

```typescript
// Correct: 2G network optimization
const appointmentResponse = {
  // Minimal response for 2G networks
  id: appointment.id,
  time: appointment.scheduledDateTime,
  clinic: appointment.clinicName,
  
  // Avoid heavy objects over 2G
  // patientHistory: largeHistoryObject // ❌ Too much data
};

// Correct: Aggressive caching for slow networks
const cacheConfig = {
  appointmentSlots: '300000', // 5 minutes
  patientInfo: '1800000',     // 30 minutes
  clinicInfo: '3600000'       // 1 hour
};
```

## 🏥 Healthcare Compliance Guidelines

### Patient Data Handling

```typescript
// Correct: Encrypted patient data with audit trail
interface PatientRecord {
  id: string; // Non-sensitive identifier
  encryptedPersonalInfo: string; // AES-256 encrypted
  phoneNumberHash: string; // One-way hash for lookup
  consentTimestamp: Date; // Explicit consent record
  dataRetentionExpiry: Date; // 7-year compliance
  auditTrail: AuditRecord[];
}

// Incorrect: Plain text sensitive data
interface BadPatientRecord {
  name: string; // ❌ Not encrypted
  phone: string; // ❌ Not hashed
  address: string; // ❌ Not encrypted
  // Missing consent and audit fields
}
```

### Audit Trail Requirements

```typescript
// Correct: Comprehensive audit logging
async function logHealthcareAction(action: HealthcareAction) {
  const auditRecord = {
    timestamp: new Date(),
    action: action.type,
    patientId: hashPatientId(action.patientId), // Anonymized
    userId: action.performedBy,
    culturalContext: {
      prayerTimeRespected: action.respectsPrayerTime,
      languagePreference: action.languageUsed,
      culturalAdjustments: action.culturalAdjustments
    },
    complianceValidation: {
      patientConsent: await validateConsent(action.patientId),
      dataRetention: calculateRetentionExpiry(),
      regulatoryCompliance: await validateNigerCompliance(action)
    },
    retentionExpiry: new Date(Date.now() + 7 * 365 * 24 * 60 * 60 * 1000) // 7 years
  };
  
  await auditService.logRecord(auditRecord);
}
```

## 🚀 Pull Request Process

### Before Submitting

1. **Cultural Review**: Ensure all changes respect Niger cultural context
2. **Language Validation**: Test both Hausa and French interfaces
3. **Performance Check**: Validate 2G network performance
4. **Compliance Verification**: Ensure healthcare regulation compliance
5. **Test Coverage**: Achieve minimum coverage requirements

### Pull Request Template

```markdown
## Description
Brief description of changes with Niger healthcare context.

## Cultural Considerations
- [ ] Prayer time integration tested
- [ ] Islamic calendar compatibility verified
- [ ] Hausa translations reviewed by native speaker
- [ ] French translations follow Niger healthcare terminology

## Performance Impact
- [ ] 2G network performance tested
- [ ] Response times within Niger requirements (<3s USSD, <8s appointments)
- [ ] Bundle size impact minimized
- [ ] Offline functionality preserved

## Healthcare Compliance
- [ ] Patient data encryption maintained
- [ ] Audit trail generation verified
- [ ] Niger healthcare regulation compliance
- [ ] 7-year data retention compliance

## Testing
- [ ] Unit tests pass (90%+ coverage)
- [ ] Integration tests with mock services
- [ ] Cultural calendar integration tests
- [ ] Bilingual interface tests
- [ ] Performance tests on simulated 2G

## Documentation
- [ ] JSDoc comments with Niger context
- [ ] API documentation updated
- [ ] Cultural considerations documented
- [ ] Troubleshooting guide updated if needed

## Deployment
- [ ] Staging deployment successful
- [ ] Mock service integration verified
- [ ] Production readiness checklist complete
```

### Review Process

1. **Automated Checks**
   - Linting and code style
   - TypeScript compilation
   - Test suite execution
   - Performance benchmarks

2. **Cultural Review**
   - Niger healthcare context validation
   - Hausa language accuracy (native speaker review)
   - Islamic calendar integration correctness
   - Cultural sensitivity assessment

3. **Technical Review**
   - Architecture compliance
   - Security assessment
   - Performance optimization
   - Healthcare compliance validation

4. **Deployment**
   - Staging deployment and testing
   - Production deployment approval
   - Monitoring and alert validation

## 🆘 Getting Help

### Development Support

- **Niger Context Questions**: niger-context@sahacare.ne
- **Technical Issues**: technical-support@sahacare.ne
- **Cultural Guidance**: cultural-advisory@sahacare.ne
- **Healthcare Compliance**: compliance@sahacare.ne

### Resources

- **Niger Healthcare Regulations**: [Niger Ministry of Health Guidelines](docs/compliance/niger-healthcare-regulations.md)
- **Cultural Calendar API**: [Islamic Calendar Integration Guide](docs/api/cultural-calendar.md)
- **Hausa Language Resources**: [Hausa Localization Guide](docs/localization/hausa-guidelines.md)
- **Performance Guidelines**: [2G Network Optimization](docs/performance/niger-network-optimization.md)

### Community Guidelines

- **Respectful Communication**: Always consider cultural context in discussions
- **Inclusive Language**: Use language that respects Niger's diverse population
- **Healthcare Sensitivity**: Remember that our work impacts real patients' health
- **Technical Excellence**: Strive for high-quality code that serves Niger's needs

## 📄 Code of Conduct

### Our Commitment

We are committed to providing a welcoming, inclusive environment that respects Niger's cultural diversity and focuses on improving healthcare access through technology.

### Expected Behavior

- Respect for Niger's cultural and religious practices
- Inclusive language that considers linguistic diversity (French, Hausa, others)
- Professional communication focused on healthcare improvement
- Constructive feedback that helps improve patient care
- Collaboration that bridges cultural and technical knowledge

### Unacceptable Behavior

- Cultural insensitivity or religious intolerance
- Language that excludes Niger's diverse population
- Technical approaches that ignore local constraints
- Behavior that could compromise patient privacy or safety
- Discrimination based on language, culture, or background

### Enforcement

Code of conduct violations should be reported to conduct@sahacare.ne. All reports will be handled confidentially and with respect for all parties involved.

---

## 🙏 Recognition

### Contributors

We recognize contributors who demonstrate:
- **Cultural Sensitivity**: Deep understanding of Niger's healthcare context
- **Technical Excellence**: High-quality code that serves real patient needs
- **Language Support**: Bilingual contributions that improve accessibility
- **Healthcare Impact**: Features that directly improve patient care

### Special Thanks

- **Niger Healthcare Workers**: For their insights into real healthcare challenges
- **Cultural Advisors**: For ensuring respectful and appropriate system design
- **Language Contributors**: For accurate Hausa and French translations
- **Technical Reviewers**: For maintaining high code quality standards

---

**Thank you for contributing to Niger's healthcare future!**

*Every line of code you write has the potential to improve healthcare access for Niger's 25 million people. Let's build something that truly serves their needs.*