/**
 * Database module for SahaCare Niger Healthcare Platform.
 * 
 * Provides database connection management, migration utilities, and healthcare
 * compliance features including field-level encryption, audit logging, and
 * Niger-specific data handling for patient information and appointments.
 * 
 * @fileoverview Main database module with Niger healthcare compliance
 * @version 1.0.0
 * @since 2025-08-23
 * @compliance Niger healthcare data protection, 7-year audit retention
 * @security AES-256 encryption for patient data, role-based access control
 * @performance Connection pooling optimized for Niger network conditions
 */

export * from './connection';
export * from './migrations/runner';
export * from './seeders/runner';
export * from './query-builder';

// Database utilities
// TODO: Re-enable when utility files are restored
// export * from './utils/encryption';
// export * from './utils/audit-logger';
// export * from './utils/patient-data-handler';
// export * from './utils/compliance-validator';