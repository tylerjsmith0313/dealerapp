
import React from 'react';
import { FeedCardData } from '../types';

interface DashboardCardProps {
  data: FeedCardData;
  onClick?: () => void;
}

export const DashboardCard: React.FC<DashboardCardProps> = ({ data, onClick }) => {
  const { icon, label, value, subValueLabel, accentColor } = data;

  return (
    <div 
      onClick={onClick}
      className={`relative group overflow-hidden bg-white border border-slate-100 rounded-xl p-3.5 shadow-sm hover:shadow-md transition-all duration-300 ${onClick ? 'cursor-pointer hover:border-slate-300' : ''}`}
    >
      {/* Background Icon Watermark effect */}
      <div className="absolute -right-3 -bottom-3 opacity-[0.03] transform rotate-12 transition-transform group-hover:scale-110">
        <div className="text-6xl">
            {icon}
        </div>
      </div>

      <div className="flex items-center gap-2 mb-2">
        <div className={`p-1.5 rounded-lg ${accentColor} bg-opacity-10 text-opacity-100 flex items-center justify-center`}>
          <div className="w-4 h-4">
            {icon}
          </div>
        </div>
        <span className="text-[9px] font-bold tracking-widest text-slate-400 uppercase">
          {label}
        </span>
      </div>

      <div className="flex items-baseline gap-1">
        <span className="text-xl font-bold text-slate-800">
          {value.split(' ')[0]}
        </span>
        {value.includes(' ') && (
          <span className="text-sm font-semibold text-slate-700">
            {value.split(' ').slice(1).join(' ')}
          </span>
        )}
      </div>
      
      {subValueLabel && (
         <div className="text-[10px] text-slate-400 mt-0.5">
            {subValueLabel}
         </div>
      )}
    </div>
  );
};
