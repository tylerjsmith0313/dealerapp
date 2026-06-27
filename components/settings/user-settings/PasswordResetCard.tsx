import React from 'react';

export const PasswordResetCard: React.FC = () => {
  return (
    <div className="pt-10">
      <div className="bg-slate-50/50 border border-slate-100 rounded-[32px] p-8 flex items-center justify-between group hover:bg-white hover:border-indigo-100 transition-all duration-300">
        <div className="flex items-center gap-5">
          <div className="w-12 h-12 bg-white rounded-2xl shadow-sm border border-slate-100 flex items-center justify-center text-rose-500 group-hover:scale-110 transition-transform">
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-6 h-6">
              <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 5.25a3 3 0 0 1 3 3m3 0a6 6 0 0 1-7.029 5.912c-.563-.097-1.159.026-1.563.43L10.5 17.25H8.25v2.25H6v2.25H2.25v-2.818c0-.597.237-1.17.659-1.591l6.499-6.499c.404-.404.527-1 .43-1.563A6 6 0 1 1 21.75 8.25Z" />
            </svg>
          </div>
          <div>
            <h4 className="text-[12px] font-normal text-black mb-1">Password Reset</h4>
            <p className="text-[9px] font-normal text-slate-400 max-w-sm leading-relaxed">
              You will receive an email to reset your password. Please follow the instructions.
            </p>
          </div>
        </div>
        <button className="px-8 py-2.5 bg-white border border-slate-200 rounded-xl text-[9px] font-normal text-slate-800 hover:border-rose-200 hover:text-rose-500 transition-all active:scale-95 shadow-sm">
          Reset
        </button>
      </div>
    </div>
  );
};