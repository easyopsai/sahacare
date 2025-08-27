import React, { useState, useMemo } from 'react';

interface Appointment {
  id: string;
  patientName: string;
  service: string;
  startTime: Date;
  endTime: Date;
  status: 'confirmed' | 'pending' | 'cancelled' | 'completed' | 'no-show' | 'in-progress';
  language: 'hausa' | 'french';
  token?: string;
  paymentStatus?: 'pending' | 'paid' | 'partial' | 'failed';
  amount?: number;
}

interface CalendarViewProps {
  appointments: Appointment[];
  currentLanguage: 'hausa' | 'french';
  onAppointmentClick: (appointment: Appointment) => void;
  onTimeSlotClick: (date: Date, hour: number) => void;
  onDateSelect: (date: Date) => void;
  selectedDate: Date;
}

const translations = {
  hausa: {
    title: 'Kalandar Aloku',
    today: 'Yau',
    week: 'Mako',
    month: 'Wata',
    newAppointment: 'Aloka Sabuwa',
    noAppointments: 'Babu aloka',
    days: ['Lah', 'Lit', 'Tal', 'Lar', 'Alh', 'Jum', 'Asa'],
    months: [
      'Janairu', 'Faburairu', 'Maris', 'Afirilu', 'Mayu', 'Yuni',
      'Yuli', 'Agusta', 'Satumba', 'Oktoba', 'Nuwamba', 'Disamba'
    ],
    hours: {
      morning: 'Safe',
      afternoon: 'Rana',
      evening: 'Yamma'
    }
  },
  french: {
    title: 'Calendrier des Rendez-vous',
    today: "Aujourd'hui",
    week: 'Semaine',
    month: 'Mois',
    newAppointment: 'Nouveau RDV',
    noAppointments: 'Aucun rendez-vous',
    days: ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'],
    months: [
      'Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin',
      'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre'
    ],
    hours: {
      morning: 'Matin',
      afternoon: 'Après-midi',
      evening: 'Soir'
    }
  }
};

const CalendarView: React.FC<CalendarViewProps> = ({
  appointments,
  currentLanguage,
  onAppointmentClick,
  onTimeSlotClick,
  onDateSelect,
  selectedDate
}) => {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [viewMode, setViewMode] = useState<'month' | 'week'>('month');
  const [expandedDate, setExpandedDate] = useState<Date | null>(null);
  const [showAllAppointments, setShowAllAppointments] = useState(false);
  
  const t = translations[currentLanguage];

  // Get the first day of the current month/week
  const startDate = useMemo(() => {
    if (viewMode === 'month') {
      const firstDay = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1);
      const startOfWeek = new Date(firstDay);
      startOfWeek.setDate(firstDay.getDate() - (firstDay.getDay() === 0 ? 6 : firstDay.getDay() - 1));
      return startOfWeek;
    } else {
      // Week view
      const startOfWeek = new Date(currentDate);
      startOfWeek.setDate(currentDate.getDate() - (currentDate.getDay() === 0 ? 6 : currentDate.getDay() - 1));
      return startOfWeek;
    }
  }, [currentDate, viewMode]);

  // Generate calendar days
  const calendarDays = useMemo(() => {
    const days = [];
    const totalDays = viewMode === 'month' ? 42 : 7; // 6 weeks for month, 1 week for week view
    
    for (let i = 0; i < totalDays; i++) {
      const day = new Date(startDate);
      day.setDate(startDate.getDate() + i);
      days.push(day);
    }
    return days;
  }, [startDate, viewMode]);

  // Get appointments for a specific date
  const getAppointmentsForDate = (date: Date): Appointment[] => {
    return appointments.filter(apt => 
      apt.startTime.toDateString() === date.toDateString()
    );
  };

  // Generate time slots (8 AM to 6 PM)
  const timeSlots = useMemo(() => {
    const slots = [];
    for (let hour = 8; hour <= 18; hour++) {
      slots.push(hour);
    }
    return slots;
  }, []);

  const formatTime = (hour: number): string => {
    return `${hour.toString().padStart(2, '0')}:00`;
  };

  const getStatusColor = (status: string): string => {
    const colors = {
      confirmed: 'bg-green-500',
      pending: 'bg-orange-500',
      cancelled: 'bg-red-500',
      completed: 'bg-blue-500',
      'in-progress': 'bg-purple-500',
      'no-show': 'bg-gray-500'
    };
    return colors[status as keyof typeof colors] || 'bg-gray-500';
  };

  const isToday = (date: Date): boolean => {
    const today = new Date();
    return date.toDateString() === today.toDateString();
  };

  const isSelected = (date: Date): boolean => {
    return date.toDateString() === selectedDate.toDateString();
  };

  const isCurrentMonth = (date: Date): boolean => {
    return date.getMonth() === currentDate.getMonth();
  };

  const isPastDate = (date: Date): boolean => {
    const today = new Date();
    today.setHours(0, 0, 0, 0); // Reset time to start of day
    const compareDate = new Date(date);
    compareDate.setHours(0, 0, 0, 0);
    return compareDate < today;
  };

  const navigateDate = (direction: 'prev' | 'next') => {
    const newDate = new Date(currentDate);
    if (viewMode === 'month') {
      newDate.setMonth(currentDate.getMonth() + (direction === 'next' ? 1 : -1));
    } else {
      newDate.setDate(currentDate.getDate() + (direction === 'next' ? 7 : -7));
    }
    setCurrentDate(newDate);
  };

  if (viewMode === 'week') {
    return (
      <div className="calendar-view bg-white rounded-lg border border-gray-200 shadow-sm">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">{t.title}</h1>
            <p className="text-sm text-gray-600 mt-1">
              {currentDate.toLocaleDateString(currentLanguage === 'hausa' ? 'ha-NE' : 'fr-FR')}
            </p>
          </div>
          
          <div className="flex items-center space-x-4">
            <div className="flex rounded-lg border border-gray-300 bg-white">
              <button
                onClick={() => setViewMode('week')}
                className={`px-3 py-1.5 text-sm font-medium rounded-l-lg transition-colors ${
                  viewMode === 'week' ? 'bg-gray-900 text-white' : 'text-gray-600 hover:bg-gray-50'
                }`}
              >
                {t.week}
              </button>
              <button
                onClick={() => setViewMode('month')}
                className={`px-3 py-1.5 text-sm font-medium rounded-r-lg transition-colors ${
                  viewMode === ('month' as const) ? 'bg-gray-900 text-white' : 'text-gray-600 hover:bg-gray-50'
                }`}
              >
                {t.month}
              </button>
            </div>

            <div className="flex items-center space-x-2">
              <button
                onClick={() => navigateDate('prev')}
                className="p-2 text-gray-600 hover:text-gray-800 hover:bg-gray-100 rounded-lg"
              >
                ←
              </button>
              <button
                onClick={() => setCurrentDate(new Date())}
                className="px-3 py-1.5 text-sm bg-blue-600 text-white rounded-lg hover:bg-blue-700"
              >
                {t.today}
              </button>
              <button
                onClick={() => navigateDate('next')}
                className="p-2 text-gray-600 hover:text-gray-800 hover:bg-gray-100 rounded-lg"
              >
                →
              </button>
            </div>
          </div>
        </div>

        {/* Week View Grid */}
        <div className="flex">
          {/* Time column */}
          <div className="w-20 border-r border-gray-200">
            <div className="h-12 border-b border-gray-200"></div>
            {timeSlots.map(hour => (
              <div key={hour} className="h-16 border-b border-gray-100 flex items-center justify-center text-xs text-gray-600">
                {formatTime(hour)}
              </div>
            ))}
          </div>

          {/* Days columns */}
          {calendarDays.map((date, dayIndex) => (
            <div key={date.toISOString()} className="flex-1 border-r border-gray-200 last:border-r-0">
              {/* Day header */}
              <div className={`h-12 border-b border-gray-200 flex flex-col items-center justify-center ${
                isToday(date) ? 'bg-blue-50' : ''
              }`}>
                <div className="text-xs text-gray-600">{t.days[dayIndex]}</div>
                <div className={`text-sm font-medium ${
                  isToday(date) ? 'text-blue-600' : 'text-gray-900'
                }`}>
                  {date.getDate()}
                </div>
              </div>

              {/* Time slots */}
              {timeSlots.map(hour => {
                const dateHour = new Date(date);
                dateHour.setHours(hour, 0, 0, 0);
                const hourAppointments = appointments.filter(apt => 
                  apt.startTime.toDateString() === date.toDateString() &&
                  apt.startTime.getHours() === hour
                );
                
                const isPastTimeSlot = dateHour < new Date();

                return (
                  <div
                    key={hour}
                    className={`h-16 border-b border-gray-100 relative ${
                      isPastTimeSlot 
                        ? 'cursor-not-allowed bg-gray-50 opacity-50' 
                        : 'cursor-pointer hover:bg-gray-50'
                    } group`}
                    onClick={() => {
                      if (!isPastTimeSlot) {
                        onTimeSlotClick(date, hour);
                      }
                    }}
                  >
                    {hourAppointments.map((appointment, index) => (
                      <div
                        key={appointment.id}
                        onClick={(e) => {
                          e.stopPropagation();
                          onAppointmentClick(appointment);
                        }}
                        className={`absolute inset-x-1 mt-1 p-1 rounded text-xs text-white cursor-pointer hover:opacity-80 ${
                          getStatusColor(appointment.status)
                        }`}
                        style={{ 
                          top: `${index * 20 + 4}px`,
                          height: '16px',
                          zIndex: 10 
                        }}
                      >
                        <div className="truncate font-medium">
                          {appointment.patientName}
                        </div>
                      </div>
                    ))}
                    
                    {/* Hover overlay for empty slots */}
                    {hourAppointments.length === 0 && !isPastTimeSlot && (
                      <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity">
                        <div className="w-full h-full flex items-center justify-center">
                          <div className="text-xs text-gray-400">+ {t.newAppointment}</div>
                        </div>
                      </div>
                    )}
                    
                    {/* Past time slot indicator */}
                    {hourAppointments.length === 0 && isPastTimeSlot && (
                      <div className="absolute inset-0 flex items-center justify-center">
                        <div className="text-xs text-gray-300">
                          {currentLanguage === 'hausa' ? 'Ya wuce' : 'Passé'}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      </div>
    );
  }

  // Month View
  return (
    <div className="calendar-view bg-white rounded-lg border border-gray-200 shadow-sm">
      {/* Header */}
      <div className="flex items-center justify-between p-6 border-b border-gray-200">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">{t.title}</h1>
          <p className="text-sm text-gray-600 mt-1">
            {t.months[currentDate.getMonth()]} {currentDate.getFullYear()}
          </p>
        </div>
        
        <div className="flex items-center space-x-4">
          <div className="flex rounded-lg border border-gray-300 bg-white">
            <button
              onClick={() => setViewMode('week')}
              className={`px-3 py-1.5 text-sm font-medium rounded-l-lg transition-colors ${
                viewMode === ('week' as const) ? 'bg-gray-900 text-white' : 'text-gray-600 hover:bg-gray-50'
              }`}
            >
              {t.week}
            </button>
            <button
              onClick={() => setViewMode('month')}
              className={`px-3 py-1.5 text-sm font-medium rounded-r-lg transition-colors ${
                viewMode === 'month' ? 'bg-gray-900 text-white' : 'text-gray-600 hover:bg-gray-50'
              }`}
            >
              {t.month}
            </button>
          </div>

          <div className="flex items-center space-x-2">
            <button
              onClick={() => navigateDate('prev')}
              className="p-2 text-gray-600 hover:text-gray-800 hover:bg-gray-100 rounded-lg"
            >
              ←
            </button>
            <button
              onClick={() => setCurrentDate(new Date())}
              className="px-3 py-1.5 text-sm bg-blue-600 text-white rounded-lg hover:bg-blue-700"
            >
              {t.today}
            </button>
            <button
              onClick={() => navigateDate('next')}
              className="p-2 text-gray-600 hover:text-gray-800 hover:bg-gray-100 rounded-lg"
            >
              →
            </button>
          </div>
        </div>
      </div>

      {/* Days header */}
      <div className="grid grid-cols-7 border-b border-gray-200">
        {t.days.map(day => (
          <div key={day} className="p-4 text-center text-sm font-medium text-gray-700">
            {day}
          </div>
        ))}
      </div>

      {/* Calendar grid */}
      <div className="grid grid-cols-7">
        {calendarDays.map((date) => {
          const dayAppointments = getAppointmentsForDate(date);
          const isCurrentMonthDay = isCurrentMonth(date);
          
          return (
            <div
              key={date.toISOString()}
              className={`min-h-[120px] border-b border-r border-gray-100 last:border-r-0 p-2 transition-colors ${
                !isCurrentMonthDay ? 'bg-gray-50 text-gray-400' : ''
              } ${isToday(date) ? 'bg-blue-50' : ''} ${isSelected(date) ? 'ring-2 ring-blue-500' : ''} ${
                isPastDate(date) 
                  ? 'bg-gray-50 opacity-60 cursor-default' 
                  : 'cursor-pointer hover:bg-gray-50'
              }`}
              onClick={() => onDateSelect(date)}
            >
              {/* Date number */}
              <div className={`text-sm font-medium mb-1 ${
                isToday(date) ? 'text-blue-600' : isCurrentMonthDay ? 'text-gray-900' : 'text-gray-400'
              }`}>
                {date.getDate()}
              </div>

              {/* Appointments */}
              <div className="space-y-1">
                {dayAppointments.slice(0, 3).map((appointment) => (
                  <div
                    key={appointment.id}
                    onClick={(e) => {
                      e.stopPropagation();
                      onAppointmentClick(appointment);
                    }}
                    className={`text-xs p-1 rounded text-white cursor-pointer hover:opacity-80 ${
                      getStatusColor(appointment.status)
                    }`}
                  >
                    <div className="truncate font-medium">
                      {appointment.startTime.toLocaleTimeString('fr-FR', { 
                        hour: '2-digit', 
                        minute: '2-digit' 
                      })} {appointment.patientName}
                    </div>
                    <div className="truncate opacity-90">
                      {appointment.service}
                    </div>
                  </div>
                ))}
                
                {/* Show more indicator */}
                {dayAppointments.length > 3 && (
                  <div 
                    className="text-xs text-blue-600 font-medium cursor-pointer hover:text-blue-800 hover:bg-blue-50 px-1 py-0.5 rounded transition-colors"
                    onClick={(e) => {
                      e.stopPropagation();
                      setExpandedDate(date);
                      setShowAllAppointments(true);
                    }}
                  >
                    +{dayAppointments.length - 3} {currentLanguage === 'hausa' ? 'sauran' : 'autres'}
                  </div>
                )}

                {/* Empty day indicator */}
                {dayAppointments.length === 0 && isCurrentMonthDay && !isPastDate(date) && (
                  <div 
                    className="text-xs text-gray-400 hover:text-blue-600 transition-colors cursor-pointer"
                    onClick={(e) => {
                      e.stopPropagation();
                      onTimeSlotClick(date, 9); // Default to 9 AM
                    }}
                  >
                    + {t.newAppointment}
                  </div>
                )}
                
                {/* Past date indicator */}
                {dayAppointments.length === 0 && isCurrentMonthDay && isPastDate(date) && (
                  <div className="text-xs text-gray-300 cursor-not-allowed">
                    {currentLanguage === 'hausa' ? 'Baya' : 'Passé'}
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* All Appointments Modal */}
      {showAllAppointments && expandedDate && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-[80vh] overflow-hidden mx-4">
            {/* Header */}
            <div className="bg-blue-50 border-b border-blue-200 p-4 flex justify-between items-center">
              <div>
                <h3 className="text-lg font-semibold text-gray-900">
                  {currentLanguage === 'hausa' ? 'Dukan Aloku' : 'Tous les Rendez-vous'}
                </h3>
                <p className="text-sm text-gray-600">
                  {expandedDate.toLocaleDateString(currentLanguage === 'hausa' ? 'ha-NE' : 'fr-FR', {
                    weekday: 'long',
                    year: 'numeric', 
                    month: 'long',
                    day: 'numeric'
                  })}
                </p>
              </div>
              <button
                onClick={() => {
                  setShowAllAppointments(false);
                  setExpandedDate(null);
                }}
                className="text-gray-400 hover:text-gray-600 p-1"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            
            {/* Appointments List */}
            <div className="p-4 overflow-y-auto max-h-[60vh]">
              <div className="space-y-3">
                {getAppointmentsForDate(expandedDate).map((appointment) => (
                  <div
                    key={appointment.id}
                    onClick={() => {
                      onAppointmentClick(appointment);
                      setShowAllAppointments(false);
                      setExpandedDate(null);
                    }}
                    className="border border-gray-200 rounded-lg p-4 hover:bg-gray-50 cursor-pointer transition-colors"
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center space-x-2">
                          <div className={`w-3 h-3 rounded-full ${getStatusColor(appointment.status).replace('bg-', 'bg-').split(' ')[0]}`}></div>
                          <h4 className="font-medium text-gray-900">{appointment.patientName}</h4>
                        </div>
                        <p className="text-sm text-gray-600 mt-1">{appointment.service}</p>
                        <div className="flex items-center space-x-4 mt-2 text-xs text-gray-500">
                          <span>
                            🕒 {appointment.startTime.toLocaleTimeString('fr-FR', { 
                              hour: '2-digit', 
                              minute: '2-digit' 
                            })}
                          </span>
                          {appointment.token && (
                            <span>#{appointment.token}</span>
                          )}
                          {appointment.amount && (
                            <span>{appointment.amount} FCFA</span>
                          )}
                        </div>
                      </div>
                      <div className="ml-4">
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium capitalize ${
                          appointment.status === 'confirmed' ? 'bg-green-100 text-green-800' :
                          appointment.status === 'pending' ? 'bg-orange-100 text-orange-800' :
                          appointment.status === 'cancelled' ? 'bg-red-100 text-red-800' :
                          appointment.status === 'completed' ? 'bg-blue-100 text-blue-800' :
                          appointment.status === 'in-progress' ? 'bg-purple-100 text-purple-800' :
                          'bg-gray-100 text-gray-800'
                        }`}>
                          {appointment.status}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
                
                {getAppointmentsForDate(expandedDate).length === 0 && (
                  <div className="text-center py-8 text-gray-500">
                    <p>{currentLanguage === 'hausa' ? 'Babu aloka' : 'Aucun rendez-vous'}</p>
                  </div>
                )}
              </div>
            </div>
            
            {/* Footer */}
            <div className="bg-gray-50 border-t border-gray-200 px-4 py-3 flex justify-end">
              <button
                onClick={() => {
                  setShowAllAppointments(false);
                  setExpandedDate(null);
                }}
                className="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors"
              >
                {currentLanguage === 'hausa' ? 'Rufe' : 'Fermer'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CalendarView;