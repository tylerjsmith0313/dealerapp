
import React, { useState, useEffect } from 'react';
import { ConversationFilter, Channel } from './ConversationFilter';
import { supabase } from '../../lib/supabase';
import { motion, AnimatePresence } from 'framer-motion';
import { Building2, Users, Globe } from 'lucide-react';

interface ActiveConversationsProps {
  onClose: () => void;
}

export const ActiveConversations: React.FC<ActiveConversationsProps> = ({ onClose }) => {
  const [selectedChannel, setSelectedChannel] = useState<Channel>('ALL');
  const [threads, setThreads] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterType, setFilterType] = useState<'ALL' | 'COMPANY' | 'ENTERPRISE'>('ALL');
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  const fetchThreads = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('communications')
        .select(`
          *,
          contacts (
            id,
            first_name,
            last_name,
            email,
            is_enterprise_lead,
            enterprise_id
          )
        `)
        .order('created_at', { ascending: false });

      if (error) throw error;

      const threadMap = new Map();
      data?.forEach(comm => {
        if (!threadMap.has(comm.contact_id)) {
          threadMap.set(comm.contact_id, comm);
        }
      });

      setThreads(Array.from(threadMap.values()));
    } catch (err: any) {
      console.error('Threads fetch error:', err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchThreads();
  }, []);

  const handleSelectAll = () => {
    if (selectedIds.length === filteredThreads.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(filteredThreads.map(t => t.id));
    }
  };

  const handleToggleSelect = (id: string) => {
    setSelectedIds(prev => 
      prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]
    );
  };

  const handleDelete = async () => {
    if (!selectedIds.length) return;
    if (confirm(`DELETION PROTOCOL: Permanent removal of ${selectedIds.length} conversation threads requested. Proceed?`)) {
      try {
        setLoading(true);
        const { error } = await supabase
          .from('communications')
          .delete()
          .in('id', selectedIds);
        
        if (error) throw error;
        
        setSelectedIds([]);
        await fetchThreads();
      } catch (err: any) {
        console.error('DELETION FAILED:', err);
        alert(`DELETION FAILED: ${err.message}`);
      } finally {
        setLoading(false);
      }
    }
  };

  const handleMerge = () => {
    if (selectedIds.length < 2) return;
    alert(`MERGE PROTOCOL: Consolidating ${selectedIds.length} conversation threads...`);
  };

  const filteredThreads = threads.filter(t => {
    const channelMatch = selectedChannel === 'ALL' || t.channel === selectedChannel;
    if (!channelMatch) return false;

    if (filterType === 'COMPANY') return !t.contacts?.is_enterprise_lead && !t.contacts?.enterprise_id;
    if (filterType === 'ENTERPRISE') return t.contacts?.is_enterprise_lead || !!t.contacts?.enterprise_id;
    
    return true;
  });

  return (
    <div className="bg-white rounded-[32px] shadow-2xl border border-slate-100 max-w-5xl w-full mx-auto animate-in fade-in zoom-in duration-300 flex flex-col max-h-[90vh] overflow-hidden">
      {/* Fixed Header */}
      <div className="flex justify-between items-start p-8 pb-6 border-b border-slate-50 bg-white/80 backdrop-blur-md z-20 sticky top-0">
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tighter leading-none mb-1 uppercase">Active Conversations</h1>
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em]">Real-time engagement across all verified channels.</p>
        </div>
        <button 
          onClick={onClose}
          className="p-2 hover:bg-slate-100 rounded-full text-slate-300 hover:text-slate-500 transition-colors"
        >
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={3} stroke="currentColor" className="w-5 h-5">
            <path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" />
          </svg>
        </button>
      </div>

      {/* Scrollable Content */}
      <div className="overflow-y-auto p-8 flex-1 custom-scrollbar bg-white">
        <div className="flex items-center justify-between mb-8">
          <ConversationFilter 
            selectedChannel={selectedChannel} 
            onChannelChange={setSelectedChannel} 
          />
          
          <div className="flex items-center bg-slate-100 p-1 rounded-xl border border-slate-200 shadow-inner">
            {[
              { id: 'ALL', label: 'All', icon: Globe },
              { id: 'COMPANY', label: 'Company', icon: Building2 },
              { id: 'ENTERPRISE', label: 'Enterprise', icon: Users }
            ].map(type => (
              <button
                key={type.id}
                onClick={() => setFilterType(type.id as any)}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg text-[9px] font-black uppercase tracking-widest transition-all ${
                  filterType === type.id 
                    ? 'bg-white text-black shadow-sm' 
                    : 'text-slate-400 hover:text-slate-600'
                }`}
              >
                <type.icon className="w-3.5 h-3.5" />
                {type.label}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <div className="flex flex-col items-center justify-center py-20 animate-pulse">
            <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center mb-6 border border-slate-100 shadow-inner">
               <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1} stroke="currentColor" className="w-10 h-10 text-slate-200">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 21a9.004 9.004 0 0 0 8.716-6.747M12 21a9.004 9.004 0 0 1-8.716-6.747M12 21c2.485 0 4.5-4.03 4.5-9S14.485 3 12 3m0 18c-2.485 0-4.5-4.03-4.5-9s2.015-9 4.5-9m0 18c-5.035 0-9-4.03-9-9s3.965-9 9-9 9 4.03 9 9-3.965 9-9 9Z" />
                </svg>
            </div>
            <div className="text-center">
              <h3 className="text-[11px] font-black text-slate-300 uppercase tracking-[0.4em] mb-2">Querying Active Thread Protocol...</h3>
              <div className="flex justify-center gap-1">
                <div className="w-1 h-1 bg-indigo-200 rounded-full animate-bounce [animation-delay:-0.3s]"></div>
                <div className="w-1 h-1 bg-indigo-300 rounded-full animate-bounce [animation-delay:-0.15s]"></div>
                <div className="w-1 h-1 bg-indigo-400 rounded-full animate-bounce"></div>
              </div>
            </div>
          </div>
        ) : (
          <>
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-[11px] font-black text-slate-900 uppercase tracking-[0.3em]">Active Thread List</h3>
              
              <div className="flex items-center gap-2">
                <button 
                  onClick={handleSelectAll}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-xl text-[9px] font-black uppercase tracking-widest transition-all"
                >
                  {selectedIds.length === filteredThreads.length ? 'Deselect All' : 'Select All'}
                </button>
                
                {selectedIds.length > 0 && (
                  <div className="flex items-center gap-2 animate-in slide-in-from-right-2">
                    <button 
                      onClick={handleMerge}
                      className="px-4 py-2 bg-indigo-50 text-indigo-600 border border-indigo-100 rounded-xl text-[9px] font-black uppercase tracking-widest hover:bg-indigo-100 transition-all"
                    >
                      Merge ({selectedIds.length})
                    </button>
                    <button 
                      onClick={handleDelete}
                      className="px-4 py-2 bg-rose-50 text-rose-600 border border-rose-100 rounded-xl text-[9px] font-black uppercase tracking-widest hover:bg-rose-100 transition-all"
                    >
                      Delete ({selectedIds.length})
                    </button>
                  </div>
                )}
              </div>
            </div>

            {filteredThreads.length > 0 ? (
              <div className="space-y-4">
                <AnimatePresence>
                  {filteredThreads.map((thread) => (
                    <motion.div
                      key={thread.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      onClick={() => handleToggleSelect(thread.id)}
                      className={`group flex items-center gap-6 p-6 border transition-all duration-300 cursor-pointer rounded-[24px] ${
                        selectedIds.includes(thread.id) 
                          ? 'bg-indigo-50/10 border-indigo-500 shadow-md' 
                          : 'bg-slate-50/50 hover:bg-white border-transparent hover:border-slate-100'
                      }`}
                    >
                      <div className={`w-5 h-5 rounded-md border-2 transition-all flex items-center justify-center flex-shrink-0 ${
                        selectedIds.includes(thread.id) ? 'bg-indigo-600 border-indigo-600' : 'bg-white border-slate-200 group-hover:border-slate-300'
                      }`}>
                        {selectedIds.includes(thread.id) && <svg className="w-3.5 h-3.5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={4}><path d="M5 13l4 4L19 7" /></svg>}
                      </div>

                      <div className={`w-14 h-14 rounded-2xl flex items-center justify-center flex-shrink-0 shadow-sm border ${
                        thread.direction === 'OUTBOUND' 
                          ? 'bg-indigo-600 border-indigo-700 text-white' 
                          : 'bg-white border-slate-100 text-slate-400'
                      }`}>
                        {thread.channel === 'EMAIL' ? (
                          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-6 h-6">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M21.75 6.75v10.5a2.25 2.25 0 0 1-2.25 2.25h-15a2.25 2.25 0 0 1-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0 0 19.5 4.5h-15a2.25 2.25 0 0 0-2.25 2.25m19.5 0v.243a2.25 2.25 0 0 1-1.07 1.916l-7.5 4.615a2.25 2.25 0 0 1-2.36 0L3.32 8.91a2.25 2.25 0 0 1-1.07-1.916V6.75" />
                          </svg>
                        ) : (
                          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-6 h-6">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M7.5 8.25h9m-9 3H12m-9.75 1.51c0 1.6 1.123 2.994 2.707 3.227 1.129.166 2.27.293 3.423.379.35.026.67.21.865.501L12 21l2.755-4.133a1.14 1.14 0 0 1 .865-.501 48.172 48.172 0 0 0 3.423-.379c1.584-.233 2.707-1.626 2.707-3.228V6.741c0-1.602-1.123-2.995-2.707-3.228A48.394 48.394 0 0 0 12 3c-2.392 0-4.744.175-7.043.513C3.373 3.746 2.25 5.14 2.25 6.741v6.018Z" />
                          </svg>
                        )}
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="flex justify-between items-start mb-1">
                          <h4 className="text-sm font-black text-slate-900 uppercase tracking-tight truncate">
                            {thread.contacts ? `${thread.contacts.first_name} ${thread.contacts.last_name}` : 'Unknown Node'}
                          </h4>
                          <span className="text-[9px] font-black text-slate-300 uppercase tracking-widest">
                            {new Date(thread.created_at).toLocaleDateString()}
                          </span>
                        </div>
                        <div className="flex items-center gap-2 mb-2">
                          <span className={`px-2 py-0.5 rounded-md text-[7px] font-black uppercase tracking-[0.2em] ${
                            thread.direction === 'OUTBOUND' ? 'bg-indigo-100 text-indigo-600' : 'bg-emerald-100 text-emerald-600'
                          }`}>
                            {thread.direction}
                          </span>
                          <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest truncate">
                            {thread.subject || 'No Subject'}
                          </span>
                        </div>
                        <p className="text-[11px] font-medium text-slate-500 line-clamp-1 italic">
                          "{thread.body}"
                        </p>
                      </div>

                      <div className="flex flex-col items-end gap-2">
                        <div className="flex -space-x-2">
                          {[1, 2].map(i => (
                            <div key={i} className="w-6 h-6 rounded-full border-2 border-white bg-slate-100 flex items-center justify-center text-[8px] font-black text-slate-400">
                              {i === 1 ? 'AI' : 'U'}
                            </div>
                          ))}
                        </div>
                        <span className="text-[8px] font-black text-indigo-500 uppercase tracking-widest">Active Thread</span>
                      </div>
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center py-20 opacity-20">
                <p className="text-[11px] font-black uppercase tracking-[0.4em]">No active threads found.</p>
              </div>
            )}
          </>
        )}
      </div>

      {/* Fixed Footer */}
      <div className="p-5 px-8 flex justify-between items-center text-[9px] font-bold text-slate-300 uppercase tracking-widest border-t border-slate-50 bg-slate-50/30 sticky bottom-0">
        <div className="flex items-center gap-1.5">
          <div className="w-2.5 h-2.5 rounded-full border-2 border-slate-200"></div>
          Neural Insertion Protocol 1.4 Active
        </div>
        <div>© 2025 AGYNTSYNC NEURAL CORE</div>
      </div>
    </div>
  );
};
