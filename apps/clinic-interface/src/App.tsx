import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { UserRole } from '@sahacare/shared-types';
import NetworkStatusIndicator from './components/NetworkStatusIndicator';
import APIHealthDashboard from './components/APIHealthDashboard';
import WeekGlanceView from './components/WeekGlanceView';
import PatientSearchInterface from './components/PatientSearchInterface';
import SimpleUSSDInterface from './components/SimpleUSSDInterface';
import BilingualForm from './components/BilingualForm';
import CalendarView from './components/CalendarView';
import MobileMoneyPayment from './components/MobileMoneyPayment';
import EmergencyPrintInterface from './components/EmergencyPrintInterface';
import AppointmentDetailsModal from './components/AppointmentDetailsModal';
import PatientRegistrationWizard from './components/PatientRegistrationWizard';
import DoctorScheduleManager from './components/DoctorScheduleManager';
import SimpleDoctorSchedule from './components/SimpleDoctorSchedule';
import AppointmentDashboard from './components/AppointmentDashboard';
import ServicePricingAdmin from './components/ServicePricingAdmin';
import CulturalSchedulingDashboard from './components/CulturalSchedulingDashboard';
import PatientManagementDashboard from './components/PatientManagementDashboard';
// import ProviderNetworkDirectory from './components/ProviderNetworkDirectory'; // Temporarily disabled due to compilation issues
import { getServicePrice, getServiceDisplayName } from './utils/servicePricing';
import './styles/PatientManagementDashboard.css';

interface AppState {
  currentLanguage: 'hausa' | 'french';
  networkStatus: 'online' | 'offline' | 'slow';
  offlineModeEnabled: boolean;
  appointments: any[];
  selectedPatient: any | null;
  userRole: UserRole;
}

const App: React.FC = () => {
  const [appState, setAppState] = useState<AppState>({
    currentLanguage: 'french', // Niger default
    networkStatus: 'online',
    offlineModeEnabled: false,
    appointments: [],
    selectedPatient: null,
    userRole: 'admin' // For demo purposes - in real app this would come from authentication
  });

  const [currentView, setCurrentView] = useState<'dashboard' | 'patients' | 'ussd-test' | 'appointments' | 'calendar' | 'payments' | 'print' | 'schedule' | 'admin' | 'monitoring' | 'cultural' | 'providers' | 'emr'>('dashboard');
  const [showAppointmentModal, setShowAppointmentModal] = useState(false);
  const [showPatientWizard, setShowPatientWizard] = useState(false);
  const [selectedAppointmentForModal, setSelectedAppointmentForModal] = useState<any>(null);
  const [selectedCalendarDate, setSelectedCalendarDate] = useState(new Date());
  const [showCalendarAppointmentForm, setShowCalendarAppointmentForm] = useState(false);
  const [selectedCalendarTime, setSelectedCalendarTime] = useState<Date | null>(null);
  const [customPricing, setCustomPricing] = useState<Record<string, number>>({});

  const handlePricingUpdate = (updatedPricing: Record<string, number>) => {
    setCustomPricing(updatedPricing);
    // Here you would typically save to backend/database
    console.log('Service pricing updated:', updatedPricing);
  };

  // Mock appointments data for Niger clinic
  useEffect(() => {
    const today = new Date();
    const mockAppointments = [
      {
        id: '1',
        patientName: 'Aisha Mamman',
        patientId: 'pt001',
        doctorName: 'Dr. Ibrahim Souley',
        doctorId: 'dr2',
        service: 'Consultation générale',
        startTime: new Date(today.getFullYear(), today.getMonth(), today.getDate(), 9, 0),
        endTime: new Date(today.getFullYear(), today.getMonth(), today.getDate(), 9, 30),
        status: 'confirmed',
        language: 'hausa',
        token: '1234',
        paymentStatus: 'pending',
        amount: getServicePrice('Consultation générale'),
        symptoms: 'Maux de tête, fièvre'
      },
      {
        id: '2',
        patientName: 'Ibrahim Moussa',
        patientId: 'pt002',
        doctorName: 'Dr. Ibrahim Souley',
        doctorId: 'dr2',
        service: 'Consultation pédiatrique',
        startTime: new Date(today.getFullYear(), today.getMonth(), today.getDate(), 10, 0),
        endTime: new Date(today.getFullYear(), today.getMonth(), today.getDate(), 10, 45),
        status: 'pending',
        language: 'hausa',
        token: '1235',
        paymentStatus: 'pending',
        amount: getServicePrice('Consultation pédiatrique'),
        familyProxy: {
          name: 'Fatima Souley',
          relationship: 'mère'
        }
      },
      {
        id: '3',
        patientName: 'Fatima Abdou',
        patientId: 'pt003',
        doctorName: 'Dr. Aisha Mamman',
        doctorId: 'dr1',
        service: 'Suivi de grossesse',
        startTime: new Date(today.getFullYear(), today.getMonth(), today.getDate(), 11, 30),
        endTime: new Date(today.getFullYear(), today.getMonth(), today.getDate(), 12, 0),
        status: 'confirmed',
        language: 'french',
        token: '1236',
        paymentStatus: 'paid',
        amount: getServicePrice('Suivi de grossesse')
      },
      {
        id: '4',
        patientName: 'Moussa Garba',
        patientId: 'pt004',
        doctorName: 'Dr. Fatima Abdou',
        doctorId: 'dr3',
        service: 'Vaccination',
        startTime: new Date(today.getFullYear(), today.getMonth(), today.getDate(), 14, 30),
        endTime: new Date(today.getFullYear(), today.getMonth(), today.getDate(), 15, 0),
        status: 'completed',
        language: 'hausa',
        token: '1237',
        paymentStatus: 'paid',
        amount: getServicePrice('Vaccination')
      },
      {
        id: '5',
        patientName: 'Zainab Ahmed',
        patientId: 'pt005',
        doctorName: 'Dr. Aisha Mamman',
        doctorId: 'dr1',
        service: 'Consultation de contrôle',
        startTime: new Date(today.getFullYear(), today.getMonth(), today.getDate(), 15, 30),
        endTime: new Date(today.getFullYear(), today.getMonth(), today.getDate(), 16, 0),
        status: 'in-progress',
        language: 'french',
        token: '1238',
        paymentStatus: 'pending',
        amount: getServicePrice('Consultation de contrôle')
      },
      {
        id: '6',
        patientName: 'Hassan Ali',
        patientId: 'pt006',
        doctorName: 'Dr. Ibrahim Souley',
        doctorId: 'dr2',
        service: 'Urgence mineure',
        startTime: new Date(today.getFullYear(), today.getMonth(), today.getDate(), 16, 0),
        endTime: new Date(today.getFullYear(), today.getMonth(), today.getDate(), 16, 30),
        status: 'cancelled',
        language: 'hausa',
        token: '1239',
        paymentStatus: 'failed',
        amount: getServicePrice('Urgence mineure'),
        notes: 'Patient n\'a pas pu venir'
      },
      {
        id: '7',
        patientName: 'Aminata Ibrahim',
        patientId: 'pt007',
        doctorName: 'Dr. Aisha Mamman',
        doctorId: 'dr1',
        service: 'Consultation cardiaque',
        startTime: new Date(today.getFullYear(), today.getMonth(), today.getDate(), 17, 0),
        endTime: new Date(today.getFullYear(), today.getMonth(), today.getDate(), 17, 30),
        status: 'confirmed',
        language: 'french',
        token: '1240',
        paymentStatus: 'paid',
        amount: getServicePrice('Consultation cardiaque')
      },
      {
        id: '8',
        patientName: 'Maman Sani',
        patientId: 'pt008',
        doctorName: 'Dr. Fatima Abdou',
        doctorId: 'dr3',
        service: 'Bilan de santé',
        startTime: new Date(today.getFullYear(), today.getMonth(), today.getDate(), 17, 30),
        endTime: new Date(today.getFullYear(), today.getMonth(), today.getDate(), 18, 0),
        status: 'pending',
        language: 'hausa',
        token: '1241',
        paymentStatus: 'pending',
        amount: getServicePrice('Bilan de santé')
      }
    ];
    
    setAppState(prev => ({ ...prev, appointments: mockAppointments }));
  }, []);

  const handleLanguageToggle = () => {
    setAppState(prev => ({
      ...prev,
      currentLanguage: prev.currentLanguage === 'hausa' ? 'french' : 'hausa'
    }));
  };

  const handleNetworkStatusChange = (status: 'online' | 'offline' | 'slow') => {
    setAppState(prev => ({ ...prev, networkStatus: status }));
  };

  const handleOfflineModeToggle = (enabled: boolean) => {
    setAppState(prev => ({ ...prev, offlineModeEnabled: enabled }));
  };

  const handleAppointmentClick = (appointmentOrId: string | any) => {
    const appointment = typeof appointmentOrId === 'string' 
      ? appState.appointments.find(apt => apt.id === appointmentOrId)
      : appointmentOrId;
    if (appointment) {
      // Convert appointment to the format expected by AppointmentDetailsModal
      const detailedAppointment = {
        id: appointment.id,
        patientInfo: {
          id: 'patient-' + appointment.id,
          name: appointment.patientName,
          phoneNumber: appointment.familyProxy?.name ? `Via: ${appointment.familyProxy.name}` : '+227 90 12 34 56',
          dateOfBirth: '1990-01-01',
          gender: 'female' as const,
          preferredLanguage: appointment.language as 'hausa' | 'french',
          isProxy: !!appointment.familyProxy,
          proxyRelation: appointment.familyProxy?.relationship,
          emergencyContact: appointment.familyProxy ? {
            name: appointment.familyProxy.name,
            phone: '+227 90 12 34 57',
            relationship: appointment.familyProxy.relationship
          } : undefined,
          allergies: ['Penicillin'],
          medicalHistory: ['Hypertension']
        },
        doctorName: 'Dr. Aisha Mamman',
        service: appointment.service,
        date: appointment.startTime.toISOString().split('T')[0],
        time: appointment.startTime.toTimeString().slice(0, 5),
        duration: 30,
        status: appointment.status,
        paymentStatus: 'pending' as const,
        amount: 2500,
        notes: `Token: ${appointment.token}`
      };
      setSelectedAppointmentForModal(detailedAppointment);
      setShowAppointmentModal(true);
    }
  };

  const handlePatientSelect = (patient: any) => {
    setAppState(prev => ({ ...prev, selectedPatient: patient }));
    console.log('Patient selected:', patient);
    // Navigate to appointment booking or patient details
  };

  const handleNewPatient = (patientData: any) => {
    setShowPatientWizard(true);
  };

  const handlePatientRegistrationComplete = (patientData: any) => {
    console.log('Patient registration completed:', patientData);
    setShowPatientWizard(false);
    // Add patient to system and potentially navigate to appointment booking
  };

  const handlePatientUpdate = async (updatedPatient: any) => {
    console.log('Patient updated:', updatedPatient);
    // Here you would typically make an API call to update the patient
    // For now, we'll just update the selected patient in state if it's the same patient
    if (appState.selectedPatient?.id === updatedPatient.id) {
      setAppState(prev => ({ ...prev, selectedPatient: updatedPatient }));
    }
    // In a real implementation, you'd refresh the patient list or update the cache
  };

  const handleAppointmentUpdate = (updatedAppointment: any) => {
    console.log('Appointment updated:', updatedAppointment);
    setAppState(prev => ({
      ...prev,
      appointments: prev.appointments.map(apt => 
        apt.id === updatedAppointment.id ? updatedAppointment : apt
      )
    }));
  };

  const handleAppointmentCreate = (appointmentData: any) => {
    console.log('New appointment created:', appointmentData);
    const serviceName = appointmentData.medicalService || 'Consultation générale';
    // Use custom pricing if available, otherwise use default
    const servicePrice = customPricing[serviceName] || getServicePrice(serviceName);
    
    const newAppointment = {
      id: Date.now().toString(),
      patientName: appointmentData.patientName || 'New Patient',
      service: serviceName,
      startTime: new Date(),
      endTime: new Date(Date.now() + 30 * 60 * 1000), // 30 minutes later
      status: 'pending',
      language: appointmentData.preferredLanguage || appState.currentLanguage,
      token: Math.floor(1000 + Math.random() * 9000).toString(),
      paymentStatus: 'pending',
      amount: servicePrice
    };
    
    setAppState(prev => ({
      ...prev,
      appointments: [...prev.appointments, newAppointment]
    }));
  };

  const handleAppointmentCancel = (appointmentId: string, reason: string) => {
    console.log('Appointment cancelled:', appointmentId, reason);
    setAppState(prev => ({
      ...prev,
      appointments: prev.appointments.map(apt =>
        apt.id === appointmentId ? { ...apt, status: 'cancelled' } : apt
      )
    }));
  };

  const handleAppointmentReschedule = (appointmentId: string, newDate: string, newTime: string) => {
    console.log('Appointment reschedule requested:', appointmentId, 'to', newDate, newTime);
    
    setAppState(prev => ({
      ...prev,
      appointments: prev.appointments.map(apt => {
        if (apt.id === appointmentId) {
          const newStartTime = new Date(`${newDate} ${newTime}`);
          const duration = apt.endTime.getTime() - apt.startTime.getTime();
          const newEndTime = new Date(newStartTime.getTime() + duration);
          
          return {
            ...apt,
            startTime: newStartTime,
            endTime: newEndTime
          };
        }
        return apt;
      })
    }));
    
    // Show success message via alert for now
    alert(appState.currentLanguage === 'hausa'
      ? `Aloka na ${appointmentId} an canza zuwa ${newDate} da ${newTime}`
      : `Rendez-vous ${appointmentId} reprogrammé pour le ${newDate} à ${newTime}`
    );
  };

  const handleEmergencyPrint = () => {
    console.log('Emergency print requested');
    // This will be connected to EmergencyPrintInterface in Phase 2
    alert(appState.currentLanguage === 'hausa' 
      ? 'Ana shirya yin buga...' 
      : 'Préparation de l\'impression...'
    );
  };

  return (
    <div className="app min-h-screen bg-gray-50">
      {/* Network Status - Always visible */}
      <NetworkStatusIndicator
        position="header"
        showDataUsage={true}
        currentLanguage={appState.currentLanguage}
        onOfflineModeToggle={handleOfflineModeToggle}
        offlineModeEnabled={appState.offlineModeEnabled}
        criticalOperation={currentView === 'patients'}
      />

      {/* Main Navigation */}
      <nav className="bg-white shadow-sm border-b border-gray-200 mt-16">
        <div className="max-w-7xl mx-auto px-2 sm:px-4 lg:px-6">
          <div className="flex justify-between h-16">
            {/* Navigation Tabs - Responsive Grid */}
            <div className="flex-1 flex overflow-x-auto scrollbar-hide">
              <div className="flex space-x-1 sm:space-x-2 min-w-max">
                <button
                  onClick={() => setCurrentView('dashboard')}
                  className={`inline-flex items-center px-2 sm:px-3 pt-1 text-xs sm:text-sm font-medium border-b-2 whitespace-nowrap ${
                    currentView === 'dashboard'
                      ? 'border-blue-500 text-blue-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
                >
                  📅 {appState.currentLanguage === 'hausa' ? 'Aloku' : 'Planning'}
                </button>
                
                <button
                  onClick={() => setCurrentView('patients')}
                  className={`inline-flex items-center px-2 sm:px-3 pt-1 text-xs sm:text-sm font-medium border-b-2 whitespace-nowrap ${
                    currentView === 'patients'
                      ? 'border-blue-500 text-blue-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
                >
                  👥 {appState.currentLanguage === 'hausa' ? 'Majiyyata' : 'Patients'}
                </button>

                <button
                  onClick={() => setCurrentView('appointments')}
                  className={`inline-flex items-center px-2 sm:px-3 pt-1 text-xs sm:text-sm font-medium border-b-2 whitespace-nowrap ${
                    currentView === 'appointments'
                      ? 'border-blue-500 text-blue-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
                >
                  📝 {appState.currentLanguage === 'hausa' ? 'RDV' : 'RDV'}
                </button>

                <button
                  onClick={() => setCurrentView('schedule')}
                  className={`inline-flex items-center px-2 sm:px-3 pt-1 text-xs sm:text-sm font-medium border-b-2 whitespace-nowrap ${
                    currentView === 'schedule'
                      ? 'border-blue-500 text-blue-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
                >
                  👨‍⚕️ {appState.currentLanguage === 'hausa' ? 'Likitoci' : 'Médecins'}
                </button>

                <button
                  onClick={() => setCurrentView('calendar')}
                  className={`inline-flex items-center px-2 sm:px-3 pt-1 text-xs sm:text-sm font-medium border-b-2 whitespace-nowrap ${
                    currentView === 'calendar'
                      ? 'border-blue-500 text-blue-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
                >
                  🌙 {appState.currentLanguage === 'hausa' ? 'Kalanda' : 'Calendrier'}
                </button>

                <button
                  onClick={() => setCurrentView('cultural')}
                  className={`inline-flex items-center px-2 sm:px-3 pt-1 text-xs sm:text-sm font-medium border-b-2 whitespace-nowrap ${
                    currentView === 'cultural'
                      ? 'border-blue-500 text-blue-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
                >
                  ☪️ {appState.currentLanguage === 'hausa' ? 'Al\'ada' : 'Culturel'}
                </button>

                <button
                  onClick={() => setCurrentView('payments')}
                  className={`inline-flex items-center px-2 sm:px-3 pt-1 text-xs sm:text-sm font-medium border-b-2 whitespace-nowrap ${
                    currentView === 'payments'
                      ? 'border-blue-500 text-blue-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
                >
                  💳 {appState.currentLanguage === 'hausa' ? 'Biyan' : 'Paiements'}
                </button>

                <button
                  onClick={() => setCurrentView('print')}
                  className={`inline-flex items-center px-2 sm:px-3 pt-1 text-xs sm:text-sm font-medium border-b-2 whitespace-nowrap ${
                    currentView === 'print'
                      ? 'border-blue-500 text-blue-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
                >
                  🖨️ {appState.currentLanguage === 'hausa' ? 'Buga' : 'Print'}
                </button>

                <button
                  onClick={() => setCurrentView('ussd-test')}
                  className={`inline-flex items-center px-2 sm:px-3 pt-1 text-xs sm:text-sm font-medium border-b-2 whitespace-nowrap ${
                    currentView === 'ussd-test'
                      ? 'border-blue-500 text-blue-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
                >
                  📱 USSD
                </button>

                <button
                  onClick={() => setCurrentView('monitoring')}
                  className={`inline-flex items-center px-2 sm:px-3 pt-1 text-xs sm:text-sm font-medium border-b-2 whitespace-nowrap ${
                    currentView === 'monitoring'
                      ? 'border-blue-500 text-blue-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
                >
                  📊 {appState.currentLanguage === 'hausa' ? 'Dubawar API' : 'Monitoring'}
                </button>

                <button
                  onClick={() => setCurrentView('providers')}
                  className={`inline-flex items-center px-2 sm:px-3 pt-1 text-xs sm:text-sm font-medium border-b-2 whitespace-nowrap ${
                    currentView === 'providers'
                      ? 'border-blue-500 text-blue-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
                >
                  🏥 {appState.currentLanguage === 'hausa' ? 'Cibiyoyi' : 'Réseau'}
                </button>

                <button
                  onClick={() => setCurrentView('emr')}
                  className={`inline-flex items-center px-2 sm:px-3 pt-1 text-xs sm:text-sm font-medium border-b-2 whitespace-nowrap ${
                    currentView === 'emr'
                      ? 'border-blue-500 text-blue-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
                >
                  📋 {appState.currentLanguage === 'hausa' ? 'Littafai' : 'EMR'}
                </button>

                <button
                  onClick={() => setCurrentView('admin')}
                  className={`inline-flex items-center px-2 sm:px-3 pt-1 text-xs sm:text-sm font-medium border-b-2 whitespace-nowrap ${
                    currentView === 'admin'
                      ? 'border-blue-500 text-blue-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
                >
                  ⚙️ {appState.currentLanguage === 'hausa' ? 'Gudanarwa' : 'Admin'}
                </button>
              </div>
            </div>

            {/* Header Actions - Compact */}
            <div className="hidden sm:flex items-center ml-4 space-x-4">
              <div className="flex items-center space-x-2">
                <span className="text-xs text-gray-500">Role:</span>
                <select
                  value={appState.userRole}
                  onChange={(e) => setAppState(prev => ({ 
                    ...prev, 
                    userRole: e.target.value as 'admin' | 'manager' | 'receptionist' | 'doctor' 
                  }))}
                  className="text-xs border border-gray-300 rounded px-2 py-1 bg-white"
                >
                  <option value="admin">Admin</option>
                  <option value="manager">Manager</option>
                  <option value="receptionist">Receptionist</option>
                  <option value="doctor">Doctor</option>
                </select>
              </div>
              <span className="text-xs text-gray-500">
                🇳🇪 {appState.currentLanguage === 'hausa' ? 'SahaCare' : 'SahaCare'} ✅
              </span>
            </div>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto py-6 px-4 sm:px-6 lg:px-8">
        {currentView === 'dashboard' && (
          <WeekGlanceView
            appointments={appState.appointments}
            currentWeek={new Date()}
            onAppointmentClick={handleAppointmentClick}
            onLanguageToggle={handleLanguageToggle}
            currentLanguage={appState.currentLanguage}
            networkStatus={appState.networkStatus}
            onEmergencyPrint={handleEmergencyPrint}
          />
        )}

        {currentView === 'patients' && (
          <PatientManagementDashboard
            currentLanguage={appState.currentLanguage}
            userRole={appState.userRole}
            onPatientSelect={handlePatientSelect}
          />
        )}

        {currentView === 'appointments' && (
          <AppointmentDashboard
            appointments={appState.appointments}
            currentLanguage={appState.currentLanguage}
            onAppointmentUpdate={handleAppointmentUpdate}
            onAppointmentCreate={handleAppointmentCreate}
            onAppointmentCancel={handleAppointmentCancel}
            onAppointmentReschedule={handleAppointmentReschedule}
            userRole="receptionist"
          />
        )}

        {currentView === 'calendar' && (
          <div className="space-y-6">
            <CalendarView
              appointments={appState.appointments}
              currentLanguage={appState.currentLanguage}
              selectedDate={selectedCalendarDate}
              onDateSelect={(date: Date) => {
                setSelectedCalendarDate(date);
                setShowCalendarAppointmentForm(false);
              }}
              onTimeSlotClick={(date: Date, hour: number) => {
                const appointmentTime = new Date(date);
                appointmentTime.setHours(hour, 0, 0, 0);
                
                // Prevent scheduling appointments in the past
                const now = new Date();
                if (appointmentTime < now) {
                  alert(appState.currentLanguage === 'hausa'
                    ? 'Ba za a iya ajiye aloka a baya ba'
                    : 'Impossible de programmer un rendez-vous dans le passé'
                  );
                  return;
                }
                
                setSelectedCalendarTime(appointmentTime);
                setShowCalendarAppointmentForm(true);
              }}
              onAppointmentClick={(appointment: any) => {
                handleAppointmentClick(appointment);
              }}
            />
            
            {/* Comprehensive Appointment Form - Same as RDV Tab */}
            {showCalendarAppointmentForm && selectedCalendarTime && (
              <div className="bg-white border border-gray-200 rounded-lg shadow-sm">
                <div className="bg-blue-50 border-b border-blue-200 p-4">
                  <h3 className="text-lg font-semibold text-gray-900 mb-1">
                    {appState.currentLanguage === 'hausa' ? 'Aloka Sabuwa' : 'Nouveau Rendez-vous'}
                  </h3>
                  <p className="text-sm text-gray-600">
                    {selectedCalendarTime.toLocaleString(appState.currentLanguage === 'hausa' ? 'ha-NE' : 'fr-FR')}
                  </p>
                </div>
                
                <div className="p-6">
                  <BilingualForm
                    currentLanguage={appState.currentLanguage}
                    onLanguageChange={() => {}}
                    onSubmit={(data: any) => {
                      const serviceName = data.medicalService || 'Consultation générale';
                      // Use custom pricing if available, otherwise use default
                      const servicePrice = customPricing[serviceName] || getServicePrice(serviceName);
                      
                      const newAppointment = {
                        id: Date.now().toString(),
                        patientName: data.patientName || 'Patient',
                        service: serviceName,
                        startTime: selectedCalendarTime,
                        endTime: new Date(selectedCalendarTime.getTime() + 30 * 60000),
                        status: 'pending' as const,
                        language: appState.currentLanguage,
                        paymentStatus: 'pending' as const,
                        amount: servicePrice,
                        token: Math.floor(1000 + Math.random() * 9000).toString()
                      };
                      
                      setAppState(prev => ({
                        ...prev,
                        appointments: [...prev.appointments, newAppointment]
                      }));
                      
                      setShowCalendarAppointmentForm(false);
                      setSelectedCalendarTime(null);
                      
                      alert(`${appState.currentLanguage === 'hausa'
                        ? 'Aloka an kirkira!'
                        : 'Rendez-vous créé!'} ${servicePrice} FCFA`
                      );
                    }}
                    networkStatus={appState.networkStatus}
                    formType="appointment-booking"
                  />
                  
                  <div className="mt-4">
                    <button
                      onClick={() => {
                        setShowCalendarAppointmentForm(false);
                        setSelectedCalendarTime(null);
                      }}
                      className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 font-medium transition-colors border border-gray-300"
                    >
                      {appState.currentLanguage === 'hausa' ? 'Soke' : 'Annuler'}
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {currentView === 'payments' && (
          <div className="space-y-6">
            <MobileMoneyPayment
              amount={2500}
              description="Consultation générale"
              patientInfo={{
                name: appState.selectedPatient?.name || 'Aisha Mamman',
                phoneNumber: appState.selectedPatient?.phone || '+227 90 12 34 56'
              }}
              currentLanguage={appState.currentLanguage}
              onPaymentSuccess={(transactionId: string) => {
                console.log('Payment completed:', transactionId);
                // Handle payment completion
              }}
              onPaymentFailure={(error) => {
                console.log('Payment failed:', error);
                setCurrentView('dashboard');
              }}
            />
          </div>
        )}

        {currentView === 'print' && (
          <div className="space-y-6">
            <EmergencyPrintInterface
              appointments={appState.appointments.map(apt => ({
                id: apt.id,
                patientName: apt.patientName,
                phoneNumber: apt.familyProxy ? `${apt.familyProxy.name} (${apt.familyProxy.relationship})` : 'N/A',
                time: apt.startTime.toTimeString().slice(0, 5),
                date: apt.startTime.toISOString().split('T')[0],
                type: 'consultation' as const,
                status: apt.status as any,
                notes: `${apt.service} - Token: ${apt.token}`,
                isProxy: !!apt.familyProxy,
                proxyRelation: apt.familyProxy?.relationship,
                paymentStatus: 'pending' as const,
                amount: 2500
              }))}
              currentLanguage={appState.currentLanguage}
              clinicName="Clinique SahaCare"
              clinicAddress="Avenue de l'Indépendance, Niamey, Niger"
              clinicPhone="+227 20 72 34 56"
              printDate={new Date()}
              emergencyMode={appState.networkStatus === 'offline'}
            />
          </div>
        )}

        {currentView === 'schedule' && (
          <div className="space-y-6">
            <SimpleDoctorSchedule
              currentLanguage={appState.currentLanguage}
              selectedDate={new Date()}
              onDateChange={(date) => {
                console.log('Date changed:', date);
                // Here you would typically update the selected date in state
              }}
              onScheduleUpdate={(doctorId, timeSlots) => {
                console.log('Schedule updated:', doctorId, timeSlots);
                // Here you would typically sync with the backend
              }}
              onAppointmentClick={(appointmentId) => {
                console.log('Appointment clicked:', appointmentId);
                // Navigate to appointment details or open modal
              }}
              onDoctorProfileClick={(doctorId) => {
                console.log('Doctor profile clicked:', doctorId);
                // Navigate to doctor profile or open modal
              }}
              userRole="admin"
            />
          </div>
        )}

        {currentView === 'ussd-test' && (
          <SimpleUSSDInterface
            currentLanguage={appState.currentLanguage}
          />
        )}

        {currentView === 'monitoring' && (
          <div className="space-y-6">
            <APIHealthDashboard
              currentLanguage={appState.currentLanguage}
            />
          </div>
        )}

        {currentView === 'cultural' && (
          <div className="space-y-6">
            <CulturalSchedulingDashboard
              selectedDate={selectedCalendarDate}
              region='niamey'
              language={appState.currentLanguage}
              permissions={{
                canViewPrayerTimes: true,
                canModifySettings: appState.userRole === 'admin',
                canViewInsights: true,
                canExportData: appState.userRole === 'admin' || appState.userRole === 'manager'
              }}
            />
          </div>
        )}

        {currentView === 'providers' && (
          <div className="space-y-6">
            <div className="bg-white rounded-lg shadow-md p-6">
              <h2 className="text-2xl font-bold text-gray-900 mb-4">
                🏥 Provider Network Directory
              </h2>
              <p className="text-gray-600 mb-4">
                {appState.currentLanguage === 'hausa' 
                  ? 'Tsarin haɗin cibiyoyin kiwon lafiya na Niger'
                  : 'Répertoire du réseau de prestataires de santé du Niger'
                }
              </p>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                  <h3 className="font-semibold text-blue-900 mb-2">
                    👨‍⚕️ {appState.currentLanguage === 'hausa' ? 'Likitoci' : 'Médecins'}
                  </h3>
                  <p className="text-sm text-blue-700">
                    {appState.currentLanguage === 'hausa' 
                      ? 'Bincika cibiyoyin likitoci'
                      : 'Recherche dans le réseau médical'
                    }
                  </p>
                </div>
                
                <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                  <h3 className="font-semibold text-green-900 mb-2">
                    🔄 {appState.currentLanguage === 'hausa' ? 'Turawa Majiyyata' : 'Références'}
                  </h3>
                  <p className="text-sm text-green-700">
                    {appState.currentLanguage === 'hausa' 
                      ? 'Tura majiyyata zuwa wani cibiya'
                      : 'Système de références entre établissements'
                    }
                  </p>
                </div>
                
                <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
                  <h3 className="font-semibold text-purple-900 mb-2">
                    📊 {appState.currentLanguage === 'hausa' ? 'Kididdigar Cibiya' : 'Statistiques'}
                  </h3>
                  <p className="text-sm text-purple-700">
                    {appState.currentLanguage === 'hausa' 
                      ? 'Kididdigar cibiyoyin lafiya'
                      : 'Statistiques du réseau de santé'
                    }
                  </p>
                </div>
              </div>
              
              <div className="mt-6 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
                <h4 className="font-semibold text-yellow-900 mb-2">
                  🔧 {appState.currentLanguage === 'hausa' ? 'Ana Gyarawa' : 'En Développement'}
                </h4>
                <p className="text-sm text-yellow-800">
                  {appState.currentLanguage === 'hausa' 
                    ? '⚡ Ana shirya cikakken tsarin haɗin cibiyoyin kiwon lafiya...'
                    : '⚡ Système de réseau de prestataires complet en préparation...'
                  }
                </p>
              </div>
            </div>
          </div>
        )}

        {currentView === 'emr' && (
          <div className="space-y-6">
            <div className="bg-white rounded-lg shadow-md p-6">
              <h2 className="text-2xl font-bold text-gray-900 mb-4">
                📋 Electronic Medical Records (EMR)
              </h2>
              <p className="text-gray-600 mb-4">
                {appState.currentLanguage === 'hausa' 
                  ? 'Tsarin sarrafa littattafan lafiya na dijital don Nijar'
                  : 'Système de gestion des dossiers médicaux électroniques pour le Niger'
                }
              </p>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                  <h3 className="font-semibold text-blue-900 mb-2">
                    📋 {appState.currentLanguage === 'hausa' ? 'Littattafan Likita' : 'Dossiers Médicaux'}
                  </h3>
                  <p className="text-sm text-blue-700">
                    {appState.currentLanguage === 'hausa' 
                      ? 'Sarrafa littattafan lafiya masu aminci'
                      : 'Gestion sécurisée des dossiers de santé'
                    }
                  </p>
                </div>
                
                <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                  <h3 className="font-semibold text-green-900 mb-2">
                    💓 {appState.currentLanguage === 'hausa' ? 'Alamun Rai' : 'Signes Vitaux'}
                  </h3>
                  <p className="text-sm text-green-700">
                    {appState.currentLanguage === 'hausa' 
                      ? 'Bincike alamun rayuwar majiyyaci'
                      : 'Suivi des signes vitaux des patients'
                    }
                  </p>
                </div>
                
                <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
                  <h3 className="font-semibold text-purple-900 mb-2">
                    🔒 {appState.currentLanguage === 'hausa' ? 'Tsaro da Daidaito' : 'Sécurité & Conformité'}
                  </h3>
                  <p className="text-sm text-purple-700">
                    {appState.currentLanguage === 'hausa' 
                      ? 'Bin dokokin kiwon lafiya na Nijar'
                      : 'Conformité aux lois sanitaires du Niger'
                    }
                  </p>
                </div>
              </div>
              
              <div className="mt-6 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
                <h4 className="font-semibold text-yellow-900 mb-2">
                  🌍 {appState.currentLanguage === 'hausa' ? 'Daidaitawar Al\'ada' : 'Adaptation Culturelle'}
                </h4>
                <ul className="text-sm text-yellow-800 space-y-1">
                  <li>• {appState.currentLanguage === 'hausa' ? 'Harsuna biyu (Hausa/Faransanci)' : 'Support bilingue (Hausa/Français)'}</li>
                  <li>• {appState.currentLanguage === 'hausa' ? 'Daidaitawar lokacin salla' : 'Accommodation des heures de prière'}</li>
                  <li>• {appState.currentLanguage === 'hausa' ? 'Haɗa maganin gargajiya' : 'Intégration médecine traditionnelle'}</li>
                  <li>• {appState.currentLanguage === 'hausa' ? 'Kiyaye asirin majiyyaci' : 'Protection de la vie privée des patients'}</li>
                </ul>
              </div>
              
              <div className="mt-6 flex justify-center">
                <span className="text-sm text-gray-500">
                  {appState.currentLanguage === 'hausa' 
                    ? '⚡ Ana shirya cikakken tsarin EMR...'
                    : '⚡ Système EMR complet en préparation...'
                  }
                </span>
              </div>
            </div>
          </div>
        )}

        {currentView === 'admin' && (
          <div className="space-y-6">
            <ServicePricingAdmin
              currentLanguage={appState.currentLanguage}
              userRole={appState.userRole}
              onPricingUpdate={handlePricingUpdate}
            />
          </div>
        )}
      </main>

      {/* Cultural Footer */}
      <footer className="bg-white border-t border-gray-200 mt-12">
        <div className="max-w-7xl mx-auto py-4 px-4 sm:px-6 lg:px-8">
          <div className="text-center text-sm text-gray-500">
            <p>
              {appState.currentLanguage === 'hausa'
                ? '🇳🇪 SahaCare - Tsarin kiwon lafiya na Niger'
                : '🇳🇪 SahaCare - Système de santé du Niger'
              }
            </p>
            <p className="mt-1">
              {appState.currentLanguage === 'hausa'
                ? 'Yana aiki da yanar gizon 2G kuma yana mutunta al\'adun Musulunci'
                : 'Optimisé pour les réseaux 2G et respectueux de la culture islamique'
              }
            </p>
          </div>
        </div>
      </footer>

      {/* Modals */}
      <AppointmentDetailsModal
        appointment={selectedAppointmentForModal}
        isOpen={showAppointmentModal}
        onClose={() => {
          setShowAppointmentModal(false);
          setSelectedAppointmentForModal(null);
        }}
        onUpdate={(updatedAppointment) => {
          console.log('Appointment updated:', updatedAppointment);
          setShowAppointmentModal(false);
        }}
        onReschedule={handleAppointmentReschedule}
        onCancel={(appointmentId, reason) => {
          handleAppointmentCancel(appointmentId, reason);
          setShowAppointmentModal(false);
        }}
        currentLanguage={appState.currentLanguage}
        userRole="doctor"
      />

      <PatientRegistrationWizard
        isOpen={showPatientWizard}
        onClose={() => setShowPatientWizard(false)}
        onComplete={handlePatientRegistrationComplete}
        currentLanguage={appState.currentLanguage}
      />
    </div>
  );
};

export default App;