
import React, { useState } from 'react';
import { ChevronDown } from 'lucide-react';

interface CollapsibleContainerProps {
  title: string;
  subtitle: string;
  children: React.ReactNode;
  icon?: React.ReactNode;
  defaultOpen?: boolean;
  headerAction?: React.ReactNode;
}

export const CollapsibleContainer: React.FC<CollapsibleContainerProps> = ({ 
  title, 
  subtitle, 
  children,
  icon,
  defaultOpen = true,
  headerAction
}) => {
  const [isOpen, setIsOpen] = useState(defaultOpen);

  return (
    <div className={`w-full bg-white rounded-[24px] shadow-sm border transition-all duration-500 overflow-hidden ${isOpen ? 'border-slate-100 shadow-md mb-4' : 'border-slate-50 opacity-95 mb-1.5'}`}>
      <div 
        className={`flex items-center justify-between p-4 cursor-pointer select-none transition-all duration-300 group ${isOpen ? 'bg-white border-b border-slate-50' : 'bg-[#fcfcfc] hover:bg-slate-50'}`}
        onClick={() => setIsOpen(!isOpen)}
        role="button"
        aria-expanded={isOpen}
      >
        <div className="flex items-center gap-3">
          {icon && (
            <div className={`w-8 h-8 rounded-[12px] flex items-center justify-center transition-all duration-500 ${isOpen ? 'bg-black text-white' : 'bg-slate-50 text-slate-300'}`}>
              {React.isValidElement(icon) 
                ? React.cloneElement(icon as React.ReactElement<any>, { size: 14 })
                : icon}
            </div>
          )}
          <div className="text-left">
            <h2 className={`text-[11px] font-bold tracking-tight uppercase leading-none mb-0.5 transition-colors ${isOpen ? 'text-black' : 'text-slate-400'}`}>
              {title}
            </h2>
            <p className="text-[7.5px] font-semibold tracking-widest text-slate-300 uppercase leading-none">
              {isOpen ? subtitle : 'Minimized'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5" onClick={e => e.stopPropagation()}>
          {headerAction}
          <div 
            onClick={() => setIsOpen(!isOpen)}
            className={`p-1 rounded-lg transition-all duration-500 border ${isOpen ? 'rotate-180 bg-[#f9f9f9] border-slate-100 text-black' : 'rotate-0 bg-white border-transparent text-slate-300 group-hover:text-black'}`}
          >
            <ChevronDown size={10} strokeWidth={3} />
          </div>
        </div>
      </div>

      <div 
        className={`grid transition-all duration-500 ease-[cubic-bezier(0.4,0,0.2,1)] ${
          isOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0 pointer-events-none'
        }`}
      >
        <div className="overflow-hidden">
          <div className="p-5 md:p-6 origin-top animate-in fade-in zoom-in-95 duration-500">
            {children}
          </div>
        </div>
      </div>
    </div>
  );
};