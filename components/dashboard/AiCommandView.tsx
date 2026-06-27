import React, { useState } from 'react';
import { AiChatbot } from './AiChatbot';
import { TrainingTab } from './training/TrainingTab';
import { Terminal, GraduationCap } from 'lucide-react';

interface AiCommandViewProps {
  onClose: () => void;
  initialQuery?: string;
}

export const AiCommandView: React.FC<AiCommandViewProps> = ({ onClose, initialQuery }) => {
  const [activeTab, setActiveTab] = useState<'terminal' | 'training'>('terminal');

  return (
    <div className="bg-white w-full h-screen flex flex-col overflow-hidden relative">
      {/* Background Glows */}
      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-blue-400/5 rounded-full blur-[120px] pointer-events-none"></div>
      <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-indigo-400/5 rounded-full blur-[120px] pointer-events-none"></div>
 
      {/* OS Header - Absolute Minimalist */}
      <div className="h-10 flex justify-center items-center bg-white border-b border-slate-100 relative z-10 box-border">
        {/* Tabs Only */}
        <div className="flex items-center bg-slate-50 h-full">
          <button 
            onClick={() => setActiveTab('terminal')}
            className={`flex items-center gap-2 px-8 h-full text-[9px] font-black uppercase tracking-[0.2em] transition-all border-r border-slate-100 ${
              activeTab === 'terminal' 
                ? 'bg-black text-white' 
                : 'text-slate-400 hover:text-slate-600 hover:bg-slate-100'
            }`}
          >
            Terminal
          </button>
          <button 
            onClick={() => setActiveTab('training')}
            className={`flex items-center gap-2 px-8 h-full text-[9px] font-black uppercase tracking-[0.2em] transition-all ${
              activeTab === 'training' 
                ? 'bg-black text-white' 
                : 'text-slate-400 hover:text-slate-600 hover:bg-slate-100'
            }`}
          >
            Training
          </button>
        </div>
      </div>

      {/* Content Area */}
      <div className="flex-1 overflow-hidden flex flex-col relative z-10">
        {activeTab === 'terminal' ? (
          <AiChatbot isFullScreen={true} initialQuery={initialQuery} />
        ) : (
          <TrainingTab />
        )}
      </div>
    </div>
  );
};
