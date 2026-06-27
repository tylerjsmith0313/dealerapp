
import React from 'react';

export const MendingStrategy: React.FC = () => {
  return (
    <div className="relative overflow-hidden bg-rose-600 rounded-[32px] p-8 text-white mb-8 group">
      {/* Background Icon Watermark */}
      <div className="absolute right-[-10px] top-1/2 -translate-y-1/2 opacity-10 transition-transform group-hover:scale-110 duration-700 pointer-events-none">
        <svg width="220" height="220" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round">
          <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" />
          <path d="m12 13-1-1 2-2-1-1" />
        </svg>
      </div>

      <div className="relative z-10 max-w-2xl">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center backdrop-blur-md">
            <svg xmlns="http://www.w3.org/2000/svg" fill="white" viewBox="0 0 24 24" className="w-5 h-5">
              <path d="M13 10V3L4 14h7v7l9-11h-7z" />
            </svg>
          </div>
          <h3 className="text-sm font-black tracking-[0.2em] uppercase">Thorne's Mending Strategy</h3>
        </div>

        <p className="text-[11px] text-rose-50 font-bold uppercase tracking-widest leading-relaxed mb-8 opacity-90">
          A quick 'Hey, checking in on that project we discussed' often re-opens the door. Use a low-pressure 'thought of you' nudge with a helpful resource link.
        </p>

        <div className="flex flex-wrap gap-3">
          {/* Start Mending Flow Button */}
          <button className="flex items-center gap-2 bg-white/10 hover:bg-white/20 border border-white/30 px-6 py-3 rounded-2xl transition-all duration-300 group/btn active:scale-95">
            <div className="bg-white rounded-full p-1.5 group-hover/btn:scale-110 transition-transform">
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={3} stroke="currentColor" className="w-3 h-3 text-rose-600">
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 12 3.269 3.125A59.769 59.769 0 0 1 21.485 12 59.768 59.768 0 0 1 3.27 20.875L5.999 12Zm0 0h7.5" />
              </svg>
            </div>
            <span className="text-[10px] font-black uppercase tracking-[0.2em]">Start Mending Flow</span>
          </button>

          {/* Regenerate Script Button */}
          <button className="flex items-center gap-2 bg-white/10 hover:bg-white/20 border border-white/30 px-6 py-3 rounded-2xl transition-all duration-300 group/btn active:scale-95">
            <div className="bg-white/20 rounded-full p-1.5 group-hover/btn:rotate-180 transition-transform duration-500">
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={3} stroke="currentColor" className="w-3.5 h-3.5 text-white">
                <path strokeLinecap="round" strokeLinejoin="round" d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0 3.181 3.183a8.25 8.25 0 0 0 13.803-3.7M4.031 9.865a8.25 8.25 0 0 1 13.803-3.7l3.181 3.182m0-4.991v4.99" />
              </svg>
            </div>
            <span className="text-[10px] font-black uppercase tracking-[0.2em]">Regenerate Script</span>
          </button>
        </div>
      </div>
    </div>
  );
};
