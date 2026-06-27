
import React from 'react';

interface DatabaseHeaderProps {
  count: number;
  onClose: () => void;
  children?: React.ReactNode;
}

export const DatabaseHeader: React.FC<DatabaseHeaderProps> = ({ count, onClose, children }) => {
  return (
    <div className="flex items-center p-8 pb-6 border-b border-slate-50 bg-white/80 backdrop-blur-md z-20 sticky top-0 gap-6">
      <div className="flex-1">
        <h1 className="text-2xl font-black text-slate-900 tracking-tighter leading-none mb-1 uppercase">Thorne Neural Network</h1>
        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em]">Orchestrating {count} Verified Neural Identity Nodes.</p>
      </div>
      
      <div className="flex-shrink-0">
        {children}
      </div>

      <button 
        onClick={onClose}
        className="p-2 hover:bg-slate-50 rounded-full text-slate-300 hover:text-slate-500 transition-colors ml-2"
        aria-label="Close"
      >
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={3} stroke="currentColor" className="w-5 h-5">
          <path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" />
        </svg>
      </button>
    </div>
  );
};
