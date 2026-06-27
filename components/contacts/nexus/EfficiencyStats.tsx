import React from 'react';

interface EfficiencyStatsProps {
  budget: number;
}

export const EfficiencyStats: React.FC<EfficiencyStatsProps> = ({ budget }) => {
  return (
    <div className="flex items-center gap-4 bg-white p-3 px-6 rounded-3xl border border-slate-100 shadow-sm">
      <div className="flex flex-col pr-6 border-r border-slate-50">
        <span className="text-[8px] font-normal text-slate-300 mb-1">Efficiency Sync</span>
        <div className="flex gap-1">
          {[1, 2, 3, 4, 5].map(i => (
             <div key={i} className={`h-1.5 w-6 rounded-full ${i < 4 ? 'bg-indigo-600 shadow-[0_0_8px_rgba(79,70,229,0.3)]' : 'bg-slate-100'}`}></div>
          ))}
        </div>
      </div>
      <div className="flex flex-col">
        <span className="text-[8px] font-normal text-slate-300 mb-0.5">Authorized Budget</span>
        <span className="text-xl font-normal text-indigo-600 tracking-tighter leading-none">${budget}</span>
      </div>
    </div>
  );
};