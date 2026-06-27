import React from 'react';

interface ContactResearchSectionProps {
  data: any;
  onChange: (f: string, v: string) => void;
}

export const ContactResearchSection: React.FC<ContactResearchSectionProps> = ({ data, onChange }) => {
  return (
    <div className="space-y-6 pt-4">
      <div className="flex items-center gap-3 mb-2 px-1">
        <div className="text-indigo-500">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2.5}>
             <path strokeLinecap="round" strokeLinejoin="round" d="M9.813 15.904 9 18.75l-.813-2.846a4.5 4.5 0 0 0-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 0 0 3.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 0 0 3.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 0 0-3.09 3.09ZM18.259 8.715 18 9.75l-.259-1.035a3.375 3.375 0 0 0-2.455-2.456L14.25 6l1.036-.259a3.375 3.375 0 0 0 2.455-2.456L18 2.25l.259 1.035a3.375 3.375 0 0 0 2.456 2.456L21.75 6l-1.035.259a3.375 3.375 0 0 0-2.456 2.456ZM16.894 20.567 16.5 21.75l-.394-1.183a2.25 2.25 0 0 0-1.423-1.423L13.5 18.75l1.183-.394a2.25 2.25 0 0 0 1.423-1.423l.394-1.183.394 1.183a2.25 2.25 0 0 0 1.423 1.423l1.183.394-1.183.394a2.25 2.25 0 0 0-1.423 1.423Z" />
          </svg>
        </div>
        <h3 className="text-[10px] font-normal text-black">Contact Research</h3>
      </div>

      <div className="space-y-2 group">
        <label className="block text-[9px] font-normal text-black ml-1">
          Initial Findings / Intel
        </label>
        <div className="bg-white border border-slate-100 rounded-[32px] p-1 focus-within:ring-4 focus-within:ring-indigo-500/5 focus-within:border-indigo-100 transition-all shadow-sm">
          <textarea 
            value={data.researchNotes}
            onChange={(e) => onChange('researchNotes', e.target.value)}
            placeholder="Enter raw research data, interview notes, or gathered intel..."
            className="w-full h-40 px-6 py-5 bg-transparent text-[11px] font-normal text-black placeholder:text-slate-200 focus:outline-none resize-none custom-scrollbar"
          />
        </div>
      </div>
    </div>
  );
};
