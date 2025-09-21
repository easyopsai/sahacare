/**
 * Unit tests for PatientRepository
 * 
 * Tests healthcare-compliant patient data management with encryption,
 * Niger phone number validation, and fuzzy search capabilities.
 * 
 * @fileoverview Patient repository unit tests with healthcare compliance
 * @version 1.0.0
 * @since 2025-08-31
 */

import { Pool, PoolClient } from 'pg';
import { PatientRepository } from './patient.repository';
import { 
    CreatePatientRequest, 
    UpdatePatientRequest, 
    PatientSearchCriteria,
    PatientStatus,
    CreateMedicalProfileRequest 
} from '@sahacare/shared-types';

// Mock pg Pool
jest.mock('pg');
const MockedPool = Pool as jest.MockedClass<typeof Pool>;

describe('PatientRepository', () => {
    let mockPool: jest.Mocked<Pool>;
    let mockClient: jest.Mocked<PoolClient>;
    let patientRepository: PatientRepository;
    const mockEncryptionKey = 'test_32_character_encryption_key_';

    beforeEach(() => {
        // Reset mocks
        jest.clearAllMocks();

        // Create mock client
        mockClient = {
            query: jest.fn(),
            release: jest.fn(),
            on: jest.fn(),
            removeListener: jest.fn(),
            connect: jest.fn(),
            end: jest.fn()
        } as unknown as jest.Mocked<PoolClient>;

        // Create mock pool
        mockPool = {
            connect: jest.fn().mockResolvedValue(mockClient),
            query: jest.fn(),
            end: jest.fn(),
            on: jest.fn(),
            removeListener: jest.fn(),
            totalCount: 10,
            idleCount: 5,
            waitingCount: 0
        } as unknown as jest.Mocked<Pool>;

        MockedPool.mockImplementation(() => mockPool);

        patientRepository = new PatientRepository(mockPool, mockEncryptionKey);
    });

    describe('create', () => {
        it('should create a new patient with encrypted PII', async () => {
            const createRequest: CreatePatientRequest = {
                phoneNumber: '+22790123456',
                firstName: 'Aisha',
                lastName: 'Ibrahim',
                dateOfBirth: '1990-01-15',
                preferredLanguage: 'hausa',
                dataRetentionConsent: true,
                emergencyContact: '+22790123457',
                preferredClinicId: '550e8400-e29b-41d4-a716-446655440000'
            };

            const mockPatientResult = {
                rows: [{
                    id: '550e8400-e29b-41d4-a716-446655440001',
                    phone_number: '+22790123456',
                    encrypted_first_name: 'encrypted_aisha_data',
                    encrypted_last_name: 'encrypted_ibrahim_data',
                    date_of_birth: '1990-01-15',
                    preferred_language: 'hausa',
                    status: 'active',
                    preferred_clinic_id: '550e8400-e29b-41d4-a716-446655440000',
                    data_retention_consent: true,
                    created_at: new Date('2025-08-31T10:00:00Z'),
                    updated_at: new Date('2025-08-31T10:00:00Z')
                }]
            };

            mockClient.query.mockResolvedValue(mockPatientResult);

            const result = await patientRepository.create(createRequest);

            expect(mockClient.query).toHaveBeenCalledWith(
                expect.stringContaining('INSERT INTO patients'),
                expect.arrayContaining([
                    expect.stringMatching(/^\+227\d{8}$/), // Phone number
                    expect.any(String), // Encrypted first name
                    expect.any(String), // Encrypted last name
                    '1990-01-15',
                    'hausa',
                    'active',
                    true,
                    expect.any(String), // Encrypted emergency contact
                    '550e8400-e29b-41d4-a716-446655440000'
                ])
            );

            expect(result).toEqual({
                id: '550e8400-e29b-41d4-a716-446655440001',
                phoneNumber: '+22790123456',
                firstName: 'Aisha',
                lastName: 'Ibrahim',
                dateOfBirth: '1990-01-15',
                preferredLanguage: 'hausa',
                status: 'active',
                preferredClinicId: '550e8400-e29b-41d4-a716-446655440000',
                dataRetentionConsent: true,
                createdAt: new Date('2025-08-31T10:00:00Z'),
                updatedAt: new Date('2025-08-31T10:00:00Z')
            });

            expect(mockClient.release).toHaveBeenCalled();
        });

        it('should throw error for duplicate phone number', async () => {
            const createRequest: CreatePatientRequest = {
                phoneNumber: '+22790123456',
                firstName: 'Aisha',
                lastName: 'Ibrahim',
                dateOfBirth: '1990-01-15',
                preferredLanguage: 'hausa',
                dataRetentionConsent: true
            };

            const duplicateError = new Error('duplicate key value violates unique constraint');
            (duplicateError as any).code = '23505';

            mockClient.query.mockRejectedValue(duplicateError);

            await expect(patientRepository.create(createRequest))
                .rejects.toThrow('Patient with phone number +22790123456 already exists');

            expect(mockClient.release).toHaveBeenCalled();
        });

        it('should validate Niger phone number format', async () => {
            const createRequest: CreatePatientRequest = {
                phoneNumber: '+1234567890', // Invalid Niger format
                firstName: 'Aisha',
                lastName: 'Ibrahim',
                dateOfBirth: '1990-01-15',
                preferredLanguage: 'hausa',
                dataRetentionConsent: true
            };

            await expect(patientRepository.create(createRequest))
                .rejects.toThrow('Invalid Niger phone number format');

            expect(mockClient.query).not.toHaveBeenCalled();
        });
    });

    describe('findById', () => {
        it('should find patient by ID with decrypted PII', async () => {
            const patientId = '550e8400-e29b-41d4-a716-446655440001';

            const mockResult = {
                rows: [{
                    id: patientId,
                    phone_number: '+22790123456',
                    encrypted_first_name: 'encrypted_aisha_data',
                    encrypted_last_name: 'encrypted_ibrahim_data',
                    date_of_birth: '1990-01-15',
                    preferred_language: 'hausa',
                    status: 'active',
                    preferred_clinic_id: '550e8400-e29b-41d4-a716-446655440000',
                    data_retention_consent: true,
                    created_at: new Date('2025-08-31T10:00:00Z'),
                    updated_at: new Date('2025-08-31T10:00:00Z')
                }]
            };

            mockClient.query.mockResolvedValue(mockResult);

            const result = await patientRepository.findById(patientId);

            expect(mockClient.query).toHaveBeenCalledWith(
                expect.stringContaining('SELECT * FROM patients WHERE id = $1'),
                [patientId]
            );

            expect(result).toEqual({
                id: patientId,
                phoneNumber: '+22790123456',
                firstName: 'Aisha', // Decrypted
                lastName: 'Ibrahim', // Decrypted
                dateOfBirth: '1990-01-15',
                preferredLanguage: 'hausa',
                status: 'active',
                preferredClinicId: '550e8400-e29b-41d4-a716-446655440000',
                dataRetentionConsent: true,
                createdAt: new Date('2025-08-31T10:00:00Z'),
                updatedAt: new Date('2025-08-31T10:00:00Z')
            });

            expect(mockClient.release).toHaveBeenCalled();
        });

        it('should return null for non-existent patient', async () => {
            const patientId = '550e8400-e29b-41d4-a716-446655440999';

            mockClient.query.mockResolvedValue({ rows: [] });

            const result = await patientRepository.findById(patientId);

            expect(result).toBeNull();
            expect(mockClient.release).toHaveBeenCalled();
        });
    });

    describe('findByPhoneNumber', () => {
        it('should find patient by Niger phone number', async () => {
            const phoneNumber = '+22790123456';

            const mockResult = {
                rows: [{
                    id: '550e8400-e29b-41d4-a716-446655440001',
                    phone_number: phoneNumber,
                    encrypted_first_name: 'encrypted_aisha_data',
                    encrypted_last_name: 'encrypted_ibrahim_data',
                    date_of_birth: '1990-01-15',
                    preferred_language: 'hausa',
                    status: 'active',
                    data_retention_consent: true,
                    created_at: new Date('2025-08-31T10:00:00Z'),
                    updated_at: new Date('2025-08-31T10:00:00Z')
                }]
            };

            mockClient.query.mockResolvedValue(mockResult);

            const result = await patientRepository.findByPhoneNumber(phoneNumber);

            expect(mockClient.query).toHaveBeenCalledWith(
                expect.stringContaining('SELECT * FROM patients WHERE phone_number = $1'),
                [phoneNumber]
            );

            expect(result?.phoneNumber).toBe(phoneNumber);
            expect(mockClient.release).toHaveBeenCalled();
        });

        it('should normalize phone number format', async () => {
            const phoneNumber = '90123456'; // Missing country code

            mockClient.query.mockResolvedValue({ rows: [] });

            await patientRepository.findByPhoneNumber(phoneNumber);

            expect(mockClient.query).toHaveBeenCalledWith(
                expect.stringContaining('SELECT * FROM patients WHERE phone_number = $1'),
                ['+22790123456'] // Should be normalized
            );
        });
    });

    describe('search', () => {
        it('should search patients with criteria', async () => {
            const searchCriteria: PatientSearchCriteria = {
                preferredLanguage: 'hausa',
                status: 'active' as PatientStatus,
                limit: 10,
                offset: 0
            };

            const mockResult = {
                rows: [
                    {
                        id: '550e8400-e29b-41d4-a716-446655440001',
                        phone_number: '+22790123456',
                        encrypted_first_name: 'encrypted_aisha_data',
                        encrypted_last_name: 'encrypted_ibrahim_data',
                        preferred_language: 'hausa',
                        status: 'active',
                        created_at: new Date('2025-08-31T10:00:00Z')
                    }
                ]
            };

            mockClient.query.mockResolvedValue(mockResult);

            const results = await patientRepository.search(searchCriteria);

            expect(mockClient.query).toHaveBeenCalledWith(
                expect.stringContaining('FROM patients WHERE'),
                expect.arrayContaining(['hausa', 'active', 10, 0])
            );

            expect(results).toHaveLength(1);
            expect(results[0].preferredLanguage).toBe('hausa');
            expect(mockClient.release).toHaveBeenCalled();
        });
    });

    describe('findByFuzzySearch', () => {
        it('should perform fuzzy search using pg_trgm', async () => {
            const searchTerm = 'aisha';
            const limit = 10;

            const mockResult = {
                rows: [
                    {
                        id: '550e8400-e29b-41d4-a716-446655440001',
                        phone_number: '+22790123456',
                        encrypted_first_name: 'encrypted_aisha_data',
                        encrypted_last_name: 'encrypted_ibrahim_data',
                        similarity: 0.8
                    }
                ]
            };

            mockClient.query.mockResolvedValue(mockResult);

            const results = await patientRepository.findByFuzzySearch(searchTerm, limit);

            expect(mockClient.query).toHaveBeenCalledWith(
                expect.stringContaining('similarity('),
                expect.arrayContaining([searchTerm, limit])
            );

            expect(results).toHaveLength(1);
            expect(mockClient.release).toHaveBeenCalled();
        });
    });

    describe('validatePhoneNumber', () => {
        it('should validate Niger phone number format', async () => {
            const phoneNumber = '+22790123456';

            mockClient.query.mockResolvedValue({ rows: [] });

            const validation = await patientRepository.validatePhoneNumber(phoneNumber);

            expect(validation).toEqual({
                isValid: true,
                normalized: '+22790123456',
                exists: false,
                countryCode: '+227',
                nationalNumber: '90123456',
                carrier: expect.any(String)
            });
        });

        it('should detect existing phone number', async () => {
            const phoneNumber = '+22790123456';

            mockClient.query.mockResolvedValue({
                rows: [{ id: '550e8400-e29b-41d4-a716-446655440001' }]
            });

            const validation = await patientRepository.validatePhoneNumber(phoneNumber);

            expect(validation.exists).toBe(true);
        });

        it('should reject invalid Niger phone number', async () => {
            const phoneNumber = '+1234567890';

            const validation = await patientRepository.validatePhoneNumber(phoneNumber);

            expect(validation.isValid).toBe(false);
            expect(validation.error).toContain('Invalid Niger phone number');
        });
    });

    describe('createMedicalProfile', () => {
        it('should create medical profile with encrypted sensitive data', async () => {
            const createRequest: CreateMedicalProfileRequest = {
                patientId: '550e8400-e29b-41d4-a716-446655440001',
                bloodType: 'A+',
                medicalConsentGiven: true,
                familyContactConsent: true,
                dataRetentionConsent: true,
                allergies: ['Penicillin'],
                chronicConditions: ['Diabetes'],
                currentMedications: ['Metformin'],
                emergencyContacts: [
                    {
                        name: 'Fatima Ibrahim',
                        relationship: 'Sister',
                        phoneNumber: '+22790123457'
                    }
                ],
                createdBy: 'test_user'
            };

            const mockResult = {
                rows: [{
                    id: '550e8400-e29b-41d4-a716-446655440002',
                    patient_id: '550e8400-e29b-41d4-a716-446655440001',
                    blood_type: 'A+',
                    medical_consent_given: true,
                    family_contact_consent: true,
                    data_retention_consent: true,
                    encrypted_allergies: 'encrypted_allergies_data',
                    encrypted_chronic_conditions: 'encrypted_conditions_data',
                    encrypted_medications: 'encrypted_medications_data',
                    encrypted_emergency_contacts: 'encrypted_contacts_data',
                    created_by: 'test_user',
                    created_at: new Date('2025-08-31T10:00:00Z')
                }]
            };

            mockClient.query.mockResolvedValue(mockResult);

            const result = await patientRepository.createMedicalProfile(createRequest);

            expect(mockClient.query).toHaveBeenCalledWith(
                expect.stringContaining('INSERT INTO patient_medical_profiles'),
                expect.arrayContaining([
                    '550e8400-e29b-41d4-a716-446655440001',
                    'A+',
                    true,
                    true,
                    true,
                    expect.any(String), // Encrypted allergies
                    expect.any(String), // Encrypted conditions
                    expect.any(String), // Encrypted medications
                    expect.any(String), // Encrypted emergency contacts
                    'test_user'
                ])
            );

            expect(result.patientId).toBe('550e8400-e29b-41d4-a716-446655440001');
            expect(result.bloodType).toBe('A+');
            expect(result.allergies).toEqual(['Penicillin']);
            expect(mockClient.release).toHaveBeenCalled();
        });
    });

    describe('update', () => {
        it('should update patient with partial data', async () => {
            const patientId = '550e8400-e29b-41d4-a716-446655440001';
            const updateRequest: UpdatePatientRequest = {
                preferredLanguage: 'french',
                emergencyContact: '+22790123458'
            };

            const mockResult = {
                rows: [{
                    id: patientId,
                    phone_number: '+22790123456',
                    encrypted_first_name: 'encrypted_aisha_data',
                    encrypted_last_name: 'encrypted_ibrahim_data',
                    preferred_language: 'french',
                    status: 'active',
                    updated_at: new Date('2025-08-31T11:00:00Z')
                }]
            };

            mockClient.query.mockResolvedValue(mockResult);

            const result = await patientRepository.update(patientId, updateRequest);

            expect(mockClient.query).toHaveBeenCalledWith(
                expect.stringContaining('UPDATE patients SET'),
                expect.arrayContaining([
                    'french',
                    expect.any(String), // Encrypted emergency contact
                    expect.any(Date), // Updated timestamp
                    patientId
                ])
            );

            expect(result.preferredLanguage).toBe('french');
            expect(mockClient.release).toHaveBeenCalled();
        });
    });

    describe('error handling', () => {
        it('should handle database connection errors gracefully', async () => {
            const connectionError = new Error('Connection refused');
            mockPool.connect.mockRejectedValue(connectionError);

            await expect(patientRepository.findById('test-id'))
                .rejects.toThrow('Database connection error');
        });

        it('should handle encryption errors gracefully', async () => {
            const patientRepository = new PatientRepository(mockPool, 'invalid_key');

            const createRequest: CreatePatientRequest = {
                phoneNumber: '+22790123456',
                firstName: 'Aisha',
                lastName: 'Ibrahim',
                dateOfBirth: '1990-01-15',
                preferredLanguage: 'hausa',
                dataRetentionConsent: true
            };

            await expect(patientRepository.create(createRequest))
                .rejects.toThrow('Encryption error');
        });
    });
});