import React from 'react';

interface FindLeadsButtonProps {
  onClick?: () => void;
}

export const FindLeadsButton: React.FC<FindLeadsButtonProps> = ({ onClick }) => {
  return (
    <button 
      onClick={onClick}
      className="flex items-center gap-2.5 px-6 py-2.5 bg-slate-900 text-white rounded-2xl text-[9px] font-normal hover:bg-indigo-600 transition-all active:scale-95 shadow-lg shadow-slate-200 group relative overflow-hidden"
    >
      <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent -translate-x-full group-hover:animate-[shimmer_2s_infinite]"></div>
      
      <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={3} stroke="currentColor" className="w-3.5 h-3.5 text-indigo-400 group-hover:text-white transition-colors">
        <path strokeLinecap="round" strokeLinejoin="round" d="m21 21-5.197-5.197m0 0A7.5 7.5 0 1 0 5.196 5.196a7.5 7.5 0 0 0 10.607 10.607ZM10.5 7.5v6m3-3h-6" />
      </svg>
      
      <span className="relative z-10">Find Leads & Contacts</span>
    </button>
  );
};