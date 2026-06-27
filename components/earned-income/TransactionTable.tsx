
import React from 'react';

const transactions = [
  { client: 'ACME CORP', type: 'ONE-TIME', status: 'CLOSED WON', amount: '$15,000' },
  { client: 'GLOBAL TECH', type: 'RECURRING', status: 'OPEN', amount: '$2,500' },
  { client: 'STARLIGHT INC', type: 'RECURRING', status: 'CLOSED WON', amount: '$8,500' },
];

export const TransactionTable: React.FC = () => {
  return (
    <div className="bg-white border border-slate-100 rounded-2xl overflow-hidden shadow-sm mt-4">
      <div className="p-4 border-b border-slate-50 bg-slate-50/30 flex items-center gap-2">
        <div className="w-4 h-4 text-yellow-500">
           <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M15.75 10.5V6a3.75 3.75 0 1 0-7.5 0v4.5m11.356-1.993 1.263 12c.07.665-.45 1.243-1.119 1.243H4.25a1.125 1.125 0 0 1-1.12-1.243l1.264-12A1.125 1.125 0 0 1 5.513 7.5h12.974c.576 0 1.059.435 1.119 1.007ZM8.625 10.5a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Zm7.5 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Z" /></svg>
        </div>
        <h3 className="text-[10px] font-black tracking-widest text-slate-800 uppercase">Recent Transactions & Opportunities</h3>
      </div>
      
      <div className="overflow-x-auto">
        <table className="w-full text-left">
          <thead>
            <tr className="border-b border-slate-50">
              <th className="px-6 py-4 text-[9px] font-black text-slate-300 uppercase tracking-widest">Client</th>
              <th className="px-6 py-4 text-[9px] font-black text-slate-300 uppercase tracking-widest">Type</th>
              <th className="px-6 py-4 text-[9px] font-black text-slate-300 uppercase tracking-widest">Status</th>
              <th className="px-6 py-4 text-[9px] font-black text-slate-300 uppercase tracking-widest text-right">Amount</th>
            </tr>
          </thead>
          <tbody>
            {transactions.map((t, idx) => (
              <tr key={idx} className="hover:bg-slate-50 transition-colors">
                <td className="px-6 py-4 text-[10px] font-black text-slate-800">{t.client}</td>
                <td className="px-6 py-4">
                  <span className="text-[8px] font-black px-2 py-0.5 rounded-full border border-slate-200 text-slate-400">
                    {t.type}
                  </span>
                </td>
                <td className="px-6 py-4">
                  <span className={`text-[8px] font-black px-2 py-0.5 rounded-full border ${
                    t.status === 'CLOSED WON' ? 'bg-emerald-50 border-emerald-100 text-emerald-500' : 'bg-orange-50 border-orange-100 text-orange-400'
                  }`}>
                    {t.status}
                  </span>
                </td>
                <td className="px-6 py-4 text-[10px] font-black text-slate-800 text-right">{t.amount}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
