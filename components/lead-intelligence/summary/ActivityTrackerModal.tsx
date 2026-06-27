import React, { useState } from 'react';

interface ActivityTrackerModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (activity: any) => void;
}

type ActivityType = 'EMAIL' | 'CALL' | 'MEETING' | 'GIFT';

export const ActivityTrackerModal: React.FC<ActivityTrackerModalProps> = ({ isOpen, onClose, onSave }) => {
  const [type, setType] = useState<ActivityType>('EMAIL');
  const [date, setDate] = useState(new Date().toISOString().slice(0, 16));
  const [outcome, setOutcome] = useState('');
  const [financial, setFinancial] = useState(false);
  const [investmentAmount, setInvestmentAmount] = useState('0.00');

  if (!isOpen) return null;

  const activityTypes: { id: ActivityType; label: string; icon: React.ReactNode }[] = [
    { id: 'EMAIL', label: 'Email', icon: <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M21.75 6.75v10.5a2.25 2.25 0 0 1-2.25 2.25h-15a2.25 2.25 0 0 1-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0 0 19.5 4.5h-15a2.25 2.25 0 0 0-2.25 2.25m19.5 0v.243a2.25 2.25 0 0 1-1.07 1.916l-7.5 4.615a2.25 2.25 0 0 1-2.36 0L3.32 8.91a2.25 2.25 0 0 1-1.07-1.916V6.75" /></svg> },
    { id: 'CALL', label: 'Call', icon: <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M2.25 6.75c0 8.284 6.716 15 15 15h2.25a2.25 2.25 0 0 0 2.25-2.25v-1.372c0-.516-.351-.966-.852-1.091l-4.423-1.106c-.44-.11-.902.055-1.173.417l-.97 1.293c-.282.376-.769.542-1.21.38a12.035 12.035 0 0 1-7.143-7.143c-.162-.441.004-.928.38-1.21l1.293-.97c.363-.271.527-.734.417-1.173L6.963 3.102a1.125 1.125 0 0 0-1.091-.852H4.5A2.25 2.25 0 0 0 2.25 4.5v2.25Z" /></svg> },
    { id: 'MEETING', label: 'Meeting', icon: <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" /></svg> },
    { id: 'GIFT', label: 'Gift', icon: <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M21 8.25h-18v-2.25a1.125 1.125 0 0 1 1.125-1.125h4.144a1.125 1.125 0 0 1 .796.33l1.183 1.183h2.32l1.183-1.183a1.125 1.125 0 0 1 .796-.33h4.144c.621 0 1.125.504 1.125 1.125v2.25Z" /><path d="M3 8.25v11.625A1.125 1.125 0 0 0 4.125 21h15.75A1.125 1.125 0 0 0 21 19.875V8.25" /><path d="M12 21V8.25" /><path d="M3 13.5h18" /></svg> },
  ];

  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-md animate-in fade-in duration-300" onClick={onClose} />
      
      <div className="relative bg-white rounded-[42px] shadow-2xl w-full max-w-lg overflow-hidden animate-in zoom-in-95 duration-500 border border-white">
        {/* Header */}
        <div className="p-8 pb-6 border-b border-slate-50 flex justify-between items-center bg-slate-50/20">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-indigo-600 rounded-2xl flex items-center justify-center text-white shadow-lg shadow-indigo-100">
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={3} stroke="currentColor" className="w-6 h-6">
                <path strokeLinecap="round" strokeLinejoin="round" d="M9.813 15.904 9 18.75l-.813-2.846a4.5 4.5 0 0 0-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 0 0 3.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 0 0 3.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 0 0-3.09 3.09ZM18.259 8.715 18 9.75l-.259-1.035a3.375 3.375 0 0 0-2.455-2.456L14.25 6l1.036-.259a3.375 3.375 0 0 0 2.455-2.456L18 2.25l.259 1.035a3.375 3.375 0 0 0 2.456 2.456L21.75 6l-1.035.259a3.375 3.375 0 0 0-2.456 2.456ZM16.894 20.567 16.5 21.75l-.394-1.183a2.25 2.25 0 0 0-1.423-1.423L13.5 18.75l1.183-.394a2.25 2.25 0 0 0 1.423-1.423l.394-1.183.394 1.183a2.25 2.25 0 0 0 1.423 1.423l1.183.394-1.183.394a2.25 2.25 0 0 0-1.423 1.423Z" />
              </svg>
            </div>
            <div>
              <h2 className="text-sm font-black text-slate-900 tracking-[0.2em] uppercase leading-none mb-1">Activity Tracker</h2>
              <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">Log Manual Interaction Telemetry</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 bg-white hover:bg-slate-50 border border-slate-100 rounded-xl text-slate-300 hover:text-slate-500 transition-all">
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={3} stroke="currentColor" className="w-5 h-5">
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className="p-8 space-y-8 max-h-[70vh] overflow-y-auto custom-scrollbar">
          {/* Type Selector */}
          <div>
            <label className="block text-[10px] font-black text-slate-300 uppercase tracking-[0.3em] mb-4 ml-1">Activity Node Type</label>
            <div className="grid grid-cols-4 gap-3">
              {activityTypes.map((at) => (
                <button
                  key={at.id}
                  onClick={() => setType(at.id)}
                  className={`flex flex-col items-center justify-center p-4 rounded-2xl border transition-all duration-300 gap-2 ${
                    type === at.id 
                      ? 'bg-indigo-50 border-indigo-600 text-indigo-600 ring-2 ring-indigo-500/5' 
                      : 'bg-white border-slate-100 text-slate-300 hover:bg-slate-50'
                  }`}
                >
                  <div className={type === at.id ? 'text-indigo-600' : 'text-slate-200'}>
                    {at.icon}
                  </div>
                  <span className="text-[9px] font-black uppercase tracking-widest">{at.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Temporal Data */}
          <div>
            <label className="block text-[10px] font-black text-slate-300 uppercase tracking-[0.3em] mb-3 ml-1">Temporal Data (When)</label>
            <div className="relative group">
               <div className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-300">
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-4 h-4">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 0 1 2.25-2.25h13.5A2.25 2.25 0 0 1 21 7.5v11.25m-18 0A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75m-18 0v-7.5A2.25 2.25 0 0 1 5.25 9h13.5A2.25 2.25 0 0 1 21 11.25v7.5" />
                </svg>
              </div>
              <input 
                type="datetime-local"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full pl-14 pr-6 py-4 bg-slate-50/50 border border-slate-100 rounded-3xl text-[11px] font-black text-slate-700 focus:outline-none focus:ring-4 focus:ring-indigo-500/5 focus:bg-white transition-all appearance-none"
              />
            </div>
          </div>

          {/* Outcome Logic */}
          <div>
            <label className="block text-[10px] font-black text-slate-300 uppercase tracking-[0.3em] mb-3 ml-1">Outcome Logic (Result)</label>
            <textarea 
              placeholder="Describe the interaction result..."
              value={outcome}
              onChange={(e) => setOutcome(e.target.value)}
              className="w-full h-32 p-6 bg-slate-50/50 border border-slate-100 rounded-[32px] text-[11px] font-bold text-slate-700 placeholder-slate-300 focus:outline-none focus:ring-4 focus:ring-indigo-500/5 focus:bg-white transition-all resize-none custom-scrollbar"
            />
          </div>

          {/* Financial Investment */}
          <div className="space-y-4">
            <div className="flex items-center justify-between p-6 bg-slate-50/50 border border-slate-100 rounded-3xl">
              <div>
                <span className="block text-[10px] font-black text-slate-800 uppercase tracking-[0.2em] mb-0.5">Financial Investment</span>
                <span className="block text-[8px] font-bold text-slate-400 uppercase tracking-widest">Did this interaction involve spend?</span>
              </div>
              <button 
                onClick={() => setFinancial(!financial)}
                className={`relative w-12 h-6 rounded-full transition-all duration-300 flex items-center p-1 ${financial ? 'bg-indigo-600 shadow-lg shadow-indigo-100' : 'bg-slate-200'}`}
              >
                <div className={`w-4 h-4 bg-white rounded-full transition-transform duration-300 shadow-sm ${financial ? 'translate-x-6' : 'translate-x-0'}`} />
              </button>
            </div>

            {/* Conditional Dollar Input Box */}
            {financial && (
              <div className="relative group animate-in slide-in-from-top-2 duration-300">
                <div className="flex items-center gap-4 p-5 bg-emerald-50/30 border border-emerald-100/50 rounded-[28px] focus-within:bg-white focus-within:border-emerald-200 transition-all shadow-sm">
                  <div className="text-emerald-500 font-black text-lg ml-2">$</div>
                  <input 
                    type="number" 
                    step="0.01"
                    value={investmentAmount}
                    onChange={(e) => setInvestmentAmount(e.target.value)}
                    className="flex-1 bg-transparent border-none focus:outline-none text-[14px] font-black text-slate-700 tracking-tight"
                    placeholder="0.00"
                  />
                  <div className="flex flex-col gap-0.5 text-slate-300">
                    <svg className="w-3 h-3 cursor-pointer hover:text-emerald-500 transition-colors" fill="none" viewBox="0 0 24 24" stroke="currentColor" onClick={() => setInvestmentAmount((parseFloat(investmentAmount) + 1).toFixed(2))}><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 15l7-7 7 7" /></svg>
                    <svg className="w-3 h-3 cursor-pointer hover:text-emerald-500 transition-colors" fill="none" viewBox="0 0 24 24" stroke="currentColor" onClick={() => setInvestmentAmount(Math.max(0, parseFloat(investmentAmount) - 1).toFixed(2))}><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M19 9l-7 7-7-7" /></svg>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Actions */}
        <div className="p-8 pt-6 bg-slate-50/20 border-t border-slate-50 flex gap-4">
          <button onClick={onClose} className="flex-1 py-4 text-[11px] font-black text-slate-400 uppercase tracking-[0.3em] hover:text-slate-600 transition-colors">
            Discard
          </button>
          <button 
            onClick={() => {
              onSave({ type, date, outcome, financial, amount: financial ? investmentAmount : 0 });
              onClose();
            }}
            disabled={!outcome}
            className={`flex-[2] flex items-center justify-center gap-3 py-4 rounded-2xl text-[11px] font-black uppercase tracking-widest transition-all active:scale-95 shadow-lg ${
              outcome ? 'bg-indigo-600 text-white shadow-indigo-100 hover:bg-indigo-700' : 'bg-indigo-200 text-white cursor-not-allowed'
            }`}
          >
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={3} stroke="currentColor" className="w-4 h-4">
              <path strokeLinecap="round" strokeLinejoin="round" d="M17.593 3.322c1.1.128 1.907 1.077 1.907 2.185V21L12 17.25 4.5 21V5.507c0-1.108.806-2.057 1.907-2.185a48.507 48.507 0 0 1 11.186 0Z" />
            </svg>
            Save Interaction
          </button>
        </div>
      </div>
    </div>
  );
};
