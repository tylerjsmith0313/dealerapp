import React from 'react';

interface AutoEngageToggleProps {
  isActive: boolean;
  onToggle: () => void;
}

export const AutoEngageToggle: React.FC<AutoEngageToggleProps> = ({ isActive, onToggle }) => {
  return (
    <div className="flex items-center justify-between group">
      <div className="flex-1 pr-4">
        <span className="block text-[10px] font-black text-slate-800 uppercase tracking-widest mb-0.5">Auto Engage</span>
        <span className="block text-[8px] font-bold text-slate-400 uppercase tracking-wider">Enable autonomous outbound interaction protocols.</span>
      </div>
      <button 
        onClick={onToggle}
        className={`relative w-10 h-5 rounded-full transition-all duration-300 flex items-center p-1 ${isActive ? 'bg-indigo-600 shadow-lg shadow-indigo-100' : 'bg-slate-200'}`}
      >
        <div className={`w-3 h-3 bg-white rounded-full transition-transform duration-300 ${isActive ? 'translate-x-5' : 'translate-x-0'}`} />
      </button>
    </div>
  );
};