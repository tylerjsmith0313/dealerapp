
import React from 'react';

interface ArchitectInstructionProps {
  onOpenFlowBuilder?: () => void;
}

export const ArchitectInstruction: React.FC<ArchitectInstructionProps> = ({ onOpenFlowBuilder }) => {
  return (
    <div className="space-y-6 animate-in slide-in-from-bottom-4 duration-700">
      {/* System Status Block */}
      <div className="bg-white border border-slate-100 rounded-[32px] p-6 shadow-sm flex items-start gap-5 group">
        <div className="w-12 h-12 bg-indigo-600 rounded-2xl flex items-center justify-center text-white shadow-lg shadow-indigo-100 group-hover:scale-110 transition-transform">
          <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24"><path d="M12.982 9.75h7.268a.75.75 0 0 1 .548 1.262l-10.5 11.25a.75.75 0 0 1-1.272-.71l1.992-7.302H3.75a.75.75 0 0 1-.548-1.262l10.5-11.25a.75.75 0 0 1 .913-.143Z" /></svg>
        </div>
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-[10px] font-normal text-indigo-600 leading-none">AGYNT 47</span>
            <span className="text-[8px] font-normal text-slate-300">• UPDATED</span>
          </div>
          <p className="text-sm font-normal text-black tracking-tight">Base Protocol initialized. Systems standby for neural instruction.</p>
        </div>
      </div>

      {/* Command Input Area */}
      <div className="bg-white border border-slate-100 rounded-[32px] p-4 pl-8 pr-4 shadow-xl shadow-indigo-900/5 flex items-center gap-4 group hover:border-indigo-100 transition-all">
        <div className="flex items-center gap-3 shrink-0">
          <div className="w-1.5 h-1.5 rounded-full bg-indigo-600 animate-pulse"></div>
          <span className="text-[10px] font-normal text-indigo-600">AGYNT AI</span>
        </div>
        
        <input 
          type="text" 
          placeholder="Command Agynt 47 to restructure logic..."
          className="flex-1 bg-transparent border-none text-[11px] font-normal text-black placeholder:text-slate-300 focus:outline-none tracking-widest"
        />

        <div className="flex items-center gap-2">
          <button 
            onClick={onOpenFlowBuilder}
            className="p-3 bg-amber-50 text-amber-500 border border-amber-100 hover:bg-amber-500 hover:text-white hover:border-amber-500 transition-all rounded-2xl active:scale-95 shadow-sm group/flow"
            title="Open Flow Builder"
          >
            <svg fill="none" className="w-4 h-4" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M3.75 13.5l10.5-11.25L12 10.5h8.25L9.75 21.75 12 13.5H3.75Z" />
            </svg>
          </button>

          <button className="flex items-center gap-2.5 px-6 py-3 bg-slate-900 border border-slate-900 text-white hover:bg-indigo-600 hover:border-indigo-600 transition-all rounded-2xl active:scale-95 group/btn shadow-lg">
            <span className="text-[9px] font-normal">Execute</span>
            <svg className="w-3 h-3 group-hover/btn:translate-x-0.5 transition-transform" fill="currentColor" viewBox="0 0 24 24"><path d="M12.982 9.75h7.268a.75.75 0 0 1 .548 1.262l-10.5 11.25a.75.75 0 0 1-1.272-.71l1.992-7.302H3.75a.75.75 0 0 1-.548-1.262l10.5-11.25a.75.75 0 0 1 .913-.143Z" /></svg>
          </button>
        </div>
      </div>

      <div className="flex justify-center items-center gap-6 py-4 opacity-50 grayscale hover:opacity-100 hover:grayscale-0 transition-all cursor-default">
         <div className="flex items-center gap-2">
            <div className="w-1.5 h-1.5 rounded-full bg-indigo-400"></div>
            <span className="text-[8px] font-normal text-slate-400">AGYNTSYNC ACTIVE</span>
         </div>
         <div className="flex items-center gap-2">
            <div className="w-1.5 h-1.5 rounded-full bg-indigo-400"></div>
            <span className="text-[8px] font-normal text-slate-400">PROTOCOL VALIDATION HUB</span>
         </div>
      </div>
    </div>
  );
};
