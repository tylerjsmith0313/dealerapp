import React, { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';
import { db } from '../../lib/database';

interface NotificationSignal {
  id: string;
  created_at: string;
  sender_email: string;
  target_tenant: string;
  target_user_email: string;
  signal_type: string;
  payload: any;
}

interface NotificationsViewProps {
  onClose: () => void;
}

export const NotificationsView: React.FC<NotificationsViewProps> = ({ onClose }) => {
  const [signals, setSignals] = useState<NotificationSignal[]>([]);
  const [loading, setLoading] = useState(true);
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [isLive, setIsLive] = useState(false);
  const [isPinging, setIsPinging] = useState(false);
  const [tenantId, setTenantId] = useState<string | null>(null);

  useEffect(() => {
    let email: string | null = null;

    async function initializeSignals() {
      try {
        setLoading(true);
        const { data: { user } } = await supabase.auth.getUser();
        if (!user || !user.email) return;
        
        email = user.email.toLowerCase().trim();
        setUserEmail(email);

        // Fetch tenant context for signal mapping
        const { data: profile } = await supabase
          .from('user_profiles')
          .select('tenant_id')
          .eq('id', user.id)
          .maybeSingle();
        
        if (profile?.tenant_id) setTenantId(profile.tenant_id);

        // Fetch existing signals targeted at this user email
        const { data, error } = await supabase
          .from('system_signals')
          .select('*')
          .eq('target_user_email', email)
          .order('created_at', { ascending: false })
          .limit(20);

        if (error) throw error;
        setSignals(data || []);
        
        // Setup Server-Filtered Real-time Subscription
        const channel = supabase
          .channel(`signals-uplink-${email.replace(/[@.]/g, '-')}`)
          .on(
            'postgres_changes',
            { 
              event: 'INSERT', 
              schema: 'public', 
              table: 'system_signals',
              filter: `target_user_email=eq.${email}` 
            },
            (payload) => {
              const newSignal = payload.new as NotificationSignal;
              setSignals(prev => [newSignal, ...prev]);
            }
          )
          .subscribe((status) => {
            setIsLive(status === 'SUBSCRIBED');
          });

        return () => {
          supabase.removeChannel(channel);
        };
      } catch (err) {
        console.error('Signal Handshake Failed:', err);
      } finally {
        setLoading(false);
      }
    }

    initializeSignals();
  }, []);

  const handleTestSignal = async () => {
    if (!userEmail || isPinging || !tenantId) return;
    
    setIsPinging(true);
    try {
      // Direct table insertion to avoid 'Failed to fetch' from missing Edge Functions
      const { error } = await db.signals.send({
        sender_email: 'LOCAL_TERMINAL',
        target_tenant: tenantId,
        target_user_email: userEmail,
        signal_type: 'WEBHOOK_DIAGNOSTIC',
        payload: { 
          status: 'PING',
          timestamp: new Date().toISOString(),
          client: 'Neural_UI_v1.6'
        }
      });

      if (error) throw error;
      console.log('Diagnostic Pulse Transmitted');
    } catch (err: any) {
      console.error('Diagnostic Packet Failed:', err);
      alert(`Diagnostic Failure: ${err.message || 'Check database connectivity.'}`);
    } finally {
      setTimeout(() => setIsPinging(false), 800);
    }
  };

  return (
    <div className="bg-[#0f172a] rounded-[48px] shadow-2xl border border-white/5 max-w-5xl w-full mx-auto animate-in fade-in zoom-in-95 duration-500 flex flex-col h-[85vh] overflow-hidden">
      {/* Terminal Header */}
      <div className="p-8 border-b border-white/5 flex justify-between items-center bg-black/20">
        <div className="flex items-center gap-4">
          <div className={`w-12 h-12 rounded-2xl flex items-center justify-center text-white shadow-xl transition-all duration-500 ${isLive ? 'bg-indigo-600 shadow-indigo-500/20' : 'bg-slate-800 opacity-50'}`}>
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-6 h-6">
              <path strokeLinecap="round" strokeLinejoin="round" d="M14.857 17.082a23.848 23.848 0 0 0 5.454-1.31A8.967 8.967 0 0 1 18 9.75V9A6 6 0 0 0 6 9v.75a8.967 8.967 0 0 1-2.312 6.022c1.733.64 3.56 1.085 5.455 1.31m5.714 0a24.255 24.255 0 0 1-5.714 0m5.714 0a3 3 0 1 1-5.714 0" />
            </svg>
          </div>
          <div>
            <h2 className="text-xl font-normal text-white leading-none mb-1">System Signals</h2>
            <div className="flex items-center gap-3">
              <p className="text-[10px] font-normal text-indigo-400 flex items-center gap-2">
                <span className={`w-1.5 h-1.5 rounded-full ${isLive ? 'bg-emerald-400 animate-pulse' : 'bg-rose-500'}`}></span>
                {isLive ? 'Uplink Status: Nominal' : 'Uplink Status: Offline'}
              </p>
              <span className="text-[8px] font-normal text-slate-500 bg-white/5 px-2 py-0.5 rounded border border-white/5">
                Target Node: {userEmail}
              </span>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <button 
            onClick={handleTestSignal}
            disabled={isPinging || !tenantId}
            className={`px-4 py-2 rounded-xl text-[9px] font-normal border border-white/5 transition-all flex items-center gap-2 ${isPinging ? 'bg-white/10 text-slate-500' : 'bg-white/5 text-slate-400 hover:bg-white/10 hover:text-white'}`}
          >
            {isPinging ? 'Transmitting...' : 'Diagnostic Ping'}
          </button>
          <button onClick={onClose} className="p-2 hover:bg-white/5 rounded-xl text-slate-400 transition-colors">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={3}><path d="M6 18L18 6M6 6l12 12" /></svg>
          </button>
        </div>
      </div>

      {/* Signals Feed */}
      <div className="flex-1 overflow-y-auto p-8 space-y-4 custom-scrollbar bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')]">
        {loading ? (
          <div className="h-full flex flex-col items-center justify-center opacity-30">
            <div className="w-10 h-10 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin mb-4"></div>
            <p className="text-[10px] font-normal text-white">Awaiting Packets...</p>
          </div>
        ) : signals.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center opacity-20 text-center px-10">
             <svg className="w-20 h-20 text-slate-500 mb-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M12 21a9.004 9.004 0 0 0 8.716-6.747M12 21a9.004 9.004 0 0 1-8.716-6.747M12 21c2.485 0 4.5-4.03 4.5-9S14.485 3 12 3m0 18c-2.485 0-4.5-4.03-4.5-9s2.015-9 4.5-9m0 18c-5.035 0-9-4.03-9-9s3.965-9 9-9 9 4.03 9 9-3.965 9-9 9Z" /></svg>
             <p className="text-[11px] font-normal text-white">No signals targeted at this node</p>
          </div>
        ) : (
          signals.map((signal) => (
            <div key={signal.id} className="bg-white/5 border border-white/10 rounded-3xl p-6 hover:bg-white/[0.07] transition-all group animate-in slide-in-from-right-2 duration-300">
              <div className="flex justify-between items-start mb-4">
                <div className="space-y-1">
                  <span className="text-[8px] font-normal text-indigo-400 bg-indigo-500/10 px-2 py-0.5 rounded">
                    {signal.signal_type}
                  </span>
                  <h4 className="text-[13px] font-normal text-white">Source: {signal.sender_email}</h4>
                </div>
                <span className="text-[9px] font-normal text-slate-500">
                  {new Date(signal.created_at).toLocaleString()}
                </span>
              </div>
              <div className="grid grid-cols-2 gap-6 pt-4 border-t border-white/5">
                <div>
                  <p className="text-[8px] font-normal text-slate-500 mb-1">Target Tenant</p>
                  <p className="text-[11px] font-normal text-indigo-100 truncate">{signal.target_tenant}</p>
                </div>
                <div>
                  <p className="text-[8px] font-normal text-slate-500 mb-1">Payload Trace</p>
                  <p className="text-[10px] font-mono text-slate-400 truncate max-w-[200px]">
                    {typeof signal.payload === 'object' ? JSON.stringify(signal.payload) : signal.payload}
                  </p>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      <div className="p-6 bg-black/40 border-t border-white/5 flex justify-center">
        <button 
          onClick={onClose}
          className="px-10 py-4 bg-white/5 hover:bg-white/10 text-white rounded-2xl text-[10px] font-normal border border-white/10 transition-all active:scale-95 shadow-lg"
        >
          Return to Hub
        </button>
      </div>
    </div>
  );
};