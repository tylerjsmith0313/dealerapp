import React from 'react';
import { InitializeDealButton } from './InitializeDealButton';

interface OpportunitiesStatsProps {
  onInitialize: () => void;
}

export const OpportunitiesStats: React.FC<OpportunitiesStatsProps> = ({ onInitialize }) => {
  return (
    <div className="bg-white border border-slate-100 rounded-3xl p-4 flex flex-col sm:flex-row items-center gap-6 shadow-sm mb-10">
      <div className="flex-1 flex justify-around w-full sm:w-auto divide-x divide-slate-100">
        <div className="flex flex-col items-center px-8">
          <span className="text-[8px] font-black text-slate-300 uppercase tracking-[0.2em] mb-1">Total Tracks</span>
          <span className="text-lg font-black text-slate-800 tracking-tight">0</span>
        </div>
        <div className="flex flex-col items-center px-8">
          <span className="text-[8px] font-black text-slate-300 uppercase tracking-[0.2em] mb-1">Pipeline Value</span>
          <span className="text-lg font-black text-indigo-600 tracking-tight">$0</span>
        </div>
      </div>
      
      <InitializeDealButton onClick={onInitialize} />
    </div>
  );
};