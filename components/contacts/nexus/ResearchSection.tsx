import React from 'react';

interface ResearchSectionProps {
  data: any;
  onChange: (f: string, v: string) => void;
}

export const ResearchSection: React.FC<ResearchSectionProps> = ({ data, onChange }) => {
  return (
    <div className="bg-white border border-slate-100 rounded-[32px] p-8 shadow-sm">
      <div className="flex items-center gap-2 mb-8">
        <svg className="w-4 h-4 text-indigo-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 18v3m0 0l-3-3m3 3l3-3M6.75 12a5.25 5.25 0 0110.5 0v.75a8.25 8.25 0 01-16.5 0V12zm0 0h10.5M12 7.5a2.25 2.25 0 100-4.5 2.25 2.25 0 000 4.5z" />
        </svg>
        <h3 className="text-[10px] font-normal text-indigo-600">Contact Research</h3>
      </div>

      <div className="space-y-4">
        <label className="block text-[9px] font-normal text-black ml-1">Initial Findings / Intel</label>
        <div className="bg-slate-50/50 border border-slate-100 rounded-[24px] p-1 focus-within:bg-white focus-within:border-indigo-100 focus-within:ring-4 focus-within:ring-indigo-500/5 transition-all">
          <textarea 
            value={data.researchNotes}
            onChange={(e) => onChange('researchNotes', e.target.value)}
            placeholder="Enter raw research data, interview notes, or gathered intel..."
            className="w-full h-32 px-6 py-5 bg-transparent text-[11px] font-normal text-black placeholder:text-slate-300 focus:outline-none resize-none custom-scrollbar"
          />
        </div>
      </div>
    </div>
  );
};