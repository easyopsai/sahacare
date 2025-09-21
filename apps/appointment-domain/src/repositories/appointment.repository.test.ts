/**
 * Unit tests for AppointmentRepository
 * 
 * Tests appointment booking operations with conflict resolution,
 * SlotSnapshot integration, and healthcare compliance.
 * 
 * @fileoverview Appointment repository unit tests with booking conflict resolution
 * @version 1.0.0
 * @since 2025-08-31
 */

import { Pool, PoolClient } from 'pg';
import { AppointmentRepository } from './appointment.repository';
import { 
    CreateAppointmentRequest, 
    UpdateAppointmentRequest, 
    AppointmentSearchCriteria,
    AppointmentStatus,
    AppointmentType 
} from '@sahacare/shared-types';

// Mock pg Pool
jest.mock('pg');
const MockedPool = Pool as jest.MockedClass<typeof Pool>;

describe('AppointmentRepository', () => {
    let mockPool: jest.Mocked<Pool>;
    let mockClient: jest.Mocked<PoolClient>;
    let appointmentRepository: AppointmentRepository;

    beforeEach(() => {
        jest.clearAllMocks();

        mockClient = {
            query: jest.fn(),
            release: jest.fn(),
            on: jest.fn(),
            removeListener: jest.fn(),
            connect: jest.fn(),
            end: jest.fn()
        } as unknown as jest.Mocked<PoolClient>;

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
        appointmentRepository = new AppointmentRepository(mockPool);
    });

    describe('create', () => {
        it('should create appointment with atomic booking', async () => {
            const createRequest: CreateAppointmentRequest = {
                patientId: '550e8400-e29b-41d4-a716-446655440001',
                clinicId: '550e8400-e29b-41d4-a716-446655440002',
                appointmentDate: '2025-09-15',
                timeSlot: '09:00',
                appointmentType: 'consultation' as AppointmentType,
                reasonForVisit: 'Routine checkup',
                preferredLanguage: 'hausa',
                slotVersion: 1
            };

            const mockResult = {
                rows: [{
                    id: '550e8400-e29b-41d4-a716-446655440003',
                    patient_id: '550e8400-e29b-41d4-a716-446655440001',
                    clinic_id: '550e8400-e29b-41d4-a716-446655440002',
                    appointment_date: '2025-09-15',
                    time_slot: '09:00',
                    appointment_type: 'consultation',
                    status: 'scheduled',
                    reason_for_visit: 'Routine checkup',
                    preferred_language: 'hausa',
                    booking_reference: 'SAH-20250915-001',
                    created_at: new Date('2025-08-31T10:00:00Z'),
                    updated_at: new Date('2025-08-31T10:00:00Z')
                }]
            };

            // Mock transaction
            mockClient.query
                .mockResolvedValueOnce({ rows: [] }) // BEGIN
                .mockResolvedValueOnce({ rows: [{ count: '0' }] }) // Conflict check
                .mockResolvedValueOnce(mockResult) // INSERT
                .mockResolvedValueOnce({ rows: [] }); // COMMIT

            const result = await appointmentRepository.create(createRequest);

            expect(mockClient.query).toHaveBeenCalledWith('BEGIN');
            expect(mockClient.query).toHaveBeenCalledWith(
                expect.stringContaining('SELECT COUNT(*)'),
                [
                    '550e8400-e29b-41d4-a716-446655440002',
                    '2025-09-15',
                    '09:00'
                ]
            );
            expect(mockClient.query).toHaveBeenCalledWith('COMMIT');

            expect(result).toEqual({
                id: '550e8400-e29b-41d4-a716-446655440003',
                patientId: '550e8400-e29b-41d4-a716-446655440001',
                clinicId: '550e8400-e29b-41d4-a716-446655440002',
                appointmentDate: '2025-09-15',
                timeSlot: '09:00',
                appointmentType: 'consultation',
                status: 'scheduled',
                reasonForVisit: 'Routine checkup',
                preferredLanguage: 'hausa',
                bookingReference: 'SAH-20250915-001',
                createdAt: new Date('2025-08-31T10:00:00Z'),
                updatedAt: new Date('2025-08-31T10:00:00Z')
            });

            expect(mockClient.release).toHaveBeenCalled();
        });

        it('should prevent double booking with conflict detection', async () => {
            const createRequest: CreateAppointmentRequest = {
                patientId: '550e8400-e29b-41d4-a716-446655440001',
                clinicId: '550e8400-e29b-41d4-a716-446655440002',
                appointmentDate: '2025-09-15',
                timeSlot: '09:00',
                appointmentType: 'consultation' as AppointmentType,
                reasonForVisit: 'Routine checkup',
                preferredLanguage: 'hausa',
                slotVersion: 1
            };

            // Mock existing appointment (conflict)
            mockClient.query
                .mockResolvedValueOnce({ rows: [] }) // BEGIN
                .mockResolvedValueOnce({ rows: [{ count: '1' }] }) // Conflict detected
                .mockResolvedValueOnce({ rows: [] }); // ROLLBACK

            await expect(appointmentRepository.create(createRequest))
                .rejects.toThrow('Time slot no longer available - appointment conflict detected');

            expect(mockClient.query).toHaveBeenCalledWith('ROLLBACK');
            expect(mockClient.release).toHaveBeenCalled();
        });

        it('should generate unique booking reference', async () => {
            const createRequest: CreateAppointmentRequest = {
                patientId: '550e8400-e29b-41d4-a716-446655440001',
                clinicId: '550e8400-e29b-41d4-a716-446655440002',
                appointmentDate: '2025-09-15',
                timeSlot: '09:00',
                appointmentType: 'consultation' as AppointmentType,
                reasonForVisit: 'Routine checkup',
                preferredLanguage: 'hausa',
                slotVersion: 1
            };

            const mockResult = {
                rows: [{
                    id: '550e8400-e29b-41d4-a716-446655440003',
                    booking_reference: 'SAH-20250915-001',
                    status: 'scheduled'
                }]
            };

            mockClient.query
                .mockResolvedValueOnce({ rows: [] }) // BEGIN
                .mockResolvedValueOnce({ rows: [{ count: '0' }] }) // No conflict
                .mockResolvedValueOnce(mockResult) // INSERT
                .mockResolvedValueOnce({ rows: [] }); // COMMIT

            const result = await appointmentRepository.create(createRequest);

            expect(result.bookingReference).toMatch(/^SAH-\d{8}-\d{3}$/);
        });
    });

    describe('findById', () => {
        it('should find appointment by ID with all details', async () => {
            const appointmentId = '550e8400-e29b-41d4-a716-446655440003';

            const mockResult = {
                rows: [{
                    id: appointmentId,
                    patient_id: '550e8400-e29b-41d4-a716-446655440001',
                    clinic_id: '550e8400-e29b-41d4-a716-446655440002',
                    appointment_date: '2025-09-15',
                    time_slot: '09:00',
                    appointment_type: 'consultation',
                    status: 'scheduled',
                    reason_for_visit: 'Routine checkup',
                    preferred_language: 'hausa',
                    booking_reference: 'SAH-20250915-001',
                    notes: 'Patient requested morning appointment',
                    created_at: new Date('2025-08-31T10:00:00Z'),
                    updated_at: new Date('2025-08-31T10:00:00Z')
                }]
            };

            mockClient.query.mockResolvedValue(mockResult);

            const result = await appointmentRepository.findById(appointmentId);

            expect(mockClient.query).toHaveBeenCalledWith(
                expect.stringContaining('SELECT * FROM appointments WHERE id = $1'),
                [appointmentId]
            );

            expect(result).toEqual({
                id: appointmentId,
                patientId: '550e8400-e29b-41d4-a716-446655440001',
                clinicId: '550e8400-e29b-41d4-a716-446655440002',
                appointmentDate: '2025-09-15',
                timeSlot: '09:00',
                appointmentType: 'consultation',
                status: 'scheduled',
                reasonForVisit: 'Routine checkup',
                preferredLanguage: 'hausa',
                bookingReference: 'SAH-20250915-001',
                notes: 'Patient requested morning appointment',
                createdAt: new Date('2025-08-31T10:00:00Z'),
                updatedAt: new Date('2025-08-31T10:00:00Z')
            });

            expect(mockClient.release).toHaveBeenCalled();
        });

        it('should return null for non-existent appointment', async () => {
            mockClient.query.mockResolvedValue({ rows: [] });

            const result = await appointmentRepository.findById('non-existent-id');

            expect(result).toBeNull();
        });
    });

    describe('findByBookingReference', () => {
        it('should find appointment by booking reference', async () => {
            const bookingReference = 'SAH-20250915-001';

            const mockResult = {
                rows: [{
                    id: '550e8400-e29b-41d4-a716-446655440003',
                    booking_reference: bookingReference,
                    status: 'scheduled'
                }]
            };

            mockClient.query.mockResolvedValue(mockResult);

            const result = await appointmentRepository.findByBookingReference(bookingReference);

            expect(mockClient.query).toHaveBeenCalledWith(
                expect.stringContaining('booking_reference = $1'),
                [bookingReference]
            );

            expect(result?.bookingReference).toBe(bookingReference);
        });
    });

    describe('search', () => {
        it('should search appointments with criteria', async () => {
            const searchCriteria: AppointmentSearchCriteria = {
                clinicId: '550e8400-e29b-41d4-a716-446655440002',
                dateRange: {
                    startDate: '2025-09-01',
                    endDate: '2025-09-30'
                },
                status: 'scheduled' as AppointmentStatus,
                limit: 20,
                offset: 0
            };

            const mockResult = {
                rows: [
                    {
                        id: '550e8400-e29b-41d4-a716-446655440003',
                        clinic_id: '550e8400-e29b-41d4-a716-446655440002',
                        appointment_date: '2025-09-15',
                        status: 'scheduled',
                        created_at: new Date('2025-08-31T10:00:00Z')
                    }
                ]
            };

            mockClient.query.mockResolvedValue(mockResult);

            const results = await appointmentRepository.search(searchCriteria);

            expect(mockClient.query).toHaveBeenCalledWith(
                expect.stringContaining('WHERE clinic_id = $1'),
                expect.arrayContaining([
                    '550e8400-e29b-41d4-a716-446655440002',
                    '2025-09-01',
                    '2025-09-30',
                    'scheduled',
                    20,
                    0
                ])
            );

            expect(results).toHaveLength(1);
            expect(results[0].status).toBe('scheduled');
        });

        it('should search by patient phone number', async () => {
            const searchCriteria: AppointmentSearchCriteria = {
                patientPhoneNumber: '+22790123456',
                limit: 10,
                offset: 0
            };

            const mockResult = {
                rows: [{
                    id: '550e8400-e29b-41d4-a716-446655440003',
                    patient_id: '550e8400-e29b-41d4-a716-446655440001'
                }]
            };

            mockClient.query.mockResolvedValue(mockResult);

            const results = await appointmentRepository.search(searchCriteria);

            expect(mockClient.query).toHaveBeenCalledWith(
                expect.stringContaining('JOIN patients p ON a.patient_id = p.id'),
                expect.arrayContaining(['+22790123456'])
            );
        });
    });

    describe('updateStatus', () => {
        it('should update appointment status with audit trail', async () => {
            const appointmentId = '550e8400-e29b-41d4-a716-446655440003';
            const newStatus = 'confirmed' as AppointmentStatus;
            const updatedBy = 'clinic_admin';
            const statusReason = 'Patient confirmed via USSD';

            const mockResult = {
                rows: [{
                    id: appointmentId,
                    status: 'confirmed',
                    status_updated_by: 'clinic_admin',
                    status_updated_at: new Date('2025-08-31T11:00:00Z'),
                    updated_at: new Date('2025-08-31T11:00:00Z')
                }]
            };

            mockClient.query.mockResolvedValue(mockResult);

            const result = await appointmentRepository.updateStatus(
                appointmentId, 
                newStatus, 
                updatedBy, 
                statusReason
            );

            expect(mockClient.query).toHaveBeenCalledWith(
                expect.stringContaining('UPDATE appointments SET status = $1'),
                expect.arrayContaining([
                    'confirmed',
                    'clinic_admin',
                    'Patient confirmed via USSD',
                    expect.any(Date),
                    appointmentId
                ])
            );

            expect(result.status).toBe('confirmed');
            expect(result.statusUpdatedBy).toBe('clinic_admin');
        });
    });

    describe('update', () => {
        it('should update appointment with partial data', async () => {
            const appointmentId = '550e8400-e29b-41d4-a716-446655440003';
            const updateRequest: UpdateAppointmentRequest = {
                timeSlot: '10:00',
                notes: 'Rescheduled per patient request',
                reasonForVisit: 'Follow-up consultation'
            };

            const mockResult = {
                rows: [{
                    id: appointmentId,
                    time_slot: '10:00',
                    notes: 'Rescheduled per patient request',
                    reason_for_visit: 'Follow-up consultation',
                    updated_at: new Date('2025-08-31T12:00:00Z')
                }]
            };

            mockClient.query.mockResolvedValue(mockResult);

            const result = await appointmentRepository.update(appointmentId, updateRequest);

            expect(mockClient.query).toHaveBeenCalledWith(
                expect.stringContaining('UPDATE appointments SET'),
                expect.arrayContaining([
                    '10:00',
                    'Rescheduled per patient request',
                    'Follow-up consultation',
                    expect.any(Date),
                    appointmentId
                ])
            );

            expect(result.timeSlot).toBe('10:00');
            expect(result.notes).toBe('Rescheduled per patient request');
        });
    });

    describe('getAvailability', () => {
        it('should get available slots for clinic and date', async () => {
            const clinicId = '550e8400-e29b-41d4-a716-446655440002';
            const date = '2025-09-15';

            const mockResult = {
                rows: [
                    { time_slot: '09:00', is_available: true },
                    { time_slot: '10:00', is_available: false },
                    { time_slot: '11:00', is_available: true }
                ]
            };

            mockClient.query.mockResolvedValue(mockResult);

            const availability = await appointmentRepository.getAvailability(clinicId, date);

            expect(mockClient.query).toHaveBeenCalledWith(
                expect.stringContaining('CASE WHEN a.id IS NULL THEN true ELSE false END as is_available'),
                [clinicId, date]
            );

            expect(availability).toEqual({
                clinicId,
                date,
                availableSlots: ['09:00', '11:00'],
                bookedSlots: ['10:00'],
                totalSlots: 3
            });
        });
    });

    describe('getPatientAppointments', () => {
        it('should get appointments for patient', async () => {
            const patientId = '550e8400-e29b-41d4-a716-446655440001';
            const options = {
                includeUpcoming: true,
                includePast: false,
                limit: 10
            };

            const mockResult = {
                rows: [
                    {
                        id: '550e8400-e29b-41d4-a716-446655440003',
                        patient_id: patientId,
                        appointment_date: '2025-09-20',
                        status: 'scheduled'
                    }
                ]
            };

            mockClient.query.mockResolvedValue(mockResult);

            const appointments = await appointmentRepository.getPatientAppointments(patientId, options);

            expect(mockClient.query).toHaveBeenCalledWith(
                expect.stringContaining('patient_id = $1'),
                expect.arrayContaining([patientId])
            );

            expect(appointments).toHaveLength(1);
            expect(appointments[0].patientId).toBe(patientId);
        });
    });

    describe('error handling', () => {
        it('should handle transaction rollback on conflict', async () => {
            const createRequest: CreateAppointmentRequest = {
                patientId: '550e8400-e29b-41d4-a716-446655440001',
                clinicId: '550e8400-e29b-41d4-a716-446655440002',
                appointmentDate: '2025-09-15',
                timeSlot: '09:00',
                appointmentType: 'consultation' as AppointmentType,
                reasonForVisit: 'Routine checkup',
                preferredLanguage: 'hausa',
                slotVersion: 1
            };

            const dbError = new Error('Connection lost');
            mockClient.query
                .mockResolvedValueOnce({ rows: [] }) // BEGIN
                .mockRejectedValue(dbError); // Error during operation

            await expect(appointmentRepository.create(createRequest))
                .rejects.toThrow('Connection lost');

            expect(mockClient.query).toHaveBeenCalledWith('ROLLBACK');
            expect(mockClient.release).toHaveBeenCalled();
        });

        it('should handle invalid date formats', async () => {
            const createRequest: CreateAppointmentRequest = {
                patientId: '550e8400-e29b-41d4-a716-446655440001',
                clinicId: '550e8400-e29b-41d4-a716-446655440002',
                appointmentDate: 'invalid-date',
                timeSlot: '09:00',
                appointmentType: 'consultation' as AppointmentType,
                reasonForVisit: 'Routine checkup',
                preferredLanguage: 'hausa',
                slotVersion: 1
            };

            await expect(appointmentRepository.create(createRequest))
                .rejects.toThrow('Invalid appointment date format');
        });

        it('should handle database constraint violations', async () => {
            const createRequest: CreateAppointmentRequest = {
                patientId: 'invalid-uuid',
                clinicId: '550e8400-e29b-41d4-a716-446655440002',
                appointmentDate: '2025-09-15',
                timeSlot: '09:00',
                appointmentType: 'consultation' as AppointmentType,
                reasonForVisit: 'Routine checkup',
                preferredLanguage: 'hausa',
                slotVersion: 1
            };

            const constraintError = new Error('Foreign key constraint violation');
            (constraintError as any).code = '23503';

            mockClient.query
                .mockResolvedValueOnce({ rows: [] }) // BEGIN
                .mockResolvedValueOnce({ rows: [{ count: '0' }] }) // No conflict
                .mockRejectedValue(constraintError); // Constraint violation

            await expect(appointmentRepository.create(createRequest))
                .rejects.toThrow('Invalid patient or clinic ID');

            expect(mockClient.query).toHaveBeenCalledWith('ROLLBACK');
        });
    });
});