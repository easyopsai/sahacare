/**
 * Patients Controller for SahaCare Niger Healthcare Platform
 * 
 * REST API endpoints for patient management with validation, error handling,
 * and healthcare compliance for the appointment booking system.
 * 
 * @fileoverview Patient REST API controller with Niger healthcare compliance
 * @version 1.0.0
 * @since 2025-08-31
 * @compliance Niger healthcare data protection and API security standards
 * @api REST API endpoints for patient CRUD operations
 * @security Input validation and healthcare compliance middleware
 */

import { Request, Response, NextFunction } from 'express';
import { body, param, query, validationResult } from 'express-validator';
import { 
    Patient, 
    CreatePatientRequest, 
    UpdatePatientRequest,
    PatientSearchCriteria,
    PatientStatus,
    PatientMedicalProfile,
    CreateMedicalProfileRequest
} from '@sahacare/shared-types';
import { IPatientRepository } from '../repositories/patient.repository';

/**
 * API response wrapper for consistent response format.
 */
interface ApiResponse<T = any> {
    success: boolean;
    data?: T;
    error?: {
        code: string;
        message: string;
        details?: any;
    };
    meta?: {
        total?: number;
        page?: number;
        limit?: number;
    };
}

/**
 * Patients controller class handling patient-related API endpoints.
 */
export class PatientsController {
    constructor(private readonly patientRepository: IPatientRepository) {}

    /**
     * POST /patients - Create new patient with validation.
     */
    async createPatient(req: Request, res: Response, next: NextFunction): Promise<void> {
        try {
            // Validate request body
            const errors = validationResult(req);
            if (!errors.isEmpty()) {
                res.status(400).json({
                    success: false,
                    error: {
                        code: 'VALIDATION_ERROR',
                        message: 'Invalid input data',
                        details: errors.array()
                    }
                } as ApiResponse);
                return;
            }

            const createRequest: CreatePatientRequest = req.body;

            // Create patient
            const patient = await this.patientRepository.create(createRequest);

            const response: ApiResponse<Patient> = {
                success: true,
                data: patient
            };

            res.status(201).json(response);

        } catch (error: any) {
            next(this.handleControllerError(error));
        }
    }

    /**
     * GET /patients/search - Search patients with fuzzy matching.
     */
    async searchPatients(req: Request, res: Response, next: NextFunction): Promise<void> {
        try {
            const errors = validationResult(req);
            if (!errors.isEmpty()) {
                res.status(400).json({
                    success: false,
                    error: {
                        code: 'VALIDATION_ERROR',
                        message: 'Invalid search parameters',
                        details: errors.array()
                    }
                } as ApiResponse);
                return;
            }

            const searchCriteria: PatientSearchCriteria = {
                phoneNumber: req.query.phoneNumber as string,
                firstName: req.query.firstName as string,
                lastName: req.query.lastName as string,
                status: req.query.status as PatientStatus,
                preferredClinicId: req.query.preferredClinicId as string,
                preferredLanguage: req.query.preferredLanguage as 'hausa' | 'french',
                offset: req.query.offset ? parseInt(req.query.offset as string) : 0,
                limit: req.query.limit ? parseInt(req.query.limit as string) : 50
            };

            // Perform search based on criteria
            let patients: Patient[];
            
            if (req.query.fuzzySearch) {
                // Use fuzzy search for general text queries
                patients = await this.patientRepository.findByFuzzySearch(
                    req.query.fuzzySearch as string,
                    searchCriteria.limit
                );
            } else {
                // Use structured search
                patients = await this.patientRepository.search(searchCriteria);
            }

            const response: ApiResponse<Patient[]> = {
                success: true,
                data: patients,
                meta: {
                    total: patients.length,
                    page: Math.floor((searchCriteria.offset || 0) / (searchCriteria.limit || 50)) + 1,
                    limit: searchCriteria.limit
                }
            };

            res.json(response);

        } catch (error: any) {
            next(this.handleControllerError(error));
        }
    }

    /**
     * GET /patients/:id - Get patient by ID with medical context if authorized.
     */
    async getPatientById(req: Request, res: Response, next: NextFunction): Promise<void> {
        try {
            const errors = validationResult(req);
            if (!errors.isEmpty()) {
                res.status(400).json({
                    success: false,
                    error: {
                        code: 'VALIDATION_ERROR',
                        message: 'Invalid patient ID',
                        details: errors.array()
                    }
                } as ApiResponse);
                return;
            }

            const patientId = req.params.id;
            const includeMedical = req.query.includeMedical === 'true';

            // Get patient basic information
            const patient = await this.patientRepository.findById(patientId);

            if (!patient) {
                res.status(404).json({
                    success: false,
                    error: {
                        code: 'PATIENT_NOT_FOUND',
                        message: 'Patient not found'
                    }
                } as ApiResponse);
                return;
            }

            let medicalProfile: PatientMedicalProfile | null = null;

            // Include medical profile if requested and authorized
            if (includeMedical) {
                // TODO: Add authorization check here
                // if (!this.isAuthorizedForMedicalData(req.user)) {
                //     return unauthorized response
                // }
                
                medicalProfile = await this.patientRepository.findMedicalProfile(patientId);
            }

            const responseData = {
                ...patient,
                medicalProfile: medicalProfile || undefined
            };

            const response: ApiResponse<typeof responseData> = {
                success: true,
                data: responseData
            };

            res.json(response);

        } catch (error: any) {
            next(this.handleControllerError(error));
        }
    }

    /**
     * PUT /patients/:id - Update patient information.
     */
    async updatePatient(req: Request, res: Response, next: NextFunction): Promise<void> {
        try {
            const errors = validationResult(req);
            if (!errors.isEmpty()) {
                res.status(400).json({
                    success: false,
                    error: {
                        code: 'VALIDATION_ERROR',
                        message: 'Invalid input data',
                        details: errors.array()
                    }
                } as ApiResponse);
                return;
            }

            const patientId = req.params.id;
            const updateRequest: UpdatePatientRequest = req.body;

            // Update patient
            const updatedPatient = await this.patientRepository.update(patientId, updateRequest);

            const response: ApiResponse<Patient> = {
                success: true,
                data: updatedPatient
            };

            res.json(response);

        } catch (error: any) {
            next(this.handleControllerError(error));
        }
    }

    /**
     * POST /patients/:id/medical-profile - Create medical profile for patient.
     */
    async createMedicalProfile(req: Request, res: Response, next: NextFunction): Promise<void> {
        try {
            const errors = validationResult(req);
            if (!errors.isEmpty()) {
                res.status(400).json({
                    success: false,
                    error: {
                        code: 'VALIDATION_ERROR',
                        message: 'Invalid medical profile data',
                        details: errors.array()
                    }
                } as ApiResponse);
                return;
            }

            const patientId = req.params.id;
            const createRequest: CreateMedicalProfileRequest = {
                ...req.body,
                patientId,
                createdBy: 'api_user' // TODO: Get from authenticated user
            };

            // Create medical profile
            const medicalProfile = await this.patientRepository.createMedicalProfile(createRequest);

            const response: ApiResponse<PatientMedicalProfile> = {
                success: true,
                data: medicalProfile
            };

            res.status(201).json(response);

        } catch (error: any) {
            next(this.handleControllerError(error));
        }
    }

    /**
     * GET /patients/:id/medical-profile - Get patient medical profile.
     */
    async getMedicalProfile(req: Request, res: Response, next: NextFunction): Promise<void> {
        try {
            const errors = validationResult(req);
            if (!errors.isEmpty()) {
                res.status(400).json({
                    success: false,
                    error: {
                        code: 'VALIDATION_ERROR',
                        message: 'Invalid patient ID',
                        details: errors.array()
                    }
                } as ApiResponse);
                return;
            }

            const patientId = req.params.id;

            // TODO: Add authorization check for medical data access
            // if (!this.isAuthorizedForMedicalData(req.user)) {
            //     return unauthorized response
            // }

            const medicalProfile = await this.patientRepository.findMedicalProfile(patientId);

            if (!medicalProfile) {
                res.status(404).json({
                    success: false,
                    error: {
                        code: 'MEDICAL_PROFILE_NOT_FOUND',
                        message: 'Medical profile not found for this patient'
                    }
                } as ApiResponse);
                return;
            }

            const response: ApiResponse<PatientMedicalProfile> = {
                success: true,
                data: medicalProfile
            };

            res.json(response);

        } catch (error: any) {
            next(this.handleControllerError(error));
        }
    }

    /**
     * POST /patients/validate-phone - Validate Niger phone number.
     */
    async validatePhoneNumber(req: Request, res: Response, next: NextFunction): Promise<void> {
        try {
            const errors = validationResult(req);
            if (!errors.isEmpty()) {
                res.status(400).json({
                    success: false,
                    error: {
                        code: 'VALIDATION_ERROR',
                        message: 'Phone number is required',
                        details: errors.array()
                    }
                } as ApiResponse);
                return;
            }

            const { phoneNumber } = req.body;

            const validation = await this.patientRepository.validatePhoneNumber(phoneNumber);

            const response: ApiResponse<typeof validation> = {
                success: true,
                data: validation
            };

            res.json(response);

        } catch (error: any) {
            next(this.handleControllerError(error));
        }
    }

    /**
     * Handles controller errors and converts them to appropriate HTTP responses.
     */
    private handleControllerError(error: any): Error {
        console.error('Patients Controller Error:', error);

        // Create sanitized error for client
        if (error.message?.includes('already exists')) {
            const apiError = new Error('Patient with this phone number already exists') as any;
            apiError.status = 409;
            apiError.code = 'PATIENT_EXISTS';
            return apiError;
        }

        if (error.message?.includes('not found')) {
            const apiError = new Error('Patient not found') as any;
            apiError.status = 404;
            apiError.code = 'PATIENT_NOT_FOUND';
            return apiError;
        }

        if (error.message?.includes('Invalid Niger phone number')) {
            const apiError = new Error('Invalid Niger phone number format') as any;
            apiError.status = 400;
            apiError.code = 'INVALID_PHONE_NUMBER';
            return apiError;
        }

        // Generic server error
        const apiError = new Error('Internal server error') as any;
        apiError.status = 500;
        apiError.code = 'INTERNAL_ERROR';
        return apiError;
    }
}

/**
 * Validation middleware for patient creation.
 */
export const validateCreatePatient = [
    body('phoneNumber')
        .notEmpty()
        .withMessage('Phone number is required')
        .matches(/^\+?227[0-9]{8}$/)
        .withMessage('Must be a valid Niger phone number (+227XXXXXXXX)'),
    
    body('preferredLanguage')
        .isIn(['hausa', 'french'])
        .withMessage('Preferred language must be hausa or french'),
    
    body('firstName')
        .notEmpty()
        .withMessage('First name is required')
        .isLength({ min: 2, max: 100 })
        .withMessage('First name must be between 2 and 100 characters'),
    
    body('lastName')
        .notEmpty()
        .withMessage('Last name is required')
        .isLength({ min: 2, max: 100 })
        .withMessage('Last name must be between 2 and 100 characters'),
    
    body('dateOfBirth')
        .isISO8601()
        .withMessage('Date of birth must be a valid date')
        .custom((value) => {
            const birthDate = new Date(value);
            const today = new Date();
            const age = today.getFullYear() - birthDate.getFullYear();
            if (age < 0 || age > 120) {
                throw new Error('Date of birth must represent a valid age (0-120 years)');
            }
            return true;
        }),
    
    body('dataRetentionConsent')
        .isBoolean()
        .withMessage('Data retention consent must be true or false'),
    
    body('emergencyContact')
        .optional()
        .matches(/^\+?227[0-9]{8}$/)
        .withMessage('Emergency contact must be a valid Niger phone number'),
    
    body('preferredClinicId')
        .optional()
        .isUUID()
        .withMessage('Preferred clinic ID must be a valid UUID')
];

/**
 * Validation middleware for patient updates.
 */
export const validateUpdatePatient = [
    param('id')
        .isUUID()
        .withMessage('Patient ID must be a valid UUID'),
    
    body('firstName')
        .optional()
        .isLength({ min: 2, max: 100 })
        .withMessage('First name must be between 2 and 100 characters'),
    
    body('lastName')
        .optional()
        .isLength({ min: 2, max: 100 })
        .withMessage('Last name must be between 2 and 100 characters'),
    
    body('preferredLanguage')
        .optional()
        .isIn(['hausa', 'french'])
        .withMessage('Preferred language must be hausa or french'),
    
    body('emergencyContact')
        .optional()
        .matches(/^\+?227[0-9]{8}$/)
        .withMessage('Emergency contact must be a valid Niger phone number'),
    
    body('preferredClinicId')
        .optional()
        .isUUID()
        .withMessage('Preferred clinic ID must be a valid UUID'),
    
    body('status')
        .optional()
        .isIn(['active', 'inactive', 'suspended', 'blocked'])
        .withMessage('Status must be active, inactive, suspended, or blocked')
];

/**
 * Validation middleware for patient search.
 */
export const validatePatientSearch = [
    query('phoneNumber')
        .optional()
        .matches(/^\+?227[0-9]{8}$/)
        .withMessage('Phone number must be a valid Niger phone number'),
    
    query('firstName')
        .optional()
        .isLength({ min: 2, max: 100 })
        .withMessage('First name must be between 2 and 100 characters'),
    
    query('lastName')
        .optional()
        .isLength({ min: 2, max: 100 })
        .withMessage('Last name must be between 2 and 100 characters'),
    
    query('status')
        .optional()
        .isIn(['active', 'inactive', 'suspended', 'blocked'])
        .withMessage('Status must be active, inactive, suspended, or blocked'),
    
    query('preferredLanguage')
        .optional()
        .isIn(['hausa', 'french'])
        .withMessage('Preferred language must be hausa or french'),
    
    query('limit')
        .optional()
        .isInt({ min: 1, max: 100 })
        .withMessage('Limit must be between 1 and 100'),
    
    query('offset')
        .optional()
        .isInt({ min: 0 })
        .withMessage('Offset must be a non-negative integer'),
    
    query('fuzzySearch')
        .optional()
        .isLength({ min: 2, max: 100 })
        .withMessage('Fuzzy search term must be between 2 and 100 characters')
];

/**
 * Validation middleware for getting patient by ID.
 */
export const validateGetPatient = [
    param('id')
        .isUUID()
        .withMessage('Patient ID must be a valid UUID')
];

/**
 * Validation middleware for phone number validation.
 */
export const validatePhoneNumber = [
    body('phoneNumber')
        .notEmpty()
        .withMessage('Phone number is required')
        .isLength({ min: 8, max: 15 })
        .withMessage('Phone number must be between 8 and 15 characters')
];

/**
 * Validation middleware for medical profile creation.
 */
export const validateCreateMedicalProfile = [
    param('id')
        .isUUID()
        .withMessage('Patient ID must be a valid UUID'),
    
    body('bloodType')
        .optional()
        .isIn(['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-', 'unknown'])
        .withMessage('Blood type must be a valid blood type'),
    
    body('medicalConsentGiven')
        .isBoolean()
        .withMessage('Medical consent must be true or false'),
    
    body('familyContactConsent')
        .isBoolean()
        .withMessage('Family contact consent must be true or false'),
    
    body('dataRetentionConsent')
        .isBoolean()
        .withMessage('Data retention consent must be true or false'),
    
    body('allergies')
        .optional()
        .isArray()
        .withMessage('Allergies must be an array'),
    
    body('chronicConditions')
        .optional()
        .isArray()
        .withMessage('Chronic conditions must be an array'),
    
    body('currentMedications')
        .optional()
        .isArray()
        .withMessage('Current medications must be an array'),
    
    body('emergencyContacts')
        .optional()
        .isArray()
        .withMessage('Emergency contacts must be an array')
];