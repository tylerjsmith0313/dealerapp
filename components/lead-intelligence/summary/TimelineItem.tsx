import React, { useState } from 'react';

export interface TimelineEntry {
  id: string;
  type: 'CREATED' | 'EMAIL' | 'CALL' | 'MEETING' | 'GIFT';
  title: string;
  description: string;
  timestamp: string;
}

interface TimelineItemProps {
  entry: TimelineEntry;
  isLast: boolean;
}

export const TimelineItem: React.FC<TimelineItemProps> = ({ entry, isLast }) => {
  const [isOpen, setIsOpen] = useState(false);

  const getIcon = () => {
    switch (entry.type) {
      case 'CREATED':
        return (
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-3.5 h-3.5">
            <path strokeLinecap="round" strokeLinejoin="round" d="M18 7.5v3m0 0v3m0-3h3m-3 0h-3m-2.25-4.125a3.375 3.375 0 1 1-6.75 0 3.375 3.375 0 0 1 6.75 0ZM3 19.235v-.11a6.375 6.375 0 0 1 12.75 0v.109A12.318 12.318 0 0 1 9.374 21c-2.331 0-4.512-.645-6.374-1.766Z" />
          </svg>
        );
      case 'EMAIL':
        return (
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-3.5 h-3.5">
            <path strokeLinecap="round" strokeLinejoin="round" d="M21.75 6.75v10.5a2.25 2.25 0 0 1-2.25 2.25h-15a2.25 2.25 0 0 1-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0 0 19.5 4.5h-15a2.25 2.25 0 0 0-2.25 2.25m19.5 0v.243a2.25 2.25 0 0 1-1.07 1.916l-7.5 4.615a2.25 2.25 0 0 1-2.36 0L3.32 8.91a2.25 2.25 0 0 1-1.07-1.916V6.75" />
          </svg>
        );
      case 'CALL':
        return (
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-3.5 h-3.5">
            <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 6.75c0 8.284 6.716 15 15 15h2.25a2.25 2.25 0 0 0 2.25-2.25v-1.372c0-.516-.351-.966-.852-1.091l-4.423-1.106c-.44-.11-.902.055-1.173.417l-.97 1.293c-.282.376-.769.542-1.21.38a12.035 12.035 0 0 1-7.143-7.143c-.162-.441.004-.928.38-1.21l1.293-.97c.363-.271.527-.734.417-1.173L6.963 3.102a1.125 1.125 0 0 0-1.091-.852H4.5A2.25 2.25 0 0 0 2.25 4.5v2.25Z" />
          </svg>
        );
      case 'MEETING':
        return (
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-3.5 h-3.5">
            <path strokeLinecap="round" strokeLinejoin="round" d="M18 18.72a9.094 9.094 0 0 0 3.741-.479 3 3 0 0 0-4.682-2.72m.94 3.198.001.031c0 .225-.012.447-.037.666A11.944 11.944 0 0 1 12 21c-2.17 0-4.207-.576-5.963-1.584A6.062 6.062 0 0 1 6 18.719m12 0a5.971 5.971 0 0 0-.941-3.197m0 0A5.995 5.995 0 0 0 12 12.75a5.995 5.995 0 0 0-5.058 2.772m0 0a3 3 0 0 0-4.681 2.72 8.986 8.986 0 0 0 3.74.477m.94-3.197a5.971 5.971 0 0 0-.94-3.197M15 6.75a3 3 0 1 1-6 0 3 3 0 0 1 6 0Zm6 3a2.25 2.25 0 1 1-4.5 0 2.25 2.25 0 0 1 4.5 0Zm-13.5 0a2.25 2.25 0 1 1-4.5 0 2.25 2.25 0 0 1 4.5 0Z" />
          </svg>
        );
      case 'GIFT':
        return (
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-3.5 h-3.5">
            <path strokeLinecap="round" strokeLinejoin="round" d="M21 8.25h-18v-2.25a1.125 1.125 0 0 1 1.125-1.125h4.144a1.125 1.125 0 0 1 .796.33l1.183 1.183h2.32l1.183-1.183a1.125 1.125 0 0 1 .796-.33h4.144c.621 0 1.125.504 1.125 1.125v2.25Z" />
            <path strokeLinecap="round" strokeLinejoin="round" d="M3 8.25v11.625A1.125 1.125 0 0 0 4.125 21h15.75A1.125 1.125 0 0 0 21 19.875V8.25M12 21V8.25M3 13.5h18" />
          </svg>
        );
      default:
        return (
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-3.5 h-3.5">
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
          </svg>
        );
    }
  };

  const parseDateTime = (ts: string) => {
    try {
      const d = new Date(ts);
      if (!isNaN(d.getTime())) {
        return {
          date: d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
          time: d.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true })
        };
      }
    } catch (e) {
      // ignore parsing error, fallback to string split
    }

    if (ts.includes(',')) {
      const parts = ts.split(',');
      return {
        date: parts[0].trim(),
        time: parts[1] ? parts[1].trim() : 'N/A'
      };
    }

    return {
      date: ts,
      time: 'N/A'
    };
  };

  const { date, time } = parseDateTime(entry.timestamp);

  const getTypeStyle = () => {
    switch (entry.type) {
      case 'CREATED':
        return 'bg-emerald-50 text-emerald-700 border-emerald-100';
      case 'EMAIL':
        return 'bg-blue-50 text-blue-700 border-blue-100';
      case 'CALL':
        return 'bg-violet-50 text-violet-700 border-violet-100';
      case 'MEETING':
        return 'bg-amber-50 text-amber-700 border-amber-100';
      case 'GIFT':
        return 'bg-rose-50 text-rose-700 border-rose-100';
      default:
        return 'bg-slate-50 text-slate-700 border-slate-100';
    }
  };

  return (
    <div className="relative pl-12 pb-8">
      {/* Connector Line */}
      {!isLast && (
        <div className="absolute left-[21px] top-10 bottom-0 w-px bg-slate-100"></div>
      )}

      {/* Timeline Node */}
      <button 
        onClick={() => setIsOpen(!isOpen)}
        className="absolute left-1 top-0 w-10 h-10 bg-white border border-slate-100 rounded-xl flex items-center justify-center text-slate-400 hover:text-indigo-600 hover:border-indigo-100 transition-all shadow-sm z-10 active:scale-95"
      >
        {getIcon()}
      </button>

      {/* Timeline Card */}
      <div 
        onClick={() => setIsOpen(!isOpen)}
        className={`bg-white border text-left rounded-2xl p-5 cursor-pointer transition-all duration-300 shadow-sm ${
          isOpen ? 'border-indigo-100 ring-2 ring-indigo-500/5 bg-indigo-50/5' : 'border-slate-50 hover:border-indigo-50'
        }`}
      >
        <div className="flex justify-between items-start gap-4">
          <div className="min-w-0">
            <h4 className="text-[11px] font-black text-slate-800 uppercase tracking-tight flex items-center gap-2">
              {entry.title}
            </h4>
            <p className="text-[10px] font-medium text-slate-400 truncate mt-1">
              {entry.description}
            </p>
          </div>
          <div className="flex items-center gap-2.5">
            <span className="text-[9px] font-mono font-bold text-slate-400 uppercase tracking-widest bg-slate-50 border border-slate-100 px-2 py-0.5 rounded-md">
              {date}
            </span>
            <svg 
              xmlns="http://www.w3.org/2000/svg" 
              fill="none" 
              viewBox="0 0 24 24" 
              strokeWidth={3} 
              stroke="currentColor" 
              className={`w-3.5 h-3.5 text-slate-400 hover:text-slate-600 transition-transform duration-300 shrink-0 ${
                isOpen ? 'rotate-180 text-indigo-500' : 'rotate-0'
              }`}
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="m19.5 8.25-7.5 7.5-7.5-7.5" />
            </svg>
          </div>
        </div>

        {/* Drop Down Segment details */}
        <div className={`grid transition-all duration-300 ease-[cubic-bezier(0.4,0,0.2,1)] ${
          isOpen ? 'grid-rows-[1fr] opacity-100 mt-5 pt-5 border-t border-dashed border-slate-100' : 'grid-rows-[0fr] opacity-0 pointer-events-none h-0 overflow-hidden'
        }`}>
          <div className="overflow-hidden space-y-4">
            {/* Metadata Grid */}
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5 p-3.5 bg-slate-50/50 rounded-xl border border-slate-100">
                <span className="block text-[8px] font-black text-slate-400 uppercase tracking-wider mb-0.5">DATESTAMP</span>
                <span className="block text-[10px] font-mono font-bold text-slate-800 uppercase tracking-wide">
                  {date}
                </span>
              </div>
              <div className="space-y-1.5 p-3.5 bg-slate-50/50 rounded-xl border border-slate-100">
                <span className="block text-[8px] font-black text-slate-400 uppercase tracking-wider mb-0.5">TIMESTAMP</span>
                <span className="block text-[10px] font-mono font-bold text-slate-800 uppercase tracking-wide">
                  {time}
                </span>
              </div>
              <div className="space-y-1.5 p-3.5 bg-slate-50/50 rounded-xl border border-slate-100">
                <span className="block text-[8px] font-black text-slate-400 uppercase tracking-wider mb-0.5">ACTIVITY NODE TYPE</span>
                <span className={`inline-block text-[9px] font-black uppercase tracking-widest border px-2 py-0.5 rounded-full ${getTypeStyle()}`}>
                  {entry.type}
                </span>
              </div>
              <div className="space-y-1.5 p-3.5 bg-slate-50/50 rounded-xl border border-slate-100">
                <span className="block text-[8px] font-black text-slate-400 uppercase tracking-wider mb-0.5">STRATEGIC SOURCE</span>
                <span className="block text-[9px] font-black text-indigo-600 uppercase tracking-widest">
                  THORNE CORE ENGINE
                </span>
              </div>
            </div>

            {/* Notes Section */}
            <div className="p-4 bg-indigo-50/30 border border-indigo-100/30 rounded-xl space-y-2">
              <span className="block text-[8px] font-black text-slate-400 uppercase tracking-wider">ACTIVITY OUTCOME & NOTES</span>
              <p className="text-[10px] font-bold text-slate-600 leading-relaxed whitespace-pre-wrap">
                {entry.description}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
