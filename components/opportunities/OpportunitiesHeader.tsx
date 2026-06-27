import React from 'react';

interface OpportunitiesHeaderProps {
  contactName: string;
}

export const OpportunitiesHeader: React.FC<OpportunitiesHeaderProps> = ({ contactName }) => {
  return (
    <div className="flex items-center gap-4 mb-8">
      <div className="w-12 h-12 bg-white border border-slate-100 rounded-2xl flex items-center justify-center text-slate-800 shadow-sm shadow-slate-100">
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-6 h-6">
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 21a9.004 9.004 0 0 0 8.716-6.747M12 21a9.004 9.004 0 0 1-8.716-6.747M12 21c2.485 0 4.5-4.03 4.5-9S14.485 3 12 3m0 18c-2.485 0-4.5-4.03-4.5-9s2.015-9 4.5-9m0 18c-5.035 0-9-4.03-9-9s3.965-9 9-9 9 4.03 9 9-3.965 9-9 9Z" />
        </svg>
      </div>
      <div>
        <h2 className="text-sm font-black text-slate-900 tracking-[0.2em] uppercase leading-none mb-1">Commercial Pipeline</h2>
        <p className="text-[9px] font-bold text-emerald-500 uppercase tracking-widest flex items-center gap-1.5">
          <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse"></span>
          Managing Commercial Channels for {contactName}
        </p>
      </div>
    </div>
  );
};