
import React from 'react';

interface DealItemProps {
  name: string;
  amount: string;
  closingDate: string;
  status: 'CLOSED-WON' | 'OPEN';
  isSelected?: boolean;
}

export const DealItem: React.FC<DealItemProps> = ({ name, amount, closingDate, status, isSelected }) => {
  return (
    <div className={`border rounded-2xl p-4 flex items-center justify-between group transition-all duration-300 ${
      isSelected ? 'bg-indigo-50/10 border-indigo-500 shadow-md' : 'bg-slate-50/50 border-slate-100 hover:bg-white hover:shadow-md'
    }`}>
      <div className="flex items-center gap-4">
        <div className={`w-5 h-5 rounded-md border-2 transition-all flex items-center justify-center ${
          isSelected ? 'bg-indigo-600 border-indigo-600' : 'bg-white border-slate-200 group-hover:border-slate-300'
        }`}>
          {isSelected && <svg className="w-3.5 h-3.5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={4}><path d="M5 13l4 4L19 7" /></svg>}
        </div>

        <div className="w-10 h-10 bg-white border border-slate-100 rounded-xl flex items-center justify-center text-indigo-500 shadow-sm group-hover:border-indigo-100">
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5">
            <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75 11.25 15 15 9.75M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
          </svg>
        </div>
        <div>
          <h4 className="text-[11px] font-black text-slate-800 uppercase tracking-tight">{name}</h4>
          <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest mt-0.5">
            {amount} • CLOSING {closingDate}
          </p>
        </div>
      </div>

      <div className={`px-3 py-1 rounded-lg text-[8px] font-black border uppercase tracking-widest ${
        status === 'CLOSED-WON' 
          ? 'bg-emerald-50 border-emerald-100 text-emerald-500' 
          : 'bg-orange-50 border-orange-100 text-orange-400'
      }`}>
        {status}
      </div>
    </div>
  );
};
