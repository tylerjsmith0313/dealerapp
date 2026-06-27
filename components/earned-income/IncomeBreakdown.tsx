
import React from 'react';
import { DistributionSummary } from './DistributionSummary';
import { MetricSummary } from './MetricSummary';
import { TransactionTable } from './TransactionTable';

interface IncomeBreakdownProps {
  onClose: () => void;
}

export const IncomeBreakdown: React.FC<IncomeBreakdownProps> = ({ onClose }) => {
  return (
    <div className="bg-white rounded-[32px] shadow-2xl border border-slate-100 max-w-5xl w-full mx-auto animate-in fade-in zoom-in duration-300 flex flex-col max-h-[90vh] overflow-hidden">
      {/* Fixed Header */}
      <div className="flex justify-between items-start p-6 pb-4 border-b border-slate-50 sticky top-0 bg-white/80 backdrop-blur-md z-20">
        <div>
          <h1 className="text-xl font-black text-slate-900 tracking-tighter leading-none mb-1">INCOME BREAKDOWN</h1>
          <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">Comprehensive view of earned and projected earnings.</p>
        </div>
        <button 
          onClick={onClose}
          className="p-1.5 hover:bg-slate-100 rounded-full text-slate-300 hover:text-slate-500 transition-colors"
        >
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-5 h-5">
            <path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" />
          </svg>
        </button>
      </div>

      {/* Scrollable Content */}
      <div className="overflow-y-auto p-6 flex-1 custom-scrollbar">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          {/* Left: Chart */}
          <div className="lg:col-span-2">
            <DistributionSummary />
          </div>
          
          {/* Right: Metrics */}
          <div className="lg:col-span-1">
            <MetricSummary />
          </div>
        </div>

        {/* Transactions Table Section */}
        <div className="mt-5">
          <TransactionTable />
        </div>
      </div>

      {/* Fixed Footer */}
      <div className="p-4 px-6 flex justify-between items-center text-[8px] font-bold text-slate-300 uppercase tracking-widest border-t border-slate-50 bg-slate-50/30 sticky bottom-0">
        <div className="flex items-center gap-1">
          <div className="w-2 h-2 rounded-full border border-slate-300"></div>
          Neural Insertion Protocol 1.4 Active
        </div>
        <div>© 2025 AGYNTSYNC NEURAL CORE</div>
      </div>
    </div>
  );
};
