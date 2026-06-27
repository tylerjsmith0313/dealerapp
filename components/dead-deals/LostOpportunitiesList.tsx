
import React, { useState, useEffect } from 'react';
import { db } from '../../lib/database';
import { useApp } from '../../App';

export const LostOpportunitiesList: React.FC = () => {
  const { tenantId } = useApp();
  const [deadContacts, setDeadContacts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!tenantId) return;

    const fetchDead = async () => {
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
        return diffDays >= 90;
      });

      setDeadContacts(filtered);
      setLoading(false);
    };

    fetchDead();
  }, [tenantId]);

  return (
    <div className="mt-8">
      <h3 className="text-[11px] font-black text-slate-900 uppercase tracking-[0.3em] mb-4">Lost Opportunities</h3>
      
      {loading ? (
        <div className="py-12 flex justify-center">
          <div className="w-8 h-8 border-4 border-slate-100 border-t-slate-500 rounded-full animate-spin"></div>
        </div>
      ) : deadContacts.length > 0 ? (
        <div className="grid grid-cols-1 gap-4">
          {deadContacts.map(contact => (
            <div key={contact.id} className="bg-white border border-slate-100 rounded-2xl p-5 flex items-center justify-between group hover:border-slate-200 hover:shadow-sm transition-all duration-300">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-slate-50 rounded-2xl flex items-center justify-center text-slate-400 font-black text-sm shadow-inner group-hover:bg-slate-100 transition-colors">
                  {`${contact.first_name?.[0] || ''}${contact.last_name?.[0] || ''}`.toUpperCase()}
                </div>
                <div>
                  <h4 className="text-[11px] font-black text-slate-800 uppercase tracking-tight">{`${contact.first_name} ${contact.last_name}`}</h4>
                  <p className="text-[9px] font-bold text-slate-300 uppercase tracking-widest mt-1">
                    Last Activity: {new Date(contact.last_contacted_at || contact.updated_at || contact.created_at).toLocaleDateString()}
                  </p>
                </div>
              </div>
              <div className="px-4 py-1.5 bg-slate-50 rounded-lg text-[8px] font-black text-slate-400 uppercase tracking-widest">
                90+ Days Inactive
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="bg-slate-50/20 border border-dashed border-slate-200 rounded-[32px] py-28 flex flex-col items-center justify-center text-center">
          <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center mb-6 shadow-sm border border-slate-100 text-slate-100">
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1} stroke="currentColor" className="w-8 h-8">
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m9-.75a9 9 0 1 1-18 0 9 9 0 0 1 18 0Zm-9 3.75h.008v.008H12v-.008Z" />
            </svg>
          </div>
          <p className="text-[10px] font-black text-slate-300 uppercase tracking-[0.4em]">No lost deals recorded.</p>
        </div>
      )}
    </div>
  );
};
