import React from 'react';

export interface ResearchEntry {
  id: string;
  name: string;
  type: string;
  status: 'Verified' | 'Unverified';
  url: string;
  date: string;
  details: string;
}

interface ResearchLogItemProps {
  entry: ResearchEntry;
  onEdit: (entry: ResearchEntry) => void;
  onDelete: (id: string) => void;
}

export const ResearchLogItem: React.FC<ResearchLogItemProps> = ({ entry, onEdit, onDelete }) => {
  const handleOpenLink = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (entry.url) {
      window.open(entry.url.startsWith('http') ? entry.url : `https://${entry.url}`, '_blank');
    }
  };

  return (
    <div className="bg-emerald-50/40 border border-emerald-100/50 rounded-[28px] p-5 flex items-center justify-between group hover:bg-emerald-50 hover:border-emerald-200 transition-all duration-300">
      <div className="flex items-center gap-4 cursor-pointer" onClick={handleOpenLink}>
        <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center text-slate-400 border border-emerald-100 shadow-sm">
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-4 h-4">
            <path strokeLinecap="round" strokeLinejoin="round" d="m16.862 4.487 1.687-1.688a1.875 1.875 0 1 1 2.652 2.652L6.832 19.82a4.5 4.5 0 0 1-1.897 1.13l-2.685.8.8-2.685a4.5 4.5 0 0 1 1.13-1.897L16.863 4.487Zm0 0L19.5 7.125" />
          </svg>
        </div>
        <div>
          <h4 className="text-[11px] font-black text-slate-800 uppercase tracking-tight flex items-center gap-2">
            {entry.name}
          </h4>
          <p className="text-[9px] font-bold text-slate-300 uppercase tracking-widest mt-1 italic">
            {entry.date}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-5">
        <div className="flex flex-col items-end gap-1">
          <span className={`text-[8px] font-black uppercase tracking-widest ${entry.status === 'Verified' ? 'text-emerald-500' : 'text-slate-400'}`}>
            {entry.status.toUpperCase()}
          </span>
          <div className="flex items-center gap-3">
            <button 
              onClick={handleOpenLink}
              className="p-1 text-slate-300 hover:text-indigo-500 transition-colors"
              title="Open Source"
            >
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-3.5 h-3.5">
                <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 6H5.25A2.25 2.25 0 0 0 3 8.25v10.5A2.25 2.25 0 0 0 5.25 21h10.5A2.25 2.25 0 0 0 18 18.75V10.5m-10.5 6L21 3m0 0h-5.25M21 3v5.25" />
              </svg>
            </button>
            <button 
              onClick={(e) => { e.stopPropagation(); onEdit(entry); }}
              className="p-1 text-slate-300 hover:text-indigo-500 transition-colors"
              title="Edit Entry"
            >
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-3.5 h-3.5">
                <path strokeLinecap="round" strokeLinejoin="round" d="m16.862 4.487 1.687-1.688a1.875 1.875 0 1 1 2.652 2.652L6.832 19.82a4.5 4.5 0 0 1-1.897 1.13l-2.685.8.8-2.685a4.5 4.5 0 0 1 1.13-1.897L16.863 4.487Zm0 0L19.5 7.125" />
              </svg>
            </button>
            <button 
              onClick={(e) => { e.stopPropagation(); onDelete(entry.id); }}
              className="p-1 text-slate-300 hover:text-rose-500 transition-colors"
              title="Delete Entry"
            >
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-3.5 h-3.5">
                <path strokeLinecap="round" strokeLinejoin="round" d="m14.74 9-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 0 1-2.244 2.077H8.084a2.25 2.25 0 0 1-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 0 0-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 0 1 3.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 0 0-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 0 0-7.5 0" />
              </svg>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};