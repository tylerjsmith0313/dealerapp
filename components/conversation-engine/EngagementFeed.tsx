import React, { useState, useEffect } from 'react';
import { CommunicationChannel } from './ChannelSelector';
import { supabase } from '../../lib/supabase';

interface EngagementFeedProps {
  contactId: string;
  contactName: string;
  activeChannel: CommunicationChannel;
}

export const EngagementFeed: React.FC<EngagementFeedProps> = ({ contactId, contactName, activeChannel }) => {
  const [communications, setCommunications] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchCommunications() {
      setLoading(true);
      try {
        const { data, error } = await supabase
          .from('communications')
          .select('*')
          .eq('contact_id', contactId)
          .order('created_at', { ascending: true });

        if (error) throw error;
        setCommunications(data || []);
      } catch (err: any) {
        console.error('Communications fetch error:', err.message);
      } finally {
        setLoading(false);
      }
    }

    fetchCommunications();

    // Set up real-time subscription
    const channel = supabase
      .channel(`communications-${contactId}`)
      .on('postgres_changes', { 
        event: 'INSERT', 
        schema: 'public', 
        table: 'communications',
        filter: `contact_id=eq.${contactId}`
      }, (payload) => {
        setCommunications(prev => [...prev, payload.new]);
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [contactId]);

  return (
    <div className="h-[360px] bg-white border border-slate-100 rounded-[32px] p-6 sm:p-8 shadow-sm relative overflow-y-auto custom-scrollbar group mb-4 animate-in fade-in zoom-in-95 duration-700">
      <div className="space-y-8 max-w-3xl mx-auto">
        {/* System Notification */}
        <div className="flex gap-5 animate-in fade-in slide-in-from-left-4 duration-500">
          <div className="w-12 h-12 bg-emerald-50 rounded-2xl flex items-center justify-center text-emerald-500 border border-emerald-100 flex-shrink-0 shadow-sm">
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-6 h-6">
              <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 13.5l10.5-11.25L12 10.5h8.25L9.75 21.75 12 13.5H3.75Z" />
            </svg>
          </div>
          <div className="pt-1">
            <p className="text-[12px] font-bold text-slate-600 leading-relaxed">
              Connection established with <span className="text-indigo-600 font-black">{contactName}</span>. Agynt Core is now monitoring this node for behavioral engagement signals and intent triggers.
            </p>
            <div className="flex items-center gap-2 mt-3">
              <span className="text-[9px] font-black text-slate-300 uppercase tracking-widest">Neural Link Active</span>
              <span className="w-1 h-1 bg-emerald-400 rounded-full animate-pulse"></span>
            </div>
          </div>
        </div>

        {/* Communications List */}
        <div className="space-y-6">
          {communications.map((comm) => (
            <div 
              key={comm.id} 
              className={`flex gap-4 animate-in fade-in slide-in-from-bottom-2 duration-300 ${comm.direction === 'OUTBOUND' ? 'flex-row-reverse' : ''}`}
            >
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 shadow-sm border ${
                comm.direction === 'OUTBOUND' 
                  ? 'bg-indigo-600 border-indigo-700 text-white' 
                  : 'bg-white border-slate-100 text-slate-400'
              }`}>
                {comm.channel === 'EMAIL' ? (
                  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-5 h-5">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M21.75 6.75v10.5a2.25 2.25 0 0 1-2.25 2.25h-15a2.25 2.25 0 0 1-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0 0 19.5 4.5h-15a2.25 2.25 0 0 0-2.25 2.25m19.5 0v.243a2.25 2.25 0 0 1-1.07 1.916l-7.5 4.615a2.25 2.25 0 0 1-2.36 0L3.32 8.91a2.25 2.25 0 0 1-1.07-1.916V6.75" />
                  </svg>
                ) : (
                  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-5 h-5">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M7.5 8.25h9m-9 3H12m-9.75 1.51c0 1.6 1.123 2.994 2.707 3.227 1.129.166 2.27.293 3.423.379.35.026.67.21.865.501L12 21l2.755-4.133a1.14 1.14 0 0 1 .865-.501 48.172 48.172 0 0 0 3.423-.379c1.584-.233 2.707-1.626 2.707-3.228V6.741c0-1.602-1.123-2.995-2.707-3.228A48.394 48.394 0 0 0 12 3c-2.392 0-4.744.175-7.043.513C3.373 3.746 2.25 5.14 2.25 6.741v6.018Z" />
                  </svg>
                )}
              </div>
              <div className={`max-w-[80%] p-4 rounded-2xl border ${
                comm.direction === 'OUTBOUND' 
                  ? 'bg-indigo-50 border-indigo-100 text-indigo-900 rounded-tr-none' 
                  : 'bg-slate-50 border-slate-100 text-slate-700 rounded-tl-none'
              }`}>
                {comm.subject && <h4 className="text-[10px] font-black uppercase tracking-widest mb-2 opacity-50">{comm.subject}</h4>}
                <p className="text-[11px] font-medium leading-relaxed whitespace-pre-wrap">{comm.body}</p>
                <div className="flex items-center gap-2 mt-3 opacity-30">
                  <span className="text-[8px] font-black uppercase tracking-widest">
                    {new Date(comm.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                  <span className="w-1 h-1 bg-slate-400 rounded-full"></span>
                  <span className="text-[8px] font-black uppercase tracking-widest">{comm.status}</span>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Monitoring Area */}
        {communications.length === 0 && !loading && (
          <div className="flex flex-col items-center justify-center py-12 opacity-20 pointer-events-none select-none">
            <div className="relative">
              <div className="w-px h-24 bg-gradient-to-b from-transparent via-slate-200 to-transparent"></div>
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-28 h-28 border border-slate-100 rounded-full animate-ping opacity-20"></div>
            </div>
            <p className="text-[9px] font-black uppercase tracking-[0.5em] text-slate-400 mt-6 animate-pulse">Monitoring Thread Feed...</p>
          </div>
        )}
      </div>
    </div>
  );
};
