import React, { useState } from 'react';
import { TimelineItem, TimelineEntry } from './TimelineItem';
import { ActivityTrackerModal } from './ActivityTrackerModal';

interface SummaryTabProps {
  timeline: TimelineEntry[];
  onAddActivity: (entry: Omit<TimelineEntry, 'id' | 'timestamp'>) => void;
}

export const SummaryTab: React.FC<SummaryTabProps> = ({ timeline, onAddActivity }) => {
  const [isTrackerOpen, setIsTrackerOpen] = useState(false);

  const handleSaveActivity = (data: any) => {
    onAddActivity({
      type: data.type,
      title: `${data.type} Recorded`,
      description: data.outcome
    });
  };

  return (
    <div className="animate-in fade-in slide-in-from-right-4 duration-500 pb-12">
      <div className="flex justify-between items-center mb-8 bg-slate-50/50 border border-slate-100 p-6 rounded-[32px]">
        <div className="flex items-center gap-4">
          <div className="w-10 h-10 bg-white border border-slate-100 rounded-xl flex items-center justify-center text-slate-400">
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-5 h-5">
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
            </svg>
          </div>
          <div>
            <h3 className="text-sm font-black text-slate-900 uppercase tracking-[0.2em] leading-none mb-1">Interaction Timeline</h3>
            <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">{timeline.length} {timeline.length === 1 ? 'activity' : 'activities'}</p>
          </div>
        </div>
        
        <button 
          onClick={() => setIsTrackerOpen(true)}
          className="flex items-center gap-2 px-6 py-2.5 bg-indigo-50 border border-indigo-100 hover:bg-indigo-100 text-indigo-600 rounded-xl transition-all active:scale-95 group shadow-sm"
        >
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={3} stroke="currentColor" className="w-4 h-4 group-hover:rotate-90 transition-transform">
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
          </svg>
          <span className="text-[10px] font-black uppercase tracking-widest">Track</span>
        </button>
      </div>

      <div className="px-2">
        {timeline.map((entry, idx) => (
          <TimelineItem 
            key={entry.id} 
            entry={entry} 
            isLast={idx === timeline.length - 1} 
          />
        ))}
      </div>

      <ActivityTrackerModal 
        isOpen={isTrackerOpen}
        onClose={() => setIsTrackerOpen(false)}
        onSave={handleSaveActivity}
      />
    </div>
  );
};