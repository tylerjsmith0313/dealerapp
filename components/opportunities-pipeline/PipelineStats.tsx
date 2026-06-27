
import React from 'react';
import { PipelineStatus } from './FilterTabs';

interface PipelineStatsProps {
  count: number;
  totalValue: number;
  activeStatus: PipelineStatus;
}

export const PipelineStats: React.FC<PipelineStatsProps> = ({ count, totalValue, activeStatus }) => {
  const getStatusLabel = () => {
    switch(activeStatus) {
      case 'OPEN': return 'Open Pipeline';
      case 'CLOSED-WON': return 'Closed Won';
      case 'CLOSED-LOST': return 'Closed Lost';
      case 'ALL': return 'Total Funnel';
      default: return 'Closed';
    }
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-8">
      <div className="bg-white border border-slate-100 rounded-[32px] p-8 shadow-sm group hover:border-indigo-100 transition-all">
        <h4 className="text-[10px] font-black tracking-[0.2em] text-slate-300 uppercase mb-3">Nodes Identified</h4>
        <div className="text-4xl font-black text-slate-900 tracking-tight group-hover:text-indigo-600 transition-colors">
          {count}
        </div>
      </div>

      <div className="bg-white border border-slate-100 rounded-[32px] p-8 shadow-sm group hover:border-indigo-100 transition-all">
        <h4 className="text-[10px] font-black tracking-[0.2em] text-slate-300 uppercase mb-3">Aggregated Yield</h4>
        <div className="text-4xl font-black text-slate-900 tracking-tight group-hover:text-indigo-600 transition-colors">
          ${totalValue.toLocaleString()}
        </div>
      </div>

      <div className="bg-emerald-50/20 border border-emerald-100/50 rounded-[32px] p-8 shadow-sm">
        <h4 className="text-[10px] font-black tracking-[0.2em] text-emerald-600/40 uppercase mb-3">Telemetry Focus</h4>
        <div className="text-2xl font-black text-emerald-600 uppercase tracking-tighter">
          {getStatusLabel()}
        </div>
      </div>
    </div>
  );
};
