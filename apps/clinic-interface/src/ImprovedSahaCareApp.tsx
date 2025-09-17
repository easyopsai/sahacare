import React, { useState } from 'react';

// Modern interfaces
interface Patient {
  id: string;
  patientNumber: string;
  firstName: string;
  lastName: string;
  dateOfBirth: string;
  gender: 'M' | 'F';
  phone: string;
  emergencyContact: string;
  address: string;
  preferredLanguage: 'french' | 'hausa';
  medicalHistory?: string;
  allergies?: string;
  lastVisit?: string;
}

interface Appointment {
  id: string;
  appointmentNumber: string;
  patientName: string;
  doctorName: string;
  serviceName: string;
  appointmentDate: string;
  status: 'scheduled' | 'confirmed' | 'completed' | 'cancelled';
  priority: 'normal' | 'high' | 'urgent';
  totalCost: number;
  duration: number;
  notes?: string;
}

const ImprovedSahaCareApp: React.FC = () => {
  const [currentView, setCurrentView] = useState<'dashboard' | 'patients' | 'appointments' | 'prescriptions' | 'reports'>('dashboard');
  const [currentLanguage, setCurrentLanguage] = useState<'french' | 'hausa'>('french');
  const [patientSearch, setPatientSearch] = useState('');

  // Sample data
  const todaysAppointments: Appointment[] = [
    {
      id: '1',
      appointmentNumber: 'APT-001',
      patientName: 'Amina Moussa',
      doctorName: 'Dr. Ibrahim',
      serviceName: 'Consultation générale',
      appointmentDate: '2025-09-08 09:00',
      status: 'confirmed',
      priority: 'normal',
      totalCost: 2500,
      duration: 30,
      notes: 'Suivi régulier'
    },
    {
      id: '2',
      appointmentNumber: 'APT-002',
      patientName: 'Ibrahim Sani',
      doctorName: 'Dr. Fatima',
      serviceName: 'Pédiatrie',
      appointmentDate: '2025-09-08 09:30',
      status: 'scheduled',
      priority: 'high',
      totalCost: 3000,
      duration: 45,
      notes: 'Contrôle vaccination'
    },
    {
      id: '3',
      appointmentNumber: 'APT-003',
      patientName: 'Fatima Ali',
      doctorName: 'Dr. Aisha',
      serviceName: 'Anténatal',
      appointmentDate: '2025-09-08 10:00',
      status: 'confirmed',
      priority: 'normal',
      totalCost: 2000,
      duration: 30,
      notes: 'Échographie prévue'
    }
  ];

  const recentPatients: Patient[] = [
    {
      id: '1',
      patientNumber: 'P-001',
      firstName: 'Amina',
      lastName: 'Moussa',
      dateOfBirth: '1985-03-15',
      gender: 'F',
      phone: '+227 90 12 34 56',
      emergencyContact: '+227 91 11 11 11',
      address: 'Niamey, Quartier Plateau',
      preferredLanguage: 'hausa',
      medicalHistory: 'Diabète type 2',
      allergies: 'Pénicilline',
      lastVisit: '2025-09-03'
    },
    {
      id: '2',
      patientNumber: 'P-002',
      firstName: 'Ibrahim',
      lastName: 'Sani',
      dateOfBirth: '1990-07-22',
      gender: 'M',
      phone: '+227 91 23 45 67',
      emergencyContact: '+227 92 22 22 22',
      address: 'Niamey, Quartier Lazaret',
      preferredLanguage: 'french',
      lastVisit: '2025-09-01'
    },
    {
      id: '3',
      patientNumber: 'P-003',
      firstName: 'Fatima',
      lastName: 'Ali',
      dateOfBirth: '1992-12-08',
      gender: 'F',
      phone: '+227 92 34 56 78',
      emergencyContact: '+227 93 33 33 33',
      address: 'Niamey, Quartier Goudel',
      preferredLanguage: 'hausa',
      allergies: 'Aspirine',
      lastVisit: '2025-08-28'
    }
  ];

  const getStatusColor = (status: string, priority?: string) => {
    if (priority === 'urgent') return 'bg-red-100 text-red-700 border-red-200';
    if (priority === 'high') return 'bg-orange-100 text-orange-700 border-orange-200';
    
    switch (status) {
      case 'confirmed': return 'bg-green-100 text-green-700 border-green-200';
      case 'scheduled': return 'bg-blue-100 text-blue-700 border-blue-200';
      case 'completed': return 'bg-gray-100 text-gray-700 border-gray-200';
      case 'cancelled': return 'bg-red-100 text-red-700 border-red-200';
      default: return 'bg-gray-100 text-gray-700 border-gray-200';
    }
  };

  const formatTime = (dateTime: string) => {
    return new Date(dateTime).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
  };

  const renderDashboard = () => (
    <div className="space-y-8">
      {/* Modern Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-gradient-to-r from-blue-500 to-blue-600 p-6 rounded-xl shadow-lg text-white transform hover:scale-105 transition-all duration-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-3xl font-bold">24</p>
              <p className="text-blue-100 text-sm mt-1">
                {currentLanguage === 'french' ? 'Rendez-vous aujourd\'hui' : 'Alkawalin yau'}
              </p>
              <p className="text-blue-200 text-xs mt-2">📈 +12%</p>
            </div>
            <div className="text-4xl opacity-80">📅</div>
          </div>
        </div>

        <div className="bg-gradient-to-r from-green-500 to-green-600 p-6 rounded-xl shadow-lg text-white transform hover:scale-105 transition-all duration-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-3xl font-bold">18</p>
              <p className="text-green-100 text-sm mt-1">
                {currentLanguage === 'french' ? 'Patients confirmés' : 'Marasa da aka tabbatar'}
              </p>
              <p className="text-green-200 text-xs mt-2">📈 +5%</p>
            </div>
            <div className="text-4xl opacity-80">✅</div>
          </div>
        </div>

        <div className="bg-gradient-to-r from-yellow-500 to-yellow-600 p-6 rounded-xl shadow-lg text-white transform hover:scale-105 transition-all duration-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-3xl font-bold">3</p>
              <p className="text-yellow-100 text-sm mt-1">
                {currentLanguage === 'french' ? 'En attente' : 'Ana jira'}
              </p>
              <p className="text-yellow-200 text-xs mt-2">➖ 0%</p>
            </div>
            <div className="text-4xl opacity-80">⏳</div>
          </div>
        </div>

        <div className="bg-gradient-to-r from-purple-500 to-purple-600 p-6 rounded-xl shadow-lg text-white transform hover:scale-105 transition-all duration-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-3xl font-bold">156</p>
              <p className="text-purple-100 text-sm mt-1">
                {currentLanguage === 'french' ? 'Total patients' : 'Dukan marasa'}
              </p>
              <p className="text-purple-200 text-xs mt-2">📈 +8%</p>
            </div>
            <div className="text-4xl opacity-80">👥</div>
          </div>
        </div>
      </div>

      {/* Today's Schedule */}
      <div className="bg-white rounded-2xl shadow-lg border border-gray-200 overflow-hidden">
        <div className="bg-gradient-to-r from-gray-50 to-gray-100 px-6 py-4 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-bold text-gray-900 flex items-center">
              📋 {currentLanguage === 'french' ? 'Planning d\'aujourd\'hui' : 'Shirin yau'}
            </h2>
            <button className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-medium transition-colors duration-200 shadow-sm hover:shadow-md transform hover:scale-105">
              ➕ {currentLanguage === 'french' ? 'Nouveau' : 'Sabo'}
            </button>
          </div>
        </div>

        <div className="divide-y divide-gray-100">
          {todaysAppointments.map((appointment) => (
            <div
              key={appointment.id}
              className="p-6 hover:bg-blue-50 transition-colors duration-200 cursor-pointer group"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-4">
                  <div className="w-16 h-16 bg-gradient-to-br from-blue-100 to-blue-200 rounded-xl flex items-center justify-center shadow-sm group-hover:shadow-md transition-shadow">
                    <span className="text-blue-700 font-bold text-sm">{formatTime(appointment.appointmentDate)}</span>
                  </div>
                  <div className="flex-1">
                    <p className="text-lg font-semibold text-gray-900 group-hover:text-blue-600 transition-colors">
                      {appointment.patientName}
                    </p>
                    <p className="text-gray-600">{appointment.serviceName}</p>
                    <p className="text-sm text-gray-500">
                      👨‍⚕️ {appointment.doctorName} • 💰 {appointment.totalCost} FCFA • ⏱️ {appointment.duration}min
                    </p>
                  </div>
                </div>
                <div className="flex items-center space-x-3">
                  <span className={`px-3 py-1 rounded-full text-xs font-medium border ${getStatusColor(appointment.status, appointment.priority)}`}>
                    {appointment.status === 'confirmed' ? (currentLanguage === 'french' ? 'Confirmé' : 'An tabbatar') :
                     appointment.status === 'scheduled' ? (currentLanguage === 'french' ? 'Programmé' : 'An shirya') :
                     appointment.status === 'completed' ? (currentLanguage === 'french' ? 'Terminé' : 'An gama') :
                     appointment.status}
                  </span>
                  <span className="text-gray-400 group-hover:text-blue-500 transition-colors">▶️</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Recent Patients */}
      <div className="bg-white rounded-2xl shadow-lg border border-gray-200 overflow-hidden">
        <div className="bg-gradient-to-r from-gray-50 to-gray-100 px-6 py-4 border-b border-gray-200">
          <h2 className="text-2xl font-bold text-gray-900 flex items-center">
            👨‍⚕️ {currentLanguage === 'french' ? 'Patients récents' : 'Marasa na baya-bayan nan'}
          </h2>
        </div>

        <div className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {recentPatients.map((patient) => (
              <div
                key={patient.id}
                className="p-5 border-2 border-gray-200 rounded-xl hover:border-blue-300 hover:shadow-lg transition-all duration-300 cursor-pointer group bg-white hover:bg-blue-50"
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center space-x-3">
                    <div className="w-12 h-12 bg-gradient-to-br from-blue-100 to-blue-200 rounded-full flex items-center justify-center shadow-sm group-hover:shadow-md transition-shadow">
                      <span className="text-blue-700 font-bold text-sm">
                        {patient.firstName[0]}{patient.lastName[0]}
                      </span>
                    </div>
                    <div>
                      <p className="font-semibold text-gray-900 group-hover:text-blue-600 transition-colors">
                        {patient.firstName} {patient.lastName}
                      </p>
                      <p className="text-sm text-gray-500">📱 {patient.phone}</p>
                      <p className="text-xs text-gray-400">{patient.patientNumber}</p>
                    </div>
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-500">🌐 {currentLanguage === 'french' ? 'Langue:' : 'Harshe:'}</span>
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                      patient.preferredLanguage === 'hausa' ? 'bg-orange-100 text-orange-600' : 'bg-blue-100 text-blue-600'
                    }`}>
                      {patient.preferredLanguage === 'hausa' ? '🟠 Hausa' : '🔵 Français'}
                    </span>
                  </div>

                  {patient.allergies && (
                    <div className="flex items-center space-x-2">
                      <span className="text-red-500">⚠️</span>
                      <span className="text-sm text-red-600 font-medium">{patient.allergies}</span>
                    </div>
                  )}

                  {patient.medicalHistory && (
                    <div className="flex items-center space-x-2">
                      <span className="text-blue-500">📋</span>
                      <span className="text-sm text-blue-600">{patient.medicalHistory}</span>
                    </div>
                  )}

                  {patient.lastVisit && (
                    <p className="text-sm text-gray-500">
                      📅 {currentLanguage === 'french' ? 'Dernière visite:' : 'Ziyara ta karshe:'} {patient.lastVisit}
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );

  const renderPatients = () => (
    <div className="space-y-6">
      <div className="bg-white rounded-2xl shadow-lg border border-gray-200 p-6">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-3xl font-bold text-gray-900">
            👥 {currentLanguage === 'french' ? 'Gestion des patients' : 'Sarrafa marasa'}
          </h2>
          <button className="bg-green-600 hover:bg-green-700 text-white px-6 py-3 rounded-lg font-medium transition-all duration-200 shadow-sm hover:shadow-md transform hover:scale-105">
            ➕ {currentLanguage === 'french' ? 'Nouveau patient' : 'Sabon majiyaci'}
          </button>
        </div>

        <div className="mb-6">
          <input
            type="text"
            value={patientSearch}
            onChange={(e) => setPatientSearch(e.target.value)}
            placeholder={currentLanguage === 'french' ? 'Rechercher un patient...' : 'Nemi majiyaci...'}
            className="w-full max-w-md px-4 py-3 border-2 border-gray-300 rounded-lg focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all"
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-4">
          {recentPatients
            .filter(patient => 
              patientSearch === '' || 
              `${patient.firstName} ${patient.lastName}`.toLowerCase().includes(patientSearch.toLowerCase()) ||
              patient.phone.includes(patientSearch)
            )
            .map((patient) => (
            <div key={patient.id} className="p-4 border-2 border-gray-200 rounded-xl hover:border-blue-300 hover:shadow-md transition-all cursor-pointer group">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-gradient-to-br from-blue-100 to-blue-200 rounded-full flex items-center justify-center">
                    <span className="text-blue-700 font-bold text-sm">
                      {patient.firstName[0]}{patient.lastName[0]}
                    </span>
                  </div>
                  <div>
                    <p className="font-semibold text-gray-900 group-hover:text-blue-600 transition-colors">
                      {patient.firstName} {patient.lastName}
                    </p>
                    <p className="text-sm text-gray-500">{patient.patientNumber}</p>
                  </div>
                </div>
                <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                  patient.gender === 'M' ? 'bg-blue-100 text-blue-600' : 'bg-pink-100 text-pink-600'
                }`}>
                  {patient.gender === 'M' ? '👨' : '👩'}
                </span>
              </div>
              
              <div className="space-y-2 text-sm">
                <p className="text-gray-600">📱 {patient.phone}</p>
                <p className="text-gray-600">🎂 {new Date(patient.dateOfBirth).toLocaleDateString('fr-FR')}</p>
                <p className="text-gray-600">📍 {patient.address}</p>
                {patient.lastVisit && (
                  <p className="text-gray-500">📅 {currentLanguage === 'french' ? 'Dernière visite:' : 'Ziyara ta karshe:'} {patient.lastVisit}</p>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50">
      {/* Modern Header with Glassmorphism */}
      <header className="bg-white/90 backdrop-blur-md border-b border-gray-200 sticky top-0 z-50 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            {/* Logo */}
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl flex items-center justify-center shadow-lg">
                <span className="text-white text-xl">🏥</span>
              </div>
              <h1 className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-blue-700 bg-clip-text text-transparent">
                SahaCare
              </h1>
              <span className="text-sm text-gray-500 hidden sm:block">
                {currentLanguage === 'french' ? 'Gestion Santé Niger' : 'Sarrafa Lafiya Niger'}
              </span>
            </div>

            {/* Navigation */}
            <nav className="hidden md:flex space-x-2">
              {[
                { id: 'dashboard', label: currentLanguage === 'french' ? 'Tableau de bord' : 'Dashboard', icon: '🏠' },
                { id: 'patients', label: currentLanguage === 'french' ? 'Patients' : 'Marasa', icon: '👥' },
                { id: 'appointments', label: currentLanguage === 'french' ? 'Rendez-vous' : 'Alkawalin', icon: '📅' },
                { id: 'prescriptions', label: currentLanguage === 'french' ? 'Ordonnances' : 'Magunguna', icon: '💊' },
                { id: 'reports', label: currentLanguage === 'french' ? 'Rapports' : 'Rahotanni', icon: '📊' }
              ].map((item) => (
                <button
                  key={item.id}
                  onClick={() => setCurrentView(item.id as any)}
                  className={`flex items-center space-x-2 px-4 py-2 rounded-xl font-medium transition-all duration-200 ${
                    currentView === item.id
                      ? 'bg-blue-100 text-blue-700 shadow-sm transform scale-105'
                      : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
                  }`}
                >
                  <span>{item.icon}</span>
                  <span>{item.label}</span>
                </button>
              ))}
            </nav>

            {/* Right Controls */}
            <div className="flex items-center space-x-4">
              {/* Network Status */}
              <div className="hidden sm:flex items-center space-x-2 px-3 py-1 bg-gray-100 rounded-full">
                <span className="text-yellow-500">📶</span>
                <span className="text-xs font-medium text-gray-600">2G Niger</span>
              </div>

              {/* Language Toggle */}
              <button
                onClick={() => setCurrentLanguage(currentLanguage === 'french' ? 'hausa' : 'french')}
                className="flex items-center space-x-1 px-3 py-2 bg-gray-100 hover:bg-gray-200 rounded-xl transition-colors hover:scale-105 transform"
              >
                <span>🌐</span>
                <span className="text-sm font-medium text-gray-600">
                  {currentLanguage === 'french' ? 'FR' : 'HA'}
                </span>
              </button>

              {/* Notifications */}
              <button className="relative p-2 hover:bg-gray-100 rounded-xl transition-colors hover:scale-105 transform">
                <span className="text-gray-600">🔔</span>
                <div className="absolute -top-1 -right-1 w-3 h-3 bg-red-500 rounded-full"></div>
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {currentView === 'dashboard' && renderDashboard()}
        {currentView === 'patients' && renderPatients()}
        {currentView === 'appointments' && (
          <div className="bg-white rounded-2xl shadow-lg border border-gray-200 p-8 text-center">
            <div className="w-24 h-24 bg-gradient-to-br from-blue-100 to-blue-200 rounded-full flex items-center justify-center mx-auto mb-6">
              <span className="text-4xl">📅</span>
            </div>
            <h3 className="text-2xl font-bold text-gray-900 mb-3">
              {currentLanguage === 'french' ? 'Gestion des rendez-vous' : 'Sarrafa alkawalin'}
            </h3>
            <p className="text-gray-600 text-lg">
              {currentLanguage === 'french' ? 'Module en développement' : 'Ana gina wannan bangare'}
            </p>
          </div>
        )}
        {currentView === 'prescriptions' && (
          <div className="bg-white rounded-2xl shadow-lg border border-gray-200 p-8 text-center">
            <div className="w-24 h-24 bg-gradient-to-br from-green-100 to-green-200 rounded-full flex items-center justify-center mx-auto mb-6">
              <span className="text-4xl">💊</span>
            </div>
            <h3 className="text-2xl font-bold text-gray-900 mb-3">
              {currentLanguage === 'french' ? 'Gestion des ordonnances' : 'Sarrafa magunguna'}
            </h3>
            <p className="text-gray-600 text-lg">
              {currentLanguage === 'french' ? 'Module en développement' : 'Ana gina wannan bangare'}
            </p>
          </div>
        )}
        {currentView === 'reports' && (
          <div className="bg-white rounded-2xl shadow-lg border border-gray-200 p-8 text-center">
            <div className="w-24 h-24 bg-gradient-to-br from-purple-100 to-purple-200 rounded-full flex items-center justify-center mx-auto mb-6">
              <span className="text-4xl">📊</span>
            </div>
            <h3 className="text-2xl font-bold text-gray-900 mb-3">
              {currentLanguage === 'french' ? 'Rapports et analyses' : 'Rahotanni da bincike'}
            </h3>
            <p className="text-gray-600 text-lg">
              {currentLanguage === 'french' ? 'Module en développement' : 'Ana gina wannan bangare'}
            </p>
          </div>
        )}
      </main>
    </div>
  );
};

export default ImprovedSahaCareApp;