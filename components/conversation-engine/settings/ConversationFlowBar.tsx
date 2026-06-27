import React from 'react';

interface ConversationFlowBarProps {
  percentage: number;
}

export const ConversationFlowBar: React.FC<ConversationFlowBarProps> = ({ percentage }) => {
  return (
    <section>
      <div className="flex justify-between items-center mb-6">
        <h3 className="text-[10px] font-black text-slate-300 uppercase tracking-[0.3em]">Conversation Flow</h3>
        <span className="text-[10px] font-black text-indigo-600 bg-indigo-50 px-2.5 py-1 rounded-lg">{percentage}% Activity</span>
      </div>
      <div className="relative h-2 bg-slate-100 rounded-full overflow-hidden">
        <div className="absolute inset-y-0 left-0 bg-indigo-600 rounded-full transition-all duration-1000" style={{ width: `${percentage}%` }}></div>
      </div>
      <div className="flex justify-between mt-2">
        <span className="text-[8px] font-black text-slate-300 uppercase tracking-widest">Minimal</span>
        <span className="text-[8px] font-black text-slate-300 uppercase tracking-widest">Aggressive</span>
      </div>
    </section>
  );
};