
import React from 'react';

interface HumanIdentityFieldsProps {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  linkedinUrl?: string;
  onChange: (field: string, value: string) => void;
  required?: boolean;
  variant?: 'light' | 'dark';
}

export const HumanIdentityFields: React.FC<HumanIdentityFieldsProps> = ({ 
  firstName, lastName, email, phone, linkedinUrl, onChange, required = true, variant = 'light' 
}) => {
  const inputClass = variant === 'light' 
    ? "w-full pl-11 pr-5 py-3.5 bg-white border border-slate-100 rounded-2xl text-[11px] font-normal text-black focus:outline-none focus:ring-4 focus:ring-indigo-500/5 focus:bg-white focus:border-indigo-100 transition-all"
    : "w-full pl-11 pr-5 py-3.5 bg-white border border-slate-200 rounded-2xl text-[11px] font-normal text-black focus:outline-none focus:ring-4 focus:ring-indigo-500/20 focus:bg-white focus:border-indigo-500 transition-all";

  const labelClass = "block text-[8px] font-normal text-black ml-3 mb-1.5";

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <label className={labelClass}>First Name {required && <span className="text-rose-500">*</span>}</label>
          <div className="relative">
            <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300">
              <UserIcon />
            </div>
            <input 
              type="text" 
              value={firstName} 
              onChange={(e) => onChange('first_name', e.target.value)}
              className={inputClass}
              placeholder="John"
              required={required}
            />
          </div>
        </div>
        <div className="space-y-1.5">
          <label className={labelClass}>Last Name {required && <span className="text-rose-500">*</span>}</label>
          <div className="relative">
            <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300">
              <UserIcon />
            </div>
            <input 
              type="text" 
              value={lastName} 
              onChange={(e) => onChange('last_name', e.target.value)}
              className={inputClass}
              placeholder="Doe"
              required={required}
            />
          </div>
        </div>
      </div>

      <div className="space-y-1.5">
        <label className={labelClass}>Email Address {required && <span className="text-rose-500">*</span>}</label>
        <div className="relative">
          <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300">
            <MailIcon />
          </div>
          <input 
            type="email" 
            value={email} 
            onChange={(e) => onChange('email', e.target.value)}
            className={inputClass}
            placeholder="identity@agyantsynq.ai"
            required={required}
          />
        </div>
      </div>

      <div className="space-y-1.5">
        <label className={labelClass}>Phone Number</label>
        <div className="relative">
          <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300">
            <PhoneIcon />
          </div>
          <input 
            type="tel" 
            value={phone} 
            onChange={(e) => onChange('phone', e.target.value)}
            className={inputClass}
            placeholder="+1 (555) 000-0000"
          />
        </div>
      </div>

      <div className="space-y-1.5">
        <label className={labelClass}>LinkedIn Profile</label>
        <div className="relative">
          <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300">
            <LinkedInIcon />
          </div>
          <input 
            type="url" 
            value={linkedinUrl || ''} 
            onChange={(e) => onChange('linkedin_url', e.target.value)}
            className={inputClass}
            placeholder="https://linkedin.com/in/username"
          />
        </div>
      </div>
    </div>
  );
};

const UserIcon = () => <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}><path d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z" /></svg>;
const MailIcon = () => <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}><path d="M21.75 6.75v10.5a2.25 2.25 0 01-2.25 2.25h-15a2.25 2.25 0 01-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0019.5 4.5h-15a2.25 2.25 0 00-2.25 2.25m19.5 0v.243a2.25 2.25 0 01-1.07 1.916l-7.5 4.615a2.25 2.25 0 01-2.36 0L3.32 8.91a2.25 2.25 0 01-1.07-1.916V6.75" /></svg>;
const PhoneIcon = () => <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}><path d="M2.25 6.75c0 8.284 6.716 15 15 15h2.25a2.25 2.25 0 002.25-2.25v-1.372c0-.516-.351-.966-.852-1.091l-4.423-1.106c-.44-.11-.902.055-1.173.417l-.97 1.293c-.282.376-.769.542-1.21.38a12.035 12.035 0 01-7.143-7.143c-.162-.441.004-.928.38-1.21l1.293-.97c.363-.271.527-.734.417-1.173L6.963 3.102a1.125 1.125 0 00-1.091-.852H4.5A2.25 2.25 0 002.25 4.5v2.25z" /></svg>;
const LinkedInIcon = () => <svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 24 24"><path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z"/></svg>;

