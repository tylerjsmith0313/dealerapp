import React, { ReactNode } from 'react';

interface GenericMetricCardProps {
  label: string;
  value: string;
  subValue?: string;
  icon: ReactNode;
  accentClass: string;
  onClick: () => void;
}

export const GenericMetricCard: React.FC<GenericMetricCardProps> = ({ 
  label, 
  value, 
  subValue, 
  icon, 
  accentClass, 
  onClick 
}) => {
  return (
    <div 
      onClick={onClick}
      className="group relative bg-white border border-slate-100 rounded-[28px] p-5 shadow-sm hover:shadow-lg transition-all duration-500 cursor-pointer active:scale-[0.98] h-full flex flex-col overflow-hidden"
      role="button"
      tabIndex={0}
    >
      <div className="flex items-center gap-2.5 mb-4 relative z-10">
        <div className="w-8 h-8 rounded-xl bg-[#f9f9f9] text-black flex items-center justify-center transition-transform duration-500 group-hover:scale-110 shadow-sm">
          <div className="w-4 h-4">
            {icon}
          </div>
        </div>
        <span className="text-[9px] font-bold text-black truncate">
          {label}
        </span>
      </div>

      <div className="mt-auto relative z-10">
        <div className="flex items-baseline gap-1">
          <span className="text-[22px] font-bold text-black leading-none">
            {value.split(' ')[0]}
          </span>
          {value.includes(' ') && (
            <span className="text-[10px] font-semibold text-black">
              {value.split(' ').slice(1).join(' ')}
            </span>
          )}
        </div>
        
        {subValue && (
           <div className="text-[7.5px] font-semibold text-black mt-2 flex items-center gap-1.5">
              <span className="w-1 h-1 rounded-full bg-black/20 group-hover:bg-black transition-colors"></span>
              {subValue}
           </div>
        )}
      </div>

      {/* Subtle watermark */}
      <div className="absolute -right-3 -bottom-3 opacity-[0.015] text-7xl transform rotate-12 transition-all duration-700 group-hover:scale-125 group-hover:rotate-0 pointer-events-none">
        {icon}
      </div>
    </div>
  );
};