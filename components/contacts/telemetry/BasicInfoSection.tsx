import React from 'react';
import { TelemetryInput } from './TelemetryInput';

interface BasicInfoSectionProps {
  data: any;
  onChange: (f: string, v: string) => void;
}

export const BasicInfoSection: React.FC<BasicInfoSectionProps> = ({ data, onChange }) => {
  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3 mb-2 px-1">
        <div className="text-indigo-500">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M21.75 6.75v10.5a2.25 2.25 0 0 1-2.25 2.25h-15a2.25 2.25 0 0 1-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0 0 19.5 4.5h-15a2.25 2.25 0 0 0-2.25 2.25m19.5 0v.243a2.25 2.25 0 0 1-1.07 1.916l-7.5 4.615a2.25 2.25 0 0 1-2.36 0L3.32 8.91a2.25 2.25 0 0 1-1.07-1.916V6.75" />
          </svg>
        </div>
        <h3 className="text-[10px] font-normal text-black">Basic Information</h3>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <TelemetryInput 
          label="First Name" 
          required 
          placeholder="John" 
          value={data.firstName} 
          onChange={(v) => onChange('firstName', v)} 
        />
        <TelemetryInput 
          label="Last Name" 
          required 
          placeholder="Doe" 
          value={data.lastName} 
          onChange={(v) => onChange('lastName', v)} 
        />
      </div>

      <TelemetryInput 
        label="Email Address" 
        required 
        placeholder="john@company.com" 
        type="email" 
        value={data.email} 
        onChange={(v) => onChange('email', v)}
        icon={<svg fill="none" viewBox="0 0 24 24" stroke="currentColor" className="w-4 h-4"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" /></svg>}
      />

      <TelemetryInput 
        label="Phone Number" 
        placeholder="+1 (555) 123-4567" 
        value={data.phone} 
        onChange={(v) => onChange('phone', v)}
        icon={<svg fill="none" viewBox="0 0 24 24" stroke="currentColor" className="w-4 h-4"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" /></svg>}
      />
    </div>
  );
};
