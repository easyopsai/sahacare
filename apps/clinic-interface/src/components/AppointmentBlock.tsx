import React from 'react';

interface Appointment {
  id: string;
  patientName: string;
  service: string;
  startTime: Date;
  endTime: Date;
  status: 'confirmed' | 'pending' | 'cancelled' | 'completed' | 'no-show' | 'in-progress' | 'arrived';
  language: 'hausa' | 'french';
  token?: string;
  familyProxy?: {
    name: string;
    relationship: string;
  };
}

interface AppointmentBlockProps {
  appointment: Appointment;
  onClick: () => void;
  currentLanguage: 'hausa' | 'french';
  conflictsWithPrayer?: boolean;
}

const statusTranslations = {
  hausa: {
    confirmed: 'An tabbatar',
    pending: 'Ana jira',
    cancelled: 'An soke',
    completed: 'An gama',
    'no-show': 'Bai zo ba',
    'in-progress': 'Ana gudana',
    arrived: 'Ya isa',
    familyProxy: 'Wakilin iyali',
    prayerConflict: 'Kusa da lokacin addu\'a'
  },
  french: {
    confirmed: 'Confirmé',
    pending: 'En attente',
    cancelled: 'Annulé',
    completed: 'Terminé',
    'no-show': 'Absent',
    'in-progress': 'En cours',
    arrived: 'Arrivé',
    familyProxy: 'Représentant familial',
    prayerConflict: 'Proche de l\'heure de prière'
  }
};

const AppointmentBlock: React.FC<AppointmentBlockProps> = ({
  appointment,
  onClick,
  currentLanguage,
  conflictsWithPrayer = false
}) => {
  const t = statusTranslations[currentLanguage];

  const getStatusColor = (): string => {
    switch (appointment.status) {
      case 'confirmed':
        return 'bg-white border-gray-300 shadow-sm';
      case 'pending':
        return 'bg-gray-50 border-gray-300 shadow-sm';
      case 'cancelled':
        return 'bg-gray-100 border-gray-400 opacity-75';
      case 'completed':
        return 'bg-white border-gray-300 shadow-sm';
      case 'in-progress':
        return 'bg-white border-gray-400 shadow-md';
      case 'no-show':
        return 'bg-gray-100 border-gray-400 opacity-75';
      case 'arrived':
        return 'bg-blue-50 border-blue-300 shadow-md';
      default:
        return 'bg-white border-gray-300 shadow-sm';
    }
  };

  const getStatusIndicatorColor = (): string => {
    switch (appointment.status) {
      case 'confirmed':
        return 'bg-green-500';
      case 'pending':
        return 'bg-orange-500';
      case 'cancelled':
        return 'bg-red-500';
      case 'completed':
        return 'bg-blue-500';
      case 'in-progress':
        return 'bg-purple-500';
      case 'no-show':
        return 'bg-gray-500';
      case 'arrived':
        return 'bg-blue-600';
      default:
        return 'bg-gray-500';
    }
  };

  const formatTime = (date: Date): string => {
    return date.toLocaleTimeString('fr-FR', { 
      hour: '2-digit', 
      minute: '2-digit',
      hour12: false 
    });
  };

  const getDuration = (): string => {
    const start = new Date(appointment.startTime);
    const end = new Date(appointment.endTime);
    const diffMinutes = (end.getTime() - start.getTime()) / (1000 * 60);
    
    if (diffMinutes < 60) {
      return `${diffMinutes}min`;
    }
    const hours = Math.floor(diffMinutes / 60);
    const minutes = diffMinutes % 60;
    return minutes > 0 ? `${hours}h${minutes}min` : `${hours}h`;
  };

  return (
    <div
      onClick={onClick}
      className={`appointment-block cursor-pointer transition-all duration-200 hover:shadow-lg hover:border-gray-400 
        ${getStatusColor()} text-gray-800 rounded-lg p-4 border-l-4 relative
        ${conflictsWithPrayer ? 'ring-2 ring-yellow-400' : ''}
        min-h-[80px] flex flex-col justify-between
        ${getStatusIndicatorColor().replace('bg-', 'border-l-')}`}
    >
      {/* Prayer Conflict Warning */}
      {conflictsWithPrayer && (
        <div className="absolute top-2 right-2">
          <div 
            className="bg-yellow-400 text-yellow-900 px-2 py-1 rounded text-xs font-medium"
            title={t.prayerConflict}
          >
            🕌
          </div>
        </div>
      )}

      {/* Time and Duration */}
      <div className="flex justify-between items-start mb-2">
        <div className="text-lg font-bold text-gray-900">
          {formatTime(new Date(appointment.startTime))}
        </div>
        <div className="text-sm text-gray-600">
          {getDuration()}
        </div>
      </div>

      {/* Patient Name */}
      <div className="mb-2">
        <div className="font-semibold text-base text-gray-900">
          {appointment.patientName}
        </div>
        
        {/* Family Proxy Indicator */}
        {appointment.familyProxy && (
          <div className="text-xs text-gray-600 mt-1">
            👥 {t.familyProxy}: {appointment.familyProxy.name} 
            ({appointment.familyProxy.relationship})
          </div>
        )}
      </div>

      {/* Service */}
      <div className="mb-2">
        <div className="text-sm text-gray-600">
          {appointment.service}
        </div>
      </div>

      {/* Bottom Row: Status, Token, Language */}
      <div className="flex justify-between items-center text-xs">
        <div className="flex items-center space-x-2">
          {/* Status Badge */}
          <span className="flex items-center">
            <span className={`w-2 h-2 rounded-full mr-2 ${getStatusIndicatorColor()}`}></span>
            <span className="text-gray-700">{t[appointment.status]}</span>
          </span>
          
          {/* Language Indicator */}
          <span className="bg-gray-100 text-gray-700 px-2 py-1 rounded font-mono border">
            {appointment.language === 'hausa' ? 'HA' : 'FR'}
          </span>
        </div>

        {/* Patient Token */}
        {appointment.token && (
          <div className="font-mono font-bold text-right text-gray-800 bg-gray-100 px-2 py-1 rounded border">
            #{appointment.token}
          </div>
        )}
      </div>

      {/* Status Indicator Line */}
      <div className={`absolute top-0 left-0 w-full h-1 rounded-t-lg ${getStatusIndicatorColor()}`}></div>
      
      {/* Accessibility Features */}
      <div className="sr-only">
        Appointment for {appointment.patientName} 
        at {formatTime(new Date(appointment.startTime))} 
        for {appointment.service}. 
        Status: {t[appointment.status]}.
        {conflictsWithPrayer && ` Warning: ${t.prayerConflict}.`}
        {appointment.familyProxy && ` Booked by family member: ${appointment.familyProxy.name}.`}
      </div>
    </div>
  );
};

export default AppointmentBlock;