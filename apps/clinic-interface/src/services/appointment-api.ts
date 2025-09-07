// Appointment API Service for Patient Arrival Status Management
// Integrates with Appointment Domain and Communication Domain

interface AppointmentStatusUpdateRequest {
  status: 'arrived' | 'no_show' | 'confirmed' | 'completed' | 'cancelled';
  staffId: string;
  timestamp: Date;
  notes?: string;
}

interface AppointmentStatusUpdateResponse {
  appointmentId: string;
  previousStatus: string;
  newStatus: string;
  smsId?: string;
  auditLogId: string;
  timestamp: Date;
  success: boolean;
}

interface SMSNotificationRequest {
  appointmentId: string;
  patientPhoneNumber: string;
  messageType: 'arrival_confirmation' | 'no_show_followup';
  language: 'hausa' | 'french';
  patientName: string;
  appointmentTime: string;
  clinicName: string;
}

interface AuditLogRequest {
  userId: string;
  action: 'mark_arrived' | 'mark_no_show' | 'undo_status';
  resourceId: string;
  patientId: string;
  metadata: {
    previousStatus: string;
    newStatus: string;
    timestamp: Date;
    appointmentTime?: string;
    clinicId?: string;
  };
}

class AppointmentAPIService {
  private baseUrl: string;
  private currentStaffId: string;

  constructor() {
    this.baseUrl = process.env.REACT_APP_API_BASE_URL || 'http://localhost:3003';
    this.currentStaffId = this.getCurrentStaffId();
  }

  private getCurrentStaffId(): string {
    // TODO: Get from authentication context/store
    return localStorage.getItem('staff_id') || 'temp_staff_001';
  }

  private async makeRequest<T>(
    endpoint: string, 
    method: 'GET' | 'POST' | 'PATCH' | 'PUT' = 'GET', 
    body?: any
  ): Promise<T> {
    const url = `${this.baseUrl}${endpoint}`;
    
    const config: RequestInit = {
      method,
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${localStorage.getItem('auth_token') || 'temp_token'}`,
        'X-Staff-Id': this.currentStaffId,
      },
    };

    if (body && method !== 'GET') {
      config.body = JSON.stringify(body);
    }

    try {
      const response = await fetch(url, config);
      
      if (!response.ok) {
        throw new Error(`API Error: ${response.status} ${response.statusText}`);
      }

      return await response.json();
    } catch (error) {
      console.error(`API Request failed for ${endpoint}:`, error);
      throw error;
    }
  }

  /**
   * Update appointment status with comprehensive integration
   */
  async updateAppointmentStatus(
    appointmentId: string,
    newStatus: 'arrived' | 'no_show' | 'confirmed' | 'completed' | 'cancelled',
    previousStatus: string,
    notes?: string
  ): Promise<AppointmentStatusUpdateResponse> {
    const requestData: AppointmentStatusUpdateRequest = {
      status: newStatus,
      staffId: this.currentStaffId,
      timestamp: new Date(),
      notes,
    };

    try {
      // Step 1: Update appointment status
      const statusResponse = await this.makeRequest<AppointmentStatusUpdateResponse>(
        `/appointments/${appointmentId}/status`,
        'PATCH',
        requestData
      );

      // Step 2: Trigger SMS notification if status change requires it
      if (newStatus === 'arrived' || newStatus === 'no_show') {
        await this.triggerSMSNotification(appointmentId, newStatus);
      }

      // Step 3: Create audit log entry
      await this.createAuditLogEntry(appointmentId, newStatus, previousStatus);

      return statusResponse;
    } catch (error) {
      console.error('Appointment status update failed:', error);
      throw error;
    }
  }

  /**
   * Trigger automatic SMS notification based on status change
   */
  private async triggerSMSNotification(
    appointmentId: string, 
    newStatus: 'arrived' | 'no_show'
  ): Promise<void> {
    try {
      // Get appointment details for SMS
      const appointment = await this.getAppointmentDetails(appointmentId);
      
      const messageType = newStatus === 'arrived' ? 'arrival_confirmation' : 'no_show_followup';
      
      const smsRequest: SMSNotificationRequest = {
        appointmentId,
        patientPhoneNumber: appointment.patient.phoneNumber,
        messageType,
        language: appointment.patient.preferredLanguage,
        patientName: appointment.patient.firstName + ' ' + appointment.patient.lastName,
        appointmentTime: appointment.startTime,
        clinicName: appointment.clinic.name,
      };

      await this.makeRequest(
        '/sms/send',
        'POST',
        smsRequest
      );
    } catch (error) {
      console.warn('SMS notification failed, but status update succeeded:', error);
      // Don't throw - SMS failure shouldn't block status update success
    }
  }

  /**
   * Create healthcare compliance audit log entry
   */
  private async createAuditLogEntry(
    appointmentId: string,
    newStatus: string,
    previousStatus: string
  ): Promise<void> {
    try {
      const appointment = await this.getAppointmentDetails(appointmentId);
      
      const auditRequest: AuditLogRequest = {
        userId: this.currentStaffId,
        action: newStatus === 'arrived' ? 'mark_arrived' : 'mark_no_show',
        resourceId: appointmentId,
        patientId: appointment.patient.id,
        metadata: {
          previousStatus,
          newStatus,
          timestamp: new Date(),
          appointmentTime: appointment.startTime,
          clinicId: appointment.clinic.id,
        },
      };

      await this.makeRequest(
        '/audit/log',
        'POST',
        auditRequest
      );
    } catch (error) {
      console.warn('Audit logging failed, but status update succeeded:', error);
      // Don't throw - audit failure shouldn't block status update success
    }
  }

  /**
   * Get detailed appointment information
   */
  private async getAppointmentDetails(appointmentId: string): Promise<any> {
    return await this.makeRequest(`/appointments/${appointmentId}`);
  }

  /**
   * Get appointments for clinic dashboard (integration with existing WeekGlanceView)
   */
  async getClinicAppointments(
    clinicId: string,
    startDate: Date,
    endDate: Date
  ): Promise<any[]> {
    const params = new URLSearchParams({
      clinicId,
      startDate: startDate.toISOString(),
      endDate: endDate.toISOString(),
    });

    return await this.makeRequest(`/appointments?${params}`);
  }

  /**
   * Search patients for quick add functionality (Story 3.3 preparation)
   */
  async searchPatients(
    query: string,
    limit: number = 10
  ): Promise<any[]> {
    const params = new URLSearchParams({
      q: query,
      limit: limit.toString(),
    });

    return await this.makeRequest(`/patients/search?${params}`);
  }

  /**
   * Retry mechanism for failed status updates during network issues
   */
  async retryStatusUpdate(
    appointmentId: string,
    newStatus: 'arrived' | 'no_show',
    previousStatus: string,
    maxRetries: number = 3
  ): Promise<AppointmentStatusUpdateResponse> {
    let lastError: Error;
    
    for (let attempt = 1; attempt <= maxRetries; attempt++) {
      try {
        return await this.updateAppointmentStatus(appointmentId, newStatus, previousStatus);
      } catch (error) {
        lastError = error as Error;
        console.warn(`Status update attempt ${attempt} failed:`, error);
        
        if (attempt < maxRetries) {
          // Exponential backoff: 1s, 2s, 4s
          const delay = Math.pow(2, attempt - 1) * 1000;
          await new Promise(resolve => setTimeout(resolve, delay));
        }
      }
    }
    
    throw lastError!;
  }

  /**
   * Offline status change queue for network resilience
   */
  private offlineQueue: Array<{
    appointmentId: string;
    newStatus: 'arrived' | 'no_show';
    previousStatus: string;
    timestamp: Date;
  }> = [];

  /**
   * Queue status change for later when offline
   */
  queueOfflineStatusChange(
    appointmentId: string,
    newStatus: 'arrived' | 'no_show',
    previousStatus: string
  ): void {
    this.offlineQueue.push({
      appointmentId,
      newStatus,
      previousStatus,
      timestamp: new Date(),
    });

    // Store in localStorage for persistence
    localStorage.setItem('appointment_status_queue', JSON.stringify(this.offlineQueue));
  }

  /**
   * Process offline queue when connection is restored
   */
  async processOfflineQueue(): Promise<void> {
    const storedQueue = localStorage.getItem('appointment_status_queue');
    if (storedQueue) {
      this.offlineQueue = JSON.parse(storedQueue);
    }

    if (this.offlineQueue.length === 0) return;

    console.log(`Processing ${this.offlineQueue.length} queued status updates...`);

    for (const queuedUpdate of [...this.offlineQueue]) {
      try {
        await this.updateAppointmentStatus(
          queuedUpdate.appointmentId,
          queuedUpdate.newStatus,
          queuedUpdate.previousStatus
        );

        // Remove from queue on success
        this.offlineQueue = this.offlineQueue.filter(
          item => item !== queuedUpdate
        );
      } catch (error) {
        console.error('Failed to process queued update:', error);
        // Keep in queue for next attempt
      }
    }

    // Update localStorage
    localStorage.setItem('appointment_status_queue', JSON.stringify(this.offlineQueue));
  }

  /**
   * Check network connectivity and process queue
   */
  async checkConnectivityAndSync(): Promise<void> {
    try {
      await this.makeRequest('/health');
      await this.processOfflineQueue();
    } catch (error) {
      console.warn('Server not reachable, maintaining offline mode');
    }
  }

  // ===== PATIENT SEARCH AND MANAGEMENT API METHODS =====

  /**
   * Search patients with fuzzy matching support
   */
  async searchPatients(
    query: string,
    options: {
      limit?: number;
      includePhoneSearch?: boolean;
      clinicId?: string;
    } = {}
  ): Promise<any[]> {
    const { limit = 20, includePhoneSearch = true, clinicId } = options;
    
    const params = new URLSearchParams({
      q: query,
      limit: limit.toString(),
      includePhone: includePhoneSearch.toString(),
    });

    if (clinicId) {
      params.append('clinicId', clinicId);
    }

    try {
      const results = await this.makeRequest(`/patients/search?${params}`);
      return results;
    } catch (error) {
      console.error('Patient search failed:', error);
      throw error;
    }
  }

  /**
   * Create new patient with quick-add functionality
   */
  async createPatient(patientData: {
    firstName: string;
    lastName: string;
    phoneNumber: string;
    preferredLanguage: 'hausa' | 'french';
    clinicId?: string;
  }): Promise<any> {
    try {
      const newPatient = await this.makeRequest(
        '/patients',
        'POST',
        {
          ...patientData,
          clinicId: patientData.clinicId || localStorage.getItem('current_clinic_id'),
          createdBy: this.currentStaffId,
          createdAt: new Date().toISOString()
        }
      );

      // Log patient creation for audit trail
      await this.logPatientCreation(newPatient.id, patientData);

      return newPatient;
    } catch (error) {
      console.error('Patient creation failed:', error);
      throw error;
    }
  }

  /**
   * Check for duplicate patients (used before creation)
   */
  async checkDuplicatePatient(
    firstName: string,
    lastName: string,
    phoneNumber: string
  ): Promise<{ isDuplicate: boolean; existingPatient?: any }> {
    try {
      const params = new URLSearchParams({
        firstName,
        lastName,
        phone: phoneNumber,
        checkDuplicate: 'true'
      });

      const result = await this.makeRequest(`/patients/duplicate-check?${params}`);
      return result;
    } catch (error) {
      console.warn('Duplicate check failed:', error);
      return { isDuplicate: false }; // Allow creation if check fails
    }
  }

  // ===== PRIVATE HELPER METHODS FOR PATIENT MANAGEMENT =====

  /**
   * Log patient creation for audit compliance
   */
  private async logPatientCreation(patientId: string, patientData: any): Promise<void> {
    try {
      await this.makeRequest(
        '/audit/log',
        'POST',
        {
          userId: this.currentStaffId,
          action: 'create_patient',
          resourceId: patientId,
          resourceType: 'patient',
          metadata: {
            patientData: {
              firstName: patientData.firstName,
              lastName: patientData.lastName,
              phoneNumber: patientData.phoneNumber,
              preferredLanguage: patientData.preferredLanguage
            },
            timestamp: new Date().toISOString()
          }
        }
      );
    } catch (error) {
      console.warn('Patient creation audit log failed:', error);
      // Don't throw - audit failure shouldn't block patient creation
    }
  }
}

// Export singleton instance
export const appointmentAPI = new AppointmentAPIService();

// Export types for use in components
export type {
  AppointmentStatusUpdateResponse,
  SMSNotificationRequest,
  AuditLogRequest,
};

export default AppointmentAPIService;