import React, { useState } from 'react';
import { ChevronLeftIcon, ChevronRightIcon } from '@heroicons/react/24/outline';
import { Button } from './Button';
import { Badge } from './Badge';

interface CalendarEvent {
  id: string;
  title: string;
  date: string;
  time: string;
  type: 'appointment' | 'reminder' | 'meeting';
  status?: 'confirmed' | 'pending' | 'completed';
}

interface CalendarProps {
  events?: CalendarEvent[];
  selectedDate?: Date;
  onDateSelect?: (date: Date) => void;
  onEventClick?: (event: CalendarEvent) => void;
  className?: string;
}

export const Calendar: React.FC<CalendarProps> = ({
  events = [],
  selectedDate = new Date(),
  onDateSelect,
  onEventClick,
  className = ''
}) => {
  const [currentMonth, setCurrentMonth] = useState(new Date());

  const monthNames = [
    'Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin',
    'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre'
  ];

  const dayNames = ['Dim', 'Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam'];

  const getDaysInMonth = (date: Date) => {
    return new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
  };

  const getFirstDayOfMonth = (date: Date) => {
    return new Date(date.getFullYear(), date.getMonth(), 1).getDay();
  };

  const previousMonth = () => {
    setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1, 1));
  };

  const nextMonth = () => {
    setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 1));
  };

  const formatDate = (date: Date) => {
    return date.toISOString().split('T')[0];
  };

  const getEventsForDate = (date: Date) => {
    const dateString = formatDate(date);
    return events.filter(event => event.date === dateString);
  };

  const isToday = (date: Date) => {
    const today = new Date();
    return date.toDateString() === today.toDateString();
  };

  const isSelected = (date: Date) => {
    return date.toDateString() === selectedDate.toDateString();
  };

  const renderCalendarDays = () => {
    const daysInMonth = getDaysInMonth(currentMonth);
    const firstDay = getFirstDayOfMonth(currentMonth);
    const days = [];

    // Empty cells for days before the first day of the month
    for (let i = 0; i < firstDay; i++) {
      days.push(
        <div key={`empty-${i}`} className="h-24 border border-slate-100"></div>
      );
    }

    // Days of the month
    for (let day = 1; day <= daysInMonth; day++) {
      const date = new Date(currentMonth.getFullYear(), currentMonth.getMonth(), day);
      const dayEvents = getEventsForDate(date);
      const isCurrentDay = isToday(date);
      const isSelectedDay = isSelected(date);

      days.push(
        <div
          key={day}
          className={`h-24 border border-slate-100 p-1 cursor-pointer transition-colors hover:bg-slate-50 ${
            isSelectedDay ? 'bg-sky-50 border-sky-200' : ''
          }`}
          onClick={() => onDateSelect?.(date)}
        >
          <div className="flex justify-between items-start mb-1">
            <span
              className={`text-sm font-medium ${
                isCurrentDay 
                  ? 'bg-sky-500 text-white rounded-full w-6 h-6 flex items-center justify-center text-xs' 
                  : 'text-slate-700'
              }`}
            >
              {day}
            </span>
            {dayEvents.length > 0 && (
              <Badge variant="info" size="sm" className="text-xs">
                {dayEvents.length}
              </Badge>
            )}
          </div>
          
          <div className="space-y-1">
            {dayEvents.slice(0, 2).map((event) => (
              <div
                key={event.id}
                className={`text-xs p-1 rounded text-white cursor-pointer truncate ${
                  event.type === 'appointment' ? 'bg-sky-500' :
                  event.type === 'reminder' ? 'bg-amber-500' : 'bg-purple-500'
                }`}
                onClick={(e) => {
                  e.stopPropagation();
                  onEventClick?.(event);
                }}
                title={`${event.time} - ${event.title}`}
              >
                {event.time} {event.title}
              </div>
            ))}
            {dayEvents.length > 2 && (
              <div className="text-xs text-slate-500">
                +{dayEvents.length - 2} plus
              </div>
            )}
          </div>
        </div>
      );
    }

    return days;
  };

  return (
    <div className={`bg-white rounded-lg border border-slate-200 ${className}`}>
      {/* Calendar Header */}
      <div className="flex items-center justify-between p-4 border-b border-slate-200">
        <Button variant="ghost" size="sm" onClick={previousMonth}>
          <ChevronLeftIcon className="w-5 h-5" />
        </Button>
        
        <h2 className="text-lg font-semibold text-slate-900">
          {monthNames[currentMonth.getMonth()]} {currentMonth.getFullYear()}
        </h2>
        
        <Button variant="ghost" size="sm" onClick={nextMonth}>
          <ChevronRightIcon className="w-5 h-5" />
        </Button>
      </div>

      {/* Day Names Header */}
      <div className="grid grid-cols-7 border-b border-slate-200">
        {dayNames.map((day) => (
          <div key={day} className="p-3 text-center text-sm font-medium text-slate-600 border-r border-slate-100 last:border-r-0">
            {day}
          </div>
        ))}
      </div>

      {/* Calendar Grid */}
      <div className="grid grid-cols-7">
        {renderCalendarDays()}
      </div>

      {/* Legend */}
      <div className="p-4 border-t border-slate-200 flex items-center space-x-4 text-sm">
        <div className="flex items-center space-x-2">
          <div className="w-3 h-3 bg-sky-500 rounded"></div>
          <span className="text-slate-600">Rendez-vous</span>
        </div>
        <div className="flex items-center space-x-2">
          <div className="w-3 h-3 bg-amber-500 rounded"></div>
          <span className="text-slate-600">Rappels</span>
        </div>
        <div className="flex items-center space-x-2">
          <div className="w-3 h-3 bg-purple-500 rounded"></div>
          <span className="text-slate-600">Réunions</span>
        </div>
      </div>
    </div>
  );
};

export default Calendar;