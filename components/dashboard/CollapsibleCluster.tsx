
import React, { useState } from 'react';
import { ChevronDown } from 'lucide-react';

interface CollapsibleClusterProps {
  title: string;
  children: React.ReactNode;
  defaultOpen?: boolean;
}

export const CollapsibleCluster: React.FC<CollapsibleClusterProps> = ({ 
  title, 
  children, 
  defaultOpen = true 
}) => {
  const [isOpen, setIsOpen] = useState(defaultOpen);

  return (
    <div className="space-y-4">
      <button 
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex items-center gap-4 group focus:outline-none select-none py-1"
        aria-expanded={isOpen}
      >
        <h4 className={`text-[9px] font-normal flex-shrink-0 transition-colors duration-300 ${isOpen ? 'text-indigo-500' : 'text-slate-400'}`}>
          {title}
        </h4>
        <div className={`h-px flex-1 transition-all duration-500 ${isOpen ? 'bg-indigo-100' : 'bg-slate-100 group-hover:bg-slate-200'}`}></div>
        <div className={`w-6 h-6 rounded-lg transition-all duration-500 flex items-center justify-center border ${isOpen ? 'rotate-0 bg-white border-indigo-100 text-indigo-500 shadow-sm' : '-rotate-90 bg-slate-50 border-slate-100 text-slate-300 group-hover:text-slate-500'}`}>
          <ChevronDown size={12} strokeWidth={3} />
        </div>
      </button>

      <div className={`grid transition-all duration-500 ease-[cubic-bezier(0.4,0,0.2,1)] ${
        isOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0 pointer-events-none'
      }`}>
        <div className="overflow-hidden">
          <div className="w-full pt-2 pb-4 origin-top animate-in fade-in duration-500">
            {children}
          </div>
        </div>
      </div>
    </div>
  );
};
