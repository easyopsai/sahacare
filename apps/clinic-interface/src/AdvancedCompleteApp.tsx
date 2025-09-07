import React, { useState, useEffect } from 'react';
import NetworkStatusIndicator from './components/NetworkStatusIndicator';
import WeekGlanceView from './components/WeekGlanceView';
import PatientSearchInterface from './components/PatientSearchInterface';
import MedicalRecordsInterface from './components/MedicalRecordsInterface';
import EmergencyPrintInterface from './components/EmergencyPrintInterface';
import USSDScreen from './components/USSDScreen';
import CulturalCalendar from './components/CulturalCalendar';
import PatientRegistrationWizard from './components/PatientRegistrationWizard';
import AppointmentDashboard from './components/AppointmentDashboard';
import MobileMoneyPayment from './components/MobileMoneyPayment';
import InventoryManagement from './components/InventoryManagement';
import ReportsAndAnalytics from './components/ReportsAndAnalytics';
import NotificationCenter from './components/NotificationCenter';
import SettingsPanel from './components/SettingsPanel';
import StaffManagement from './components/StaffManagement';
import CalendarView from './components/CalendarView';
import BilingualForm from './components/BilingualForm';
import PrayerTimeIndicator from './components/PrayerTimeIndicator';

interface AppState {
  currentLanguage: 'hausa' | 'french';
  networkStatus: 'online' | 'offline' | 'slow';
  offlineModeEnabled: boolean;
  appointments: any[];
  selectedPatient: any | null;
  notifications: any[];
  userRole: 'admin' | 'doctor' | 'nurse' | 'receptionist';
}

const AdvancedCompleteApp: React.FC = () => {
  const [appState, setAppState] = useState<AppState>({
    currentLanguage: 'french',
    networkStatus: 'online',
    offlineModeEnabled: false,
    appointments: [],
    selectedPatient: null,
    notifications: [],
    userRole: 'admin'
  });

  const [currentView, setCurrentView] = useState<
    'dashboard' | 'patients' | 'ussd-test' | 'appointments' | 'calendar' | 
    'payments' | 'print' | 'medical-records' | 'inventory' | 'reports' | 
    'notifications' | 'settings' | 'staff' | 'cultural' | 'registration'
  >('dashboard');

  // Mock comprehensive data
  useEffect(() => {
    const mockAppointments = [
      {
        id: '1',
        patientName: 'Aminatou Abdou',
        service: 'Consultation générale',
        startTime: new Date(2025, 7, 31, 9, 0),
        endTime: new Date(2025, 7, 31, 9, 30),
        status: 'confirmed',
        language: 'hausa',
        token: '1234',
        paymentStatus: 'pending'
      },
      {
        id: '2',
        patientName: 'Ibrahim Souley',
        service: 'Consultation pédiatrique',
        startTime: new Date(2025, 7, 31, 10, 0),
        endTime: new Date(2025, 7, 31, 10, 45),
        status: 'confirmed',
        language: 'hausa',
        token: '1235',
        paymentStatus: 'paid',
        familyProxy: {
          name: 'Fatima Souley',
          relationship: 'mère'
        }
      },
      {
        id: '3',
        patientName: 'Dr. Moussa Amadou',
        service: 'Vaccination COVID-19',
        startTime: new Date(2025, 7, 31, 14, 30),
        endTime: new Date(2025, 7, 31, 15, 0),
        status: 'completed',
        language: 'french',
        token: '1236',
        paymentStatus: 'paid'
      }
    ];
    
    const mockNotifications = [
      {
        id: '1',
        type: 'appointment',
        title: appState.currentLanguage === 'hausa' ? 'Aloka sabuwa' : 'Nouveau rendez-vous',
        message: appState.currentLanguage === 'hausa' 
          ? 'Aminatou Abdou ta ajiye aloka na gobe' 
          : 'Aminatou Abdou a pris rendez-vous pour demain',
        time: appState.currentLanguage === 'hausa' ? 'Minti 5 da suka wuce' : 'Il y a 5 minutes',
        read: false
      },
      {
        id: '2',
        type: 'payment',
        title: appState.currentLanguage === 'hausa' ? 'An karɓi biyan kuɗi' : 'Paiement reçu',
        message: appState.currentLanguage === 'hausa' 
          ? 'An karɓi biyan kuɗi ta Mobile Money na CFA 25,000'
          : 'Paiement Mobile Money de 25,000 CFA reçu',
        time: appState.currentLanguage === 'hausa' ? 'Minti 15 da suka wuce' : 'Il y a 15 minutes',
        read: false
      },
      {
        id: '3',
        type: 'system',
        title: appState.currentLanguage === 'hausa' ? 'Lokacin salla ya zo' : 'Heure de prière',
        message: appState.currentLanguage === 'hausa' 
          ? 'Lokacin sallar Zuhr ya zo'
          : 'Heure de la prière de Zuhr approche',
        time: appState.currentLanguage === 'hausa' ? 'Yanzu' : 'Maintenant',
        read: false
      }
    ];

    setAppState(prev => ({ 
      ...prev, 
      appointments: mockAppointments,
      notifications: mockNotifications
    }));
  }, [appState.currentLanguage]);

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

  const handleAppointmentClick = (appointmentId: string) => {
    const appointment = appState.appointments.find(apt => apt.id === appointmentId);
    console.log('Appointment clicked:', appointment);
  };

  const handlePatientSelect = (patient: any) => {
    setAppState(prev => ({ ...prev, selectedPatient: patient }));
    console.log('Patient selected:', patient);
    setCurrentView('medical-records');
  };

  const handleNewPatient = (patientData: any) => {
    console.log('New patient data:', patientData);
    setCurrentView('registration');
  };

  const handlePatientUpdate = (updatedPatient: any) => {
    console.log('Patient updated:', updatedPatient);
  };

  const renderCurrentView = () => {
    const commonProps = {
      currentLanguage: appState.currentLanguage,
      networkStatus: appState.networkStatus,
      userRole: appState.userRole
    };

    switch (currentView) {
      case 'dashboard':
        return (
          <div className="space-y-6">
            <WeekGlanceView
              appointments={appState.appointments}
              currentWeek={new Date()}
              onAppointmentClick={handleAppointmentClick}
              onLanguageToggle={handleLanguageToggle}
              currentLanguage={appState.currentLanguage}
              networkStatus={appState.networkStatus}
              onEmergencyPrint={() => setCurrentView('print')}
            />
            
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Quick Stats */}
              <div className="lg:col-span-2 bg-white rounded-lg shadow-md p-6">
                <h3 className="text-lg font-semibold mb-4">
                  {appState.currentLanguage === 'hausa' ? 'Takaitaccen Bayani' : 'Aperçu Rapide'}
                </h3>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="text-center">
                    <div className="text-2xl font-bold text-blue-600">24</div>
                    <div className="text-sm text-gray-600">
                      {appState.currentLanguage === 'hausa' ? 'Aloku Yau' : 'RDV Aujourd\'hui'}
                    </div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-green-600">1,247</div>
                    <div className="text-sm text-gray-600">
                      {appState.currentLanguage === 'hausa' ? 'Majiyyata' : 'Patients Totaux'}
                    </div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-purple-600">850K</div>
                    <div className="text-sm text-gray-600">
                      {appState.currentLanguage === 'hausa' ? 'Kudaden Wata' : 'Revenus Mensuel'}
                    </div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-orange-600">12</div>
                    <div className="text-sm text-gray-600">
                      {appState.currentLanguage === 'hausa' ? 'Ma\'aikatan' : 'Personnel Actif'}
                    </div>
                  </div>
                </div>
              </div>

              {/* Prayer Time Indicator */}
              <div className="bg-white rounded-lg shadow-md p-4">
                <PrayerTimeIndicator
                  region="niamey"
                  currentLanguage={appState.currentLanguage}
                  showNotifications={true}
                />
              </div>
            </div>
          </div>
        );

      case 'patients':
        return (
          <PatientSearchInterface
            onPatientSelect={handlePatientSelect}
            onNewPatient={handleNewPatient}
            onPatientUpdate={handlePatientUpdate}
            searchMode="appointment-booking"
            showFamilyRelationships={true}
            allowVoiceSearch={true}
            canEditPatients={appState.userRole === 'admin' || appState.userRole === 'doctor'}
            {...commonProps}
          />
        );

      case 'medical-records':
        return (
          <MedicalRecordsInterface
            patientId={appState.selectedPatient?.id || 'demo-patient-1'}
            {...commonProps}
          />
        );

      case 'appointments':
        return (
          <AppointmentDashboard
            appointments={appState.appointments}
            onAppointmentUpdate={(apt) => console.log('Appointment updated:', apt)}
            onAppointmentCreate={(apt) => console.log('Appointment created:', apt)}
            onAppointmentCancel={(id, reason) => console.log('Cancelled:', id, reason)}
            onAppointmentReschedule={(id, date, time) => console.log('Rescheduled:', id, date, time)}
            {...commonProps}
          />
        );

      case 'calendar':
        return (
          <div className="space-y-6">
            <CalendarView
              appointments={appState.appointments}
              selectedDate={new Date()}
              onDateSelect={(date) => console.log('Date selected:', date)}
              onTimeSlotClick={(date, hour) => console.log('Time slot:', date, hour)}
              onAppointmentClick={handleAppointmentClick}
              {...commonProps}
            />
            
            <CulturalCalendar
              selectedDate={new Date()}
              region="niamey"
              {...commonProps}
            />
          </div>
        );

      case 'payments':
        return (
          <MobileMoneyPayment
            amount={25000}
            description="Consultation générale"
            patientInfo={{
              name: appState.selectedPatient?.name || 'Aminatou Abdou',
              phoneNumber: '+227 90 12 34 56'
            }}
            onPaymentSuccess={(transactionId) => console.log('Payment success:', transactionId)}
            onPaymentFailure={(error) => console.log('Payment failed:', error)}
            {...commonProps}
          />
        );

      case 'print':
        return (
          <EmergencyPrintInterface
            appointments={appState.appointments.map(apt => ({
              id: apt.id,
              patientName: apt.patientName,
              phoneNumber: apt.familyProxy ? 
                `${apt.familyProxy.name} (${apt.familyProxy.relationship})` : 
                'N/A',
              time: apt.startTime.toTimeString().slice(0, 5),
              date: apt.startTime.toISOString().split('T')[0],
              type: 'consultation' as const,
              status: apt.status,
              notes: `${apt.service} - Token: ${apt.token}`,
              isProxy: !!apt.familyProxy,
              proxyRelation: apt.familyProxy?.relationship,
              paymentStatus: apt.paymentStatus || 'pending',
              amount: 25000
            }))}
            clinicName="Clinique SahaCare"
            clinicAddress="Avenue de l'Indépendance, Niamey, Niger"
            clinicPhone="+227 20 72 34 56"
            printDate={new Date()}
            emergencyMode={appState.networkStatus === 'offline'}
            {...commonProps}
          />
        );

      case 'inventory':
        return <InventoryManagement {...commonProps} />;

      case 'reports':
        return <ReportsAndAnalytics {...commonProps} />;

      case 'notifications':
        return (
          <NotificationCenter
            notifications={appState.notifications}
            onNotificationRead={(id) => console.log('Notification read:', id)}
            onNotificationDelete={(id) => console.log('Notification deleted:', id)}
            {...commonProps}
          />
        );

      case 'settings':
        return <SettingsPanel {...commonProps} />;

      case 'staff':
        return <StaffManagement {...commonProps} />;

      case 'cultural':
        return (
          <div className="space-y-6">
            <CulturalCalendar
              selectedDate={new Date()}
              region="niamey"
              {...commonProps}
            />
            <PrayerTimeIndicator
              region="niamey"
              currentLanguage={appState.currentLanguage}
              showNotifications={true}
              showSchedulingImpact={true}
            />
          </div>
        );

      case 'registration':
        return (
          <PatientRegistrationWizard
            isOpen={true}
            onClose={() => setCurrentView('patients')}
            onComplete={(data) => {
              console.log('Registration complete:', data);
              setCurrentView('patients');
            }}
            {...commonProps}
          />
        );

      case 'ussd-test':
      default:
        return (
          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-2xl font-semibold mb-4">
              📱 {appState.currentLanguage === 'hausa' ? 'Gwajin USSD' : 'Test USSD'}
            </h2>
            <div className="bg-gray-100 p-4 rounded-lg">
              <p className="text-gray-600 mb-4">
                {appState.currentLanguage === 'hausa' 
                  ? 'Gwajin tsarin USSD na *99# yana kan ci gaba...'
                  : 'Test du système USSD *99# en développement...'}
              </p>
              <div className="bg-green-600 text-white p-3 rounded">
                {appState.currentLanguage === 'hausa' 
                  ? 'USSD Gateway yana aiki sosai!' 
                  : 'USSD Gateway fonctionnel!'}
              </div>
            </div>
          </div>
        );
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Network Status - Always visible */}
      <NetworkStatusIndicator
        position="fixed"
        showDataUsage={true}
        currentLanguage={appState.currentLanguage}
        onOfflineModeToggle={handleOfflineModeToggle}
        offlineModeEnabled={appState.offlineModeEnabled}
        criticalOperation={currentView === 'patients' || currentView === 'medical-records'}
      />

      {/* Main Navigation */}
      <nav className="bg-white shadow-sm border-b border-gray-200 mt-16">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex justify-between h-16">
            <div className="flex-1 flex overflow-x-auto">
              <div className="flex space-x-1 min-w-max">
                {[
                  { id: 'dashboard', label: appState.currentLanguage === 'hausa' ? 'Dashboard' : 'Tableau de bord', icon: '📊' },
                  { id: 'patients', label: appState.currentLanguage === 'hausa' ? 'Majiyyata' : 'Patients', icon: '👥' },
                  { id: 'appointments', label: 'RDV', icon: '📅' },
                  { id: 'calendar', label: appState.currentLanguage === 'hausa' ? 'Kalanda' : 'Calendrier', icon: '🗓️' },
                  { id: 'medical-records', label: appState.currentLanguage === 'hausa' ? 'Littattafan' : 'Dossiers', icon: '📋' },
                  { id: 'payments', label: appState.currentLanguage === 'hausa' ? 'Biyan kuɗi' : 'Paiements', icon: '💳' },
                  { id: 'cultural', label: appState.currentLanguage === 'hausa' ? 'Al\'ada' : 'Culturel', icon: '☪️' },
                  { id: 'inventory', label: appState.currentLanguage === 'hausa' ? 'Kayayyaki' : 'Inventaire', icon: '📦' },
                  { id: 'reports', label: appState.currentLanguage === 'hausa' ? 'Rahotanni' : 'Rapports', icon: '📈' },
                  { id: 'staff', label: appState.currentLanguage === 'hausa' ? 'Ma\'aikata' : 'Personnel', icon: '👨‍⚕️' },
                  { id: 'notifications', label: appState.currentLanguage === 'hausa' ? 'Sanarwa' : 'Notifications', icon: '🔔' },
                  { id: 'print', label: appState.currentLanguage === 'hausa' ? 'Buga' : 'Impression', icon: '🖨️' },
                  { id: 'ussd-test', label: 'USSD', icon: '📱' },
                  { id: 'settings', label: appState.currentLanguage === 'hausa' ? 'Saiti' : 'Paramètres', icon: '⚙️' },
                ].map(item => (
                  <button
                    key={item.id}
                    onClick={() => setCurrentView(item.id as any)}
                    className={`flex items-center px-3 py-3 text-sm font-medium rounded-t-lg whitespace-nowrap ${
                      currentView === item.id
                        ? 'bg-blue-100 text-blue-700 border-b-2 border-blue-600'
                        : 'text-gray-500 hover:text-gray-700 hover:bg-gray-100'
                    }`}
                  >
                    <span className="mr-2">{item.icon}</span>
                    {item.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Header Actions */}
            <div className="flex items-center ml-4 space-x-4">
              <button
                onClick={handleLanguageToggle}
                className="bg-blue-100 hover:bg-blue-200 px-3 py-1 rounded text-sm"
              >
                {appState.currentLanguage === 'hausa' ? '🇫🇷 Français' : '🏴 Hausa'}
              </button>
              
              <div className="flex items-center space-x-2">
                <span className="text-xs text-gray-500">Role:</span>
                <select
                  value={appState.userRole}
                  onChange={(e) => setAppState(prev => ({ 
                    ...prev, 
                    userRole: e.target.value as any 
                  }))}
                  className="text-xs border border-gray-300 rounded px-2 py-1 bg-white"
                >
                  <option value="admin">Admin</option>
                  <option value="doctor">Docteur</option>
                  <option value="nurse">Infirmière</option>
                  <option value="receptionist">Réceptionniste</option>
                </select>
              </div>
              
              <span className="text-xs text-gray-500">
                🇳🇪 SahaCare {appState.currentLanguage === 'hausa' ? 'Premium' : 'Complet'}
              </span>
            </div>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto py-6 px-4">
        {renderCurrentView()}
      </main>

      {/* Cultural Footer */}
      <footer className="bg-white border-t border-gray-200 mt-12">
        <div className="max-w-7xl mx-auto py-4 px-4">
          <div className="text-center text-sm text-gray-500">
            <p>
              {appState.currentLanguage === 'hausa'
                ? '🇳🇪 SahaCare - Cikakken tsarin kiwon lafiya na Niger'
                : '🇳🇪 SahaCare - Système de santé complet du Niger'
              }
            </p>
            <p className="mt-1">
              {appState.currentLanguage === 'hausa'
                ? 'Da cikakkun kayayyakin aikin asibiti, binciken majiyyata, da sarrafa aloku'
                : 'Avec gestion avancée des patients, dossiers médicaux et planification culturelle'
              }
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default AdvancedCompleteApp;