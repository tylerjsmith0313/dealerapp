
import React from 'react';

export type Timeframe = 'DAY' | 'MONTH' | 'YEAR' | 'CUSTOM';

interface DeadDealsFilterProps {
  selectedTimeframe: Timeframe;
  onTimeframeChange: (timeframe: Timeframe) => void;
}

export const DeadDealsFilter: React.FC<DeadDealsFilterProps> = ({ selectedTimeframe, onTimeframeChange }) => {
  const timeframes: Timeframe[] = ['DAY', 'MONTH', 'YEAR', 'CUSTOM'];

  return (
    <div className="flex bg-slate-100/50 p-1.5 rounded-2xl w-full sm:w-auto border border-slate-200/50 mb-8 self-start">
      {timeframes.map((tf) => (
        <button
          key={tf}
          onClick={() => onTimeframeChange(tf)}
          className={`px-6 py-2 text-[10px] font-black rounded-xl transition-all duration-300 ${
            selectedTimeframe === tf 
              ? 'bg-slate-900 text-white shadow-[0_0_20px_rgba(15,23,42,0.2)] scale-[1.02]' 
              : 'text-slate-400 hover:text-slate-600'
          }`}
        >
          {tf}
        </button>
      ))}
    </div>
  );
};
