import React, { useState, useEffect, useMemo } from 'react';
import { calculatePrayerTimes, getIslamicDate, isIslamicHoliday } from '../utils/islamicCalendar';
import { isNigerHoliday, getNigerHolidays } from '../utils/nigerHolidays';

interface AvailableSlot {
  startTime: Date;
  endTime: Date;
  available: boolean;
  culturalRestriction?: 'prayer-time' | 'holiday' | 'ramadan-hours' | 'friday-prayer';
}

interface Appointment {
  id: string;
  patientName: string;
  service: string;
  startTime: Date;
  endTime: Date;
  status: 'confirmed' | 'pending' | 'cancelled' | 'completed' | 'no-show' | 'in-progress';
  language: 'hausa' | 'french';
}

interface CulturalCalendarProps {
  selectedDate: Date;
  availableSlots: AvailableSlot[];
  appointments?: Appointment[];
  onDateSelect: (date: Date) => void;
  onTimeSelect: (time: Date) => void;
  onAppointmentClick?: (appointment: Appointment) => void;
  currentLanguage: 'hausa' | 'french';
  location?: 'niamey' | 'maradi' | 'zinder';
  showIslamicCalendar?: boolean;
  clinicHours?: {
    start: string; // "08:00"
    end: string;   // "18:00"
    breakStart?: string; // "12:00"
    breakEnd?: string;   // "14:00"
  };
}

interface PrayerTimes {
  fajr: string;
  sunrise: string;
  dhuhr: string;
  asr: string;
  maghrib: string;
  isha: string;
}

const translations = {
  hausa: {
    selectDate: 'Zaɓi Rana',
    selectTime: 'Zaɓi Lokaci',
    islamicCalendar: 'Kalandar Musulunci',
    gregorianCalendar: 'Kalandar Turawa',
    prayerTimes: 'Lokutan Addu\'a',
    availableSlots: 'Lokutan da suke buɗe',
    restrictedTime: 'Lokacin da aka hana',
    prayerTimeConflict: 'Kusa da lokacin addu\'a',
    islamicHoliday: 'Ranar bikin Musulunci',
    nigerHoliday: 'Ranar bikin Niger',
    ramadanHours: 'Lokutan Ramadan',
    fridayPrayer: 'Sallar Jumma\'a',
    noSlotsAvailable: 'Babu lokaci da ya buɗe',
    recommendedTimes: 'Lokutan da aka shawarar',
    morning: 'Safe',
    afternoon: 'Yamma',
    optimal: 'Mafi kyau',
    existingAppointments: 'Aloku da suke',
    createAppointment: 'Kirkira aloka',
    appointmentCount: 'aloku',
    statusLabels: {
      confirmed: 'An tabbatar',
      pending: 'Ana jira',
      cancelled: 'An soke',
      completed: 'An gama',
      'no-show': 'Bai zo ba',
      'in-progress': 'Ana gudana'
    }
  },
  french: {
    selectDate: 'Sélectionner une Date',
    selectTime: 'Sélectionner l\'Heure',
    islamicCalendar: 'Calendrier Islamique',
    gregorianCalendar: 'Calendrier Grégorien',
    prayerTimes: 'Heures de Prière',
    availableSlots: 'Créneaux Disponibles',
    restrictedTime: 'Heure Restreinte',
    prayerTimeConflict: 'Proche de l\'heure de prière',
    islamicHoliday: 'Fête Islamique',
    nigerHoliday: 'Fête Nationale Niger',
    ramadanHours: 'Horaires Ramadan',
    fridayPrayer: 'Prière du Vendredi',
    noSlotsAvailable: 'Aucun créneau disponible',
    recommendedTimes: 'Heures Recommandées',
    morning: 'Matin',
    afternoon: 'Après-midi',
    optimal: 'Optimal',
    existingAppointments: 'Rendez-vous Existants',
    createAppointment: 'Créer un rendez-vous',
    appointmentCount: 'rendez-vous',
    statusLabels: {
      confirmed: 'Confirmé',
      pending: 'En attente',
      cancelled: 'Annulé',
      completed: 'Terminé',
      'no-show': 'Absent',
      'in-progress': 'En cours'
    }
  }
};

const monthNames = {
  hausa: [
    'Janairu', 'Faburairu', 'Maris', 'Afirilu', 'Mayu', 'Yuni',
    'Yuli', 'Agusta', 'Satumba', 'Oktoba', 'Nuwamba', 'Disamba'
  ],
  french: [
    'Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin',
    'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre'
  ]
};

const dayNames = {
  hausa: ['Lah', 'Lit', 'Tal', 'Lar', 'Alh', 'Jum', 'Asa'],
  french: ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim']
};

const CulturalCalendar: React.FC<CulturalCalendarProps> = ({
  selectedDate,
  availableSlots,
  appointments = [],
  onDateSelect,
  onTimeSelect,
  onAppointmentClick,
  currentLanguage,
  location = 'niamey',
  showIslamicCalendar = true,
  clinicHours = { start: '08:00', end: '18:00', breakStart: '12:00', breakEnd: '14:00' }
}) => {
  // Debug: Log appointments when calendar renders
  React.useEffect(() => {
    if (appointments.length > 0) {
      console.log('Calendar has appointments:', appointments.length, appointments.map(apt => ({
        id: apt.id,
        name: apt.patientName,
        date: apt.startTime.toDateString(),
        time: apt.startTime.toLocaleTimeString()
      })));
    } else {
      console.log('Calendar has no appointments');
    }
  }, [appointments]);
  
  const [currentMonth, setCurrentMonth] = useState(new Date(selectedDate.getFullYear(), selectedDate.getMonth(), 1));
  const [prayerTimes, setPrayerTimes] = useState<PrayerTimes>({
    fajr: '05:30',
    sunrise: '06:45',
    dhuhr: '12:15',
    asr: '15:45',
    maghrib: '18:30',
    isha: '19:45'
  });
  const [viewMode, setViewMode] = useState<'gregorian' | 'islamic'>('gregorian');
  const [isRamadan, setIsRamadan] = useState(false);
  
  const t = translations[currentLanguage];
  const months = monthNames[currentLanguage];
  const days = dayNames[currentLanguage];

  // Calculate prayer times for selected date
  useEffect(() => {
    const prayers = calculatePrayerTimes(selectedDate, location);
    setPrayerTimes(prayers);
    
    // Check if we're in Ramadan
    const islamicDate = getIslamicDate(selectedDate);
    setIsRamadan(islamicDate.month === 9); // Ramadan is 9th month
  }, [selectedDate, location]);

  // Get days in current month
  const getDaysInMonth = useMemo(() => {
    const year = currentMonth.getFullYear();
    const month = currentMonth.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const daysInMonth = lastDay.getDate();
    
    // Get first day of week (adjust for Monday start)
    const firstDayOfWeek = (firstDay.getDay() + 6) % 7;
    
    const days = [];
    
    // Add empty cells for days before month starts
    for (let i = 0; i < firstDayOfWeek; i++) {
      days.push(null);
    }
    
    // Add days of the month
    for (let day = 1; day <= daysInMonth; day++) {
      days.push(new Date(year, month, day));
    }
    
    return days;
  }, [currentMonth]);

  // Get appointments for a specific date
  const getAppointmentsForDate = (date: Date): Appointment[] => {
    const filtered = appointments.filter(apt => 
      apt.startTime.toDateString() === date.toDateString()
    );
    
    // Debug logging
    if (date.toDateString() === selectedDate.toDateString()) {
      console.log('Calendar Debug:', {
        selectedDate: date.toDateString(),
        totalAppointments: appointments.length,
        filteredAppointments: filtered.length,
        appointments: appointments.map(apt => ({
          id: apt.id,
          name: apt.patientName,
          date: apt.startTime.toDateString(),
          time: apt.startTime.toTimeString()
        }))
      });
    }
    
    return filtered;
  };

  // Check if date has cultural restrictions
  const getDateRestrictions = (date: Date) => {
    const restrictions = [];
    
    // Islamic holidays
    if (isIslamicHoliday(date)) {
      restrictions.push('islamic-holiday');
    }
    
    // Niger national holidays
    if (isNigerHoliday(date)) {
      restrictions.push('niger-holiday');
    }
    
    // Friday prayer time (12:00-14:00)
    if (date.getDay() === 5) { // Friday
      restrictions.push('friday-prayer');
    }
    
    // Ramadan considerations
    if (isRamadan) {
      restrictions.push('ramadan-period');
    }
    
    return restrictions;
  };

  // Check if time conflicts with prayer
  const conflictsWithPrayer = (time: Date, prayerBuffer: number = 15): boolean => {
    const timeMinutes = time.getHours() * 60 + time.getMinutes();
    
    const prayers = [
      prayerTimes.fajr,
      prayerTimes.dhuhr,
      prayerTimes.asr,
      prayerTimes.maghrib,
      prayerTimes.isha
    ];
    
    return prayers.some(prayerTime => {
      const [hours, minutes] = prayerTime.split(':').map(Number);
      const prayerMinutes = hours * 60 + minutes;
      return Math.abs(timeMinutes - prayerMinutes) <= prayerBuffer;
    });
  };

  // Get optimal appointment times (avoiding prayer times and cultural considerations)
  const getOptimalTimes = (date: Date): { time: string; label: string; optimal: boolean }[] => {
    const times = [];
    const restrictions = getDateRestrictions(date);
    
    // Morning slots (after Fajr, before Dhuhr)
    const fajrHour = parseInt(prayerTimes.fajr.split(':')[0]);
    const dhuhrHour = parseInt(prayerTimes.dhuhr.split(':')[0]);
    
    for (let hour = Math.max(8, fajrHour + 2); hour < dhuhrHour - 1; hour++) {
      for (let minute = 0; minute < 60; minute += 30) {
        const timeStr = `${hour.toString().padStart(2, '0')}:${minute.toString().padStart(2, '0')}`;
        const testTime = new Date(date);
        testTime.setHours(hour, minute);
        
        if (!conflictsWithPrayer(testTime)) {
          times.push({
            time: timeStr,
            label: t.morning,
            optimal: true
          });
        }
      }
    }
    
    // Afternoon slots (after Asr, before Maghrib) - but not on Fridays during prayer
    const asrHour = parseInt(prayerTimes.asr.split(':')[0]);
    const maghribHour = parseInt(prayerTimes.maghrib.split(':')[0]);
    
    if (!restrictions.includes('friday-prayer') || date.getDay() !== 5) {
      for (let hour = asrHour + 2; hour < maghribHour; hour++) {
        for (let minute = 0; minute < 60; minute += 30) {
          const timeStr = `${hour.toString().padStart(2, '0')}:${minute.toString().padStart(2, '0')}`;
          const testTime = new Date(date);
          testTime.setHours(hour, minute);
          
          if (!conflictsWithPrayer(testTime)) {
            times.push({
              time: timeStr,
              label: t.afternoon,
              optimal: false
            });
          }
        }
      }
    }
    
    return times;
  };

  // Format Islamic date
  const getIslamicDateString = (date: Date): string => {
    const islamicDate = getIslamicDate(date);
    const islamicMonths = [
      'Muharram', 'Safar', 'Rabi\' al-awwal', 'Rabi\' al-thani',
      'Jumada al-awwal', 'Jumada al-thani', 'Rajab', 'Sha\'ban',
      'Ramadan', 'Shawwal', 'Dhu al-Qi\'dah', 'Dhu al-Hijjah'
    ];
    
    return `${islamicDate.day} ${islamicMonths[islamicDate.month - 1]} ${islamicDate.year}`;
  };

  const isToday = (date: Date): boolean => {
    const today = new Date();
    return date.toDateString() === today.toDateString();
  };

  const isSelected = (date: Date): boolean => {
    return date.toDateString() === selectedDate.toDateString();
  };

  const navigateMonth = (direction: 'prev' | 'next') => {
    setCurrentMonth(prev => {
      const newMonth = new Date(prev);
      if (direction === 'prev') {
        newMonth.setMonth(prev.getMonth() - 1);
      } else {
        newMonth.setMonth(prev.getMonth() + 1);
      }
      return newMonth;
    });
  };

  return (
    <div className="cultural-calendar bg-white rounded-lg border border-gray-200 shadow-sm">
      {/* Header */}
      <div className="bg-gray-50 border-b border-gray-200 p-6">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 mb-1">
              📅 {t.selectDate}
            </h1>
            <p className="text-gray-600 text-sm">
              {currentLanguage === 'hausa' 
                ? 'Zaɓi rana don kirkira aloka ko duban aloku'
                : 'Sélectionnez une date pour créer ou voir les rendez-vous'
              }
            </p>
          </div>
          
          {/* Calendar View Toggle - Compact */}
          {showIslamicCalendar && (
            <div className="view-toggle flex bg-white border border-gray-300 rounded-lg p-1 shadow-sm">
              <button
                onClick={() => setViewMode('gregorian')}
                className={`px-3 py-1.5 rounded text-xs font-medium transition-colors ${
                  viewMode === 'gregorian'
                    ? 'bg-gray-900 text-white shadow-sm'
                    : 'text-gray-600 hover:text-gray-800 hover:bg-gray-50'
                }`}
              >
                📅 Grég.
              </button>
              <button
                onClick={() => setViewMode('islamic')}
                className={`px-3 py-1.5 rounded text-xs font-medium transition-colors ${
                  viewMode === 'islamic'
                    ? 'bg-gray-900 text-white shadow-sm'
                    : 'text-gray-600 hover:text-gray-800 hover:bg-gray-50'
                }`}
              >
                🕌 Islam.
              </button>
            </div>
          )}
        </div>

        {/* Month Navigation & Prayer Times - Compact */}
        <div className="mt-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex items-center justify-center sm:justify-start space-x-4">
            <button
              onClick={() => navigateMonth('prev')}
              className="p-2 text-gray-600 hover:text-gray-800 hover:bg-gray-100 rounded-lg transition-colors"
              aria-label="Previous month"
            >
              ←
            </button>
            
            <div className="text-center">
              <h3 className="text-lg font-semibold text-gray-900">
                {months[currentMonth.getMonth()]} {currentMonth.getFullYear()}
              </h3>
              {viewMode === 'islamic' && (
                <p className="text-xs text-gray-500">
                  {getIslamicDateString(currentMonth)}
                </p>
              )}
            </div>
            
            <button
              onClick={() => navigateMonth('next')}
              className="p-2 text-gray-600 hover:text-gray-800 hover:bg-gray-100 rounded-lg transition-colors"
              aria-label="Next month"
            >
              →
            </button>
          </div>
          
          {/* Compact Prayer Times */}
          <div className="bg-white border border-gray-200 rounded-lg px-3 py-2 shadow-sm">
            <div className="flex items-center space-x-1 text-xs text-gray-600">
              <span className="text-gray-800 font-medium">🕌</span>
              <span>F:{prayerTimes.fajr}</span>
              <span>D:{prayerTimes.dhuhr}</span>
              <span>A:{prayerTimes.asr}</span>
              <span>M:{prayerTimes.maghrib}</span>
              <span>I:{prayerTimes.isha}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Calendar Grid */}
      <div className="calendar-grid p-6 pb-4">
        {/* Day Headers */}
        <div className="grid grid-cols-7 gap-2 mb-4">
          {days.map(day => (
            <div key={day} className="text-center text-xs font-semibold text-gray-700 py-2">
              {day}
            </div>
          ))}
        </div>

        {/* Calendar Days - Enhanced Grid */}
        <div className="grid grid-cols-7 gap-2">
          {getDaysInMonth.map((date, index) => {
            if (!date) {
              return <div key={index} className="aspect-square"></div>;
            }

            const restrictions = getDateRestrictions(date);
            const hasRestrictions = restrictions.length > 0;
            const dayAppointments = getAppointmentsForDate(date);
            const hasAppointments = dayAppointments.length > 0;
            const isPast = date < new Date();
            const todayClass = isToday(date) ? 'ring-2 ring-blue-500 ring-offset-2' : '';
            const selectedClass = isSelected(date) ? 'bg-blue-600 text-white shadow-lg' : '';
            
            return (
              <button
                key={date.toISOString()}
                onClick={() => !isPast && onDateSelect(date)}
                disabled={isPast}
                className={`
                  aspect-square flex flex-col items-center justify-center rounded-xl text-sm font-medium transition-all 
                  hover:scale-105 hover:shadow-md active:scale-95
                  ${todayClass} ${selectedClass}
                  ${isPast 
                    ? 'text-gray-300 cursor-not-allowed bg-gray-50' 
                    : 'text-gray-800 hover:bg-gray-50 cursor-pointer'
                  }
                  ${hasAppointments && !selectedClass
                    ? 'bg-blue-50 border-2 border-blue-200 hover:bg-blue-100'
                    : hasRestrictions && !selectedClass 
                    ? 'bg-amber-50 border-2 border-amber-200 hover:bg-amber-100' 
                    : 'bg-white border border-gray-200 hover:border-gray-300'
                  }
                `}
              >
                <div className="text-center">
                  <div className={selectedClass ? 'text-white' : ''}>{date.getDate()}</div>
                  
                  {/* Appointment Counter */}
                  {hasAppointments && (
                    <div className="mt-1">
                      <div className={`w-5 h-5 rounded-full text-xs font-bold flex items-center justify-center ${
                        selectedClass 
                          ? 'bg-white text-blue-600' 
                          : 'bg-blue-500 text-white'
                      }`}>
                        {dayAppointments.length}
                      </div>
                    </div>
                  )}
                  
                  {/* Restriction Indicators - Simplified */}
                  {hasRestrictions && !hasAppointments && (
                    <div className="mt-1">
                      <div className="w-2 h-2 bg-amber-500 rounded-full"></div>
                    </div>
                  )}
                  
                  {/* Islamic Date - Compact */}
                  {viewMode === 'islamic' && (
                    <div className={`text-xs mt-0.5 ${
                      selectedClass ? 'text-blue-100' : 'text-gray-500'
                    }`}>
                      {getIslamicDate(date).day}
                    </div>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Content Area */}
      <div className="border-t border-gray-200 bg-gray-50">
        <div className="p-6">
          {/* Selected Date Header */}
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-lg font-semibold text-gray-900">
                {selectedDate.toLocaleDateString(currentLanguage === 'hausa' ? 'ha-NE' : 'fr-FR')}
              </h3>
              <p className="text-sm text-gray-600">
                {getAppointmentsForDate(selectedDate).length > 0 
                  ? `${getAppointmentsForDate(selectedDate).length} ${t.appointmentCount}`
                  : currentLanguage === 'hausa' ? 'Babu aloka' : 'Aucun rendez-vous'
                }
              </p>
            </div>
            
            {/* Quick Create Button */}
            <button
              onClick={() => {
                const appointmentTime = new Date(selectedDate);
                appointmentTime.setHours(9, 0);
                console.log('Quick create button clicked:', appointmentTime.toString());
                onTimeSelect(appointmentTime);
              }}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors shadow-sm flex items-center space-x-2"
            >
              <span>+</span>
              <span>{t.createAppointment}</span>
            </button>
          </div>

          {/* Time Slots Section */}
          {getOptimalTimes(selectedDate).length > 0 ? (
            <div className="mb-6">
              <h4 className="text-sm font-medium text-gray-700 mb-3 flex items-center">
                <span className="w-2 h-2 bg-green-500 rounded-full mr-2"></span>
                {t.recommendedTimes}
              </h4>
              
              <div className="grid grid-cols-3 md:grid-cols-6 gap-3">
                {getOptimalTimes(selectedDate).slice(0, 12).map(({ time, label, optimal }) => (
                  <button
                    key={time}
                    onClick={() => {
                      const [hours, minutes] = time.split(':').map(Number);
                      const appointmentTime = new Date(selectedDate);
                      appointmentTime.setHours(hours, minutes);
                      console.log('Time slot clicked:', {
                        selectedDate: selectedDate.toDateString(),
                        time: time,
                        appointmentTime: appointmentTime.toString()
                      });
                      onTimeSelect(appointmentTime);
                    }}
                    className={`
                      p-3 rounded-lg text-xs font-medium transition-all hover:shadow-md 
                      ${optimal 
                        ? 'bg-green-100 text-green-800 hover:bg-green-200 border border-green-200' 
                        : 'bg-white text-gray-700 hover:bg-gray-50 border border-gray-200'
                      }
                    `}
                  >
                    <div className="text-center">
                      <div className="font-bold text-sm">{time}</div>
                      {optimal && <div className="text-xs text-green-600 mt-1">✨</div>}
                    </div>
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="text-center py-6 text-gray-500 bg-white rounded-lg border border-gray-200">
              <div className="text-2xl mb-2">📅</div>
              <p className="text-sm mb-4">{t.noSlotsAvailable}</p>
              <button
                onClick={() => {
                  const appointmentTime = new Date(selectedDate);
                  appointmentTime.setHours(9, 0);
                  onTimeSelect(appointmentTime);
                }}
                className="px-4 py-2 bg-blue-600 text-white text-sm rounded-lg hover:bg-blue-700 transition-colors"
              >
                {t.createAppointment}
              </button>
            </div>
          )}

          {/* Existing Appointments for Selected Date */}
          {getAppointmentsForDate(selectedDate).length > 0 && (
            <div className="mb-6">
              <h4 className="text-sm font-medium text-gray-700 mb-3 flex items-center">
                <span className="w-2 h-2 bg-blue-500 rounded-full mr-2"></span>
                {t.existingAppointments}
              </h4>
              <div className="space-y-3">
                {getAppointmentsForDate(selectedDate)
                  .sort((a, b) => a.startTime.getTime() - b.startTime.getTime())
                  .map((appointment) => (
                    <div
                      key={appointment.id}
                      onClick={() => onAppointmentClick?.(appointment)}
                      className="bg-white border border-gray-200 rounded-lg p-4 hover:shadow-md hover:border-gray-300 transition-all cursor-pointer group"
                    >
                      <div className="flex justify-between items-start">
                        <div className="flex-1">
                          <div className="flex items-center space-x-3 mb-2">
                            <div className="text-lg font-medium text-gray-900">
                              {appointment.startTime.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}
                            </div>
                            <div className={`px-2 py-1 rounded-full text-xs font-medium ${
                              appointment.status === 'confirmed' ? 'bg-green-100 text-green-800' :
                              appointment.status === 'pending' ? 'bg-orange-100 text-orange-800' :
                              appointment.status === 'completed' ? 'bg-blue-100 text-blue-800' :
                              appointment.status === 'cancelled' ? 'bg-red-100 text-red-800' :
                              appointment.status === 'in-progress' ? 'bg-purple-100 text-purple-800' :
                              'bg-gray-100 text-gray-800'
                            }`}>
                              {t.statusLabels[appointment.status]}
                            </div>
                          </div>
                          <div className="font-medium text-gray-900 mb-1">{appointment.patientName}</div>
                          <div className="text-sm text-gray-600">{appointment.service}</div>
                        </div>
                        <div className="opacity-0 group-hover:opacity-100 transition-opacity">
                          <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                          </svg>
                        </div>
                      </div>
                    </div>
                ))}
              </div>
            </div>
          )}
          {/* Cultural Restrictions Notice - Compact */}
          {getDateRestrictions(selectedDate).length > 0 && (
            <div className="bg-amber-50 border border-amber-200 rounded-lg p-3">
              <div className="flex items-center space-x-2">
                <div className="w-2 h-2 bg-amber-500 rounded-full"></div>
                <p className="text-xs text-amber-800 font-medium">
                  {currentLanguage === 'hausa' 
                    ? 'Akwai bayanin muhimmanci na al\'ada'
                    : 'Considérations culturelles importantes'
                  }
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default CulturalCalendar;