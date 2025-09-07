import React, { useState, useEffect } from 'react';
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
import PharmacyManagementAdmin from './components/PharmacyManagementAdmin';
import CulturalSchedulingDashboard from './components/CulturalSchedulingDashboard';
import PatientManagementDashboard from './components/PatientManagementDashboard';
import PrescriptionPharmacyIntegration from './components/PrescriptionPharmacyIntegration';
import { getServicePrice, getServiceDisplayName } from './utils/servicePricing';
import { useBackendIntegration } from './hooks/useBackendIntegration';
import BackendStatusIndicator from './components/BackendStatusIndicator';
import ModernNavigation from './components/ModernNavigation';
import ModernContainer from './components/ModernLayout';
import { ModernTypography, Heading, Text } from './components/ModernTypography';
import { Animation, ScrollAnimation } from './components/ModernAnimations';
import './styles/PatientManagementDashboard.css';

interface AppState {
  currentLanguage: 'hausa' | 'french';
  networkStatus: 'online' | 'offline' | 'slow';
  offlineModeEnabled: boolean;
  appointments: any[];
  selectedPatient: any | null;
  userRole: UserRole;
}

const ModernApp: React.FC = () => {
  // Initialize backend integration
  const backendIntegration = useBackendIntegration();
  
  const [appState, setAppState] = useState<AppState>({
    currentLanguage: 'french', // Niger default
    networkStatus: 'online',
    offlineModeEnabled: false,
    appointments: [],
    selectedPatient: null,
    userRole: 'admin' // For demo purposes - in real app this would come from authentication
  });

  const [currentView, setCurrentView] = useState<'dashboard' | 'patients' | 'ussd-test' | 'appointments' | 'calendar' | 'payments' | 'print' | 'schedule' | 'admin' | 'monitoring' | 'cultural' | 'providers' | 'emr' | 'prescriptions'>('dashboard');
  const [adminTab, setAdminTab] = useState<'pricing' | 'pharmacies' | 'staff' | 'system' | 'tabs' | 'users' | 'settings'>('pricing');
  const [showAppointmentModal, setShowAppointmentModal] = useState(false);
  const [showPatientWizard, setShowPatientWizard] = useState(false);
  const [selectedAppointmentForModal, setSelectedAppointmentForModal] = useState<any>(null);
  const [selectedCalendarDate, setSelectedCalendarDate] = useState(new Date());
  const [showCalendarAppointmentForm, setShowCalendarAppointmentForm] = useState(false);
  const [selectedCalendarTime, setSelectedCalendarTime] = useState<Date | null>(null);
  const [customPricing, setCustomPricing] = useState<Record<string, number>>({});

  const handlePricingUpdate = (updatedPricing: Record<string, number>) => {
    setCustomPricing(updatedPricing);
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
  };

  const handleNewPatient = (patientData: any) => {
    setShowPatientWizard(true);
  };

  const handlePatientRegistrationComplete = (patientData: any) => {
    console.log('Patient registration completed:', patientData);
    setShowPatientWizard(false);
  };

  const handlePatientUpdate = async (updatedPatient: any) => {
    console.log('Patient updated:', updatedPatient);
    if (appState.selectedPatient?.id === updatedPatient.id) {
      setAppState(prev => ({ ...prev, selectedPatient: updatedPatient }));
    }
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
    const servicePrice = customPricing[serviceName] || getServicePrice(serviceName);
    
    const newAppointment = {
      id: Date.now().toString(),
      patientName: appointmentData.patientName || 'New Patient',
      service: serviceName,
      startTime: new Date(),
      endTime: new Date(Date.now() + 30 * 60 * 1000),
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
    
    alert(appState.currentLanguage === 'hausa'
      ? `Aloka na ${appointmentId} an canza zuwa ${newDate} da ${newTime}`
      : `Rendez-vous ${appointmentId} reprogrammé pour le ${newDate} à ${newTime}`
    );
  };

  const handleEmergencyPrint = () => {
    console.log('Emergency print requested');
    alert(appState.currentLanguage === 'hausa' 
      ? 'Ana shirya yin buga...' 
      : 'Préparation de l\'impression...'
    );
  };

  const renderCurrentView = () => {
    switch (currentView) {
      case 'dashboard':
        return (
          <ScrollAnimation animation="slideUp" delay={200}>
            <WeekGlanceView
              appointments={appState.appointments}
              currentWeek={new Date()}
              onAppointmentClick={handleAppointmentClick}
              onLanguageToggle={handleLanguageToggle}
              currentLanguage={appState.currentLanguage}
              networkStatus={appState.networkStatus}
              onEmergencyPrint={handleEmergencyPrint}
            />
          </ScrollAnimation>
        );

      case 'patients':
        return (
          <ScrollAnimation animation="slideUp" delay={200}>
            <PatientManagementDashboard
              currentLanguage={appState.currentLanguage}
              userRole={appState.userRole}
              onPatientSelect={handlePatientSelect}
            />
          </ScrollAnimation>
        );

      case 'appointments':
        return (
          <ScrollAnimation animation="slideUp" delay={200}>
            <AppointmentDashboard
              appointments={appState.appointments}
              currentLanguage={appState.currentLanguage}
              onAppointmentUpdate={handleAppointmentUpdate}
              onAppointmentCreate={handleAppointmentCreate}
              onAppointmentCancel={handleAppointmentCancel}
              onAppointmentReschedule={handleAppointmentReschedule}
              userRole={appState.userRole}
            />
          </ScrollAnimation>
        );

      case 'calendar':
        return (
          <div className="space-y-6">
            <ScrollAnimation animation="slideUp" delay={200}>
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
            </ScrollAnimation>
            
            {showCalendarAppointmentForm && selectedCalendarTime && (
              <ScrollAnimation animation="scaleIn" delay={300}>
                <div className="bg-white border border-gray-200 rounded-lg shadow-sm">
                  <div className="bg-blue-50 border-b border-blue-200 p-4">
                    <Heading level={3} className="text-blue-900 mb-1">
                      {appState.currentLanguage === 'hausa' ? 'Aloka Sabuwa' : 'Nouveau Rendez-vous'}
                    </Heading>
                    <Text color="gray-600" size="sm">
                      {selectedCalendarTime.toLocaleString(appState.currentLanguage === 'hausa' ? 'ha-NE' : 'fr-FR')}
                    </Text>
                  </div>
                  
                  <div className="p-6">
                    <BilingualForm
                      currentLanguage={appState.currentLanguage}
                      onLanguageChange={() => {}}
                      onSubmit={(data: any) => {
                        const serviceName = data.medicalService || 'Consultation générale';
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
              </ScrollAnimation>
            )}
          </div>
        );

      case 'payments':
        return (
          <ScrollAnimation animation="slideUp" delay={200}>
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
                }}
                onPaymentFailure={(error) => {
                  console.log('Payment failed:', error);
                  setCurrentView('dashboard');
                }}
              />
            </div>
          </ScrollAnimation>
        );

      case 'print':
        return (
          <ScrollAnimation animation="slideUp" delay={200}>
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
          </ScrollAnimation>
        );

      case 'schedule':
        return (
          <ScrollAnimation animation="slideUp" delay={200}>
            <div className="space-y-6">
              <SimpleDoctorSchedule
                currentLanguage={appState.currentLanguage}
                selectedDate={new Date()}
                onDateChange={(date) => {
                  console.log('Date changed:', date);
                }}
                onScheduleUpdate={(doctorId, timeSlots) => {
                  console.log('Schedule updated:', doctorId, timeSlots);
                }}
                onAppointmentClick={(appointmentId) => {
                  console.log('Appointment clicked:', appointmentId);
                }}
                onDoctorProfileClick={(doctorId) => {
                  console.log('Doctor profile clicked:', doctorId);
                }}
                userRole="admin"
              />
            </div>
          </ScrollAnimation>
        );

      case 'ussd-test':
        return (
          <ScrollAnimation animation="slideUp" delay={200}>
            <SimpleUSSDInterface
              currentLanguage={appState.currentLanguage}
            />
          </ScrollAnimation>
        );

      case 'monitoring':
        return (
          <div className="space-y-6">
            <ScrollAnimation animation="slideUp" delay={200}>
              <BackendStatusIndicator 
                currentLanguage={appState.currentLanguage}
                showDetails={true}
              />
            </ScrollAnimation>
            
            <ScrollAnimation animation="slideUp" delay={300}>
              <APIHealthDashboard
                currentLanguage={appState.currentLanguage}
              />
            </ScrollAnimation>
          </div>
        );

      case 'cultural':
        return (
          <ScrollAnimation animation="slideUp" delay={200}>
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
          </ScrollAnimation>
        );

      case 'providers':
        return (
          <ScrollAnimation animation="slideUp" delay={200}>
            <div className="space-y-6">
              <div className="p-6 bg-white rounded-lg shadow">
                <Heading level={2} className="mb-4">🏥 Provider Network Directory</Heading>
                <Text color="gray-600">Provider network temporarily disabled due to import issues.</Text>
              </div>
            </div>
          </ScrollAnimation>
        );

      case 'emr':
        return (
          <ScrollAnimation animation="slideUp" delay={200}>
            <div className="space-y-6">
              <div className="p-6 bg-white rounded-lg shadow">
                <Heading level={2} className="mb-4">📋 Electronic Medical Records</Heading>
                <Text color="gray-600">EMR system temporarily disabled due to import issues.</Text>
              </div>
            </div>
          </ScrollAnimation>
        );

      case 'prescriptions':
        return (
          <ScrollAnimation animation="slideUp" delay={200}>
            <div className="space-y-6">
              <PrescriptionPharmacyIntegration
                currentUserId="demo_user_001"
                currentFacilityId="demo_facility_001"
                userRole={appState.userRole === 'admin' ? 'doctor' : 'doctor'}
                language={appState.currentLanguage === 'hausa' ? 'hausa' : 'french'}
              />
            </div>
          </ScrollAnimation>
        );

      case 'admin':
        return (
          <div className="space-y-6">
            <ScrollAnimation animation="slideUp" delay={200}>
              <div className="bg-white rounded-lg shadow-md p-6">
                <Heading level={1} className="text-gray-900 mb-6">
                  ⚙️ {appState.currentLanguage === 'hausa' ? 'Gudanarwar Tsarin' : 'Administration Système'}
                </Heading>
                
                <div className="border-b border-gray-200 mb-6">
                  <nav className="-mb-px flex flex-wrap gap-x-8 gap-y-2">
                    {[
                      { id: 'pricing', icon: '💰', nameHa: 'Farashin Sabis', nameFr: 'Tarification Services' },
                      { id: 'pharmacies', icon: '🏥', nameHa: 'Sarrafa Shaguna', nameFr: 'Gestion Pharmacies' },
                      { id: 'staff', icon: '👥', nameHa: 'Sarrafa Ma\'aikatan', nameFr: 'Gestion Personnel' },
                      { id: 'system', icon: '⚙️', nameHa: 'Tsarin Saiti', nameFr: 'Paramètres Système' },
                      { id: 'tabs', icon: '📋', nameHa: 'Sarrafa Shafuka', nameFr: 'Gestion Onglets' },
                      { id: 'users', icon: '🔐', nameHa: 'Sarrafa Masu Amfani', nameFr: 'Gestion Utilisateurs' },
                      { id: 'settings', icon: '🛠️', nameHa: 'Saiti na Gaba Daya', nameFr: 'Configuration Globale' }
                    ].map((tab) => (
                      <button
                        key={tab.id}
                        onClick={() => setAdminTab(tab.id as any)}
                        className={`whitespace-nowrap py-2 px-1 border-b-2 font-medium text-sm ${
                          adminTab === tab.id
                            ? 'border-blue-500 text-blue-600'
                            : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                        }`}
                      >
                        {tab.icon} {appState.currentLanguage === 'hausa' ? tab.nameHa : tab.nameFr}
                      </button>
                    ))}
                  </nav>
                </div>
              </div>
            </ScrollAnimation>

            {adminTab === 'pricing' && (
              <ScrollAnimation animation="slideUp" delay={300}>
                <ServicePricingAdmin
                  currentLanguage={appState.currentLanguage}
                  userRole={appState.userRole}
                  onPricingUpdate={handlePricingUpdate}
                />
              </ScrollAnimation>
            )}
            
            {adminTab === 'pharmacies' && (
              <ScrollAnimation animation="slideUp" delay={300}>
                <PharmacyManagementAdmin
                  currentLanguage={appState.currentLanguage}
                  userRole={appState.userRole}
                />
              </ScrollAnimation>
            )}

            {adminTab === 'staff' && (
              <ScrollAnimation animation="slideUp" delay={300}>
                <div className="space-y-6">
                  <div className="bg-white rounded-lg shadow-md p-6">
                    <Heading level={2} className="text-gray-900 mb-6">
                      👥 {appState.currentLanguage === 'hausa' ? 'Sarrafa Ma\'aikatan' : 'Gestion du Personnel'}
                    </Heading>
                    
                    <div className="text-center py-12">
                      <Text color="gray-500" size="lg">
                        {appState.currentLanguage === 'hausa' 
                          ? 'Sarrafa ma\'aikatan za ta zo nan' 
                          : 'La gestion du personnel sera disponible ici'
                        }
                      </Text>
                    </div>
                  </div>
                </div>
              </ScrollAnimation>
            )}

            {adminTab === 'system' && (
              <ScrollAnimation animation="slideUp" delay={300}>
                <div className="space-y-6">
                  <div className="bg-white rounded-lg shadow-md p-6">
                    <Heading level={2} className="text-gray-900 mb-6">
                      ⚙️ {appState.currentLanguage === 'hausa' ? 'Tsarin Saiti' : 'Paramètres Système'}
                    </Heading>
                    
                    <div className="text-center py-12">
                      <Text color="gray-500" size="lg">
                        {appState.currentLanguage === 'hausa' 
                          ? 'Saitunan tsarin za su zo nan' 
                          : 'Les paramètres système seront disponibles ici'
                        }
                      </Text>
                    </div>
                  </div>
                </div>
              </ScrollAnimation>
            )}
          </div>
        );

      default:
        return (
          <div className="text-center py-12">
            <Heading level={2} className="text-gray-900 mb-4">
              {appState.currentLanguage === 'hausa' ? 'Ana Aiki' : 'En Construction'}
            </Heading>
            <Text color="gray-600">
              {appState.currentLanguage === 'hausa' 
                ? 'Wannan sashin yana kan ci gaba da aiki' 
                : 'Cette section est en cours de développement'
              }
            </Text>
          </div>
        );
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Modern Navigation */}
      <ModernNavigation
        currentView={currentView}
        currentLanguage={appState.currentLanguage}
        userRole={appState.userRole}
        onNavigationChange={setCurrentView}
        onLanguageToggle={handleLanguageToggle}
        networkStatus={appState.networkStatus}
      />

      {/* Network Status - Always visible */}
      <div className="fixed top-16 left-0 right-0 z-30 bg-white border-b border-gray-200">
        <NetworkStatusIndicator
          position="header"
          showDataUsage={true}
          currentLanguage={appState.currentLanguage}
          onOfflineModeToggle={handleOfflineModeToggle}
          offlineModeEnabled={appState.offlineModeEnabled}
          criticalOperation={currentView === 'patients'}
        />
      </div>

      {/* Main Content */}
      <main className="pt-32">
        <ModernContainer>
          <Animation type="fadeIn" duration={500}>
            {renderCurrentView()}
          </Animation>
        </ModernContainer>
      </main>

      {/* Cultural Footer */}
      <footer className="bg-white border-t border-gray-200 mt-12">
        <ModernContainer>
          <div className="py-8 text-center">
            <Text color="gray-600" weight="medium">
              {appState.currentLanguage === 'hausa'
                ? '🇳🇪 SahaCare - Tsarin kiwon lafiya na Niger'
                : '🇳🇪 SahaCare - Système de santé du Niger'
              }
            </Text>
            <Text color="gray-500" size="sm" className="mt-2">
              {appState.currentLanguage === 'hausa'
                ? 'Yana aiki da yanar gizon 2G kuma yana mutunta al\'adun Musulunci'
                : 'Optimisé pour les réseaux 2G et respectueux de la culture islamique'
              }
            </Text>
          </div>
        </ModernContainer>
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

export default ModernApp;