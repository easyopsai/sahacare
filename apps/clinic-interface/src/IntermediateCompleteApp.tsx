import React, { useState, useEffect } from 'react';
import WeekGlanceView from './components/WeekGlanceView';
import PatientSearchInterface from './components/PatientSearchInterface';
import AppointmentDashboard from './components/AppointmentDashboard';
import CalendarView from './components/CalendarView';
import MobileMoneyPayment from './components/MobileMoneyPayment';
import EmergencyPrintInterface from './components/EmergencyPrintInterface';
import BilingualForm from './components/BilingualForm';
import CulturalCalendar from './components/CulturalCalendar';
import ServicePricingAdmin from './components/ServicePricingAdmin';

interface AppState {
  currentLanguage: 'hausa' | 'french';
  networkStatus: 'online' | 'offline' | 'slow';
  appointments: any[];
  selectedPatient: any | null;
  userRole: 'admin' | 'doctor' | 'nurse' | 'receptionist';
}

const IntermediateCompleteApp: React.FC = () => {
  const [appState, setAppState] = useState<AppState>({
    currentLanguage: 'french',
    networkStatus: 'online',
    appointments: [],
    selectedPatient: null,
    userRole: 'admin'
  });

  const [currentView, setCurrentView] = useState<
    'dashboard' | 'patients' | 'appointments' | 'calendar' | 
    'payments' | 'print' | 'cultural' | 'admin' | 'form-demo'
  >('dashboard');

  // Mock comprehensive data
  useEffect(() => {
    const today = new Date();
    const mockAppointments = [
      {
        id: '1',
        patientName: 'Aminatou Abdou',
        service: 'Consultation générale',
        startTime: new Date(today.getFullYear(), today.getMonth(), today.getDate(), 9, 0),
        endTime: new Date(today.getFullYear(), today.getMonth(), today.getDate(), 9, 30),
        status: 'confirmed',
        language: 'hausa',
        token: '1234',
        paymentStatus: 'pending'
      },
      {
        id: '2',
        patientName: 'Ibrahim Souley',
        service: 'Consultation pédiatrique',
        startTime: new Date(today.getFullYear(), today.getMonth(), today.getDate(), 10, 0),
        endTime: new Date(today.getFullYear(), today.getMonth(), today.getDate(), 10, 45),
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
        startTime: new Date(today.getFullYear(), today.getMonth(), today.getDate(), 14, 30),
        endTime: new Date(today.getFullYear(), today.getMonth(), today.getDate(), 15, 0),
        status: 'completed',
        language: 'french',
        token: '1236',
        paymentStatus: 'paid'
      },
      {
        id: '4',
        patientName: 'Zainab Ahmed',
        service: 'Consultation de contrôle',
        startTime: new Date(today.getFullYear(), today.getMonth(), today.getDate(), 16, 0),
        endTime: new Date(today.getFullYear(), today.getMonth(), today.getDate(), 16, 30),
        status: 'in-progress',
        language: 'french',
        token: '1237',
        paymentStatus: 'pending'
      }
    ];

    setAppState(prev => ({ 
      ...prev, 
      appointments: mockAppointments
    }));
  }, []);

  const handleLanguageToggle = () => {
    setAppState(prev => ({
      ...prev,
      currentLanguage: prev.currentLanguage === 'hausa' ? 'french' : 'hausa'
    }));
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
            {/* Advanced Dashboard with Week View */}
            <WeekGlanceView
              appointments={appState.appointments}
              currentWeek={new Date()}
              onAppointmentClick={handleAppointmentClick}
              onLanguageToggle={handleLanguageToggle}
              currentLanguage={appState.currentLanguage}
              networkStatus={appState.networkStatus}
              onEmergencyPrint={() => setCurrentView('print')}
            />
            
            {/* Quick Stats */}
            <div className="bg-white rounded-lg shadow-md p-6">
              <h3 className="text-lg font-semibold mb-4">
                {appState.currentLanguage === 'hausa' ? 'Takaitaccen Bayani' : 'Aperçu Rapide'}
              </h3>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="text-center">
                  <div className="text-2xl font-bold text-blue-600">
                    {appState.appointments.length}
                  </div>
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
          </div>
        );

      case 'patients':
        return (
          <PatientSearchInterface
            onPatientSelect={handlePatientSelect}
            onNewPatient={handleNewPatient}
            searchMode="appointment-booking"
            showFamilyRelationships={true}
            allowVoiceSearch={true}
            canEditPatients={appState.userRole === 'admin' || appState.userRole === 'doctor'}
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
                '+227 90 12 34 56',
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

      case 'cultural':
        return (
          <div className="space-y-6">
            <CulturalCalendar
              selectedDate={new Date()}
              region="niamey"
              {...commonProps}
            />
            
            {/* Prayer Time Information */}
            <div className="bg-white rounded-lg shadow-md p-6">
              <h3 className="text-lg font-semibold mb-4">
                ☪️ {appState.currentLanguage === 'hausa' ? 'Lokutan Salla' : 'Heures de Prière'}
              </h3>
              <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                {[
                  { name: 'Fajr', time: '05:30', hausa: 'Alfajiri' },
                  { name: 'Dhuhr', time: '12:45', hausa: 'Zuhr' },
                  { name: 'Asr', time: '16:15', hausa: 'Asari' },
                  { name: 'Maghrib', time: '18:45', hausa: 'Magariba' },
                  { name: 'Isha', time: '20:00', hausa: 'Ishai' }
                ].map((prayer, i) => (
                  <div key={i} className="text-center p-3 bg-green-50 rounded-lg border border-green-200">
                    <div className="font-semibold text-green-900">
                      {appState.currentLanguage === 'hausa' ? prayer.hausa : prayer.name}
                    </div>
                    <div className="text-green-700 text-lg font-bold">{prayer.time}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        );

      case 'admin':
        return (
          <ServicePricingAdmin
            onPricingUpdate={(pricing) => console.log('Pricing updated:', pricing)}
            {...commonProps}
          />
        );

      case 'form-demo':
        return (
          <div className="space-y-6">
            <BilingualForm
              onLanguageChange={() => {}}
              onSubmit={(data) => console.log('Form submitted:', data)}
              formType="appointment-booking"
              {...commonProps}
            />
          </div>
        );

      default:
        return (
          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-2xl font-semibold mb-4">
              {appState.currentLanguage === 'hausa' ? 'Barka da zuwa SahaCare' : 'Bienvenue sur SahaCare'}
            </h2>
            <p className="text-gray-600">
              {appState.currentLanguage === 'hausa' 
                ? 'Zaɓi wani shafi daga sama don gwada ayyukan tsarin.'
                : 'Sélectionnez un onglet ci-dessus pour explorer les fonctionnalités du système.'}
            </p>
          </div>
        );
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Main Navigation */}
      <nav className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex justify-between h-16">
            <div className="flex-1 flex overflow-x-auto">
              <div className="flex space-x-1 min-w-max">
                {[
                  { id: 'dashboard', label: appState.currentLanguage === 'hausa' ? 'Dashboard' : 'Tableau de bord', icon: '📊' },
                  { id: 'patients', label: appState.currentLanguage === 'hausa' ? 'Majiyyata' : 'Patients', icon: '👥' },
                  { id: 'appointments', label: 'RDV', icon: '📅' },
                  { id: 'calendar', label: appState.currentLanguage === 'hausa' ? 'Kalanda' : 'Calendrier', icon: '🗓️' },
                  { id: 'payments', label: appState.currentLanguage === 'hausa' ? 'Biyan kuɗi' : 'Paiements', icon: '💳' },
                  { id: 'cultural', label: appState.currentLanguage === 'hausa' ? 'Al\'ada' : 'Culturel', icon: '☪️' },
                  { id: 'print', label: appState.currentLanguage === 'hausa' ? 'Buga' : 'Impression', icon: '🖨️' },
                  { id: 'admin', label: appState.currentLanguage === 'hausa' ? 'Gudanarwa' : 'Admin', icon: '⚙️' },
                  { id: 'form-demo', label: appState.currentLanguage === 'hausa' ? 'Fom' : 'Formulaire', icon: '📝' },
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
                🇳🇪 SahaCare {appState.currentLanguage === 'hausa' ? 'Cikakken' : 'Complet'} ✨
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
                ? 'Da cikakkun kayayyakin aikin asibiti da sarrafa majiyyata'
                : 'Avec gestion avancée des patients et fonctionnalités sophistiquées'
              }
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default IntermediateCompleteApp;