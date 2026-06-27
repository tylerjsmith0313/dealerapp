import React, { useState, useEffect } from 'react';
import { ResearchEntry } from './ResearchLogItem';

interface ResearchLogModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (entry: Partial<ResearchEntry>) => void;
  initialData?: ResearchEntry | null;
}

export const ResearchLogModal: React.FC<ResearchLogModalProps> = ({ isOpen, onClose, onSave, initialData }) => {
  const [formData, setFormData] = useState<Partial<ResearchEntry>>({
    name: '',
    type: 'Manual Entry',
    status: 'Verified',
    url: '',
    details: ''
  });

  useEffect(() => {
    if (initialData) {
      setFormData(initialData);
    } else {
      setFormData({
        name: '',
        type: 'Manual Entry',
        status: 'Verified',
        url: '',
        details: ''
      });
    }
  }, [initialData, isOpen]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[150] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm animate-in fade-in duration-300" onClick={onClose} />
      
      <div className="relative bg-white rounded-[32px] shadow-2xl w-full max-w-lg p-8 border border-white animate-in zoom-in-95 duration-300">
        <div className="flex justify-between items-center mb-8">
          <h2 className="text-sm font-black text-slate-800 uppercase tracking-[0.2em]">
            {initialData ? 'Edit Research' : 'Add Research'}
          </h2>
          <button onClick={onClose} className="p-1.5 bg-slate-50 hover:bg-slate-100 rounded-lg text-slate-300 hover:text-slate-500 border border-slate-100 transition-all">
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={3} stroke="currentColor" className="w-3.5 h-3.5">
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className="space-y-6">
          <div>
            <label className="block text-[9px] font-black text-slate-400 uppercase tracking-widest mb-2 ml-1">Source Name</label>
            <input 
              type="text"
              placeholder="e.g., LinkedIn Profile, Press Release"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className="w-full px-5 py-3 bg-slate-50/50 border border-slate-100 rounded-xl text-[11px] font-bold text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500/10 focus:bg-white transition-all"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-[9px] font-black text-slate-400 uppercase tracking-widest mb-2 ml-1">Source Type</label>
              <select 
                value={formData.type}
                onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                className="w-full px-5 py-3 bg-slate-50/50 border border-slate-100 rounded-xl text-[11px] font-bold text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500/10 focus:bg-white transition-all appearance-none cursor-pointer"
              >
                <option>Manual Entry</option>
                <option>Automated Scan</option>
                <option>Social Node</option>
              </select>
            </div>
            <div>
              <label className="block text-[9px] font-black text-slate-400 uppercase tracking-widest mb-2 ml-1">Status</label>
              <select 
                value={formData.status}
                onChange={(e) => setFormData({ ...formData, status: e.target.value as any })}
                className="w-full px-5 py-3 bg-slate-50/50 border border-slate-100 rounded-xl text-[11px] font-bold text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500/10 focus:bg-white transition-all appearance-none cursor-pointer"
              >
                <option value="Verified">Verified</option>
                <option value="Unverified">Unverified</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-[9px] font-black text-slate-400 uppercase tracking-widest mb-2 ml-1">Source URL (optional)</label>
            <input 
              type="text"
              placeholder="https://..."
              value={formData.url}
              onChange={(e) => setFormData({ ...formData, url: e.target.value })}
              className="w-full px-5 py-3 bg-slate-50/50 border border-slate-100 rounded-xl text-[11px] font-bold text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500/10 focus:bg-white transition-all"
            />
          </div>

          <div>
            <label className="block text-[9px] font-black text-slate-400 uppercase tracking-widest mb-2 ml-1">Details</label>
            <textarea 
              placeholder="What did you learn from this source?"
              value={formData.details}
              onChange={(e) => setFormData({ ...formData, details: e.target.value })}
              className="w-full h-24 px-5 py-3 bg-slate-50/50 border border-slate-100 rounded-xl text-[11px] font-bold text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500/10 focus:bg-white transition-all resize-none"
            />
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-slate-50">
            <button 
              onClick={onClose}
              className="px-6 py-2.5 bg-white border border-slate-200 rounded-xl text-[10px] font-black text-slate-500 uppercase tracking-widest hover:bg-slate-50 transition-all active:scale-95"
            >
              Cancel
            </button>
            <button 
              onClick={() => onSave(formData)}
              disabled={!formData.name}
              className={`px-8 py-2.5 rounded-xl text-[10px] font-black text-white uppercase tracking-widest transition-all active:scale-95 shadow-lg ${
                formData.name ? 'bg-slate-900 hover:bg-black shadow-slate-200' : 'bg-slate-300 cursor-not-allowed'
              }`}
            >
              {initialData ? 'Update' : 'Add'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};