
import React, { useState, useEffect } from 'react';
import { WitheringFilter, Timeframe } from './WitheringFilter';
import { RecaptureStrategy } from './RecaptureStrategy';
import { WitheringItem } from './WitheringItem';
import { db } from '../../lib/database';
import { useApp } from '../../App';

interface WitheringBreakdownProps {
  onClose: () => void;
}

export const WitheringBreakdown: React.FC<WitheringBreakdownProps> = ({ onClose }) => {
  const { tenantId } = useApp();
  const [timeframe, setTimeframe] = useState<Timeframe>('MONTH');
  const [witheringContacts, setWitheringContacts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!tenantId) return;

    const fetchWithering = async () => {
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
        // Withering is 30-59 days
        return diffDays >= 30 && diffDays < 60;
      });

      setWitheringContacts(filtered);
      setLoading(false);
    };

    fetchWithering();
  }, [tenantId]);

  return (
    <div className="bg-white rounded-[32px] shadow-2xl border border-slate-100 max-w-5xl w-full mx-auto animate-in fade-in zoom-in duration-300 flex flex-col max-h-[90vh] overflow-hidden">
      {/* Fixed Header */}
      <div className="flex justify-between items-start p-8 pb-6 border-b border-slate-50 bg-white/80 backdrop-blur-md z-20 sticky top-0">
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tighter leading-none mb-1 uppercase">Withering (Last Contact)</h1>
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em]">Recapture interest from low engagement nodes.</p>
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
        <WitheringFilter 
          selectedTimeframe={timeframe} 
          onTimeframeChange={setTimeframe} 
        />

        <RecaptureStrategy />

        <div>
          <h3 className="text-[11px] font-black text-slate-900 uppercase tracking-[0.3em] mb-4">Contacts Requiring Recapture</h3>
          
          {loading ? (
            <div className="py-12 flex justify-center">
              <div className="w-8 h-8 border-4 border-orange-100 border-t-orange-500 rounded-full animate-spin"></div>
            </div>
          ) : witheringContacts.length > 0 ? (
            <div className="grid grid-cols-1 gap-4">
              {witheringContacts.map(contact => (
                <WitheringItem 
                  key={contact.id}
                  name={`${contact.first_name} ${contact.last_name}`}
                  lastContact={new Date(contact.last_contacted_at || contact.updated_at || contact.created_at).toLocaleDateString()}
                  initials={`${contact.first_name?.[0] || ''}${contact.last_name?.[0] || ''}`.toUpperCase()}
                />
              ))}
            </div>
          ) : (
            <div className="bg-slate-50/30 border border-dashed border-slate-200 rounded-[32px] py-24 flex flex-col items-center justify-center text-center">
              <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center mb-6 shadow-sm border border-slate-100 text-slate-100">
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1} stroke="currentColor" className="w-8 h-8">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12Z" />
                </svg>
              </div>
              <p className="text-[10px] font-black text-slate-300 uppercase tracking-[0.4em]">No "Withering" currently recorded.</p>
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
