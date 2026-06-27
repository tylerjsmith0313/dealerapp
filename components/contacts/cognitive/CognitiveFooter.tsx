import React from 'react';

interface CognitiveFooterProps {
  onBack: () => void;
  onFinish: () => void;
}

export const CognitiveFooter: React.FC<CognitiveFooterProps> = ({ onBack, onFinish }) => {
  return (
    <div className="p-8 px-10 border-t border-slate-50 bg-slate-50/20 flex justify-between items-center">
      <button 
        onClick={onBack}
        className="flex items-center gap-3 px-6 py-4 text-[10px] font-normal text-black hover:text-slate-600 transition-all group"
      >
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={3} stroke="currentColor" className="w-3.5 h-3.5 transition-transform group-hover:-translate-x-1">
          <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5L8.25 12l7.5-7.5" />
        </svg>
        Back
      </button>

      <button 
        onClick={onFinish}
        className="flex items-center gap-4 px-10 py-4 bg-white border border-slate-200 text-black rounded-[24px] text-[10px] font-normal shadow-sm hover:bg-slate-50 transition-all active:scale-95 group"
      >
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={3} stroke="currentColor" className="w-4 h-4 transition-transform group-hover:scale-110">
          <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
        </svg>
        <span>Add Contact to Core</span>
      </button>
    </div>
  );
};
