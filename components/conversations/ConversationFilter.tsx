
import React from 'react';

export type Channel = 'ALL' | 'SMS' | 'EMAIL' | 'LINKEDIN' | 'WHATSAPP';

interface ConversationFilterProps {
  selectedChannel: Channel;
  onChannelChange: (channel: Channel) => void;
}

export const ConversationFilter: React.FC<ConversationFilterProps> = ({ selectedChannel, onChannelChange }) => {
  const channels: Channel[] = ['ALL', 'SMS', 'EMAIL', 'LINKEDIN', 'WHATSAPP'];

  return (
    <div className="flex bg-slate-100/50 p-1.5 rounded-2xl w-full border border-slate-200/50 mb-8">
      {channels.map((channel) => (
        <button
          key={channel}
          onClick={() => onChannelChange(channel)}
          className={`flex-1 px-4 py-2 text-[10px] font-black rounded-xl transition-all duration-300 ${
            selectedChannel === channel 
              ? 'bg-indigo-600 text-white shadow-[0_0_20px_rgba(79,70,229,0.3)] scale-[1.02]' 
              : 'text-slate-400 hover:text-slate-600'
          }`}
        >
          {channel}
        </button>
      ))}
    </div>
  );
};
