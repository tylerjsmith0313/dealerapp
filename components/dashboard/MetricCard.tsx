import React, { ReactNode } from 'react';

interface MetricCardProps {
  label: string;
  value: string;
  subValue?: string;
  icon: ReactNode;
  accentClass: string;
  onClick: () => void;
}

export const MetricCard: React.FC<MetricCardProps> = ({ 
  label, 
  value, 
  subValue, 
  icon, 
  accentClass, 
  onClick 
}) => {
  // Extract color name for dynamic hover border (e.g., text-indigo-500 -> indigo-500)
  const colorMatch = accentClass.match(/text-([a-z0-9-]+)/);
  const colorName = colorMatch ? colorMatch[1] : 'indigo-500';

  return (
    <div 
      onClick={onClick}
      className={`relative group overflow-hidden bg-white border border-slate-100 rounded-xl p-3 shadow-sm hover:shadow-md hover:border-${colorName}/30 transition-all duration-300 cursor-pointer active:scale-[0.98] h-full flex flex-col`}
    >
      <div className="flex items-center gap-1.5 mb-2 relative z-10">
        <div className={`w-7 h-7 rounded-lg ${accentClass} bg-opacity-10 flex items-center justify-center transition-transform group-hover:scale-105`}>
          <div className="w-3.5 h-3.5">
            {icon}
          </div>
        </div>
        <span className="text-[7.5px] font-bold text-black">
          {label}
        </span>
      </div>

      <div className="mt-auto relative z-10">
        <div className="flex items-baseline gap-1">
          <span className="text-lg font-bold text-black leading-none">
            {value.split(' ')[0]}
          </span>
          {value.includes(' ') && (
            <span className="text-[9px] font-semibold text-black ml-1">
              {value.split(' ').slice(1).join(' ')}
            </span>
          )}
        </div>
        
        {subValue && (
           <div className="text-[6.5px] font-semibold text-black mt-1 flex items-center gap-1">
              <span className={`w-1 h-1 rounded-full bg-${colorName} animate-pulse`}></span>
              {subValue}
           </div>
        )}
      </div>

      <div className="absolute -right-2 -bottom-2 opacity-[0.03] text-4xl transform rotate-12 transition-transform group-hover:scale-110 pointer-events-none">
        {icon}
      </div>
    </div>
  );
};