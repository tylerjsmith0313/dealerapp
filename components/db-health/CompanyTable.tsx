
import React from 'react';

interface CompanyTableProps {
  companies: any[];
  onRowClick: (name: string) => void;
  selectedNames?: string[];
  onSelect?: (name: string) => void;
}

export const CompanyTable: React.FC<CompanyTableProps> = ({ companies, onRowClick, selectedNames = [], onSelect }) => {
  return (
    <div className="bg-white rounded-[32px] border border-slate-100 overflow-hidden shadow-sm animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-50/50 border-b border-slate-100">
              <th className="px-8 py-5 w-10">
                {/* Header checkbox could go here for select all */}
              </th>
              <th className="px-8 py-5 text-[9px] font-black text-slate-400 uppercase tracking-[0.2em]">Verified Organization</th>
              <th className="px-8 py-5 text-[9px] font-black text-slate-400 uppercase tracking-[0.2em]">Identity Nodes</th>
              <th className="px-8 py-5 text-[9px] font-black text-slate-400 uppercase tracking-[0.2em]">Digital Sync (URL)</th>
              <th className="px-8 py-5 text-[9px] font-black text-slate-400 uppercase tracking-[0.2em]">Geographic Region</th>
              <th className="px-8 py-5 text-[9px] font-black text-slate-400 uppercase tracking-[0.2em]">Avg Integrity</th>
              <th className="px-8 py-5 text-[9px] font-black text-slate-400 uppercase tracking-[0.2em] text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50">
            {companies.map((comp, idx) => {
              const isSelected = selectedNames.includes(comp.name);
              return (
                <tr 
                  key={`${comp.type || 'COMPANY'}-${comp.name}-${idx}`} 
                  className={`group hover:bg-slate-50/80 transition-all cursor-pointer ${isSelected ? 'bg-indigo-50/30' : ''}`}
                  onClick={() => onRowClick(comp.name)}
                >
                  <td className="px-8 py-5" onClick={(e) => e.stopPropagation()}>
                    {onSelect && (
                      <button 
                        onClick={() => onSelect(comp.name)}
                        className={`w-5 h-5 rounded-lg border-2 transition-all flex items-center justify-center ${isSelected ? 'bg-indigo-600 border-indigo-600 shadow-lg shadow-indigo-100' : 'bg-white border-slate-200 hover:border-indigo-300'}`}
                      >
                        {isSelected && <svg className="w-3 h-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={4}><path d="M4.5 12.75l6 6 9-13.5" /></svg>}
                      </button>
                    )}
                  </td>
                  <td className="px-8 py-5">
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 bg-indigo-50 text-indigo-600 rounded-xl flex items-center justify-center transition-all group-hover:bg-indigo-600 group-hover:text-white group-hover:scale-105 shadow-sm">
                      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                        <path d="M2.25 21h19.5m-18-18v18m10.5-18v18m6-13.5V21M6.75 6.75h.75m-.75 3h.75m-.75 3h.75m3-6h.75m-.75 3h.75m-.75 3h.75M6.75 21v-3.375c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125V21M3 3h12m-.75 4.5H21m-3.75 3.75h.008v.008h-.008v-.008Zm0 3h.008v.008h-.008v-.008Zm3-3h.008v.008h-.008v-.008Zm0 3h.008v.008h-.008v-.008Z" />
                      </svg>
                    </div>
                    <span className="text-xs font-black text-slate-900 tracking-tight">{comp.name}</span>
                  </div>
                </td>
                <td className="px-8 py-5">
                  <div className="flex items-center gap-2">
                    <span className="text-[11px] font-black text-slate-800">{comp.count}</span>
                    <span className="text-[8px] font-black text-slate-300 uppercase tracking-widest">Active Personnel</span>
                  </div>
                </td>
                <td className="px-8 py-5">
                  <span className="text-[9px] font-black text-indigo-500 tracking-widest hover:underline">
                    {comp.url ? comp.url.replace(/^https?:\/\//, '').replace(/\/$/, '') : 'No Uplink'}
                  </span>
                </td>
                <td className="px-8 py-5">
                  <span className="text-[10px] font-bold text-slate-500 tracking-tight">{comp.region || 'Remote'}</span>
                </td>
                <td className="px-8 py-5">
                   <div className="inline-flex items-center gap-2 px-3 py-1 bg-emerald-50 text-emerald-600 rounded-full border border-emerald-100">
                    <div className="w-1 h-1 bg-emerald-500 rounded-full animate-pulse"></div>
                    <span className="text-[9px] font-black">{comp.integrity || 0}% Score</span>
                   </div>
                </td>
                <td className="px-8 py-5 text-right">
                  <div className="inline-flex items-center justify-center p-2 rounded-lg text-slate-300 group-hover:text-indigo-500 transition-colors bg-white border border-transparent group-hover:border-slate-100 shadow-none hover:shadow-sm">
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={3} stroke="currentColor" className="w-3.5 h-3.5"><path strokeLinecap="round" strokeLinejoin="round" d="m8.25 4.5 7.5 7.5-7.5 7.5" /></svg>
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
        </table>
      </div>
    </div>
  );
};
