import React from 'react';

interface SimpleFormHeaderProps {
  onClose: () => void;
}

export const SimpleFormHeader: React.FC<SimpleFormHeaderProps> = ({ onClose }) => (
  <div className="p-6 border-b border-slate-50 flex justify-between items-center bg-slate-50/40">
    <div className="flex items-center gap-4">
      <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center text-white shadow-lg shadow-indigo-100">
        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M18 7.5v3m0 0v3m0-3h3m-3 0h-3m-2.25-4.125a3.375 3.375 0 1 1-6.75 0 3.375 3.375 0 0 1 6.75 0ZM3 19.235v-.11a6.375 6.375 0 0 1 12.75 0v.109A12.318 12.318 0 0 1 9.374 21c-2.331 0-4.512-.645-6.374-1.766Z" />
        </svg>
      </div>
      <div>
        <h2 className="text-sm font-normal text-black leading-none mb-1">Add Identity Node</h2>
        <p className="text-[8px] font-normal text-black">Contact Ingestion Protocol</p>
      </div>
    </div>
    <button type="button" onClick={onClose} className="p-2 text-slate-300 hover:text-rose-500 transition-colors bg-white rounded-lg shadow-sm border border-slate-100">
      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}><path d="M6 18L18 6M6 6l12 12" /></svg>
    </button>
  </div>
);
