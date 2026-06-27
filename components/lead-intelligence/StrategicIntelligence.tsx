
import React, { useState, useEffect } from 'react';

interface StrategicIntelligenceProps {
  summary: string;
  notes: string;
  onUpdate: (fields: Record<string, string>) => void;
}

export const StrategicIntelligence: React.FC<StrategicIntelligenceProps> = ({ summary, notes, onUpdate }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [localSummary, setLocalSummary] = useState(summary);
  const [localNotes, setLocalNotes] = useState(notes);

  useEffect(() => {
    if (!isEditing) {
      setLocalSummary(summary);
      setLocalNotes(notes);
    }
  }, [summary, notes, isEditing]);

  const handleToggle = () => {
    if (isEditing) {
      onUpdate({
        executive_summary: localSummary,
        research_notes: localNotes
      });
    }
    setIsEditing(!isEditing);
  };

  return (
    <div className="bg-white border border-slate-100 rounded-[32px] p-8 shadow-sm group">
      <div className="flex justify-between items-start mb-8">
        <h3 className="text-[10px] font-black text-slate-800 uppercase tracking-[0.2em]">Strategic Intelligence</h3>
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

      <div className="space-y-8">
        <div>
          <span className="block text-[8px] font-black text-slate-300 uppercase tracking-widest mb-2">Executive Summary</span>
          {isEditing ? (
            <textarea 
              value={localSummary}
              onChange={(e) => setLocalSummary(e.target.value)}
              placeholder="Strategic overview..."
              rows={4}
              className="w-full bg-slate-50 border border-slate-100 rounded-xl px-4 py-3 text-[10px] font-bold text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500/10 resize-none"
            />
          ) : (
            <p className="text-[11px] font-medium text-slate-600 leading-relaxed italic">
              {summary || 'No executive summary generated yet.'}
            </p>
          )}
        </div>

        <div>
          <span className="block text-[8px] font-black text-slate-300 uppercase tracking-widest mb-2">Research Notes</span>
          {isEditing ? (
            <textarea 
              value={localNotes}
              onChange={(e) => setLocalNotes(e.target.value)}
              placeholder="Detailed research findings..."
              rows={6}
              className="w-full bg-slate-50 border border-slate-100 rounded-xl px-4 py-3 text-[10px] font-bold text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500/10 resize-none"
            />
          ) : (
            <div className="bg-slate-50/50 rounded-2xl p-4 border border-slate-100">
              <p className="text-[10px] font-medium text-slate-500 leading-relaxed whitespace-pre-wrap">
                {notes || 'No research notes available.'}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
