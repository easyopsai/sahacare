-- UP
-- COMPLIANCE: Niger healthcare data protection and 7-year audit retention
-- CRITICALITY: critical
-- AFFECTS_PATIENT_DATA: true
-- AFFECTS_AUDIT_TABLES: true
-- REQUIRES_BACKUP: true
-- NIGER_CONTEXT: Bilingual support, cultural calendar, mobile money integration
-- AFFECTS_BILINGUAL_DATA: true
-- AFFECTS_CULTURAL_CALENDAR: true
-- AFFECTS_MOBILE_MONEY_TABLES: true

-- ========================================
-- INITIAL HEALTHCARE SCHEMA FOR SAHACARE NIGER
-- ========================================
-- Creates core tables for patient management, appointments, clinics,
-- and payment processing with Niger cultural and compliance features.
-- 
-- @version 1.0.0
-- @compliance Niger healthcare data residency and audit requirements
-- @bilingual French/Hausa support with proper text encoding
-- @mobile_money Airtel Money and Moov Money integration tables

-- Enable required PostgreSQL extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";
CREATE EXTENSION IF NOT EXISTS "btree_gin";

-- ========================================
-- CORE REFERENCE TABLES
-- ========================================

-- Niger administrative regions for clinic location management
CREATE TABLE niger_regions (
    id SERIAL PRIMARY KEY,
    region_code VARCHAR(10) NOT NULL UNIQUE,
    region_name_french VARCHAR(100) NOT NULL,
    region_name_hausa VARCHAR(100) NOT NULL,
    capital_city VARCHAR(100) NOT NULL,
    timezone VARCHAR(50) DEFAULT 'Africa/Niamey',
    population INTEGER,
    healthcare_facilities_count INTEGER DEFAULT 0,
    mobile_network_coverage JSONB DEFAULT '{"airtel": true, "moov": true, "orange": true}'::jsonb,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Language support table for proper bilingual handling
CREATE TABLE supported_languages (
    code VARCHAR(10) PRIMARY KEY,
    name VARCHAR(50) NOT NULL,
    native_name VARCHAR(50) NOT NULL,
    direction VARCHAR(3) DEFAULT 'ltr',
    is_default BOOLEAN DEFAULT FALSE,
    healthcare_terminology_level VARCHAR(20) DEFAULT 'basic',
    sms_optimization JSONB,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ========================================
-- CLINIC MANAGEMENT
-- ========================================

-- Healthcare clinics and facilities across Niger
CREATE TABLE clinics (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    clinic_code VARCHAR(20) NOT NULL UNIQUE,
    name_french VARCHAR(200) NOT NULL,
    name_hausa VARCHAR(200),
    
    -- Location information
    niger_region_id INTEGER REFERENCES niger_regions(id),
    address_french TEXT NOT NULL,
    address_hausa TEXT,
    city VARCHAR(100) NOT NULL,
    postal_code VARCHAR(10),
    latitude DECIMAL(10, 8),
    longitude DECIMAL(11, 8),
    
    -- Contact information
    phone_primary VARCHAR(20), -- Niger format: +227XXXXXXXX
    phone_secondary VARCHAR(20),
    email VARCHAR(100),
    website VARCHAR(200),
    
    -- Operational information
    clinic_type VARCHAR(50) DEFAULT 'general_clinic',
    license_number VARCHAR(50) NOT NULL UNIQUE,
    license_expiry_date DATE,
    operational_status VARCHAR(20) DEFAULT 'active',
    
    -- Cultural and accessibility features
    languages_supported VARCHAR(20)[] DEFAULT ARRAY['french', 'hausa'],
    prayer_room_available BOOLEAN DEFAULT TRUE,
    wheelchair_accessible BOOLEAN DEFAULT FALSE,
    emergency_services BOOLEAN DEFAULT FALSE,
    maternal_health_services BOOLEAN DEFAULT TRUE,
    
    -- Operating hours (stored as JSONB for flexibility)
    operating_hours JSONB DEFAULT '{
        "monday": {"open": "08:00", "close": "17:00", "prayer_break": "12:00-13:00"},
        "tuesday": {"open": "08:00", "close": "17:00", "prayer_break": "12:00-13:00"},
        "wednesday": {"open": "08:00", "close": "17:00", "prayer_break": "12:00-13:00"},
        "thursday": {"open": "08:00", "close": "17:00", "prayer_break": "12:00-13:00"},
        "friday": {"open": "08:00", "close": "11:30", "friday_prayer": "11:30-14:00", "afternoon": "14:00-17:00"},
        "saturday": {"open": "08:00", "close": "12:00"},
        "sunday": {"closed": true}
    }'::jsonb,
    
    -- Payment methods accepted
    payment_methods_supported JSONB DEFAULT '[
        {"method": "cash", "enabled": true},
        {"method": "airtel_money", "enabled": true, "merchant_id": null},
        {"method": "moov_money", "enabled": true, "merchant_id": null}
    ]'::jsonb,
    
    -- Compliance and audit
    data_controller_name VARCHAR(200),
    data_protection_contact VARCHAR(100),
    patient_data_retention_years INTEGER DEFAULT 7,
    
    -- System metadata
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    created_by VARCHAR(100) DEFAULT 'system',
    is_active BOOLEAN DEFAULT TRUE,
    
    -- Constraints
    CONSTRAINT valid_phone_format CHECK (
        phone_primary IS NULL OR phone_primary ~ '^\+227[0-9]{8}$'
    ),
    CONSTRAINT valid_coordinates CHECK (
        (latitude IS NULL AND longitude IS NULL) OR 
        (latitude BETWEEN 11.0 AND 24.0 AND longitude BETWEEN 0.0 AND 16.0)
    )
);

-- ========================================
-- PATIENT MANAGEMENT
-- ========================================

-- Patient records with Niger cultural and privacy considerations
CREATE TABLE patients (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    patient_number VARCHAR(20) NOT NULL UNIQUE, -- Formatted: SH-YYYY-NNNNNN
    
    -- Personal information (encrypted for privacy)
    first_name_encrypted BYTEA NOT NULL,
    last_name_encrypted BYTEA NOT NULL,
    preferred_name VARCHAR(100), -- Non-encrypted display name
    
    -- Demographics
    date_of_birth DATE,
    gender VARCHAR(10), -- male, female, other, prefer_not_to_say
    marital_status VARCHAR(20),
    occupation VARCHAR(100),
    
    -- Contact information (encrypted)
    phone_encrypted BYTEA, -- Primary phone number
    phone_secondary_encrypted BYTEA,
    email_encrypted BYTEA,
    
    -- Address (bilingual support)
    address_french_encrypted BYTEA,
    address_hausa_encrypted BYTEA,
    city VARCHAR(100),
    niger_region_id INTEGER REFERENCES niger_regions(id),
    
    -- Language and cultural preferences
    preferred_language VARCHAR(10) REFERENCES supported_languages(code) DEFAULT 'hausa',
    secondary_language VARCHAR(10) REFERENCES supported_languages(code),
    communication_preference VARCHAR(20) DEFAULT 'sms', -- sms, call, both
    
    -- Cultural considerations
    religious_considerations JSONB,
    dietary_restrictions JSONB,
    cultural_practices JSONB,
    
    -- Emergency contact (encrypted)
    emergency_contact_name_encrypted BYTEA,
    emergency_contact_phone_encrypted BYTEA,
    emergency_contact_relationship VARCHAR(50),
    
    -- Insurance and payment
    insurance_provider VARCHAR(100),
    insurance_number_encrypted BYTEA,
    default_payment_method VARCHAR(20) DEFAULT 'cash',
    
    -- Mobile money wallet information (encrypted)
    airtel_money_number_encrypted BYTEA,
    moov_money_number_encrypted BYTEA,
    
    -- Medical information flags (not detailed medical records)
    has_chronic_conditions BOOLEAN DEFAULT FALSE,
    has_allergies BOOLEAN DEFAULT FALSE,
    requires_interpreter BOOLEAN DEFAULT FALSE,
    mobility_assistance_needed BOOLEAN DEFAULT FALSE,
    
    -- Privacy and consent
    data_processing_consent BOOLEAN DEFAULT FALSE,
    data_processing_consent_date TIMESTAMP WITH TIME ZONE,
    marketing_consent BOOLEAN DEFAULT FALSE,
    data_sharing_consent BOOLEAN DEFAULT FALSE,
    
    -- System metadata
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    last_visit_date DATE,
    total_visits INTEGER DEFAULT 0,
    is_active BOOLEAN DEFAULT TRUE,
    
    -- Constraints
    CONSTRAINT valid_patient_number CHECK (
        patient_number ~ '^SH-[0-9]{4}-[0-9]{6}$'
    ),
    CONSTRAINT valid_gender CHECK (
        gender IN ('male', 'female', 'other', 'prefer_not_to_say')
    ),
    CONSTRAINT data_consent_required CHECK (
        data_processing_consent = TRUE
    )
);

-- ========================================
-- HEALTHCARE PROVIDERS
-- ========================================

-- Healthcare providers (doctors, nurses, specialists)
CREATE TABLE healthcare_providers (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    provider_code VARCHAR(20) NOT NULL UNIQUE,
    
    -- Personal information
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    title VARCHAR(20), -- Dr., Nurse, Specialist
    
    -- Professional information
    specialization VARCHAR(100),
    license_number VARCHAR(50) NOT NULL UNIQUE,
    license_expiry_date DATE,
    years_of_experience INTEGER,
    
    -- Languages spoken
    languages_spoken VARCHAR(10)[] DEFAULT ARRAY['french'],
    
    -- Contact information
    phone VARCHAR(20),
    email VARCHAR(100),
    
    -- System metadata
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    is_active BOOLEAN DEFAULT TRUE
);

-- Clinic-provider relationships (many-to-many)
CREATE TABLE clinic_providers (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    clinic_id UUID REFERENCES clinics(id) ON DELETE CASCADE,
    provider_id UUID REFERENCES healthcare_providers(id) ON DELETE CASCADE,
    role VARCHAR(50), -- primary, secondary, consultant
    availability_schedule JSONB,
    consultation_fee_xof INTEGER, -- Amount in XOF (West African CFA franc)
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    
    UNIQUE(clinic_id, provider_id)
);

-- ========================================
-- APPOINTMENT MANAGEMENT
-- ========================================

-- Appointment status reference
CREATE TABLE appointment_statuses (
    code VARCHAR(20) PRIMARY KEY,
    name_french VARCHAR(50) NOT NULL,
    name_hausa VARCHAR(50) NOT NULL,
    description_french TEXT,
    description_hausa TEXT,
    is_final_status BOOLEAN DEFAULT FALSE,
    allows_rescheduling BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Core appointments table
CREATE TABLE appointments (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    appointment_number VARCHAR(30) NOT NULL UNIQUE, -- Format: APT-YYYY-MM-NNNNNN
    
    -- Relationships
    patient_id UUID REFERENCES patients(id) ON DELETE RESTRICT,
    clinic_id UUID REFERENCES clinics(id) ON DELETE RESTRICT,
    provider_id UUID REFERENCES healthcare_providers(id) ON DELETE RESTRICT,
    
    -- Appointment details
    scheduled_date DATE NOT NULL,
    scheduled_time TIME NOT NULL,
    estimated_duration_minutes INTEGER DEFAULT 30,
    appointment_type VARCHAR(50) DEFAULT 'consultation',
    
    -- Status tracking
    status VARCHAR(20) REFERENCES appointment_statuses(code) DEFAULT 'scheduled',
    previous_status VARCHAR(20),
    status_changed_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    status_changed_by VARCHAR(100),
    
    -- Multilingual description
    reason_french TEXT,
    reason_hausa TEXT,
    notes TEXT,
    
    -- Cultural considerations
    requires_interpreter BOOLEAN DEFAULT FALSE,
    special_accommodations TEXT,
    prayer_time_consideration BOOLEAN DEFAULT TRUE,
    
    -- Booking information
    booked_via VARCHAR(20) DEFAULT 'ussd', -- ussd, sms, phone, walk_in
    booking_reference VARCHAR(50),
    booking_language VARCHAR(10) DEFAULT 'hausa',
    
    -- Payment information
    consultation_fee_xof INTEGER NOT NULL,
    payment_status VARCHAR(20) DEFAULT 'pending',
    payment_method VARCHAR(20),
    payment_reference VARCHAR(100),
    payment_completed_at TIMESTAMP WITH TIME ZONE,
    
    -- Communication tracking
    confirmation_sent_at TIMESTAMP WITH TIME ZONE,
    reminder_sent_at TIMESTAMP WITH TIME ZONE,
    communication_language VARCHAR(10) DEFAULT 'hausa',
    
    -- Cancellation information
    cancelled_at TIMESTAMP WITH TIME ZONE,
    cancellation_reason TEXT,
    cancelled_by VARCHAR(100), -- patient, clinic, system
    
    -- System metadata
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    
    -- Constraints
    CONSTRAINT valid_appointment_number CHECK (
        appointment_number ~ '^APT-[0-9]{4}-[0-9]{2}-[0-9]{6}$'
    ),
    CONSTRAINT scheduled_time_not_past CHECK (
        scheduled_date >= CURRENT_DATE OR 
        (scheduled_date = CURRENT_DATE AND scheduled_time > CURRENT_TIME)
    ),
    CONSTRAINT valid_duration CHECK (
        estimated_duration_minutes BETWEEN 15 AND 240
    )
);

-- ========================================
-- PAYMENT PROCESSING
-- ========================================

-- Payment methods reference
CREATE TABLE payment_methods (
    code VARCHAR(20) PRIMARY KEY,
    name_french VARCHAR(50) NOT NULL,
    name_hausa VARCHAR(50) NOT NULL,
    provider VARCHAR(50), -- airtel, moov, orange, cash
    is_mobile_money BOOLEAN DEFAULT FALSE,
    is_active BOOLEAN DEFAULT TRUE,
    processing_fee_percentage DECIMAL(5,4) DEFAULT 0.0,
    minimum_amount_xof INTEGER DEFAULT 100,
    maximum_amount_xof INTEGER,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Payment transactions with mobile money integration
CREATE TABLE payment_transactions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    transaction_reference VARCHAR(100) NOT NULL UNIQUE,
    
    -- Relationships
    appointment_id UUID REFERENCES appointments(id),
    patient_id UUID REFERENCES patients(id) NOT NULL,
    clinic_id UUID REFERENCES clinics(id) NOT NULL,
    
    -- Payment details
    payment_method_code VARCHAR(20) REFERENCES payment_methods(code),
    amount_xof INTEGER NOT NULL,
    processing_fee_xof INTEGER DEFAULT 0,
    total_amount_xof INTEGER GENERATED ALWAYS AS (amount_xof + processing_fee_xof) STORED,
    
    -- Mobile money specific
    mobile_money_provider VARCHAR(20), -- airtel_money, moov_money
    mobile_money_number_encrypted BYTEA,
    provider_transaction_id VARCHAR(100),
    provider_reference VARCHAR(100),
    
    -- Transaction status
    status VARCHAR(20) DEFAULT 'pending', -- pending, processing, completed, failed, refunded
    initiated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    completed_at TIMESTAMP WITH TIME ZONE,
    failed_at TIMESTAMP WITH TIME ZONE,
    failure_reason TEXT,
    
    -- Communication
    confirmation_sent_at TIMESTAMP WITH TIME ZONE,
    receipt_language VARCHAR(10) DEFAULT 'french',
    
    -- Audit and compliance
    processed_by VARCHAR(100),
    compliance_verified BOOLEAN DEFAULT FALSE,
    audit_trail JSONB DEFAULT '{}'::jsonb,
    
    -- System metadata
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    
    -- Constraints
    CONSTRAINT positive_amount CHECK (amount_xof > 0),
    CONSTRAINT valid_mobile_money_provider CHECK (
        (mobile_money_provider IS NULL) OR
        (mobile_money_provider IN ('airtel_money', 'moov_money'))
    )
);

-- ========================================
-- COMMUNICATION & NOTIFICATIONS
-- ========================================

-- SMS communication log for audit and delivery tracking
CREATE TABLE sms_communications (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    
    -- Relationships
    patient_id UUID REFERENCES patients(id),
    appointment_id UUID REFERENCES appointments(id),
    
    -- Message details
    phone_number_encrypted BYTEA NOT NULL,
    message_text TEXT NOT NULL,
    message_language VARCHAR(10) DEFAULT 'hausa',
    message_type VARCHAR(50), -- appointment_confirmation, payment_confirmation, reminder, etc.
    
    -- Delivery tracking
    status VARCHAR(20) DEFAULT 'queued', -- queued, sent, delivered, failed
    sent_at TIMESTAMP WITH TIME ZONE,
    delivered_at TIMESTAMP WITH TIME ZONE,
    failed_at TIMESTAMP WITH TIME ZONE,
    failure_reason TEXT,
    
    -- Provider information
    sms_provider VARCHAR(50) DEFAULT 'orange_niger',
    provider_message_id VARCHAR(100),
    cost_xof INTEGER,
    
    -- Cultural optimization
    cultural_context JSONB,
    character_count INTEGER,
    optimized_for_2g BOOLEAN DEFAULT TRUE,
    
    -- System metadata
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    retry_count INTEGER DEFAULT 0,
    
    -- Constraints
    CONSTRAINT valid_message_language CHECK (
        message_language IN ('hausa', 'french')
    )
);

-- ========================================
-- INDEXES FOR PERFORMANCE
-- ========================================

-- Clinic indexes
CREATE INDEX idx_clinics_region ON clinics(niger_region_id);
CREATE INDEX idx_clinics_status ON clinics(operational_status) WHERE is_active = true;
CREATE INDEX idx_clinics_location ON clinics USING GIST(point(longitude, latitude));

-- Patient indexes
CREATE INDEX idx_patients_region ON patients(niger_region_id);
CREATE INDEX idx_patients_language ON patients(preferred_language);
CREATE INDEX idx_patients_active ON patients(is_active) WHERE is_active = true;
CREATE INDEX idx_patients_phone_hash ON patients USING hash(phone_encrypted); -- For quick lookups

-- Appointment indexes
CREATE INDEX idx_appointments_patient ON appointments(patient_id);
CREATE INDEX idx_appointments_clinic ON appointments(clinic_id);
CREATE INDEX idx_appointments_provider ON appointments(provider_id);
CREATE INDEX idx_appointments_date ON appointments(scheduled_date);
CREATE INDEX idx_appointments_status ON appointments(status);
CREATE INDEX idx_appointments_booking_ref ON appointments(booking_reference);

-- Payment transaction indexes
CREATE INDEX idx_payment_transactions_appointment ON payment_transactions(appointment_id);
CREATE INDEX idx_payment_transactions_patient ON payment_transactions(patient_id);
CREATE INDEX idx_payment_transactions_status ON payment_transactions(status);
CREATE INDEX idx_payment_transactions_provider_ref ON payment_transactions(provider_transaction_id);

-- SMS communication indexes
CREATE INDEX idx_sms_communications_patient ON sms_communications(patient_id);
CREATE INDEX idx_sms_communications_appointment ON sms_communications(appointment_id);
CREATE INDEX idx_sms_communications_status ON sms_communications(status);
CREATE INDEX idx_sms_communications_created ON sms_communications(created_at);

-- ========================================
-- TRIGGERS FOR AUTOMATIC UPDATES
-- ========================================

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Apply updated_at triggers to main tables
CREATE TRIGGER update_clinics_updated_at 
    BEFORE UPDATE ON clinics 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_patients_updated_at 
    BEFORE UPDATE ON patients 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_appointments_updated_at 
    BEFORE UPDATE ON appointments 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_payment_transactions_updated_at 
    BEFORE UPDATE ON payment_transactions 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Function to automatically update appointment status timestamp
CREATE OR REPLACE FUNCTION update_appointment_status_timestamp()
RETURNS TRIGGER AS $$
BEGIN
    IF NEW.status != OLD.status THEN
        NEW.previous_status = OLD.status;
        NEW.status_changed_at = NOW();
        NEW.status_changed_by = COALESCE(NEW.status_changed_by, 'system');
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_appointment_status_trigger
    BEFORE UPDATE ON appointments
    FOR EACH ROW EXECUTE FUNCTION update_appointment_status_timestamp();

-- DOWN
-- Rollback script for initial healthcare schema

-- Drop triggers first
DROP TRIGGER IF EXISTS update_appointment_status_trigger ON appointments;
DROP TRIGGER IF EXISTS update_payment_transactions_updated_at ON payment_transactions;
DROP TRIGGER IF EXISTS update_appointments_updated_at ON appointments;
DROP TRIGGER IF EXISTS update_patients_updated_at ON patients;
DROP TRIGGER IF EXISTS update_clinics_updated_at ON clinics;

-- Drop trigger functions
DROP FUNCTION IF EXISTS update_appointment_status_timestamp();
DROP FUNCTION IF EXISTS update_updated_at_column();

-- Drop tables in reverse dependency order
DROP TABLE IF EXISTS sms_communications;
DROP TABLE IF EXISTS payment_transactions;
DROP TABLE IF EXISTS payment_methods;
DROP TABLE IF EXISTS appointments;
DROP TABLE IF EXISTS appointment_statuses;
DROP TABLE IF EXISTS clinic_providers;
DROP TABLE IF EXISTS healthcare_providers;
DROP TABLE IF EXISTS patients;
DROP TABLE IF EXISTS clinics;
DROP TABLE IF EXISTS supported_languages;
DROP TABLE IF EXISTS niger_regions;

-- Note: Extensions are not dropped as they may be used by other schemas
-- DROP EXTENSION IF EXISTS "btree_gin";
-- DROP EXTENSION IF EXISTS "pgcrypto";
-- DROP EXTENSION IF EXISTS "uuid-ossp";