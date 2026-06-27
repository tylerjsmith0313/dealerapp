import React from 'react';
import { useApp } from '../../App';

interface AiCommandSectionProps {
  onOpen: (query?: string) => void;
}

export const AiCommandSection: React.FC<AiCommandSectionProps> = ({ onOpen }) => {
  const { tenantId } = useApp();

  return (
    <div 
      className="group bg-white rounded-[28px] p-5 shadow-[0_8px_32px_rgba(0,0,0,0.04)] relative overflow-hidden transition-all duration-300 hover:shadow-[0_12px_48px_rgba(0,0,0,0.08)] border border-slate-100"
    >
      <div className="flex flex-col md:flex-row justify-between items-center gap-5 relative z-10">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 bg-gradient-to-br from-blue-600 to-indigo-600 rounded-2xl flex items-center justify-center text-white shadow-lg transition-transform group-hover:scale-105">
            <svg fill="none" className="w-6 h-6" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9.813 15.904 9 18.75l-.813-2.846a4.5 4.5 0 0 0-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 0 0 3.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 0 0 3.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 0 0-3.09 3.09ZM18.259 8.715 18 9.75l-.259-1.035a3.375 3.375 0 0 0-2.455-2.456L14.25 6l1.036-.259a3.375 3.375 0 0 0 2.455-2.456L18 2.25l.259 1.035a3.375 3.375 0 0 0 2.456 2.456L21.75 6l-1.035.259a3.375 3.375 0 0 0-2.456 2.456ZM16.894 20.567 16.5 21.75l-.394-1.183a2.25 2.25 0 0 0-1.423-1.423L13.5 18.75l1.183-.394a2.25 2.25 0 0 0 1.423-1.423l.394-1.183.394 1.183a2.25 2.25 0 0 0 1.423 1.423l1.183.394-1.183.394a2.25 2.25 0 0 0-1.423 1.423Z" />
            </svg>
          </div>
          <div>
            <div className="flex items-center gap-2 mb-0.5">
              <span className="w-1 h-1 bg-blue-500 rounded-full animate-pulse"></span>
              <h2 className="text-[9px] font-bold text-black uppercase tracking-widest">Conversation Engine v2.0</h2>
            </div>
            <h3 className="text-lg font-bold text-black leading-none">Initialize Command</h3>
          </div>
        </div>

        <div className="w-full md:w-auto flex-1 max-w-[200px]">
          <button 
            onClick={() => onOpen()}
            className="w-full bg-black text-white py-4 px-6 text-[10px] font-black uppercase tracking-[0.2em] rounded-2xl hover:bg-zinc-800 transition-all active:scale-[0.98] shadow-2xl shadow-black/20 flex items-center justify-center gap-3 group/btn"
          >
            <span>Open Assistant</span>
            <svg 
              xmlns="http://www.w3.org/2000/svg" 
              fill="none" 
              viewBox="0 0 24 24" 
              strokeWidth={3} 
              stroke="currentColor" 
              className="w-3.5 h-3.5 transition-transform group-hover/btn:translate-x-1"
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5 21 12m0 0-7.5 7.5M21 12H3" />
            </svg>
          </button>
        </div>
      </div>
      
      {/* Background decoration */}
      <div className="absolute right-0 top-0 bottom-0 w-48 bg-gradient-to-l from-blue-500/5 to-transparent pointer-events-none"></div>
    </div>
  );
};
