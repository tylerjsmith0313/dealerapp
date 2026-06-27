import React from 'react';

interface PersonaAttributesProps {
  isEditing: boolean;
  demeanor: string;
  pace: string;
  onDemeanorChange: (val: string) => void;
  onPaceChange: (val: string) => void;
}

export const PersonaAttributes: React.FC<PersonaAttributesProps> = ({
  isEditing,
  demeanor,
  pace,
  onDemeanorChange,
  onPaceChange
}) => {
  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2 text-slate-400">
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-4 h-4">
          <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 6a3.75 3.75 0 1 1-7.5 0 3.75 3.75 0 0 1 7.5 0ZM4.501 20.118a7.5 7.5 0 0 1 14.998 0A17.933 17.933 0 0 1 12 21.75c-2.676 0-5.216-.584-7.499-1.632Z" />
        </svg>
        <h3 className="text-[11px] font-black uppercase tracking-widest">Persona Attributes</h3>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <AttributeBox 
          label="Demeanor" 
          value={demeanor} 
          isEditing={isEditing}
          onChange={onDemeanorChange}
          options={['Not set', 'Analytical', 'Driver', 'Amiable', 'Expressive']}
        />
        <AttributeBox 
          label="Pace" 
          value={pace} 
          isEditing={isEditing}
          onChange={onPaceChange}
          options={['Not set', 'Slow', 'Moderate', 'Fast']}
        />
      </div>
    </div>
  );
};

const AttributeBox: React.FC<{ 
  label: string; 
  value: string; 
  isEditing: boolean; 
  onChange: (v: string) => void;
  options: string[];
}> = ({ label, value, isEditing, onChange, options }) => (
  <div className="bg-slate-50/50 border border-slate-100 rounded-3xl p-6 flex flex-col items-center justify-center text-center group hover:bg-white hover:border-indigo-100 transition-all duration-300">
    <span className="text-[9px] font-black text-slate-300 uppercase tracking-widest mb-2">{label}</span>
    {isEditing ? (
      <select 
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full bg-white border border-slate-100 rounded-xl px-4 py-2 text-[10px] font-black text-slate-800 uppercase tracking-widest focus:outline-none focus:ring-2 focus:ring-indigo-500/10 appearance-none cursor-pointer text-center"
      >
        {options.map(opt => <option key={opt} value={opt}>{opt}</option>)}
      </select>
    ) : (
      <span className="text-xs font-black text-slate-800 uppercase tracking-widest">{value}</span>
    )}
  </div>
);