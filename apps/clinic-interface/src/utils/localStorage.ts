import { Patient } from '../api/patients';
import { Appointment } from '../api/appointments';
import { Prescription } from '../api/prescriptions';

interface StorageData {
  patients: Patient[];
  appointments: Appointment[];
  prescriptions: Prescription[];
  formData: { [formId: string]: any };
  userPreferences: UserPreferences;
  offlineQueue: OfflineAction[];
  lastSync: string;
}

interface UserPreferences {
  language: 'french' | 'hausa';
  theme: 'light' | 'dark';
  defaultClinicId: string;
  notificationSettings: {
    appointments: boolean;
    prescriptions: boolean;
    inventory: boolean;
  };
  dashboardLayout: {
    widgets: string[];
    positions: { [widgetId: string]: { x: number; y: number; w: number; h: number } };
  };
}

interface OfflineAction {
  id: string;
  type: 'CREATE' | 'UPDATE' | 'DELETE';
  entity: 'patient' | 'appointment' | 'prescription' | 'inventory';
  data: any;
  timestamp: string;
  retry: number;
}

class LocalStorageManager {
  private readonly STORAGE_KEY = 'sahacare_data';
  private readonly PREFERENCES_KEY = 'sahacare_preferences';
  private readonly OFFLINE_QUEUE_KEY = 'sahacare_offline_queue';
  private readonly FORM_DATA_KEY = 'sahacare_form_data';

  // Get data with fallback to defaults
  private getData(): StorageData {
    try {
      const data = localStorage.getItem(this.STORAGE_KEY);
      if (data) {
        return JSON.parse(data);
      }
    } catch (error) {
      console.error('Error reading from localStorage:', error);
    }

    return {
      patients: [],
      appointments: [],
      prescriptions: [],
      formData: {},
      userPreferences: this.getDefaultPreferences(),
      offlineQueue: [],
      lastSync: new Date().toISOString()
    };
  }

  private saveData(data: Partial<StorageData>): void {
    try {
      const currentData = this.getData();
      const updatedData = { ...currentData, ...data };
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(updatedData));
    } catch (error) {
      console.error('Error writing to localStorage:', error);
      // Handle quota exceeded
      if (error.name === 'QuotaExceededError') {
        this.clearOldData();
        try {
          const currentData = this.getData();
          const updatedData = { ...currentData, ...data };
          localStorage.setItem(this.STORAGE_KEY, JSON.stringify(updatedData));
        } catch (retryError) {
          console.error('Error writing to localStorage after cleanup:', retryError);
        }
      }
    }
  }

  // Patient management
  savePatients(patients: Patient[]): void {
    this.saveData({ patients, lastSync: new Date().toISOString() });
  }

  getPatients(): Patient[] {
    return this.getData().patients;
  }

  savePatient(patient: Patient): void {
    const data = this.getData();
    const existingIndex = data.patients.findIndex(p => p.id === patient.id);
    
    if (existingIndex >= 0) {
      data.patients[existingIndex] = patient;
    } else {
      data.patients.push(patient);
    }
    
    this.saveData({ patients: data.patients, lastSync: new Date().toISOString() });
  }

  deletePatient(patientId: string): void {
    const data = this.getData();
    data.patients = data.patients.filter(p => p.id !== patientId);
    this.saveData({ patients: data.patients, lastSync: new Date().toISOString() });
  }

  // Appointment management
  saveAppointments(appointments: Appointment[]): void {
    this.saveData({ appointments, lastSync: new Date().toISOString() });
  }

  getAppointments(): Appointment[] {
    return this.getData().appointments;
  }

  saveAppointment(appointment: Appointment): void {
    const data = this.getData();
    const existingIndex = data.appointments.findIndex(a => a.id === appointment.id);
    
    if (existingIndex >= 0) {
      data.appointments[existingIndex] = appointment;
    } else {
      data.appointments.push(appointment);
    }
    
    this.saveData({ appointments: data.appointments, lastSync: new Date().toISOString() });
  }

  deleteAppointment(appointmentId: string): void {
    const data = this.getData();
    data.appointments = data.appointments.filter(a => a.id !== appointmentId);
    this.saveData({ appointments: data.appointments, lastSync: new Date().toISOString() });
  }

  // Prescription management
  savePrescriptions(prescriptions: Prescription[]): void {
    this.saveData({ prescriptions, lastSync: new Date().toISOString() });
  }

  getPrescriptions(): Prescription[] {
    return this.getData().prescriptions;
  }

  savePrescription(prescription: Prescription): void {
    const data = this.getData();
    const existingIndex = data.prescriptions.findIndex(p => p.id === prescription.id);
    
    if (existingIndex >= 0) {
      data.prescriptions[existingIndex] = prescription;
    } else {
      data.prescriptions.push(prescription);
    }
    
    this.saveData({ prescriptions: data.prescriptions, lastSync: new Date().toISOString() });
  }

  deletePrescription(prescriptionId: string): void {
    const data = this.getData();
    data.prescriptions = data.prescriptions.filter(p => p.id !== prescriptionId);
    this.saveData({ prescriptions: data.prescriptions, lastSync: new Date().toISOString() });
  }

  // Form data persistence
  saveFormData(formId: string, formData: any): void {
    const data = this.getData();
    data.formData[formId] = {
      ...formData,
      savedAt: new Date().toISOString()
    };
    this.saveData({ formData: data.formData });
  }

  getFormData(formId: string): any | null {
    const data = this.getData();
    const formData = data.formData[formId];
    
    if (!formData) return null;
    
    // Check if form data is older than 24 hours
    const savedAt = new Date(formData.savedAt);
    const now = new Date();
    const hoursDiff = (now.getTime() - savedAt.getTime()) / (1000 * 60 * 60);
    
    if (hoursDiff > 24) {
      this.clearFormData(formId);
      return null;
    }
    
    const { savedAt: _, ...actualFormData } = formData;
    return actualFormData;
  }

  clearFormData(formId: string): void {
    const data = this.getData();
    delete data.formData[formId];
    this.saveData({ formData: data.formData });
  }

  // User preferences
  saveUserPreferences(preferences: Partial<UserPreferences>): void {
    const data = this.getData();
    data.userPreferences = { ...data.userPreferences, ...preferences };
    this.saveData({ userPreferences: data.userPreferences });
  }

  getUserPreferences(): UserPreferences {
    return this.getData().userPreferences;
  }

  private getDefaultPreferences(): UserPreferences {
    return {
      language: 'french',
      theme: 'light',
      defaultClinicId: '',
      notificationSettings: {
        appointments: true,
        prescriptions: true,
        inventory: true
      },
      dashboardLayout: {
        widgets: ['patients', 'appointments', 'prescriptions', 'revenue'],
        positions: {
          patients: { x: 0, y: 0, w: 6, h: 4 },
          appointments: { x: 6, y: 0, w: 6, h: 4 },
          prescriptions: { x: 0, y: 4, w: 6, h: 4 },
          revenue: { x: 6, y: 4, w: 6, h: 4 }
        }
      }
    };
  }

  // Offline queue management
  addToOfflineQueue(action: Omit<OfflineAction, 'id' | 'timestamp' | 'retry'>): void {
    const data = this.getData();
    const offlineAction: OfflineAction = {
      ...action,
      id: this.generateId(),
      timestamp: new Date().toISOString(),
      retry: 0
    };
    
    data.offlineQueue.push(offlineAction);
    this.saveData({ offlineQueue: data.offlineQueue });
  }

  getOfflineQueue(): OfflineAction[] {
    return this.getData().offlineQueue;
  }

  removeFromOfflineQueue(actionId: string): void {
    const data = this.getData();
    data.offlineQueue = data.offlineQueue.filter(action => action.id !== actionId);
    this.saveData({ offlineQueue: data.offlineQueue });
  }

  incrementRetryCount(actionId: string): void {
    const data = this.getData();
    const action = data.offlineQueue.find(a => a.id === actionId);
    if (action) {
      action.retry += 1;
      this.saveData({ offlineQueue: data.offlineQueue });
    }
  }

  clearOfflineQueue(): void {
    this.saveData({ offlineQueue: [] });
  }

  // Search functionality
  searchPatients(query: string): Patient[] {
    const patients = this.getPatients();
    const lowerQuery = query.toLowerCase();
    
    return patients.filter(patient => 
      patient.firstName.toLowerCase().includes(lowerQuery) ||
      patient.lastName.toLowerCase().includes(lowerQuery) ||
      patient.patientNumber.toLowerCase().includes(lowerQuery) ||
      patient.phone.includes(query)
    );
  }

  searchAppointments(query: string): Appointment[] {
    const appointments = this.getAppointments();
    const lowerQuery = query.toLowerCase();
    
    return appointments.filter(appointment => 
      appointment.patientName.toLowerCase().includes(lowerQuery) ||
      appointment.doctorName.toLowerCase().includes(lowerQuery) ||
      appointment.appointmentNumber.toLowerCase().includes(lowerQuery)
    );
  }

  // Statistics
  getStorageStats(): {
    totalSize: number;
    patientsCount: number;
    appointmentsCount: number;
    prescriptionsCount: number;
    offlineQueueCount: number;
    lastSync: string;
  } {
    const data = this.getData();
    const storageString = JSON.stringify(data);
    
    return {
      totalSize: new Blob([storageString]).size,
      patientsCount: data.patients.length,
      appointmentsCount: data.appointments.length,
      prescriptionsCount: data.prescriptions.length,
      offlineQueueCount: data.offlineQueue.length,
      lastSync: data.lastSync
    };
  }

  // Data management
  clearAllData(): void {
    localStorage.removeItem(this.STORAGE_KEY);
    localStorage.removeItem(this.PREFERENCES_KEY);
    localStorage.removeItem(this.OFFLINE_QUEUE_KEY);
    localStorage.removeItem(this.FORM_DATA_KEY);
  }

  clearOldData(): void {
    const data = this.getData();
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    
    // Keep only recent appointments
    data.appointments = data.appointments.filter(appointment => 
      new Date(appointment.appointmentDate) > thirtyDaysAgo
    );
    
    // Keep only recent prescriptions
    data.prescriptions = data.prescriptions.filter(prescription => 
      new Date(prescription.createdAt) > thirtyDaysAgo
    );
    
    // Clear old form data
    Object.keys(data.formData).forEach(formId => {
      const formData = data.formData[formId];
      if (formData.savedAt && new Date(formData.savedAt) < thirtyDaysAgo) {
        delete data.formData[formId];
      }
    });
    
    this.saveData(data);
  }

  // Export/Import functionality
  exportData(): string {
    const data = this.getData();
    return JSON.stringify(data, null, 2);
  }

  importData(jsonData: string): boolean {
    try {
      const data = JSON.parse(jsonData);
      
      // Validate data structure
      if (this.validateDataStructure(data)) {
        this.saveData(data);
        return true;
      }
      return false;
    } catch (error) {
      console.error('Error importing data:', error);
      return false;
    }
  }

  private validateDataStructure(data: any): boolean {
    return (
      data &&
      Array.isArray(data.patients) &&
      Array.isArray(data.appointments) &&
      Array.isArray(data.prescriptions) &&
      typeof data.formData === 'object' &&
      typeof data.userPreferences === 'object' &&
      Array.isArray(data.offlineQueue)
    );
  }

  private generateId(): string {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
  }

  // Sync status tracking
  updateLastSync(): void {
    this.saveData({ lastSync: new Date().toISOString() });
  }

  getLastSync(): string {
    return this.getData().lastSync;
  }

  needsSync(): boolean {
    const lastSync = new Date(this.getLastSync());
    const now = new Date();
    const hoursSinceSync = (now.getTime() - lastSync.getTime()) / (1000 * 60 * 60);
    
    return hoursSinceSync > 1 || this.getOfflineQueue().length > 0;
  }
}

export const localStorage = new LocalStorageManager();
export default localStorage;