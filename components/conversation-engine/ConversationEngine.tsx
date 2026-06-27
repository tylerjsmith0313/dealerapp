import React, { useState } from 'react';
import { ConversationHeader } from './ConversationHeader';
import { EngagementFeed } from './EngagementFeed';
import { MessageComposer } from './MessageComposer';
import { ProfileContext } from './ProfileContext';
import { TacticalActions } from './TacticalActions';
import { CommunicationChannel } from './ChannelSelector';

import { AiChatbot } from '../dashboard/AiChatbot';

interface ConversationEngineProps {
  contact: {
    id: string;
    name: string;
    email: string;
  };
}

export const ConversationEngine: React.FC<ConversationEngineProps> = ({ contact }) => {
  const [activeChannel, setActiveChannel] = useState<CommunicationChannel>('FLOWBOT');

  return (
    <div className="flex flex-col lg:flex-row gap-6 animate-in fade-in slide-in-from-right-4 duration-500">
      {/* Main Conversation Panel */}
      <div className="flex-1 flex flex-col min-h-0">
        <ConversationHeader 
          contactName={contact.name} 
          activeChannel={activeChannel}
          onChannelChange={setActiveChannel}
        />
        {activeChannel === 'FLOWBOT' ? (
          <div className="bg-white border border-slate-100 rounded-[32px] shadow-sm overflow-hidden mb-4">
            <AiChatbot isInline={true} contactId={contact.id} contactName={contact.name} />
          </div>
        ) : (
          <>
            <EngagementFeed 
              contactId={contact.id}
              contactName={contact.name} 
              activeChannel={activeChannel} 
            />
            <MessageComposer 
              contact={contact} 
              activeChannel={activeChannel} 
            />
          </>
        )}
      </div>

      {/* Side Intelligence Panel - Reduced width by ~5% */}
      <div className="w-full lg:w-[300px] space-y-5">
        <ProfileContext />
        <TacticalActions />
      </div>
    </div>
  );
};