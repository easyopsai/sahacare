/**
 * Cache module for SahaCare Niger Healthcare Platform.
 * 
 * Provides Redis-based caching infrastructure with Niger-specific optimizations
 * for 2G networks, USSD session management, patient data caching, and
 * healthcare compliance features for the appointment booking system.
 * 
 * @fileoverview Main cache module with Niger healthcare optimization
 * @version 1.0.0
 * @since 2025-08-23
 * @compliance Niger healthcare data caching with 7-year audit retention
 * @performance 2G network optimized with compression and batching
 */

export * from './redis-manager';
export * from './session-manager';
export * from './patient-cache';
export * from './appointment-cache';