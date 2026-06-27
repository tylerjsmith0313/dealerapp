import React, { ReactNode } from 'react';

interface AppCardProps {
  name: string;
  description: string;
  icon: ReactNode;
  accentColor: string;
  onClick?: () => void;
}

export const AppCard: React.FC<AppCardProps> = ({ 
  name, 
  description, 
  icon, 
  accentColor, 
  onClick 
}) => {
  return (
    <div 
      onClick={onClick}
      className="group relative bg-white border border-slate-100 rounded-[32px] p-6 shadow-sm hover:shadow-xl hover:border-black/5 transition-all duration-500 cursor-pointer overflow-hidden h-full flex flex-col"
    >
      <div className="flex items-center gap-4 mb-5">
        <div className="w-12 h-12 rounded-2xl bg-[#f7f7f7] text-black flex items-center justify-center shadow-sm transition-all duration-500 group-hover:bg-black group-hover:text-white">
          <div className="w-6 h-6">
            {icon}
          </div>
        </div>
        <div className="flex flex-col">
          <span className="text-[8px] font-bold text-slate-300 mb-0.5">
            Module Node
          </span>
          <span className="text-[14px] font-bold text-black tracking-tight leading-none">
            {name}
          </span>
        </div>
      </div>

      <p className="text-[10px] font-semibold text-slate-400 line-clamp-2 leading-relaxed opacity-90 group-hover:opacity-100 transition-opacity">
        {description}
      </p>

      <div className="absolute top-6 right-6 text-slate-200 opacity-0 group-hover:opacity-100 group-hover:text-black transition-all duration-500 translate-x-2 group-hover:translate-x-0">
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={3} stroke="currentColor" className="w-4 h-4">
          <path strokeLinecap="round" strokeLinejoin="round" d="m4.5 19.5 15-15m0 0H8.25m11.25 0v11.25" />
        </svg>
      </div>
    </div>
  );
};