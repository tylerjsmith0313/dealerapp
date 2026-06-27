import React from 'react';
import { Trash2, GitMerge, Download, Share2 } from 'lucide-react';

interface ActionButtonsProps {
  onDelete?: () => void;
  onMerge?: () => void;
}

export const ActionButtons: React.FC<ActionButtonsProps> = ({ onDelete, onMerge }) => {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 p-8">
      <button className="flex flex-col items-center justify-center gap-3 py-6 bg-white border border-slate-100 rounded-3xl shadow-sm hover:shadow-md transition-all active:scale-95 group">
        <div className="text-slate-300 group-hover:text-indigo-500 transition-colors">
          <Download className="w-5 h-5" />
        </div>
        <span className="text-[10px] font-black text-slate-800 uppercase tracking-widest">Download VCF</span>
      </button>

      <button className="flex flex-col items-center justify-center gap-3 py-6 bg-white border border-slate-100 rounded-3xl shadow-sm hover:shadow-md transition-all active:scale-95 group">
        <div className="text-slate-300 group-hover:text-indigo-500 transition-colors">
          <Share2 className="w-5 h-5" />
        </div>
        <span className="text-[10px] font-black text-slate-800 uppercase tracking-widest">Share Profile</span>
      </button>

      <button 
        onClick={onMerge}
        className="flex flex-col items-center justify-center gap-3 py-6 bg-white border border-slate-100 rounded-3xl shadow-sm hover:shadow-md transition-all active:scale-95 group"
      >
        <div className="text-slate-300 group-hover:text-amber-500 transition-colors">
          <GitMerge className="w-5 h-5" />
        </div>
        <span className="text-[10px] font-black text-slate-800 uppercase tracking-widest">Merge Node</span>
      </button>

      <button 
        onClick={onDelete}
        className="flex flex-col items-center justify-center gap-3 py-6 bg-white border border-slate-100 rounded-3xl shadow-sm hover:shadow-md transition-all active:scale-95 group"
      >
        <div className="text-slate-300 group-hover:text-rose-500 transition-colors">
          <Trash2 className="w-5 h-5" />
        </div>
        <span className="text-[10px] font-black text-slate-800 uppercase tracking-widest">Delete Node</span>
      </button>
    </div>
  );
};
