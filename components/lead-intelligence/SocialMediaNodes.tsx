
import React, { useState, useEffect } from 'react';

interface SocialMediaNodesProps {
  data: {
    linkedin_url?: string;
    twitter_handle?: string;
    instagram_handle?: string;
  };
  onUpdate: (fields: Record<string, string>) => void;
}

export const SocialMediaNodes: React.FC<SocialMediaNodesProps> = ({ data, onUpdate }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [localData, setLocalData] = useState(data);

  useEffect(() => {
    if (!isEditing) {
      setLocalData(data);
    }
  }, [data, isEditing]);

  const handleToggle = () => {
    if (isEditing) {
      onUpdate({
        linkedin_url: localData.linkedin_url || '',
        twitter_handle: localData.twitter_handle || '',
        instagram_handle: localData.instagram_handle || ''
      });
    }
    setIsEditing(!isEditing);
  };

  const platforms = [
    { name: 'LinkedIn', key: 'linkedin_url', icon: <LinkedInIcon />, placeholder: 'URL...' },
    { name: 'Twitter', key: 'twitter_handle', icon: <TwitterIcon />, placeholder: '@handle...' },
    { name: 'Instagram', key: 'instagram_handle', icon: <InstaIcon />, placeholder: '@handle...' },
  ];

  return (
    <div className="bg-white border border-slate-100 rounded-[32px] p-8 shadow-sm group">
      <div className="flex justify-between items-start mb-8">
        <h3 className="text-[10px] font-black text-slate-800 uppercase tracking-[0.2em]">Social Media Channels</h3>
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

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        {platforms.map((p) => (
          <div key={p.name} className="space-y-2">
            <div className={`flex items-center gap-3 transition-opacity ${localData[p.key as keyof typeof localData] || isEditing ? 'opacity-100' : 'opacity-20'}`}>
              <div className="text-slate-400">{p.icon}</div>
              <span className="text-[9px] font-black text-slate-300 uppercase tracking-widest">{p.name}</span>
            </div>
            {isEditing ? (
              <input 
                type="text"
                value={localData[p.key as keyof typeof localData] || ''}
                onChange={(e) => setLocalData({...localData, [p.key]: e.target.value})}
                placeholder={p.placeholder}
                className="w-full bg-slate-50 border border-slate-100 rounded-xl px-3 py-2 text-[10px] font-bold text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500/10"
              />
            ) : (
              <p className="text-[10px] font-bold text-slate-400 truncate pl-7">
                {localData[p.key as keyof typeof localData] || 'Not Linked'}
              </p>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

const LinkedInIcon = () => <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24"><path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z"/></svg>;
const TwitterIcon = () => <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24"><path d="M24 4.557c-.883.392-1.832.656-2.828.775 1.017-.609 1.798-1.574 2.165-2.724-.951.564-2.005.974-3.127 1.195-.897-.957-2.178-1.555-3.594-1.555-3.179 0-5.515 2.966-4.797 6.045-4.091-.205-7.719-2.165-10.148-5.144-1.29 2.213-.669 5.108 1.523 6.574-.806-.026-1.566-.247-2.229-.616-.054 2.281 1.581 4.415 3.949 4.89-.693.188-1.452.232-2.224.084.626 1.956 2.444 3.379 4.6 3.419-2.07 1.623-4.678 2.348-7.29 2.04 2.179 1.397 4.768 2.212 7.548 2.212 9.142 0 14.307-7.721 13.995-14.646.962-.695 1.797-1.562 2.457-2.549z"/></svg>;
const InstaIcon = () => <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/></svg>;
