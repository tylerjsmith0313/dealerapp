import React, { useState } from 'react';

export type CommunicationChannel = 'AI_ASSISTANT' | 'FLOWBOT' | 'EMAIL' | 'SMS' | 'WEB_CHAT';

interface ChannelSelectorProps {
  activeChannel: CommunicationChannel;
  onChannelChange: (channel: CommunicationChannel) => void;
}

export const ChannelSelector: React.FC<ChannelSelectorProps> = ({ activeChannel, onChannelChange }) => {
  const [isOpen, setIsOpen] = useState(false);

  const channels: { id: CommunicationChannel; label: string; icon: React.ReactNode }[] = [
    { 
      id: 'AI_ASSISTANT', 
      label: 'AI Assistant', 
      icon: (
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-3.5 h-3.5">
          <path fillRule="evenodd" d="M9 4.5a.75.75 0 0 1 .721.544l.813 2.846a4.5 4.5 0 0 0 3.09 3.09L16.47 12l-2.846.813a4.5 4.5 0 0 0-3.09 3.09L9.721 18.756a.75.75 0 0 1-1.442 0l-.813-2.846a4.5 4.5 0 0 0-3.09-3.09L1.53 12l2.846-.813a4.5 4.5 0 0 0 3.09-3.09L8.279 5.044A.75.75 0 0 1 9 4.5ZM18 1.5a.75.75 0 0 1 .661.412l.258.516c.397.794 1.037 1.434 1.831 1.83l.515.258a.75.75 0 0 1 0 1.342l-.515.258c-.794.397-1.434 1.037-1.83 1.831l-.259.515a.75.75 0 0 1-1.342 0l-.258-.515c-.397-.794-1.037-1.434-1.831-1.83l-.515-.259a.75.75 0 0 1 0-1.342l.515-.258c.794-.397 1.434-1.037 1.83-1.831l.259-.515A.75.75 0 0 1 18 1.5ZM16.5 15a.75.75 0 0 1 .661.412l.258.516c.397.794 1.037 1.434 1.831 1.83l.515.258a.75.75 0 0 1 0 1.342l-.515.258c-.794.397-1.434 1.037-1.83 1.831l-.259.515a.75.75 0 0 1-1.342 0l-.258-.515c-.397-.794-1.037-1.434-1.831-1.83l-.515-.259a.75.75 0 0 1 0-1.342l.515-.258c.794-.397 1.434-1.037 1.83-1.831l.259-.515A.75.75 0 0 1 16.5 15Z" clipRule="evenodd" />
        </svg>
      )
    },
    { 
      id: 'FLOWBOT', 
      label: 'FlowBot', 
      icon: (
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-3.5 h-3.5">
          <path fillRule="evenodd" d="M14.615 1.595a.75.75 0 0 1 .359.852L12.982 9.75h7.268a.75.75 0 0 1 .548 1.262l-10.5 11.25a.75.75 0 0 1-1.272-.71l1.992-7.302H3.75a.75.75 0 0 1-.548-1.262l10.5-11.25a.75.75 0 0 1 .913-.143Z" clipRule="evenodd" />
        </svg>
      )
    },
    { 
      id: 'EMAIL', 
      label: 'Email', 
      icon: (
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-3.5 h-3.5">
          <path strokeLinecap="round" strokeLinejoin="round" d="M21.75 6.75v10.5a2.25 2.25 0 0 1-2.25 2.25h-15a2.25 2.25 0 0 1-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0 0 19.5 4.5h-15a2.25 2.25 0 0 0-2.25 2.25m19.5 0v.243a2.25 2.25 0 0 1-1.07 1.916l-7.5 4.615a2.25 2.25 0 0 1-2.36 0L3.32 8.91a2.25 2.25 0 0 1-1.07-1.916V6.75" />
        </svg>
      )
    },
    { 
      id: 'SMS', 
      label: 'SMS', 
      icon: (
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-3.5 h-3.5">
          <path strokeLinecap="round" strokeLinejoin="round" d="M7.5 8.25h9m-9 3H12m-9.75 1.51c0 1.6 1.123 2.994 2.707 3.227 1.129.166 2.27.293 3.423.379.35.026.67.21.865.501L12 21l2.755-4.133a1.14 1.14 0 0 1 .865-.501 48.172 48.172 0 0 0 3.423-.379c1.584-.233 2.707-1.626 2.707-3.228V6.741c0-1.602-1.123-2.995-2.707-3.228A48.394 48.394 0 0 0 12 3c-2.392 0-4.744.175-7.043.513C3.373 3.746 2.25 5.14 2.25 6.741v6.018Z" />
        </svg>
      )
    },
    { 
      id: 'WEB_CHAT', 
      label: 'Web-Chat', 
      icon: (
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-3.5 h-3.5">
          <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 12.75V12A9.75 9.75 0 0 1 12 2.25h.75a9.75 9.75 0 0 1 9.75 9.75v.75a9.75 9.75 0 0 1-9.75 9.75H12a9.75 9.75 0 0 1-9.75-9.75Z" />
          <path strokeLinecap="round" strokeLinejoin="round" d="M7.5 12h9m-9 3.75h9m-9-7.5h9" />
        </svg>
      )
    }
  ];

  const currentChannel = channels.find(c => c.id === activeChannel) || channels[0];

  return (
    <div className="relative">
      <button 
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2.5 px-4 py-2 bg-white border border-slate-100 rounded-xl shadow-sm hover:border-indigo-200 transition-all group"
      >
        <div className="text-indigo-500 group-hover:scale-110 transition-transform">
          {currentChannel.icon}
        </div>
        <span className="text-[10px] font-black text-slate-700 uppercase tracking-widest">{currentChannel.label}</span>
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={3} stroke="currentColor" className={`w-3 h-3 text-slate-300 transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`}>
          <path strokeLinecap="round" strokeLinejoin="round" d="m19.5 8.25-7.5 7.5-7.5-7.5" />
        </svg>
      </button>

      {isOpen && (
        <>
          <div className="fixed inset-0 z-30" onClick={() => setIsOpen(false)} />
          <div className="absolute top-full left-0 mt-2 w-48 bg-white rounded-2xl shadow-2xl border border-slate-100 py-2 z-40 animate-in fade-in slide-in-from-top-2 duration-200">
            {channels.map((channel) => (
              <button
                key={channel.id}
                onClick={() => {
                  onChannelChange(channel.id);
                  setIsOpen(false);
                }}
                className={`w-full flex items-center gap-3 px-4 py-2.5 text-left transition-colors ${
                  activeChannel === channel.id 
                    ? 'bg-indigo-50 text-indigo-600' 
                    : 'text-slate-500 hover:bg-slate-50'
                }`}
              >
                <div className={activeChannel === channel.id ? 'text-indigo-500' : 'text-slate-300'}>
                  {channel.icon}
                </div>
                <span className="text-[10px] font-black uppercase tracking-widest">{channel.label}</span>
                {activeChannel === channel.id && (
                  <div className="ml-auto w-1.5 h-1.5 bg-indigo-500 rounded-full" />
                )}
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
};
