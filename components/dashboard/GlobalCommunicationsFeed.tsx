import React, { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';
import { motion, AnimatePresence } from 'framer-motion';

export const GlobalCommunicationsFeed: React.FC = () => {
  const [communications, setCommunications] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchCommunications() {
      try {
        const { data, error } = await supabase
          .from('communications')
          .select(`
            *,
            contacts (
              first_name,
              last_name,
              email
            )
          `)
          .order('created_at', { ascending: false })
          .limit(10);

        if (error) throw error;
        setCommunications(data || []);
      } catch (err: any) {
        console.error('Global communications fetch error:', err.message);
      } finally {
        setLoading(false);
      }
    }

    fetchCommunications();

    const channel = supabase
      .channel('global-communications-feed')
      .on('postgres_changes', { 
        event: 'INSERT', 
        schema: 'public', 
        table: 'communications' 
      }, async (payload) => {
        // Fetch the full record with contact info
        const { data } = await supabase
          .from('communications')
          .select(`
            *,
            contacts (
              first_name,
              last_name,
              email
            )
          `)
          .eq('id', payload.new.id)
          .single();
        
        if (data) {
          setCommunications(prev => [data, ...prev.slice(0, 9)]);
        }
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  if (loading) {
    return (
      <div className="bg-white border border-slate-100 rounded-[32px] p-8 shadow-sm">
        <div className="animate-pulse space-y-4">
          <div className="h-4 bg-slate-100 rounded w-1/4"></div>
          <div className="space-y-3">
            {[1, 2, 3].map(i => (
              <div key={i} className="h-12 bg-slate-50 rounded-2xl"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white border border-slate-100 rounded-[32px] p-8 shadow-sm overflow-hidden flex flex-col h-[500px]">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h3 className="text-[10px] font-normal text-black mb-1.5">Live Communications</h3>
          <p className="text-base font-normal text-black tracking-tight">Neural Activity Stream</p>
        </div>
        <div className="flex items-center gap-2 px-3 py-1.5 bg-emerald-50 border border-emerald-100 rounded-xl">
          <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse"></span>
          <span className="text-[9px] font-normal text-emerald-600">Live Sync</span>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto custom-scrollbar space-y-4 pr-2">
        <AnimatePresence initial={false}>
          {communications.map((comm) => (
            <motion.div
              key={comm.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="group relative flex gap-4 p-4 bg-slate-50/50 hover:bg-white border border-transparent hover:border-slate-100 rounded-2xl transition-all duration-300"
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
              
              <div className="flex-1 min-w-0">
                <div className="flex justify-between items-start mb-1">
                  <h4 className="text-[11px] font-normal text-black truncate">
                    {comm.contacts ? `${comm.contacts.first_name} ${comm.contacts.last_name}` : 'Unknown Node'}
                  </h4>
                  <span className="text-[8px] font-normal text-black whitespace-nowrap ml-2">
                    {new Date(comm.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
                <p className="text-[10px] font-normal text-black mb-2 truncate">
                  {comm.subject || (comm.direction === 'OUTBOUND' ? 'Sent Message' : 'Received Message')}
                </p>
                <p className="text-[11px] font-normal text-black line-clamp-2 leading-relaxed">
                  {comm.body}
                </p>
              </div>

              <div className="absolute right-4 bottom-4 opacity-0 group-hover:opacity-100 transition-opacity">
                <div className={`px-2 py-0.5 rounded-md text-[7px] font-normal ${
                  comm.direction === 'OUTBOUND' ? 'bg-indigo-100 text-indigo-600' : 'bg-slate-100 text-slate-500'
                }`}>
                  {comm.direction}
                </div>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>

        {communications.length === 0 && (
          <div className="flex flex-col items-center justify-center py-20 opacity-20">
            <div className="w-12 h-12 border border-dashed border-slate-300 rounded-full animate-spin duration-[10s] mb-4"></div>
            <p className="text-[9px] font-normal text-black">Listening for signals...</p>
          </div>
        )}
      </div>

      <div className="mt-6 pt-6 border-t border-slate-50 flex justify-between items-center">
        <div className="flex items-center gap-2">
          <div className="w-1.5 h-1.5 bg-indigo-500 rounded-full"></div>
          <span className="text-[9px] font-normal text-black">Global Thread Monitor v2.4</span>
        </div>
        <button className="text-[9px] font-normal text-indigo-600 hover:text-indigo-700 transition-colors">
          View All Logs
        </button>
      </div>
    </div>
  );
};
