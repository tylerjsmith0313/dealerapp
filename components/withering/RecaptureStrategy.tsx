
import React from 'react';

export const RecaptureStrategy: React.FC = () => {
  return (
    <div className="relative overflow-hidden bg-orange-600 rounded-[32px] p-8 text-white mb-8 group">
      {/* Background Icon Watermark */}
      <div className="absolute right-[-20px] top-1/2 -translate-y-1/2 opacity-10 transition-transform group-hover:scale-110 duration-700 pointer-events-none">
        <svg width="240" height="240" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round">
          <path d="M17.7 7.7a2.5 2.5 0 1 1 1.8 4.3H2" />
          <path d="M9.6 4.6A2 2 0 1 1 11 8H2" />
          <path d="M12.6 19.4A2 2 0 1 0 14 16H2" />
        </svg>
      </div>

      <div className="relative z-10 max-w-2xl">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center backdrop-blur-md">
            <svg xmlns="http://www.w3.org/2000/svg" fill="white" viewBox="0 0 24 24" className="w-5 h-5">
              <path d="M13 10V3L4 14h7v7l9-11h-7z" />
            </svg>
          </div>
          <h3 className="text-sm font-black tracking-[0.2em] uppercase">Thorne's Recapture Strategy</h3>
        </div>

        <p className="text-[11px] text-orange-50 font-bold uppercase tracking-widest leading-relaxed mb-8 opacity-90">
          Initiate a low-friction multi-channel 'Retouch' sequence with personalized context. Send a value-driven follow-up through LinkedIn and SMS to break the silence.
        </p>

        <button className="flex items-center gap-2 bg-white/10 hover:bg-white/20 border border-white/30 px-6 py-3 rounded-2xl transition-all duration-300 group/btn active:scale-95">
          <div className="bg-white rounded-full p-1 group-hover/btn:scale-110 transition-transform">
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={3} stroke="currentColor" className="w-3 h-3 text-orange-600">
              <path strokeLinecap="round" strokeLinejoin="round" d="M5.25 5.653c0-.856.917-1.398 1.667-.986l11.54 6.347a1.125 1.125 0 0 1 0 1.972l-11.54 6.347c-.75.412-1.667-.13-1.667-.986V5.653Z" />
            </svg>
          </div>
          <span className="text-[10px] font-black uppercase tracking-[0.2em]">Execute Flow</span>
        </button>
      </div>
    </div>
  );
};
