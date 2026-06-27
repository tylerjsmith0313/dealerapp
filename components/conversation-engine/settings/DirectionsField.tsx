import React from 'react';

interface DirectionsFieldProps {
  value: string;
  onChange: (value: string) => void;
}

export const DirectionsField: React.FC<DirectionsFieldProps> = ({ value, onChange }) => {
  return (
    <div>
      <label className="block text-[10px] font-black text-slate-300 uppercase tracking-[0.3em] mb-3">Directions</label>
      <textarea 
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Input high-level behavioral constraints or node-specific instructions..."
        className="w-full h-24 p-5 bg-slate-50/50 border border-slate-100 rounded-3xl text-[11px] font-bold text-slate-700 placeholder-slate-300 focus:outline-none focus:ring-4 focus:ring-indigo-500/5 focus:bg-white transition-all resize-none custom-scrollbar"
      />
    </div>
  );
};