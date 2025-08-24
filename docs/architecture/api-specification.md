# API Specification

Based on the chosen REST API approach from our Tech Stack, I'll create an OpenAPI 3.0 specification for SahaCare's appointment booking and payment system. This API supports USSD gateway integration, clinic dashboard functionality, and mobile money payment processing with healthcare compliance enhancements.

## REST API Specification

```yaml
openapi: 3.0.0
info:
  title: SahaCare Healthcare Appointment API
  version: 1.0.0
  description: |
    REST API for SahaCare's USSD-first appointment booking and mobile money payment system.
    Optimized for Niger's healthcare infrastructure with bilingual support (Hausa/French).
    Enhanced with healthcare compliance features for Niger medical regulations.
  contact:
    name: SahaCare Development Team
    email: dev@sahacare.ne
servers:
  - url: https://api.sahacare.ne/v1
    description: Production API (Niger)
  - url: https://staging-api.sahacare.ne/v1
    description: Staging API

components:
  securitySchemes:
    BearerAuth:
      type: http
      scheme: bearer
      bearerFormat: JWT
    USSDSessionAuth:
      type: apiKey
      in: header
      name: X-USSD-Session-Token
    PatientConsentAuth:
      type: apiKey
      in: header
      name: X-Patient-Consent-Token

  schemas:
    Patient:
      type: object
      properties:
        id:
          type: string
          format: uuid
        phoneNumber:
          type: string
          pattern: '^\+227[0-9]{8}$'
        preferredLanguage:
          type: string
          enum: [hausa, french]
        firstName:
          type: string
        lastName:
          type: string
        dateOfBirth:
          type: string
          format: date

    PatientSearchResult:
      type: object
      description: Minimal patient data for compliance with data minimization
      properties:
        id:
          type: string
          format: uuid
        firstName:
          type: string
        lastName:
          type: string
        phoneNumber:
          type: string
        preferredLanguage:
          type: string
          enum: [hausa, french]

    AppointmentWithMedicalContext:
      allOf:
        - $ref: '#/components/schemas/Appointment'
        - type: object
          properties:
            medicalAlerts:
              type: array
              items:
                type: string
            allergies:
              type: array
              items:
                type: string
            emergencyContact:
              type: string

paths:
  # USSD Gateway Endpoints with Cultural Extensions
  /ussd/sessions/{sessionId}/extend:
    post:
      tags: [USSD]
      summary: Extend USSD session
      description: Handle cultural interruptions (prayer times, family consultations)
      security:
        - USSDSessionAuth: []
      parameters:
        - name: sessionId
          in: path
          required: true
          schema:
            type: string
      requestBody:
        required: true
        content:
          application/json:
            schema:
              type: object
              properties:
                reason:
                  type: string
                  enum: [prayer_time, family_consultation, network_interruption]
                extendMinutes:
                  type: integer
                  minimum: 5
                  maximum: 30
      responses:
        '200':
          description: Session extended successfully

  # Healthcare Compliance Endpoints
  /patients/{patientId}/medical-profile:
    get:
      tags: [Medical]
      summary: Get patient medical profile
      description: Retrieve medical context and alerts for appointment planning
      security:
        - BearerAuth: []
        - PatientConsentAuth: []
      parameters:
        - name: patientId
          in: path
          required: true
          schema:
            type: string
            format: uuid
      responses:
        '200':
          description: Medical profile with critical alerts
          content:
            application/json:
              schema:
                type: object
                properties:
                  allergies:
                    type: array
                    items:
                      type: string
                  chronicConditions:
                    type: array
                    items:
                      type: string
                  criticalAlerts:
                    type: array
                    items:
                      type: string
                  emergencyMedicalInfo:
                    type: string
                  lastVisitDate:
                    type: string
                    format: date
                    nullable: true

  /audit/access-logs:
    get:
      tags: [Audit]
      summary: Get patient data access logs
      description: Healthcare compliance audit trail for Niger regulations
      security:
        - BearerAuth: []
      parameters:
        - name: patientId
          in: query
          schema:
            type: string
            format: uuid
        - name: userId
          in: query
          schema:
            type: string
        - name: startDate
          in: query
          schema:
            type: string
            format: date
      responses:
        '200':
          description: Audit logs for compliance

  # Enhanced Appointment Endpoints
  /appointments/{appointmentId}/medical-context:
    get:
      tags: [Appointments]
      summary: Get appointment with medical context
      description: Appointment details with patient medical alerts for clinical safety
      security:
        - BearerAuth: []
        - PatientConsentAuth: []
      parameters:
        - name: appointmentId
          in: path
          required: true
          schema:
            type: string
            format: uuid
      responses:
        '200':
          description: Appointment with medical context
          content:
            application/json:
              schema:
                $ref: '#/components/schemas/AppointmentWithMedicalContext'

  # Payment Dispute Resolution
  /payments/{transactionId}/dispute:
    post:
      tags: [Payments]
      summary: Initiate payment dispute
      description: Central Bank of Niger compliance for payment reversals
      security:
        - BearerAuth: []
      parameters:
        - name: transactionId
          in: path
          required: true
          schema:
            type: string
            format: uuid
      requestBody:
        required: true
        content:
          application/json:
            schema:
              type: object
              properties:
                reason:
                  type: string
                  enum: [service_not_provided, duplicate_charge, system_error]
                description:
                  type: string
      responses:
        '201':
          description: Dispute initiated

  # Data-Minimized Patient Search
  /clinics/{clinicId}/search-patients:
    get:
      tags: [Dashboard]
      summary: Search patients with minimal data exposure
      description: Forgiving patient search for clinic dashboard (compliance-safe)
      security:
        - BearerAuth: []
      parameters:
        - name: clinicId
          in: path
          required: true
          schema:
            type: string
            format: uuid
        - name: query
          in: query
          required: true
          schema:
            type: string
            minLength: 2
      responses:
        '200':
          description: Minimal patient search results
          content:
            application/json:
              schema:
                type: array
                items:
                  $ref: '#/components/schemas/PatientSearchResult'

security:
  - BearerAuth: []

tags:
  - name: USSD
    description: USSD gateway with cultural session management
  - name: Medical
    description: Healthcare compliance and medical profile management
  - name: Audit
    description: Healthcare audit trail and compliance logging
  - name: Appointments
    description: Appointment management with medical context
  - name: Payments
    description: Mobile money with dispute resolution
  - name: Dashboard
    description: Clinic dashboard with data minimization
```

**Enhanced API Security Features:**
- **Data Minimization**: Patient search returns only essential fields (id, name, phone, language)
- **Medical Context Integration**: Appointment endpoints include critical health alerts and allergy information
- **Cultural Session Management**: USSD session extension for prayer times and family consultations
- **Payment Compliance**: Dispute resolution endpoints for Central Bank of Niger requirements
- **Comprehensive Audit**: Healthcare-grade access logging with patient data tracking
- **Patient Consent Authentication**: Additional consent verification layer for sensitive medical data

**Key API Design Decisions:**

1. **USSD-Optimized Endpoints**: Session-based flow management with cultural interruption handling for Niger's social patterns
2. **Mobile Money Integration**: Pre-authorization pattern with dispute resolution for Niger financial compliance
3. **Healthcare Data Security**: Data minimization principles with medical context integration
4. **Performance-First**: Minimal payloads optimized for 2G networks while maintaining clinical safety
5. **Regulatory Compliance**: Comprehensive audit trails meeting Niger healthcare and financial regulations

**Authentication Strategy:**
- **JWT Bearer tokens** for clinic dashboard with role-based healthcare permissions
- **USSD Session tokens** for appointment booking with cultural timeout extensions
- **Patient Consent tokens** for sensitive medical data access verification
- **Multi-layer authorization** ensuring healthcare compliance and patient privacy

**Healthcare Expert Integration Summary**: The enhanced API now includes medical profile management, comprehensive audit trails, payment dispute resolution, and cultural session management. Data minimization in search endpoints protects patient privacy while medical context integration ensures clinical safety. The dispute resolution system aligns with Central Bank of Niger requirements, transforming the API into a fully healthcare-compliant platform.

**Detailed Rationale**: The expert review identified critical gaps in healthcare data security and regulatory compliance. The enhanced API specification maintains optimal USSD performance for Niger's infrastructure while adding essential medical data integration, audit capabilities, and cultural considerations. The comprehensive authentication strategy and data minimization approach ensure the API meets both healthcare privacy requirements and Niger's unique cultural and regulatory environment.
