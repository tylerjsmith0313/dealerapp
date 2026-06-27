import React from 'react';
import { Timeframe } from './ContactsBreakdown';
import { FindLeadsButton } from './FindLeadsButton';

interface ContactsFilterProps {
  selectedTimeframe: Timeframe;
  onTimeframeChange: (timeframe: Timeframe) => void;
}

export const ContactsFilter: React.FC<ContactsFilterProps> = ({ selectedTimeframe, onTimeframeChange }) => {
  const handleRangeSelection = () => {
    onTimeframeChange('CUSTOM');
  };

  return (
    <div className="flex flex-col sm:flex-row justify-between items-center gap-4 mb-6">
      <div className="flex bg-slate-100/50 p-1.5 rounded-2xl w-full sm:w-auto border border-slate-200/50">
        {(['DAY', 'MONTH', 'YEAR', 'CUSTOM'] as Timeframe[]).map((tab) => (
          <button
            key={tab}
            onClick={() => onTimeframeChange(tab)}
            className={`flex-1 sm:flex-none px-6 py-2 text-[10px] font-normal rounded-xl transition-all duration-300 ${
              selectedTimeframe === tab 
                ? 'bg-indigo-600 text-white shadow-[0_0_20px_rgba(79,70,229,0.4)] scale-[1.02]' 
                : 'text-black hover:text-slate-600'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>
      
      <div className="flex items-center gap-3 w-full sm:w-auto justify-end">
        <FindLeadsButton onClick={() => console.log('Initializing lead search...')} />
        
        <button 
          onClick={handleRangeSelection}
          className={`flex items-center gap-2 border px-5 py-2.5 rounded-2xl transition-all duration-300 shadow-sm sm:w-auto justify-center group ${
            selectedTimeframe === 'CUSTOM'
            ? 'bg-indigo-50 border-indigo-200 text-indigo-600 ring-2 ring-indigo-500/10'
            : 'bg-white border-slate-200 text-slate-400 hover:bg-slate-50 hover:shadow-md'
          }`}
        >
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className={`w-3.5 h-3.5 transition-colors ${selectedTimeframe === 'CUSTOM' ? 'text-indigo-600' : 'text-slate-400 group-hover:text-indigo-500'}`}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 3c2.755 0 5.455.232 8.083.678.533.09.917.556.917 1.096v1.044a2.25 2.25 0 0 1-.659 1.591l-5.432 5.432a2.25 2.25 0 0 0-.659 1.591v2.927a2.25 2.25 0 0 1-1.244 2.013L9.75 21v-6.568a2.25 2.25 0 0 0-.659-1.591L3.659 7.409A2.25 2.25 0 0 1 3 5.818V4.774c0-.54.384-1.006.917-1.096A48.32 48.32 0 0 1 12 3Z" />
          </svg>
          <span className={`text-[10px] font-normal transition-colors ${selectedTimeframe === 'CUSTOM' ? 'text-indigo-700' : 'text-black group-hover:text-slate-700'}`}>Range Selection</span>
        </button>
      </div>
    </div>
  );
};