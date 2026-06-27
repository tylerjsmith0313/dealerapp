import React from 'react';

interface SettingsActionsProps {
  onCancel: () => void;
  onApply: () => void;
}

export const SettingsActions: React.FC<SettingsActionsProps> = ({ onCancel, onApply }) => {
  return (
    <div className="p-6 bg-slate-50/50 border-t border-slate-50 flex gap-4">
      <button 
        onClick={onCancel}
        className="flex-1 py-3 bg-white border border-slate-100 rounded-2xl text-[10px] font-black text-slate-800 uppercase tracking-widest hover:bg-slate-100 transition-all active:scale-95"
      >
        Cancel
      </button>
      <button 
        onClick={onApply}
        className="flex-1 py-3 bg-indigo-600 text-white rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-indigo-700 shadow-lg shadow-indigo-100 transition-all active:scale-95"
      >
        Apply Logic
      </button>
    </div>
  );
};