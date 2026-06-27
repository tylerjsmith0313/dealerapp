
import React from 'react';

interface CompanyItemProps {
  name: string;
  employeeCount: number;
  url?: string;
  onClick: () => void;
  isSelected?: boolean;
  onSelect?: (e: React.MouseEvent) => void;
}

export const CompanyItem: React.FC<CompanyItemProps> = ({ name, employeeCount, url, onClick, isSelected, onSelect }) => {
  return (
    <div 
      onClick={onClick}
      className={`bg-white border rounded-[28px] p-5 flex flex-col items-center text-center group hover:shadow-xl hover:shadow-indigo-500/5 transition-all duration-500 cursor-pointer relative overflow-hidden h-full ${isSelected ? 'border-indigo-500 ring-2 ring-indigo-500/10 shadow-lg shadow-indigo-500/5' : 'border-slate-100'}`}
    >
      {onSelect && (
        <div 
          className="absolute top-4 left-4 z-20"
          onClick={(e) => {
            e.stopPropagation();
            onSelect(e);
          }}
        >
          <div className={`w-5 h-5 rounded-lg border-2 transition-all flex items-center justify-center ${isSelected ? 'bg-indigo-600 border-indigo-600 shadow-lg shadow-indigo-200' : 'bg-white border-slate-200 group-hover:border-indigo-300'}`}>
            {isSelected && <svg className="w-3 h-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={4}><path d="M4.5 12.75l6 6 9-13.5" /></svg>}
          </div>
        </div>
      )}
      
      <div className="absolute -right-4 -top-4 w-20 h-20 bg-indigo-500/5 rounded-full blur-xl opacity-0 group-hover:opacity-100 transition-opacity" />
      
      <div className="w-12 h-12 bg-indigo-50 rounded-xl flex items-center justify-center text-indigo-500 mb-4 shadow-sm group-hover:bg-indigo-600 group-hover:text-white transition-all">
        <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
          <path d="M2.25 21h19.5m-18-18v18m10.5-18v18m6-13.5V21M6.75 6.75h.75m-.75 3h.75m-.75 3h.75m3-6h.75m-.75 3h.75m-.75 3h.75M6.75 21v-3.375c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125V21M3 3h12m-.75 4.5H21m-3.75 3.75h.008v.008h-.008v-.008Zm0 3h.008v.008h-.008v-.008Zm3-3h.008v.008h-.008v-.008Zm0 3h.008v.008h-.008v-.008Z" />
        </svg>
      </div>

      <h4 className="text-[12px] font-black text-slate-900 tracking-tight mb-1 group-hover:text-indigo-600 transition-colors truncate w-full px-2">
        {name}
      </h4>
      
      <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest mb-4">
        {employeeCount} Node{employeeCount !== 1 ? 's' : ''} Linked
      </p>

      <div className="mt-auto pt-4 border-t border-slate-50 w-full">
        <span className="text-[8px] font-black text-indigo-500 tracking-[0.2em]">
          {url ? url.replace(/^https?:\/\//, '').replace(/\/$/, '') : 'No URL Sync'}
        </span>
      </div>
    </div>
  );
};
