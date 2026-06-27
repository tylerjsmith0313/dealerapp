import React from 'react';
import { NexusInput } from './NexusInput';

interface IdentitySectionProps {
  data: any;
  onChange: (f: string, v: string) => void;
}

export const IdentitySection: React.FC<IdentitySectionProps> = ({ data, onChange }) => {
  return (
    <div className="bg-white border border-slate-100 rounded-[32px] p-8 shadow-sm">
      <div className="flex items-center gap-2 mb-8">
        <svg className="w-4 h-4 text-indigo-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 6a3.75 3.75 0 1 1-7.5 0 3.75 3.75 0 0 1 7.5 0ZM4.501 20.118a7.5 7.5 0 0 1 14.998 0A17.933 17.933 0 0 1 12 21.75c-2.676 0-5.216-.584-7.499-1.632Z" />
        </svg>
        <h3 className="text-[10px] font-normal text-indigo-600">Personal Core Identity</h3>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
        <NexusInput 
          label="First Name" 
          required 
          placeholder="John" 
          value={data.firstName} 
          onChange={(v) => onChange('firstName', v)} 
        />
        <NexusInput 
          label="Last Name" 
          required 
          placeholder="Doe" 
          value={data.lastName} 
          onChange={(v) => onChange('lastName', v)} 
        />
        <NexusInput 
          label="Email Address" 
          required 
          placeholder="john@company.com" 
          type="email" 
          value={data.email} 
          onChange={(v) => onChange('email', v)}
          icon={<MailIcon />}
        />
        <NexusInput 
          label="Phone Number" 
          placeholder="+1 (555) 123-4567" 
          value={data.phone} 
          onChange={(v) => onChange('phone', v)}
          icon={<PhoneIcon />}
        />
      </div>
    </div>
  );
};

const MailIcon = () => <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path d="M21.75 6.75v10.5a2.25 2.25 0 0 1-2.25 2.25h-15a2.25 2.25 0 0 1-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0 0 19.5 4.5h-15a2.25 2.25 0 0 0-2.25 2.25m19.5 0v.243a2.25 2.25 0 0 1-1.07 1.916l-7.5 4.615a2.25 2.25 0 0 1-2.36 0L3.32 8.91a2.25 2.25 0 0 1-1.07-1.916V6.75" /></svg>;
const PhoneIcon = () => <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path d="M2.25 6.75c0 8.284 6.716 15 15 15h2.25a2.25 2.25 0 0 0 2.25-2.25v-1.372c0-.516-.351-.966-.852-1.091l-4.423-1.106c-.44-.11-.902.055-1.173.417l-.97 1.293c-.282.376-.769.542-1.21.38a12.035 12.035 0 0 1-7.143-7.143c-.162-.441.004-.928.38-1.21l1.293-.97c.363-.271.527-.734.417-1.173L6.963 3.102a1.125 1.125 0 0 0-1.091-.852H4.5A2.25 2.25 0 0 0 2.25 4.5v2.25Z" /></svg>;