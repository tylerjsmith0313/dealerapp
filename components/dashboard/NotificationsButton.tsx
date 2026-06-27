
import React from 'react';

interface NotificationsButtonProps {
  onClick: () => void;
  count?: number;
}

export const NotificationsButton: React.FC<NotificationsButtonProps> = ({ onClick, count = 0 }) => {
  return (
    <button 
      onClick={onClick}
      className="p-3 bg-white border border-slate-100 rounded-2xl shadow-sm hover:shadow-md hover:border-indigo-100 text-slate-400 hover:text-indigo-500 transition-all active:scale-95 group relative"
      title="System Notifications"
    >
      <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-5 h-5 transition-transform group-hover:rotate-12">
        <path strokeLinecap="round" strokeLinejoin="round" d="M14.857 17.082a23.848 23.848 0 0 0 5.454-1.31A8.967 8.967 0 0 1 18 9.75V9A6 6 0 0 0 6 9v.75a8.967 8.967 0 0 1-2.312 6.022c1.733.64 3.56 1.085 5.455 1.31m5.714 0a24.255 24.255 0 0 1-5.714 0m5.714 0a3 3 0 1 1-5.714 0" />
      </svg>
      {count > 0 && (
        <span className="absolute top-2.5 right-2.5 w-2 h-2 bg-rose-500 rounded-full border-2 border-white shadow-[0_0_8px_rgba(244,63,94,0.4)] animate-pulse"></span>
      )}
    </button>
  );
};
