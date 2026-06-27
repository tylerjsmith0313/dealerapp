
import React from 'react';

interface DatabaseItemProps {
  id: string;
  initials: string;
  name: string;
  email: string;
  company: string;
  verifiedDate: string;
  isSelected?: boolean;
  onSelect?: (id: string, selected: boolean) => void;
  onClick?: () => void;
}

export const DatabaseItem: React.FC<DatabaseItemProps> = ({ 
  id, initials, name, email, company, verifiedDate, isSelected, onSelect, onClick 
}) => {
  return (
    <div 
      className={`bg-white border rounded-[28px] p-4 flex flex-col items-center text-center group transition-all duration-500 relative overflow-hidden h-full ${
        isSelected ? 'border-indigo-500 ring-2 ring-indigo-500/10 shadow-lg' : 'border-slate-100 hover:border-indigo-200 hover:shadow-xl hover:shadow-indigo-500/5'
      }`}
    >
      {/* Selection Checkbox Overlay */}
      <div className="absolute top-3 left-3 z-20">
        <button 
          onClick={(e) => {
            e.stopPropagation();
            onSelect?.(id, !isSelected);
          }}
          className={`w-5 h-5 rounded-md border-2 transition-all flex items-center justify-center ${
            isSelected ? 'bg-indigo-600 border-indigo-600' : 'border-slate-200 bg-white opacity-0 group-hover:opacity-100'
          }`}
        >
          {isSelected && (
            <svg className="w-3.5 h-3.5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={4}>
              <path d="M5 13l4 4L19 7" />
            </svg>
          )}
        </button>
      </div>

      <div onClick={onClick} className="w-full flex-1 flex flex-col items-center cursor-pointer">
        {/* Compact Avatar Node */}
        <div className={`w-12 h-12 bg-slate-50 rounded-[18px] flex items-center justify-center text-slate-400 font-black text-xs shadow-inner transition-all duration-500 mb-4 group-hover:bg-indigo-600 group-hover:text-white group-hover:scale-110 ${isSelected ? 'bg-indigo-600 text-white' : ''}`}>
          {initials}
        </div>

        <div className="w-full">
          <h4 className="text-[11px] font-black text-slate-900 tracking-tight mb-0.5 group-hover:text-indigo-600 transition-colors truncate px-2">
            {name}
          </h4>
          <p className="text-[8px] font-bold text-slate-300 tracking-widest mb-3 truncate">
            {company}
          </p>
          
          <div className="pt-3 border-t border-slate-50 space-y-1">
            <p className="text-[8px] font-black text-slate-400 tracking-widest truncate px-1">
              {email}
            </p>
            <div className="flex items-center justify-center gap-1">
              <span className={`w-1 h-1 rounded-full ${isSelected ? 'bg-white' : 'bg-emerald-400'}`}></span>
              <span className="text-[7px] font-black text-emerald-500 tracking-widest">
                {verifiedDate}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Action Indicator */}
      <div className="absolute right-4 top-4 opacity-0 group-hover:opacity-100 transition-all translate-x-2 group-hover:translate-x-0 pointer-events-none">
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={3} stroke="currentColor" className="w-3 h-3 text-indigo-400">
          <path strokeLinecap="round" strokeLinejoin="round" d="m8.25 4.5 7.5 7.5-7.5 7.5" />
        </svg>
      </div>
    </div>
  );
};
