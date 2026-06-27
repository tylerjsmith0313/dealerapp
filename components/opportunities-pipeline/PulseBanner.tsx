
import React from 'react';

export const PulseBanner: React.FC = () => {
  return (
    <div className="relative overflow-hidden bg-indigo-700 rounded-3xl p-6 mb-8 text-white">
      <div className="absolute right-[-20px] top-[-20px] opacity-10">
        <svg width="200" height="200" viewBox="0 0 200 200" fill="none">
          <circle cx="100" cy="100" r="40" stroke="white" strokeWidth="2" />
          <circle cx="100" cy="100" r="60" stroke="white" strokeWidth="2" />
          <circle cx="100" cy="100" r="80" stroke="white" strokeWidth="2" />
        </svg>
      </div>
      
      <div className="flex items-center gap-4 relative z-10">
        <div className="w-10 h-10 bg-white/10 rounded-xl flex items-center justify-center backdrop-blur-md">
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5 text-indigo-100">
            <path strokeLinecap="round" strokeLinejoin="round" d="M9.813 15.904 9 18.75l-.813-2.846a4.5 4.5 0 0 0-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 0 0 3.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 0 0 3.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 0 0-3.09 3.09ZM18.259 8.715 18 9.75l-.259-1.035a3.375 3.375 0 0 0-2.455-2.456L14.25 6l1.036-.259a3.375 3.375 0 0 0 2.455-2.456L18 2.25l.259 1.035a3.375 3.375 0 0 0 2.456 2.456L21.75 6l-1.035.259a3.375 3.375 0 0 0-2.456 2.456ZM16.894 20.567 16.5 21.75l-.394-1.183a2.25 2.25 0 0 0-1.423-1.423L13.5 18.75l1.183-.394a2.25 2.25 0 0 0 1.423-1.423l.394-1.183.394 1.183a2.25 2.25 0 0 0 1.423 1.423l1.183.394-1.183.394a2.25 2.25 0 0 0-1.423 1.423Z" />
          </svg>
        </div>
        <div>
          <h3 className="text-xs font-black tracking-widest uppercase">AI Pipeline Pulse</h3>
          <p className="text-[10px] text-indigo-100 opacity-80 font-bold uppercase tracking-wider mt-0.5">
            Analyzing conversion telemetry... Current velocity suggests 14% uplift potential.
          </p>
        </div>
      </div>
    </div>
  );
};
