import React, { useState, useEffect } from 'react';
import AppointmentBlock from './AppointmentBlock';
import PrayerTimeIndicator from './PrayerTimeIndicator';

interface Appointment {
  id: string;
  patientName: string;
  service: string;
  startTime: Date;
  endTime: Date;
  status: 'confirmed' | 'pending' | 'cancelled';
  language: 'hausa' | 'french';
  token?: string;
  familyProxy?: {
    name: string;
    relationship: string;
  };
}

interface WeekGlanceViewProps {
  appointments: Appointment[];
  currentWeek: Date;
  onAppointmentClick: (appointmentId: string) => void;
  onLanguageToggle: () => void;
  currentLanguage: 'hausa' | 'french';
  networkStatus: 'online' | 'offline' | 'slow';
  onEmergencyPrint?: () => void;
}

interface PrayerTimes {
  fajr: string;
  dhuhr: string;
  asr: string;
  maghrib: string;
  isha: string;
}

const weekLabels = {
  hausa: ['Lah', 'Lit', 'Tal', 'Lar', 'Alh', 'Jum', 'Asa'],
  french: ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim']
};

const translations = {
  hausa: {
    weekView: 'Kallon Mako',
    today: 'Yau',
    appointments: 'Aloku',
    noAppointments: 'Babu aloka',
    printSchedule: 'Buga jadawalin',
    prayerTime: 'Lokacin Addu\'a',
    confirmed: 'An tabbatar',
    pending: 'Ana jira',
    cancelled: 'An soke',
    familyProxy: 'Wakilin iyali'
  },
  french: {
    weekView: 'Vue Hebdomadaire',
    today: 'Aujourd\'hui',
    appointments: 'Rendez-vous',
    noAppointments: 'Aucun rendez-vous',
    printSchedule: 'Imprimer planning',
    prayerTime: 'Heure de Prière',
    confirmed: 'Confirmé',
    pending: 'En attente',
    cancelled: 'Annulé',
    familyProxy: 'Représentant familial'
  }
};

const WeekGlanceView: React.FC<WeekGlanceViewProps> = ({
  appointments,
  currentWeek,
  onAppointmentClick,
  onLanguageToggle,
  currentLanguage,
  networkStatus,
  onEmergencyPrint
}) => {
  const [selectedDay, setSelectedDay] = useState<Date>(new Date());
  const [prayerTimes, setPrayerTimes] = useState<PrayerTimes>({
    fajr: '05:30',
    dhuhr: '12:15',
    asr: '15:45',
    maghrib: '18:30',
    isha: '19:45'
  });
  const [currentTime, setCurrentTime] = useState(new Date());
  const [viewMode, setViewMode] = useState<'week' | 'day' | 'compact'>('week');
  
  const t = translations[currentLanguage];
  const dayLabels = weekLabels[currentLanguage];

  // Update current time every minute
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 60000);
    return () => clearInterval(timer);
  }, []);

  // Responsive view mode based on screen size
  useEffect(() => {
    const updateViewMode = () => {
      const width = window.innerWidth;
      if (width < 768) {
        setViewMode('compact');
      } else if (width < 1024) {
        setViewMode('day');
      } else {
        setViewMode('week');
      }
    };

    updateViewMode();
    window.addEventListener('resize', updateViewMode);
    return () => window.removeEventListener('resize', updateViewMode);
  }, []);

  // Get week days starting from Monday
  const getWeekDays = (startDate: Date): Date[] => {
    const monday = new Date(startDate);
    const day = monday.getDay();
    const diff = monday.getDate() - day + (day === 0 ? -6 : 1);
    monday.setDate(diff);
    
    return Array.from({ length: 7 }, (_, i) => {
      const date = new Date(monday);
      date.setDate(monday.getDate() + i);
      return date;
    });
  };

  const weekDays = getWeekDays(currentWeek);

  // Get appointments for a specific day
  const getAppointmentsForDay = (date: Date): Appointment[] => {
    return appointments.filter(apt => {
      const aptDate = new Date(apt.startTime);
      return aptDate.toDateString() === date.toDateString();
    }).sort((a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime());
  };

  // Check if appointment conflicts with prayer time
  const conflictsWithPrayer = (appointment: Appointment): boolean => {
    const aptTime = new Date(appointment.startTime);
    const aptHour = aptTime.getHours();
    const aptMinute = aptTime.getMinutes();
    const aptTimeStr = `${aptHour.toString().padStart(2, '0')}:${aptMinute.toString().padStart(2, '0')}`;
    
    // Check if appointment is within 15 minutes of any prayer time
    const prayers = Object.values(prayerTimes);
    return prayers.some(prayerTime => {
      const [pHour, pMinute] = prayerTime.split(':').map(Number);
      const prayerMinutes = pHour * 60 + pMinute;
      const aptMinutes = aptHour * 60 + aptMinute;
      return Math.abs(prayerMinutes - aptMinutes) <= 15;
    });
  };

  // Format time for display
  const formatTime = (date: Date): string => {
    return date.toLocaleTimeString('fr-FR', { 
      hour: '2-digit', 
      minute: '2-digit',
      hour12: false 
    });
  };

  // Get status color
  const getStatusColor = (status: string): string => {
    switch (status) {
      case 'confirmed':
        return 'bg-green-600 text-white'; // Success green
      case 'pending':
        return 'bg-orange-600 text-white'; // Moov Money orange
      case 'cancelled':
        return 'bg-red-600 text-white'; // Airtel Money red
      default:
        return 'bg-gray-600 text-white';
    }
  };

  const isToday = (date: Date): boolean => {
    return date.toDateString() === new Date().toDateString();
  };

  return (
    <div className="week-glance-view bg-white rounded-lg shadow-lg p-4">
      {/* Header with Controls */}
      <div className="flex justify-between items-center mb-6">
        <div className="flex items-center space-x-4">
          <h1 className="text-2xl font-bold text-gray-900">
            {t.weekView}
          </h1>
          
          {/* Network Status Integration */}
          <div className={`px-2 py-1 rounded text-sm ${
            networkStatus === 'online' ? 'bg-green-100 text-green-800' :
            networkStatus === 'slow' ? 'bg-orange-100 text-orange-800' :
            'bg-red-100 text-red-800'
          }`}>
            {networkStatus === 'online' ? '🟢' : networkStatus === 'slow' ? '🟡' : '🔴'}
          </div>
        </div>
        
        <div className="flex items-center space-x-2">
          {/* Language Toggle */}
          <button
            onClick={onLanguageToggle}
            className="min-w-[44px] min-h-[44px] px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-semibold"
          >
            {currentLanguage === 'hausa' ? 'FR' : 'HA'}
          </button>
          
          {/* Emergency Print Button */}
          {onEmergencyPrint && (
            <button
              onClick={onEmergencyPrint}
              className="min-w-[44px] min-h-[44px] px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors"
              title={t.printSchedule}
            >
              🖨️
            </button>
          )}
        </div>
      </div>

      {/* Week Navigation */}
      <div className="week-navigation grid grid-cols-7 gap-2 mb-6">
        {weekDays.map((day, index) => {
          const dayAppointments = getAppointmentsForDay(day);
          const isSelected = selectedDay.toDateString() === day.toDateString();
          const todayClass = isToday(day) ? 'ring-2 ring-blue-500' : '';
          
          return (
            <div
              key={day.toISOString()}
              className={`day-column p-3 rounded-lg border cursor-pointer transition-all hover:shadow-md ${
                isSelected ? 'bg-blue-50 border-blue-300' : 'bg-gray-50 border-gray-200'
              } ${todayClass}`}
              onClick={() => setSelectedDay(day)}
            >
              <div className="text-center">
                <div className="font-semibold text-gray-900 mb-1">
                  {dayLabels[index]}
                </div>
                <div className="text-2xl font-bold text-gray-700 mb-2">
                  {day.getDate()}
                </div>
                
                {/* Appointment Count */}
                <div className="space-y-1">
                  {dayAppointments.length > 0 ? (
                    <div className="text-xs text-gray-600">
                      {dayAppointments.length} {t.appointments}
                    </div>
                  ) : (
                    <div className="text-xs text-gray-400">
                      {t.noAppointments}
                    </div>
                  )}
                  
                  {/* Status indicators */}
                  <div className="flex justify-center space-x-1">
                    {['confirmed', 'pending', 'cancelled'].map(status => {
                      const count = dayAppointments.filter(apt => apt.status === status).length;
                      if (count > 0) {
                        return (
                          <div
                            key={status}
                            className={`w-2 h-2 rounded-full ${getStatusColor(status).split(' ')[0]}`}
                            title={`${count} ${status}`}
                          />
                        );
                      }
                      return null;
                    })}
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Prayer Times for Selected Day */}
      <PrayerTimeIndicator 
        date={selectedDay}
        prayerTimes={prayerTimes}
        currentLanguage={currentLanguage}
        currentTime={currentTime}
      />

      {/* Detailed Day View */}
      <div className="day-detail-view mt-6">
        <h2 className="text-xl font-semibold text-gray-900 mb-4">
          {selectedDay.toLocaleDateString(currentLanguage === 'hausa' ? 'ha-NE' : 'fr-FR', {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric'
          })}
          {isToday(selectedDay) && (
            <span className="ml-2 text-blue-600 font-normal">({t.today})</span>
          )}
        </h2>

        {/* Appointments for Selected Day */}
        <div className="appointments-list space-y-3">
          {getAppointmentsForDay(selectedDay).map(appointment => (
            <AppointmentBlock
              key={appointment.id}
              appointment={appointment}
              onClick={() => onAppointmentClick(appointment.id)}
              currentLanguage={currentLanguage}
              conflictsWithPrayer={conflictsWithPrayer(appointment)}
            />
          ))}
          
          {getAppointmentsForDay(selectedDay).length === 0 && (
            <div className="text-center py-8 text-gray-500">
              <div className="text-4xl mb-2">📅</div>
              <p>{t.noAppointments}</p>
            </div>
          )}
        </div>
      </div>

      {/* Legend */}
      <div className="legend mt-6 p-4 bg-gray-50 rounded-lg">
        <h3 className="font-semibold text-gray-900 mb-2">Légende / Legend</h3>
        <div className="grid grid-cols-3 gap-4 text-sm">
          <div className="flex items-center space-x-2">
            <div className="w-3 h-3 bg-green-600 rounded"></div>
            <span>{t.confirmed}</span>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-3 h-3 bg-orange-600 rounded"></div>
            <span>{t.pending}</span>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-3 h-3 bg-red-600 rounded"></div>
            <span>{t.cancelled}</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default WeekGlanceView;