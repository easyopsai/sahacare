import React, { useState, useCallback } from 'react';
import PatientSearch from '../common/PatientSearch/PatientSearch';
import PatientArrivalModal from './PatientArrivalModal';
import { appointmentAPI } from '../../services/appointment-api';

interface Patient {
  id: string;
  firstName: string;
  lastName: string;
  phoneNumber: string;
  preferredLanguage: 'hausa' | 'french';
  lastVisitDate?: string;
  medicalRecordNumber?: string;
}

interface Appointment {
  id: string;
  patientName: string;
  service: string;
  startTime: Date;
  endTime: Date;
  status: 'confirmed' | 'pending' | 'cancelled' | 'completed' | 'no-show' | 'in-progress' | 'arrived';
  language: 'hausa' | 'french';
  patient: {
    id: string;
    firstName: string;
    lastName: string;
    phoneNumber: string;
    preferredLanguage: 'hausa' | 'french';
  };
}

interface PatientSearchIntegrationProps {
  currentLanguage: 'hausa' | 'french';
  selectedAppointmentSlot?: {
    id: string;
    date: Date;
    time: string;
    serviceType: string;
  };
  onAppointmentCreated: (appointment: Appointment) => void;
  onPatientSelected: (patient: Patient) => void;
}

const translations = {
  hausa: {
    searchPatients: 'Nemo Majiyyaci',
    selectPatient: 'Zaɓi majiyyaci don alƙawari',
    createAppointment: 'Ƙirƙiri alƙawari',
    patientSelected: 'An zaɓi majiyyaci',
    appointmentCreated: 'An ƙirƙiri alƙawari da nasara',
    error: 'Matsala ta faru',
    loading: 'Ana loda...',
    noSlotSelected: 'Ba a zaɓi lokaci ba',
    selectSlotFirst: 'Zaɓi lokaci na farko'
  },
  french: {
    searchPatients: 'Rechercher Patient',
    selectPatient: 'Sélectionner un patient pour le rendez-vous',
    createAppointment: 'Créer rendez-vous',
    patientSelected: 'Patient sélectionné',
    appointmentCreated: 'Rendez-vous créé avec succès',
    error: 'Une erreur s\'est produite',
    loading: 'Chargement...',
    noSlotSelected: 'Aucun créneau sélectionné',
    selectSlotFirst: 'Sélectionnez d\'abord un créneau'
  }
};

const PatientSearchIntegration: React.FC<PatientSearchIntegrationProps> = ({
  currentLanguage,
  selectedAppointmentSlot,
  onAppointmentCreated,
  onPatientSelected
}) => {
  const [selectedPatient, setSelectedPatient] = useState<Patient | null>(null);
  const [isCreatingAppointment, setIsCreatingAppointment] = useState(false);
  const [showPatientDetails, setShowPatientDetails] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const t = translations[currentLanguage];

  // Handle patient selection from search
  const handlePatientSelect = useCallback(async (patient: Patient) => {
    setSelectedPatient(patient);
    setError(null);
    onPatientSelected(patient);
    
    // Auto-create appointment if slot is selected
    if (selectedAppointmentSlot) {
      await handleCreateAppointment(patient);
    } else {
      // Show patient details and wait for slot selection
      setShowPatientDetails(true);
    }
  }, [selectedAppointmentSlot, onPatientSelected]);

  // Handle quick-add patient
  const handleQuickAddPatient = useCallback(async (patientData: Partial<Patient>): Promise<Patient> => {
    try {
      // Check for duplicates first
      const duplicateCheck = await appointmentAPI.checkDuplicatePatient(
        patientData.firstName!,
        patientData.lastName!,
        patientData.phoneNumber!
      );

      if (duplicateCheck.isDuplicate) {
        // Return existing patient instead of creating duplicate
        return duplicateCheck.existingPatient;
      }

      // Create new patient
      const newPatient = await appointmentAPI.createPatient({
        firstName: patientData.firstName!,
        lastName: patientData.lastName!,
        phoneNumber: patientData.phoneNumber!,
        preferredLanguage: patientData.preferredLanguage!
      });

      // Generate a more complete patient object
      return {
        id: newPatient.id,
        firstName: newPatient.firstName,
        lastName: newPatient.lastName,
        phoneNumber: newPatient.phoneNumber,
        preferredLanguage: newPatient.preferredLanguage,
        medicalRecordNumber: newPatient.medicalRecordNumber,
        lastVisitDate: undefined // New patient, no visits yet
      };
    } catch (error) {
      console.error('Quick add patient failed:', error);
      throw error;
    }
  }, []);

  // Create appointment with selected patient and slot
  const handleCreateAppointment = useCallback(async (patient: Patient) => {
    if (!selectedAppointmentSlot) {
      setError(t.noSlotSelected);
      return;
    }

    setIsCreatingAppointment(true);
    setError(null);

    try {
      // Create appointment via API
      const appointmentData = {
        patientId: patient.id,
        slotId: selectedAppointmentSlot.id,
        serviceType: selectedAppointmentSlot.serviceType,
        date: selectedAppointmentSlot.date.toISOString().split('T')[0],
        startTime: selectedAppointmentSlot.time,
        endTime: calculateEndTime(selectedAppointmentSlot.time, selectedAppointmentSlot.serviceType),
        notes: `Created via patient search - ${currentLanguage === 'hausa' ? 'An ƙirƙira ta hanyar neman majiyyaci' : 'Créé via recherche patient'}`
      };

      // Mock appointment creation (replace with actual API call)
      const newAppointment: Appointment = {
        id: `appt_${Date.now()}`,
        patientName: `${patient.firstName} ${patient.lastName}`,
        service: selectedAppointmentSlot.serviceType,
        startTime: selectedAppointmentSlot.date,
        endTime: new Date(selectedAppointmentSlot.date.getTime() + 30 * 60000), // 30 min default
        status: 'confirmed',
        language: patient.preferredLanguage,
        patient: {
          id: patient.id,
          firstName: patient.firstName,
          lastName: patient.lastName,
          phoneNumber: patient.phoneNumber,
          preferredLanguage: patient.preferredLanguage
        }
      };

      // Notify parent component
      onAppointmentCreated(newAppointment);
      
      // Reset state
      setSelectedPatient(null);
      setShowPatientDetails(false);

    } catch (error) {
      console.error('Appointment creation failed:', error);
      setError(t.error);
    } finally {
      setIsCreatingAppointment(false);
    }
  }, [selectedAppointmentSlot, currentLanguage, t.noSlotSelected, t.error, onAppointmentCreated]);

  // Calculate end time based on service type
  const calculateEndTime = (startTime: string, serviceType: string): string => {
    const [hours, minutes] = startTime.split(':').map(Number);
    const startDate = new Date();
    startDate.setHours(hours, minutes, 0, 0);
    
    // Default durations by service type (in minutes)
    const serviceDurations: Record<string, number> = {
      'General Consultation': 30,
      'Pediatric Care': 30,
      'Antenatal Care': 45,
      'Vaccination': 15,
      'Follow-up': 20,
      'Emergency': 60
    };
    
    const duration = serviceDurations[serviceType] || 30;
    const endDate = new Date(startDate.getTime() + duration * 60000);
    
    return `${endDate.getHours().toString().padStart(2, '0')}:${endDate.getMinutes().toString().padStart(2, '0')}`;
  };

  return (
    <div className="patient-search-integration">
      {/* Search Header */}
      <div className="mb-4">
        <h3 className="text-lg font-semibold text-gray-900 mb-2">
          {t.searchPatients}
        </h3>
        {selectedAppointmentSlot ? (
          <p className="text-sm text-gray-600">
            {t.selectPatient}: {selectedAppointmentSlot.time} - {selectedAppointmentSlot.serviceType}
          </p>
        ) : (
          <p className="text-sm text-orange-600">
            {t.selectSlotFirst}
          </p>
        )}
      </div>

      {/* Patient Search Component */}
      <PatientSearch
        onPatientSelect={handlePatientSelect}
        onQuickAdd={handleQuickAddPatient}
        currentLanguage={currentLanguage}
        appointmentContext={selectedAppointmentSlot ? {
          slotId: selectedAppointmentSlot.id,
          date: selectedAppointmentSlot.date,
          time: selectedAppointmentSlot.time,
          serviceType: selectedAppointmentSlot.serviceType
        } : undefined}
        className="mb-6"
        disabled={isCreatingAppointment}
      />

      {/* Error Message */}
      {error && (
        <div className="mt-4 p-4 bg-red-50 border border-red-200 rounded-lg">
          <div className="flex items-center">
            <svg className="w-5 h-5 text-red-400 mr-2" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
            </svg>
            <p className="text-sm text-red-700 font-medium">{error}</p>
          </div>
        </div>
      )}

      {/* Selected Patient Details */}
      {selectedPatient && showPatientDetails && (
        <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
          <h4 className="text-base font-semibold text-blue-900 mb-2">
            {t.patientSelected}
          </h4>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm">
            <div>
              <span className="font-medium text-blue-700">
                {currentLanguage === 'hausa' ? 'Suna:' : 'Nom:'}
              </span>
              <span className="ml-2 text-blue-900">
                {selectedPatient.firstName} {selectedPatient.lastName}
              </span>
            </div>
            
            <div>
              <span className="font-medium text-blue-700">
                {currentLanguage === 'hausa' ? 'Waya:' : 'Téléphone:'}
              </span>
              <span className="ml-2 text-blue-900 font-mono">
                {selectedPatient.phoneNumber}
              </span>
            </div>
            
            <div>
              <span className="font-medium text-blue-700">
                {currentLanguage === 'hausa' ? 'Harshe:' : 'Langue:'}
              </span>
              <span className="ml-2 text-blue-900">
                {selectedPatient.preferredLanguage === 'hausa' ? 'Hausa' : 'Français'}
              </span>
            </div>
            
            {selectedPatient.lastVisitDate && (
              <div>
                <span className="font-medium text-blue-700">
                  {currentLanguage === 'hausa' ? 'Ziyara ta ƙarshe:' : 'Dernière visite:'}
                </span>
                <span className="ml-2 text-blue-900">
                  {new Date(selectedPatient.lastVisitDate).toLocaleDateString()}
                </span>
              </div>
            )}
          </div>

          {selectedAppointmentSlot && (
            <div className="mt-4 pt-4 border-t border-blue-200">
              <button
                onClick={() => handleCreateAppointment(selectedPatient)}
                disabled={isCreatingAppointment}
                className="
                  px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700
                  focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2
                  disabled:bg-gray-400 disabled:cursor-not-allowed
                  font-medium text-sm
                  transition-colors duration-200
                "
              >
                {isCreatingAppointment ? (
                  <div className="flex items-center">
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                    {t.loading}
                  </div>
                ) : (
                  t.createAppointment
                )}
              </button>
            </div>
          )}
        </div>
      )}

      {/* Success Message */}
      {isCreatingAppointment === false && selectedPatient && !showPatientDetails && (
        <div className="mt-4 p-4 bg-green-50 border border-green-200 rounded-lg">
          <div className="flex items-center">
            <svg className="w-5 h-5 text-green-400 mr-2" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
            </svg>
            <p className="text-sm text-green-700 font-medium">{t.appointmentCreated}</p>
          </div>
        </div>
      )}
    </div>
  );
};

export default PatientSearchIntegration;