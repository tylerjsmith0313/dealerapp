import React from 'react';

interface ExecutiveSummarySectionProps {
  data: any;
  onChange: (f: string, v: string) => void;
}

export const ExecutiveSummarySection: React.FC<ExecutiveSummarySectionProps> = ({ data, onChange }) => {
  return (
    <div className="bg-emerald-50/30 p-8 rounded-[40px] border border-emerald-100/50 h-full space-y-6">
      <div className="flex items-center gap-3 mb-2">
        <div className="text-indigo-500">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2.5}>
             <path strokeLinecap="round" strokeLinejoin="round" d="M12 6.042A8.967 8.967 0 006 3.75c-1.052 0-2.062.18-3 .512v14.25A8.987 8.987 0 016 18c2.305 0 4.408.867 6 2.292m0-14.25a8.966 8.966 0 016-2.292c1.052 0 2.062.18 3 .512v14.25A8.987 8.987 0 0018 18a8.967 8.967 0 00-6 2.292m0-14.25v14.25" />
          </svg>
        </div>
        <h3 className="text-[10px] font-normal text-black">Contact Summary</h3>
      </div>

      <div className="bg-white rounded-[32px] p-6 shadow-sm border border-emerald-100/30">
        <div className="flex items-center gap-4 mb-6">
          <div className="w-10 h-10 bg-emerald-500 rounded-xl flex items-center justify-center text-white shadow-lg shadow-emerald-100">
             <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-5 h-5">
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 18v3m0 0l-3-3m3 3l3-3M6.75 12a5.25 5.25 0 0110.5 0v.75a8.25 8.25 0 01-16.5 0V12zm0 0h10.5M12 7.5a2.25 2.25 0 100-4.5 2.25 2.25 0 000 4.5z" />
            </svg>
          </div>
          <h4 className="text-[10px] font-normal text-black">Thorne Executive Summary</h4>
        </div>

        <p className="text-[10px] font-normal text-black mb-8 leading-relaxed">
          Provide a high-level summary of this contact. This will be the first thing you see when opening their profile.
        </p>

        <textarea 
          value={data.executiveSummary}
          onChange={(e) => onChange('executiveSummary', e.target.value)}
          placeholder="e.g. High-value strategic partner with focus on neural infrastructure..."
          className="w-full h-80 px-6 py-6 bg-slate-50/50 border border-slate-100 rounded-3xl text-[11px] font-normal text-black placeholder:text-emerald-200 focus:outline-none focus:ring-4 focus:ring-emerald-500/5 transition-all resize-none custom-scrollbar"
        />
      </div>
    </div>
  );
};
