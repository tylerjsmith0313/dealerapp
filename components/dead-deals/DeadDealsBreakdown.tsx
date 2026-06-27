
import React, { useState } from 'react';
import { DeadDealsFilter, Timeframe } from './DeadDealsFilter';
import { DeadDealsHeader } from './DeadDealsHeader';
import { LostOpportunitiesList } from './LostOpportunitiesList';

interface DeadDealsBreakdownProps {
  onClose: () => void;
}

export const DeadDealsBreakdown: React.FC<DeadDealsBreakdownProps> = ({ onClose }) => {
  const [timeframe, setTimeframe] = useState<Timeframe>('YEAR');

  return (
    <div className="bg-white rounded-[32px] shadow-2xl border border-slate-100 max-w-5xl w-full mx-auto animate-in fade-in zoom-in duration-300 flex flex-col max-h-[90vh] overflow-hidden">
      {/* Restored X button functionality via Header */}
      <DeadDealsHeader onClose={onClose} />

      {/* Scrollable Content */}
      <div className="overflow-y-auto p-8 flex-1 custom-scrollbar bg-white">
        <DeadDealsFilter 
          selectedTimeframe={timeframe} 
          onTimeframeChange={setTimeframe} 
        />

        {/* Lost Opportunities Section - Modularized */}
        <LostOpportunitiesList />
        
        <div className="mt-8 flex justify-center">
          <button 
            onClick={onClose}
            className="text-[9px] font-black text-slate-400 uppercase tracking-widest hover:text-indigo-600 transition-colors"
          >
            Return to Dashboard
          </button>
        </div>
      </div>

      {/* Fixed Footer */}
      <div className="p-5 px-8 flex justify-between items-center text-[9px] font-bold text-slate-300 uppercase tracking-widest border-t border-slate-50 bg-slate-50/30 sticky bottom-0">
        <div className="flex items-center gap-1.5">
          <div className="w-2.5 h-2.5 rounded-full border-2 border-slate-200"></div>
          Neural Insertion Protocol 1.4 Active
        </div>
        <div>© 2025 AGYNTSYNC NEURAL CORE</div>
      </div>
    </div>
  );
};
