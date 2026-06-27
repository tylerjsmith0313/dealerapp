import React from 'react';

export const ProfileContext: React.FC = () => {
  return (
    <div className="bg-white border border-slate-100 rounded-[32px] p-6 shadow-sm">
      <h3 className="text-[10px] font-black text-slate-300 uppercase tracking-[0.2em] mb-6 border-b border-slate-50 pb-4">Contact Profile Context</h3>
      
      <div className="space-y-6">
        <ContextItem label="Industry" value="SaaS Architecture" />
        <ContextItem label="Interests" value="Golf, Tech Investing" />
        <ContextItem label="Demeanor" value="Analytical" />
      </div>
    </div>
  );
};

const ContextItem: React.FC<{ label: string; value: string }> = ({ label, value }) => (
  <div className="flex justify-between items-center gap-4">
    <span className="text-[9px] font-black text-slate-300 uppercase tracking-widest">{label}</span>
    <span className="text-[10px] font-bold text-slate-700 text-right">{value}</span>
  </div>
);