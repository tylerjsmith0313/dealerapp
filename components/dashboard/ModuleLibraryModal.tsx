
import React from 'react';
import { LayoutGrid, MessageSquare, Calendar, BarChart3, Plus, X } from 'lucide-react';

export type DashboardModuleType = 'NETWORK_MATRIX' | 'CONVERSATION_STREAM' | 'SCHEDULE_PULSE' | 'REVENUE_ANALYTICS';

interface ModuleLibraryModalProps {
  onClose: () => void;
  onAdd: (type: DashboardModuleType) => void;
}

export const ModuleLibraryModal: React.FC<ModuleLibraryModalProps> = ({ onClose, onAdd }) => {
  const availableModules = [
    {
      id: 'NETWORK_MATRIX',
      name: 'Network Data Matrix',
      description: 'High-density relational table for identity nodes and contact metadata.',
      icon: <LayoutGrid className="w-5 h-5" />,
      color: 'bg-indigo-50 text-indigo-600'
    },
    {
      id: 'CONVERSATION_STREAM',
      name: 'Conversation Stream',
      description: 'Real-time monitoring of active engagement threads across all channels.',
      icon: <MessageSquare className="w-5 h-5" />,
      color: 'bg-violet-50 text-violet-600'
    },
    {
      id: 'SCHEDULE_PULSE',
      name: 'Schedule Pulse',
      description: 'Compact temporal overview of booking windows and upcoming events.',
      icon: <Calendar className="w-5 h-5" />,
      color: 'bg-emerald-50 text-emerald-600'
    },
    {
      id: 'REVENUE_ANALYTICS',
      name: 'Revenue Analytics',
      description: 'Dynamic visualization of yield velocity and pipeline probability.',
      icon: <BarChart3 className="w-5 h-5" />,
      color: 'bg-amber-50 text-amber-600'
    }
  ];

  return (
    <div className="fixed inset-0 z-[250] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-md animate-in fade-in duration-300" onClick={onClose} />
      
      <div className="relative bg-white rounded-[42px] shadow-2xl w-full max-w-xl overflow-hidden animate-in zoom-in-95 duration-500 border border-white">
        <div className="p-8 pb-6 border-b border-slate-50 bg-slate-50/30 flex justify-between items-center">
          <div>
            <h2 className="text-xl font-black text-slate-900 tracking-tight uppercase leading-none mb-1">Module Library</h2>
            <p className="text-[10px] font-black text-indigo-500 uppercase tracking-widest">Select Intelligence Stream to Pin</p>
          </div>
          <button onClick={onClose} className="p-2 text-slate-300 hover:text-slate-500 transition-colors bg-slate-50 rounded-xl border border-slate-100">
            <X size={20} strokeWidth={3} />
          </button>
        </div>

        <div className="p-8 grid grid-cols-1 gap-4 max-h-[60vh] overflow-y-auto custom-scrollbar">
          {availableModules.map((mod) => (
            <button
              key={mod.id}
              onClick={() => onAdd(mod.id as DashboardModuleType)}
              className="group w-full flex items-center gap-5 p-6 bg-white border border-slate-100 rounded-[28px] hover:border-indigo-100 hover:shadow-xl hover:shadow-indigo-500/5 transition-all text-left"
            >
              <div className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-transform group-hover:scale-110 ${mod.color}`}>
                {mod.icon}
              </div>
              <div className="flex-1">
                <h4 className="text-[12px] font-black text-slate-800 uppercase tracking-widest mb-1">{mod.name}</h4>
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest leading-tight">{mod.description}</p>
              </div>
              <div className="w-8 h-8 rounded-full bg-slate-50 flex items-center justify-center text-slate-300 group-hover:bg-indigo-600 group-hover:text-white transition-all shadow-sm">
                <Plus className="w-4 h-4" strokeWidth={3} />
              </div>
            </button>
          ))}
        </div>

        <div className="p-8 pt-4 flex justify-center">
          <p className="text-[8px] font-black text-slate-300 uppercase tracking-[0.4em]">PIN LIMIT: 12 MODULES PER INSTANCE</p>
        </div>
      </div>
    </div>
  );
};
