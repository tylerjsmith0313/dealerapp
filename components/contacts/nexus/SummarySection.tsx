import React from 'react';

interface SummarySectionProps {
  data: any;
  onChange: (f: string, v: string) => void;
}

export const SummarySection: React.FC<SummarySectionProps> = ({ data, onChange }) => {
  return (
    <div className="bg-emerald-50/20 border border-emerald-100/50 rounded-[32px] p-8 shadow-sm h-full flex flex-col">
      <div className="flex items-center gap-2 mb-8">
        <svg className="w-4 h-4 text-indigo-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 6.042A8.967 8.967 0 006 3.75c-1.052 0-2.062.18-3 .512v14.25A8.987 8.987 0 016 18c2.305 0 4.408.867 6 2.292m0-14.25a8.966 8.966 0 016-2.292c1.052 0 2.062.18 3 .512v14.25A8.987 8.987 0 0018 18a8.967 8.967 0 00-6 2.292m0-14.25v14.25" />
        </svg>
        <h3 className="text-[10px] font-normal text-indigo-600">Contact Summary</h3>
      </div>

      <div className="flex-1 bg-white rounded-[32px] p-8 border border-emerald-100/30 shadow-sm flex flex-col">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-8 h-8 bg-emerald-500 rounded-lg flex items-center justify-center text-white shadow-md shadow-emerald-100">
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M11.25 11.25l.041-.02a.75.75 0 011.063.852l-.708 2.836a.75.75 0 001.063.853l.041-.021M21 12a9 9 0 11-18 0 9 9 0 0118 0zm-9-3.75h.008v.008H12V8.25z" />
            </svg>
          </div>
          <h4 className="text-[10px] font-normal text-emerald-900">Contact Executive Summary</h4>
        </div>

        <p className="text-[9px] font-normal text-emerald-600 leading-relaxed mb-8">
          Provide a high-level summary of this contact. This will be the first thing you see when opening their profile.
        </p>

        <textarea 
          value={data.executiveSummary}
          onChange={(e) => onChange('executiveSummary', e.target.value)}
          placeholder="e.g. High-value strategic partner with focus on neural infrastructure..."
          className="flex-1 w-full px-6 py-6 bg-slate-50/50 border border-slate-100 rounded-[24px] text-[11px] font-normal text-black placeholder:text-emerald-200 focus:outline-none focus:ring-4 focus:ring-emerald-500/5 transition-all resize-none custom-scrollbar"
        />
      </div>
    </div>
  );
};