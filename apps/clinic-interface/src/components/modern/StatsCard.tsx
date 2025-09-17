import React from 'react';

interface StatsCardProps {
  value: string | number;
  label: string;
  icon?: React.ReactNode;
  trend?: 'up' | 'down' | 'neutral';
  trendValue?: string;
  color?: 'sky' | 'emerald' | 'amber' | 'slate' | 'red';
}

const colorClasses = {
  sky: 'text-sky-600 bg-sky-50 border-sky-100',
  emerald: 'text-emerald-600 bg-emerald-50 border-emerald-100',
  amber: 'text-amber-600 bg-amber-50 border-amber-100',
  slate: 'text-slate-600 bg-slate-50 border-slate-100',
  red: 'text-red-600 bg-red-50 border-red-100'
};

const StatsCard: React.FC<StatsCardProps> = ({
  value,
  label,
  icon,
  trend,
  trendValue,
  color = 'sky'
}) => {
  const colorClass = colorClasses[color];

  return (
    <div className="bg-white rounded-lg border border-slate-200 p-6 hover:shadow-md transition-shadow duration-200">
      <div className="flex items-center justify-between mb-4">
        {icon && (
          <div className={`p-2 rounded-lg ${colorClass}`}>
            {icon}
          </div>
        )}
        {trend && trendValue && (
          <span className={`text-sm font-medium ${
            trend === 'up' ? 'text-emerald-600' :
            trend === 'down' ? 'text-red-600' : 'text-slate-600'
          }`}>
            {trend === 'up' ? '↗' : trend === 'down' ? '↘' : '→'} {trendValue}
          </span>
        )}
      </div>
      
      <div className="space-y-1">
        <div className={`text-3xl font-bold ${colorClasses[color].split(' ')[0]}`}>
          {value}
        </div>
        <p className="text-sm text-slate-600 font-medium">
          {label}
        </p>
      </div>
    </div>
  );
};

export default StatsCard;