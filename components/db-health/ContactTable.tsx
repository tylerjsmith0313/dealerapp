
import React from 'react';

interface ContactTableProps {
  contacts: any[];
  selectedIds: string[];
  onSelect: (id: string, selected: boolean) => void;
  onRowClick: (contact: any) => void;
}

export const ContactTable: React.FC<ContactTableProps> = ({ contacts, selectedIds, onSelect, onRowClick }) => {
  return (
    <div className="bg-white rounded-[32px] border border-slate-100 overflow-hidden shadow-sm animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-50/50 border-b border-slate-100">
              <th className="px-6 py-4 w-12">
                <div className="w-4 h-4 rounded border-2 border-slate-200"></div>
              </th>
              <th className="px-6 py-4 text-[9px] font-black text-slate-400 uppercase tracking-[0.2em]">Identity Node</th>
              <th className="px-6 py-4 text-[9px] font-black text-slate-400 uppercase tracking-[0.2em]">Organization</th>
              <th className="px-6 py-4 text-[9px] font-black text-slate-400 uppercase tracking-[0.2em]">Uplink (Email)</th>
              <th className="px-6 py-4 text-[9px] font-black text-slate-400 uppercase tracking-[0.2em]">Sync Date</th>
              <th className="px-6 py-4 text-[9px] font-black text-slate-400 uppercase tracking-[0.2em]">Integrity</th>
              <th className="px-6 py-4 text-[9px] font-black text-slate-400 uppercase tracking-[0.2em] text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50">
            {contacts.map((c) => {
              const isSelected = selectedIds.includes(c.id);
              const initials = `${c.first_name?.[0] || ''}${c.last_name?.[0] || ''}`.toUpperCase();
              
              return (
                <tr 
                  key={c.id} 
                  className={`group hover:bg-slate-50/80 transition-all cursor-pointer ${isSelected ? 'bg-indigo-50/30' : ''}`}
                  onClick={() => onRowClick(c)}
                >
                  <td className="px-6 py-4" onClick={(e) => { e.stopPropagation(); onSelect(c.id, !isSelected); }}>
                    <button className={`w-5 h-5 rounded-lg border-2 transition-all flex items-center justify-center ${isSelected ? 'bg-indigo-600 border-indigo-600 shadow-sm shadow-indigo-100' : 'border-slate-200 bg-white group-hover:border-slate-300'}`}>
                      {isSelected && (
                        <svg className="w-3.5 h-3.5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={4}>
                          <path d="M5 13l4 4L19 7" />
                        </svg>
                      )}
                    </button>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className={`w-8 h-8 rounded-xl flex items-center justify-center text-[10px] font-black transition-colors ${isSelected ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-400 group-hover:bg-indigo-100 group-hover:text-indigo-600'}`}>
                        {initials}
                      </div>
                      <div>
                        <p className="text-[11px] font-black text-slate-900 tracking-tight leading-none mb-0.5">{c.first_name} {c.last_name}</p>
                        <p className="text-[8px] font-bold text-slate-400 tracking-widest">{c.job_title || 'Unbound Node'}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className="text-[10px] font-bold text-slate-600 tracking-tight truncate max-w-[140px] block">{c.company || 'Private Entity'}</span>
                  </td>
                  <td className="px-6 py-4">
                    <span className="text-[10px] font-mono text-slate-400 lowercase">{c.email || 'offline@link.ai'}</span>
                  </td>
                  <td className="px-6 py-4">
                    <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">
                      {c.created_at ? new Date(c.created_at).toLocaleDateString() : 'New'}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="flex-1 min-w-[60px] h-1.5 bg-slate-100 rounded-full overflow-hidden">
                        <div 
                          className="h-full bg-indigo-500 rounded-full transition-all duration-700" 
                          style={{ width: `${c.node_integrity || 0}%` }}
                        ></div>
                      </div>
                      <span className="text-[9px] font-black text-indigo-600">{c.node_integrity || 0}%</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="inline-flex items-center justify-center p-2 rounded-lg text-slate-300 group-hover:text-indigo-500 transition-colors bg-white border border-transparent group-hover:border-slate-100">
                      <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={3} stroke="currentColor" className="w-3.5 h-3.5"><path strokeLinecap="round" strokeLinejoin="round" d="m8.25 4.5 7.5 7.5-7.5 7.5" /></svg>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      {contacts.length === 0 && (
        <div className="py-20 text-center bg-white">
           <p className="text-[10px] font-black text-slate-300 uppercase tracking-[0.4em]">Node Cluster Empty</p>
        </div>
      )}
    </div>
  );
};
