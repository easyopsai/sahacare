/**
 * Patient Arrival Status Management Demo for SahaCare Niger Healthcare Platform.
 * 
 * Demonstration component showing integration of PatientArrivalStatus with
 * appointment dashboard, including SMS triggers and audit logging.
 * Story 3.2 implementation showcase.
 * 
 * @fileoverview Demo integration for patient arrival status management
 * @version 1.0.0
 * @since 2025-09-07
 * @compliance Niger healthcare demo with real functionality
 */

import React, { useState, useCallback } from 'react';
import PatientArrivalStatus from './PatientArrivalStatus';
import PatientArrivalModal from './PatientArrivalModal';
import AppointmentBlock from './AppointmentBlock';
import { AppointmentStatus } from '@sahacare/shared-types';
import { patientStatusSMSService } from '../services/patient-status-sms.service';
import { patientStatusAuditService } from '../services/patient-status-audit.service';

/**
 * Demo appointment data mimicking real clinic scenarios.
 */
const demoAppointments = [
  {
    id: 'apt-demo-001',
    patientName: 'Aisha Mamman',
    patientId: 'pat-001',
    service: 'Consultation Générale',
    startTime: new Date(2025, 8, 7, 9, 0), // 09:00
    endTime: new Date(2025, 8, 7, 9, 30),   // 09:30
    status: AppointmentStatus.SCHEDULED,
    language: 'hausa' as const,
    token: 'A001',
    phoneNumber: '+22770123456'
  },
  {
    id: 'apt-demo-002',
    patientName: 'Ibrahim Oumarou',
    patientId: 'pat-002',
    service: 'Suivi Pédiatrique',
    startTime: new Date(2025, 8, 7, 9, 30), // 09:30
    endTime: new Date(2025, 8, 7, 10, 0),   // 10:00
    status: AppointmentStatus.SCHEDULED,
    language: 'french' as const,
    token: 'A002',
    phoneNumber: '+22770987654'
  },
  {
    id: 'apt-demo-003',
    patientName: 'Fatima Issoufou',
    patientId: 'pat-003',
    service: 'Consultation Prénatale',
    startTime: new Date(2025, 8, 7, 10, 0), // 10:00
    endTime: new Date(2025, 8, 7, 10, 30),  // 10:30
    status: AppointmentStatus.CHECKED_IN,
    language: 'french' as const,
    token: 'A003',
    phoneNumber: '+22770555111'
  }
];

const PatientArrivalDemo: React.FC = () => {
  const [appointments, setAppointments] = useState(demoAppointments);
  const [selectedAppointment, setSelectedAppointment] = useState<typeof demoAppointments[0] | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [currentLanguage, setCurrentLanguage] = useState<'hausa' | 'french'>('french');
  const [notifications, setNotifications] = useState<Array<{
    id: string;
    type: 'success' | 'error' | 'info';
    message: string;
    timestamp: Date;
  }>>([]);

  const staffId = 'staff-demo-receptionist';

  /**
   * Add notification for demo feedback.
   */
  const addNotification = useCallback((type: 'success' | 'error' | 'info', message: string) => {
    const notification = {
      id: Date.now().toString(),
      type,
      message,
      timestamp: new Date()
    };
    
    setNotifications(prev => [notification, ...prev.slice(0, 4)]); // Keep last 5 notifications
    
    // Auto-remove after 5 seconds
    setTimeout(() => {
      setNotifications(prev => prev.filter(n => n.id !== notification.id));
    }, 5000);
  }, []);

  /**
   * Handle patient status updates with real services integration.
   */
  const handleStatusUpdate = useCallback(async (
    appointmentId: string,
    newStatus: AppointmentStatus,
    staffId: string,
    timestamp: Date,
    previousStatus: AppointmentStatus
  ) => {
    try {
      // Find appointment
      const appointment = appointments.find(apt => apt.id === appointmentId);
      if (!appointment) {
        throw new Error('Appointment not found');
      }

      // Update appointment status in state
      setAppointments(prev => 
        prev.map(apt => 
          apt.id === appointmentId 
            ? { ...apt, status: newStatus }
            : apt
        )
      );

      // Log to audit service
      await patientStatusAuditService.logPatientStatusChange({
        appointmentId,
        patientId: appointment.patientId,
        staffId,
        staffName: 'Fatima Oumarou (Réceptionniste)', // Demo staff name
        previousStatus,
        newStatus,
        timestamp,
        ipAddress: '192.168.1.100', // Demo IP
        userAgent: navigator.userAgent,
        clinicId: 'clinic-demo-niamey-001',
        smsNotificationSent: true,
        smsDeliveryStatus: 'sent'
      });

      // Show success notification
      const statusText = newStatus === AppointmentStatus.CHECKED_IN ? 
        (currentLanguage === 'hausa' ? 'ya zo' : 'est arrivé(e)') :
        (currentLanguage === 'hausa' ? 'bai zo ba' : 'était absent(e)');
      
      addNotification('success', 
        currentLanguage === 'hausa' ? 
          `An sabunta yanayin ${appointment.patientName} - ${statusText}` :
          `Statut mis à jour pour ${appointment.patientName} - ${statusText}`
      );

    } catch (error) {
      console.error('Status update failed:', error);
      addNotification('error', 
        currentLanguage === 'hausa' ? 
          'Kuskure wajen sabuntawa' : 
          'Erreur lors de la mise à jour'
      );
      throw error;
    }
  }, [appointments, currentLanguage, addNotification]);

  /**
   * Handle SMS trigger with real SMS service.
   */
  const handleSMSTrigger = useCallback(async (
    appointmentId: string,
    messageType: 'arrival_confirmation' | 'no_show_followup',
    language: 'hausa' | 'french'
  ) => {
    try {
      // Find appointment
      const appointment = appointments.find(apt => apt.id === appointmentId);
      if (!appointment) {
        throw new Error('Appointment not found');
      }

      // Send SMS
      const smsResult = await patientStatusSMSService.sendPatientStatusSMS({
        appointmentId,
        patientPhoneNumber: appointment.phoneNumber,
        patientName: appointment.patientName,
        clinicName: 'Centre de Santé SahaCare Niamey',
        appointmentTime: appointment.startTime.toLocaleTimeString('fr-FR', {
          hour: '2-digit',
          minute: '2-digit'
        }),
        appointmentDate: appointment.startTime.toLocaleDateString('fr-FR'),
        language,
        messageType
      });

      if (smsResult.success) {
        addNotification('success',
          currentLanguage === 'hausa' ? 
            `An aika saƙo zuwa ${appointment.patientName}` :
            `SMS envoyé à ${appointment.patientName}`
        );
      } else {
        throw new Error(smsResult.error || 'SMS delivery failed');
      }

    } catch (error) {
      console.error('SMS trigger failed:', error);
      addNotification('error',
        currentLanguage === 'hausa' ? 
          'Kuskure wajen aika saƙo' :
          'Erreur lors de l\'envoi SMS'
      );
      throw error;
    }
  }, [appointments, currentLanguage, addNotification]);

  /**
   * Handle appointment block click to open arrival modal.
   */
  const handleAppointmentClick = useCallback((appointment: typeof demoAppointments[0]) => {
    setSelectedAppointment(appointment);
    setIsModalOpen(true);
  }, []);

  /**
   * Close modal.
   */
  const handleCloseModal = useCallback(() => {
    setIsModalOpen(false);
    setSelectedAppointment(null);
  }, []);

  /**
   * Get appointment statistics.
   */
  const stats = {
    total: appointments.length,
    scheduled: appointments.filter(apt => apt.status === AppointmentStatus.SCHEDULED).length,
    checkedIn: appointments.filter(apt => apt.status === AppointmentStatus.CHECKED_IN).length,
    noShow: appointments.filter(apt => apt.status === AppointmentStatus.NO_SHOW).length
  };

  return (
    <div className="patient-arrival-demo min-h-screen bg-gray-50 p-4">
      {/* Header */}
      <div className="max-w-6xl mx-auto mb-8">
        <div className="bg-white rounded-lg shadow-sm p-6">
          <div className="flex items-center justify-between mb-4">
            <h1 className="text-2xl font-bold text-gray-900">
              📋 {currentLanguage === 'hausa' ? 'Gwajin Zuwan Majiyyaci' : 'Démonstration Arrivée Patients'}
            </h1>
            
            {/* Language Toggle */}
            <div className="flex items-center space-x-2">
              <span className="text-sm text-gray-600">
                {currentLanguage === 'hausa' ? 'Harshe:' : 'Langue:'}
              </span>
              <button
                onClick={() => setCurrentLanguage(prev => prev === 'hausa' ? 'french' : 'hausa')}
                className="px-3 py-1 bg-blue-100 text-blue-800 rounded border font-mono font-medium hover:bg-blue-200 transition-colors"
              >
                {currentLanguage === 'hausa' ? 'HA' : 'FR'}
              </button>
            </div>
          </div>

          {/* Statistics */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
            <div className="bg-blue-50 rounded-lg p-3 text-center">
              <div className="text-2xl font-bold text-blue-600">{stats.total}</div>
              <div className="text-sm text-blue-800">
                {currentLanguage === 'hausa' ? 'Jimla' : 'Total'}
              </div>
            </div>
            <div className="bg-orange-50 rounded-lg p-3 text-center">
              <div className="text-2xl font-bold text-orange-600">{stats.scheduled}</div>
              <div className="text-sm text-orange-800">
                {currentLanguage === 'hausa' ? 'An shirya' : 'Programmés'}
              </div>
            </div>
            <div className="bg-green-50 rounded-lg p-3 text-center">
              <div className="text-2xl font-bold text-green-600">{stats.checkedIn}</div>
              <div className="text-sm text-green-800">
                {currentLanguage === 'hausa' ? 'Sun zo' : 'Arrivés'}
              </div>
            </div>
            <div className="bg-red-50 rounded-lg p-3 text-center">
              <div className="text-2xl font-bold text-red-600">{stats.noShow}</div>
              <div className="text-sm text-red-800">
                {currentLanguage === 'hausa' ? 'Ba su zo ba' : 'Absents'}
              </div>
            </div>
          </div>

          {/* Instructions */}
          <div className="bg-blue-50 rounded-lg p-4">
            <h3 className="font-semibold text-blue-900 mb-2">
              {currentLanguage === 'hausa' ? '📖 Umarnin Amfani' : '📖 Instructions d\'utilisation'}
            </h3>
            <div className="text-sm text-blue-800 space-y-1">
              <p>
                {currentLanguage === 'hausa' ? 
                  '1. Danna kan appointment block don buɗe modal na sarrafa zuwan majiyyaci' :
                  '1. Cliquez sur un bloc de rendez-vous pour ouvrir le modal de gestion d\'arrivée'
                }
              </p>
              <p>
                {currentLanguage === 'hausa' ? 
                  '2. Amfani da manyan buttons na "YA ZO" ko "BAI ZO BA" don sabunta yanayi' :
                  '2. Utilisez les gros boutons "ARRIVÉ" ou "ABSENT" pour mettre à jour le statut'
                }
              </p>
              <p>
                {currentLanguage === 'hausa' ? 
                  '3. Ga "BAI ZO BA", za ka iya soke cikin daƙiƙa 10' :
                  '3. Pour "ABSENT", vous pouvez annuler dans les 10 secondes'
                }
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Appointments Grid */}
      <div className="max-w-6xl mx-auto mb-8">
        <div className="bg-white rounded-lg shadow-sm p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">
            {currentLanguage === 'hausa' ? 'Aluka na Yau' : 'Rendez-vous d\'Aujourd\'hui'}
          </h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {appointments.map((appointment) => (
              <AppointmentBlock
                key={appointment.id}
                appointment={{
                  ...appointment,
                  patientName: appointment.patientName,
                  service: appointment.service,
                  startTime: appointment.startTime,
                  endTime: appointment.endTime,
                  status: appointment.status as any,
                  language: appointment.language,
                  token: appointment.token
                }}
                onClick={() => handleAppointmentClick(appointment)}
                currentLanguage={currentLanguage}
              />
            ))}
          </div>
        </div>
      </div>

      {/* Notifications */}
      {notifications.length > 0 && (
        <div className="fixed top-4 right-4 z-40 space-y-2">
          {notifications.map((notification) => (
            <div
              key={notification.id}
              className={`px-4 py-3 rounded-lg shadow-lg max-w-sm ${
                notification.type === 'success' ? 'bg-green-100 text-green-800 border border-green-200' :
                notification.type === 'error' ? 'bg-red-100 text-red-800 border border-red-200' :
                'bg-blue-100 text-blue-800 border border-blue-200'
              }`}
            >
              <div className="flex items-center space-x-2">
                <span className="text-lg">
                  {notification.type === 'success' ? '✅' : 
                   notification.type === 'error' ? '❌' : 'ℹ️'}
                </span>
                <div>
                  <div className="text-sm font-medium">{notification.message}</div>
                  <div className="text-xs opacity-75">
                    {notification.timestamp.toLocaleTimeString('fr-FR')}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Patient Arrival Modal */}
      {selectedAppointment && (
        <PatientArrivalModal
          isOpen={isModalOpen}
          onClose={handleCloseModal}
          appointment={selectedAppointment}
          currentLanguage={currentLanguage}
          staffId={staffId}
          onStatusUpdate={handleStatusUpdate}
          onSMSTrigger={handleSMSTrigger}
        />
      )}

      {/* Demo Footer */}
      <div className="max-w-6xl mx-auto mt-8">
        <div className="bg-gray-100 rounded-lg p-4 text-center">
          <p className="text-sm text-gray-600">
            {currentLanguage === 'hausa' ? 
              '🚀 SahaCare Niger Healthcare Platform - Story 3.2: Patient Arrival Status Management' :
              '🚀 SahaCare Niger Healthcare Platform - Story 3.2: Gestion Statut Arrivée Patients'
            }
          </p>
        </div>
      </div>
    </div>
  );
};

export default PatientArrivalDemo;