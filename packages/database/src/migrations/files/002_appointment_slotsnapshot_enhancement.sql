-- UP
-- COMPLIANCE: Niger healthcare data protection and 7-year audit retention
-- CRITICALITY: high
-- AFFECTS_PATIENT_DATA: true
-- AFFECTS_AUDIT_TABLES: true
-- REQUIRES_BACKUP: true
-- NIGER_CONTEXT: Enhances appointment booking with SlotSnapshot versioning and USSD channel tracking
-- AFFECTS_BILINGUAL_DATA: false
-- AFFECTS_CULTURAL_CALENDAR: false
-- AFFECTS_MOBILE_MONEY_TABLES: false

-- ========================================
-- APPOINTMENT SLOTSNAPSHOT ENHANCEMENT FOR STORY 1.2
-- ========================================
-- Adds SlotSnapshot versioning, USSD booking channel tracking, and enhanced
-- appointment status management for atomic booking operations and conflict resolution.
-- 
-- @version 1.0.0
-- @compliance Niger healthcare appointment tracking standards
-- @story Story 1.2: Core Data Models and Business Services
-- @migration_id 002

-- ========================================
-- APPOINTMENT BOOKING CHANNEL SUPPORT
-- ========================================

-- Create booking channel enum
CREATE TYPE booking_channel AS ENUM (
    'ussd',
    'web',
    'staff',
    'mobile',
    'phone'
);

-- Create updated appointment status enum
CREATE TYPE appointment_status_enhanced AS ENUM (
    'pending',
    'confirmed', 
    'arrived',
    'in_progress',
    'completed',
    'cancelled',
    'no_show',
    'rescheduled'
);

-- ========================================
-- SLOTSNAPSHOT CACHE TABLE
-- ========================================

-- SlotSnapshot table for Redis-backed appointment availability caching
CREATE TABLE slot_snapshots (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    clinic_id UUID REFERENCES clinics(id) ON DELETE CASCADE,
    
    -- Snapshot versioning for optimistic locking
    snapshot_date DATE NOT NULL,
    version INTEGER NOT NULL DEFAULT 1,
    
    -- Capacity management
    total_capacity INTEGER NOT NULL DEFAULT 0,
    reserved_slots INTEGER NOT NULL DEFAULT 0,
    
    -- Snapshot metadata
    expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
    generated_by VARCHAR(100) NOT NULL,
    
    -- Cultural calendar events affecting availability (JSONB)
    cultural_events JSONB DEFAULT '[]'::jsonb,
    
    -- Available slots data (JSONB for flexible slot structure)
    available_slots JSONB DEFAULT '[]'::jsonb,
    
    -- Audit fields
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    
    -- Constraints
    CONSTRAINT unique_snapshot_per_clinic_date UNIQUE (clinic_id, snapshot_date, version),
    CONSTRAINT valid_capacity CHECK (total_capacity >= reserved_slots AND reserved_slots >= 0)
);

-- ========================================
-- ENHANCE APPOINTMENTS TABLE
-- ========================================

-- Add SlotSnapshot versioning and booking channel fields to appointments table
ALTER TABLE appointments 
ADD COLUMN slot_version INTEGER DEFAULT 1 NOT NULL,
ADD COLUMN booking_channel booking_channel DEFAULT 'staff' NOT NULL,
ADD COLUMN ussd_session_id VARCHAR(100),
ADD COLUMN slot_snapshot_id UUID REFERENCES slot_snapshots(id) ON DELETE SET NULL;

-- Update appointment status to use new enhanced enum
-- First, create a temporary function to map old statuses to new ones
CREATE OR REPLACE FUNCTION migrate_appointment_status(old_status TEXT) RETURNS appointment_status_enhanced AS $$
BEGIN
    CASE old_status
        WHEN 'scheduled' THEN RETURN 'confirmed'::appointment_status_enhanced;
        WHEN 'checked_in' THEN RETURN 'arrived'::appointment_status_enhanced;
        WHEN 'in_progress' THEN RETURN 'in_progress'::appointment_status_enhanced;
        WHEN 'completed' THEN RETURN 'completed'::appointment_status_enhanced;
        WHEN 'cancelled' THEN RETURN 'cancelled'::appointment_status_enhanced;
        WHEN 'no_show' THEN RETURN 'no_show'::appointment_status_enhanced;
        WHEN 'rescheduled' THEN RETURN 'rescheduled'::appointment_status_enhanced;
        ELSE RETURN 'pending'::appointment_status_enhanced;
    END CASE;
END;
$$ LANGUAGE plpgsql;

-- Add new status column temporarily
ALTER TABLE appointments ADD COLUMN new_status appointment_status_enhanced;

-- Migrate existing data
UPDATE appointments SET new_status = migrate_appointment_status(status);

-- Drop old status column and rename new one
ALTER TABLE appointments DROP COLUMN status;
ALTER TABLE appointments RENAME COLUMN new_status TO status;

-- Set default for new status column
ALTER TABLE appointments ALTER COLUMN status SET DEFAULT 'pending';

-- Clean up migration function
DROP FUNCTION migrate_appointment_status(TEXT);

-- ========================================
-- PATIENT MEDICAL PROFILE ENHANCEMENT
-- ========================================

-- Create medical profile table for enhanced patient healthcare compliance
CREATE TABLE patient_medical_profiles (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    patient_id UUID REFERENCES patients(id) ON DELETE CASCADE UNIQUE,
    
    -- Basic medical information
    blood_type VARCHAR(10),
    
    -- Emergency medical info (encrypted)
    emergency_medical_info TEXT,
    
    -- Insurance information (encrypted fields)
    insurance_provider VARCHAR(200),
    insurance_policy_number TEXT, -- Will be encrypted at application level
    
    -- Healthcare compliance consents
    medical_consent_given BOOLEAN NOT NULL DEFAULT FALSE,
    family_contact_consent BOOLEAN NOT NULL DEFAULT FALSE,
    data_retention_consent BOOLEAN NOT NULL DEFAULT FALSE,
    
    -- Profile verification and completeness
    completeness_score INTEGER DEFAULT 0 CHECK (completeness_score >= 0 AND completeness_score <= 100),
    verification_status VARCHAR(20) DEFAULT 'pending' CHECK (verification_status IN ('verified', 'pending', 'needs_update', 'incomplete')),
    
    -- Cultural healthcare preferences (JSONB for flexibility)
    cultural_considerations JSONB DEFAULT '{}'::jsonb,
    
    -- Audit trail
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    last_updated_by VARCHAR(100)
);

-- ========================================
-- MEDICAL PROFILE RELATED TABLES
-- ========================================

-- Medical allergies table
CREATE TABLE medical_allergies (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    medical_profile_id UUID REFERENCES patient_medical_profiles(id) ON DELETE CASCADE,
    
    allergen VARCHAR(200) NOT NULL,
    allergy_type VARCHAR(50) NOT NULL CHECK (allergy_type IN ('food', 'medication', 'environmental', 'traditional_medicine', 'other')),
    severity VARCHAR(20) NOT NULL CHECK (severity IN ('mild', 'moderate', 'severe', 'anaphylactic')),
    
    symptoms TEXT[],
    identified_date DATE NOT NULL,
    identified_by VARCHAR(100) NOT NULL,
    management_notes TEXT,
    
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Chronic conditions table
CREATE TABLE chronic_conditions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    medical_profile_id UUID REFERENCES patient_medical_profiles(id) ON DELETE CASCADE,
    
    condition_name VARCHAR(200) NOT NULL,
    icd10_code VARCHAR(20),
    diagnosis_date DATE NOT NULL,
    status VARCHAR(20) NOT NULL CHECK (status IN ('active', 'stable', 'remission', 'resolved')),
    severity VARCHAR(20) NOT NULL CHECK (severity IN ('mild', 'moderate', 'severe', 'critical')),
    
    managing_provider VARCHAR(200),
    current_treatment TEXT,
    scheduling_considerations TEXT,
    
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Current medications table
CREATE TABLE current_medications (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    medical_profile_id UUID REFERENCES patient_medical_profiles(id) ON DELETE CASCADE,
    
    medication_name VARCHAR(200) NOT NULL,
    dosage VARCHAR(100) NOT NULL,
    frequency VARCHAR(50) NOT NULL CHECK (frequency IN ('once_daily', 'twice_daily', 'three_times_daily', 'four_times_daily', 'as_needed', 'weekly', 'monthly')),
    
    start_date DATE NOT NULL,
    prescribed_by VARCHAR(100) NOT NULL,
    indication TEXT NOT NULL,
    notes TEXT,
    
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Emergency contacts table (encrypted sensitive fields)
CREATE TABLE emergency_contacts (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    medical_profile_id UUID REFERENCES patient_medical_profiles(id) ON DELETE CASCADE,
    
    -- Encrypted contact information
    contact_name TEXT NOT NULL, -- Will be encrypted at application level
    phone_number TEXT NOT NULL, -- Will be encrypted at application level
    alternate_phone_number TEXT, -- Will be encrypted at application level
    
    relationship VARCHAR(50) NOT NULL CHECK (relationship IN ('spouse', 'parent', 'child', 'sibling', 'family_member', 'friend', 'community_leader', 'other')),
    priority INTEGER NOT NULL DEFAULT 1,
    preferred_language VARCHAR(10) DEFAULT 'french' CHECK (preferred_language IN ('hausa', 'french')),
    
    notes TEXT,
    verified BOOLEAN DEFAULT FALSE,
    last_verified DATE,
    
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ========================================
-- INDEXES FOR PERFORMANCE OPTIMIZATION
-- ========================================

-- SlotSnapshot indexes for fast Redis cache operations
CREATE INDEX idx_slot_snapshots_clinic_date ON slot_snapshots(clinic_id, snapshot_date);
CREATE INDEX idx_slot_snapshots_expires_at ON slot_snapshots(expires_at);
CREATE INDEX idx_slot_snapshots_version ON slot_snapshots(clinic_id, snapshot_date, version);

-- Appointment booking performance indexes
CREATE INDEX idx_appointments_slot_version ON appointments(slot_version);
CREATE INDEX idx_appointments_booking_channel ON appointments(booking_channel);
CREATE INDEX idx_appointments_ussd_session ON appointments(ussd_session_id) WHERE ussd_session_id IS NOT NULL;
CREATE INDEX idx_appointments_snapshot ON appointments(slot_snapshot_id) WHERE slot_snapshot_id IS NOT NULL;

-- Medical profile performance indexes
CREATE INDEX idx_medical_profiles_patient ON patient_medical_profiles(patient_id);
CREATE INDEX idx_medical_profiles_verification ON patient_medical_profiles(verification_status);
CREATE INDEX idx_medical_allergies_profile ON medical_allergies(medical_profile_id);
CREATE INDEX idx_chronic_conditions_profile ON chronic_conditions(medical_profile_id);
CREATE INDEX idx_current_medications_profile ON current_medications(medical_profile_id);
CREATE INDEX idx_emergency_contacts_profile ON emergency_contacts(medical_profile_id);

-- Multi-column indexes for common query patterns
CREATE INDEX idx_appointments_clinic_date_status ON appointments(clinic_id, scheduled_date, status);
CREATE INDEX idx_slot_snapshots_active ON slot_snapshots(clinic_id, expires_at) WHERE expires_at > NOW();

-- ========================================
-- AUDIT TRIGGERS FOR HEALTHCARE COMPLIANCE
-- ========================================

-- Create audit function for slot snapshots
CREATE OR REPLACE FUNCTION audit_slot_snapshot_changes()
RETURNS TRIGGER AS $$
BEGIN
    -- Update timestamp
    NEW.updated_at = NOW();
    
    -- Log to audit table (will be created if not exists)
    INSERT INTO audit_logs (
        table_name,
        record_id,
        operation,
        old_values,
        new_values,
        changed_by,
        created_at
    ) VALUES (
        'slot_snapshots',
        COALESCE(NEW.id, OLD.id),
        TG_OP,
        CASE WHEN TG_OP = 'DELETE' THEN to_jsonb(OLD) ELSE NULL END,
        CASE WHEN TG_OP != 'DELETE' THEN to_jsonb(NEW) ELSE NULL END,
        current_user,
        NOW()
    );
    
    RETURN COALESCE(NEW, OLD);
END;
$$ LANGUAGE plpgsql;

-- Apply audit trigger to slot snapshots
CREATE TRIGGER audit_slot_snapshots
    BEFORE INSERT OR UPDATE OR DELETE ON slot_snapshots
    FOR EACH ROW EXECUTE FUNCTION audit_slot_snapshot_changes();

-- Create audit function for medical profiles
CREATE OR REPLACE FUNCTION audit_medical_profile_changes()
RETURNS TRIGGER AS $$
BEGIN
    -- Update timestamp for updates
    IF TG_OP = 'UPDATE' THEN
        NEW.updated_at = NOW();
    END IF;
    
    -- Log to audit table for healthcare compliance
    INSERT INTO audit_logs (
        table_name,
        record_id,
        operation,
        old_values,
        new_values,
        changed_by,
        created_at
    ) VALUES (
        TG_TABLE_NAME::TEXT,
        COALESCE(NEW.id, OLD.id),
        TG_OP,
        CASE WHEN TG_OP = 'DELETE' THEN to_jsonb(OLD) ELSE NULL END,
        CASE WHEN TG_OP != 'DELETE' THEN to_jsonb(NEW) ELSE NULL END,
        current_user,
        NOW()
    );
    
    RETURN COALESCE(NEW, OLD);
END;
$$ LANGUAGE plpgsql;

-- Apply audit triggers to all medical profile related tables
CREATE TRIGGER audit_patient_medical_profiles
    BEFORE INSERT OR UPDATE OR DELETE ON patient_medical_profiles
    FOR EACH ROW EXECUTE FUNCTION audit_medical_profile_changes();

CREATE TRIGGER audit_medical_allergies
    BEFORE INSERT OR UPDATE OR DELETE ON medical_allergies
    FOR EACH ROW EXECUTE FUNCTION audit_medical_profile_changes();

CREATE TRIGGER audit_chronic_conditions
    BEFORE INSERT OR UPDATE OR DELETE ON chronic_conditions
    FOR EACH ROW EXECUTE FUNCTION audit_medical_profile_changes();

CREATE TRIGGER audit_current_medications
    BEFORE INSERT OR UPDATE OR DELETE ON current_medications
    FOR EACH ROW EXECUTE FUNCTION audit_medical_profile_changes();

CREATE TRIGGER audit_emergency_contacts
    BEFORE INSERT OR UPDATE OR DELETE ON emergency_contacts
    FOR EACH ROW EXECUTE FUNCTION audit_medical_profile_changes();

-- ========================================
-- SEED DATA FOR REFERENCE TABLES
-- ========================================

-- Insert booking channel reference data (if needed for reporting)
INSERT INTO audit_logs (table_name, record_id, operation, new_values, changed_by, created_at)
VALUES ('migration', '002', 'CREATE', '{"description": "SlotSnapshot enhancement migration", "story": "1.2"}', 'system', NOW());

-- DOWN
-- ========================================
-- ROLLBACK SCRIPT FOR MIGRATION 002
-- ========================================

-- Drop audit triggers first
DROP TRIGGER IF EXISTS audit_patient_medical_profiles ON patient_medical_profiles;
DROP TRIGGER IF EXISTS audit_medical_allergies ON medical_allergies;
DROP TRIGGER IF EXISTS audit_chronic_conditions ON chronic_conditions;
DROP TRIGGER IF EXISTS audit_current_medications ON current_medications;
DROP TRIGGER IF EXISTS audit_emergency_contacts ON emergency_contacts;
DROP TRIGGER IF EXISTS audit_slot_snapshots ON slot_snapshots;

-- Drop audit functions
DROP FUNCTION IF EXISTS audit_medical_profile_changes();
DROP FUNCTION IF EXISTS audit_slot_snapshot_changes();

-- Drop indexes
DROP INDEX IF EXISTS idx_slot_snapshots_clinic_date;
DROP INDEX IF EXISTS idx_slot_snapshots_expires_at;
DROP INDEX IF EXISTS idx_slot_snapshots_version;
DROP INDEX IF EXISTS idx_appointments_slot_version;
DROP INDEX IF EXISTS idx_appointments_booking_channel;
DROP INDEX IF EXISTS idx_appointments_ussd_session;
DROP INDEX IF EXISTS idx_appointments_snapshot;
DROP INDEX IF EXISTS idx_medical_profiles_patient;
DROP INDEX IF EXISTS idx_medical_profiles_verification;
DROP INDEX IF EXISTS idx_medical_allergies_profile;
DROP INDEX IF EXISTS idx_chronic_conditions_profile;
DROP INDEX IF EXISTS idx_current_medications_profile;
DROP INDEX IF EXISTS idx_emergency_contacts_profile;
DROP INDEX IF EXISTS idx_appointments_clinic_date_status;
DROP INDEX IF EXISTS idx_slot_snapshots_active;

-- Remove new columns from appointments table
ALTER TABLE appointments DROP COLUMN IF EXISTS slot_snapshot_id;
ALTER TABLE appointments DROP COLUMN IF EXISTS ussd_session_id;
ALTER TABLE appointments DROP COLUMN IF EXISTS booking_channel;
ALTER TABLE appointments DROP COLUMN IF EXISTS slot_version;

-- Restore original appointment status enum (would require data migration in production)
-- This is a simplified rollback - in production you'd need to preserve data
ALTER TABLE appointments DROP COLUMN IF EXISTS status;
ALTER TABLE appointments ADD COLUMN status VARCHAR(20) DEFAULT 'scheduled';

-- Drop medical profile tables (in reverse dependency order)
DROP TABLE IF EXISTS emergency_contacts;
DROP TABLE IF EXISTS current_medications;
DROP TABLE IF EXISTS chronic_conditions;
DROP TABLE IF EXISTS medical_allergies;
DROP TABLE IF EXISTS patient_medical_profiles;

-- Drop SlotSnapshot table
DROP TABLE IF EXISTS slot_snapshots;

-- Drop custom types
DROP TYPE IF EXISTS appointment_status_enhanced;
DROP TYPE IF EXISTS booking_channel;

-- Remove migration log
DELETE FROM audit_logs WHERE table_name = 'migration' AND record_id = '002';