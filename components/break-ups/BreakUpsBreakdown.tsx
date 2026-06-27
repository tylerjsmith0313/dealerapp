
import React, { useState, useEffect } from 'react';
import { BreakUpsFilter, Timeframe } from './BreakUpsFilter';
import { MendingStrategy } from './MendingStrategy';
import { db } from '../../lib/database';
import { useApp } from '../../App';

interface BreakUpsBreakdownProps {
  onClose: () => void;
}

export const BreakUpsBreakdown: React.FC<BreakUpsBreakdownProps> = ({ onClose }) => {
  const { tenantId } = useApp();
  const [timeframe, setTimeframe] = useState<Timeframe>('MONTH');
  const [breakupContacts, setBreakupContacts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!tenantId) return;

    const fetchBreakups = async () => {
      setLoading(true);
      const { data: contacts } = await db.contacts.getAll(tenantId);
      if (!contacts) {
        setLoading(false);
        return;
      }

      const now = new Date();
      const filtered = contacts.filter(contact => {
        const lastActivity = new Date(contact.last_contacted_at || contact.updated_at || contact.created_at);
        const diffDays = Math.floor((now.getTime() - lastActivity.getTime()) / (1000 * 60 * 60 * 24));
        return diffDays >= 60 && diffDays < 90;
      });

      setBreakupContacts(filtered);
      setLoading(false);
    };

    fetchBreakups();
  }, [tenantId]);

  return (
    <div className="bg-white rounded-[32px] shadow-2xl border border-slate-100 max-w-5xl w-full mx-auto animate-in fade-in zoom-in duration-300 flex flex-col max-h-[90vh] overflow-hidden">
      {/* Fixed Header */}
      <div className="flex justify-between items-start p-8 pb-6 border-b border-slate-50 bg-white/80 backdrop-blur-md z-20 sticky top-0">
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tighter leading-none mb-1 uppercase">Break Ups (Last Contact)</h1>
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em]">Mend relationships with non-responders and lost momentum.</p>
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
        <BreakUpsFilter 
          selectedTimeframe={timeframe} 
          onTimeframeChange={setTimeframe} 
        />

        <MendingStrategy />

        <div>
          <h3 className="text-[11px] font-black text-slate-900 uppercase tracking-[0.3em] mb-4">Contacts Requiring Retouch</h3>
          
          {loading ? (
            <div className="py-12 flex justify-center">
              <div className="w-8 h-8 border-4 border-rose-100 border-t-rose-500 rounded-full animate-spin"></div>
            </div>
          ) : breakupContacts.length > 0 ? (
            <div className="grid grid-cols-1 gap-4">
              {breakupContacts.map(contact => (
                <div key={contact.id} className="bg-white border border-slate-100 rounded-2xl p-5 flex items-center justify-between group hover:border-rose-200 hover:shadow-sm transition-all duration-300">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-rose-50 rounded-2xl flex items-center justify-center text-rose-400 font-black text-sm shadow-inner group-hover:bg-rose-100 transition-colors">
                      {`${contact.first_name?.[0] || ''}${contact.last_name?.[0] || ''}`.toUpperCase()}
                    </div>
                    <div>
                      <h4 className="text-[11px] font-black text-slate-800 uppercase tracking-tight">{`${contact.first_name} ${contact.last_name}`}</h4>
                      <p className="text-[9px] font-bold text-slate-300 uppercase tracking-widest mt-1">
                        Last Contact: {new Date(contact.last_contacted_at || contact.updated_at || contact.created_at).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                  <button className="px-6 py-2.5 bg-white border border-rose-100 rounded-xl text-[9px] font-black text-rose-500 uppercase tracking-[0.2em] hover:bg-rose-50 hover:border-rose-200 transition-all active:scale-95 shadow-sm">
                    Start Retouch
                  </button>
                </div>
              ))}
            </div>
          ) : (
            <div className="bg-slate-50/30 border border-dashed border-slate-200 rounded-[32px] py-24 flex flex-col items-center justify-center text-center">
              <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center mb-6 shadow-sm border border-slate-100 text-slate-100">
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1} stroke="currentColor" className="w-8 h-8">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12Z" />
                </svg>
              </div>
              <p className="text-[10px] font-black text-slate-300 uppercase tracking-[0.4em]">No "Break Ups" currently recorded.</p>
            </div>
          )}
        </div>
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
