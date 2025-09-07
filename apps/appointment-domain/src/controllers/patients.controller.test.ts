/**
 * Unit tests for PatientsController
 * 
 * Tests REST API endpoints for patient management with validation,
 * healthcare compliance, and Niger-specific requirements.
 * 
 * @fileoverview Patient controller unit tests with API validation
 * @version 1.0.0
 * @since 2025-08-31
 */

import { Request, Response, NextFunction } from 'express';
import { validationResult } from 'express-validator';
import { PatientsController } from './patients.controller';
import { IPatientRepository } from '../repositories/patient.repository';
import { 
    CreatePatientRequest, 
    UpdatePatientRequest,
    PatientSearchCriteria,
    Patient,
    PatientMedicalProfile,
    CreateMedicalProfileRequest 
} from '@sahacare/shared-types';

// Mock express-validator
jest.mock('express-validator');
const mockValidationResult = validationResult as jest.MockedFunction<typeof validationResult>;

// Mock patient repository
const mockPatientRepository: jest.Mocked<IPatientRepository> = {
    create: jest.fn(),
    findById: jest.fn(),
    findByPhoneNumber: jest.fn(),
    update: jest.fn(),
    search: jest.fn(),
    findByFuzzySearch: jest.fn(),
    validatePhoneNumber: jest.fn(),
    createMedicalProfile: jest.fn(),
    findMedicalProfile: jest.fn()
};

describe('PatientsController', () => {
    let patientsController: PatientsController;
    let mockRequest: Partial<Request>;
    let mockResponse: Partial<Response>;
    let mockNext: NextFunction;

    beforeEach(() => {
        jest.clearAllMocks();
        patientsController = new PatientsController(mockPatientRepository);

        // Mock Express request/response
        mockRequest = {
            body: {},
            params: {},
            query: {},
            headers: {}
        };

        mockResponse = {
            status: jest.fn().mockReturnThis(),
            json: jest.fn().mockReturnThis()
        };

        mockNext = jest.fn();

        // Default: no validation errors
        mockValidationResult.mockReturnValue({
            isEmpty: () => true,
            array: () => []
        } as any);
    });

    describe('createPatient', () => {
        it('should create patient successfully', async () => {
            const createRequest: CreatePatientRequest = {
                phoneNumber: '+22790123456',
                firstName: 'Aisha',
                lastName: 'Ibrahim',
                dateOfBirth: '1990-01-15',
                preferredLanguage: 'hausa',
                dataRetentionConsent: true,
                emergencyContact: '+22790123457'
            };

            const createdPatient: Patient = {
                id: '550e8400-e29b-41d4-a716-446655440001',
                phoneNumber: '+22790123456',
                firstName: 'Aisha',
                lastName: 'Ibrahim',
                dateOfBirth: '1990-01-15',
                preferredLanguage: 'hausa',
                status: 'active',
                dataRetentionConsent: true,
                createdAt: new Date('2025-08-31T10:00:00Z'),
                updatedAt: new Date('2025-08-31T10:00:00Z')
            };

            mockRequest.body = createRequest;
            mockPatientRepository.create.mockResolvedValue(createdPatient);

            await patientsController.createPatient(
                mockRequest as Request, 
                mockResponse as Response, 
                mockNext
            );

            expect(mockPatientRepository.create).toHaveBeenCalledWith(createRequest);
            expect(mockResponse.status).toHaveBeenCalledWith(201);
            expect(mockResponse.json).toHaveBeenCalledWith({
                success: true,
                data: createdPatient
            });
            expect(mockNext).not.toHaveBeenCalled();
        });

        it('should return validation errors for invalid input', async () => {
            const validationErrors = [
                {
                    msg: 'Phone number is required',
                    param: 'phoneNumber',
                    location: 'body'
                },
                {
                    msg: 'Must be a valid Niger phone number',
                    param: 'phoneNumber',
                    location: 'body'
                }
            ];

            mockValidationResult.mockReturnValue({
                isEmpty: () => false,
                array: () => validationErrors
            } as any);

            await patientsController.createPatient(
                mockRequest as Request, 
                mockResponse as Response, 
                mockNext
            );

            expect(mockResponse.status).toHaveBeenCalledWith(400);
            expect(mockResponse.json).toHaveBeenCalledWith({
                success: false,
                error: {
                    code: 'VALIDATION_ERROR',
                    message: 'Invalid input data',
                    details: validationErrors
                }
            });
            expect(mockPatientRepository.create).not.toHaveBeenCalled();
        });

        it('should handle duplicate patient error', async () => {
            const createRequest: CreatePatientRequest = {
                phoneNumber: '+22790123456',
                firstName: 'Aisha',
                lastName: 'Ibrahim',
                dateOfBirth: '1990-01-15',
                preferredLanguage: 'hausa',
                dataRetentionConsent: true
            };

            const duplicateError = new Error('Patient with phone number +22790123456 already exists');
            mockRequest.body = createRequest;
            mockPatientRepository.create.mockRejectedValue(duplicateError);

            await patientsController.createPatient(
                mockRequest as Request, 
                mockResponse as Response, 
                mockNext
            );

            expect(mockNext).toHaveBeenCalledWith(expect.objectContaining({
                message: 'Patient with this phone number already exists',
                status: 409,
                code: 'PATIENT_EXISTS'
            }));
        });
    });

    describe('searchPatients', () => {
        it('should search patients with criteria', async () => {
            const searchCriteria = {
                phoneNumber: '+22790123456',
                preferredLanguage: 'hausa',
                limit: '20',
                offset: '0'
            };

            const mockPatients: Patient[] = [
                {
                    id: '550e8400-e29b-41d4-a716-446655440001',
                    phoneNumber: '+22790123456',
                    firstName: 'Aisha',
                    lastName: 'Ibrahim',
                    preferredLanguage: 'hausa',
                    status: 'active',
                    dataRetentionConsent: true,
                    createdAt: new Date(),
                    updatedAt: new Date()
                }
            ];

            mockRequest.query = searchCriteria;
            mockPatientRepository.search.mockResolvedValue(mockPatients);

            await patientsController.searchPatients(
                mockRequest as Request, 
                mockResponse as Response, 
                mockNext
            );

            expect(mockPatientRepository.search).toHaveBeenCalledWith({
                phoneNumber: '+22790123456',
                firstName: undefined,
                lastName: undefined,
                status: undefined,
                preferredClinicId: undefined,
                preferredLanguage: 'hausa',
                offset: 0,
                limit: 20
            });

            expect(mockResponse.json).toHaveBeenCalledWith({
                success: true,
                data: mockPatients,
                meta: {
                    total: 1,
                    page: 1,
                    limit: 20
                }
            });
        });

        it('should perform fuzzy search when requested', async () => {
            const searchCriteria = {
                fuzzySearch: 'aisha ibrahim',
                limit: '10'
            };

            const mockPatients: Patient[] = [
                {
                    id: '550e8400-e29b-41d4-a716-446655440001',
                    phoneNumber: '+22790123456',
                    firstName: 'Aisha',
                    lastName: 'Ibrahim',
                    preferredLanguage: 'hausa',
                    status: 'active',
                    dataRetentionConsent: true,
                    createdAt: new Date(),
                    updatedAt: new Date()
                }
            ];

            mockRequest.query = searchCriteria;
            mockPatientRepository.findByFuzzySearch.mockResolvedValue(mockPatients);

            await patientsController.searchPatients(
                mockRequest as Request, 
                mockResponse as Response, 
                mockNext
            );

            expect(mockPatientRepository.findByFuzzySearch).toHaveBeenCalledWith('aisha ibrahim', 10);
            expect(mockResponse.json).toHaveBeenCalledWith({
                success: true,
                data: mockPatients,
                meta: {
                    total: 1,
                    page: 1,
                    limit: 10
                }
            });
        });
    });

    describe('getPatientById', () => {
        it('should get patient by ID without medical profile', async () => {
            const patientId = '550e8400-e29b-41d4-a716-446655440001';
            const mockPatient: Patient = {
                id: patientId,
                phoneNumber: '+22790123456',
                firstName: 'Aisha',
                lastName: 'Ibrahim',
                preferredLanguage: 'hausa',
                status: 'active',
                dataRetentionConsent: true,
                createdAt: new Date(),
                updatedAt: new Date()
            };

            mockRequest.params = { id: patientId };
            mockRequest.query = { includeMedical: 'false' };
            mockPatientRepository.findById.mockResolvedValue(mockPatient);

            await patientsController.getPatientById(
                mockRequest as Request, 
                mockResponse as Response, 
                mockNext
            );

            expect(mockPatientRepository.findById).toHaveBeenCalledWith(patientId);
            expect(mockResponse.json).toHaveBeenCalledWith({
                success: true,
                data: {
                    ...mockPatient,
                    medicalProfile: undefined
                }
            });
        });

        it('should get patient with medical profile when authorized', async () => {
            const patientId = '550e8400-e29b-41d4-a716-446655440001';
            const mockPatient: Patient = {
                id: patientId,
                phoneNumber: '+22790123456',
                firstName: 'Aisha',
                lastName: 'Ibrahim',
                preferredLanguage: 'hausa',
                status: 'active',
                dataRetentionConsent: true,
                createdAt: new Date(),
                updatedAt: new Date()
            };

            const mockMedicalProfile: PatientMedicalProfile = {
                id: '550e8400-e29b-41d4-a716-446655440002',
                patientId,
                bloodType: 'A+',
                allergies: ['Penicillin'],
                medicalConsentGiven: true,
                familyContactConsent: true,
                dataRetentionConsent: true,
                createdBy: 'doctor',
                createdAt: new Date()
            };

            mockRequest.params = { id: patientId };
            mockRequest.query = { includeMedical: 'true' };
            mockPatientRepository.findById.mockResolvedValue(mockPatient);
            mockPatientRepository.findMedicalProfile.mockResolvedValue(mockMedicalProfile);

            await patientsController.getPatientById(
                mockRequest as Request, 
                mockResponse as Response, 
                mockNext
            );

            expect(mockPatientRepository.findMedicalProfile).toHaveBeenCalledWith(patientId);
            expect(mockResponse.json).toHaveBeenCalledWith({
                success: true,
                data: {
                    ...mockPatient,
                    medicalProfile: mockMedicalProfile
                }
            });
        });

        it('should return 404 for non-existent patient', async () => {
            const patientId = '550e8400-e29b-41d4-a716-446655440999';

            mockRequest.params = { id: patientId };
            mockPatientRepository.findById.mockResolvedValue(null);

            await patientsController.getPatientById(
                mockRequest as Request, 
                mockResponse as Response, 
                mockNext
            );

            expect(mockResponse.status).toHaveBeenCalledWith(404);
            expect(mockResponse.json).toHaveBeenCalledWith({
                success: false,
                error: {
                    code: 'PATIENT_NOT_FOUND',
                    message: 'Patient not found'
                }
            });
        });
    });

    describe('updatePatient', () => {
        it('should update patient successfully', async () => {
            const patientId = '550e8400-e29b-41d4-a716-446655440001';
            const updateRequest: UpdatePatientRequest = {
                preferredLanguage: 'french',
                emergencyContact: '+22790123458'
            };

            const updatedPatient: Patient = {
                id: patientId,
                phoneNumber: '+22790123456',
                firstName: 'Aisha',
                lastName: 'Ibrahim',
                preferredLanguage: 'french',
                status: 'active',
                dataRetentionConsent: true,
                createdAt: new Date('2025-08-31T10:00:00Z'),
                updatedAt: new Date('2025-08-31T11:00:00Z')
            };

            mockRequest.params = { id: patientId };
            mockRequest.body = updateRequest;
            mockPatientRepository.update.mockResolvedValue(updatedPatient);

            await patientsController.updatePatient(
                mockRequest as Request, 
                mockResponse as Response, 
                mockNext
            );

            expect(mockPatientRepository.update).toHaveBeenCalledWith(patientId, updateRequest);
            expect(mockResponse.json).toHaveBeenCalledWith({
                success: true,
                data: updatedPatient
            });
        });
    });

    describe('createMedicalProfile', () => {
        it('should create medical profile successfully', async () => {
            const patientId = '550e8400-e29b-41d4-a716-446655440001';
            const profileRequest = {
                bloodType: 'A+',
                medicalConsentGiven: true,
                familyContactConsent: true,
                dataRetentionConsent: true,
                allergies: ['Penicillin'],
                chronicConditions: ['Diabetes']
            };

            const createdProfile: PatientMedicalProfile = {
                id: '550e8400-e29b-41d4-a716-446655440002',
                patientId,
                bloodType: 'A+',
                allergies: ['Penicillin'],
                chronicConditions: ['Diabetes'],
                medicalConsentGiven: true,
                familyContactConsent: true,
                dataRetentionConsent: true,
                createdBy: 'api_user',
                createdAt: new Date()
            };

            mockRequest.params = { id: patientId };
            mockRequest.body = profileRequest;
            mockPatientRepository.createMedicalProfile.mockResolvedValue(createdProfile);

            await patientsController.createMedicalProfile(
                mockRequest as Request, 
                mockResponse as Response, 
                mockNext
            );

            expect(mockPatientRepository.createMedicalProfile).toHaveBeenCalledWith({
                ...profileRequest,
                patientId,
                createdBy: 'api_user'
            });

            expect(mockResponse.status).toHaveBeenCalledWith(201);
            expect(mockResponse.json).toHaveBeenCalledWith({
                success: true,
                data: createdProfile
            });
        });
    });

    describe('getMedicalProfile', () => {
        it('should get medical profile successfully', async () => {
            const patientId = '550e8400-e29b-41d4-a716-446655440001';
            const mockProfile: PatientMedicalProfile = {
                id: '550e8400-e29b-41d4-a716-446655440002',
                patientId,
                bloodType: 'A+',
                allergies: ['Penicillin'],
                medicalConsentGiven: true,
                familyContactConsent: true,
                dataRetentionConsent: true,
                createdBy: 'doctor',
                createdAt: new Date()
            };

            mockRequest.params = { id: patientId };
            mockPatientRepository.findMedicalProfile.mockResolvedValue(mockProfile);

            await patientsController.getMedicalProfile(
                mockRequest as Request, 
                mockResponse as Response, 
                mockNext
            );

            expect(mockPatientRepository.findMedicalProfile).toHaveBeenCalledWith(patientId);
            expect(mockResponse.json).toHaveBeenCalledWith({
                success: true,
                data: mockProfile
            });
        });

        it('should return 404 for missing medical profile', async () => {
            const patientId = '550e8400-e29b-41d4-a716-446655440001';

            mockRequest.params = { id: patientId };
            mockPatientRepository.findMedicalProfile.mockResolvedValue(null);

            await patientsController.getMedicalProfile(
                mockRequest as Request, 
                mockResponse as Response, 
                mockNext
            );

            expect(mockResponse.status).toHaveBeenCalledWith(404);
            expect(mockResponse.json).toHaveBeenCalledWith({
                success: false,
                error: {
                    code: 'MEDICAL_PROFILE_NOT_FOUND',
                    message: 'Medical profile not found for this patient'
                }
            });
        });
    });

    describe('validatePhoneNumber', () => {
        it('should validate Niger phone number successfully', async () => {
            const phoneNumber = '+22790123456';
            const validationResult = {
                isValid: true,
                normalized: '+22790123456',
                exists: false,
                countryCode: '+227',
                nationalNumber: '90123456',
                carrier: 'Airtel Niger'
            };

            mockRequest.body = { phoneNumber };
            mockPatientRepository.validatePhoneNumber.mockResolvedValue(validationResult);

            await patientsController.validatePhoneNumber(
                mockRequest as Request, 
                mockResponse as Response, 
                mockNext
            );

            expect(mockPatientRepository.validatePhoneNumber).toHaveBeenCalledWith(phoneNumber);
            expect(mockResponse.json).toHaveBeenCalledWith({
                success: true,
                data: validationResult
            });
        });

        it('should handle invalid phone number', async () => {
            const phoneNumber = '+1234567890';
            const validationResult = {
                isValid: false,
                error: 'Invalid Niger phone number format',
                normalized: null,
                exists: false
            };

            mockRequest.body = { phoneNumber };
            mockPatientRepository.validatePhoneNumber.mockResolvedValue(validationResult);

            await patientsController.validatePhoneNumber(
                mockRequest as Request, 
                mockResponse as Response, 
                mockNext
            );

            expect(mockResponse.json).toHaveBeenCalledWith({
                success: true,
                data: validationResult
            });
        });
    });

    describe('error handling', () => {
        it('should handle repository errors gracefully', async () => {
            const createRequest: CreatePatientRequest = {
                phoneNumber: '+22790123456',
                firstName: 'Aisha',
                lastName: 'Ibrahim',
                dateOfBirth: '1990-01-15',
                preferredLanguage: 'hausa',
                dataRetentionConsent: true
            };

            const repositoryError = new Error('Database connection failed');
            mockRequest.body = createRequest;
            mockPatientRepository.create.mockRejectedValue(repositoryError);

            await patientsController.createPatient(
                mockRequest as Request, 
                mockResponse as Response, 
                mockNext
            );

            expect(mockNext).toHaveBeenCalledWith(expect.objectContaining({
                message: 'Internal server error',
                status: 500,
                code: 'INTERNAL_ERROR'
            }));
        });

        it('should handle invalid Niger phone number error', async () => {
            const invalidPhoneError = new Error('Invalid Niger phone number format');
            mockPatientRepository.create.mockRejectedValue(invalidPhoneError);

            await patientsController.createPatient(
                mockRequest as Request, 
                mockResponse as Response, 
                mockNext
            );

            expect(mockNext).toHaveBeenCalledWith(expect.objectContaining({
                message: 'Invalid Niger phone number format',
                status: 400,
                code: 'INVALID_PHONE_NUMBER'
            }));
        });
    });
});