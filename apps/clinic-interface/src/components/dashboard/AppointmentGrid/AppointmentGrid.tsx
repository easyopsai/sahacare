import React, { useState, useEffect } from 'react';
import { format, startOfWeek, addDays, isSameDay, isToday } from 'date-fns';
import { fr, enUS } from 'date-fns/locale';

interface Appointment {
  id: string;
  patientName: string;
  serviceType: 'general' | 'pediatric' | 'antenatal' | 'emergency' | 'follow-up';
  appointmentTime: Date;
  duration: number; // minutes
  status: 'confirmed' | 'arrived' | 'no-show' | 'completed' | 'cancelled';
  patientPhone?: string;
  notes?: string;
  preferredLanguage: 'french' | 'hausa';
}

interface AppointmentGridProps {
  appointments: Appointment[];
  currentLanguage: 'french' | 'hausa';
  onAppointmentClick: (appointment: Appointment) => void;
  onStatusUpdate: (appointmentId: string, newStatus: string) => void;
  selectedDate?: Date;
  onDateChange?: (date: Date) => void;
}

// Service type color mapping
const serviceColors = {
  general: {
    bg: 'bg-blue-100',
    border: 'border-blue-500',
    text: 'text-blue-900',
    accent: 'bg-blue-500'
  },
  pediatric: {
    bg: 'bg-green-100',
    border: 'border-green-500',
    text: 'text-green-900',
    accent: 'bg-green-500'
  },
  antenatal: {
    bg: 'bg-purple-100',
    border: 'border-purple-500',
    text: 'text-purple-900',
    accent: 'bg-purple-500'
  },
  emergency: {
    bg: 'bg-red-100',
    border: 'border-red-500',
    text: 'text-red-900',
    accent: 'bg-red-500'
  },
  'follow-up': {
    bg: 'bg-yellow-100',
    border: 'border-yellow-500',
    text: 'text-yellow-900',
    accent: 'bg-yellow-500'
  }
};

// Status styling overrides
const statusStyles = {
  confirmed: '', // Default styling
  arrived: 'bg-blue-200 border-blue-600', // Blue fill for arrived
  'no-show': 'line-through opacity-60 bg-red-50 border-red-300', // Red strikethrough
  completed: 'bg-gray-100 border-gray-400 opacity-75',
  cancelled: 'line-through opacity-40 bg-gray-50 border-gray-300'
};

const translations = {
  french: {
    days: ['Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi', 'Dimanche'],
    months: ['Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin',
             'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre'],
    today: 'Aujourd\'hui',
    week: 'Semaine',
    noAppointments: 'Aucun rendez-vous',
    general: 'Consultation générale',
    pediatric: 'Pédiatrie',
    antenatal: 'Prénatal',
    emergency: 'Urgence',
    'follow-up': 'Suivi',
    confirmed: 'Confirmé',
    arrived: 'Arrivé',
    'no-show': 'Absent',
    completed: 'Terminé',
    cancelled: 'Annulé'
  },
  hausa: {
    days: ['Litinin', 'Talata', 'Laraba', 'Alhamis', 'Jumma\'a', 'Asabar', 'Lahadi'],
    months: ['Janairu', 'Faburairu', 'Maris', 'Afirilu', 'Mayu', 'Yuni',
             'Yuli', 'Agusta', 'Satumba', 'Oktoba', 'Nuwamba', 'Disamba'],
    today: 'Yau',
    week: 'Mako',
    noAppointments: 'Babu alƙawari',
    general: 'Gabaɗaya',
    pediatric: 'Yara',
    antenatal: 'Matan da suke da ciki',
    emergency: 'Gaggawa',
    'follow-up': 'Bi-daya',
    confirmed: 'An tabbatar',
    arrived: 'Ya iso',
    'no-show': 'Bai zo ba',
    completed: 'An gama',
    cancelled: 'An soke'
  }
};

const AppointmentGrid: React.FC<AppointmentGridProps> = ({
  appointments,
  currentLanguage,
  onAppointmentClick,
  onStatusUpdate,
  selectedDate = new Date(),
  onDateChange
}) => {
  const [currentWeek, setCurrentWeek] = useState(selectedDate);
  const [currentTime, setCurrentTime] = useState(new Date());
  const [showContextMenu, setShowContextMenu] = useState<{
    show: boolean;
    x: number;
    y: number;
    appointment: Appointment | null;
  }>({ show: false, x: 0, y: 0, appointment: null });

  const t = translations[currentLanguage];

  // Update current time every minute for real-time clock
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 60000);

    return () => clearInterval(timer);
  }, []);

  // Close context menu when clicking outside
  useEffect(() => {
    const handleClickOutside = () => {
      setShowContextMenu({ show: false, x: 0, y: 0, appointment: null });
    };

    if (showContextMenu.show) {
      document.addEventListener('click', handleClickOutside);
      return () => document.removeEventListener('click', handleClickOutside);
    }
  }, [showContextMenu.show]);

  // Get week dates starting from Monday
  const weekStart = startOfWeek(currentWeek, { weekStartsOn: 1 });
  const weekDays = Array.from({ length: 7 }, (_, i) => addDays(weekStart, i));

  // Operating hours (8 AM to 6 PM)
  const operatingHours = Array.from({ length: 10 }, (_, i) => i + 8);

  // Get appointments for a specific day
  const getAppointmentsForDay = (date: Date) => {
    return appointments.filter(apt => isSameDay(apt.appointmentTime, date));
  };

  // Get appointments for a specific hour
  const getAppointmentsForHour = (date: Date, hour: number) => {
    const dayAppointments = getAppointmentsForDay(date);
    return dayAppointments.filter(apt => {
      const aptHour = apt.appointmentTime.getHours();
      return aptHour === hour;
    });
  };

  // Navigate to previous/next week
  const navigateWeek = (direction: 'prev' | 'next') => {
    const newWeek = addDays(currentWeek, direction === 'next' ? 7 : -7);
    setCurrentWeek(newWeek);
    if (onDateChange) {
      onDateChange(newWeek);
    }
  };

  // Format date with bilingual support
  const formatDate = (date: Date) => {
    const day = t.days[date.getDay() === 0 ? 6 : date.getDay() - 1]; // Adjust for Monday start
    const dayNum = date.getDate();
    const month = t.months[date.getMonth()];
    return `${day} ${dayNum} ${month}`;
  };

  // Handle context menu
  const handleContextMenu = (e: React.MouseEvent, appointment: Appointment) => {
    e.preventDefault();
    e.stopPropagation();
    setShowContextMenu({
      show: true,
      x: e.clientX,
      y: e.clientY,
      appointment
    });
  };

  // Handle quick status update
  const handleQuickStatusUpdate = (appointment: Appointment, newStatus: string) => {
    onStatusUpdate(appointment.id, newStatus);
    setShowContextMenu({ show: false, x: 0, y: 0, appointment: null });
  };

  // Get available status actions for an appointment
  const getAvailableActions = (appointment: Appointment) => {
    const actions = [];

    if (appointment.status === 'confirmed') {
      actions.push({
        label: t.arrived,
        status: 'arrived',
        color: 'bg-blue-600 hover:bg-blue-700',
        icon: '✓'
      });
    }

    if (['confirmed', 'arrived'].includes(appointment.status)) {
      actions.push({
        label: t.completed,
        status: 'completed',
        color: 'bg-green-600 hover:bg-green-700',
        icon: '✓'
      });
    }

    if (!['completed', 'cancelled'].includes(appointment.status)) {
      actions.push({
        label: t.cancelled,
        status: 'cancelled',
        color: 'bg-red-600 hover:bg-red-700',
        icon: '✕'
      });
    }

    return actions;
  };

  // Render appointment block
  const renderAppointmentBlock = (appointment: Appointment) => {
    const serviceStyle = serviceColors[appointment.serviceType];
    const statusStyle = statusStyles[appointment.status];
    const duration = Math.max(appointment.duration || 30, 30); // Minimum 30 minutes
    const heightClass = duration <= 30 ? 'h-12' : duration <= 60 ? 'h-16' : 'h-20';
    const isOverdue = appointment.status === 'confirmed' && appointment.appointmentTime < new Date();

    return (
      <div
        key={appointment.id}
        onClick={() => onAppointmentClick(appointment)}
        onContextMenu={(e) => handleContextMenu(e, appointment)}
        className={`
          appointment-block relative cursor-pointer transition-all duration-200 group
          ${heightClass} min-h-[44px] mb-1 p-2 rounded-md border-l-4
          ${serviceStyle.bg} ${serviceStyle.border} ${serviceStyle.text}
          ${statusStyle}
          hover:shadow-lg hover:scale-[1.02] active:scale-95
          ${appointment.status === 'arrived' ? 'ring-2 ring-blue-400' : ''}
          ${appointment.status === 'confirmed' ? 'ring-1 ring-green-400' : ''}
          ${isOverdue ? 'ring-2 ring-orange-400 animate-pulse' : ''}
        `}
        style={{
          minHeight: '44px',
          touchAction: 'manipulation'
        }}
        role="button"
        tabIndex={0}
        aria-label={`${appointment.patientName} - ${t[appointment.serviceType]} - ${format(appointment.appointmentTime, 'HH:mm')}`}
      >
        {/* Service type accent bar */}
        <div className={`absolute left-0 top-0 bottom-0 w-1 ${serviceStyle.accent} rounded-l-md`} />

        {/* Quick actions menu (visible on hover) */}
        <div className="absolute top-1 right-1 opacity-0 group-hover:opacity-100 transition-opacity">
          <button
            onClick={(e) => {
              e.stopPropagation();
              handleContextMenu(e, appointment);
            }}
            className="w-5 h-5 bg-gray-700 bg-opacity-75 text-white rounded-full text-xs flex items-center justify-center hover:bg-opacity-100 transition-all"
            title={currentLanguage === 'french' ? 'Actions rapides' : 'Ayyuka masu sauri'}
          >
            ⋯
          </button>
        </div>

        {/* Appointment content */}
        <div className="flex flex-col justify-center h-full overflow-hidden pr-6">
          <div className="font-semibold text-sm truncate">
            {appointment.patientName}
          </div>
          <div className="text-xs opacity-75 flex items-center justify-between">
            <span className={isOverdue ? 'text-orange-600 font-semibold' : ''}>
              {format(appointment.appointmentTime, 'HH:mm')}
              {isOverdue && ' ⚠️'}
            </span>
            <span className="text-xs">
              {t[appointment.serviceType]}
            </span>
          </div>

          {/* Patient phone (if available) */}
          {appointment.patientPhone && (
            <div className="text-xs opacity-60 truncate">
              {appointment.patientPhone}
            </div>
          )}

          {/* Status indicator */}
          {appointment.status !== 'confirmed' && (
            <div className="absolute top-1 left-1">
              {appointment.status === 'arrived' && (
                <div className="w-2 h-2 bg-blue-600 rounded-full pulse" title={t.arrived} />
              )}
              {appointment.status === 'no-show' && (
                <div className="w-2 h-2 bg-red-600 rounded-full" title={t['no-show']} />
              )}
              {appointment.status === 'completed' && (
                <div className="w-2 h-2 bg-green-600 rounded-full" title={t.completed} />
              )}
              {appointment.status === 'cancelled' && (
                <div className="w-2 h-2 bg-gray-600 rounded-full" title={t.cancelled} />
              )}
            </div>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="appointment-grid bg-white rounded-lg shadow-sm border">
      {/* Header with navigation and current time */}
      <div className="grid-header flex items-center justify-between p-4 border-b bg-gray-50">
        <div className="flex items-center space-x-4">
          {/* Week navigation */}
          <button
            onClick={() => navigateWeek('prev')}
            className="nav-btn p-2 hover:bg-gray-200 rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500"
            aria-label="Semaine précédente"
            style={{ minWidth: '44px', minHeight: '44px' }}
          >
            <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M12.707 5.293a1 1 0 010 1.414L9.414 10l3.293 3.293a1 1 0 01-1.414 1.414l-4-4a1 1 0 010-1.414l4-4a1 1 0 011.414 0z" clipRule="evenodd"/>
            </svg>
          </button>

          <div className="text-lg font-semibold">
            {t.week} {format(weekStart, 'wo', { locale: currentLanguage === 'french' ? fr : enUS })}
          </div>

          <button
            onClick={() => navigateWeek('next')}
            className="nav-btn p-2 hover:bg-gray-200 rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500"
            aria-label="Semaine suivante"
            style={{ minWidth: '44px', minHeight: '44px' }}
          >
            <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z" clipRule="evenodd"/>
            </svg>
          </button>
        </div>

        {/* Real-time clock */}
        <div className="text-right">
          <div className="text-lg font-mono font-semibold">
            {format(currentTime, 'HH:mm')}
          </div>
          <div className="text-sm text-gray-600">
            {formatDate(currentTime)}
          </div>
        </div>
      </div>

      {/* Week grid */}
      <div className="week-grid" style={{ minHeight: '600px' }}>
        {/* Day headers */}
        <div className="day-headers grid grid-cols-8 border-b bg-gray-50">
          <div className="time-header p-3 text-xs font-medium text-gray-500 border-r">
            {currentLanguage === 'french' ? 'Heure' : 'Lokaci'}
          </div>
          {weekDays.map((day, index) => (
            <div
              key={index}
              className={`
                day-header p-3 text-center border-r last:border-r-0
                ${isToday(day) ? 'bg-blue-50 border-blue-200' : ''}
              `}
            >
              <div className={`font-semibold ${isToday(day) ? 'text-blue-900' : 'text-gray-900'}`}>
                {t.days[index]}
              </div>
              <div className={`text-sm ${isToday(day) ? 'text-blue-700' : 'text-gray-600'}`}>
                {day.getDate()}
              </div>
              {isToday(day) && (
                <div className="text-xs text-blue-600 font-medium mt-1">
                  {t.today}
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Time slots */}
        <div className="time-slots">
          {operatingHours.map(hour => (
            <div key={hour} className="time-row grid grid-cols-8 border-b min-h-[80px]">
              {/* Time label */}
              <div className="time-label p-3 text-sm font-medium text-gray-600 border-r bg-gray-25 flex items-start">
                {`${hour.toString().padStart(2, '0')}:00`}
              </div>

              {/* Day columns */}
              {weekDays.map((day, dayIndex) => {
                const dayAppointments = getAppointmentsForHour(day, hour);

                return (
                  <div
                    key={dayIndex}
                    className={`
                      day-slot p-2 border-r last:border-r-0 min-h-[80px]
                      ${isToday(day) ? 'bg-blue-25' : 'bg-white'}
                      ${dayAppointments.length === 0 ? 'hover:bg-gray-50' : ''}
                    `}
                  >
                    {dayAppointments.length > 0 ? (
                      <div className="appointments-container space-y-1">
                        {dayAppointments.map(appointment =>
                          renderAppointmentBlock(appointment)
                        )}
                      </div>
                    ) : (
                      <div className="empty-slot h-full flex items-center justify-center text-gray-300 text-xs">
                        {/* Empty time slot */}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      </div>

      {/* Legend */}
      <div className="grid-legend p-4 border-t bg-gray-50">
        <div className="flex flex-wrap gap-4 text-xs">
          <div className="legend-title font-semibold text-gray-700 mr-2">
            {currentLanguage === 'french' ? 'Types de service:' : 'Nau\'in sabis:'}
          </div>
          {Object.entries(serviceColors).map(([type, colors]) => (
            <div key={type} className="legend-item flex items-center space-x-1">
              <div className={`w-3 h-3 rounded border ${colors.bg} ${colors.border}`} />
              <span className="text-gray-600">{t[type as keyof typeof t]}</span>
            </div>
          ))}
        </div>

        {/* Status legend */}
        <div className="flex flex-wrap gap-4 text-xs mt-2 pt-2 border-t">
          <div className="legend-title font-semibold text-gray-700 mr-2">
            {currentLanguage === 'french' ? 'États:' : 'Matsayi:'}
          </div>
          <div className="flex items-center space-x-1">
            <div className="w-2 h-2 bg-green-600 rounded-full" />
            <span className="text-gray-600">{t.confirmed}</span>
          </div>
          <div className="flex items-center space-x-1">
            <div className="w-2 h-2 bg-blue-600 rounded-full" />
            <span className="text-gray-600">{t.arrived}</span>
          </div>
          <div className="flex items-center space-x-1">
            <div className="w-2 h-2 bg-green-600 rounded-full" />
            <span className="text-gray-600">{t.completed}</span>
          </div>
          <div className="flex items-center space-x-1">
            <div className="w-2 h-2 bg-red-600 rounded-full" />
            <span className="text-gray-600">{t['no-show']}</span>
          </div>
          <div className="flex items-center space-x-1">
            <div className="w-2 h-2 bg-gray-600 rounded-full" />
            <span className="text-gray-600">{t.cancelled}</span>
          </div>
          <div className="flex items-center space-x-1">
            <div className="w-3 h-3 border-2 border-orange-400 rounded bg-orange-50" />
            <span className="text-gray-600">
              {currentLanguage === 'french' ? 'En retard' : 'Makare'}
            </span>
          </div>
        </div>
      </div>

      {/* Context Menu */}
      {showContextMenu.show && showContextMenu.appointment && (
        <div
          className="fixed z-50 bg-white rounded-lg shadow-lg border border-gray-200 py-2 min-w-[180px]"
          style={{
            left: showContextMenu.x,
            top: showContextMenu.y,
            transform: 'translate(-50%, -10px)'
          }}
          onClick={(e) => e.stopPropagation()}
        >
          <div className="px-3 py-2 border-b border-gray-100">
            <div className="font-semibold text-sm text-gray-900">
              {showContextMenu.appointment.patientName}
            </div>
            <div className="text-xs text-gray-600">
              {format(showContextMenu.appointment.appointmentTime, 'HH:mm')} - {t[showContextMenu.appointment.serviceType]}
            </div>
          </div>

          <div className="py-1">
            <button
              onClick={() => onAppointmentClick(showContextMenu.appointment!)}
              className="w-full text-left px-3 py-2 hover:bg-gray-50 text-sm text-gray-700 flex items-center space-x-2"
            >
              <span>👁️</span>
              <span>{currentLanguage === 'french' ? 'Voir les détails' : 'Duba cikakkun bayanai'}</span>
            </button>

            {getAvailableActions(showContextMenu.appointment).map((action) => (
              <button
                key={action.status}
                onClick={() => handleQuickStatusUpdate(showContextMenu.appointment!, action.status)}
                className="w-full text-left px-3 py-2 hover:bg-gray-50 text-sm text-gray-700 flex items-center space-x-2"
              >
                <span>{action.icon}</span>
                <span>{action.label}</span>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default AppointmentGrid;