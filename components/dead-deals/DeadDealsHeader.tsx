
import React from 'react';

interface DeadDealsHeaderProps {
  onClose: () => void;
}

export const DeadDealsHeader: React.FC<DeadDealsHeaderProps> = ({ onClose }) => {
  return (
    <div className="flex justify-between items-start p-8 pb-6 border-b border-slate-50 bg-white/80 backdrop-blur-md z-20 sticky top-0">
      <div>
        <h1 className="text-2xl font-black text-slate-900 tracking-tighter leading-none mb-1 uppercase">Dead Deals Analysis</h1>
        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em]">Post-mortem of lost opportunities and recovery pathways.</p>
      </div>
      <button 
        onClick={onClose}
        className="p-2 hover:bg-slate-100 rounded-full text-slate-300 hover:text-slate-500 transition-colors ml-4"
        aria-label="Close dead deals analysis"
      >
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={3} stroke="currentColor" className="w-5 h-5">
          <path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" />
        </svg>
      </button>
    </div>
  );
};
