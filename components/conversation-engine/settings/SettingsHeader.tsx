import React from 'react';

interface SettingsHeaderProps {
  contactName: string;
  onClose: () => void;
}

export const SettingsHeader: React.FC<SettingsHeaderProps> = ({ contactName, onClose }) => {
  return (
    <div className="p-8 pb-6 border-b border-slate-50 flex justify-between items-center bg-slate-50/30">
      <div>
        <h2 className="text-sm font-black text-slate-900 tracking-[0.2em] uppercase leading-none mb-1">Neural Configurations</h2>
        <p className="text-[9px] font-bold text-indigo-500 uppercase tracking-widest">Adjusting AI Protocol for {contactName}</p>
      </div>
      <button 
        onClick={onClose}
        className="p-2 hover:bg-white rounded-xl text-slate-300 hover:text-slate-500 transition-all border border-transparent hover:border-slate-100"
      >
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={3} stroke="currentColor" className="w-4 h-4">
          <path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" />
        </svg>
      </button>
    </div>
  );
};