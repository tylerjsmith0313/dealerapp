import React from 'react';

interface TelemetryFooterProps {
  onCancel: () => void;
  onAdvance: () => void;
}

export const TelemetryFooter: React.FC<TelemetryFooterProps> = ({ onCancel, onAdvance }) => {
  return (
    <div className="p-8 px-10 border-t border-slate-50 bg-slate-50/20 flex justify-between items-center">
      <button 
        onClick={onCancel}
        className="px-6 py-4 text-[10px] font-normal text-slate-400 transition-colors"
      >
        Cancel
      </button>

      <button 
        onClick={onAdvance}
        className="flex items-center gap-4 px-10 py-4 bg-indigo-600 text-white rounded-[24px] text-[10px] font-normal shadow-xl shadow-indigo-100 hover:bg-indigo-700 transition-all active:scale-95 group"
      >
        <span>Configure Profile</span>
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={3} stroke="currentColor" className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1">
          <path strokeLinecap="round" strokeLinejoin="round" d="m8.25 4.5 7.5 7.5-7.5 7.5" />
        </svg>
      </button>
    </div>
  );
};
