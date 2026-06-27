
import React from 'react';
import { Building2, ArrowRight } from 'lucide-react';

interface EnterpriseCardProps {
  onClick: () => void;
}

export const EnterpriseCard: React.FC<EnterpriseCardProps> = ({ onClick }) => {
  return (
    <button 
      onClick={onClick}
      className="w-full group relative bg-white p-5 rounded-[24px] border border-slate-100 shadow-sm hover:shadow-xl hover:shadow-black/5 hover:-translate-y-1 transition-all duration-500 text-left overflow-hidden"
    >
      <div className="absolute top-0 right-0 w-32 h-32 bg-yellow-500/5 rounded-full -mr-16 -mt-16 blur-3xl group-hover:bg-yellow-500/10 transition-colors duration-700"></div>
      
      <div className="relative flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 bg-yellow-50 rounded-2xl flex items-center justify-center group-hover:scale-110 group-hover:rotate-3 transition-all duration-500 shadow-sm">
            <Building2 className="w-6 h-6 text-yellow-600" />
          </div>
          <div>
            <h3 className="text-xs font-bold text-black">Enterprise Hub</h3>
            <p className="text-[9px] font-semibold text-slate-400 mt-0.5">Multi-Location Management</p>
          </div>
        </div>
        <div className="w-8 h-8 rounded-full bg-slate-50 flex items-center justify-center group-hover:bg-black group-hover:text-white transition-all duration-500">
          <ArrowRight className="w-4 h-4" />
        </div>
      </div>
    </button>
  );
};
