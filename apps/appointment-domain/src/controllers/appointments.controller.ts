/**
 * Appointments Controller for SahaCare Niger Healthcare Platform
 * 
 * REST API endpoints for appointment booking and management with SlotSnapshot
 * integration, conflict resolution, and Niger healthcare compliance.
 * 
 * @fileoverview Appointment REST API controller with SlotSnapshot integration
 * @version 1.0.0
 * @since 2025-08-31
 * @compliance Niger healthcare appointment tracking and performance requirements
 * @api REST API endpoints for appointment CRUD operations and availability
 * @performance Optimized for <2s USSD response times
 */

import { Request, Response, NextFunction } from 'express';
import { body, param, query, validationResult } from 'express-validator';
import { 
    Appointment, 
    CreateAppointmentRequest, 
    UpdateAppointmentRequest,
    AppointmentSearchCriteria,
    AppointmentStatus,
    BookingChannel,
    HealthcareServiceType,
    SlotSnapshot,
    AppointmentSlot
} from '@sahacare/shared-types';
import { IAppointmentRepository, BookingResult } from '../repositories/appointment.repository';
import { ISlotSnapshotService } from '../services/slot-snapshot.service';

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
        performance?: {
            responseTime: number;
            cacheHit: boolean;
        };
    };
}

/**
 * Appointments controller class handling appointment-related API endpoints.
 */
export class AppointmentsController {
    constructor(
        private readonly appointmentRepository: IAppointmentRepository,
        private readonly slotSnapshotService: ISlotSnapshotService
    ) {}

    /**
     * POST /appointments - Create new appointment with SlotSnapshot version checking.
     */
    async createAppointment(req: Request, res: Response, next: NextFunction): Promise<void> {
        const startTime = Date.now();
        
        try {
            const errors = validationResult(req);
            if (!errors.isEmpty()) {
                res.status(400).json({
                    success: false,
                    error: {
                        code: 'VALIDATION_ERROR',
                        message: 'Invalid appointment data',
                        details: errors.array()
                    }
                } as ApiResponse);
                return;
            }

            const createRequest: CreateAppointmentRequest = req.body;

            // Validate SlotSnapshot version if provided
            if (createRequest.slotVersion > 1) {
                const versionValid = await this.slotSnapshotService.checkVersion(
                    createRequest.clinicId,
                    createRequest.appointmentDate,
                    createRequest.slotVersion
                );

                if (!versionValid) {
                    // Get updated snapshot and suggest alternatives
                    const updatedSnapshot = await this.slotSnapshotService.getSnapshot(
                        createRequest.clinicId,
                        createRequest.appointmentDate
                    );

                    res.status(409).json({
                        success: false,
                        error: {
                            code: 'SLOT_VERSION_CONFLICT',
                            message: 'Appointment slot version has changed. Please refresh availability.',
                            details: {
                                currentVersion: updatedSnapshot?.version,
                                requestedVersion: createRequest.slotVersion,
                                availableSlots: updatedSnapshot?.availableSlots.slice(0, 5) // First 5 alternatives
                            }
                        },
                        meta: {
                            performance: {
                                responseTime: Date.now() - startTime,
                                cacheHit: updatedSnapshot !== null
                            }
                        }
                    } as ApiResponse);
                    return;
                }
            }

            // Create appointment with atomic booking
            const bookingResult: BookingResult = await this.appointmentRepository.create(createRequest);

            if (!bookingResult.success) {
                res.status(409).json({
                    success: false,
                    error: {
                        code: 'BOOKING_CONFLICT',
                        message: bookingResult.conflictReason || 'Unable to book appointment',
                        details: {
                            suggestedAlternatives: bookingResult.suggestedAlternatives
                        }
                    },
                    meta: {
                        performance: {
                            responseTime: Date.now() - startTime,
                            cacheHit: false
                        }
                    }
                } as ApiResponse);
                return;
            }

            // Invalidate cache after successful booking
            await this.slotSnapshotService.invalidateSnapshot(
                createRequest.clinicId,
                createRequest.appointmentDate
            );

            const response: ApiResponse<Appointment> = {
                success: true,
                data: bookingResult.appointment,
                meta: {
                    performance: {
                        responseTime: Date.now() - startTime,
                        cacheHit: false
                    }
                }
            };

            res.status(201).json(response);

        } catch (error: any) {
            next(this.handleControllerError(error, Date.now() - startTime));
        }
    }

    /**
     * GET /appointments/availability - Get real-time slot availability with Redis caching.
     */
    async getAvailability(req: Request, res: Response, next: NextFunction): Promise<void> {
        const startTime = Date.now();
        
        try {
            const errors = validationResult(req);
            if (!errors.isEmpty()) {
                res.status(400).json({
                    success: false,
                    error: {
                        code: 'VALIDATION_ERROR',
                        message: 'Invalid availability query parameters',
                        details: errors.array()
                    }
                } as ApiResponse);
                return;
            }

            const clinicId = req.query.clinicId as string;
            const date = new Date(req.query.date as string);
            const serviceType = req.query.serviceType as HealthcareServiceType;

            // Get availability from cache or generate new
            const snapshot = await this.slotSnapshotService.getSnapshot(clinicId, date);

            if (!snapshot) {
                res.status(404).json({
                    success: false,
                    error: {
                        code: 'AVAILABILITY_NOT_FOUND',
                        message: 'No availability data found for the specified clinic and date'
                    }
                } as ApiResponse);
                return;
            }

            // Filter slots by service type if specified
            let availableSlots = snapshot.availableSlots;
            if (serviceType) {
                availableSlots = availableSlots.filter(slot => 
                    slot.availableServices.includes(serviceType)
                );
            }

            const responseData = {
                clinicId: snapshot.clinicId,
                date: snapshot.snapshotDate,
                version: snapshot.version,
                totalCapacity: snapshot.totalCapacity,
                reservedSlots: snapshot.reservedSlots,
                availableSlots,
                culturalEvents: snapshot.culturalEvents,
                expiresAt: snapshot.expiresAt
            };

            const response: ApiResponse<typeof responseData> = {
                success: true,
                data: responseData,
                meta: {
                    performance: {
                        responseTime: Date.now() - startTime,
                        cacheHit: true // Assuming cache hit since we got snapshot
                    }
                }
            };

            res.json(response);

        } catch (error: any) {
            next(this.handleControllerError(error, Date.now() - startTime));
        }
    }

    /**
     * GET /appointments/:id - Get appointment by ID.
     */
    async getAppointmentById(req: Request, res: Response, next: NextFunction): Promise<void> {
        try {
            const errors = validationResult(req);
            if (!errors.isEmpty()) {
                res.status(400).json({
                    success: false,
                    error: {
                        code: 'VALIDATION_ERROR',
                        message: 'Invalid appointment ID',
                        details: errors.array()
                    }
                } as ApiResponse);
                return;
            }

            const appointmentId = req.params.id;

            const appointment = await this.appointmentRepository.findById(appointmentId);

            if (!appointment) {
                res.status(404).json({
                    success: false,
                    error: {
                        code: 'APPOINTMENT_NOT_FOUND',
                        message: 'Appointment not found'
                    }
                } as ApiResponse);
                return;
            }

            const response: ApiResponse<Appointment> = {
                success: true,
                data: appointment
            };

            res.json(response);

        } catch (error: any) {
            next(this.handleControllerError(error));
        }
    }

    /**
     * PATCH /appointments/:id/status - Update appointment status.
     */
    async updateAppointmentStatus(req: Request, res: Response, next: NextFunction): Promise<void> {
        try {
            const errors = validationResult(req);
            if (!errors.isEmpty()) {
                res.status(400).json({
                    success: false,
                    error: {
                        code: 'VALIDATION_ERROR',
                        message: 'Invalid status update data',
                        details: errors.array()
                    }
                } as ApiResponse);
                return;
            }

            const appointmentId = req.params.id;
            const { status, reason } = req.body;
            const updatedBy = 'api_user'; // TODO: Get from authenticated user

            let updatedAppointment: Appointment;

            if (status === 'cancelled') {
                // Handle cancellation
                const success = await this.appointmentRepository.cancel(appointmentId, reason);
                if (!success) {
                    res.status(404).json({
                        success: false,
                        error: {
                            code: 'APPOINTMENT_NOT_FOUND',
                            message: 'Appointment not found or could not be cancelled'
                        }
                    } as ApiResponse);
                    return;
                }
                
                // Get updated appointment
                updatedAppointment = await this.appointmentRepository.findById(appointmentId) as Appointment;
            } else {
                // Regular status update
                updatedAppointment = await this.appointmentRepository.updateStatus(
                    appointmentId, 
                    status, 
                    updatedBy
                );
            }

            // If appointment was cancelled or rescheduled, invalidate cache
            if (status === 'cancelled' || status === 'rescheduled') {
                await this.slotSnapshotService.invalidateSnapshot(
                    updatedAppointment.clinicId,
                    updatedAppointment.appointmentDate
                );
            }

            const response: ApiResponse<Appointment> = {
                success: true,
                data: updatedAppointment
            };

            res.json(response);

        } catch (error: any) {
            next(this.handleControllerError(error));
        }
    }

    /**
     * GET /appointments - Search appointments with filtering.
     */
    async searchAppointments(req: Request, res: Response, next: NextFunction): Promise<void> {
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

            const searchCriteria: AppointmentSearchCriteria = {
                patientId: req.query.patientId as string,
                clinicId: req.query.clinicId as string,
                serviceType: req.query.serviceType as HealthcareServiceType,
                status: req.query.status as AppointmentStatus,
                dateFrom: req.query.dateFrom ? new Date(req.query.dateFrom as string) : undefined,
                dateTo: req.query.dateTo ? new Date(req.query.dateTo as string) : undefined,
                offset: req.query.offset ? parseInt(req.query.offset as string) : 0,
                limit: req.query.limit ? parseInt(req.query.limit as string) : 50
            };

            const appointments = await this.appointmentRepository.search(searchCriteria);

            const response: ApiResponse<Appointment[]> = {
                success: true,
                data: appointments,
                meta: {
                    total: appointments.length,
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
     * PUT /appointments/:id - Update appointment details (rescheduling).
     */
    async updateAppointment(req: Request, res: Response, next: NextFunction): Promise<void> {
        const startTime = Date.now();
        
        try {
            const errors = validationResult(req);
            if (!errors.isEmpty()) {
                res.status(400).json({
                    success: false,
                    error: {
                        code: 'VALIDATION_ERROR',
                        message: 'Invalid appointment update data',
                        details: errors.array()
                    }
                } as ApiResponse);
                return;
            }

            const appointmentId = req.params.id;
            const updateRequest: UpdateAppointmentRequest = req.body;

            // If rescheduling, check for conflicts
            if (updateRequest.appointmentDate && updateRequest.startTime) {
                const existingAppointment = await this.appointmentRepository.findById(appointmentId);
                if (!existingAppointment) {
                    res.status(404).json({
                        success: false,
                        error: {
                            code: 'APPOINTMENT_NOT_FOUND',
                            message: 'Appointment not found'
                        }
                    } as ApiResponse);
                    return;
                }

                // Check for scheduling conflicts
                const endTime = this.calculateEndTime(updateRequest.startTime, 30); // Assuming 30 min slots
                const conflicts = await this.appointmentRepository.findConflictingAppointments(
                    existingAppointment.clinicId,
                    updateRequest.appointmentDate,
                    updateRequest.startTime,
                    endTime
                );

                // Filter out the current appointment from conflicts
                const otherConflicts = conflicts.filter(apt => apt.id !== appointmentId);
                
                if (otherConflicts.length > 0) {
                    const alternatives = await this.appointmentRepository.getSuggestedAlternatives(
                        existingAppointment.clinicId,
                        updateRequest.appointmentDate,
                        existingAppointment.serviceType
                    );

                    res.status(409).json({
                        success: false,
                        error: {
                            code: 'RESCHEDULING_CONFLICT',
                            message: 'The requested time slot is not available',
                            details: {
                                conflictingAppointments: otherConflicts.length,
                                suggestedAlternatives: alternatives.slice(0, 5)
                            }
                        }
                    } as ApiResponse);
                    return;
                }
            }

            // Update appointment
            const updatedAppointment = await this.appointmentRepository.update(appointmentId, updateRequest);

            // Invalidate cache if rescheduling
            if (updateRequest.appointmentDate && updateRequest.startTime) {
                await this.slotSnapshotService.invalidateSnapshot(
                    updatedAppointment.clinicId,
                    updatedAppointment.appointmentDate
                );
            }

            const response: ApiResponse<Appointment> = {
                success: true,
                data: updatedAppointment,
                meta: {
                    performance: {
                        responseTime: Date.now() - startTime,
                        cacheHit: false
                    }
                }
            };

            res.json(response);

        } catch (error: any) {
            next(this.handleControllerError(error, Date.now() - startTime));
        }
    }

    /**
     * GET /appointments/performance-metrics - Get cache performance metrics.
     */
    async getPerformanceMetrics(req: Request, res: Response, next: NextFunction): Promise<void> {
        try {
            const metrics = await this.slotSnapshotService.getPerformanceMetrics();

            const response: ApiResponse<typeof metrics> = {
                success: true,
                data: metrics
            };

            res.json(response);

        } catch (error: any) {
            next(this.handleControllerError(error));
        }
    }

    /**
     * POST /appointments/warm-cache - Warm cache for upcoming days.
     */
    async warmCache(req: Request, res: Response, next: NextFunction): Promise<void> {
        try {
            const errors = validationResult(req);
            if (!errors.isEmpty()) {
                res.status(400).json({
                    success: false,
                    error: {
                        code: 'VALIDATION_ERROR',
                        message: 'Invalid cache warming parameters',
                        details: errors.array()
                    }
                } as ApiResponse);
                return;
            }

            const { clinicId, days = 7 } = req.body;

            const warmedCount = await this.slotSnapshotService.warmCache(clinicId, days);

            const response: ApiResponse<{ warmedCount: number; clinicId: string; days: number }> = {
                success: true,
                data: {
                    warmedCount,
                    clinicId,
                    days
                }
            };

            res.json(response);

        } catch (error: any) {
            next(this.handleControllerError(error));
        }
    }

    /**
     * Calculates end time based on start time and duration.
     */
    private calculateEndTime(startTime: string, durationMinutes: number): string {
        const [hours, minutes] = startTime.split(':').map(Number);
        const totalMinutes = hours * 60 + minutes + durationMinutes;
        const endHours = Math.floor(totalMinutes / 60);
        const endMinutes = totalMinutes % 60;
        
        return `${endHours.toString().padStart(2, '0')}:${endMinutes.toString().padStart(2, '0')}`;
    }

    /**
     * Handles controller errors and converts them to appropriate HTTP responses.
     */
    private handleControllerError(error: any, responseTime?: number): Error {
        console.error('Appointments Controller Error:', error);

        // Log performance if response time is slow
        if (responseTime && responseTime > 2000) {
            console.warn(`Slow appointment API response: ${responseTime}ms`);
        }

        // Create sanitized error for client
        if (error.message?.includes('not found')) {
            const apiError = new Error('Appointment not found') as any;
            apiError.status = 404;
            apiError.code = 'APPOINTMENT_NOT_FOUND';
            return apiError;
        }

        if (error.message?.includes('conflict') || error.message?.includes('already booked')) {
            const apiError = new Error('Appointment time slot conflict') as any;
            apiError.status = 409;
            apiError.code = 'APPOINTMENT_CONFLICT';
            return apiError;
        }

        if (error.message?.includes('version')) {
            const apiError = new Error('Appointment slot version conflict') as any;
            apiError.status = 409;
            apiError.code = 'VERSION_CONFLICT';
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
 * Validation middleware for appointment creation.
 */
export const validateCreateAppointment = [
    body('patientId')
        .isUUID()
        .withMessage('Patient ID must be a valid UUID'),
    
    body('clinicId')
        .isUUID()
        .withMessage('Clinic ID must be a valid UUID'),
    
    body('serviceType')
        .isIn([
            'general_consultation', 'pediatrics', 'womens_health', 'vaccination',
            'dental', 'ophthalmology', 'emergency', 'laboratory', 'pharmacy'
        ])
        .withMessage('Service type must be valid'),
    
    body('appointmentDate')
        .isISO8601()
        .withMessage('Appointment date must be a valid date')
        .custom((value) => {
            const appointmentDate = new Date(value);
            const today = new Date();
            today.setHours(0, 0, 0, 0);
            
            if (appointmentDate < today) {
                throw new Error('Appointment date cannot be in the past');
            }
            
            // Don't allow appointments more than 90 days in advance
            const maxAdvanceDays = 90;
            const maxDate = new Date(today);
            maxDate.setDate(today.getDate() + maxAdvanceDays);
            
            if (appointmentDate > maxDate) {
                throw new Error(`Appointments cannot be scheduled more than ${maxAdvanceDays} days in advance`);
            }
            
            return true;
        }),
    
    body('startTime')
        .matches(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/)
        .withMessage('Start time must be in HH:mm format'),
    
    body('preferredLanguage')
        .isIn(['hausa', 'french'])
        .withMessage('Preferred language must be hausa or french'),
    
    body('slotVersion')
        .isInt({ min: 1 })
        .withMessage('Slot version must be a positive integer'),
    
    body('bookingChannel')
        .isIn(['ussd', 'web', 'staff', 'mobile', 'phone'])
        .withMessage('Booking channel must be valid'),
    
    body('ussdSessionId')
        .optional()
        .isLength({ min: 1, max: 100 })
        .withMessage('USSD session ID must be between 1 and 100 characters'),
    
    body('notes')
        .optional()
        .isLength({ max: 1000 })
        .withMessage('Notes must be less than 1000 characters')
];

/**
 * Validation middleware for availability queries.
 */
export const validateAvailabilityQuery = [
    query('clinicId')
        .isUUID()
        .withMessage('Clinic ID must be a valid UUID'),
    
    query('date')
        .isISO8601()
        .withMessage('Date must be a valid date'),
    
    query('serviceType')
        .optional()
        .isIn([
            'general_consultation', 'pediatrics', 'womens_health', 'vaccination',
            'dental', 'ophthalmology', 'emergency', 'laboratory', 'pharmacy'
        ])
        .withMessage('Service type must be valid')
];

/**
 * Validation middleware for appointment status updates.
 */
export const validateStatusUpdate = [
    param('id')
        .isUUID()
        .withMessage('Appointment ID must be a valid UUID'),
    
    body('status')
        .isIn(['pending', 'confirmed', 'arrived', 'in_progress', 'completed', 'cancelled', 'no_show', 'rescheduled'])
        .withMessage('Status must be valid'),
    
    body('reason')
        .optional()
        .isLength({ max: 500 })
        .withMessage('Reason must be less than 500 characters')
];

/**
 * Validation middleware for appointment search.
 */
export const validateAppointmentSearch = [
    query('patientId')
        .optional()
        .isUUID()
        .withMessage('Patient ID must be a valid UUID'),
    
    query('clinicId')
        .optional()
        .isUUID()
        .withMessage('Clinic ID must be a valid UUID'),
    
    query('status')
        .optional()
        .isIn(['pending', 'confirmed', 'arrived', 'in_progress', 'completed', 'cancelled', 'no_show', 'rescheduled'])
        .withMessage('Status must be valid'),
    
    query('dateFrom')
        .optional()
        .isISO8601()
        .withMessage('Date from must be a valid date'),
    
    query('dateTo')
        .optional()
        .isISO8601()
        .withMessage('Date to must be a valid date'),
    
    query('limit')
        .optional()
        .isInt({ min: 1, max: 100 })
        .withMessage('Limit must be between 1 and 100'),
    
    query('offset')
        .optional()
        .isInt({ min: 0 })
        .withMessage('Offset must be a non-negative integer')
];

/**
 * Validation middleware for cache warming.
 */
export const validateWarmCache = [
    body('clinicId')
        .isUUID()
        .withMessage('Clinic ID must be a valid UUID'),
    
    body('days')
        .optional()
        .isInt({ min: 1, max: 30 })
        .withMessage('Days must be between 1 and 30')
];