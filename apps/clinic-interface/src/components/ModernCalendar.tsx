import React, { useState, useEffect, useMemo } from 'react';
import { ChevronLeft, ChevronRight, Calendar, Clock, Users, Plus, Filter, Search, MoreHorizontal, Check, X, AlertCircle } from 'lucide-react';

interface CalendarEvent {
  id: string;
  title: string;
  date: string;
  time: string;
  duration: number;
  type: 'appointment' | 'break' | 'meeting' | 'personal';
  priority: 'low' | 'medium' | 'high' | 'urgent';
  status: 'scheduled' | 'confirmed' | 'cancelled' | 'completed';
  patient?: {
    name: string;
    phone: string;
  };
  provider?: string;
  location?: string;
  description?: string;
  color?: string;
}

interface ModernCalendarProps {
  currentLanguage: 'hausa' | 'french';
  events?: CalendarEvent[];
  onEventClick?: (event: CalendarEvent) => void;
  onDateClick?: (date: Date) => void;
  onEventCreate?: (date: Date, time?: string) => void;
  view: 'month' | 'week' | 'day';
  onViewChange?: (view: 'month' | 'week' | 'day') => void;
}

const ModernCalendar: React.FC<ModernCalendarProps> = ({
  currentLanguage,
  events = [],
  onEventClick,
  onDateClick,
  onEventCreate,
  view = 'month',
  onViewChange
}) => {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [showEventDetails, setShowEventDetails] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState<CalendarEvent | null>(null);
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [searchTerm, setSearchTerm] = useState('');

  // Prayer times for cultural calendar (Niamey timezone)
  const getPrayerTimes = (date: Date) => {
    return {
      fajr: '05:30',
      dhuhr: '12:30',
      asr: '15:45',
      maghrib: '18:15',
      isha: '19:30'
    };
  };

  const isToday = (date: Date) => {
    const today = new Date();
    return date.toDateString() === today.toDateString();
  };

  const isSameMonth = (date: Date, referenceDate: Date) => {
    return date.getMonth() === referenceDate.getMonth() && 
           date.getFullYear() === referenceDate.getFullYear();
  };

  // Generate calendar days for month view
  const getMonthDays = useMemo(() => {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const startDate = new Date(firstDay);
    startDate.setDate(startDate.getDate() - firstDay.getDay());

    const days = [];
    const current = new Date(startDate);

    for (let i = 0; i < 42; i++) {
      days.push(new Date(current));
      current.setDate(current.getDate() + 1);
    }

    return days;
  }, [currentDate]);

  // Filter and search events
  const filteredEvents = useMemo(() => {
    return events.filter(event => {
      const matchesStatus = filterStatus === 'all' || event.status === filterStatus;
      const matchesSearch = !searchTerm || 
        event.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        event.patient?.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        event.provider?.toLowerCase().includes(searchTerm.toLowerCase());
      
      return matchesStatus && matchesSearch;
    });
  }, [events, filterStatus, searchTerm]);

  // Get events for a specific date
  const getEventsForDate = (date: Date) => {
    const dateString = date.toISOString().split('T')[0];
    return filteredEvents.filter(event => event.date === dateString);
  };

  const getEventColor = (event: CalendarEvent) => {
    if (event.color) return event.color;
    
    const colors = {
      appointment: 'bg-blue-500',
      break: 'bg-gray-500',
      meeting: 'bg-purple-500',
      personal: 'bg-green-500'
    };
    
    return colors[event.type] || 'bg-blue-500';
  };

  const getStatusColor = (status: string) => {
    const colors = {
      scheduled: 'bg-blue-100 text-blue-800',
      confirmed: 'bg-green-100 text-green-800',
      cancelled: 'bg-red-100 text-red-800',
      completed: 'bg-gray-100 text-gray-800'
    };
    return colors[status as keyof typeof colors] || 'bg-gray-100 text-gray-800';
  };

  const getPriorityColor = (priority: string) => {
    const colors = {
      low: 'border-l-gray-400',
      medium: 'border-l-yellow-400',
      high: 'border-l-orange-400',
      urgent: 'border-l-red-400'
    };
    return colors[priority as keyof typeof colors] || 'border-l-gray-400';
  };

  const handleDateClick = (date: Date) => {
    setSelectedDate(date);
    onDateClick?.(date);
  };

  const handleEventClick = (event: CalendarEvent) => {
    setSelectedEvent(event);
    setShowEventDetails(true);
    onEventClick?.(event);
  };

  const navigateMonth = (direction: 'prev' | 'next') => {
    const newDate = new Date(currentDate);
    newDate.setMonth(newDate.getMonth() + (direction === 'next' ? 1 : -1));
    setCurrentDate(newDate);
  };

  const monthNames = {
    hausa: [
      'Janairu', 'Fabrairu', 'Maris', 'Afrilu', 'Mayu', 'Yuni',
      'Yuli', 'Agusta', 'Satumba', 'Oktoba', 'Nuwamba', 'Disamba'
    ],
    french: [
      'Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin',
      'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre'
    ]
  };

  const dayNames = {
    hausa: ['Lah', 'Lit', 'Tal', 'Lar', 'Alh', 'Jum', 'Asa'],
    french: ['Dim', 'Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam']
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
      {/* Calendar Header */}
      <div className="bg-gradient-to-r from-blue-600 to-indigo-700 text-white p-4">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-4">
            <h2 className="text-xl font-bold">
              {monthNames[currentLanguage][currentDate.getMonth()]} {currentDate.getFullYear()}
            </h2>
            <div className="flex bg-white/20 rounded-lg p-1">
              {(['month', 'week', 'day'] as const).map((viewType) => (
                <button
                  key={viewType}
                  onClick={() => onViewChange?.(viewType)}
                  className={`px-3 py-1 text-xs font-medium rounded-md transition-colors ${
                    view === viewType
                      ? 'bg-white text-blue-600'
                      : 'text-white/80 hover:text-white hover:bg-white/10'
                  }`}
                >
                  {viewType === 'month' ? (currentLanguage === 'hausa' ? 'Wata' : 'Mois') :
                   viewType === 'week' ? (currentLanguage === 'hausa' ? 'Mako' : 'Semaine') :
                   (currentLanguage === 'hausa' ? 'Rana' : 'Jour')}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center space-x-2">
            <button
              onClick={() => navigateMonth('prev')}
              className="p-2 hover:bg-white/10 rounded-lg transition-colors"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button
              onClick={() => setCurrentDate(new Date())}
              className="px-3 py-1 bg-white/20 hover:bg-white/30 rounded-lg text-sm font-medium transition-colors"
            >
              {currentLanguage === 'hausa' ? 'Yau' : 'Aujourd\'hui'}
            </button>
            <button
              onClick={() => navigateMonth('next')}
              className="p-2 hover:bg-white/10 rounded-lg transition-colors"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Filters and Search */}
        <div className="flex items-center space-x-4">
          <div className="flex-1 max-w-md">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-white/60" />
              <input
                type="text"
                placeholder={currentLanguage === 'hausa' ? 'Nemi...' : 'Rechercher...'}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 bg-white/20 border border-white/30 rounded-lg text-white placeholder-white/60 focus:outline-none focus:ring-2 focus:ring-white/50"
              />
            </div>
          </div>

          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="bg-white/20 border border-white/30 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:ring-2 focus:ring-white/50"
          >
            <option value="all" className="text-gray-900">
              {currentLanguage === 'hausa' ? 'Duk' : 'Tous'}
            </option>
            <option value="scheduled" className="text-gray-900">
              {currentLanguage === 'hausa' ? 'An Shirya' : 'Programmé'}
            </option>
            <option value="confirmed" className="text-gray-900">
              {currentLanguage === 'hausa' ? 'An Tabbatar' : 'Confirmé'}
            </option>
            <option value="completed" className="text-gray-900">
              {currentLanguage === 'hausa' ? 'An Kammala' : 'Terminé'}
            </option>
          </select>

          <button
            onClick={() => onEventCreate?.(new Date())}
            className="bg-white/20 hover:bg-white/30 border border-white/30 rounded-lg px-4 py-2 flex items-center space-x-2 text-sm font-medium transition-colors"
          >
            <Plus className="h-4 w-4" />
            <span>{currentLanguage === 'hausa' ? 'Ƙara' : 'Ajouter'}</span>
          </button>
        </div>
      </div>

      {view === 'month' && (
        <>
          {/* Days of Week Header */}
          <div className="grid grid-cols-7 bg-gray-50 border-b border-gray-200">
            {dayNames[currentLanguage].map((day, index) => (
              <div key={index} className="p-3 text-center text-sm font-semibold text-gray-600">
                {day}
              </div>
            ))}
          </div>

          {/* Calendar Grid */}
          <div className="grid grid-cols-7 divide-x divide-gray-200">
            {getMonthDays.map((day, index) => {
              const dayEvents = getEventsForDate(day);
              const isCurrentMonth = isSameMonth(day, currentDate);
              const isDayToday = isToday(day);
              const isSelected = selectedDate?.toDateString() === day.toDateString();

              return (
                <div
                  key={index}
                  className={`min-h-[120px] p-2 cursor-pointer transition-colors ${
                    !isCurrentMonth ? 'bg-gray-50' : 'bg-white hover:bg-gray-50'
                  } ${isSelected ? 'ring-2 ring-blue-500 ring-inset' : ''}`}
                  onClick={() => handleDateClick(day)}
                >
                  <div className="flex justify-between items-center mb-1">
                    <span className={`text-sm font-medium ${
                      !isCurrentMonth ? 'text-gray-400' :
                      isDayToday ? 'text-white bg-blue-600 rounded-full w-6 h-6 flex items-center justify-center' :
                      'text-gray-900'
                    }`}>
                      {day.getDate()}
                    </span>
                    
                    {dayEvents.length > 3 && (
                      <span className="text-xs text-gray-500">
                        +{dayEvents.length - 3}
                      </span>
                    )}
                  </div>

                  <div className="space-y-1">
                    {dayEvents.slice(0, 3).map((event) => (
                      <div
                        key={event.id}
                        onClick={(e) => {
                          e.stopPropagation();
                          handleEventClick(event);
                        }}
                        className={`text-xs p-1 rounded truncate cursor-pointer transition-colors ${
                          getEventColor(event)
                        } text-white hover:opacity-80 border-l-2 ${getPriorityColor(event.priority)}`}
                      >
                        <div className="flex items-center space-x-1">
                          <Clock className="h-3 w-3" />
                          <span>{event.time}</span>
                        </div>
                        <div className="font-medium truncate">{event.title}</div>
                      </div>
                    ))}
                  </div>

                  {/* Prayer Times Indicator for Islamic Calendar */}
                  {isDayToday && (
                    <div className="mt-2 pt-2 border-t border-gray-100">
                      <div className="flex items-center text-xs text-green-600">
                        <div className="w-2 h-2 bg-green-400 rounded-full mr-1"></div>
                        <span>{currentLanguage === 'hausa' ? 'Addu\'a' : 'Prière'}</span>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </>
      )}

      {/* Event Details Modal */}
      {showEventDetails && selectedEvent && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl max-w-md w-full">
            <div className="p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-gray-900">{selectedEvent.title}</h3>
                <button
                  onClick={() => setShowEventDetails(false)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="space-y-3">
                <div className="flex items-center space-x-3">
                  <Calendar className="h-4 w-4 text-gray-400" />
                  <span className="text-sm text-gray-600">{selectedEvent.date}</span>
                </div>

                <div className="flex items-center space-x-3">
                  <Clock className="h-4 w-4 text-gray-400" />
                  <span className="text-sm text-gray-600">
                    {selectedEvent.time} ({selectedEvent.duration} min)
                  </span>
                </div>

                {selectedEvent.patient && (
                  <div className="flex items-center space-x-3">
                    <Users className="h-4 w-4 text-gray-400" />
                    <div>
                      <div className="text-sm font-medium text-gray-900">
                        {selectedEvent.patient.name}
                      </div>
                      <div className="text-xs text-gray-500">
                        {selectedEvent.patient.phone}
                      </div>
                    </div>
                  </div>
                )}

                <div className="flex items-center space-x-3">
                  <div className="flex items-center">
                    <span className={`px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(selectedEvent.status)}`}>
                      {selectedEvent.status}
                    </span>
                    <span className={`ml-2 w-3 h-3 rounded-full ${getEventColor(selectedEvent)}`}></span>
                  </div>
                </div>

                {selectedEvent.description && (
                  <div className="pt-3 border-t border-gray-200">
                    <p className="text-sm text-gray-600">{selectedEvent.description}</p>
                  </div>
                )}
              </div>

              <div className="flex justify-end space-x-3 mt-6">
                <button className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors">
                  {currentLanguage === 'hausa' ? 'Gyara' : 'Modifier'}
                </button>
                <button className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors">
                  {currentLanguage === 'hausa' ? 'Tabbatar' : 'Confirmer'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ModernCalendar;