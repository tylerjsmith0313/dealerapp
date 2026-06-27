import React from 'react';
import { InitializeDealButton } from './InitializeDealButton';

interface EmptyPipelineProps {
  onInitialize: () => void;
}

export const EmptyPipeline: React.FC<EmptyPipelineProps> = ({ onInitialize }) => {
  return (
    <div className="flex-1 border-2 border-dashed border-slate-100 rounded-[48px] p-20 flex flex-col items-center justify-center text-center bg-slate-50/20">
      <div className="w-20 h-20 bg-white rounded-3xl flex items-center justify-center shadow-lg shadow-slate-100/50 mb-8 border border-slate-50">
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1} stroke="currentColor" className="w-10 h-10 text-slate-200">
          <path strokeLinecap="round" strokeLinejoin="round" d="M20.25 7.5l-.625 10.632a2.25 2.25 0 0 1-2.247 2.118H6.622a2.25 2.25 0 0 1-2.247-2.118L3.75 7.5M10 11.25h4M3.375 7.5h17.25c.621 0 1.125-.504 1.125-1.125v-1.5c0-.621-.504-1.125-1.125-1.125H3.375c-.621 0-1.125.504-1.125 1.125v1.5c0 .621.504 1.125 1.125 1.125Z" />
        </svg>
      </div>
      
      <h3 className="text-sm font-black text-slate-800 uppercase tracking-[0.2em] mb-3">No Active Pipeline</h3>
      <p className="text-[9px] font-bold text-slate-400 uppercase tracking-[0.25em] max-w-xs leading-relaxed mb-8">
        Initialize a commercial deal tracking system to monitor revenue potential for this profile.
      </p>

      < InitializeDealButton 
        onClick={onInitialize} 
        variant="secondary" 
        label="Add First Opportunity" 
      />
    </div>
  );
};