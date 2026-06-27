
import React from 'react';

interface ContactsSummaryProps {
  count: number;
}

export const ContactsSummary: React.FC<ContactsSummaryProps> = ({ count }) => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-12 gap-5 mb-10">
      {/* Result Count Card */}
      <div className="md:col-span-4 bg-white border border-slate-200 rounded-[32px] p-8 shadow-sm flex flex-col justify-center relative overflow-hidden group min-h-[140px]">
        <div className="absolute -right-6 -bottom-8 opacity-[0.05] text-[140px] font-normal group-hover:scale-110 transition-transform duration-700 select-none pointer-events-none text-indigo-900 leading-none">
          {count}
        </div>
        <h4 className="text-[11px] font-normal text-indigo-500 mb-3 relative z-10">Results</h4>
        <div className="text-4xl font-normal text-black relative z-10">{count} Contacts</div>
      </div>

      {/* Verified Growth Card */}
      <div className="md:col-span-8 bg-white border border-slate-200 rounded-[32px] p-8 shadow-sm flex flex-col justify-center min-h-[140px]">
        <div className="flex justify-between items-center mb-6">
          <h4 className="text-[11px] font-normal text-slate-300">Human Verified Growth</h4>
          <span className="text-[11px] font-normal text-black bg-slate-100 px-3 py-1 rounded-full">65% Quality Score</span>
        </div>
        <div className="w-full bg-slate-100 h-4 rounded-full overflow-hidden relative border border-slate-200/50 p-0.5">
          <div 
            className="bg-indigo-600 h-full rounded-full shadow-[0_0_15px_rgba(79,70,229,0.3)] transition-all duration-[1500ms] ease-out relative overflow-hidden" 
            style={{ width: '65%' }}
          >
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent animate-[shimmer_2s_infinite]"></div>
          </div>
        </div>
      </div>
    </div>
  );
};
