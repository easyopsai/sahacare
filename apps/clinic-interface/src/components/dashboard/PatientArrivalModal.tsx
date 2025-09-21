import React, { useState } from 'react';
import PatientArrival from './PatientArrival';
import { appointmentAPI } from '../../services/appointment-api';

interface PatientArrivalModalProps {
  appointment: {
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
  } | null;
  isOpen: boolean;
  onClose: () => void;
  onStatusUpdate: (appointmentId: string, newStatus: string) => void;
  currentLanguage: 'hausa' | 'french';
}

const modalTranslations = {
  hausa: {
    title: 'Sarrafa Matsayin Majiyyaci',
    close: 'Rufe',
    appointmentDetails: 'Bayanin Alƙawari',
    patient: 'Majiyyaci',
    service: 'Sabis',
    time: 'Lokaci',
    currentStatus: 'Matsayin Yanzu',
    error: 'Matsala ta faru',
    success: 'An yi nasara'
  },
  french: {
    title: 'Gestion du Statut Patient',
    close: 'Fermer',
    appointmentDetails: 'Détails du Rendez-vous',
    patient: 'Patient',
    service: 'Service',
    time: 'Heure',
    currentStatus: 'Statut Actuel',
    error: 'Une erreur s\'est produite',
    success: 'Succès'
  }
};

const PatientArrivalModal: React.FC<PatientArrivalModalProps> = ({
  appointment,
  isOpen,
  onClose,
  onStatusUpdate,
  currentLanguage
}) => {
  const [isUpdating, setIsUpdating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const t = modalTranslations[currentLanguage];

  if (!isOpen || !appointment) {
    return null;
  }

  const handleStatusUpdate = async (
    appointmentId: string, 
    newStatus: string, 
    previousStatus: string
  ): Promise<void> => {
    setIsUpdating(true);
    setError(null);

    try {
      // Call the API service with comprehensive integration
      await appointmentAPI.updateAppointmentStatus(
        appointmentId,
        newStatus as 'arrived' | 'no_show',
        previousStatus
      );

      // Update the parent component's state
      onStatusUpdate(appointmentId, newStatus);

      // Auto-close modal on successful ARRIVED (but keep open for NO-SHOW to allow UNDO)
      if (newStatus === 'arrived') {
        setTimeout(() => {
          onClose();
        }, 1500); // Allow time to see success feedback
      }

    } catch (error) {
      console.error('Status update failed:', error);
      setError(currentLanguage === 'hausa' ? 'Matsala ta faru' : 'Erreur lors de la mise à jour');
    } finally {
      setIsUpdating(false);
    }
  };

  const formatTime = (date: Date): string => {
    return date.toLocaleTimeString('fr-FR', { 
      hour: '2-digit', 
      minute: '2-digit',
      hour12: false 
    });
  };

  const formatDate = (date: Date): string => {
    return date.toLocaleDateString(currentLanguage === 'hausa' ? 'ha-Latn-NG' : 'fr-FR', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-black bg-opacity-50"
        onClick={onClose}
      />
      
      {/* Modal */}
      <div className="relative bg-white rounded-lg shadow-xl max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <h2 className="text-xl font-semibold text-gray-900">
            {t.title}
          </h2>
          <button
            onClick={onClose}
            disabled={isUpdating}
            className="text-gray-400 hover:text-gray-600 focus:outline-none focus:ring-2 focus:ring-gray-300 rounded p-2 disabled:opacity-50"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
            <span className="sr-only">{t.close}</span>
          </button>
        </div>

        {/* Content */}
        <div className="p-6">
          {/* Appointment Details */}
          <div className="mb-8">
            <h3 className="text-lg font-medium text-gray-900 mb-4">
              {t.appointmentDetails}
            </h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-4 bg-gray-50 rounded-lg">
              <div>
                <label className="text-sm font-medium text-gray-600">{t.patient}:</label>
                <p className="text-base text-gray-900 font-semibold">
                  {appointment.patientName}
                </p>
              </div>
              
              <div>
                <label className="text-sm font-medium text-gray-600">{t.service}:</label>
                <p className="text-base text-gray-900">
                  {appointment.service}
                </p>
              </div>
              
              <div>
                <label className="text-sm font-medium text-gray-600">{t.time}:</label>
                <p className="text-base text-gray-900">
                  {formatDate(appointment.startTime)}
                  <br />
                  {formatTime(appointment.startTime)} - {formatTime(appointment.endTime)}
                </p>
              </div>
              
              <div>
                <label className="text-sm font-medium text-gray-600">{t.currentStatus}:</label>
                <p className={`text-base font-semibold ${
                  appointment.status === 'arrived' ? 'text-blue-600' :
                  appointment.status === 'no-show' ? 'text-red-600' :
                  appointment.status === 'confirmed' ? 'text-green-600' :
                  'text-gray-600'
                }`}>
                  {appointment.status}
                </p>
              </div>
            </div>
          </div>

          {/* Error Message */}
          {error && (
            <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
              <div className="flex items-center">
                <svg className="w-5 h-5 text-red-400 mr-2" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                </svg>
                <p className="text-sm text-red-600">{error}</p>
              </div>
            </div>
          )}

          {/* Patient Arrival Component */}
          <PatientArrival
            appointmentId={appointment.id}
            currentStatus={appointment.status}
            patientName={appointment.patientName}
            appointmentTime={`${formatTime(appointment.startTime)} - ${formatTime(appointment.endTime)}`}
            onStatusUpdate={handleStatusUpdate}
            currentLanguage={currentLanguage}
          />

          {/* Footer Note */}
          <div className="mt-8 pt-6 border-t border-gray-200">
            <p className="text-sm text-gray-500 text-center">
              {currentLanguage === 'hausa' ? 
                'Duk sauye-sauye za a rubuta su don dokokin kiwon lafiya.' :
                'Tous les changements de statut sont enregistrés pour la conformité médicale.'
              }
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PatientArrivalModal;