import React from 'react';

interface SidebarItemProps {
  label: string;
  icon: React.ReactNode;
  isActive?: boolean;
  onClick?: () => void;
}

export const SidebarItem: React.FC<SidebarItemProps> = ({ label, icon, isActive, onClick }) => {
  return (
    <button 
      onClick={onClick}
      className={`w-full flex items-center gap-3.5 px-4 py-2.5 rounded-xl transition-all duration-200 group ${
        isActive 
          ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-200/50 scale-[1.02]' 
          : 'text-slate-400 hover:bg-slate-100 hover:text-slate-600'
      }`}
    >
      <div className={`transition-transform duration-200 group-hover:scale-110 flex-shrink-0 ${isActive ? 'text-white' : 'text-slate-300'}`}>
        {React.cloneElement(icon as React.ReactElement<any>, { className: "w-4 h-4" })}
      </div>
      <span className={`text-[10px] font-normal leading-none transition-colors ${isActive ? 'text-white' : 'text-inherit'}`}>
        {label}
      </span>
      {isActive && (
        <div className="ml-auto w-1.5 h-1.5 bg-white rounded-full shadow-[0_0_8px_rgba(255,255,255,0.8)]"></div>
      )}
    </button>
  );
};