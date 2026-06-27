import React from 'react';

interface InputFieldProps {
  label: string;
  placeholder?: string;
  value?: string;
  icon: React.ReactNode;
  type?: string;
  onChange?: (val: string) => void;
}

export const InputField: React.FC<InputFieldProps> = ({ label, placeholder, value, icon, type = "text", onChange }) => (
  <div className="space-y-2 group">
    <label className="block text-[9px] font-normal text-slate-300 ml-4">
      {label}
    </label>
    <div className="relative">
      <div className="absolute left-6 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-indigo-500 transition-all duration-300 pointer-events-none z-10">
        {React.cloneElement(icon as React.ReactElement<any>, { className: "w-4 h-4" })}
      </div>
      <input 
        type={type}
        value={value || ''}
        onChange={(e) => onChange?.(e.target.value)}
        placeholder={placeholder}
        className="w-full pl-16 pr-6 py-4 bg-white border border-slate-100 rounded-full text-[11px] font-normal text-slate-700 placeholder:text-slate-200 focus:outline-none focus:ring-4 focus:ring-indigo-500/5 focus:border-indigo-100 transition-all shadow-sm relative z-0"
      />
    </div>
  </div>
);