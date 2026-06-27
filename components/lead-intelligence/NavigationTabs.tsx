import React from 'react';

type TabId = 'PROFILE' | 'CONVERSATIONS' | 'OPPORTUNITIES' | 'RESEARCH' | 'SUMMARY';

interface NavigationTabsProps {
  activeTab: TabId;
  onTabChange: (id: TabId) => void;
}

export const NavigationTabs: React.FC<NavigationTabsProps> = ({ activeTab, onTabChange }) => {
  const tabs: { id: TabId; label: string }[] = [
    { id: 'PROFILE', label: 'Profile' },
    { id: 'CONVERSATIONS', label: 'Conversations' },
    { id: 'OPPORTUNITIES', label: 'Opportunities' },
    { id: 'RESEARCH', label: 'Research' },
    { id: 'SUMMARY', label: 'Summary' },
  ];

  return (
    <div className="flex items-center gap-2 p-6 overflow-x-auto no-scrollbar bg-slate-50/20">
      <div className="flex bg-white p-1 rounded-2xl border border-slate-100 shadow-sm">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => onTabChange(tab.id)}
            className={`px-5 py-2 rounded-xl text-[9px] font-black uppercase tracking-widest whitespace-nowrap transition-all duration-300 ${
              activeTab === tab.id
                ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-100'
                : 'text-slate-400 hover:text-slate-600'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>
    </div>
  );
};