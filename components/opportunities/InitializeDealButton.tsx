import React from 'react';

interface InitializeDealButtonProps {
  onClick: () => void;
  variant?: 'primary' | 'secondary';
  label?: string;
}

export const InitializeDealButton: React.FC<InitializeDealButtonProps> = ({ 
  onClick, 
  variant = 'primary',
  label = 'Initialize Deal'
}) => {
  if (variant === 'secondary') {
    return (
      <button 
        onClick={onClick}
        className="flex items-center gap-2 px-8 py-3 bg-white border border-slate-200 hover:border-indigo-200 hover:text-indigo-600 rounded-2xl text-[9px] font-black uppercase tracking-[0.2em] transition-all active:scale-95 shadow-sm"
      >
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={3} stroke="currentColor" className="w-3 h-3">
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
        </svg>
        {label}
      </button>
    );
  }

  return (
    <button 
      onClick={onClick}
      className="w-full sm:w-auto flex items-center justify-center gap-2 px-8 py-3 bg-indigo-600 text-white rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-indigo-700 transition-all active:scale-95 shadow-lg shadow-indigo-100"
    >
      <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={3} stroke="currentColor" className="w-4 h-4">
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
      </svg>
      {label}
    </button>
  );
};