import React, { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';

interface Contact {
  id: string;
  name: string;
  first_name?: string;
  last_name?: string;
  email?: string;
  company?: string;
  phone?: string;
  initials: string;
}

const SEED_CONTACTS: Contact[] = [
  { id: 'c_fallback_1', name: 'PATRICK THORNE', first_name: 'PATRICK', last_name: 'THORNE', email: 'patrick@thorne.ai', company: 'Thorne Neural Network', phone: '+1 (555) 723-0199', initials: 'PT' },
  { id: 'c_fallback_2', name: 'JANE SMITH', first_name: 'JANE', last_name: 'SMITH', email: 'jane.smith0313@gmail.com', company: 'Synapse Core', phone: '+1 (555) 883-9912', initials: 'JS' },
  { id: 'c_fallback_3', name: 'ROBERT BROWN', first_name: 'ROBERT', last_name: 'BROWN', email: 'robert@browncreative.co', company: 'Digital Agency', phone: '+1 (555) 441-2831', initials: 'RB' },
  { id: 'c_fallback_4', name: 'ALICE JOHNSON', first_name: 'ALICE', last_name: 'JOHNSON', email: 'alice.johnson@enterprises.com', company: 'Partner Ecosystem', phone: '+1 (555) 303-4900', initials: 'AJ' },
];

interface ContactSelectorProps {
  selectedIds: string[];
  onChange: (ids: string[]) => void;
}

export const ContactSelector: React.FC<ContactSelectorProps> = ({ selectedIds, onChange }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [dbContacts, setDbContacts] = useState<Contact[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchContacts = async () => {
      setLoading(true);
      try {
        const { data, error } = await supabase
          .from('contacts')
          .select('*')
          .order('first_name', { ascending: true });

        if (!error && data && data.length > 0) {
          const mapped: Contact[] = data.map((c: any) => {
            const fName = c.first_name || '';
            const lName = c.last_name || '';
            const fullName = `${fName} ${lName}`.trim() || c.company || 'UNKNOWN';
            
            let initials = '??';
            if (fName && lName) {
              initials = (fName[0] + lName[0]).toUpperCase();
            } else if (fullName) {
              initials = fullName.substring(0, 2).toUpperCase();
            }

            return {
              id: c.id,
              name: fullName,
              first_name: fName,
              last_name: lName,
              email: c.email || '',
              company: c.company || '',
              phone: c.phone || '',
              initials
            };
          });
          setDbContacts(mapped);
        } else {
          setDbContacts(SEED_CONTACTS);
        }
      } catch (err) {
        console.warn("Could not query contacts from Supabase: ", err);
        setDbContacts(SEED_CONTACTS);
      } finally {
        setLoading(false);
      }
    };

    fetchContacts();
  }, []);

  const toggleContact = (id: string) => {
    if (selectedIds.includes(id)) {
      onChange(selectedIds.filter(i => i !== id));
    } else {
      onChange([...selectedIds, id]);
    }
  };

  const getActiveContactsList = () => {
    return dbContacts.length > 0 ? dbContacts : SEED_CONTACTS;
  };

  const activeList = getActiveContactsList();
  const selectedContacts = activeList.filter(c => selectedIds.includes(c.id));

  return (
    <div className="space-y-3">
      <label className="block text-[10px] font-black text-slate-400 uppercase tracking-[0.25em] ml-1">Attach Contact from Thorne Neural Network</label>
      
      <div className="flex flex-wrap gap-2 min-h-[48px] p-3 bg-slate-50/50 border border-slate-100 rounded-2xl">
        {selectedContacts.map(contact => (
          <div key={contact.id} className="flex items-center gap-2 pl-1 pr-2 py-1 bg-white border border-indigo-100 rounded-xl shadow-sm animate-in zoom-in-95">
            <div className="w-5 h-5 bg-indigo-50 text-indigo-600 rounded-lg flex items-center justify-center text-[8px] font-black">
              {contact.initials}
            </div>
            <span className="text-[9px] font-black text-slate-700 uppercase">{contact.name}</span>
            <button type="button" onClick={() => toggleContact(contact.id)} className="text-slate-300 hover:text-rose-500 transition-colors">
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={3} stroke="currentColor" className="w-3 h-3">
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        ))}
        
        <button 
          type="button"
          onClick={() => setIsOpen(!isOpen)}
          className="flex items-center gap-2 px-3 py-1 text-[9px] font-black text-indigo-500 uppercase tracking-widest hover:bg-white rounded-xl transition-all"
        >
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={3} stroke="currentColor" className="w-3 h-3">
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
          </svg>
          Select Node
        </button>
      </div>

      {isOpen && (
        <div className="bg-white border border-slate-100 rounded-2xl p-2 shadow-xl animate-in slide-in-from-top-2 duration-300 max-h-48 overflow-y-auto custom-scrollbar-thin">
          {activeList.map(contact => (
            <button
              key={contact.id}
              type="button"
              onClick={() => toggleContact(contact.id)}
              className={`w-full flex items-center justify-between p-3 rounded-xl transition-colors ${
                selectedIds.includes(contact.id) ? 'bg-indigo-50 text-indigo-700' : 'hover:bg-slate-50 text-slate-600'
              }`}
            >
              <div className="text-left flex items-center gap-3">
                <div className="w-8 h-8 bg-slate-100 rounded-lg flex items-center justify-center text-[10px] font-black">
                  {contact.initials}
                </div>
                <div>
                  <span className="text-[10px] font-black uppercase tracking-tight block leading-tight">{contact.name}</span>
                  {contact.email && <span className="text-[8.5px] text-slate-400 font-mono block">{contact.email}</span>}
                </div>
              </div>
              {selectedIds.includes(contact.id) && (
                <svg xmlns="http://www.w3.org/2500/svg" fill="none" viewBox="0 0 24 24" strokeWidth={3} stroke="currentColor" className="w-4 h-4 text-indigo-600 shrink-0">
                  <path strokeLinecap="round" strokeLinejoin="round" d="m4.5 12.75 6 6 9-13.5" />
                </svg>
              )}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};
