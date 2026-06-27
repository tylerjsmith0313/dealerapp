import React, { useState } from 'react';

interface BookingLinkModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const BookingLinkModal: React.FC<BookingLinkModalProps> = ({ isOpen, onClose }) => {
  const [objective, setObjective] = useState('INTRODUCTORY DISCOVERY');
  const [duration, setDuration] = useState('30m');

  if (!isOpen) return null;

  const objectives = [
    'INTRODUCTORY DISCOVERY',
    'PRODUCT DEEP DIVE',
    'TECHNICAL AUDIT',
    'CASUAL CHECK-IN'
  ];

  const durations = ['15m', '30m', '45m', '60m'];

  return (
    <div className="fixed inset-0 z-[250] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-md animate-in fade-in duration-300" onClick={onClose} />
      
      <div className="relative bg-white rounded-[42px] shadow-2xl w-full max-w-lg overflow-hidden animate-in zoom-in-95 duration-500 border border-white">
        {/* Header */}
        <div className="p-8 pb-6 border-b border-slate-50 flex justify-between items-center bg-slate-50/20">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-indigo-600 rounded-2xl flex items-center justify-center text-white shadow-lg shadow-indigo-100">
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-6 h-6">
                <path strokeLinecap="round" strokeLinejoin="round" d="M13.19 8.688a4.5 4.5 0 0 1 1.242 7.244l-4.5 4.5a4.5 4.5 0 0 1-6.364-6.364l1.757-1.757m13.35-.622 1.757-1.757a4.5 4.5 0 0 0-6.364-6.364l-4.5 4.5a4.5 4.5 0 0 0 1.242 7.244" />
              </svg>
            </div>
            <div>
              <h2 className="text-sm font-black text-slate-900 tracking-[0.2em] uppercase leading-none mb-1">Thorne Neural Booking</h2>
              <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest flex items-center gap-2">
                <span className="w-1.5 h-1.5 bg-indigo-400 rounded-full"></span>
                Link Generator V2.0
              </p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 bg-white hover:bg-slate-50 border border-slate-100 rounded-xl text-slate-300 hover:text-slate-500 transition-all">
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={3} stroke="currentColor" className="w-5 h-5">
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className="p-8 space-y-10">
          {/* Meeting Objective */}
          <div>
            <div className="flex items-center gap-2 mb-6">
              <div className="w-7 h-7 bg-indigo-50 text-indigo-600 rounded-lg flex items-center justify-center">
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-4 h-4">
                   <path strokeLinecap="round" strokeLinejoin="round" d="M12 21a9.004 9.004 0 0 0 8.716-6.747M12 21a9.004 9.004 0 0 1-8.716-6.747M12 21c2.485 0 4.5-4.03 4.5-9S14.485 3 12 3m0 18c-2.485 0-4.5-4.03-4.5-9s2.015-9 4.5-9m0 18c-5.035 0-9-4.03-9-9s3.965-9 9-9 9 4.03 9 9-3.965 9-9 9Z" />
                </svg>
              </div>
              <h3 className="text-[12px] font-black text-slate-900 uppercase tracking-widest">Meeting Objective</h3>
            </div>
            
            <div className="space-y-3">
              {objectives.map(obj => (
                <button
                  key={obj}
                  onClick={() => setObjective(obj)}
                  className={`w-full text-left px-6 py-4 rounded-2xl border transition-all duration-300 text-[10px] font-black uppercase tracking-widest ${
                    objective === obj 
                      ? 'bg-indigo-50 border-indigo-600 text-indigo-600 shadow-sm' 
                      : 'bg-white border-slate-100 text-slate-400 hover:bg-slate-50'
                  }`}
                >
                  {obj}
                </button>
              ))}
            </div>
          </div>

          {/* Duration */}
          <div>
            <label className="block text-[10px] font-black text-slate-300 uppercase tracking-[0.2em] mb-4 ml-1">Session Duration</label>
            <div className="grid grid-cols-4 gap-3">
              {durations.map(d => (
                <button
                  key={d}
                  onClick={() => setDuration(d)}
                  className={`py-3 rounded-xl border transition-all duration-300 text-[10px] font-black ${
                    duration === d 
                      ? 'bg-slate-900 border-slate-900 text-white shadow-lg' 
                      : 'bg-white border-slate-100 text-slate-400 hover:bg-slate-50'
                  }`}
                >
                  {d}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="p-8 pt-6 bg-slate-50/20 border-t border-slate-50 flex justify-between items-center">
          <button onClick={onClose} className="py-4 text-[11px] font-black text-slate-400 uppercase tracking-[0.3em] hover:text-slate-600 transition-colors px-4">
            Cancel
          </button>
          <button 
            onClick={onClose}
            className="flex items-center gap-3 py-4 px-10 bg-indigo-600/50 text-white rounded-2xl text-[11px] font-black uppercase tracking-widest shadow-lg shadow-indigo-100 transition-all active:scale-95 group"
          >
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={3} stroke="currentColor" className="w-4 h-4 group-hover:translate-x-1 transition-transform">
              <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5 21 12m0 0-7.5 7.5M21 12H3" />
            </svg>
            Next Step
          </button>
        </div>
      </div>
    </div>
  );
};