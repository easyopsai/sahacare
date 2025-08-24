import React, { useState, useEffect } from 'react';
import AppointmentBlock from './AppointmentBlock';
import BilingualForm from './BilingualForm';
import AppointmentDetailsModal from './AppointmentDetailsModal';

interface Appointment {
  id: string;
  patientName: string;
  patientId?: string;
  doctorName?: string;
  doctorId?: string;
  service: string;
  startTime: Date;
  endTime: Date;
  status: 'confirmed' | 'pending' | 'cancelled' | 'completed' | 'no-show' | 'in-progress';
  language: 'hausa' | 'french';
  token?: string;
  paymentStatus?: 'pending' | 'paid' | 'partial' | 'failed';
  amount?: number;
  symptoms?: string;
  notes?: string;
  familyProxy?: {
    name: string;
    relationship: string;
  };
}

interface AppointmentDashboardProps {
  appointments: Appointment[];
  currentLanguage: 'hausa' | 'french';
  onAppointmentUpdate: (appointment: Appointment) => void;
  onAppointmentCreate: (appointmentData: any) => void;
  onAppointmentCancel: (appointmentId: string, reason: string) => void;
  onAppointmentReschedule: (appointmentId: string, newDate: string, newTime: string) => void;
  userRole?: 'admin' | 'manager' | 'receptionist' | 'doctor';
}

const translations = {
  hausa: {
    title: 'Tsarin Gudanar da Aloka',
    todaysAppointments: 'Aloka na Yau',
    viewModes: {
      today: 'Yau',
      week: 'Mako',
      month: 'Wata',
      list: 'Jeri'
    },
    filters: {
      all: 'Duka',
      confirmed: 'An tabbatar',
      pending: 'Ana jira',
      cancelled: 'An soke',
      completed: 'An gama',
      inProgress: 'Ana gudana'
    },
    stats: {
      totalToday: 'Jimlar Yau',
      confirmed: 'An tabbatar',
      pending: 'Ana jira',
      completed: 'An gama',
      revenue: 'Kudin Yau'
    },
    actions: {
      newAppointment: 'Aloka Sabuwa',
      search: 'Bincika',
      filter: 'Tace',
      refresh: 'Sabunta'
    },
    appointment: {
      patient: 'Majiyyaci',
      doctor: 'Likita',
      service: 'Sabis',
      time: 'Lokaci',
      status: 'Yanayi',
      payment: 'Biya',
      token: 'Lamba'
    },
    empty: {
      title: 'Babu Aloka',
      description: 'Babu aloka da suke daidai da zaɓinku.',
      createFirst: 'Yi Aloka na Farko'
    }
  },
  french: {
    title: 'Tableau de Bord des Rendez-vous',
    todaysAppointments: 'Rendez-vous d\'Aujourd\'hui',
    viewModes: {
      today: 'Aujourd\'hui',
      week: 'Semaine',
      month: 'Mois',
      list: 'Liste'
    },
    filters: {
      all: 'Tous',
      confirmed: 'Confirmés',
      pending: 'En attente',
      cancelled: 'Annulés',
      completed: 'Terminés',
      inProgress: 'En cours'
    },
    stats: {
      totalToday: 'Total Aujourd\'hui',
      confirmed: 'Confirmés',
      pending: 'En attente',
      completed: 'Terminés',
      revenue: 'Revenus du Jour'
    },
    actions: {
      newAppointment: 'Nouveau RDV',
      search: 'Rechercher',
      filter: 'Filtrer',
      refresh: 'Actualiser'
    },
    appointment: {
      patient: 'Patient',
      doctor: 'Médecin',
      service: 'Service',
      time: 'Heure',
      status: 'Statut',
      payment: 'Paiement',
      token: 'Token'
    },
    empty: {
      title: 'Aucun Rendez-vous',
      description: 'Aucun rendez-vous ne correspond aux critères sélectionnés.',
      createFirst: 'Créer le Premier RDV'
    }
  }
};

const AppointmentDashboard: React.FC<AppointmentDashboardProps> = ({
  appointments,
  currentLanguage,
  onAppointmentUpdate,
  onAppointmentCreate,
  onAppointmentCancel,
  onAppointmentReschedule,
  userRole = 'receptionist'
}) => {
  const [viewMode, setViewMode] = useState<'today' | 'week' | 'month' | 'list'>('today');
  const [selectedStatus, setSelectedStatus] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [showNewAppointmentForm, setShowNewAppointmentForm] = useState(false);
  const [selectedAppointment, setSelectedAppointment] = useState<Appointment | null>(null);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [selectedDate, setSelectedDate] = useState(new Date());

  const t = translations[currentLanguage];

  // Filter appointments based on current filters
  const filteredAppointments = appointments.filter(appointment => {
    const matchesSearch = searchQuery === '' || 
      appointment.patientName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      appointment.service.toLowerCase().includes(searchQuery.toLowerCase()) ||
      appointment.token?.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesStatus = selectedStatus === 'all' || appointment.status === selectedStatus;

    const matchesDate = viewMode === 'today' 
      ? appointment.startTime.toDateString() === selectedDate.toDateString()
      : true; // For now, other view modes show all

    return matchesSearch && matchesStatus && matchesDate;
  });

  // Calculate statistics
  const todaysAppointments = appointments.filter(apt => 
    apt.startTime.toDateString() === new Date().toDateString()
  );

  const stats = {
    total: todaysAppointments.length,
    confirmed: todaysAppointments.filter(apt => apt.status === 'confirmed').length,
    pending: todaysAppointments.filter(apt => apt.status === 'pending').length,
    completed: todaysAppointments.filter(apt => apt.status === 'completed').length,
    revenue: todaysAppointments
      .filter(apt => apt.status === 'completed' && apt.paymentStatus === 'paid')
      .reduce((sum, apt) => sum + (apt.amount || 0), 0)
  };

  // Group appointments by time for better display
  const groupedAppointments = filteredAppointments.reduce((groups, appointment) => {
    const timeKey = appointment.startTime.toLocaleTimeString('fr-FR', { 
      hour: '2-digit', 
      minute: '2-digit' 
    });
    
    if (!groups[timeKey]) {
      groups[timeKey] = [];
    }
    groups[timeKey].push(appointment);
    return groups;
  }, {} as Record<string, Appointment[]>);

  const handleAppointmentClick = (appointment: Appointment) => {
    setSelectedAppointment(appointment);
    setShowDetailsModal(true);
  };

  const handleCloseDetails = () => {
    setShowDetailsModal(false);
    setSelectedAppointment(null);
  };

  // Convert Appointment to AppointmentDetails for the modal
  const convertToAppointmentDetails = (appointment: Appointment) => {
    return {
      id: appointment.id,
      patientInfo: {
        id: appointment.patientId || '',
        name: appointment.patientName,
        phoneNumber: '+227 90 12 34 56', // Mock data
        dateOfBirth: '1985-01-01', // Mock data
        gender: 'female' as const,
        preferredLanguage: appointment.language
      },
      doctorName: appointment.doctorName || 'Dr. Aisha Mamman',
      service: appointment.service,
      date: appointment.startTime.toISOString().split('T')[0],
      time: appointment.startTime.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }),
      duration: (appointment.endTime.getTime() - appointment.startTime.getTime()) / (1000 * 60),
      status: appointment.status as any,
      paymentStatus: appointment.paymentStatus || 'pending',
      amount: appointment.amount || 2500,
      ...(appointment.notes && { notes: appointment.notes })
    };
  };

  return (
    <div className="appointment-dashboard bg-white rounded-lg border border-gray-200 shadow-sm">
      {/* Header */}
      <div className="border-b border-gray-200 p-6">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">
              📝 {t.title}
            </h1>
            <p className="text-gray-600">
              {currentLanguage === 'hausa' 
                ? `${selectedDate.toLocaleDateString('ha-NE')} - ${stats.total} aloka`
                : `${selectedDate.toLocaleDateString('fr-FR')} - ${stats.total} rendez-vous`
              }
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-4">
            {/* Date Navigation */}
            <div className="flex items-center space-x-2">
              <button
                onClick={() => setSelectedDate(new Date(selectedDate.getTime() - 24*60*60*1000))}
                className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
                title={currentLanguage === 'hausa' ? 'Jiya' : 'Hier'}
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                </svg>
              </button>
              <span className="text-sm font-medium text-gray-700 min-w-[120px] text-center">
                {selectedDate.toLocaleDateString(currentLanguage === 'hausa' ? 'ha-NE' : 'fr-FR')}
              </span>
              <button
                onClick={() => setSelectedDate(new Date(selectedDate.getTime() + 24*60*60*1000))}
                className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
                title={currentLanguage === 'hausa' ? 'Gobe' : 'Demain'}
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </button>
            </div>

            {/* View Mode Toggle */}
            <div className="flex rounded-lg border border-gray-200 bg-gray-50 p-1">
              {(Object.keys(t.viewModes) as Array<keyof typeof t.viewModes>).map((mode) => (
                <button
                  key={mode}
                  onClick={() => setViewMode(mode)}
                  className={`px-3 py-1 text-sm font-medium rounded transition-colors ${
                    viewMode === mode 
                      ? 'bg-white text-blue-600 shadow-sm' 
                      : 'text-gray-600 hover:text-gray-900'
                  }`}
                >
                  {t.viewModes[mode]}
                </button>
              ))}
            </div>

            {/* New Appointment Button */}
            <button
              onClick={() => setShowNewAppointmentForm(!showNewAppointmentForm)}
              className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                showNewAppointmentForm
                  ? 'bg-green-600 text-white' 
                  : 'bg-blue-600 text-white hover:bg-blue-700'
              }`}
            >
              <span className="mr-2">+</span>
              {t.actions.newAppointment}
            </button>
          </div>
        </div>

        {/* Statistics */}
        <div className="mt-6 grid grid-cols-2 md:grid-cols-5 gap-4">
          <div className="bg-blue-50 rounded-lg p-4">
            <div className="text-2xl font-bold text-blue-600">{stats.total}</div>
            <div className="text-sm text-blue-800">{t.stats.totalToday}</div>
          </div>
          <div className="bg-green-50 rounded-lg p-4">
            <div className="text-2xl font-bold text-green-600">{stats.confirmed}</div>
            <div className="text-sm text-green-800">{t.stats.confirmed}</div>
          </div>
          <div className="bg-yellow-50 rounded-lg p-4">
            <div className="text-2xl font-bold text-yellow-600">{stats.pending}</div>
            <div className="text-sm text-yellow-800">{t.stats.pending}</div>
          </div>
          <div className="bg-purple-50 rounded-lg p-4">
            <div className="text-2xl font-bold text-purple-600">{stats.completed}</div>
            <div className="text-sm text-purple-800">{t.stats.completed}</div>
          </div>
          <div className="bg-gray-50 rounded-lg p-4">
            <div className="text-2xl font-bold text-gray-600">
              {(stats.revenue / 1000).toFixed(1)}k
            </div>
            <div className="text-sm text-gray-800">{t.stats.revenue}</div>
          </div>
        </div>

        {/* Search and Filters */}
        <div className="mt-6 flex flex-col sm:flex-row gap-4">
          {/* Search */}
          <div className="flex-1">
            <div className="relative">
              <svg className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
              <input
                type="text"
                placeholder={currentLanguage === 'hausa' ? 'Binciki sunan majiyyaci ko sabis...' : 'Rechercher patient ou service...'}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>

          {/* Status Filter */}
          <select
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value)}
            className="px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="all">{t.filters.all}</option>
            <option value="confirmed">{t.filters.confirmed}</option>
            <option value="pending">{t.filters.pending}</option>
            <option value="cancelled">{t.filters.cancelled}</option>
            <option value="completed">{t.filters.completed}</option>
            <option value="in-progress">{t.filters.inProgress}</option>
          </select>
        </div>
      </div>

      {/* New Appointment Form */}
      {showNewAppointmentForm && (
        <div className="border-b border-gray-200 p-6 bg-gray-50">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            {t.actions.newAppointment}
          </h3>
          <BilingualForm
            currentLanguage={currentLanguage}
            onLanguageChange={() => {}}
            onSubmit={(data) => {
              onAppointmentCreate(data);
              setShowNewAppointmentForm(false);
            }}
            networkStatus="online"
            formType="appointment-booking"
          />
        </div>
      )}

      {/* Main Content */}
      <div className="p-6">
        {filteredAppointments.length === 0 ? (
          // Empty State
          <div className="text-center py-12">
            <div className="text-6xl mb-4">📝</div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              {t.empty.title}
            </h3>
            <p className="text-gray-500 mb-6">
              {t.empty.description}
            </p>
            <button
              onClick={() => setShowNewAppointmentForm(true)}
              className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              {t.empty.createFirst}
            </button>
          </div>
        ) : viewMode === 'list' ? (
          // List View
          <div className="space-y-4">
            {filteredAppointments.map((appointment) => (
              <div
                key={appointment.id}
                className="bg-white border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow cursor-pointer"
                onClick={() => handleAppointmentClick(appointment)}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-4">
                    <div className={`w-12 h-12 rounded-full flex items-center justify-center text-white font-semibold ${
                      appointment.status === 'confirmed' ? 'bg-green-500' :
                      appointment.status === 'pending' ? 'bg-yellow-500' :
                      appointment.status === 'completed' ? 'bg-blue-500' :
                      appointment.status === 'cancelled' ? 'bg-red-500' :
                      'bg-orange-500'
                    }`}>
                      {appointment.patientName.charAt(0)}
                    </div>
                    <div>
                      <h4 className="text-lg font-semibold text-gray-900">
                        {appointment.patientName}
                      </h4>
                      <p className="text-sm text-gray-600">{appointment.service}</p>
                      <p className="text-xs text-gray-500">
                        {appointment.startTime.toLocaleTimeString('fr-FR', { 
                          hour: '2-digit', 
                          minute: '2-digit' 
                        })} - {appointment.endTime.toLocaleTimeString('fr-FR', { 
                          hour: '2-digit', 
                          minute: '2-digit' 
                        })}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center space-x-4">
                    {appointment.token && (
                      <div className="text-xs bg-gray-100 px-2 py-1 rounded">
                        #{appointment.token}
                      </div>
                    )}
                    <div className={`px-3 py-1 rounded-full text-xs font-medium ${
                      appointment.status === 'confirmed' ? 'bg-green-100 text-green-800' :
                      appointment.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                      appointment.status === 'completed' ? 'bg-blue-100 text-blue-800' :
                      appointment.status === 'cancelled' ? 'bg-red-100 text-red-800' :
                      'bg-orange-100 text-orange-800'
                    }`}>
                      {t.filters[appointment.status as keyof typeof t.filters]}
                    </div>
                    <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                    </svg>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          // Time-grouped View (Today/Week/Month)
          <div className="space-y-6">
            {Object.keys(groupedAppointments)
              .sort()
              .map((timeKey) => (
                <div key={timeKey} className="border-l-2 border-gray-300 pl-6">
                  <h4 className="text-lg font-semibold text-gray-800 mb-4 flex items-center">
                    <span className="w-2 h-2 bg-gray-400 rounded-full mr-3"></span>
                    {timeKey}
                  </h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {groupedAppointments[timeKey].map((appointment) => (
                      <AppointmentBlock
                        key={appointment.id}
                        appointment={appointment}
                        onClick={() => handleAppointmentClick(appointment)}
                        currentLanguage={currentLanguage}
                      />
                    ))}
                  </div>
                </div>
              ))}
          </div>
        )}
      </div>

      {/* Appointment Details Modal */}
      {selectedAppointment && (
        <AppointmentDetailsModal
          appointment={convertToAppointmentDetails(selectedAppointment)}
          isOpen={showDetailsModal}
          onClose={handleCloseDetails}
          onUpdate={(updatedAppointment) => {
            // Convert back to Appointment format and update
            const updatedApp: Appointment = {
              ...selectedAppointment,
              patientName: updatedAppointment.patientInfo.name,
              service: updatedAppointment.service,
              status: updatedAppointment.status as any,
              paymentStatus: updatedAppointment.paymentStatus,
              ...(updatedAppointment.amount && { amount: updatedAppointment.amount }),
              ...(updatedAppointment.notes && { notes: updatedAppointment.notes })
            };
            onAppointmentUpdate(updatedApp);
            handleCloseDetails();
          }}
          onReschedule={(appointmentId, newDate, newTime) => {
            onAppointmentReschedule(appointmentId, newDate, newTime);
            handleCloseDetails();
          }}
          onCancel={(appointmentId, reason) => {
            onAppointmentCancel(appointmentId, reason);
            handleCloseDetails();
          }}
          currentLanguage={currentLanguage}
          userRole={userRole}
        />
      )}
    </div>
  );
};

export default AppointmentDashboard;