import React, { useState, useEffect } from 'react';
import ModernNavigation from './components/ModernNavigation';
import ModernContainer from './components/ModernLayout';
import { ModernTypography, Heading, Text } from './components/ModernTypography';
import { Animation, ScrollAnimation } from './components/ModernAnimations';
import AppointmentDashboard from './components/AppointmentDashboard';
import CalendarView from './components/CalendarView';
import ServicePricingAdmin from './components/ServicePricingAdmin';
import CulturalSchedulingDashboard from './components/CulturalSchedulingDashboard';
import PrescriptionPharmacyIntegration from './components/PrescriptionPharmacyIntegration';
import NetworkStatusIndicator from './components/NetworkStatusIndicator';
import APIHealthDashboard from './components/APIHealthDashboard';
import WeekGlanceView from './components/WeekGlanceView';
import PatientSearchInterface from './components/PatientSearchInterface';
import SimpleUSSDInterface from './components/SimpleUSSDInterface';
import BilingualForm from './components/BilingualForm';
import MobileMoneyPayment from './components/MobileMoneyPayment';
import EmergencyPrintInterface from './components/EmergencyPrintInterface';
import AppointmentDetailsModal from './components/AppointmentDetailsModal';
import PatientRegistrationWizard from './components/PatientRegistrationWizard';
import DoctorScheduleManager from './components/DoctorScheduleManager';
import SimpleDoctorSchedule from './components/SimpleDoctorSchedule';
import AdminMenuManager from './components/AdminMenuManager';
import ModernCalendar from './components/ModernCalendar';
import ModernTopNavigation from './components/ModernTopNavigation';
import PharmacyManagementAdmin from './components/PharmacyManagementAdmin';
import UserManagementAdmin from './components/UserManagementAdmin';
import ClinicManagementAdmin from './components/ClinicManagementAdmin';

interface AppState {
  currentLanguage: 'hausa' | 'french';
  networkStatus: 'online' | 'offline' | 'slow';
  appointments: any[];
  selectedPatient: any | null;
}

const WorkingModernApp: React.FC = () => {
  const [appState, setAppState] = useState<AppState>({
    currentLanguage: 'french',
    networkStatus: 'online',
    appointments: [],
    selectedPatient: null,
  });

  const [currentView, setCurrentView] = useState<'dashboard' | 'patients' | 'ussd-test' | 'appointments' | 'calendar' | 'payments' | 'print' | 'schedule' | 'admin' | 'monitoring' | 'cultural' | 'providers' | 'emr' | 'prescriptions'>('dashboard');
  const [adminTab, setAdminTab] = useState<'menu' | 'pricing' | 'pharmacies' | 'clinics' | 'users' | 'staff' | 'system' | 'tabs' | 'settings'>('menu');

  // Mock appointments data
  useEffect(() => {
    const mockAppointments = [
      {
        id: '1',
        patientName: 'Aminatou Abdou',
        date: new Date(),
        time: '10:00',
        status: 'confirmed',
        service: 'Consultation générale',
        phone: '+227 1234 5678'
      },
      {
        id: '2', 
        patientName: 'Ibrahim Mahaman',
        date: new Date(),
        time: '11:30',
        status: 'pending',
        service: 'Vaccination',
        phone: '+227 2345 6789'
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

  const handlePatientSelect = (patient: any) => {
    setAppState(prev => ({ ...prev, selectedPatient: patient }));
  };

  const renderCurrentView = () => {
    switch (currentView) {
      case 'dashboard':
        return (
          <div className="space-y-6">
            <ScrollAnimation animation="slideUp" delay={200}>
              <WeekGlanceView
                appointments={appState.appointments}
                currentWeek={new Date()}
                onAppointmentClick={() => {}}
                onLanguageToggle={handleLanguageToggle}
                currentLanguage={appState.currentLanguage}
                networkStatus={appState.networkStatus}
                onEmergencyPrint={() => {}}
              />
            </ScrollAnimation>
          </div>
        );

      case 'patients':
        return (
          <ScrollAnimation animation="slideUp" delay={200}>
            <PatientSearchInterface
              currentLanguage={appState.currentLanguage}
              networkStatus={appState.networkStatus}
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
              onAppointmentUpdate={() => {}}
              onAppointmentCreate={() => {}}
              onAppointmentCancel={() => {}}
              onAppointmentReschedule={() => {}}
              userRole={'admin'}
            />
          </ScrollAnimation>
        );

      case 'calendar':
        return (
          <ScrollAnimation animation="slideUp" delay={200}>
            <ModernCalendar
              currentLanguage={appState.currentLanguage}
              events={appState.appointments.map(apt => ({
                id: apt.id,
                title: apt.service,
                date: apt.date.toISOString().split('T')[0],
                time: apt.time,
                duration: 60,
                type: 'appointment' as const,
                patientName: apt.patientName,
                description: `Patient: ${apt.patientName}`,
                location: 'Clinic',
                priority: apt.status === 'confirmed' ? 'high' as const : 'medium' as const
              }))}
              view="month"
              selectedDate={new Date().toISOString().split('T')[0]}
              onDateChange={() => {}}
              onEventClick={(event) => console.log('Event clicked:', event)}
              onEventCreate={(event) => console.log('Event created:', event)}
              showSearch={true}
              showFilters={true}
              showMiniCalendar={true}
              showEventModal={false}
            />
          </ScrollAnimation>
        );

      case 'payments':
        return (
          <ScrollAnimation animation="slideUp" delay={200}>
            <MobileMoneyPayment
              amount={5000}
              patientId="patient-123"
              appointmentId="apt-123"
              currentLanguage={appState.currentLanguage}
              onPaymentSuccess={() => {}}
              onPaymentError={() => {}}
            />
          </ScrollAnimation>
        );

      case 'admin':
        return (
          <div className="space-y-6">
            {/* Admin Navigation Tabs */}
            <ScrollAnimation animation="slideUp" delay={200}>
              <div className="bg-white rounded-lg shadow-md p-6">
                <div className="flex flex-wrap gap-2 border-b border-gray-200">
                  {[
                    { id: 'menu', label: appState.currentLanguage === 'hausa' ? 'Menu' : 'Menu' },
                    { id: 'users', label: appState.currentLanguage === 'hausa' ? 'Masu Amfani' : 'Utilisateurs' },
                    { id: 'clinics', label: appState.currentLanguage === 'hausa' ? 'Cibiyoyi' : 'Cliniques' },
                    { id: 'pharmacies', label: appState.currentLanguage === 'hausa' ? 'Magunguna' : 'Pharmacies' },
                    { id: 'pricing', label: appState.currentLanguage === 'hausa' ? 'Farashin' : 'Tarifs' },
                    { id: 'system', label: appState.currentLanguage === 'hausa' ? 'Tsari' : 'Système' }
                  ].map((tab) => (
                    <button
                      key={tab.id}
                      onClick={() => setAdminTab(tab.id as any)}
                      className={`px-4 py-2 font-medium text-sm rounded-t-lg transition-colors ${
                        adminTab === tab.id
                          ? 'text-blue-600 border-b-2 border-blue-600 bg-blue-50'
                          : 'text-gray-500 hover:text-gray-700 hover:bg-gray-50'
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>
              </div>
            </ScrollAnimation>

            {adminTab === 'menu' && (
              <ScrollAnimation animation="slideUp" delay={300}>
                <AdminMenuManager
                  currentLanguage={appState.currentLanguage}
                  userRole={'admin'}
                  onMenuUpdate={(navigationItems) => {
                    console.log('Navigation items updated:', navigationItems);
                  }}
                />
              </ScrollAnimation>
            )}

            {adminTab === 'pricing' && (
              <ScrollAnimation animation="slideUp" delay={300}>
                <ServicePricingAdmin
                  currentLanguage={appState.currentLanguage}
                  userRole={'admin'}
                  onPricingUpdate={() => {}}
                />
              </ScrollAnimation>
            )}
            
            {adminTab === 'users' && (
              <ScrollAnimation animation="slideUp" delay={300}>
                <UserManagementAdmin
                  currentLanguage={appState.currentLanguage}
                  userRole={'admin'}
                  currentUserId={'current-user-id'}
                  onUserUpdate={(user) => {
                    console.log('User updated:', user);
                  }}
                />
              </ScrollAnimation>
            )}

            {adminTab === 'clinics' && (
              <ScrollAnimation animation="slideUp" delay={300}>
                <ClinicManagementAdmin
                  currentLanguage={appState.currentLanguage}
                  userRole={'admin'}
                  onClinicUpdate={(clinic) => {
                    console.log('Clinic updated:', clinic);
                  }}
                />
              </ScrollAnimation>
            )}

            {adminTab === 'pharmacies' && (
              <ScrollAnimation animation="slideUp" delay={300}>
                <PharmacyManagementAdmin
                  currentLanguage={appState.currentLanguage}
                  userRole={'admin'}
                  onPharmacyUpdate={(pharmacy) => {
                    console.log('Pharmacy updated:', pharmacy);
                  }}
                />
              </ScrollAnimation>
            )}


            {adminTab === 'system' && (
              <ScrollAnimation animation="slideUp" delay={300}>
                <div className="bg-white rounded-lg shadow-md p-6">
                  <Heading level={2} className="text-gray-900 mb-6">
                    ⚙️ {appState.currentLanguage === 'hausa' ? 'Saitunan Tsari' : 'Paramètres Système'}
                  </Heading>
                  <div className="text-center py-12">
                    <Text color="gray-500">
                      {appState.currentLanguage === 'hausa' 
                        ? 'Saitunan tsarin zasu zo nan' 
                        : 'Les paramètres système seront disponibles ici'
                      }
                    </Text>
                  </div>
                </div>
              </ScrollAnimation>
            )}
          </div>
        );

      case 'prescriptions':
        return (
          <ScrollAnimation animation="slideUp" delay={200}>
            <PrescriptionPharmacyIntegration
              currentLanguage={appState.currentLanguage}
              userRole={'admin'}
              onPrescriptionCreate={() => {}}
              onPrescriptionUpdate={() => {}}
            />
          </ScrollAnimation>
        );

      case 'cultural':
        return (
          <ScrollAnimation animation="slideUp" delay={200}>
            <CulturalSchedulingDashboard
              currentLanguage={appState.currentLanguage}
              userRole={'admin'}
              onCulturalUpdate={() => {}}
            />
          </ScrollAnimation>
        );

      case 'monitoring':
        return (
          <div className="space-y-6">
            <ScrollAnimation animation="slideUp" delay={200}>
              <APIHealthDashboard />
            </ScrollAnimation>
            <ScrollAnimation animation="slideUp" delay={300}>
              <NetworkStatusIndicator 
                networkStatus={appState.networkStatus}
                currentLanguage={appState.currentLanguage}
              />
            </ScrollAnimation>
          </div>
        );

      case 'ussd-test':
        return (
          <ScrollAnimation animation="slideUp" delay={200}>
            <SimpleUSSDInterface
              currentLanguage={appState.currentLanguage}
              networkStatus={appState.networkStatus}
              onUSSDCommand={() => {}}
            />
          </ScrollAnimation>
        );

      default:
        return (
          <div className="bg-white rounded-lg shadow-md p-6">
            <Heading level={2} className="text-gray-900 mb-4">
              🚧 {appState.currentLanguage === 'hausa' ? 'Aikin Ana Gudanarwa' : 'Travail en Cours'}
            </Heading>
            <Text color="gray-600">
              {appState.currentLanguage === 'hausa' 
                ? 'Wannan shafin yana kan ci gaba' 
                : 'Cette page est en cours de développement'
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
        userRole={'admin'}
        onNavigationChange={setCurrentView}
        onLanguageToggle={handleLanguageToggle}
        networkStatus={appState.networkStatus}
      />

      {/* Main Content */}
      <main className="lg:ml-64 min-h-screen">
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
    </div>
  );
};

export default WorkingModernApp;