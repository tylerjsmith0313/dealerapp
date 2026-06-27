import React, { useState, useEffect } from 'react';

interface OutreachChannelsProps {
  selectedChannels: string[];
  budget: number;
  onUpdate: (fields: { outreach_channels?: string[]; outreach_budget?: number }) => void;
}

export const OutreachChannels: React.FC<OutreachChannelsProps> = ({ selectedChannels, budget, onUpdate }) => {
  const [localBudget, setLocalBudget] = useState(budget);
  const [localSelected, setLocalSelected] = useState(selectedChannels);
  const [isEditing, setIsEditing] = useState(false);

  useEffect(() => {
    if (!isEditing) {
      setLocalBudget(budget);
      setLocalSelected(selectedChannels);
    }
  }, [budget, selectedChannels, isEditing]);

  const channels = [
    { id: 'LINKEDIN', label: 'LinkedIn', icon: <LinkedInIcon /> },
    { id: 'EMAIL', label: 'Email', icon: <MailIcon /> },
    { id: 'SMS', label: 'SMS', icon: <SmsIcon /> },
    { id: 'GIFT', label: 'Physical Gift', icon: <GiftIcon /> },
    { id: 'POSTCARD', label: 'Post Card', icon: <PostCardIcon /> },
    { id: 'VISIT', label: 'Direct Visit', icon: <VisitIcon /> },
  ];

  const toggle = (id: string) => {
    if (!isEditing) return;
    setLocalSelected(prev => prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]);
  };

  const handleToggleEdit = () => {
    if (isEditing) {
      onUpdate({
        outreach_channels: localSelected,
        outreach_budget: localBudget
      });
    }
    setIsEditing(!isEditing);
  };

  return (
    <div className="bg-white border border-slate-100 rounded-[32px] p-8 shadow-sm group">
      <div className="flex justify-between items-start mb-8">
        <h3 className="text-[10px] font-black text-slate-800 uppercase tracking-[0.2em]">Outreach Channels</h3>
        <button 
          onClick={handleToggleEdit}
          className={`flex items-center gap-2 px-4 py-1.5 rounded-lg text-[9px] font-black uppercase tracking-widest transition-all ${
            isEditing 
            ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-100' 
            : 'border border-slate-100 text-slate-400 hover:bg-slate-50'
          }`}
        >
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-3 h-3">
            <path strokeLinecap="round" strokeLinejoin="round" d="m16.862 4.487 1.687-1.688a1.875 1.875 0 1 1 2.652 2.652L6.832 19.82a4.5 4.5 0 0 1-1.897 1.13l-2.685.8.8-2.685a4.5 4.5 0 0 1 1.13-1.897L16.863 4.487Zm0 0L19.5 7.125" />
          </svg>
          {isEditing ? 'Finish Editing' : 'Edit'}
        </button>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mb-10">
        {channels.map((c) => (
          <button
            key={c.id}
            onClick={() => toggle(c.id)}
            disabled={!isEditing}
            className={`flex flex-col items-center justify-center p-6 rounded-[24px] border transition-all duration-300 ${
              localSelected.includes(c.id)
                ? 'bg-indigo-600 border-indigo-600 text-white shadow-xl shadow-indigo-200 scale-[1.02]'
                : 'bg-white border-slate-50 text-slate-300 hover:border-slate-200'
            } ${!isEditing ? 'cursor-default' : 'cursor-pointer'}`}
          >
            <div className={`mb-3 transition-transform ${isEditing ? 'group-hover:scale-110' : ''} ${localSelected.includes(c.id) ? 'text-white' : 'text-slate-200'}`}>
              {c.icon}
            </div>
            <span className="text-[8px] font-black uppercase tracking-widest whitespace-nowrap">
              {c.label}
            </span>
          </button>
        ))}
      </div>

      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Budget Limit</span>
          <span className="text-sm font-black text-indigo-600 tracking-tight">${localBudget}</span>
        </div>
        
        <div className="relative pt-1">
          <input
            type="range"
            min="10"
            max="200"
            step="10"
            disabled={!isEditing}
            value={localBudget}
            onChange={(e) => setLocalBudget(parseInt(e.target.value))}
            className={`w-full h-1 bg-slate-100 rounded-lg appearance-none accent-indigo-600 ${!isEditing ? 'cursor-default opacity-50' : 'cursor-pointer'}`}
          />
          <div className="flex justify-between text-[8px] font-bold text-slate-300 uppercase tracking-widest mt-2">
            <span>$10</span>
            <span>$200</span>
          </div>
        </div>
      </div>
    </div>
  );
};

const LinkedInIcon = () => <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z"/></svg>;
const MailIcon = () => <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={2.5} viewBox="0 0 24 24"><path d="M21.75 6.75v10.5a2.25 2.25 0 0 1-2.25 2.25h-15a2.25 2.25 0 0 1-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0 0 19.5 4.5h-15a2.25 2.25 0 0 0-2.25 2.25m19.5 0v.243a2.25 2.25 0 0 1-1.07 1.916l-7.5 4.615a2.25 2.25 0 0 1-2.36 0L3.32 8.91a2.25 2.25 0 0 1-1.07-1.916V6.75" /></svg>;
const SmsIcon = () => <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={2.5} viewBox="0 0 24 24"><path d="M10.5 1.5H8.25A2.25 2.25 0 0 0 6 3.75v16.5a2.25 2.25 0 0 0 2.25 2.25h7.5A2.25 2.25 0 0 0 18 20.25V3.75a2.25 2.25 0 0 0-2.25-2.25H13.5m-3 0V3h3V1.5m-3 0h3m-3 18.75h3" /></svg>;
const GiftIcon = () => <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={2.5} viewBox="0 0 24 24"><path d="M21 8.25h-18v-2.25a1.125 1.125 0 0 1 1.125-1.125h4.144a1.125 1.125 0 0 1 .796.33l1.183 1.183h2.32l1.183-1.183a1.125 1.125 0 0 1 .796-.33h4.144c.621 0 1.125.504 1.125 1.125v2.25Z" /><path d="M3 8.25v11.625A1.125 1.125 0 0 0 4.125 21h15.75A1.125 1.125 0 0 0 21 19.875V8.25" /><path d="M12 21V8.25" /><path d="M3 13.5h18" /></svg>;
const PostCardIcon = () => <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={2.5} viewBox="0 0 24 24"><path d="M6 12 3.269 3.125A59.769 59.769 0 0 1 21.485 12 59.768 59.768 0 0 1 3.27 20.875L5.999 12Zm0 0h7.5" /></svg>;
const VisitIcon = () => <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={2.5} viewBox="0 0 24 24"><path d="M15 10.5a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z" /><path d="M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25s-7.5-4.108-7.5-11.25a7.5 7.5 0 1 1 15 0Z" /></svg>;