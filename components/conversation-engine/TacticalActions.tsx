import React from 'react';

export const TacticalActions: React.FC = () => {
  const actions = [
    { label: 'Send Case Study', icon: <FileIcon /> },
    { label: 'Propose Discovery Call', icon: <CalendarIcon /> },
    { label: 'Send Custom Gift', icon: <GiftIcon /> },
  ];

  return (
    <div className="bg-white border border-slate-100 rounded-[32px] p-6 shadow-sm">
      <h3 className="text-[10px] font-black text-slate-300 uppercase tracking-[0.2em] mb-6 border-b border-slate-50 pb-4">Tactical Actions</h3>
      
      <div className="space-y-3">
        {actions.map((action, idx) => (
          <button 
            key={idx}
            className="w-full flex items-center gap-4 p-4 bg-slate-50 hover:bg-slate-100 rounded-2xl transition-all group border border-transparent hover:border-slate-100"
          >
            <div className="text-slate-300 group-hover:text-indigo-500 transition-colors">
              {action.icon}
            </div>
            <span className="text-[10px] font-black text-slate-800 uppercase tracking-widest">{action.label}</span>
          </button>
        ))}
      </div>
    </div>
  );
};

const FileIcon = () => <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}><path d="M19.5 14.25v-2.625a3.375 3.375 0 0 0-3.375-3.375h-1.5A1.125 1.125 0 0 1 13.5 7.125v-1.5a3.375 3.375 0 0 0-3.375-3.375H8.25m2.25 0H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 0 0-9-9Z" /></svg>;
const CalendarIcon = () => <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}><path d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 0 1 2.25-2.25h13.5A2.25 2.25 0 0 1 21 7.5v11.25m-18 0A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75m-18 0v-7.5A2.25 2.25 0 0 1 5.25 9h13.5A2.25 2.25 0 0 1 21 11.25v7.5" /></svg>;
const GiftIcon = () => <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}><path d="M21 8.25h-18v-2.25a1.125 1.125 0 0 1 1.125-1.125h4.144a1.125 1.125 0 0 1 .796.33l1.183 1.183h2.32l1.183-1.183a1.125 1.125 0 0 1 .796-.33h4.144c.621 0 1.125.504 1.125 1.125v2.25Z" /><path d="M3 8.25v11.625A1.125 1.125 0 0 0 4.125 21h15.75A1.125 1.125 0 0 0 21 19.875V8.25" /><path d="M12 21V8.25" /><path d="M3 13.5h18" /></svg>;