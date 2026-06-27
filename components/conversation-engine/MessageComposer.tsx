import React, { useState } from 'react';
import { CommunicationChannel } from './ChannelSelector';
import { supabase, callEdgeFunction } from '../../lib/supabase';
import { useApp } from '../../App';

interface MessageComposerProps {
  contact: {
    id: string;
    name: string;
    email: string;
  };
  activeChannel: CommunicationChannel;
}

export const MessageComposer: React.FC<MessageComposerProps> = ({ contact, activeChannel }) => {
  const { tenantId, userProfile } = useApp();
  const [subject, setSubject] = useState('Follow up from AgyntSynq');
  const [message, setMessage] = useState('');
  const [isSending, setIsSending] = useState(false);

  const handleSend = async () => {
    if (!message.trim()) return;
    setIsSending(true);

    try {
      if (activeChannel === 'EMAIL') {
        const activeFunction = 'send-email';
        console.log(`[MessageComposer] Routing outbound email through: ${activeFunction}`);

        await callEdgeFunction(activeFunction, {
          action: 'send',
          to: contact.email,
          subject: subject,
          body: message,
          contact_id: contact.id,
          tenant_id: tenantId,
          user_id: userProfile?.id
        });
        
        alert('Email dispatched via Core Uplink.');
      } else if (activeChannel === 'FLOWBOT') {
        // Handle FlowBot instruction
        alert('FlowBot instruction received. Processing behavioral strategy...');
      } else {
        // Write to Supabase communications table for real-time live chat linkage
        if (!supabase) throw new Error("Supabase client is offline");

        const dbChannel = activeChannel === 'WEB_CHAT' 
          ? 'SMS' 
          : (['EMAIL', 'SMS', 'CALL', 'WHATSAPP'].indexOf(activeChannel as any) !== -1 ? activeChannel : 'SMS');

        const { error } = await supabase
          .from('communications')
          .insert([{
            tenant_id: tenantId,
            contact_id: contact.id,
            user_id: userProfile?.id || null,
            channel: dbChannel,
            direction: 'OUTBOUND',
            subject: activeChannel === 'WEB_CHAT' ? 'Direct Chat' : subject,
            body: message,
            status: 'DELIVERED',
            metadata: { client_session_origin: 'creative_crm', channel: activeChannel }
          }]);

        if (error) throw error;
      }
      
      setMessage('');
    } catch (err: any) {
      console.error('Messaging Error:', err);
      alert(`Dispatch Failure: ${err.message || 'Core connection interrupted.'}`);
    } finally {
      setIsSending(false);
    }
  };

  const getPlaceholder = () => {
    if (activeChannel === 'FLOWBOT') return `Direct FlowBot's strategy for ${contact.name.split(' ')[0]}...`;
    return `Reply to ${contact.name.split(' ')[0]} via ${activeChannel}...`;
  };

  return (
    <div className="space-y-3 flex-shrink-0 animate-in slide-in-from-bottom-2 duration-500 delay-150">
      {/* Subject Input - Only for Email */}
      {activeChannel === 'EMAIL' && (
        <div className="relative group">
          <div className="absolute left-6 top-1/2 -translate-y-1/2 text-[8px] font-black text-slate-300 uppercase tracking-widest pointer-events-none">
            Subject:
          </div>
          <input 
            type="text"
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            className="w-full pl-20 pr-6 py-2.5 bg-white border border-slate-100 rounded-2xl text-[10px] font-bold text-slate-700 focus:outline-none focus:ring-4 focus:ring-indigo-500/5 transition-all"
          />
        </div>
      )}

      {/* Message Area - Compacted height */}
      <div className="relative group bg-white border border-slate-100 rounded-[32px] p-4 shadow-sm focus-within:ring-4 focus-within:ring-indigo-500/5 transition-all">
        <textarea 
          placeholder={getPlaceholder()}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          disabled={isSending}
          className="w-full h-11 lg:h-15 text-[11px] font-bold text-slate-700 placeholder-slate-300 resize-none focus:outline-none border-none p-0 custom-scrollbar disabled:opacity-50"
        />
        
        <div className="flex justify-between items-center mt-3 pt-3 border-t border-slate-50">
          <button className="p-1.5 text-slate-300 hover:text-indigo-500 transition-colors">
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-3.5 h-3.5">
              <path strokeLinecap="round" strokeLinejoin="round" d="M18.375 12.739l-7.693 7.693a4.5 4.5 0 0 1-6.364-6.364l10.94-10.94A3 3 0 1 1 19.5 7.372L8.552 18.32a1.5 1.5 0 0 1-2.121-2.121l10.94-10.94" />
            </svg>
          </button>

          <div className="flex gap-2">
            <button className="flex items-center gap-2 px-4 py-1.5 bg-slate-50 hover:bg-slate-100 border border-slate-100 rounded-xl transition-all group/btn">
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-3 h-3 text-indigo-500 group-hover/btn:scale-110 transition-transform">
                <path fillRule="evenodd" d="M14.615 1.595a.75.75 0 0 1 .359.852L12.982 9.75h7.268a.75.75 0 0 1 .548 1.262l-10.5 11.25a.75.75 0 0 1-1.272-.71l1.992-7.302H3.75a.75.75 0 0 1-.548-1.262l10.5-11.25a.75.75 0 0 1 .913-.143Z" clipRule="evenodd" />
              </svg>
              <span className="text-[9px] font-black text-slate-800 uppercase tracking-widest">Agynt Draft</span>
            </button>
            <button 
              onClick={handleSend}
              disabled={isSending || !message.trim()}
              className="flex items-center gap-2 px-5 py-1.5 bg-indigo-600 text-white rounded-xl shadow-lg shadow-indigo-100 hover:bg-indigo-700 transition-all active:scale-95 group/send disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isSending ? (
                <div className="w-3 h-3 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={3} stroke="currentColor" className="w-3 h-3 group-hover/send:translate-x-0.5 group-hover/send:-translate-y-0.5 transition-transform">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 12 3.269 3.125A59.769 59.769 0 0 1 21.485 12 59.768 59.768 0 0 1 3.27 20.875L5.999 12Zm0 0h7.5" />
                </svg>
              )}
              <span className="text-[9px] font-black uppercase tracking-widest">
                {isSending ? 'Sending...' : 'Send'}
              </span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
