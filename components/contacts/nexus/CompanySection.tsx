import React from 'react';
import { NexusInput } from './NexusInput';

interface CompanySectionProps {
  data: any;
  onChange: (f: string, v: string) => void;
}

export const CompanySection: React.FC<CompanySectionProps> = ({ data, onChange }) => {
  return (
    <div className="bg-white border border-slate-100 rounded-[32px] p-8 shadow-sm">
      <div className="flex items-center gap-2 mb-8">
        <svg className="w-4 h-4 text-indigo-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 21h19.5m-18-18v18m10.5-18v18m6-13.5V21M6.75 6.75h.75m-.75 3h.75m-.75 3h.75m3-6h.75m-.75 3h.75m-.75 3h.75M6.75 21v-3.375c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125V21M3 3h12m-.75 4.5H21m-3.75 3.75h.008v.008h-.008v-.008Zm0 3h.008v.008h-.008v-.008Zm3-3h.008v.008h-.008v-.008Zm0 3h.008v.008h-.008v-.008Z" />
        </svg>
        <h3 className="text-[10px] font-normal text-indigo-600">Company Details</h3>
      </div>

      <div className="space-y-6">
        <NexusInput 
          label="Company Name" 
          placeholder="Acme Corp" 
          value={data.company} 
          onChange={(v) => onChange('company', v)} 
        />
        <NexusInput 
          label="Job Title" 
          placeholder="VP of Sales" 
          value={data.jobTitle} 
          onChange={(v) => onChange('jobTitle', v)}
          icon={<BriefcaseIcon />}
        />
      </div>
    </div>
  );
};

const BriefcaseIcon = () => <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M20.25 14.15v4.25c0 .621-.504 1.125-1.125 1.125H4.875c-.621 0-1.125-.504-1.125-1.125v-4.25m16.5 0a2.25 2.25 0 0 0-2.25-2.25H18.75V8.25A2.25 2.25 0 0 0 16.5 6H7.5A2.25 2.25 0 0 0 5.25 8.25V11.9H4.125a2.25 2.25 0 0 0-2.25 2.25m16.5 0V8.25m-9 4.5V11.9m-9 2.25a2.25 2.25 0 0 0 2.25 2.25h13.5a2.25 2.25 0 0 0 2.25-2.25" /></svg>;