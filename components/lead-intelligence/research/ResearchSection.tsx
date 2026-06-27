import React, { useState } from 'react';

interface ResearchSectionProps {
  title: string;
  tags: string[];
  icon: React.ReactNode;
  colorClass: string;
  isEditing: boolean;
  onAddTag: (tag: string) => void;
  onRemoveTag: (tag: string) => void;
  onRemoveSection?: () => void;
}

export const ResearchSection: React.FC<ResearchSectionProps> = ({
  title,
  tags,
  icon,
  colorClass,
  isEditing,
  onAddTag,
  onRemoveTag,
  onRemoveSection
}) => {
  const [newTag, setNewTag] = useState('');

  const handleAdd = () => {
    if (newTag.trim()) {
      onAddTag(newTag.trim());
      setNewTag('');
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className={`flex items-center gap-2 ${colorClass}`}>
          <div className="w-4 h-4">{icon}</div>
          <h3 className="text-[11px] font-black uppercase tracking-widest">{title}</h3>
        </div>
        {isEditing && onRemoveSection && (
          <button 
            onClick={onRemoveSection}
            className="text-[9px] font-black text-slate-300 hover:text-rose-500 uppercase tracking-widest transition-colors"
          >
            Remove Section
          </button>
        )}
      </div>

      <div className="flex flex-wrap gap-2 items-center">
        {tags.map((tag, idx) => (
          <div 
            key={idx} 
            className={`px-4 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-widest border flex items-center gap-2 transition-all ${
              isEditing 
                ? 'bg-white border-slate-100 text-slate-600' 
                : `${colorClass.replace('text', 'bg')}/10 ${colorClass.replace('text', 'border')}/20 ${colorClass}`
            }`}
          >
            {tag}
            {isEditing && (
              <button 
                onClick={() => onRemoveTag(tag)}
                className="hover:text-rose-500 transition-colors"
              >
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={3} stroke="currentColor" className="w-3 h-3">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" />
                </svg>
              </button>
            )}
          </div>
        ))}

        {isEditing && (
          <div className="flex items-center gap-2 animate-in fade-in duration-300">
            <input 
              type="text"
              placeholder={`Add ${title.toLowerCase()}...`}
              value={newTag}
              onChange={(e) => setNewTag(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleAdd()}
              className="bg-slate-50 border border-slate-100 rounded-xl px-4 py-1.5 text-[10px] font-bold text-slate-600 focus:outline-none focus:ring-2 focus:ring-indigo-500/10 focus:bg-white transition-all w-32"
            />
            <button 
              onClick={handleAdd}
              className="p-1.5 bg-slate-100 hover:bg-indigo-600 hover:text-white rounded-lg text-slate-400 transition-all active:scale-95"
            >
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={3} stroke="currentColor" className="w-3.5 h-3.5">
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
              </svg>
            </button>
          </div>
        )}
      </div>
    </div>
  );
};