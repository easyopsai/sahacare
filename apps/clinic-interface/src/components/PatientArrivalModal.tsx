/**
 * Patient Arrival Modal Component for SahaCare Niger Healthcare Platform.
 * 
 * Modal wrapper for PatientArrivalStatus component that can be triggered
 * from appointment blocks and dashboard views. Provides focused patient
 * status management with large buttons and audit compliance.
 * 
 * @fileoverview Modal interface for patient arrival status management
 * @version 1.0.0
 * @since 2025-09-07
 * @compliance Niger healthcare audit requirements
 */

import React from 'react';
import PatientArrivalStatus from './PatientArrivalStatus';
import { AppointmentStatus } from '@sahacare/shared-types';

interface PatientArrivalModalProps {
  /** Whether modal is open */
  isOpen: boolean;
  
  /** Callback to close modal */
  onClose: () => void;
  
  /** Appointment information */
  appointment: {
    id: string;
    patientName: string;
    service: string;
    startTime: Date;
    status: AppointmentStatus;
    language: 'hausa' | 'french';
  };
  
  /** Current interface language */
  currentLanguage: 'hausa' | 'french';
  
  /** Staff member identifier for audit logging */
  staffId: string;
  
  /** Callback for status update with audit information */
  onStatusUpdate: (
    appointmentId: string, 
    newStatus: AppointmentStatus,
    staffId: string,
    timestamp: Date,
    previousStatus: AppointmentStatus
  ) => Promise<void>;
  
  /** Callback for SMS trigger */
  onSMSTrigger: (
    appointmentId: string,
    messageType: 'arrival_confirmation' | 'no_show_followup',
    language: 'hausa' | 'french'
  ) => Promise<void>;
}

/**
 * Bilingual translations for modal interface.
 */
const translations = {
  hausa: {
    title: 'Sarrafa Zuwan Majiyyaci',
    appointmentDetails: 'Bayanai na Aloka',
    service: 'Sabis',
    time: 'Lokaci',
    status: 'Yanayi',
    close: 'Rufe',
    patientLanguage: 'Harshen majiyyaci'
  },
  french: {
    title: 'Gestion Arrivée Patient',
    appointmentDetails: 'Détails du Rendez-vous',
    service: 'Service',
    time: 'Heure',
    status: 'Statut',
    close: 'Fermer',
    patientLanguage: 'Langue du patient'
  }
};

const PatientArrivalModal: React.FC<PatientArrivalModalProps> = ({
  isOpen,
  onClose,
  appointment,
  currentLanguage,
  staffId,
  onStatusUpdate,
  onSMSTrigger
}) => {
  const t = translations[currentLanguage];

  // Don't render if modal is closed
  if (!isOpen) return null;

  /**
   * Handle backdrop click to close modal.
   */
  const handleBackdropClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  };

  /**
   * Format time for display.
   */
  const formatTime = (date: Date): string => {
    return date.toLocaleTimeString('fr-FR', { 
      hour: '2-digit', 
      minute: '2-digit',
      hour12: false 
    });
  };

  /**
   * Get status display text.
   */
  const getStatusText = (status: AppointmentStatus): string => {
    const statusTranslations = {
      hausa: {
        [AppointmentStatus.SCHEDULED]: 'An shirya',
        [AppointmentStatus.CHECKED_IN]: 'Ya zo',
        [AppointmentStatus.IN_PROGRESS]: 'Ana yi',
        [AppointmentStatus.COMPLETED]: 'An gama',
        [AppointmentStatus.CANCELLED]: 'An soke',
        [AppointmentStatus.NO_SHOW]: 'Bai zo ba',
        [AppointmentStatus.RESCHEDULED]: 'An sake shirya'
      },
      french: {
        [AppointmentStatus.SCHEDULED]: 'Programmé',
        [AppointmentStatus.CHECKED_IN]: 'Arrivé',
        [AppointmentStatus.IN_PROGRESS]: 'En cours',
        [AppointmentStatus.COMPLETED]: 'Terminé',
        [AppointmentStatus.CANCELLED]: 'Annulé',
        [AppointmentStatus.NO_SHOW]: 'Absent',
        [AppointmentStatus.RESCHEDULED]: 'Reprogrammé'
      }
    };
    
    return statusTranslations[currentLanguage][status] || status;
  };

  return (
    <div 
      className="fixed inset-0 z-50 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-title"
    >
      {/* Backdrop */}
      <div 
        className="fixed inset-0 bg-black bg-opacity-50 transition-opacity"
        onClick={handleBackdropClick}
      />
      
      {/* Modal Content */}
      <div className="flex min-h-full items-center justify-center p-4 text-center sm:p-0">
        <div 
          className="relative transform overflow-hidden rounded-lg bg-white px-4 pt-5 pb-4 text-left shadow-xl transition-all sm:my-8 sm:w-full sm:max-w-lg sm:p-6"
          onClick={e => e.stopPropagation()}
        >
          {/* Header */}
          <div className="flex items-center justify-between mb-6">
            <h3 
              id="modal-title" 
              className="text-xl font-semibold text-gray-900"
            >
              {t.title}
            </h3>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600 transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 rounded"
              aria-label={t.close}
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          {/* Appointment Details */}
          <div className="mb-6 p-4 bg-gray-50 rounded-lg">
            <h4 className="text-lg font-medium text-gray-900 mb-3">
              {t.appointmentDetails}
            </h4>
            
            <div className="space-y-2 text-sm">
              <div className="flex justify-between items-center">
                <span className="font-medium text-gray-700">{t.service}:</span>
                <span className="text-gray-900">{appointment.service}</span>
              </div>
              
              <div className="flex justify-between items-center">
                <span className="font-medium text-gray-700">{t.time}:</span>
                <span className="text-gray-900">{formatTime(appointment.startTime)}</span>
              </div>
              
              <div className="flex justify-between items-center">
                <span className="font-medium text-gray-700">{t.status}:</span>
                <span className={`px-2 py-1 rounded text-xs font-medium ${
                  appointment.status === AppointmentStatus.CHECKED_IN ? 'bg-green-100 text-green-800' :
                  appointment.status === AppointmentStatus.NO_SHOW ? 'bg-red-100 text-red-800' :
                  appointment.status === AppointmentStatus.SCHEDULED ? 'bg-blue-100 text-blue-800' :
                  'bg-gray-100 text-gray-800'
                }`}>
                  {getStatusText(appointment.status)}
                </span>
              </div>
              
              <div className="flex justify-between items-center">
                <span className="font-medium text-gray-700">{t.patientLanguage}:</span>
                <span className="text-gray-900 font-mono bg-gray-100 px-2 py-1 rounded border">
                  {appointment.language === 'hausa' ? 'Hausa' : 'Français'}
                </span>
              </div>
            </div>
          </div>

          {/* Patient Arrival Status Component */}
          <PatientArrivalStatus
            appointmentId={appointment.id}
            currentStatus={appointment.status}
            patientName={appointment.patientName}
            currentLanguage={currentLanguage}
            staffId={staffId}
            onStatusUpdate={onStatusUpdate}
            onSMSTrigger={onSMSTrigger}
          />

          {/* Modal Actions */}
          <div className="mt-6 flex justify-end">
            <button
              onClick={onClose}
              className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-colors"
            >
              {t.close}
            </button>
          </div>

          {/* Keyboard Navigation Instructions (Screen Reader) */}
          <div className="sr-only">
            {currentLanguage === 'hausa' ? 
              'Ku amfani da ESC don rufewa ko kuma danna button na "Rufe"' :
              'Utilisez ESC pour fermer ou cliquez sur le bouton "Fermer"'
            }
          </div>
        </div>
      </div>
    </div>
  );
};

export default PatientArrivalModal;