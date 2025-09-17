import React from 'react';
import { ClockIcon, UserIcon } from '@heroicons/react/24/outline';
import { Badge } from './Badge';

interface AppointmentCardProps {
  id: string;
  patientName: string;
  time: string;
  service: string;
  status: 'confirmed' | 'pending' | 'completed';
  onClick?: () => void;
}

const AppointmentCard: React.FC<AppointmentCardProps> = ({
  patientName,
  time,
  service,
  status,
  onClick
}) => {
  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'confirmed':
        return <Badge variant="success" size="sm">Confirmé</Badge>;
      case 'pending':
        return <Badge variant="warning" size="sm">En attente</Badge>;
      case 'completed':
        return <Badge variant="default" size="sm">Terminé</Badge>;
      default:
        return <Badge variant="default" size="sm">{status}</Badge>;
    }
  };

  return (
    <div 
      className={`p-4 bg-white rounded-lg border border-slate-200 hover:border-slate-300 hover:shadow-md transition-all duration-200 ${onClick ? 'cursor-pointer' : ''}`}
      onClick={onClick}
    >
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center space-x-2 text-slate-600">
          <ClockIcon className="w-4 h-4" />
          <span className="font-mono text-sm">{time}</span>
        </div>
        {getStatusBadge(status)}
      </div>
      
      <div className="space-y-2">
        <div className="flex items-center space-x-2">
          <UserIcon className="w-4 h-4 text-slate-500" />
          <span className="font-medium text-slate-900">{patientName}</span>
        </div>
        <p className="text-sm text-slate-600 ml-6">{service}</p>
      </div>
    </div>
  );
};

export default AppointmentCard;