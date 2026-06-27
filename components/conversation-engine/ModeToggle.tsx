import React, { useState } from 'react';

type Mode = 'USER' | 'FLOW';

export const ModeToggle: React.FC = () => {
  const [activeMode, setActiveMode] = useState<Mode>('FLOW');

  return (
    <div className="flex bg-slate-100/50 p-1 rounded-xl border border-slate-100 items-center">
      <button 
        onClick={() => setActiveMode('USER')}
        className={`px-4 py-1.5 text-[9px] font-black uppercase tracking-widest flex items-center gap-2 transition-all duration-300 rounded-lg ${
          activeMode === 'USER' 
            ? 'bg-indigo-600 text-white shadow-sm' 
            : 'text-slate-400 hover:text-slate-600'
        }`}
      >
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-3 h-3">
          <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 6a3.75 3.75 0 1 1-7.5 0 3.75 3.75 0 0 1 7.5 0ZM4.501 20.118a7.5 7.5 0 0 1 14.998 0A17.933 17.933 0 0 1 12 21.75c-2.676 0-5.216-.584-7.499-1.632Z" />
        </svg>
        User
      </button>
      
      <button 
        onClick={() => setActiveMode('FLOW')}
        className={`px-4 py-1.5 text-[9px] font-black uppercase tracking-widest flex items-center gap-2 transition-all duration-300 rounded-lg ${
          activeMode === 'FLOW' 
            ? 'bg-indigo-600 text-white shadow-sm' 
            : 'text-slate-400 hover:text-slate-600'
        }`}
      >
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-3 h-3">
          <path fillRule="evenodd" d="M14.615 1.595a.75.75 0 0 1 .359.852L12.982 9.75h7.268a.75.75 0 0 1 .548 1.262l-10.5 11.25a.75.75 0 0 1-1.272-.71l1.992-7.302H3.75a.75.75 0 0 1-.548-1.262l10.5-11.25a.75.75 0 0 1 .913-.143Z" clipRule="evenodd" />
        </svg>
        Flow
      </button>
    </div>
  );
};