
import React from 'react';

export type PipelineStatus = 'ALL' | 'OPEN' | 'CLOSED' | 'CLOSED-WON' | 'CLOSED-LOST';

interface FilterTabsProps {
  activeStatus: PipelineStatus;
  onStatusChange: (status: PipelineStatus) => void;
}

export const FilterTabs: React.FC<FilterTabsProps> = ({ activeStatus, onStatusChange }) => {
  const isClosed = activeStatus.startsWith('CLOSED');

  return (
    <div className="flex flex-col gap-4 mb-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex bg-slate-100/50 p-1.5 rounded-2xl border border-slate-100">
          {(['ALL', 'OPEN', 'CLOSED'] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => onStatusChange(tab === 'CLOSED' ? 'CLOSED-WON' : tab)}
              className={`px-6 py-2 text-[10px] font-black rounded-xl transition-all duration-300 uppercase tracking-widest ${
                (tab === 'ALL' && activeStatus === 'ALL') || 
                (tab === 'OPEN' && activeStatus === 'OPEN') ||
                (tab === 'CLOSED' && isClosed)
                  ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-100' 
                  : 'text-slate-400 hover:text-slate-600'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        {/* Nested filters for Closed status */}
        {isClosed && (
          <div className="flex bg-emerald-50/50 p-1 rounded-xl border border-emerald-100 animate-in slide-in-from-left-2 duration-300">
            {(['CLOSED-WON', 'CLOSED-LOST'] as const).map((subTab) => (
              <button
                key={subTab}
                onClick={() => onStatusChange(subTab)}
                className={`px-4 py-1.5 text-[9px] font-black rounded-lg transition-all uppercase tracking-widest ${
                  activeStatus === subTab 
                    ? 'bg-emerald-600 text-white shadow-sm' 
                    : 'text-emerald-600/60 hover:text-emerald-600'
                }`}
              >
                {subTab.replace('CLOSED-', '')}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
