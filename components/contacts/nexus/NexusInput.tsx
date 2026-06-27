import React from 'react';

interface NexusInputProps {
  label: string;
  placeholder?: string;
  value: string;
  onChange: (val: string) => void;
  required?: boolean;
  type?: string;
  icon?: React.ReactNode;
}

export const NexusInput: React.FC<NexusInputProps> = ({ 
  label, placeholder, value, onChange, required, type = "text", icon 
}) => {
  return (
    <div className="space-y-2 group">
      <label className="block text-[10px] font-normal text-black ml-1">
        {label} {required && <span className="text-rose-500">*</span>}
      </label>
      <div className="relative">
        {icon && (
          <div className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-indigo-500 transition-colors pointer-events-none">
            {icon}
          </div>
        )}
        <input 
          type={type}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className={`w-full ${icon ? 'pl-14' : 'px-6'} py-4 bg-white border border-slate-100 rounded-2xl text-[11px] font-normal text-black placeholder:text-slate-200 focus:outline-none focus:ring-4 focus:ring-indigo-500/5 focus:border-indigo-100 transition-all shadow-sm`}
        />
      </div>
    </div>
  );
};