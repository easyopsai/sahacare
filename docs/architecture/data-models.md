# Data Models

Based on the PRD requirements and healthcare compliance needs for Niger, I'll define the core data models that will be shared between frontend and backend for SahaCare's appointment booking and payment system.

## **Patient**

**Purpose:** Central patient entity supporting bilingual interactions, mobile money payment preferences, and healthcare compliance

**Key Attributes:**
- id: string (UUID) - Unique patient identifier
- phoneNumber: string - Niger phone number format (+227XXXXXXXX)
- nationalId: string | null - Optional Niger national ID for duplicate prevention
- preferredLanguage: 'hausa' | 'french' - Persistent language preference flag
- firstName: string - Patient first name in preferred language
- lastName: string - Patient last name in preferred language
- dateOfBirth: Date - For appointment scheduling and medical records
- mobileMoneyProvider: 'airtel' | 'moov' | null - Preferred payment method
- mobileMoneyNumber: string - May differ from phone number (encrypted)
- emergencyContact: string - Required for healthcare compliance (encrypted)
- preferredContactTime: 'morning' | 'afternoon' | 'evening' - Respects prayer times
- familyContactConsent: boolean - Cultural preference for family notification
- dataRetentionConsent: boolean - Niger data protection compliance
- lastUssdSession: Date - For session recovery and user experience optimization

```typescript
interface Patient {
  id: string;
  phoneNumber: string;
  nationalId: string | null;
  preferredLanguage: 'hausa' | 'french';
  firstName: string;
  lastName: string;
  dateOfBirth: Date;
  mobileMoneyProvider: 'airtel' | 'moov' | null;
  mobileMoneyNumber: string | null; // Encrypted at field level
  emergencyContact: string; // Encrypted at field level
  preferredContactTime: 'morning' | 'afternoon' | 'evening';
  familyContactConsent: boolean;
  dataRetentionConsent: boolean;
  lastUssdSession: Date;
  createdAt: Date;
  updatedAt: Date;
}
```

**Relationships:**
- One-to-many with Appointments
- One-to-many with PaymentTransactions
- One-to-one with PatientMedicalProfile

## **PatientMedicalProfile**

**Purpose:** Healthcare compliance model for medical context and emergency information

**Key Attributes:**
- patientId: string - Reference to Patient
- allergies: string[] - Known allergies in patient's preferred language
- chronicConditions: string[] - Ongoing medical conditions
- emergencyMedicalInfo: string - Critical medical information for emergencies
- lastVisitDate: Date | null - Most recent clinic visit
- insuranceProvider: string | null - Future integration with Niger healthcare subsidies

```typescript
interface PatientMedicalProfile {
  patientId: string;
  allergies: string[];
  chronicConditions: string[];
  emergencyMedicalInfo: string;
  lastVisitDate: Date | null;
  insuranceProvider: string | null;
  createdAt: Date;
  updatedAt: Date;
}
```

**Relationships:**
- One-to-one with Patient

## **Clinic**

**Purpose:** Healthcare facility entity supporting multi-clinic scaling and staff workflow management

**Key Attributes:**
- id: string (UUID) - Unique clinic identifier
- name: string - Clinic name in French (official)
- nameHausa: string - Clinic name in Hausa for USSD display
- address: string - Physical address for SMS directions
- phoneNumber: string - Clinic contact number
- services: string[] - Available medical services for appointment booking
- operatingHours: OperatingHours - Weekly schedule for appointment availability
- ussdShortcode: string - Clinic-specific USSD code if applicable
- isActive: boolean - For multi-clinic rollout management

```typescript
interface Clinic {
  id: string;
  name: string;
  nameHausa: string;
  address: string;
  phoneNumber: string;
  services: string[];
  operatingHours: {
    [key in 'monday' | 'tuesday' | 'wednesday' | 'thursday' | 'friday' | 'saturday' | 'sunday']: {
      open: string; // HH:mm format
      close: string;
      isOpen: boolean;
    }
  };
  ussdShortcode: string | null;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}
```

**Relationships:**
- One-to-many with ClinicStaff
- One-to-many with Appointments
- One-to-many with ClinicResource

## **ClinicResource**

**Purpose:** Healthcare resources (doctors, equipment, rooms) for appointment scheduling optimization

**Key Attributes:**
- id: string (UUID) - Unique resource identifier
- clinicId: string - Reference to Clinic
- resourceType: 'doctor' | 'equipment' | 'room' - Type of resource
- name: string - Resource name in French
- nameHausa: string - Resource name in Hausa for USSD display
- specialties: string[] - Medical specialties (for doctors)
- availability: WeeklySchedule - Resource-specific availability
- isActive: boolean - Resource availability status

```typescript
interface ClinicResource {
  id: string;
  clinicId: string;
  resourceType: 'doctor' | 'equipment' | 'room';
  name: string;
  nameHausa: string;
  specialties: string[];
  availability: {
    [key in 'monday' | 'tuesday' | 'wednesday' | 'thursday' | 'friday' | 'saturday' | 'sunday']: {
      open: string;
      close: string;
      isAvailable: boolean;
    }
  };
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}
```

**Relationships:**
- Many-to-one with Clinic
- One-to-many with Appointments

## **Appointment**

**Purpose:** Core booking entity supporting USSD workflow and clinic dashboard management

**Key Attributes:**
- id: string (UUID) - Unique appointment identifier
- patientId: string - Reference to Patient
- clinicId: string - Reference to Clinic
- resourceId: string | null - Reference to ClinicResource (doctor/equipment/room)
- appointmentDate: Date - Scheduled appointment date
- appointmentTime: string - Time slot (HH:mm format)
- serviceType: string - Medical service requested
- status: AppointmentStatus - Current appointment state
- bookingChannel: 'ussd' | 'web' | 'staff' - How appointment was created
- depositAmount: number - CFA amount for mobile money pre-auth
- paymentTransactionId: string - Reference to payment transaction
- confirmationSmsId: string - Reference to SMS confirmation
- reminderSmsIds: string[] - References to reminder SMS messages
- specialInstructions: string - Patient notes or requirements
- slotVersion: number - For SlotSnapshot versioning and conflict resolution

```typescript
interface Appointment {
  id: string;
  patientId: string;
  clinicId: string;
  resourceId: string | null;
  appointmentDate: Date;
  appointmentTime: string;
  serviceType: string;
  status: 'pending' | 'confirmed' | 'arrived' | 'completed' | 'cancelled' | 'no_show';
  bookingChannel: 'ussd' | 'web' | 'staff';
  depositAmount: number;
  paymentTransactionId: string | null;
  confirmationSmsId: string | null;
  reminderSmsIds: string[];
  specialInstructions: string;
  slotVersion: number;
  createdAt: Date;
  updatedAt: Date;
}
```

**Relationships:**
- Many-to-one with Patient
- Many-to-one with Clinic
- Many-to-one with ClinicResource (optional)
- One-to-one with PaymentTransaction
- One-to-many with SmsMessage

## **PaymentTransaction**

**Purpose:** Mobile money transaction entity supporting pre-authorization holds and refund workflows

**Key Attributes:**
- id: string (UUID) - Unique transaction identifier
- appointmentId: string - Reference to Appointment
- patientId: string - Reference to Patient
- provider: 'airtel' | 'moov' - Mobile money provider
- amount: number - Transaction amount in CFA
- type: 'pre_auth' | 'capture' | 'refund' - Transaction type
- status: PaymentStatus - Current payment state
- providerTransactionId: string - External payment provider reference
- providerResponse: object - Raw API response for debugging
- expiresAt: Date - Pre-authorization expiry time
- processedAt: Date - When transaction was completed

```typescript
interface PaymentTransaction {
  id: string;
  appointmentId: string;
  patientId: string;
  provider: 'airtel' | 'moov';
  amount: number;
  type: 'pre_auth' | 'capture' | 'refund';
  status: 'pending' | 'success' | 'failed' | 'expired' | 'refunded';
  providerTransactionId: string | null;
  providerResponse: Record<string, any>;
  expiresAt: Date | null;
  processedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}
```

**Relationships:**
- One-to-one with Appointment
- Many-to-one with Patient

## **SmsMessage**

**Purpose:** SMS delivery tracking supporting bilingual messaging and cultural calendar awareness

**Key Attributes:**
- id: string (UUID) - Unique SMS identifier
- patientId: string - Reference to Patient
- appointmentId: string - Reference to Appointment (if applicable)
- phoneNumber: string - Destination phone number
- message: string - SMS content in patient's preferred language
- messageType: 'confirmation' | 'reminder' | 'cancellation' | 'payment' - SMS category
- language: 'hausa' | 'french' - Message language
- status: SmsStatus - Delivery status
- gatewayResponse: object - SMS gateway response
- scheduledFor: Date - When SMS should be sent (for cultural calendar timing)
- sentAt: Date - When SMS was actually sent
- deliveredAt: Date - When SMS was delivered (if available)

```typescript
interface SmsMessage {
  id: string;
  patientId: string;
  appointmentId: string | null;
  phoneNumber: string;
  message: string;
  messageType: 'confirmation' | 'reminder' | 'cancellation' | 'payment';
  language: 'hausa' | 'french';
  status: 'queued' | 'sent' | 'delivered' | 'failed' | 'pending';
  gatewayResponse: Record<string, any>;
  scheduledFor: Date;
  sentAt: Date | null;
  deliveredAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}
```

**Relationships:**
- Many-to-one with Patient
- Many-to-one with Appointment (optional)

## **AuditLog**

**Purpose:** Comprehensive audit trail for healthcare compliance and security monitoring

**Key Attributes:**
- id: string (UUID) - Unique audit log identifier
- userId: string - Staff member or system user
- action: string - Action performed (view_patient, update_appointment, etc.)
- resourceType: string - Type of resource accessed
- resourceId: string - ID of resource accessed
- patientId: string | null - Patient ID if patient data was accessed
- ipAddress: string - Source IP address
- userAgent: string - Browser/client information
- metadata: object - Additional context about the action

```typescript
interface AuditLog {
  id: string;
  userId: string;
  action: string;
  resourceType: string;
  resourceId: string;
  patientId: string | null;
  ipAddress: string;
  userAgent: string;
  metadata: Record<string, any>;
  createdAt: Date;
}
```

**Relationships:**
- References any entity via resourceType/resourceId pattern

**Healthcare Expert Integration Summary**: The enhanced data models now include medical compliance requirements, resource-based scheduling, comprehensive audit trails, and cultural healthcare preferences. These additions ensure Niger healthcare regulation compliance while supporting the PRD's appointment booking and payment workflows. The `PatientMedicalProfile` and `ClinicResource` models enable doctor-specific scheduling and medical context tracking essential for healthcare applications.

**Detailed Rationale**: The expert review identified critical gaps in medical compliance and clinical workflow support. The enhanced models maintain the original USSD-first and mobile money focus while adding essential healthcare data structures. Field-level encryption for sensitive data, audit logging, and resource-based scheduling transform SahaCare from a basic booking system into a healthcare-compliant platform ready for Niger's medical environment.
