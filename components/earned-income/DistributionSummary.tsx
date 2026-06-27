
import React from 'react';

export const DistributionSummary: React.FC = () => {
  return (
    <div className="bg-white border border-slate-100 rounded-2xl p-6 h-full flex flex-col">
      <div className="flex items-center justify-between mb-8">
        <h3 className="text-[10px] font-black tracking-widest text-slate-400 uppercase">Distribution Summary</h3>
      </div>
      
      <div className="flex-1 flex items-end justify-around gap-4 pb-4 px-4 relative">
        {/* Y-Axis labels (Mock) */}
        <div className="absolute left-0 top-0 bottom-8 flex flex-col justify-between text-[8px] font-bold text-slate-300 pointer-events-none">
          <span>60000</span>
          <span>45000</span>
          <span>30000</span>
          <span>15000</span>
          <span>0</span>
        </div>

        {/* Bar 1 */}
        <div className="flex flex-col items-center gap-3 w-1/3 group">
          <div className="w-full bg-indigo-600 rounded-t-xl transition-all duration-500 hover:brightness-110" style={{ height: '160px' }}></div>
          <span className="text-[8px] font-black text-slate-400 uppercase">Earned (Closed)</span>
        </div>

        {/* Bar 2 */}
        <div className="flex flex-col items-center gap-3 w-1/3 group">
          <div className="w-full bg-slate-200 rounded-t-xl transition-all duration-500 hover:brightness-95" style={{ height: '40px' }}></div>
          <span className="text-[8px] font-black text-slate-400 uppercase">Open Pipeline</span>
        </div>
      </div>
    </div>
  );
};
