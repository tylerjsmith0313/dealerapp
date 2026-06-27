import React from 'react';

interface QuickActionBtnProps {
  label: string;
  icon: React.ReactNode;
  onClick?: () => void;
  variant?: 'primary' | 'secondary';
}

const QuickActionBtn: React.FC<QuickActionBtnProps> = ({ label, icon, onClick, variant = 'secondary' }) => (
  <button 
    onClick={onClick}
    className={`flex items-center gap-2.5 px-5 py-3 rounded-[16px] text-[10px] font-bold transition-all active:scale-95 border group shadow-sm ${
      variant === 'primary' 
        ? 'bg-black border-black text-white hover:bg-zinc-800' 
        : 'bg-white border-slate-100 text-black hover:bg-[#f9f9f9]'
    }`}
  >
    <div className={`w-3.5 h-3.5 transition-transform group-hover:scale-110 ${variant === 'primary' ? 'text-white' : 'text-slate-400 group-hover:text-black'}`}>
      {icon}
    </div>
    {label}
  </button>
);

interface QuickActionsSectionProps {
  onAddContact?: () => void;
  onOpenProspecting?: () => void;
  onOpenBulkUpload?: () => void;
}

export const QuickActionsSection: React.FC<QuickActionsSectionProps> = ({ onAddContact, onOpenProspecting, onOpenBulkUpload }) => {
  return (
    <div className="flex flex-wrap items-center gap-3 py-1 animate-in fade-in slide-in-from-bottom-2 duration-700 delay-100">
      <QuickActionBtn 
        label="Add Identity" 
        variant="primary"
        onClick={onAddContact}
        icon={
          <svg fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M18 7.5v3m0 0v3m0-3h3m-3 0h-3m-2.25-4.125a3.375 3.375 0 1 1-6.75 0 3.375 3.375 0 0 1 6.75 0ZM3 19.235v-.11a6.375 6.375 0 0 1 12.75 0v.109A12.318 12.318 0 0 1 9.374 21c-2.331 0-4.512-.645-6.374-1.766Z" />
          </svg>
        } 
      />
      <QuickActionBtn 
        label="Bulk Ingest" 
        onClick={onOpenBulkUpload}
        icon={
          <svg fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75V16.5m-13.5-9L12 3m0 0 4.5 4.5M12 3v13.5" />
          </svg>
        } 
      />
      <QuickActionBtn 
        label="Referral Hub" 
        icon={
          <svg fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M11.48 3.499a.562.562 0 0 1 1.04 0l2.125 5.111a.563.563 0 0 0 .475.345l5.518.442c.499.04.701.663.321.988l-4.204 3.602a.563.563 0 0 0-.182.557l1.285 5.385a.562.562 0 0 1-.84.61l-4.725-2.885a.562.562 0 0 0-.586 0L6.982 20.54a.562.562 0 0 1-.84-.61l1.285-5.386a.562.562 0 0 0-.182-.557l-4.204-3.602a.562.562 0 0 1 .321-.988l5.518-.442a.563.563 0 0 0 .475-.345L11.48 3.5Z" />
          </svg>
        } 
      />
      <QuickActionBtn 
        label="Prospect" 
        onClick={onOpenProspecting}
        icon={
          <svg fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="m21 21-5.197-5.197m0 0A7.5 7.5 0 1 0 5.196 5.196a7.5 7.5 0 0 0 10.607 10.607Z" />
          </svg>
        } 
      />
      
      <div className="hidden xl:flex items-center gap-2.5 ml-auto px-4 py-2 bg-white border border-slate-100 rounded-[14px] shadow-sm">
        <div className="w-1.5 h-1.5 bg-black rounded-full animate-pulse"></div>
        <span className="text-[9px] font-bold text-black">Nominal</span>
      </div>
    </div>
  );
};