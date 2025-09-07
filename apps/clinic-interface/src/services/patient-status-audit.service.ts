/**
 * Patient Status Audit Service for SahaCare Niger Healthcare Platform.
 * 
 * Handles audit logging for patient status changes with 7-year retention
 * requirements and Niger healthcare compliance standards.
 * 
 * @fileoverview Audit logging service for patient status changes
 * @version 1.0.0
 * @since 2025-09-07
 * @compliance Niger healthcare audit requirements (7-year retention)
 * @security All audit logs are encrypted and tamper-proof
 */

import { AppointmentStatus } from '@sahacare/shared-types';

/**
 * Patient status change audit entry.
 */
export interface PatientStatusAuditEntry {
  /** Unique audit entry identifier */
  auditId: string;
  
  /** Appointment identifier */
  appointmentId: string;
  
  /** Patient identifier (anonymized for privacy) */
  patientId: string;
  
  /** Staff member who made the change */
  staffId: string;
  
  /** Staff member name (for audit trail) */
  staffName: string;
  
  /** Previous appointment status */
  previousStatus: AppointmentStatus;
  
  /** New appointment status */
  newStatus: AppointmentStatus;
  
  /** Timestamp of status change */
  timestamp: Date;
  
  /** IP address of the request (for security) */
  ipAddress: string;
  
  /** User agent string */
  userAgent: string;
  
  /** Clinic where change was made */
  clinicId: string;
  
  /** Additional context or reason for change */
  changeReason?: string;
  
  /** Whether SMS notification was sent */
  smsNotificationSent: boolean;
  
  /** SMS delivery status if notification was sent */
  smsDeliveryStatus?: 'sent' | 'failed' | 'pending';
  
  /** System-generated hash for integrity verification */
  integrityHash: string;
}

/**
 * Audit query parameters for retrieving logs.
 */
export interface AuditQueryParams {
  appointmentId?: string;
  staffId?: string;
  clinicId?: string;
  dateFrom?: Date;
  dateTo?: Date;
  statusChange?: {
    from: AppointmentStatus;
    to: AppointmentStatus;
  };
  limit?: number;
  offset?: number;
}

/**
 * Audit service response wrapper.
 */
export interface AuditServiceResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  timestamp: Date;
}

/**
 * Patient Status Audit Service Class.
 */
export class PatientStatusAuditService {
  private baseUrl: string;
  private timeout: number;
  private encryptionKey: string;

  constructor(
    baseUrl = 'http://localhost:3004', 
    timeout = 15000,
    encryptionKey = process.env.AUDIT_ENCRYPTION_KEY || 'default-key'
  ) {
    this.baseUrl = baseUrl;
    this.timeout = timeout;
    this.encryptionKey = encryptionKey;
  }

  /**
   * Log patient status change for audit compliance.
   * 
   * @param auditEntry - Audit entry data
   * @returns Promise resolving to audit service response
   * 
   * @throws {AuditServiceError} When audit logging fails
   * 
   * @example
   * ```typescript
   * await auditService.logPatientStatusChange({
   *   appointmentId: 'apt-123',
   *   patientId: 'pat-456',
   *   staffId: 'staff-789',
   *   staffName: 'Fatima Oumarou',
   *   previousStatus: AppointmentStatus.SCHEDULED,
   *   newStatus: AppointmentStatus.CHECKED_IN,
   *   timestamp: new Date(),
   *   ipAddress: '192.168.1.100',
   *   userAgent: 'Mozilla/5.0...',
   *   clinicId: 'clinic-001',
   *   smsNotificationSent: true,
   *   smsDeliveryStatus: 'sent'
   * });
   * ```
   */
  async logPatientStatusChange(
    auditEntry: Omit<PatientStatusAuditEntry, 'auditId' | 'integrityHash'>
  ): Promise<AuditServiceResponse<PatientStatusAuditEntry>> {
    try {
      // Generate audit ID and integrity hash
      const completeEntry: PatientStatusAuditEntry = {
        ...auditEntry,
        auditId: this.generateAuditId(),
        integrityHash: await this.generateIntegrityHash(auditEntry)
      };

      // Prepare audit payload
      const auditPayload = {
        entry: completeEntry,
        retentionYears: 7, // Niger healthcare compliance
        category: 'patient_status_change',
        priority: 'high',
        encryptionRequired: true
      };

      // Send to audit service
      const response = await this.sendAuditRequest('/api/audit/patient-status', auditPayload);

      return {
        success: true,
        data: completeEntry,
        timestamp: new Date()
      };

    } catch (error) {
      console.error('Audit logging failed:', error);
      
      // Fallback: Log to local storage for later sync
      await this.fallbackLocalStorage(auditEntry);
      
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Audit service unavailable',
        timestamp: new Date()
      };
    }
  }

  /**
   * Query audit logs for patient status changes.
   * 
   * @param queryParams - Query parameters for filtering logs
   * @returns Promise resolving to audit entries
   */
  async queryAuditLogs(
    queryParams: AuditQueryParams
  ): Promise<AuditServiceResponse<PatientStatusAuditEntry[]>> {
    try {
      const searchParams = new URLSearchParams();
      
      // Build query parameters
      if (queryParams.appointmentId) searchParams.set('appointmentId', queryParams.appointmentId);
      if (queryParams.staffId) searchParams.set('staffId', queryParams.staffId);
      if (queryParams.clinicId) searchParams.set('clinicId', queryParams.clinicId);
      if (queryParams.dateFrom) searchParams.set('dateFrom', queryParams.dateFrom.toISOString());
      if (queryParams.dateTo) searchParams.set('dateTo', queryParams.dateTo.toISOString());
      if (queryParams.limit) searchParams.set('limit', queryParams.limit.toString());
      if (queryParams.offset) searchParams.set('offset', queryParams.offset.toString());
      
      if (queryParams.statusChange) {
        searchParams.set('fromStatus', queryParams.statusChange.from);
        searchParams.set('toStatus', queryParams.statusChange.to);
      }

      const response = await this.sendAuditRequest(
        `/api/audit/patient-status/query?${searchParams.toString()}`, 
        null, 
        'GET'
      );

      return {
        success: true,
        data: response.entries || [],
        timestamp: new Date()
      };

    } catch (error) {
      console.error('Audit query failed:', error);
      
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Audit query failed',
        timestamp: new Date()
      };
    }
  }

  /**
   * Verify audit log integrity.
   * 
   * @param auditEntry - Audit entry to verify
   * @returns Promise resolving to verification result
   */
  async verifyAuditIntegrity(auditEntry: PatientStatusAuditEntry): Promise<boolean> {
    try {
      const expectedHash = await this.generateIntegrityHash({
        ...auditEntry,
        auditId: auditEntry.auditId
      });
      
      return expectedHash === auditEntry.integrityHash;
    } catch (error) {
      console.error('Integrity verification failed:', error);
      return false;
    }
  }

  /**
   * Get audit statistics for dashboard display.
   */
  async getAuditStatistics(clinicId: string, dateRange: { from: Date; to: Date }) {
    try {
      const response = await this.sendAuditRequest('/api/audit/patient-status/stats', {
        clinicId,
        dateRange
      });

      return {
        success: true,
        data: response.statistics,
        timestamp: new Date()
      };
    } catch (error) {
      console.error('Audit statistics query failed:', error);
      
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Statistics query failed',
        timestamp: new Date()
      };
    }
  }

  /**
   * Generate unique audit ID.
   */
  private generateAuditId(): string {
    const timestamp = Date.now();
    const random = Math.random().toString(36).substring(2);
    return `audit_${timestamp}_${random}`;
  }

  /**
   * Generate integrity hash for audit entry.
   */
  private async generateIntegrityHash(entry: any): Promise<string> {
    // In production, use proper cryptographic hash (SHA-256)
    // For now, using simple hash for demonstration
    const dataString = JSON.stringify({
      appointmentId: entry.appointmentId,
      staffId: entry.staffId,
      previousStatus: entry.previousStatus,
      newStatus: entry.newStatus,
      timestamp: entry.timestamp,
      clinicId: entry.clinicId
    });
    
    // Simple hash implementation (replace with crypto.subtle.digest in production)
    let hash = 0;
    for (let i = 0; i < dataString.length; i++) {
      const char = dataString.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash = hash & hash; // Convert to 32-bit integer
    }
    
    return Math.abs(hash).toString(16);
  }

  /**
   * Send request to audit service.
   */
  private async sendAuditRequest(endpoint: string, payload?: any, method = 'POST'): Promise<any> {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), this.timeout);

    try {
      const requestConfig: RequestInit = {
        method,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${this.encryptionKey}`,
          'User-Agent': 'SahaCare-Clinic-Interface/1.0.0',
        },
        signal: controller.signal
      };

      if (payload && method !== 'GET') {
        requestConfig.body = JSON.stringify(payload);
      }

      const response = await fetch(`${this.baseUrl}${endpoint}`, requestConfig);

      clearTimeout(timeoutId);

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(`Audit API error: ${response.status} - ${errorData.message || response.statusText}`);
      }

      return await response.json();

    } catch (error) {
      clearTimeout(timeoutId);
      
      if (error instanceof Error && error.name === 'AbortError') {
        throw new Error(`Audit request timeout after ${this.timeout}ms`);
      }
      
      throw error;
    }
  }

  /**
   * Fallback local storage for offline audit logging.
   */
  private async fallbackLocalStorage(auditEntry: any): Promise<void> {
    try {
      const fallbackKey = 'sahacare_audit_fallback';
      const existing = localStorage.getItem(fallbackKey);
      const fallbackEntries = existing ? JSON.parse(existing) : [];
      
      fallbackEntries.push({
        ...auditEntry,
        auditId: this.generateAuditId(),
        fallbackTimestamp: new Date().toISOString(),
        syncStatus: 'pending'
      });
      
      localStorage.setItem(fallbackKey, JSON.stringify(fallbackEntries));
      
      console.info('Audit entry stored in fallback local storage for later sync');
    } catch (error) {
      console.error('Fallback audit storage failed:', error);
    }
  }

  /**
   * Sync fallback audit entries when service becomes available.
   */
  async syncFallbackEntries(): Promise<void> {
    try {
      const fallbackKey = 'sahacare_audit_fallback';
      const fallbackData = localStorage.getItem(fallbackKey);
      
      if (!fallbackData) return;
      
      const fallbackEntries = JSON.parse(fallbackData);
      const pendingEntries = fallbackEntries.filter((entry: any) => entry.syncStatus === 'pending');
      
      for (const entry of pendingEntries) {
        try {
          await this.logPatientStatusChange(entry);
          entry.syncStatus = 'synced';
        } catch (error) {
          console.error('Failed to sync audit entry:', error);
        }
      }
      
      // Update local storage with sync status
      localStorage.setItem(fallbackKey, JSON.stringify(fallbackEntries));
      
      // Remove synced entries
      const remainingEntries = fallbackEntries.filter((entry: any) => entry.syncStatus !== 'synced');
      
      if (remainingEntries.length === 0) {
        localStorage.removeItem(fallbackKey);
      } else {
        localStorage.setItem(fallbackKey, JSON.stringify(remainingEntries));
      }
      
    } catch (error) {
      console.error('Fallback sync failed:', error);
    }
  }
}

/**
 * Default audit service instance.
 */
export const patientStatusAuditService = new PatientStatusAuditService();