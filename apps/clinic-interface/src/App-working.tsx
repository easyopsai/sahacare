import React, { useState, useEffect } from 'react';
import NetworkStatusIndicator from './components/NetworkStatusIndicator';
import WeekGlanceView from './components/WeekGlanceView';
import PatientSearchInterface from './components/PatientSearchInterface';
import USSDScreen from './components/USSDScreen';

interface AppState {
  currentLanguage: 'hausa' | 'french';
  networkStatus: 'online' | 'offline' | 'slow';
  offlineModeEnabled: boolean;
  appointments: any[];
  selectedPatient: any | null;
}

const AppWorking: React.FC = () => {
  const [appState, setAppState] = useState<AppState>({
    currentLanguage: 'french',
    networkStatus: 'online',
    offlineModeEnabled: false,
    appointments: [],
    selectedPatient: null
  });

  const [currentView, setCurrentView] = useState<'dashboard' | 'patients' | 'ussd-test'>('dashboard');

  // Mock appointments data for Niger clinic
  useEffect(() => {
    const mockAppointments = [
      {
        id: '1',
        patientName: 'Aisha Mamman',
        service: 'Consultation générale',
        startTime: new Date(2025, 7, 23, 9, 0),
        endTime: new Date(2025, 7, 23, 9, 30),
        status: 'confirmed',
        language: 'hausa',
        token: '1234'
      },
      {
        id: '2',
        patientName: 'Ibrahim Souley',
        service: 'Consultation pédiatrique',
        startTime: new Date(2025, 7, 23, 10, 0),
        endTime: new Date(2025, 7, 23, 10, 45),
        status: 'pending',
        language: 'hausa',
        token: '1235',
        familyProxy: {
          name: 'Fatima Souley',
          relationship: 'mère'
        }
      },
      {
        id: '3',
        patientName: 'Dr. Moussa Amadou',
        service: 'Vaccination',
        startTime: new Date(2025, 7, 23, 14, 30),
        endTime: new Date(2025, 7, 23, 15, 0),
        status: 'confirmed',
        language: 'french',
        token: '1236'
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

  const handleAppointmentClick = (appointmentId: string) => {
    const appointment = appState.appointments.find(apt => apt.id === appointmentId);
    console.log('Appointment clicked:', appointment);
  };

  const handlePatientSelect = (patient: any) => {
    setAppState(prev => ({ ...prev, selectedPatient: patient }));
    console.log('Patient selected:', patient);
  };

  const handleNewPatient = (patientData: any) => {
    console.log('New patient data:', patientData);
  };

  const handleEmergencyPrint = () => {
    console.log('Emergency print requested');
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
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex space-x-4 overflow-x-auto">
              <button
                onClick={() => setCurrentView('dashboard')}
                className={`inline-flex items-center px-3 pt-1 text-sm font-medium border-b-2 whitespace-nowrap ${
                  currentView === 'dashboard'
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                📅 {appState.currentLanguage === 'hausa' ? 'Aloku' : 'Planning'}
              </button>
              
              <button
                onClick={() => setCurrentView('patients')}
                className={`inline-flex items-center px-3 pt-1 text-sm font-medium border-b-2 whitespace-nowrap ${
                  currentView === 'patients'
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                👥 {appState.currentLanguage === 'hausa' ? 'Majiyyata' : 'Patients'}
              </button>

              <button
                onClick={() => setCurrentView('ussd-test')}
                className={`inline-flex items-center px-3 pt-1 text-sm font-medium border-b-2 whitespace-nowrap ${
                  currentView === 'ussd-test'
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                📱 USSD
              </button>
            </div>

            {/* Header Actions */}
            <div className="flex items-center space-x-4">
              <button
                onClick={handleLanguageToggle}
                className="text-sm text-gray-500 hover:text-gray-700"
              >
                {appState.currentLanguage === 'hausa' ? '🇫🇷 Français' : '🇳🇪 Hausa'}
              </button>
              <span className="text-sm text-gray-500">
                {appState.currentLanguage === 'hausa' ? 'Clinic SahaCare' : 'Clinique SahaCare'}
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
          <PatientSearchInterface
            onPatientSelect={handlePatientSelect}
            onNewPatient={handleNewPatient}
            currentLanguage={appState.currentLanguage}
            showFamilyRelationships={true}
            allowVoiceSearch={true}
            recentPatientsLimit={5}
            searchMode="appointment-booking"
          />
        )}

        {currentView === 'ussd-test' && (
          <div className="bg-white rounded-lg shadow-lg p-6">
            <h2 className="text-2xl font-bold mb-4 text-center">
              {appState.currentLanguage === 'hausa' 
                ? 'Gwajin USSD na SahaCare' 
                : 'Test USSD SahaCare'
              }
            </h2>
            <p className="text-gray-600 mb-6 text-center">
              {appState.currentLanguage === 'hausa'
                ? 'Wannan shi ne gwajin tsarin USSD na Niger (*99#)'
                : 'Ceci est un test du système USSD Niger (*99#)'
              }
            </p>
            
            <USSDScreen
              screenType="menu"
              title="SAHACARE *99#"
              content={appState.currentLanguage === 'hausa' 
                ? "Barka da zuwa SahaCare!\nZaɓi abin da kuke bukata:"
                : "Bienvenue sur SahaCare!\nChoisissez votre service:"
              }
              menuOptions={[
                {
                  number: 1,
                  text: appState.currentLanguage === 'hausa' ? 'Ajiye Aloka' : 'Prendre RDV',
                  action: () => console.log('Book appointment')
                },
                {
                  number: 2,
                  text: appState.currentLanguage === 'hausa' ? 'Duba Aloka' : 'Voir RDV',
                  action: () => console.log('View appointment')
                },
                {
                  number: 3,
                  text: appState.currentLanguage === 'hausa' ? 'Biyan Kudi' : 'Paiement',
                  action: () => console.log('Payment')
                }
              ]}
              sessionTimeRemaining={85}
              currentLanguage={appState.currentLanguage}
              networkDelay={appState.networkStatus === 'slow' ? 2000 : 500}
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
    </div>
  );
};

export default AppWorking;