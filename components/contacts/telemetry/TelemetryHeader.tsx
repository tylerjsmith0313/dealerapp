import React from 'react';

interface TelemetryHeaderProps {
  onClose: () => void;
}

export const TelemetryHeader: React.FC<TelemetryHeaderProps> = ({ onClose }) => {
  return (
    <div className="px-10 pt-10 pb-6 flex items-start justify-between relative">
      <div className="flex items-center gap-5">
        <div className="w-14 h-14 bg-indigo-600 rounded-[22px] flex items-center justify-center text-white shadow-xl shadow-indigo-100 ring-4 ring-indigo-50">
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-7 h-7">
            <path strokeLinecap="round" strokeLinejoin="round" d="M18 7.5v3m0 0v3m0-3h3m-3 0h-3m-2.25-4.125a3.375 3.375 0 1 1-6.75 0 3.375 3.375 0 0 1 6.75 0ZM3 19.235v-.11a6.375 6.375 0 0 1 12.75 0v.109A12.318 12.318 0 0 1 9.374 21c-2.331 0-4.512-.645-6.374-1.766Z" />
          </svg>
        </div>
        <div>
          <h2 className="text-xl font-normal text-black leading-none mb-1">Step 1: Core Telemetry</h2>
          <p className="text-[10px] font-normal text-slate-300">Initialize basic node identity</p>
        </div>
      </div>

      {/* Progress Dots Component (Simplified version of reference) */}
      <div className="absolute left-1/2 -translate-x-1/2 top-12 flex items-center gap-1.5">
        <div className="w-8 h-1.5 bg-indigo-600 rounded-full shadow-[0_0_8px_rgba(79,70,229,0.4)]"></div>
        <div className="w-1.5 h-1.5 bg-slate-100 rounded-full"></div>
        <div className="w-1.5 h-1.5 bg-slate-100 rounded-full"></div>
      </div>

      <button 
        onClick={onClose}
        className="p-2.5 bg-slate-50 hover:bg-slate-100 rounded-2xl text-slate-300 hover:text-slate-500 transition-all border border-slate-100/50"
      >
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={3} stroke="currentColor" className="w-5 h-5">
          <path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" />
        </svg>
      </button>
    </div>
  );
};
