
import React from 'react';

export const NetworkIntegrityCard: React.FC = () => {
  return (
    <div className="p-8 bg-white rounded-[32px] border border-slate-100 shadow-sm transition-all duration-300 hover:shadow-md group">
      <div className="flex justify-between items-center">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 bg-emerald-50 rounded-2xl flex items-center justify-center text-emerald-500 border border-emerald-100 shadow-inner group-hover:scale-105 transition-transform duration-500">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75 11.25 15 15 9.75m-3-7.036A11.959 11.959 0 0 1 3.598 6 11.99 11.99 0 0 0 3 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285Z" />
            </svg>
          </div>
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse shadow-[0_0_8px_rgba(52,211,153,0.6)]"></span>
              <h3 className="text-[10px] font-[900] text-slate-400 uppercase tracking-widest leading-none">Network Integrity</h3>
            </div>
            <p className="text-[8px] font-black text-slate-300 uppercase tracking-[0.2em]">
              Encryption Level: AES-256 GCM
            </p>
          </div>
        </div>
        <div className="flex flex-col items-end gap-2">
          <span className="text-[9px] font-black text-emerald-500 bg-emerald-50 px-3 py-1.5 rounded-lg uppercase border border-emerald-100/50 shadow-sm">Nominal Status</span>
          <div className="flex gap-1 opacity-20 group-hover:opacity-100 transition-opacity duration-700">
            <div className="w-1 h-1 rounded-full bg-emerald-400"></div>
            <div className="w-1 h-1 rounded-full bg-emerald-400"></div>
            <div className="w-1 h-1 rounded-full bg-emerald-400"></div>
          </div>
        </div>
      </div>
    </div>
  );
};
