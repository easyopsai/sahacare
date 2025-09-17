import React, { useState } from 'react';
import {
  CalendarIcon,
  UsersIcon,
  DocumentTextIcon,
  BellIcon,
  MagnifyingGlassIcon,
  PlusIcon,
  ChevronRightIcon,
  SignalIcon,
  ClockIcon,
  Bars3Icon,
  XMarkIcon,
  GlobeAltIcon,
  HeartIcon
} from '@heroicons/react/24/outline';
import {
  CheckCircleIcon as CheckCircleIconSolid,
  ClockIcon as ClockIconSolid,
  ExclamationTriangleIcon as ExclamationTriangleIconSolid
} from '@heroicons/react/24/solid';

// Ultra-modern interfaces
interface Patient {
  id: string;
  name: string;
  phone: string;
  language: 'french' | 'hausa';
  lastVisit?: string;
  status: 'active' | 'waiting' | 'completed';
  medicalAlerts?: string[];
}

interface Appointment {
  id: string;
  patientName: string;
  time: string;
  service: string;
  status: 'confirmed' | 'pending' | 'completed';
  cost: number;
}

const UltraModernSahaCareApp: React.FC = () => {
  const [activeView, setActiveView] = useState<'dashboard' | 'patients' | 'appointments'>('dashboard');
  const [language, setLanguage] = useState<'french' | 'hausa'>('french');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Sample data
  const todaysAppointments: Appointment[] = [
    { id: '1', patientName: 'Amina Moussa', time: '09:00', service: 'Consultation générale', status: 'confirmed', cost: 2500 },
    { id: '2', patientName: 'Ibrahim Sani', time: '09:30', service: 'Pédiatrie', status: 'pending', cost: 3000 },
    { id: '3', patientName: 'Fatima Ali', time: '10:00', service: 'Anténatal', status: 'confirmed', cost: 2000 },
    { id: '4', patientName: 'Moussa Garba', time: '10:30', service: 'Consultation générale', status: 'completed', cost: 2500 }
  ];

  const recentPatients: Patient[] = [
    { id: '1', name: 'Amina Moussa', phone: '+227 90 12 34 56', language: 'hausa', lastVisit: '2025-09-03', status: 'waiting', medicalAlerts: ['Diabète'] },
    { id: '2', name: 'Ibrahim Sani', phone: '+227 91 23 45 67', language: 'french', lastVisit: '2025-09-01', status: 'completed' },
    { id: '3', name: 'Fatima Ali', phone: '+227 92 34 56 78', language: 'hausa', lastVisit: '2025-08-28', status: 'active', medicalAlerts: ['Allergie pénicilline'] }
  ];

  const getStatusBadge = (status: Appointment['status']) => {
    if (status === 'confirmed') {
      return (
        <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-emerald-50 text-emerald-600 border border-emerald-200">
          <CheckCircleIconSolid className="w-3 h-3 mr-1" />
          {language === 'french' ? 'Confirmé' : 'An tabbatar'}
        </span>
      );
    } else if (status === 'pending') {
      return (
        <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-amber-50 text-amber-600 border border-amber-200">
          <ClockIconSolid className="w-3 h-3 mr-1" />
          {language === 'french' ? 'En attente' : 'Ana jira'}
        </span>
      );
    } else if (status === 'completed') {
      return (
        <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-slate-100 text-slate-600 border border-slate-200">
          {language === 'french' ? 'Terminé' : 'An gama'}
        </span>
      );
    }
    return null;
  };

  const navigation = [
    { id: 'dashboard', icon: CalendarIcon, label: language === 'french' ? 'Tableau de bord' : 'Dashboard' },
    { id: 'patients', icon: UsersIcon, label: language === 'french' ? 'Patients' : 'Marasa' },
    { id: 'appointments', icon: DocumentTextIcon, label: language === 'french' ? 'Rendez-vous' : 'Alkawalin' }
  ];

  const renderDashboard = () => (
    <div className="space-y-8">
      {/* Ultra-Modern Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="p-6 bg-gradient-to-br from-sky-50 to-sky-100 rounded-2xl border border-sky-200 shadow-sm hover:shadow-md transition-all duration-300">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-3xl font-bold text-sky-700">24</p>
              <p className="text-sm text-sky-600 mt-1">{language === 'french' ? 'Rendez-vous aujourd\'hui' : 'Alkawalin yau'}</p>
              <p className="text-xs text-emerald-600 font-medium mt-2">+12%</p>
            </div>
            <CalendarIcon className="w-8 h-8 text-sky-500" />
          </div>
        </div>

        <div className="p-6 bg-gradient-to-br from-emerald-50 to-emerald-100 rounded-2xl border border-emerald-200 shadow-sm hover:shadow-md transition-all duration-300">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-3xl font-bold text-emerald-700">18</p>
              <p className="text-sm text-emerald-600 mt-1">{language === 'french' ? 'Patients confirmés' : 'Marasa da aka tabbatar'}</p>
              <p className="text-xs text-emerald-600 font-medium mt-2">+5%</p>
            </div>
            <CheckCircleIconSolid className="w-8 h-8 text-emerald-500" />
          </div>
        </div>

        <div className="p-6 bg-gradient-to-br from-amber-50 to-amber-100 rounded-2xl border border-amber-200 shadow-sm hover:shadow-md transition-all duration-300">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-3xl font-bold text-amber-700">3</p>
              <p className="text-sm text-amber-600 mt-1">{language === 'french' ? 'En attente' : 'Ana jira'}</p>
              <p className="text-xs text-slate-500 font-medium mt-2">0%</p>
            </div>
            <ClockIconSolid className="w-8 h-8 text-amber-500" />
          </div>
        </div>

        <div className="p-6 bg-gradient-to-br from-slate-50 to-slate-100 rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition-all duration-300">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-3xl font-bold text-slate-700">156</p>
              <p className="text-sm text-slate-600 mt-1">{language === 'french' ? 'Total patients' : 'Dukan marasa'}</p>
              <p className="text-xs text-emerald-600 font-medium mt-2">+8%</p>
            </div>
            <UsersIcon className="w-8 h-8 text-slate-500" />
          </div>
        </div>
      </div>

      {/* Today's Appointments - Ultra Modern Design */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-6 border-b border-slate-100 bg-gradient-to-r from-white to-slate-50">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-bold text-slate-900">{language === 'french' ? 'Planning d\'aujourd\'hui' : 'Shirin yau'}</h2>
            <button className="inline-flex items-center px-4 py-2 bg-sky-500 hover:bg-sky-600 text-white rounded-xl font-medium transition-all duration-200 shadow-sm hover:shadow-md">
              <PlusIcon className="w-5 h-5 mr-2" />
              {language === 'french' ? 'Nouveau' : 'Sabo'}
            </button>
          </div>
        </div>
        
        <div className="divide-y divide-slate-50">
          {todaysAppointments.map((appointment) => (
            <div key={appointment.id} className="p-6 hover:bg-slate-50 transition-colors duration-200 cursor-pointer group">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-4">
                  <div className="w-14 h-14 bg-gradient-to-br from-sky-100 to-sky-200 rounded-2xl flex items-center justify-center shadow-sm">
                    <span className="text-sky-700 font-bold text-sm">{appointment.time}</span>
                  </div>
                  <div className="flex-1">
                    <p className="text-lg font-semibold text-slate-900 group-hover:text-sky-600 transition-colors">
                      {appointment.patientName}
                    </p>
                    <p className="text-slate-600">{appointment.service}</p>
                    <p className="text-sm font-medium text-emerald-600 mt-1">{appointment.cost} FCFA</p>
                  </div>
                </div>
                <div className="flex items-center space-x-4">
                  {getStatusBadge(appointment.status)}
                  <ChevronRightIcon className="w-5 h-5 text-slate-400 group-hover:text-slate-600 transition-colors" />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Recent Patients - Ultra Modern Grid */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-6 border-b border-slate-100 bg-gradient-to-r from-white to-slate-50">
          <h2 className="text-2xl font-bold text-slate-900">{language === 'french' ? 'Patients récents' : 'Marasa na baya-bayan nan'}</h2>
        </div>
        
        <div className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {recentPatients.map((patient) => (
              <div key={patient.id} className="p-5 border border-slate-200 rounded-2xl hover:border-sky-300 hover:shadow-lg transition-all duration-300 cursor-pointer group bg-white">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center space-x-3">
                    <div className="w-12 h-12 bg-gradient-to-br from-sky-100 to-sky-200 rounded-2xl flex items-center justify-center shadow-sm">
                      <span className="text-sky-700 font-bold text-sm">
                        {patient.name.split(' ').map(n => n[0]).join('')}
                      </span>
                    </div>
                    <div>
                      <p className="font-semibold text-slate-900 group-hover:text-sky-600 transition-colors">
                        {patient.name}
                      </p>
                      <p className="text-sm text-slate-500">{patient.phone}</p>
                    </div>
                  </div>
                </div>
                
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-slate-500">{language === 'french' ? 'Langue:' : 'Harshe:'}</span>
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                      patient.language === 'hausa' ? 'bg-orange-100 text-orange-600' : 'bg-blue-100 text-blue-600'
                    }`}>
                      {patient.language === 'hausa' ? 'Hausa' : 'Français'}
                    </span>
                  </div>
                  
                  {patient.medicalAlerts && patient.medicalAlerts.length > 0 && (
                    <div className="flex items-center space-x-2">
                      <ExclamationTriangleIconSolid className="w-4 h-4 text-amber-500" />
                      <span className="text-sm text-amber-600 font-medium">{patient.medicalAlerts[0]}</span>
                    </div>
                  )}
                  
                  {patient.lastVisit && (
                    <p className="text-sm text-slate-500">
                      {language === 'french' ? 'Dernière visite:' : 'Ziyara ta karshe:'} {patient.lastVisit}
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

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      {/* Ultra-Modern Header */}
      <header className="bg-white/80 backdrop-blur-md border-b border-slate-200 sticky top-0 z-50 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            {/* Logo and Mobile Menu */}
            <div className="flex items-center space-x-4">
              <button
                onClick={() => setSidebarOpen(!sidebarOpen)}
                className="lg:hidden p-2 rounded-xl hover:bg-slate-100 transition-colors"
              >
                {sidebarOpen ? <XMarkIcon className="w-6 h-6" /> : <Bars3Icon className="w-6 h-6" />}
              </button>
              
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-gradient-to-br from-sky-500 to-sky-600 rounded-2xl flex items-center justify-center shadow-sm">
                  <HeartIcon className="w-6 h-6 text-white" />
                </div>
                <h1 className="text-2xl font-bold bg-gradient-to-r from-sky-600 to-sky-700 bg-clip-text text-transparent">
                  SahaCare
                </h1>
              </div>
            </div>

            {/* Desktop Navigation */}
            <nav className="hidden lg:flex space-x-2">
              {navigation.map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.id}
                    onClick={() => setActiveView(item.id as any)}
                    className={`flex items-center space-x-2 px-4 py-2 rounded-xl font-medium transition-all duration-200 ${
                      activeView === item.id
                        ? 'bg-sky-100 text-sky-700 shadow-sm'
                        : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                    }`}
                  >
                    <Icon className="w-5 h-5" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>

            {/* Right Controls */}
            <div className="flex items-center space-x-3">
              <div className="flex items-center space-x-2 px-3 py-1 bg-slate-100 rounded-full">
                <SignalIcon className="w-4 h-4 text-amber-500" />
                <span className="text-xs font-medium text-slate-600">2G</span>
              </div>

              <button
                onClick={() => setLanguage(language === 'french' ? 'hausa' : 'french')}
                className="flex items-center space-x-1 px-3 py-2 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors"
              >
                <GlobeAltIcon className="w-4 h-4 text-slate-600" />
                <span className="text-sm font-medium text-slate-600">{language === 'french' ? 'FR' : 'HA'}</span>
              </button>

              <button className="p-2 hover:bg-slate-100 rounded-xl transition-colors relative">
                <BellIcon className="w-5 h-5 text-slate-600" />
                <div className="absolute -top-1 -right-1 w-3 h-3 bg-red-500 rounded-full"></div>
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Mobile Sidebar */}
      {sidebarOpen && (
        <div className="lg:hidden fixed inset-0 z-40 bg-black/50 backdrop-blur-sm" onClick={() => setSidebarOpen(false)}>
          <div className="fixed left-0 top-0 h-full w-64 bg-white/95 backdrop-blur-md p-6 shadow-2xl border-r border-slate-200">
            <div className="space-y-4 mt-8">
              {navigation.map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.id}
                    onClick={() => {
                      setActiveView(item.id as any);
                      setSidebarOpen(false);
                    }}
                    className={`flex items-center space-x-3 w-full px-4 py-3 rounded-xl font-medium transition-all duration-200 ${
                      activeView === item.id
                        ? 'bg-sky-100 text-sky-700'
                        : 'text-slate-600 hover:bg-slate-100'
                    }`}
                  >
                    <Icon className="w-5 h-5" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {activeView === 'dashboard' && renderDashboard()}
        {activeView === 'patients' && (
          <div className="text-center py-16">
            <div className="w-24 h-24 bg-gradient-to-br from-sky-100 to-sky-200 rounded-3xl flex items-center justify-center mx-auto mb-6">
              <UsersIcon className="w-12 h-12 text-sky-600" />
            </div>
            <h3 className="text-2xl font-bold text-slate-900 mb-3">{language === 'french' ? 'Gestion des patients' : 'Sarrafa marasa'}</h3>
            <p className="text-slate-600 text-lg">{language === 'french' ? 'Interface en développement' : 'Ana gina interface'}</p>
          </div>
        )}
        {activeView === 'appointments' && (
          <div className="text-center py-16">
            <div className="w-24 h-24 bg-gradient-to-br from-emerald-100 to-emerald-200 rounded-3xl flex items-center justify-center mx-auto mb-6">
              <DocumentTextIcon className="w-12 h-12 text-emerald-600" />
            </div>
            <h3 className="text-2xl font-bold text-slate-900 mb-3">{language === 'french' ? 'Gestion des rendez-vous' : 'Sarrafa alkawalin'}</h3>
            <p className="text-slate-600 text-lg">{language === 'french' ? 'Interface en développement' : 'Ana gina interface'}</p>
          </div>
        )}
      </main>
    </div>
  );
};

export default UltraModernSahaCareApp;