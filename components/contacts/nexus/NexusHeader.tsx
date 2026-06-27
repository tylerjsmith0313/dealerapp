
import React from 'react';

interface NexusHeaderProps {
  step: 1 | 2 | 3 | 4;
  onClose: () => void;
}

export const NexusHeader: React.FC<NexusHeaderProps> = ({ step, onClose }) => {
  const getSubLabel = () => {
    switch(step) {
      case 1: return '• Init Identity Core';
      case 2: return '• Neural Link Config';
      case 3: return '• Strategy Selection';
      case 4: return '• Final Activation';
      default: return '';
    }
  };

  return (
    <div className="px-8 py-6 border-b border-slate-100 flex items-center justify-between bg-white relative z-20">
      <div className="flex items-center gap-4">
        <div className="w-12 h-12 bg-indigo-600 rounded-2xl flex items-center justify-center text-white shadow-lg shadow-indigo-100">
          <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 6a3.75 3.75 0 1 1-7.5 0 3.75 3.75 0 0 1 7.5 0ZM4.501 20.118a7.5 7.5 0 0 1 14.998 0A17.933 17.933 0 0 1 12 21.75c-2.676 0-5.216-.584-7.499-1.632Z" />
          </svg>
        </div>
        <div>
          <h2 className="text-xl font-normal text-black tracking-tight leading-none mb-1">Nexus Hub</h2>
          <div className="flex items-center gap-2">
            <span className="bg-indigo-600 text-white text-[8px] font-normal px-2 py-0.5 rounded-md">
              Phase {step}
            </span>
            <span className="text-[9px] font-normal text-slate-400">
              {getSubLabel()}
            </span>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-6">
        <div className="hidden sm:flex items-center gap-2">
          <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></div>
          <span className="text-[9px] font-normal text-emerald-500">Active</span>
        </div>
        <button 
          onClick={onClose}
          className="p-2.5 text-slate-300 hover:text-slate-500 hover:bg-slate-50 rounded-xl transition-all"
        >
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" />
          </svg>
        </button>
      </div>
    </div>
  );
};
