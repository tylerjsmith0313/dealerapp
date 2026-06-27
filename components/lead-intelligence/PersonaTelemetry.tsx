
import React, { useState, useEffect } from 'react';

interface PersonaTelemetryProps {
  demeanor: string;
  pace: string;
  tags: string[];
  onUpdate: (fields: Record<string, any>) => void;
}

export const PersonaTelemetry: React.FC<PersonaTelemetryProps> = ({ demeanor, pace, tags, onUpdate }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [localDemeanor, setLocalDemeanor] = useState(demeanor);
  const [localPace, setLocalPace] = useState(pace);
  const [localTags, setLocalTags] = useState(tags.join(', '));

  useEffect(() => {
    if (!isEditing) {
      setLocalDemeanor(demeanor);
      setLocalPace(pace);
      setLocalTags(tags.join(', '));
    }
  }, [demeanor, pace, tags, isEditing]);

  const handleToggle = () => {
    if (isEditing) {
      onUpdate({
        demeanor: localDemeanor,
        pace: localPace,
        tags: localTags.split(',').map(t => t.trim()).filter(t => t !== '')
      });
    }
    setIsEditing(!isEditing);
  };

  const demeanorOptions = ['Analytical', 'Driver', 'Amiable', 'Expressive', 'Not set'];
  const paceOptions = ['Slow', 'Moderate', 'Fast', 'Not set'];

  return (
    <div className="bg-white border border-slate-100 rounded-[32px] p-8 shadow-sm group">
      <div className="flex justify-between items-start mb-8">
        <h3 className="text-[10px] font-black text-slate-800 uppercase tracking-[0.2em]">Persona Telemetry</h3>
        <button 
          onClick={handleToggle}
          className={`flex items-center gap-2 px-4 py-1.5 rounded-lg text-[9px] font-black uppercase tracking-widest transition-all ${
            isEditing 
            ? 'bg-indigo-600 text-white shadow-lg' 
            : 'border border-slate-100 text-slate-400 hover:bg-slate-50'
          }`}
        >
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-3 h-3">
            <path strokeLinecap="round" strokeLinejoin="round" d="m16.862 4.487 1.687-1.688a1.875 1.875 0 1 1 2.652 2.652L6.832 19.82a4.5 4.5 0 0 1-1.897 1.13l-2.685.8.8-2.685a4.5 4.5 0 0 1 1.13-1.897L16.863 4.487Zm0 0L19.5 7.125" />
          </svg>
          {isEditing ? 'Finish Editing' : 'Edit'}
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
        <div className="space-y-4">
          <div>
            <span className="block text-[8px] font-black text-slate-300 uppercase tracking-widest mb-2">Demeanor</span>
            {isEditing ? (
              <select 
                value={localDemeanor}
                onChange={(e) => setLocalDemeanor(e.target.value)}
                className="w-full bg-slate-50 border border-slate-100 rounded-xl px-3 py-2 text-[10px] font-bold text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500/10"
              >
                {demeanorOptions.map(o => <option key={o} value={o}>{o}</option>)}
              </select>
            ) : (
              <div className="flex items-center gap-2">
                <div className={`w-2 h-2 rounded-full ${localDemeanor === 'Not set' ? 'bg-slate-200' : 'bg-indigo-500'}`}></div>
                <span className="text-[10px] font-bold text-slate-700">{localDemeanor}</span>
              </div>
            )}
          </div>

          <div>
            <span className="block text-[8px] font-black text-slate-300 uppercase tracking-widest mb-2">Pace</span>
            {isEditing ? (
              <select 
                value={localPace}
                onChange={(e) => setLocalPace(e.target.value)}
                className="w-full bg-slate-50 border border-slate-100 rounded-xl px-3 py-2 text-[10px] font-bold text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500/10"
              >
                {paceOptions.map(o => <option key={o} value={o}>{o}</option>)}
              </select>
            ) : (
              <div className="flex items-center gap-2">
                <div className={`w-2 h-2 rounded-full ${localPace === 'Not set' ? 'bg-slate-200' : 'bg-emerald-500'}`}></div>
                <span className="text-[10px] font-bold text-slate-700">{localPace}</span>
              </div>
            )}
          </div>
        </div>

        <div>
          <span className="block text-[8px] font-black text-slate-300 uppercase tracking-widest mb-2">Neural Tags</span>
          {isEditing ? (
            <textarea 
              value={localTags}
              onChange={(e) => setLocalTags(e.target.value)}
              placeholder="Comma separated tags..."
              rows={3}
              className="w-full bg-slate-50 border border-slate-100 rounded-xl px-3 py-2 text-[10px] font-bold text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500/10 resize-none"
            />
          ) : (
            <div className="flex flex-wrap gap-1.5">
              {tags.length > 0 ? tags.map((t, i) => (
                <span key={i} className="px-2 py-0.5 bg-slate-50 text-slate-400 rounded text-[8px] font-bold uppercase tracking-widest border border-slate-100">
                  {t}
                </span>
              )) : (
                <span className="text-[10px] font-bold text-slate-300 italic">No tags assigned</span>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
