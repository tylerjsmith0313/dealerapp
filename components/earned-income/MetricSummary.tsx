
import React, { useState, useMemo } from 'react';

interface Expense {
  id: string;
  label: string;
  amount: number;
}

export const MetricSummary: React.FC = () => {
  const [isCalcOpen, setIsCalcOpen] = useState(false);
  const [expenses, setExpenses] = useState<Expense[]>([
    { id: '1', label: 'Hosting & Infrastructure', amount: 1200 },
    { id: '2', label: 'Software Licenses', amount: 800 },
  ]);
  const [newLabel, setNewLabel] = useState('');
  const [newAmount, setNewAmount] = useState('');

  const totalEarned = 57000;
  
  const totalExpenses = useMemo(() => 
    expenses.reduce((sum, e) => sum + e.amount, 0), 
  [expenses]);

  const totalProfit = totalEarned - totalExpenses;

  const addExpense = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newLabel || !newAmount) return;
    const amount = parseFloat(newAmount);
    if (isNaN(amount)) return;

    setExpenses([...expenses, { 
      id: Math.random().toString(36).substr(2, 9), 
      label: newLabel, 
      amount 
    }]);
    setNewLabel('');
    setNewAmount('');
  };

  const removeExpense = (id: string) => {
    setExpenses(expenses.filter(e => e.id !== id));
  };

  return (
    <div className="flex flex-col gap-4">
      {/* Total Earned Card */}
      <div className="bg-indigo-600 rounded-3xl p-6 text-white relative overflow-hidden shadow-lg shadow-indigo-200">
        <div className="absolute -right-4 -bottom-6 opacity-10 transform -rotate-12 text-8xl font-black select-none pointer-events-none">
          $
        </div>
        <h4 className="text-[10px] font-black tracking-widest uppercase opacity-70 mb-2">Total Earned</h4>
        <div className="text-4xl font-black mb-6 tracking-tight">${totalEarned.toLocaleString()}</div>
        
        <div className="space-y-3">
          <div className="flex justify-between items-center text-[9px] font-bold uppercase tracking-wider text-indigo-100">
            <span>23% of Target</span>
            <span>Q1 Goal</span>
          </div>
          <div className="w-full bg-white/20 h-1.5 rounded-full overflow-hidden">
            <div className="bg-white h-full rounded-full transition-all duration-700" style={{ width: '23%' }}></div>
          </div>
        </div>
      </div>

      {/* CODB Card with Calculator */}
      <div className="bg-white border border-slate-100 rounded-3xl p-6 relative overflow-hidden shadow-sm transition-all duration-300">
        <div className="flex justify-between items-start mb-2">
          <h4 className="text-[10px] font-black tracking-widest text-slate-400 uppercase">Cost of Doing Business</h4>
          <button 
            onClick={() => setIsCalcOpen(!isCalcOpen)}
            className="text-[9px] font-black text-indigo-500 uppercase hover:text-indigo-600 flex items-center gap-1 transition-colors"
          >
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-3 h-3">
              <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 15.75V18m-3-3V18m-3-3V18m3-3.75a3 3 0 0 0-3-3h-3.75a3 3 0 0 0-3 3v3.75a3 3 0 0 0 3 3h3.75a3 3 0 0 0 3-3V14.25Z" />
            </svg>
            {isCalcOpen ? 'Close Calc' : 'Calculator'}
          </button>
        </div>
        
        <div className="text-2xl font-black text-rose-500 tracking-tight">
          -${totalExpenses.toLocaleString()}
        </div>

        {isCalcOpen && (
          <div className="mt-4 pt-4 border-t border-slate-50 space-y-3 animate-in fade-in slide-in-from-top-2 duration-300">
            <form onSubmit={addExpense} className="flex gap-2">
              <input 
                type="text" 
                placeholder="Expense description..." 
                className="flex-1 text-[10px] font-bold border border-slate-100 rounded-lg px-2 py-1.5 focus:outline-none focus:ring-1 focus:ring-indigo-500 bg-slate-50"
                value={newLabel}
                onChange={(e) => setNewLabel(e.target.value)}
              />
              <input 
                type="number" 
                placeholder="0" 
                className="w-16 text-[10px] font-bold border border-slate-100 rounded-lg px-2 py-1.5 focus:outline-none focus:ring-1 focus:ring-indigo-500 bg-slate-50"
                value={newAmount}
                onChange={(e) => setNewAmount(e.target.value)}
              />
              <button 
                type="submit"
                className="bg-slate-900 text-white p-1.5 rounded-lg hover:bg-slate-800 transition-colors"
              >
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={3} stroke="currentColor" className="w-3 h-3">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
                </svg>
              </button>
            </form>

            <div className="max-h-32 overflow-y-auto space-y-1 pr-1 custom-scrollbar">
              {expenses.map((expense) => (
                <div key={expense.id} className="flex justify-between items-center bg-slate-50 px-2 py-1.5 rounded-lg group">
                  <span className="text-[9px] font-bold text-slate-600 truncate mr-2">{expense.label}</span>
                  <div className="flex items-center gap-2">
                    <span className="text-[9px] font-black text-slate-800">${expense.amount.toLocaleString()}</span>
                    <button 
                      onClick={() => removeExpense(expense.id)}
                      className="opacity-0 group-hover:opacity-100 transition-opacity text-slate-300 hover:text-rose-500"
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-3 h-3">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" />
                      </svg>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {!isCalcOpen && (
          <p className="text-[8px] font-bold text-slate-400 uppercase mt-2 tracking-wider leading-relaxed">
            Adjustable operational <br/> overhead expenditures.
          </p>
        )}
      </div>

      {/* Profit Card */}
      <div className="bg-emerald-50 border border-emerald-100 rounded-3xl p-6 relative overflow-hidden shadow-sm">
        <div className="absolute -right-4 -bottom-4 opacity-[0.05] transform -rotate-12 text-7xl font-black select-none pointer-events-none text-emerald-600">
           <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-full h-full"><path strokeLinecap="round" strokeLinejoin="round" d="M2.25 18 9 11.25l4.306 4.306L20.25 7.5M20.25 7.5H13.5M20.25 7.5v6.75" /></svg>
        </div>
        <h4 className="text-[10px] font-black tracking-widest text-emerald-600/60 uppercase mb-2">Total Profit</h4>
        <div className="text-3xl font-black text-emerald-600 tracking-tight">
          ${totalProfit.toLocaleString()}
        </div>
        <p className="text-[8px] font-bold text-emerald-500 uppercase mt-2 tracking-wider leading-relaxed">
          Net revenue after <br/> operational burn.
        </p>
      </div>
    </div>
  );
};
