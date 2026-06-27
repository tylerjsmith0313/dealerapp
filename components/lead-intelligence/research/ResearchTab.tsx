
import React, { useState, useEffect } from 'react';
import { ResearchSection } from './ResearchSection';
import { PersonaAttributes } from './PersonaAttributes';
import { ResearchNotes } from './ResearchNotes';
import { ResearchLogItem, ResearchEntry } from './ResearchLogItem';
import { ResearchLogModal } from './ResearchLogModal';
import { TimelineEntry } from '../summary/TimelineItem';
import { db } from '../../../lib/database';

interface Section {
  id: string;
  title: string;
  tags: string[];
  color: string;
}

interface ResearchTabProps {
  contactId: string;
  initialData?: any;
  onLogActivity: (entry: Omit<TimelineEntry, 'id' | 'timestamp'>) => void;
}

export const ResearchTab: React.FC<ResearchTabProps> = ({ contactId, initialData, onLogActivity }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);
  const [notes, setNotes] = useState(initialData?.research_notes || '');
  const [persona, setPersona] = useState({ 
    demeanor: initialData?.demeanor || 'Not set', 
    pace: initialData?.pace || 'Not set' 
  });
  
  const [researchLogs, setResearchLogs] = useState<ResearchEntry[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingEntry, setEditingEntry] = useState<ResearchEntry | null>(null);
  const [loading, setLoading] = useState(true);

  // Dynamic segments derived from DB JSONB
  const [sections, setSections] = useState<Section[]>([]);

  useEffect(() => {
    async function syncResearchNodes() {
      setLoading(true);
      try {
        const { data } = await db.contacts.getOne(contactId);
        if (data) {
          // Map dynamic sections from JSONB
          const dynSections: Section[] = Object.entries(data.dynamic_segments || {}).map(([key, value]: [string, any]) => ({
            id: key,
            title: value.title || key.toUpperCase(),
            tags: value.tags || [],
            color: value.color || 'text-slate-400'
          }));

          // Ensure default sections exist
          const defaultSections = [
            { id: 'interests', title: 'Interests', tags: data.tags || [], color: 'text-indigo-500' }
          ];

          setSections([...defaultSections, ...dynSections]);
          setResearchLogs(data.research_logs || []);
          setNotes(data.research_notes || '');
          setPersona({ demeanor: data.demeanor || 'Not set', pace: data.pace || 'Not set' });
        }
      } catch (err) {
        console.error('Core Retrieve Error:', err);
      } finally {
        setLoading(false);
      }
    }
    syncResearchNodes();
  }, [contactId]);

  const handleCommitChanges = async () => {
    setIsSyncing(true);
    try {
      const dynamic_segments: Record<string, any> = {};
      const interestsTags: string[] = [];

      sections.forEach(s => {
        if (s.id === 'interests') {
          interestsTags.push(...s.tags);
        } else {
          dynamic_segments[s.id] = { title: s.title, tags: s.tags, color: s.color };
        }
      });

      const { error } = await db.contacts.update(contactId, {
        dynamic_segments,
        tags: interestsTags,
        research_notes: notes,
        demeanor: persona.demeanor,
        pace: persona.pace
      });

      if (error) throw error;

      onLogActivity({
        type: 'CREATED',
        title: 'Neural Attributes Committed',
        description: 'Persisted notes, persona demeanor, and intelligence segments to Supabase core.'
      });
      
      setIsEditing(false);
    } catch (err: any) {
      console.error('Neural Sync Rejection:', err);
      alert(`Commit Failure: ${err.message}`);
    } finally {
      setIsSyncing(false);
    }
  };

  const handleAddTag = (sectionId: string, tag: string) => {
    setSections(prev => prev.map(s => s.id === sectionId ? { ...s, tags: [...s.tags, tag] } : s));
  };

  const handleRemoveTag = (sectionId: string, tagToRemove: string) => {
    setSections(prev => prev.map(s => s.id === sectionId ? { ...s, tags: s.tags.filter(t => t !== tagToRemove) } : s));
  };

  const handleAddSection = () => {
    const title = prompt('Enter section title (e.g. Family, Pets):');
    if (title) {
      const id = title.toLowerCase().replace(/\s+/g, '-');
      setSections(prev => [...prev, { id, title, tags: [], color: 'text-slate-400' }]);
    }
  };

  const handleSaveResearch = async (entryData: Partial<ResearchEntry>) => {
    try {
      const { data } = await db.research.addLog({
        contact_id: contactId,
        name: entryData.name || 'Untitled',
        type: entryData.type || 'Manual Entry',
        url: entryData.url,
        details: entryData.details
      });
      if (data) setResearchLogs(prev => [data, ...prev]);
    } catch (err) {
      console.error('Research Log Uplink Failure:', err);
    }
    setIsModalOpen(false);
  };

  if (loading) return (
    <div className="py-20 flex flex-col items-center justify-center opacity-40">
      <div className="w-10 h-10 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin mb-4"></div>
      <p className="text-[10px] font-black uppercase tracking-widest">Syncing Thorne Core...</p>
    </div>
  );

  return (
    <div className="animate-in fade-in slide-in-from-right-4 duration-500 pb-20">
      {/* Research Logs Cluster */}
      <div className="mb-16">
        <div className="flex justify-between items-center mb-6">
          <h3 className="text-[11px] font-black text-slate-900 uppercase tracking-[0.3em]">Temporal Research Log</h3>
          <button 
            onClick={() => { setEditingEntry(null); setIsModalOpen(true); }}
            className="w-10 h-10 bg-indigo-600 text-white rounded-xl flex items-center justify-center shadow-lg shadow-indigo-100 hover:bg-indigo-700 transition-all active:scale-90"
          >
            <svg fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3} className="w-5 h-5"><path d="M12 4.5v15m7.5-7.5h-15" /></svg>
          </button>
        </div>

        <div className="space-y-3">
          {researchLogs.map(log => (
            <ResearchLogItem key={log.id} entry={log} onEdit={setEditingEntry} onDelete={async (id) => {
              await db.research.deleteLog(id);
              setResearchLogs(prev => prev.filter(l => l.id !== id));
            }} />
          ))}
          {researchLogs.length === 0 && (
            <div className="py-12 border-2 border-dashed border-slate-100 rounded-[32px] text-center">
              <p className="text-[10px] font-black text-slate-300 uppercase tracking-widest">No verified research nodes recorded</p>
            </div>
          )}
        </div>
      </div>

      {/* Attributes & Intelligence Cluster */}
      <div className="space-y-12 relative">
        <div className="flex justify-between items-center sticky top-0 z-10 py-4 bg-slate-50/80 backdrop-blur-sm -mx-4 px-4 rounded-b-2xl border-b border-slate-100">
          <h3 className="text-[11px] font-black text-slate-900 uppercase tracking-[0.3em]">Neural Attributes Matrix</h3>
          <div className="flex items-center gap-3">
            {isEditing ? (
              <>
                <button 
                  onClick={() => setIsEditing(false)}
                  className="px-6 py-2 text-[10px] font-black text-slate-400 uppercase tracking-widest hover:text-slate-600 transition-colors"
                >
                  Discard
                </button>
                <button 
                  onClick={handleCommitChanges}
                  disabled={isSyncing}
                  className="px-6 py-2 bg-indigo-600 text-white rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-indigo-700 transition-all shadow-xl shadow-indigo-100 disabled:opacity-50"
                >
                  {isSyncing ? 'Committing...' : 'Commit Adjustments'}
                </button>
              </>
            ) : (
              <button 
                onClick={() => setIsEditing(true)}
                className="px-6 py-2 bg-slate-900 text-white rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-black transition-all shadow-lg"
              >
                Modify Logic Segment
              </button>
            )}
          </div>
        </div>

        {sections.map(section => (
          <ResearchSection 
            key={section.id}
            title={section.title}
            tags={section.tags}
            icon={<svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}><path d="M12 21a9.004 9.004 0 0 0 8.716-6.747M12 21a9.004 9.004 0 0 1-8.716-6.747M12 21c2.485 0 4.5-4.03 4.5-9S14.485 3 12 3m0 18c-2.485 0-4.5-4.03-4.5-9s2.015-9 4.5-9m0 18c-5.035 0-9-4.03-9-9s3.965-9 9-9 9 4.03 9 9-3.965 9-9 9Z" /></svg>}
            colorClass={section.color}
            isEditing={isEditing}
            onAddTag={(tag) => handleAddTag(section.id, tag)}
            onRemoveTag={(tag) => handleRemoveTag(section.id, tag)}
            onRemoveSection={section.id !== 'interests' ? () => setSections(prev => prev.filter(s => s.id !== section.id)) : undefined}
          />
        ))}

        {isEditing && (
          <button 
            onClick={handleAddSection}
            className="w-full py-8 border-2 border-dashed border-slate-100 rounded-[32px] text-[10px] font-black text-slate-300 uppercase tracking-[0.3em] hover:border-indigo-100 hover:text-indigo-400 hover:bg-indigo-50/10 transition-all active:scale-98"
          >
            + Initialize New Intelligence Segment
          </button>
        )}

        <ResearchNotes 
          isEditing={isEditing} 
          value={notes} 
          onChange={setNotes} 
        />

        <PersonaAttributes 
          isEditing={isEditing} 
          demeanor={persona.demeanor}
          pace={persona.pace}
          onDemeanorChange={(val) => setPersona(p => ({ ...p, demeanor: val }))}
          onPaceChange={(val) => setPersona(p => ({ ...p, pace: val }))}
        />
      </div>

      <ResearchLogModal 
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSave={handleSaveResearch}
        initialData={editingEntry}
      />
    </div>
  );
};
