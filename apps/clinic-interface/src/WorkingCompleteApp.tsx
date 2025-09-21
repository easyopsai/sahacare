import React, { useState, useEffect } from 'react';
import USSDScreen from './components/USSDScreen';

interface AppState {
  currentLanguage: 'hausa' | 'french';
  networkStatus: 'online' | 'offline' | 'slow';
  appointments: any[];
  selectedPatient: any | null;
  notifications: any[];
}

const WorkingCompleteApp: React.FC = () => {
  const [appState, setAppState] = useState<AppState>({
    currentLanguage: 'french',
    networkStatus: 'online',
    appointments: [],
    selectedPatient: null,
    notifications: [],
  });

  const [currentView, setCurrentView] = useState<'dashboard' | 'patients' | 'ussd-test' | 'appointments' | 'calendar' | 'payments' | 'admin' | 'monitoring' | 'cultural' | 'providers'>('dashboard');
  const [adminTab, setAdminTab] = useState<'pricing' | 'pharmacies' | 'system'>('pricing');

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
      },
      {
        id: '3',
        patientName: 'Fatima Boubacar',
        date: new Date(Date.now() + 86400000),
        time: '09:00',
        status: 'confirmed',
        service: 'Suivi grossesse',
        phone: '+227 3456 7890'
      }
    ];
    
    const mockNotifications = [
      {
        id: '1',
        type: 'appointment',
        title: 'Nouveau rendez-vous',
        message: 'Aminatou Abdou a pris rendez-vous pour demain',
        time: 'Il y a 5 minutes',
        read: false
      },
      {
        id: '2',
        type: 'payment',
        title: 'Paiement reçu',
        message: 'Paiement Mobile Money de 25,000 CFA reçu',
        time: 'Il y a 15 minutes',
        read: false
      }
    ];

    setAppState(prev => ({ 
      ...prev, 
      appointments: mockAppointments,
      notifications: mockNotifications
    }));
  }, []);

  const handleLanguageToggle = () => {
    setAppState(prev => ({
      ...prev,
      currentLanguage: prev.currentLanguage === 'hausa' ? 'french' : 'hausa'
    }));
  };

  const renderCurrentView = () => {
    switch (currentView) {
      case 'dashboard':
        return (
          <div className="space-y-6">
            <div className="bg-white rounded-lg shadow-md p-6">
              <h2 className="text-2xl font-semibold text-gray-900 mb-6">
                📊 {appState.currentLanguage === 'hausa' ? 'Dashboard' : 'Tableau de bord'}
              </h2>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                <div className="bg-blue-50 p-6 rounded-lg border border-blue-200">
                  <div className="text-3xl mb-3">📅</div>
                  <h3 className="font-semibold text-blue-900 mb-2">
                    {appState.currentLanguage === 'hausa' ? 'Aloka Yau' : 'RDV Aujourd\'hui'}
                  </h3>
                  <p className="text-2xl font-bold text-blue-700">24</p>
                  <p className="text-sm text-blue-600">
                    {appState.currentLanguage === 'hausa' ? 'Marauta da aka tsara' : 'Patients programmés'}
                  </p>
                </div>
                
                <div className="bg-green-50 p-6 rounded-lg border border-green-200">
                  <div className="text-3xl mb-3">👥</div>
                  <h3 className="font-semibold text-green-900 mb-2">
                    {appState.currentLanguage === 'hausa' ? 'Marauta Duka' : 'Patients Totaux'}
                  </h3>
                  <p className="text-2xl font-bold text-green-700">1,247</p>
                  <p className="text-sm text-green-600">
                    {appState.currentLanguage === 'hausa' ? 'Marauta rajista' : 'Patients enregistrés'}
                  </p>
                </div>
                
                <div className="bg-purple-50 p-6 rounded-lg border border-purple-200">
                  <div className="text-3xl mb-3">💳</div>
                  <h3 className="font-semibold text-purple-900 mb-2">
                    {appState.currentLanguage === 'hausa' ? 'Kudaden Watan' : 'Revenus Mensuels'}
                  </h3>
                  <p className="text-2xl font-bold text-purple-700">850K</p>
                  <p className="text-sm text-purple-600">
                    {appState.currentLanguage === 'hausa' ? 'CFA watan nan' : 'CFA ce mois'}
                  </p>
                </div>
              </div>

              <div className="space-y-4">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">
                  {appState.currentLanguage === 'hausa' ? 'Aloka Na Kusa' : 'Rendez-vous à venir'}
                </h3>
                {appState.appointments.map((appointment) => (
                  <div key={appointment.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                    <div className="flex items-center space-x-4">
                      <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                        <span className="text-blue-600 font-semibold">👤</span>
                      </div>
                      <div>
                        <p className="font-medium text-gray-900">{appointment.patientName}</p>
                        <p className="text-sm text-gray-600">{appointment.service}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-medium text-gray-900">{appointment.time}</p>
                      <p className={`text-sm ${
                        appointment.status === 'confirmed' ? 'text-green-600' : 'text-yellow-600'
                      }`}>
                        {appointment.status === 'confirmed' 
                          ? (appState.currentLanguage === 'hausa' ? 'An tabbatar' : 'Confirmé')
                          : (appState.currentLanguage === 'hausa' ? 'Jira' : 'En attente')
                        }
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        );

      case 'patients':
        return (
          <div className="space-y-6">
            <div className="bg-white rounded-lg shadow-md p-6">
              <h2 className="text-2xl font-semibold text-gray-900 mb-6">
                👥 {appState.currentLanguage === 'hausa' ? 'Gudanar da Marauta' : 'Gestion des Patients'}
              </h2>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                <div className="bg-blue-50 p-4 rounded-lg">
                  <h3 className="font-semibold text-blue-900 mb-2">🔍 {appState.currentLanguage === 'hausa' ? 'Bincika Marauta' : 'Recherche Patients'}</h3>
                  <input 
                    type="text" 
                    placeholder={appState.currentLanguage === 'hausa' ? 'Shigar da sunan maraici...' : 'Rechercher un patient...'}
                    className="w-full p-2 border border-gray-300 rounded-lg"
                  />
                </div>
                
                <div className="bg-green-50 p-4 rounded-lg">
                  <h3 className="font-semibold text-green-900 mb-2">➕ {appState.currentLanguage === 'hausa' ? 'Sabon Maraici' : 'Nouveau Patient'}</h3>
                  <button className="w-full bg-green-600 text-white py-2 px-4 rounded-lg hover:bg-green-700">
                    {appState.currentLanguage === 'hausa' ? 'Ƙara Maraici' : 'Ajouter Patient'}
                  </button>
                </div>
              </div>

              <div className="space-y-4">
                {[
                  { name: 'Aminatou Abdou', id: 'P001', phone: '+227 1234 5678', lastVisit: '2025-08-30' },
                  { name: 'Ibrahim Mahaman', id: 'P002', phone: '+227 2345 6789', lastVisit: '2025-08-29' },
                  { name: 'Fatima Boubacar', id: 'P003', phone: '+227 3456 7890', lastVisit: '2025-08-28' }
                ].map((patient) => (
                  <div key={patient.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                    <div className="flex items-center space-x-4">
                      <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                        <span className="text-blue-600 font-semibold">👤</span>
                      </div>
                      <div>
                        <p className="font-medium text-gray-900">{patient.name}</p>
                        <p className="text-sm text-gray-600">{patient.phone}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-sm text-gray-600">{patient.id}</p>
                      <p className="text-sm text-gray-500">
                        {appState.currentLanguage === 'hausa' ? 'Ziyara ta karshe:' : 'Dernière visite:'} {patient.lastVisit}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        );

      case 'appointments':
        return (
          <div className="space-y-6">
            <div className="bg-white rounded-lg shadow-md p-6">
              <h2 className="text-2xl font-semibold text-gray-900 mb-6">
                📅 {appState.currentLanguage === 'hausa' ? 'Gudanar da Aloka' : 'Gestion des Rendez-vous'}
              </h2>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                <button className="bg-blue-600 text-white py-3 px-4 rounded-lg hover:bg-blue-700">
                  ➕ {appState.currentLanguage === 'hausa' ? 'Sabon Alaka' : 'Nouveau RDV'}
                </button>
                <button className="bg-green-600 text-white py-3 px-4 rounded-lg hover:bg-green-700">
                  📊 {appState.currentLanguage === 'hausa' ? 'Duba Jadawalin' : 'Voir Planning'}
                </button>
                <button className="bg-purple-600 text-white py-3 px-4 rounded-lg hover:bg-purple-700">
                  📱 {appState.currentLanguage === 'hausa' ? 'Aiko Sanarwa' : 'Envoyer SMS'}
                </button>
              </div>

              <div className="space-y-4">
                {appState.appointments.map((appointment) => (
                  <div key={appointment.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                    <div className="flex items-center space-x-4">
                      <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                        <span className="text-blue-600 font-semibold">📅</span>
                      </div>
                      <div>
                        <p className="font-medium text-gray-900">{appointment.patientName}</p>
                        <p className="text-sm text-gray-600">{appointment.service}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-medium text-gray-900">{appointment.time}</p>
                      <p className={`text-sm ${
                        appointment.status === 'confirmed' ? 'text-green-600' : 'text-yellow-600'
                      }`}>
                        {appointment.status === 'confirmed' 
                          ? (appState.currentLanguage === 'hausa' ? 'An tabbatar' : 'Confirmé')
                          : (appState.currentLanguage === 'hausa' ? 'Jira' : 'En attente')
                        }
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        );

      case 'ussd-test':
        return (
          <div className="space-y-6">
            <SimpleUSSDInterface
              currentLanguage={appState.currentLanguage}
              networkStatus={appState.networkStatus}
              onUSSDCommand={() => {}}
            />
          </div>
        );

      case 'admin':
        return (
          <div className="space-y-6">
            <div className="bg-white rounded-lg shadow-md p-6">
              <h2 className="text-2xl font-semibold text-gray-900 mb-6">
                ⚙️ {appState.currentLanguage === 'hausa' ? 'Gudanarwa' : 'Administration'}
              </h2>
              
              <div className="flex flex-wrap gap-2 border-b border-gray-200 mb-6">
                {[
                  { id: 'pricing', label: appState.currentLanguage === 'hausa' ? 'Farashin' : 'Tarifs' },
                  { id: 'pharmacies', label: appState.currentLanguage === 'hausa' ? 'Magunguna' : 'Pharmacies' },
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

              {adminTab === 'pricing' && (
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold text-gray-900">
                    💰 {appState.currentLanguage === 'hausa' ? 'Kudaden Sabis' : 'Tarifs des Services'}
                  </h3>
                  <div className="space-y-3">
                    {[
                      { service: 'Consultation générale', price: '2500 CFA' },
                      { service: 'Consultation pédiatrique', price: '3000 CFA' },
                      { service: 'Suivi grossesse', price: '3500 CFA' },
                      { service: 'Vaccination', price: '1500 CFA' },
                      { service: 'Urgence', price: '5000 CFA' }
                    ].map((item, index) => (
                      <div key={index} className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                        <span className="font-medium">{item.service}</span>
                        <span className="font-semibold text-green-600">{item.price}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
              
              {adminTab === 'pharmacies' && (
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold text-gray-900">
                    🏥 {appState.currentLanguage === 'hausa' ? 'Magunguna da Magani' : 'Pharmacies et Médicaments'}
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="p-4 bg-green-50 rounded-lg">
                      <h4 className="font-semibold text-green-900 mb-2">📊 Stock Total</h4>
                      <p className="text-2xl font-bold text-green-700">1,247</p>
                      <p className="text-sm text-green-600">Produits en stock</p>
                    </div>
                    <div className="p-4 bg-yellow-50 rounded-lg">
                      <h4 className="font-semibold text-yellow-900 mb-2">⚠️ Stock Bas</h4>
                      <p className="text-2xl font-bold text-yellow-700">23</p>
                      <p className="text-sm text-yellow-600">Produits à réapprovisionner</p>
                    </div>
                  </div>
                </div>
              )}

              {adminTab === 'system' && (
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold text-gray-900">
                    🔧 {appState.currentLanguage === 'hausa' ? 'Saitunan Tsari' : 'Paramètres Système'}
                  </h3>
                  <div className="space-y-3">
                    <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                      <span>{appState.currentLanguage === 'hausa' ? 'Harshe na Tsohuwa' : 'Langue par défaut'}</span>
                      <span className="font-semibold">Français</span>
                    </div>
                    <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                      <span>{appState.currentLanguage === 'hausa' ? 'Yankin Lokaci' : 'Fuseau horaire'}</span>
                      <span className="font-semibold">Africa/Niamey</span>
                    </div>
                    <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                      <span>{appState.currentLanguage === 'hausa' ? 'Kudade na SMS' : 'Crédits SMS'}</span>
                      <span className="font-semibold text-green-600">15,420</span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        );

      case 'payments':
        return (
          <div className="space-y-6">
            <div className="bg-white rounded-lg shadow-md p-6">
              <h2 className="text-2xl font-semibold text-gray-900 mb-6">
                💳 {appState.currentLanguage === 'hausa' ? 'Biyan Kuɗi' : 'Paiements'}
              </h2>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                <div className="bg-green-50 p-6 rounded-lg">
                  <h3 className="font-semibold text-green-900 mb-2">📱 Airtel Money</h3>
                  <p className="text-sm text-green-700 mb-4">
                    {appState.currentLanguage === 'hausa' ? 'Biya ta Airtel Money' : 'Payer avec Airtel Money'}
                  </p>
                  <button className="w-full bg-red-600 text-white py-2 px-4 rounded-lg hover:bg-red-700">
                    {appState.currentLanguage === 'hausa' ? 'Biya Yanzu' : 'Payer Maintenant'}
                  </button>
                </div>
                
                <div className="bg-blue-50 p-6 rounded-lg">
                  <h3 className="font-semibold text-blue-900 mb-2">📱 Moov Money</h3>
                  <p className="text-sm text-blue-700 mb-4">
                    {appState.currentLanguage === 'hausa' ? 'Biya ta Moov Money' : 'Payer avec Moov Money'}
                  </p>
                  <button className="w-full bg-blue-600 text-white py-2 px-4 rounded-lg hover:bg-blue-700">
                    {appState.currentLanguage === 'hausa' ? 'Biya Yanzu' : 'Payer Maintenant'}
                  </button>
                </div>
              </div>

              <div className="space-y-4">
                <h3 className="text-lg font-semibold text-gray-900">
                  📋 {appState.currentLanguage === 'hausa' ? 'Bayanan Biyan Kuɗi Na Kusa' : 'Transactions Récentes'}
                </h3>
                {[
                  { id: 'T001', patient: 'Aminatou Abdou', amount: '2500 CFA', method: 'Airtel Money', date: '2025-08-31' },
                  { id: 'T002', patient: 'Ibrahim Mahaman', amount: '3000 CFA', method: 'Moov Money', date: '2025-08-31' },
                  { id: 'T003', patient: 'Fatima Boubacar', amount: '3500 CFA', method: 'Airtel Money', date: '2025-08-30' }
                ].map((transaction) => (
                  <div key={transaction.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                    <div className="flex items-center space-x-4">
                      <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
                        <span className="text-green-600 font-semibold">💳</span>
                      </div>
                      <div>
                        <p className="font-medium text-gray-900">{transaction.patient}</p>
                        <p className="text-sm text-gray-600">{transaction.method}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-medium text-gray-900">{transaction.amount}</p>
                      <p className="text-sm text-gray-500">{transaction.date}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        );

      default:
        return (
          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">
              🚧 {appState.currentLanguage === 'hausa' ? 'Aikin Ana Gudanarwa' : 'Travail en Cours'}
            </h2>
            <p className="text-gray-600">
              {appState.currentLanguage === 'hausa' 
                ? 'Wannan shafin yana kan ci gaba' 
                : 'Cette page est en cours de développement'
              }
            </p>
          </div>
        );
    }
  };

  const getNavItems = () => {
    const navItems = [
      { id: 'dashboard', label: appState.currentLanguage === 'hausa' ? 'Dashboard' : 'Tableau de bord', icon: '📊' },
      { id: 'patients', label: appState.currentLanguage === 'hausa' ? 'Marauta' : 'Patients', icon: '👥' },
      { id: 'appointments', label: appState.currentLanguage === 'hausa' ? 'Aloka' : 'Rendez-vous', icon: '📅' },
      { id: 'ussd-test', label: appState.currentLanguage === 'hausa' ? 'USSD' : 'USSD', icon: '📱' },
      { id: 'payments', label: appState.currentLanguage === 'hausa' ? 'Biyan Kuɗi' : 'Paiements', icon: '💳' },
      { id: 'admin', label: appState.currentLanguage === 'hausa' ? 'Gudanarwa' : 'Admin', icon: '⚙️' },
    ];

    return navItems;
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <h1 className="text-2xl font-bold text-gray-900">
                🇳🇪 SahaCare
              </h1>
            </div>
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                  appState.networkStatus === 'online' ? 'bg-green-100 text-green-800' :
                  appState.networkStatus === 'slow' ? 'bg-yellow-100 text-yellow-800' :
                  'bg-red-100 text-red-800'
                }`}>
                  {appState.networkStatus === 'online' ? '🟢' : appState.networkStatus === 'slow' ? '🟡' : '🔴'}
                  {appState.networkStatus === 'online' ? 'En ligne' : appState.networkStatus === 'slow' ? 'Lent' : 'Hors ligne'}
                </span>
              </div>
              <button
                onClick={handleLanguageToggle}
                className="text-sm bg-blue-100 hover:bg-blue-200 px-3 py-1 rounded transition-colors"
              >
                {appState.currentLanguage === 'hausa' ? '🇫🇷 Français' : '🏴 Hausa'}
              </button>
              <div className="relative">
                <button className="relative p-2 text-gray-400 hover:text-gray-500">
                  🔔
                  {appState.notifications.filter(n => !n.read).length > 0 && (
                    <span className="absolute top-0 right-0 block h-2 w-2 rounded-full bg-red-400"></span>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Navigation */}
      <nav className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex space-x-1 overflow-x-auto">
            {getNavItems().map((item) => (
              <button
                key={item.id}
                onClick={() => setCurrentView(item.id as any)}
                className={`flex items-center px-3 py-2 text-sm font-medium rounded-md transition-colors whitespace-nowrap ${
                  currentView === item.id
                    ? 'bg-blue-100 text-blue-700'
                    : 'text-gray-500 hover:text-gray-700 hover:bg-gray-100'
                }`}
              >
                <span className="mr-2">{item.icon}</span>
                {item.label}
              </button>
            ))}
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto py-6 px-4 sm:px-6 lg:px-8">
        {renderCurrentView()}
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-gray-200 mt-12">
        <div className="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <p className="text-gray-600 font-medium">
              🇳🇪 SahaCare - {appState.currentLanguage === 'hausa' 
                ? 'Tsarin kiwon lafiya na Niger' 
                : 'Système de santé du Niger'
              }
            </p>
            <p className="text-gray-500 text-sm mt-2">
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

export default WorkingCompleteApp;