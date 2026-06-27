
import React from 'react';

interface FlowBuilderOverlayProps {
  onClose: () => void;
}

export const FlowBuilderOverlay: React.FC<FlowBuilderOverlayProps> = ({ onClose }) => {
  return (
    <div className="absolute inset-0 z-[100] bg-white animate-in slide-in-from-bottom-6 duration-500 flex flex-col">
      <div className="p-8 border-b border-slate-100 flex justify-between items-center bg-white shadow-sm">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 bg-amber-500 rounded-2xl flex items-center justify-center text-white shadow-lg shadow-amber-100">
            <svg fill="none" className="w-6 h-6" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M3.75 13.5l10.5-11.25L12 10.5h8.25L9.75 21.75 12 13.5H3.75Z" />
            </svg>
          </div>
          <div>
            <h2 className="text-xl font-black text-slate-900 tracking-tighter uppercase leading-none mb-1">Flow Builder</h2>
            <p className="text-[10px] font-black text-amber-500 uppercase tracking-[0.2em]">Manual Trigger & Automation Lab</p>
          </div>
        </div>
        <button 
          onClick={onClose}
          className="px-6 py-3 bg-slate-900 text-white rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-black transition-all active:scale-95"
        >
          Return to Architect
        </button>
      </div>

      <div className="flex-1 bg-slate-50/50 p-12 overflow-y-auto custom-scrollbar flex flex-col items-center justify-center">
        <div className="max-w-md w-full text-center">
          <div className="w-24 h-24 bg-white border-2 border-dashed border-slate-200 rounded-full flex items-center justify-center mx-auto mb-8 text-slate-200">
            <svg className="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M11 4a2 2 0 114 0v1a2 2 0 11-4 0V4zM4 13a2 2 0 012-2h2a2 2 0 012 2v3a2 2 0 01-2 2H6a2 2 0 01-2-2v-3zM14 13a2 2 0 012-2h2a2 2 0 012 2v3a2 2 0 01-2 2h-2a2 2 0 01-2-2v-3z" />
            </svg>
          </div>
          <h3 className="text-sm font-black text-slate-400 uppercase tracking-[0.3em] mb-4">No Active Flow Sequences</h3>
          <p className="text-[11px] font-bold text-slate-400 uppercase tracking-widest leading-relaxed mb-10">
            Initialize custom manual overrides or complex branching logic for your outreach campaigns.
          </p>
          <button className="w-full py-5 bg-white border border-slate-200 rounded-[28px] text-[10px] font-black text-slate-800 uppercase tracking-[0.2em] shadow-sm hover:border-amber-200 hover:text-amber-600 transition-all active:scale-95">
            + Create New Logic Sequence
          </button>
        </div>
      </div>

      <div className="p-5 px-10 flex justify-between items-center text-[8px] font-bold text-slate-300 uppercase tracking-widest border-t border-slate-100">
        <div className="flex items-center gap-2">
          <span className="w-1.5 h-1.5 bg-amber-400 rounded-full"></span>
          Direct Logic Override Active
        </div>
        <div>STATION ID: THORNE-FLOW-01</div>
      </div>
    </div>
  );
};
