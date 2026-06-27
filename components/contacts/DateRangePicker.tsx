
import React from 'react';

interface DateRangePickerProps {
  startDate: string;
  endDate: string;
  onStartDateChange: (date: string) => void;
  onEndDateChange: (date: string) => void;
  onApply: () => void;
}

export const DateRangePicker: React.FC<DateRangePickerProps> = ({
  startDate,
  endDate,
  onStartDateChange,
  onEndDateChange,
  onApply,
}) => {
  return (
    <div className="bg-indigo-50/50 border border-indigo-100 rounded-2xl p-4 mb-6 animate-in slide-in-from-top-2 duration-300">
      <div className="flex flex-col sm:flex-row items-end gap-4">
        <div className="flex-1 space-y-1.5">
          <label className="text-[9px] font-normal text-indigo-400 ml-1">From Date</label>
          <input 
            type="date" 
            value={startDate}
            onChange={(e) => onStartDateChange(e.target.value)}
            className="w-full bg-white border border-indigo-100 rounded-xl px-4 py-2 text-[10px] font-normal text-black focus:outline-none focus:ring-2 focus:ring-indigo-500/20 transition-all"
          />
        </div>
        
        <div className="hidden sm:block pb-3 text-indigo-300">
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={3} stroke="currentColor" className="w-4 h-4">
            <path strokeLinecap="round" strokeLinejoin="round" d="M17.25 8.25 21 12m0 0-3.75 3.75M21 12H3" />
          </svg>
        </div>

        <div className="flex-1 space-y-1.5">
          <label className="text-[9px] font-normal text-indigo-400 ml-1">To Date</label>
          <input 
            type="date" 
            value={endDate}
            onChange={(e) => onEndDateChange(e.target.value)}
            className="w-full bg-white border border-indigo-100 rounded-xl px-4 py-2 text-[10px] font-normal text-black focus:outline-none focus:ring-2 focus:ring-indigo-500/20 transition-all"
          />
        </div>

        <button 
          onClick={onApply}
          className="bg-indigo-600 text-white px-6 py-2.5 rounded-xl text-[10px] font-normal hover:bg-indigo-700 shadow-md shadow-indigo-100 transition-all active:scale-95"
        >
          Apply Filter
        </button>
      </div>
    </div>
  );
};
