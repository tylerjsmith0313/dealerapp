import React from 'react';

interface BudgetSliderProps {
  value: number;
  onChange: (val: number) => void;
}

export const BudgetSlider: React.FC<BudgetSliderProps> = ({ value, onChange }) => {
  return (
    <div className="bg-white border border-slate-100 rounded-[42px] p-10 shadow-sm mt-8">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-10 gap-4">
        <div>
          <h4 className="text-[13px] font-normal text-black tracking-widest mb-1">Automation Budget Limit</h4>
          <p className="text-[10px] font-normal text-slate-400">Max spend Thorne can approve for gifts/mailers.</p>
        </div>
        <div className="bg-indigo-50 border border-indigo-100 px-8 py-3 rounded-2xl min-w-[120px] flex items-center justify-center">
          <span className="text-2xl font-normal text-indigo-600 tracking-tighter">${value}</span>
        </div>
      </div>

      <div className="relative pt-6 pb-2">
        <input 
          type="range"
          min="10"
          max="500"
          step="10"
          value={value}
          onChange={(e) => onChange(parseInt(e.target.value))}
          className="w-full h-2 bg-slate-100 rounded-full appearance-none cursor-pointer accent-indigo-600 focus:outline-none transition-all"
        />
        <div className="flex justify-between mt-6 text-[9px] font-normal text-slate-300">
          <span>$10</span>
          <span>$500</span>
        </div>
      </div>
    </div>
  );
};