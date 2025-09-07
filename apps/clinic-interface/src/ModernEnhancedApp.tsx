import React, { useState, useEffect, useCallback } from 'react';
import ModernTopNavigation from './components/ModernTopNavigation';
import AdminMenuManager from './components/AdminMenuManager';
import ModernCalendar from './components/ModernCalendar';
import ModernNavigation from './components/ModernNavigation';
import ModernContainer from './components/ModernLayout';
import { Animation, ScrollAnimation } from './components/ModernAnimations';
import AppointmentDashboard from './components/AppointmentDashboard';
import CalendarView from './components/CalendarView';
import ServicePricingAdmin from './components/ServicePricingAdmin';
import PharmacyManagementAdmin from './components/PharmacyManagementAdmin';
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

// Navigation item interface for admin menu management
interface NavigationItem {
  id: string;
  icon: string;
  nameHa: string;
  nameFr: string;
  badge?: string | number;
  badgeColor?: string;
  submenu?: NavigationItem[];
  visible: boolean;
  order: number;
  permissions?: string[];
  category?: string;
}

// Calendar event interface for modern calendar
interface CalendarEvent {
  id: string;
  title: string;
  date: string;
  time: string;
  duration: number;
  type: 'appointment' | 'break' | 'meeting' | 'personal';
  priority: 'low' | 'medium' | 'high' | 'urgent';
  status: 'scheduled' | 'confirmed' | 'cancelled' | 'completed';
  patient?: {
    name: string;
    phone: string;
  };
  provider?: string;
  location?: string;
  description?: string;
  color?: string;
}

interface AppState {
  currentLanguage: 'hausa' | 'french';
  networkStatus: 'online' | 'offline' | 'slow';
  appointments: any[];
  selectedPatient: any | null;
  isDarkMode: boolean;
  sidebarOpen: boolean;
  notifications: number;
  calendarView: 'month' | 'week' | 'day';
}

const ModernEnhancedApp: React.FC = () => {
  const [appState, setAppState] = useState<AppState>({
    currentLanguage: 'french',
    networkStatus: 'online',
    appointments: [],
    selectedPatient: null,
    isDarkMode: false,
    sidebarOpen: false,
    notifications: 3,
    calendarView: 'month',
  });

  const [currentView, setCurrentView] = useState<string>('dashboard');
  const [adminTab, setAdminTab] = useState<'pricing' | 'pharmacies' | 'menu-management' | 'staff' | 'system' | 'tabs' | 'users' | 'settings'>('menu-management');
  const [menuItems, setMenuItems] = useState<NavigationItem[]>([]);
  const [calendarEvents, setCalendarEvents] = useState<CalendarEvent[]>([]);

  // Mock data initialization
  useEffect(() => {
    // Mock appointments data
    const mockAppointments = [
      {
        id: '1',
        patientName: 'Aminatou Abdou',
        date: new Date(),
        time: '10:00',
        status: 'confirmed',
        service: 'Consultation générale',
        phone: '+227 90 12 34 56'
      },
      {
        id: '2', 
        patientName: 'Ibrahim Mahaman',
        date: new Date(),
        time: '11:30',
        status: 'pending',
        service: 'Vaccination',
        phone: '+227 91 23 45 67'
      },
      {
        id: '3', 
        patientName: 'Hajiya Aisha',
        date: new Date(Date.now() + 86400000), // Tomorrow
        time: '09:00',
        status: 'scheduled',
        service: 'Suivi grossesse',
        phone: '+227 92 34 56 78'
      }
    ];

    // Mock calendar events
    const mockCalendarEvents: CalendarEvent[] = [
      {
        id: '1',
        title: 'Consultation Aminatou',
        date: new Date().toISOString().split('T')[0],
        time: '10:00',
        duration: 30,
        type: 'appointment',
        priority: 'medium',
        status: 'confirmed',
        patient: { name: 'Aminatou Abdou', phone: '+227 90 12 34 56' },
        provider: 'Dr. Sani',
        location: 'Salle 1',
        description: 'Consultation générale de routine'
      },
      {
        id: '2',
        title: 'Vaccination Ibrahim',
        date: new Date().toISOString().split('T')[0],
        time: '11:30',
        duration: 15,
        type: 'appointment',
        priority: 'high',
        status: 'scheduled',
        patient: { name: 'Ibrahim Mahaman', phone: '+227 91 23 45 67' },
        provider: 'Infirmière Fatima',
        location: 'Salle 2'
      },
      {
        id: '3',
        title: 'Réunion équipe',
        date: new Date().toISOString().split('T')[0],
        time: '14:00',
        duration: 60,
        type: 'meeting',
        priority: 'medium',
        status: 'scheduled',
        location: 'Salle de réunion',
        description: 'Réunion hebdomadaire de l\'équipe médicale'
      }
    ];

    setAppState(prev => ({ ...prev, appointments: mockAppointments }));
    setCalendarEvents(mockCalendarEvents);

    // Simulate network status changes
    const networkInterval = setInterval(() => {
      const statuses: ('online' | 'offline' | 'slow')[] = ['online', 'online', 'slow', 'online'];
      const randomStatus = statuses[Math.floor(Math.random() * statuses.length)];
      setAppState(prev => ({ ...prev, networkStatus: randomStatus }));
    }, 30000);

    return () => clearInterval(networkInterval);
  }, []);

  const handleLanguageToggle = useCallback(() => {
    setAppState(prev => ({
      ...prev,
      currentLanguage: prev.currentLanguage === 'hausa' ? 'french' : 'hausa'
    }));
  }, []);

  const handlePatientSelect = useCallback((patient: any) => {
    setAppState(prev => ({ ...prev, selectedPatient: patient }));
  }, []);

  const handleMenuToggle = useCallback(() => {
    setAppState(prev => ({ ...prev, sidebarOpen: !prev.sidebarOpen }));
  }, []);

  const handleThemeToggle = useCallback(() => {
    setAppState(prev => ({ ...prev, isDarkMode: !prev.isDarkMode }));
  }, []);

  const handleMenuUpdate = useCallback((newMenuItems: NavigationItem[]) => {
    setMenuItems(newMenuItems);
  }, []);

  const handleCalendarEventClick = useCallback((event: CalendarEvent) => {
    console.log('Event clicked:', event);
    // You can add modal or navigation logic here
  }, []);

  const handleCalendarDateClick = useCallback((date: Date) => {
    console.log('Date clicked:', date);
    // You can add appointment creation logic here
  }, []);

  const handleEventCreate = useCallback((date: Date, time?: string) => {
    console.log('Create event for:', date, time);
    // You can add event creation logic here
  }, []);

  const handleLogout = useCallback(() => {
    console.log('User logging out');
    // Add logout logic here
  }, []);

  const handleSettingsClick = useCallback(() => {
    setCurrentView('admin');
    setAdminTab('settings');
  }, []);

  const handleNotificationClick = useCallback(() => {
    console.log('Notifications clicked');
    // Add notification handling logic here
  }, []);

  const handleProfileClick = useCallback(() => {
    console.log('Profile clicked');
    // Add profile logic here
  }, []);

  const renderCurrentView = () => {
    switch (currentView) {
      case 'dashboard':
        return (
          <div className="space-y-6">
            <Animation type="fadeIn">
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
                <div className="lg:col-span-2">
                  <WeekGlanceView
                    appointments={appState.appointments}
                    currentWeek={new Date()}
                    onAppointmentClick={() => {}}
                    onLanguageToggle={handleLanguageToggle}
                    currentLanguage={appState.currentLanguage}
                    networkStatus={appState.networkStatus}
                    onEmergencyPrint={() => setCurrentView('print')}
                  />
                </div>
                <div className="space-y-4">
                  <NetworkStatusIndicator
                    networkStatus={appState.networkStatus}
                    currentLanguage={appState.currentLanguage}
                  />
                  <APIHealthDashboard
                    currentLanguage={appState.currentLanguage}
                  />
                </div>
              </div>
            </Animation>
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
              currentLanguage={appState.currentLanguage}
              appointments={appState.appointments}
              onAppointmentUpdate={() => {}}
            />
          </ScrollAnimation>
        );

      case 'calendar':
        return (
          <ScrollAnimation animation="slideUp" delay={200}>
            <ModernCalendar
              currentLanguage={appState.currentLanguage}
              events={calendarEvents}
              onEventClick={handleCalendarEventClick}
              onDateClick={handleCalendarDateClick}
              onEventCreate={handleEventCreate}
              view={appState.calendarView}
              onViewChange={(view) => setAppState(prev => ({ ...prev, calendarView: view }))}
            />
          </ScrollAnimation>
        );

      case 'schedule':
        return (
          <ScrollAnimation animation="slideUp" delay={200}>
            <SimpleDoctorSchedule
              currentLanguage={appState.currentLanguage}
              onScheduleUpdate={() => {}}
            />
          </ScrollAnimation>
        );

      case 'cultural':
        return (
          <ScrollAnimation animation="slideUp" delay={200}>
            <CulturalSchedulingDashboard
              currentLanguage={appState.currentLanguage}
              userRole="admin"
              onCulturalUpdate={() => {}}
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

      case 'prescriptions':
        return (
          <ScrollAnimation animation="slideUp" delay={200}>
            <PrescriptionPharmacyIntegration
              currentLanguage={appState.currentLanguage}
              patientId="patient-123"
            />
          </ScrollAnimation>
        );

      case 'emr':
        return (
          <ScrollAnimation animation="slideUp" delay={200}>
            <PatientSearchInterface
              currentLanguage={appState.currentLanguage}
              onPatientSelect={handlePatientSelect}
            />
          </ScrollAnimation>
        );

      case 'providers':
        return (
          <ScrollAnimation animation="slideUp" delay={200}>
            <div className="p-6 bg-white rounded-lg shadow-sm">
              <h2 className="text-2xl font-bold mb-4">
                {appState.currentLanguage === 'hausa' ? 'Hanyar Sadarwa' : 'Réseau de Soins'}
              </h2>
              <p className="text-gray-600">
                {appState.currentLanguage === 'hausa' 
                  ? 'Sarrafa hanyoyin sadarwa da sauran cibiyoyin kiwon lafiya'
                  : 'Gérer le réseau et les partenariats avec d\'autres établissements de santé'
                }
              </p>
            </div>
          </ScrollAnimation>
        );

      case 'print':
        return (
          <ScrollAnimation animation="slideUp" delay={200}>
            <EmergencyPrintInterface
              currentLanguage={appState.currentLanguage}
              onPrint={() => {}}
            />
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
          <ScrollAnimation animation="slideUp" delay={200}>
            <APIHealthDashboard
              currentLanguage={appState.currentLanguage}
            />
          </ScrollAnimation>
        );

      case 'admin':
        return (
          <ScrollAnimation animation="slideUp" delay={200}>
            <div className="space-y-6">
              {/* Admin Tab Navigation */}
              <div className="bg-white rounded-lg shadow-sm p-1">
                <div className="flex space-x-1">
                  {[
                    { key: 'menu-management', labelHa: 'Gudanar da Menu', labelFr: 'Gestion Menu' },
                    { key: 'pricing', labelHa: 'Farashin', labelFr: 'Tarifs' },
                    { key: 'pharmacies', labelHa: 'Kantunan Magani', labelFr: 'Pharmacies' },
                    { key: 'staff', labelHa: 'Ma\'aikata', labelFr: 'Personnel' },
                    { key: 'settings', labelHa: 'Saiti', labelFr: 'Paramètres' },
                  ].map((tab) => (
                    <button
                      key={tab.key}
                      onClick={() => setAdminTab(tab.key as any)}
                      className={`px-4 py-2 text-sm font-medium rounded-lg transition-colors ${
                        adminTab === tab.key
                          ? 'bg-blue-500 text-white'
                          : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
                      }`}
                    >
                      {appState.currentLanguage === 'hausa' ? tab.labelHa : tab.labelFr}
                    </button>
                  ))}
                </div>
              </div>

              {/* Admin Content */}
              {adminTab === 'menu-management' && (
                <AdminMenuManager
                  currentLanguage={appState.currentLanguage}
                  userRole="admin"
                  onMenuUpdate={handleMenuUpdate}
                />
              )}

              {adminTab === 'pricing' && (
                <ServicePricingAdmin
                  currentLanguage={appState.currentLanguage}
                  onPriceUpdate={() => {}}
                />
              )}

              {adminTab === 'pharmacies' && (
                <PharmacyManagementAdmin
                  currentLanguage={appState.currentLanguage}
                  onPharmacyUpdate={() => {}}
                />
              )}

              {(adminTab === 'staff' || adminTab === 'settings') && (
                <div className="p-6 bg-white rounded-lg shadow-sm">
                  <h2 className="text-2xl font-bold mb-4">
                    {adminTab === 'staff' 
                      ? (appState.currentLanguage === 'hausa' ? 'Gudanar da Ma\'aikata' : 'Gestion du Personnel')
                      : (appState.currentLanguage === 'hausa' ? 'Saiti na Tsarin' : 'Paramètres Système')
                    }
                  </h2>
                  <p className="text-gray-600">
                    {appState.currentLanguage === 'hausa' 
                      ? 'Wannan sashe yana ci gaba da haɓakawa'
                      : 'Cette section est en cours de développement'
                    }
                  </p>
                </div>
              )}
            </div>
          </ScrollAnimation>
        );

      default:
        return (
          <div className="p-6 bg-white rounded-lg shadow-sm">
            <h2 className="text-2xl font-bold mb-4">
              {appState.currentLanguage === 'hausa' ? 'Shafin ba a samu ba' : 'Page non trouvée'}
            </h2>
            <p className="text-gray-600">
              {appState.currentLanguage === 'hausa' 
                ? 'Shafin da kuke nema ba a samu ba'
                : 'La page que vous recherchez n\'existe pas'
              }
            </p>
          </div>
        );
    }
  };

  return (
    <div className={`min-h-screen transition-colors duration-300 ${
      appState.isDarkMode ? 'bg-gray-900' : 'bg-gray-50'
    }`}>
      {/* Modern Top Navigation */}
      <ModernTopNavigation
        currentLanguage={appState.currentLanguage}
        userRole="admin"
        userName="Dr. Ibrahim Sani"
        networkStatus={appState.networkStatus}
        notifications={appState.notifications}
        onMenuToggle={handleMenuToggle}
        onLanguageToggle={handleLanguageToggle}
        onLogout={handleLogout}
        onSettingsClick={handleSettingsClick}
        onNotificationClick={handleNotificationClick}
        onProfileClick={handleProfileClick}
        isDarkMode={appState.isDarkMode}
        onThemeToggle={handleThemeToggle}
      />

      <div className="flex">
        {/* Sidebar Navigation */}
        <ModernNavigation
          currentView={currentView}
          currentLanguage={appState.currentLanguage}
          userRole="admin"
          onNavigationChange={setCurrentView}
          onLanguageToggle={handleLanguageToggle}
          networkStatus={appState.networkStatus}
        />

        {/* Main Content */}
        <main className={`flex-1 transition-all duration-300 ${
          appState.sidebarOpen ? 'ml-64' : 'ml-0'
        } pt-6`}>
          <ModernContainer className="pb-8">
            {renderCurrentView()}
          </ModernContainer>
        </main>
      </div>

      {/* Overlay for mobile sidebar */}
      {appState.sidebarOpen && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 z-30 lg:hidden"
          onClick={handleMenuToggle}
        />
      )}
    </div>
  );
};

export default ModernEnhancedApp;