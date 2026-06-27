import React from 'react';
import { TelemetryInput } from './TelemetryInput';

interface CompanySectionProps {
  data: any;
  onChange: (f: string, v: string) => void;
}

export const CompanySection: React.FC<CompanySectionProps> = ({ data, onChange }) => {
  return (
    <div className="space-y-6 pt-4 border-t border-slate-50">
      <div className="flex items-center gap-3 mb-2 px-1">
        <div className="text-indigo-500">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 21h19.5m-18-18v18m10.5-18v18m6-13.5V21M6.75 6.75h.75m-.75 3h.75m-.75 3h.75m3-6h.75m-.75 3h.75m-.75 3h.75M6.75 21v-3.375c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125V21M3 3h12m-.75 4.5H21m-3.75 3.75h.008v.008h-.008v-.008Zm0 3h.008v.008h-.008v-.008Zm3-3h.008v.008h-.008v-.008Zm0 3h.008v.008h-.008v-.008Z" />
          </svg>
        </div>
        <h3 className="text-[10px] font-normal text-black">Company Details</h3>
      </div>

      <TelemetryInput 
        label="Company Name" 
        placeholder="Acme Corp" 
        value={data.company} 
        onChange={(v) => onChange('company', v)} 
      />

      <TelemetryInput 
        label="Job Title" 
        placeholder="VP of Sales" 
        value={data.jobTitle} 
        onChange={(v) => onChange('jobTitle', v)}
        icon={<svg fill="none" viewBox="0 0 24 24" stroke="currentColor" className="w-4 h-4"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" /></svg>}
      />
    </div>
  );
};
