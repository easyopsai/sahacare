# Database Schema

Transform the conceptual data models into concrete PostgreSQL schemas optimized for healthcare compliance and Niger's infrastructure requirements.

```sql
-- Niger Healthcare Appointment Booking System Schema
-- Optimized for PostgreSQL 15+ with healthcare compliance

-- Enable required extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pg_trgm"; -- For fuzzy patient search

-- Patients table with bilingual support and compliance
CREATE TABLE patients (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    phone_number VARCHAR(20) NOT NULL UNIQUE, -- +227XXXXXXXX format
    national_id VARCHAR(50) NULL, -- Niger national ID (optional)
    preferred_language VARCHAR(10) NOT NULL CHECK (preferred_language IN ('hausa', 'french')),
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    date_of_birth DATE NOT NULL,
    mobile_money_provider VARCHAR(20) CHECK (mobile_money_provider IN ('airtel', 'moov')),
    mobile_money_number_encrypted TEXT, -- Field-level encryption
    emergency_contact_encrypted TEXT, -- Field-level encryption
    preferred_contact_time VARCHAR(20) DEFAULT 'morning' CHECK (preferred_contact_time IN ('morning', 'afternoon', 'evening')),
    family_contact_consent BOOLEAN DEFAULT FALSE,
    data_retention_consent BOOLEAN DEFAULT FALSE,
    last_ussd_session TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Patient medical profiles for healthcare compliance
CREATE TABLE patient_medical_profiles (
    patient_id UUID PRIMARY KEY REFERENCES patients(id) ON DELETE CASCADE,
    allergies JSONB DEFAULT '[]'::jsonb, -- Array of allergy strings
    chronic_conditions JSONB DEFAULT '[]'::jsonb, -- Array of condition strings
    emergency_medical_info TEXT,
    last_visit_date DATE,
    insurance_provider VARCHAR(100), -- Future Niger healthcare subsidies
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Clinics with bilingual name support
CREATE TABLE clinics (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(200) NOT NULL, -- French (official)
    name_hausa VARCHAR(200) NOT NULL, -- Hausa translation
    address TEXT NOT NULL,
    phone_number VARCHAR(20) NOT NULL,
    services JSONB NOT NULL DEFAULT '[]'::jsonb, -- Array of service strings
    operating_hours JSONB NOT NULL, -- Weekly schedule structure
    ussd_shortcode VARCHAR(10), -- Clinic-specific USSD code
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Clinic resources (doctors, equipment, rooms)
CREATE TABLE clinic_resources (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    clinic_id UUID NOT NULL REFERENCES clinics(id) ON DELETE CASCADE,
    resource_type VARCHAR(20) NOT NULL CHECK (resource_type IN ('doctor', 'equipment', 'room')),
    name VARCHAR(200) NOT NULL,
    name_hausa VARCHAR(200) NOT NULL,
    specialties JSONB DEFAULT '[]'::jsonb, -- Medical specialties for doctors
    availability JSONB NOT NULL, -- Weekly availability schedule
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Appointments with medical context and SlotSnapshot versioning
CREATE TABLE appointments (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    patient_id UUID NOT NULL REFERENCES patients(id),
    clinic_id UUID NOT NULL REFERENCES clinics(id),
    resource_id UUID REFERENCES clinic_resources(id), -- Optional doctor/resource assignment
    appointment_date DATE NOT NULL,
    appointment_time TIME NOT NULL,
    service_type VARCHAR(100) NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'pending' 
        CHECK (status IN ('pending', 'confirmed', 'arrived', 'completed', 'cancelled', 'no_show')),
    booking_channel VARCHAR(20) NOT NULL DEFAULT 'ussd' 
        CHECK (booking_channel IN ('ussd', 'web', 'staff')),
    deposit_amount INTEGER NOT NULL DEFAULT 0, -- CFA amount
    payment_transaction_id UUID REFERENCES payment_transactions(id),
    confirmation_sms_id UUID REFERENCES sms_messages(id),
    reminder_sms_ids JSONB DEFAULT '[]'::jsonb, -- Array of SMS message IDs
    special_instructions TEXT,
    slot_version INTEGER NOT NULL DEFAULT 1, -- For SlotSnapshot conflict resolution
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    
    -- Unique constraint to prevent double-booking
    UNIQUE(clinic_id, appointment_date, appointment_time, slot_version)
);

-- Mobile money payment transactions
CREATE TABLE payment_transactions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    appointment_id UUID NOT NULL REFERENCES appointments(id),
    patient_id UUID NOT NULL REFERENCES patients(id),
    provider VARCHAR(20) NOT NULL CHECK (provider IN ('airtel', 'moov')),
    amount INTEGER NOT NULL, -- CFA amount (stored as integers to avoid floating point issues)
    transaction_type VARCHAR(20) NOT NULL CHECK (transaction_type IN ('pre_auth', 'capture', 'refund')),
    status VARCHAR(20) NOT NULL DEFAULT 'pending' 
        CHECK (status IN ('pending', 'success', 'failed', 'expired', 'refunded')),
    provider_transaction_id VARCHAR(200), -- External provider reference
    provider_response JSONB, -- Raw API response for debugging
    expires_at TIMESTAMP WITH TIME ZONE, -- Pre-auth expiry
    processed_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- SMS delivery tracking with bilingual support
CREATE TABLE sms_messages (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    patient_id UUID NOT NULL REFERENCES patients(id),
    appointment_id UUID REFERENCES appointments(id), -- Optional appointment reference
    phone_number VARCHAR(20) NOT NULL,
    message TEXT NOT NULL,
    message_type VARCHAR(20) NOT NULL CHECK (message_type IN ('confirmation', 'reminder', 'cancellation', 'payment')),
    language VARCHAR(10) NOT NULL CHECK (language IN ('hausa', 'french')),
    status VARCHAR(20) NOT NULL DEFAULT 'queued' 
        CHECK (status IN ('queued', 'sent', 'delivered', 'failed', 'pending')),
    gateway_response JSONB,
    scheduled_for TIMESTAMP WITH TIME ZONE NOT NULL,
    sent_at TIMESTAMP WITH TIME ZONE,
    delivered_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Healthcare compliance audit logs
CREATE TABLE audit_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id VARCHAR(100) NOT NULL, -- Staff member or system user
    action VARCHAR(100) NOT NULL,
    resource_type VARCHAR(50) NOT NULL,
    resource_id UUID NOT NULL,
    patient_id UUID REFERENCES patients(id), -- Track patient data access
    ip_address INET,
    user_agent TEXT,
    metadata JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Indexes for performance optimization

-- Patient search optimization (fuzzy matching support)
CREATE INDEX idx_patients_name_search ON patients USING gin(
    (first_name || ' ' || last_name) gin_trgm_ops
);
CREATE INDEX idx_patients_phone_search ON patients USING gin(phone_number gin_trgm_ops);
CREATE INDEX idx_patients_language ON patients(preferred_language);

-- Appointment booking optimization
CREATE INDEX idx_appointments_clinic_date ON appointments(clinic_id, appointment_date);
CREATE INDEX idx_appointments_patient_id ON appointments(patient_id);
CREATE INDEX idx_appointments_status ON appointments(status);
CREATE INDEX idx_appointments_booking_channel ON appointments(booking_channel);

-- SlotSnapshot cache optimization
CREATE INDEX idx_appointments_slot_version ON appointments(clinic_id, appointment_date, slot_version);

-- Payment transaction optimization
CREATE INDEX idx_payment_transactions_patient ON payment_transactions(patient_id);
CREATE INDEX idx_payment_transactions_status ON payment_transactions(status);
CREATE INDEX idx_payment_transactions_provider ON payment_transactions(provider);

-- SMS delivery optimization
CREATE INDEX idx_sms_messages_scheduled ON sms_messages(scheduled_for) WHERE status = 'queued';
CREATE INDEX idx_sms_messages_status ON sms_messages(status);
CREATE INDEX idx_sms_messages_patient ON sms_messages(patient_id);

-- Audit compliance optimization
CREATE INDEX idx_audit_logs_patient_access ON audit_logs(patient_id, created_at);
CREATE INDEX idx_audit_logs_user_activity ON audit_logs(user_id, created_at);
CREATE INDEX idx_audit_logs_resource ON audit_logs(resource_type, resource_id);

-- Triggers for updated_at timestamps
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_patients_updated_at BEFORE UPDATE ON patients
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_appointments_updated_at BEFORE UPDATE ON appointments
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_payment_transactions_updated_at BEFORE UPDATE ON payment_transactions
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Healthcare compliance constraints
ALTER TABLE appointments ADD CONSTRAINT check_appointment_future_date 
    CHECK (appointment_date >= CURRENT_DATE);

ALTER TABLE payment_transactions ADD CONSTRAINT check_positive_amount 
    CHECK (amount > 0);

-- Niger-specific optimizations for appointment availability queries
CREATE INDEX idx_clinic_availability ON appointments(clinic_id, appointment_date, appointment_time) 
    WHERE status IN ('confirmed', 'arrived');

-- Partitioning strategy for audit logs (monthly partitions for compliance reporting)
-- Note: Implement range partitioning in production for audit_logs table
```

**Database Design Decisions:**

1. **Healthcare Compliance Focus**: Field-level encryption for sensitive data, comprehensive audit trails, JSONB for flexible medical data
2. **Niger Cultural Support**: Bilingual fields for clinic names, cultural contact time preferences, language-specific constraints
3. **Performance Optimization**: GIN indexes for fuzzy search, composite indexes for appointment availability, partitioning strategy for audit logs
4. **Mobile Money Integration**: Integer storage for CFA amounts, provider-specific fields, comprehensive transaction status tracking
5. **USSD Performance**: Optimized indexes for SlotSnapshot queries, appointment availability lookups under 50ms
6. **Data Integrity**: Foreign key constraints, check constraints for valid enum values, unique constraints to prevent double-booking

**Schema Performance Targets:**
- **Patient Search**: <100ms for fuzzy name/phone searches across 10,000+ patients
- **Appointment Availability**: <50ms for clinic slot queries (essential for <2s USSD response)
- **Audit Queries**: <500ms for compliance reporting across 100,000+ audit records
- **Payment Status**: <100ms for transaction status lookups during appointment workflows

**Detailed Rationale**: This schema design balances healthcare compliance requirements with Niger's infrastructure constraints. The use of JSONB for flexible medical data, comprehensive indexing for USSD performance, and partitioning strategies for audit compliance ensure the database can handle SahaCare's unique requirements while maintaining sub-second query performance essential for the USSD user experience.
