import React from 'react';

interface LeadHeaderProps {
  onBack: () => void;
  onClose: () => void;
}

export const LeadHeader: React.FC<LeadHeaderProps> = ({ onBack, onClose }) => {
  return (
    <div className="flex justify-between items-center p-6 border-b border-slate-50 bg-white/80 backdrop-blur-md sticky top-0 z-30">
      <div className="flex items-center gap-4">
        <div className="w-10 h-10 bg-indigo-600 rounded-2xl flex items-center justify-center text-white shadow-lg shadow-indigo-100">
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-5 h-5">
            <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 6a3.75 3.75 0 1 1-7.5 0 3.75 3.75 0 0 1 7.5 0ZM4.501 20.118a7.5 7.5 0 0 1 14.998 0A17.933 17.933 0 0 1 12 21.75c-2.676 0-5.216-.584-7.499-1.632Z" />
          </svg>
        </div>
        <div>
          <h1 className="text-sm font-black text-slate-900 tracking-[0.2em] leading-none mb-1">Lead Intelligence</h1>
          <p className="text-[9px] font-bold text-indigo-500 uppercase tracking-widest flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 bg-indigo-500 rounded-full animate-pulse"></span>
            Verified Database Repository
          </p>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <button 
          onClick={onBack}
          className="px-5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-500 rounded-xl text-[9px] font-black uppercase tracking-widest transition-all active:scale-95"
        >
          Back
        </button>
        <div className="h-6 w-px bg-slate-100 mx-1"></div>
        <button 
          onClick={onClose}
          className="p-2 hover:bg-slate-100 rounded-full text-slate-300 hover:text-slate-500 transition-colors"
        >
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={3} stroke="currentColor" className="w-5 h-5">
            <path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" />
          </svg>
        </button>
      </div>
    </div>
  );
};