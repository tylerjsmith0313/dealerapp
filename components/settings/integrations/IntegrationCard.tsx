import React from 'react';

interface IntegrationCardProps {
  title: string;
  subtitle: string;
  description: string;
  icon: React.ReactNode;
  isActive: boolean;
  onToggle: () => void;
}

export const IntegrationCard: React.FC<IntegrationCardProps> = ({ 
  title, subtitle, description, icon, isActive, onToggle 
}) => {
  return (
    <div className={`p-8 rounded-[32px] border transition-all duration-300 group hover:shadow-xl hover:shadow-slate-100/50 ${isActive ? 'bg-white border-indigo-100' : 'bg-slate-50/50 border-slate-100'}`}>
      <div className="flex justify-between items-start mb-6">
        <div className="flex items-center gap-4">
          <div className={`w-12 h-12 rounded-2xl flex items-center justify-center shadow-sm border transition-colors ${isActive ? 'bg-indigo-50 border-indigo-100 text-indigo-600' : 'bg-white border-slate-200 text-slate-300'}`}>
             {icon}
          </div>
          <div>
            <h3 className="text-sm font-normal text-slate-800 leading-none mb-1">{title}</h3>
            <span className={`text-[9px] font-normal ${isActive ? 'text-indigo-500' : 'text-slate-300'}`}>
              {subtitle}
            </span>
          </div>
        </div>

        <button 
          onClick={onToggle}
          className={`relative w-12 h-6 rounded-full transition-all duration-500 flex items-center p-1 ${isActive ? 'bg-indigo-600' : 'bg-slate-200'}`}
        >
          <div className={`w-4 h-4 bg-white rounded-full transition-transform duration-500 shadow-sm ${isActive ? 'translate-x-6' : 'translate-x-0'}`} />
        </button>
      </div>

      <p className="text-[11px] font-normal text-slate-400 leading-relaxed mb-8">
        {description}
      </p>

      <div className="flex items-center justify-between pt-6 border-t border-slate-50">
        <div className="flex items-center gap-2">
          <div className={`w-1.5 h-1.5 rounded-full ${isActive ? 'bg-emerald-400 animate-pulse' : 'bg-slate-300'}`}></div>
          <span className={`text-[9px] font-normal ${isActive ? 'text-emerald-500' : 'text-slate-300'}`}>
            {isActive ? 'Active Channel Connection' : 'Channel Offline'}
          </span>
        </div>
        
        {isActive && (
          <button className="text-[8px] font-normal text-indigo-400 hover:text-indigo-600 transition-colors">
            Configure Logic
          </button>
        )}
      </div>
    </div>
  );
};