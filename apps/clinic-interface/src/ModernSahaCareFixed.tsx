import React, { useState } from 'react';

interface Patient {
  id: string;
  name: string;
  phone: string;
  language: 'french' | 'hausa';
  lastVisit?: string;
}

interface Appointment {
  id: string;
  patientName: string;
  time: string;
  service: string;
  status: 'confirmed' | 'pending' | 'completed';
}

const ModernSahaCareFixed: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'dashboard' | 'patients' | 'appointments'>('dashboard');
  const [language, setLanguage] = useState<'french' | 'hausa'>('french');

  // Sample data
  const todaysAppointments: Appointment[] = [
    { id: '1', patientName: 'Amina Moussa', time: '09:00', service: 'Consultation générale', status: 'confirmed' },
    { id: '2', patientName: 'Ibrahim Sani', time: '09:30', service: 'Pédiatrie', status: 'pending' },
    { id: '3', patientName: 'Fatima Ali', time: '10:00', service: 'Anténatal', status: 'confirmed' },
    { id: '4', patientName: 'Moussa Garba', time: '10:30', service: 'Consultation générale', status: 'completed' },
  ];

  const recentPatients: Patient[] = [
    { id: '1', name: 'Amina Moussa', phone: '+227 90 12 34 56', language: 'hausa', lastVisit: '2025-09-03' },
    { id: '2', name: 'Ibrahim Sani', phone: '+227 91 23 45 67', language: 'french', lastVisit: '2025-09-01' },
    { id: '3', name: 'Fatima Ali', phone: '+227 92 34 56 78', language: 'hausa', lastVisit: '2025-08-28' },
  ];

  const getStatusBadge = (status: Appointment['status']) => {
    const baseClasses = "inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium";
    
    switch (status) {
      case 'confirmed':
        return <span className={`${baseClasses} bg-emerald-100 text-emerald-800`}>Confirmé</span>;
      case 'pending':
        return <span className={`${baseClasses} bg-amber-100 text-amber-800`}>En attente</span>;
      case 'completed':
        return <span className={`${baseClasses} bg-slate-100 text-slate-800`}>Terminé</span>;
      default:
        return <span className={`${baseClasses} bg-slate-100 text-slate-800`}>{status}</span>;
    }
  };

  const renderDashboard = () => (
    <div className="space-y-8">
      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white p-6 rounded-lg shadow-sm border border-slate-200 hover:shadow-md transition-shadow">
          <div className="flex items-center">
            <div className="flex-1">
              <p className="text-2xl font-bold text-slate-900">24</p>
              <p className="text-sm text-slate-600 mt-1">Rendez-vous aujourd'hui</p>
              <p className="text-xs text-emerald-600 font-medium mt-2">+12%</p>
            </div>
            <div className="ml-4">
              <div className="w-12 h-12 bg-sky-100 rounded-lg flex items-center justify-center">
                <svg className="w-6 h-6 text-sky-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-sm border border-slate-200 hover:shadow-md transition-shadow">
          <div className="flex items-center">
            <div className="flex-1">
              <p className="text-2xl font-bold text-slate-900">18</p>
              <p className="text-sm text-slate-600 mt-1">Patients confirmés</p>
              <p className="text-xs text-emerald-600 font-medium mt-2">+5%</p>
            </div>
            <div className="ml-4">
              <div className="w-12 h-12 bg-emerald-100 rounded-lg flex items-center justify-center">
                <svg className="w-6 h-6 text-emerald-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                </svg>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-sm border border-slate-200 hover:shadow-md transition-shadow">
          <div className="flex items-center">
            <div className="flex-1">
              <p className="text-2xl font-bold text-slate-900">3</p>
              <p className="text-sm text-slate-600 mt-1">En attente</p>
              <p className="text-xs text-slate-500 font-medium mt-2">0%</p>
            </div>
            <div className="ml-4">
              <div className="w-12 h-12 bg-amber-100 rounded-lg flex items-center justify-center">
                <svg className="w-6 h-6 text-amber-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-5 5v-5zM4.828 7l-.867.5A7.977 7.977 0 004 13.5a7.977 7.977 0 003.34 6.5l1.098-.9a6.988 6.988 0 01-2.924-5.6c0-1.32.376-2.551 1.036-3.6L4.828 7z" />
                </svg>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-sm border border-slate-200 hover:shadow-md transition-shadow">
          <div className="flex items-center">
            <div className="flex-1">
              <p className="text-2xl font-bold text-slate-900">156</p>
              <p className="text-sm text-slate-600 mt-1">Total patients</p>
              <p className="text-xs text-emerald-600 font-medium mt-2">+8%</p>
            </div>
            <div className="ml-4">
              <div className="w-12 h-12 bg-slate-100 rounded-lg flex items-center justify-center">
                <svg className="w-6 h-6 text-slate-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Today's Schedule */}
      <div className="bg-white rounded-lg shadow-sm border border-slate-200">
        <div className="px-6 py-4 border-b border-slate-200">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold text-slate-900">Planning d'aujourd'hui</h2>
            <button className="inline-flex items-center px-4 py-2 bg-sky-600 text-white text-sm font-medium rounded-md hover:bg-sky-700 transition-colors">
              <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
              </svg>
              Nouveau rendez-vous
            </button>
          </div>
        </div>
        
        <div className="divide-y divide-slate-100">
          {todaysAppointments.map((appointment) => (
            <div key={appointment.id} className="px-6 py-4 hover:bg-slate-50 transition-colors cursor-pointer">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-4">
                  <div className="flex-shrink-0">
                    <div className="w-10 h-10 bg-sky-100 rounded-lg flex items-center justify-center">
                      <span className="text-sky-700 font-semibold text-sm">{appointment.time}</span>
                    </div>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-base font-medium text-slate-900">{appointment.patientName}</p>
                    <p className="text-sm text-slate-500">{appointment.service}</p>
                  </div>
                </div>
                <div className="flex items-center space-x-3">
                  {getStatusBadge(appointment.status)}
                  <svg className="w-5 h-5 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Recent Patients */}
      <div className="bg-white rounded-lg shadow-sm border border-slate-200">
        <div className="px-6 py-4 border-b border-slate-200">
          <h2 className="text-xl font-semibold text-slate-900">Patients récents</h2>
        </div>
        
        <div className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {recentPatients.map((patient) => (
              <div key={patient.id} className="p-4 border border-slate-200 rounded-lg hover:border-sky-300 hover:shadow-sm transition-all cursor-pointer">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 bg-sky-100 rounded-full flex items-center justify-center">
                      <span className="text-sky-600 font-semibold text-sm">
                        {patient.name.split(' ').map(n => n[0]).join('')}
                      </span>
                    </div>
                    <div>
                      <p className="font-medium text-slate-900">{patient.name}</p>
                      <p className="text-sm text-slate-500">{patient.phone}</p>
                    </div>
                  </div>
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                    patient.language === 'hausa' ? 'bg-orange-100 text-orange-600' : 'bg-blue-100 text-blue-600'
                  }`}>
                    {patient.language === 'hausa' ? 'Hausa' : 'Français'}
                  </span>
                </div>
                
                {patient.lastVisit && (
                  <p className="text-sm text-slate-500">
                    Dernière visite: {new Date(patient.lastVisit).toLocaleDateString('fr-FR')}
                  </p>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );

  const renderPatients = () => (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-slate-900">Gestion des patients</h2>
        <button className="inline-flex items-center px-4 py-2 bg-sky-600 text-white text-sm font-medium rounded-md hover:bg-sky-700 transition-colors">
          <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
          </svg>
          Nouveau patient
        </button>
      </div>

      <div className="bg-white rounded-lg shadow-sm border border-slate-200 p-6">
        <div className="space-y-4">
          <div className="max-w-md">
            <input 
              type="text"
              placeholder="Rechercher un patient (nom, téléphone...)"
              className="w-full px-3 py-2 border border-slate-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-sky-500"
            />
          </div>
          
          <div className="space-y-2">
            {recentPatients.map((patient) => (
              <div key={patient.id} className="flex items-center justify-between p-4 hover:bg-slate-50 rounded-lg transition-colors">
                <div className="flex items-center space-x-4">
                  <div className="w-10 h-10 bg-sky-100 rounded-full flex items-center justify-center">
                    <span className="text-sky-600 font-semibold">
                      {patient.name.split(' ').map(n => n[0]).join('')}
                    </span>
                  </div>
                  <div>
                    <div className="font-medium text-slate-900">{patient.name}</div>
                    <div className="text-sm text-slate-600">{patient.phone}</div>
                  </div>
                </div>
                <div className="flex items-center space-x-3">
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                    patient.language === 'hausa' ? 'bg-orange-100 text-orange-600' : 'bg-blue-100 text-blue-600'
                  }`}>
                    {patient.language === 'hausa' ? 'Hausa' : 'Français'}
                  </span>
                  <button className="text-sm text-sky-600 hover:text-sky-700 font-medium">
                    Modifier
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );

  const renderAppointments = () => (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-slate-900">Gestion des rendez-vous</h2>
        <button className="inline-flex items-center px-4 py-2 bg-sky-600 text-white text-sm font-medium rounded-md hover:bg-sky-700 transition-colors">
          <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
          </svg>
          Programmer rendez-vous
        </button>
      </div>

      <div className="bg-white rounded-lg shadow-sm border border-slate-200 p-6">
        <div className="space-y-6">
          <div className="flex space-x-4">
            <button className="px-4 py-2 bg-sky-100 text-sky-700 text-sm font-medium rounded-md">Aujourd'hui</button>
            <button className="px-4 py-2 text-slate-600 text-sm font-medium rounded-md hover:bg-slate-100">Cette semaine</button>
            <button className="px-4 py-2 text-slate-600 text-sm font-medium rounded-md hover:bg-slate-100">Ce mois</button>
          </div>
          
          <div className="space-y-2">
            {todaysAppointments.map((appointment) => (
              <div key={appointment.id} className="flex items-center justify-between p-4 hover:bg-slate-50 rounded-lg transition-colors">
                <div className="flex items-center space-x-4">
                  <div className="text-sm font-mono text-slate-600 min-w-[4rem]">
                    {appointment.time}
                  </div>
                  <div>
                    <div className="font-medium text-slate-900">{appointment.patientName}</div>
                    <div className="text-sm text-slate-600">{appointment.service}</div>
                  </div>
                </div>
                <div className="flex items-center space-x-3">
                  {getStatusBadge(appointment.status)}
                  <button className="text-sm text-sky-600 hover:text-sky-700 font-medium">
                    Modifier
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Modern Header */}
      <header className="bg-white shadow-sm border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center space-x-8">
              <h1 className="text-xl font-bold text-sky-600">🏥 SahaCare</h1>
              
              <nav className="flex space-x-1">
                <button
                  onClick={() => setActiveTab('dashboard')}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                    activeTab === 'dashboard'
                      ? 'bg-sky-100 text-sky-700'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                  }`}
                >
                  <svg className="w-4 h-4 inline mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2H5a2 2 0 00-2-2z" />
                  </svg>
                  Tableau de bord
                </button>
                <button
                  onClick={() => setActiveTab('patients')}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                    activeTab === 'patients'
                      ? 'bg-sky-100 text-sky-700'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                  }`}
                >
                  <svg className="w-4 h-4 inline mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                  </svg>
                  Patients
                </button>
                <button
                  onClick={() => setActiveTab('appointments')}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                    activeTab === 'appointments'
                      ? 'bg-sky-100 text-sky-700'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                  }`}
                >
                  <svg className="w-4 h-4 inline mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                  Rendez-vous
                </button>
              </nav>
            </div>

            <div className="flex items-center space-x-4">
              <button className="p-2 text-slate-400 hover:text-slate-500">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-5 5v-5z" />
                </svg>
              </button>
              <button 
                onClick={() => setLanguage(language === 'french' ? 'hausa' : 'french')}
                className="px-3 py-1 text-sm font-medium text-slate-600 hover:text-slate-800 bg-slate-100 rounded-md"
              >
                {language === 'french' ? 'FR' : 'HA'}
              </button>
              <button className="p-2 text-slate-400 hover:text-slate-500">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {activeTab === 'dashboard' && renderDashboard()}
        {activeTab === 'patients' && renderPatients()}
        {activeTab === 'appointments' && renderAppointments()}
      </main>
    </div>
  );
};

export default ModernSahaCareFixed;