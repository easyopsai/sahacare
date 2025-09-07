import React, { useState } from 'react';
import PatientSearchIntegration from '../../dashboard/PatientSearchIntegration';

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

/**
 * Demo component to test Patient Search and Quick Add functionality
 * This demonstrates Story 3.3 implementation in action
 */
const PatientSearchDemo: React.FC = () => {
  const [currentLanguage, setCurrentLanguage] = useState<'hausa' | 'french'>('french');
  const [selectedPatient, setSelectedPatient] = useState<Patient | null>(null);
  const [createdAppointments, setCreatedAppointments] = useState<Appointment[]>([]);
  const [selectedSlot, setSelectedSlot] = useState<{
    id: string;
    date: Date;
    time: string;
    serviceType: string;
  } | undefined>();

  // Mock appointment slots for demo
  const mockSlots = [
    {
      id: 'slot1',
      date: new Date(),
      time: '09:00',
      serviceType: 'General Consultation'
    },
    {
      id: 'slot2',
      date: new Date(),
      time: '10:30',
      serviceType: 'Pediatric Care'
    },
    {
      id: 'slot3',
      date: new Date(Date.now() + 24 * 60 * 60 * 1000),
      time: '14:00',
      serviceType: 'Antenatal Care'
    }
  ];

  const handlePatientSelected = (patient: Patient) => {
    setSelectedPatient(patient);
    console.log('Patient selected:', patient);
  };

  const handleAppointmentCreated = (appointment: Appointment) => {
    setCreatedAppointments(prev => [...prev, appointment]);
    console.log('Appointment created:', appointment);
  };

  const formatDate = (date: Date): string => {
    return date.toLocaleDateString(currentLanguage === 'hausa' ? 'ha-Latn-NG' : 'fr-FR', {
      weekday: 'short',
      month: 'short',
      day: 'numeric'
    });
  };

  return (
    <div className="patient-search-demo p-6 max-w-4xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900 mb-4">
          {currentLanguage === 'hausa' 
            ? 'Gwajin Neman Majiyyaci (Story 3.3)'
            : 'Démonstration Recherche Patient (Story 3.3)'
          }
        </h1>
        
        {/* Language Toggle */}
        <div className="flex items-center space-x-4 mb-6">
          <span className="text-sm font-medium text-gray-700">
            {currentLanguage === 'hausa' ? 'Harshe:' : 'Langue:'}
          </span>
          <button
            onClick={() => setCurrentLanguage('hausa')}
            className={`px-3 py-1 rounded text-sm font-medium ${
              currentLanguage === 'hausa'
                ? 'bg-orange-100 text-orange-800 border border-orange-300'
                : 'bg-gray-100 text-gray-600 border border-gray-300 hover:bg-gray-200'
            }`}
          >
            Hausa
          </button>
          <button
            onClick={() => setCurrentLanguage('french')}
            className={`px-3 py-1 rounded text-sm font-medium ${
              currentLanguage === 'french'
                ? 'bg-blue-100 text-blue-800 border border-blue-300'
                : 'bg-gray-100 text-gray-600 border border-gray-300 hover:bg-gray-200'
            }`}
          >
            Français
          </button>
        </div>
      </div>

      {/* Demo Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        
        {/* Left Column: Appointment Slots */}
        <div>
          <h2 className="text-lg font-semibold text-gray-900 mb-4">
            {currentLanguage === 'hausa' 
              ? 'Zaɓi Lokacin Alƙawari'
              : 'Sélectionner un Créneau'
            }
          </h2>
          
          <div className="space-y-3">
            {mockSlots.map((slot) => (
              <button
                key={slot.id}
                onClick={() => setSelectedSlot(slot)}
                className={`
                  w-full text-left p-4 rounded-lg border-2 transition-all duration-200
                  ${selectedSlot?.id === slot.id
                    ? 'border-blue-500 bg-blue-50'
                    : 'border-gray-300 hover:border-blue-300 hover:bg-gray-50'
                  }
                `}
              >
                <div className="font-semibold text-gray-900">
                  {formatDate(slot.date)} - {slot.time}
                </div>
                <div className="text-sm text-gray-600 mt-1">
                  {slot.serviceType}
                </div>
              </button>
            ))}
          </div>

          {/* Selected Slot Info */}
          {selectedSlot && (
            <div className="mt-4 p-4 bg-blue-50 border border-blue-200 rounded-lg">
              <h3 className="font-semibold text-blue-900 mb-2">
                {currentLanguage === 'hausa' ? 'Lokacin da aka zaɓa:' : 'Créneau sélectionné:'}
              </h3>
              <p className="text-sm text-blue-800">
                {formatDate(selectedSlot.date)} à {selectedSlot.time}
                <br />
                {selectedSlot.serviceType}
              </p>
            </div>
          )}
        </div>

        {/* Right Column: Patient Search */}
        <div>
          <PatientSearchIntegration
            currentLanguage={currentLanguage}
            selectedAppointmentSlot={selectedSlot}
            onAppointmentCreated={handleAppointmentCreated}
            onPatientSelected={handlePatientSelected}
          />
        </div>
      </div>

      {/* Demo Results */}
      <div className="mt-8 pt-8 border-t border-gray-200">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">
          {currentLanguage === 'hausa' ? 'Sakamakon Gwaji' : 'Résultats de Demo'}
        </h2>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          
          {/* Selected Patient */}
          <div>
            <h3 className="font-medium text-gray-700 mb-2">
              {currentLanguage === 'hausa' ? 'Majiyyacin da aka zaɓa:' : 'Patient sélectionné:'}
            </h3>
            
            {selectedPatient ? (
              <div className="p-3 bg-green-50 border border-green-200 rounded-lg text-sm">
                <p><strong>ID:</strong> {selectedPatient.id}</p>
                <p><strong>
                  {currentLanguage === 'hausa' ? 'Suna:' : 'Nom:'}
                </strong> {selectedPatient.firstName} {selectedPatient.lastName}</p>
                <p><strong>
                  {currentLanguage === 'hausa' ? 'Waya:' : 'Téléphone:'}
                </strong> {selectedPatient.phoneNumber}</p>
                <p><strong>
                  {currentLanguage === 'hausa' ? 'Harshe:' : 'Langue:'}
                </strong> {selectedPatient.preferredLanguage}</p>
              </div>
            ) : (
              <p className="text-gray-500 text-sm">
                {currentLanguage === 'hausa' 
                  ? 'Ba a zaɓi majiyyaci ba har yanzu'
                  : 'Aucun patient sélectionné'
                }
              </p>
            )}
          </div>

          {/* Created Appointments */}
          <div>
            <h3 className="font-medium text-gray-700 mb-2">
              {currentLanguage === 'hausa' ? 'Alƙawarai da aka ƙirƙira:' : 'Rendez-vous créés:'}
            </h3>
            
            {createdAppointments.length > 0 ? (
              <div className="space-y-2">
                {createdAppointments.map((appointment, index) => (
                  <div key={appointment.id} className="p-3 bg-blue-50 border border-blue-200 rounded-lg text-sm">
                    <p><strong>#{index + 1}:</strong> {appointment.patientName}</p>
                    <p><strong>
                      {currentLanguage === 'hausa' ? 'Sabis:' : 'Service:'}
                    </strong> {appointment.service}</p>
                    <p><strong>
                      {currentLanguage === 'hausa' ? 'Lokaci:' : 'Heure:'}
                    </strong> {appointment.startTime.toLocaleTimeString()}</p>
                    <p><strong>
                      {currentLanguage === 'hausa' ? 'Matsayi:' : 'Statut:'}
                    </strong> {appointment.status}</p>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-gray-500 text-sm">
                {currentLanguage === 'hausa' 
                  ? 'Ba a ƙirƙiri alƙawari ba har yanzu'
                  : 'Aucun rendez-vous créé'
                }
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Demo Instructions */}
      <div className="mt-8 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
        <h3 className="font-semibold text-yellow-800 mb-2">
          {currentLanguage === 'hausa' ? 'Umarnin Gwaji:' : 'Instructions de Demo:'}
        </h3>
        
        <ul className="text-sm text-yellow-700 space-y-1">
          <li>1. {currentLanguage === 'hausa' 
            ? 'Zaɓi lokacin alƙawari daga hagu'
            : 'Sélectionnez un créneau à gauche'
          }</li>
          <li>2. {currentLanguage === 'hausa' 
            ? 'Nemo majiyyaci da suna ko lambar waya (misali: "Aisha", "1234")'
            : 'Recherchez un patient par nom ou téléphone (ex: "Fatima", "1234")'
          }</li>
          <li>3. {currentLanguage === 'hausa' 
            ? 'Ko dai ƙara sabon majiyyaci idan ba a samu ba'
            : 'Ou ajoutez un nouveau patient si non trouvé'
          }</li>
          <li>4. {currentLanguage === 'hausa' 
            ? 'Dubi sakamakon a ƙasa'
            : 'Observez les résultats en bas'
          }</li>
        </ul>
      </div>
    </div>
  );
};

export default PatientSearchDemo;