import React from 'react';

interface CognitiveHeaderProps {
  onClose: () => void;
}

export const CognitiveHeader: React.FC<CognitiveHeaderProps> = ({ onClose }) => {
  return (
    <div className="px-10 pt-10 pb-6 flex items-start justify-between relative">
      <div className="flex items-center gap-5">
        <div className="w-14 h-14 bg-emerald-500 rounded-[22px] flex items-center justify-center text-white shadow-xl shadow-emerald-100 ring-4 ring-emerald-50">
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-7 h-7">
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 18v3m0 0l-3-3m3 3l3-3M6.75 12a5.25 5.25 0 0110.5 0v.75a8.25 8.25 0 01-16.5 0V12zm0 0h10.5M12 7.5a2.25 2.25 0 100-4.5 2.25 2.25 0 000 4.5z" />
          </svg>
        </div>
        <div>
          <h2 className="text-xl font-normal text-black leading-none mb-1">Step 2: Cognitive Profile</h2>
          <p className="text-[10px] font-normal text-black">Configuring deep neural links and summary</p>
        </div>
      </div>

      <div className="absolute left-1/2 -translate-x-1/2 top-12 flex items-center gap-1.5">
        <div className="w-1.5 h-1.5 bg-slate-100 rounded-full"></div>
        <div className="w-8 h-1.5 bg-emerald-500 rounded-full shadow-[0_0_8px_rgba(16,185,129,0.4)]"></div>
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
