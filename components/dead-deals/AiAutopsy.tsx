
import React from 'react';

export const AiAutopsy: React.FC = () => {
  return (
    <div className="bg-slate-50/50 border border-slate-100 rounded-[32px] p-8 mb-8 flex items-start gap-6 group hover:bg-white hover:border-slate-200 transition-all duration-300">
      <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center text-indigo-500 shadow-sm border border-slate-100 group-hover:scale-110 transition-transform">
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-6 h-6">
          <path strokeLinecap="round" strokeLinejoin="round" d="M9.813 15.904 9 18.75l-.813-2.846a4.5 4.5 0 0 0-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 0 0 3.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 0 0 3.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 0 0-3.09 3.09ZM18.259 8.715 18 9.75l-.259-1.035a3.375 3.375 0 0 0-2.455-2.456L14.25 6l1.036-.259a3.375 3.375 0 0 0 2.455-2.456L18 2.25l.259 1.035a3.375 3.375 0 0 0 2.456 2.456L21.75 6l-1.035.259a3.375 3.375 0 0 0-2.456 2.456ZM16.894 20.567 16.5 21.75l-.394-1.183a2.25 2.25 0 0 0-1.423-1.423L13.5 18.75l1.183-.394a2.25 2.25 0 0 0 1.423-1.423l.394-1.183.394 1.183a2.25 2.25 0 0 0 1.423 1.423l1.183.394-1.183.394a2.25 2.25 0 0 0-1.423 1.423Z" />
        </svg>
      </div>
      
      <div className="flex-1">
        <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em] mb-3">Thorne AI Autopsy</h4>
        <p className="text-sm font-bold text-slate-600 italic leading-relaxed">
          "Losses in the year window were primarily due to timeline misalignment. Thorne recommends moving these to a 'Recapture' sequence in 6 months for a high-touch check-in."
        </p>
      </div>
    </div>
  );
};
