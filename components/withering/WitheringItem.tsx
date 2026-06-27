
import React from 'react';

interface WitheringItemProps {
  name: string;
  lastContact: string;
  initials: string;
}

export const WitheringItem: React.FC<WitheringItemProps> = ({ name, lastContact, initials }) => {
  return (
    <div className="bg-white border border-slate-100 rounded-2xl p-5 flex items-center justify-between group hover:border-orange-200 hover:shadow-sm transition-all duration-300">
      <div className="flex items-center gap-4">
        <div className="w-12 h-12 bg-orange-50 rounded-2xl flex items-center justify-center text-orange-400 font-black text-sm shadow-inner group-hover:bg-orange-100 transition-colors">
          {initials}
        </div>
        <div>
          <h4 className="text-[11px] font-black text-slate-800 uppercase tracking-tight">{name}</h4>
          <p className="text-[9px] font-bold text-slate-300 uppercase tracking-widest mt-1">
            Last Contact: {lastContact}
          </p>
        </div>
      </div>

      <button className="px-6 py-2.5 bg-white border border-orange-100 rounded-xl text-[9px] font-black text-orange-500 uppercase tracking-[0.2em] hover:bg-orange-50 hover:border-orange-200 transition-all active:scale-95 shadow-sm">
        Start Retouch
      </button>
    </div>
  );
};
