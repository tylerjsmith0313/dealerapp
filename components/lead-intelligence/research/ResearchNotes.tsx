import React from 'react';

interface ResearchNotesProps {
  isEditing: boolean;
  value: string;
  onChange: (val: string) => void;
}

export const ResearchNotes: React.FC<ResearchNotesProps> = ({ isEditing, value, onChange }) => {
  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2 text-emerald-500">
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-4 h-4">
          <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 0 0-3.375-3.375h-1.5A1.125 1.125 0 0 1 13.5 7.125v-1.5a3.375 3.375 0 0 0-3.375-3.375H8.25m2.25 0H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 0 0-9-9Z" />
        </svg>
        <h3 className="text-[11px] font-black uppercase tracking-widest">Notes</h3>
      </div>

      <div className="bg-slate-50/50 border border-slate-100 rounded-[32px] p-6 focus-within:bg-white focus-within:border-indigo-100 transition-all duration-300">
        {isEditing ? (
          <textarea 
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder="Input research notes or behavioral observations..."
            className="w-full h-32 bg-transparent text-[11px] font-bold text-slate-600 placeholder-slate-300 focus:outline-none resize-none custom-scrollbar"
          />
        ) : (
          <p className="text-[11px] font-bold text-slate-600 leading-relaxed min-h-[32px]">
            {value || 'No notes set for this node.'}
          </p>
        )}
      </div>
    </div>
  );
};