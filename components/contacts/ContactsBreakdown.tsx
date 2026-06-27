import React, { useState, useEffect, useMemo } from 'react';
import { ContactsFilter } from './ContactsFilter';
import { ContactsSummary } from './ContactsSummary';
import { ContactsList } from './ContactsList';
import { DateRangePicker } from './DateRangePicker';
import { supabase } from '../../lib/supabase';
import { LeadIntelligencePopup } from '../lead-intelligence/LeadIntelligencePopup';
import { LeadProcessModal } from '../lead-intelligence/LeadProcessModal';
import { Building2, Users, Globe } from 'lucide-react';
import { useApp } from '../../App';
import { db } from '../../lib/database';

interface ContactsBreakdownProps {
  onClose: () => void;
}

export type Timeframe = 'DAY' | 'MONTH' | 'YEAR' | 'CUSTOM';

export const ContactsBreakdown: React.FC<ContactsBreakdownProps> = ({ onClose }) => {
  const { tenantId } = useApp();
  const [timeframe, setTimeframe] = useState<Timeframe>('MONTH');
  const [searchQuery, setSearchQuery] = useState('');
  const [startDate, setStartDate] = useState('2026-01-01');
  const [endDate, setEndDate] = useState('2026-01-31');
  const [contacts, setContacts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedContactData, setSelectedContactData] = useState<{ contact: any, tab?: any } | null>(null);
  const [filterType, setFilterType] = useState<'ALL' | 'COMPANY' | 'ENTERPRISE'>('ALL');
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [isMerging, setIsMerging] = useState(false);

  const fetchContacts = async () => {
    try {
      setLoading(true);
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data, error } = await supabase
        .from('contacts')
        .select('*')
        .or(`created_by.eq.${user.id},assigned_to_email.eq.${user.email}`)
        .order('created_at', { ascending: false });

      if (error) throw error;

      if (data) {
        const mapped = data.map((c: any) => ({
          id: c.id,
          initials: `${c.first_name?.[0] || ''}${c.last_name?.[0] || ''}` || '??',
          name: `${c.first_name} ${c.last_name}`,
          email: c.email || 'No Email',
          company: c.company || 'No Company',
          date: c.created_at ? new Date(c.created_at).toISOString().split('T')[0] : 'UNKNOWN',
          raw: c
        }));
        setContacts(mapped);
      }
    } catch (err) {
      console.error('Fetch error:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchContacts();
  }, []);

  const handleSelectAll = () => {
    if (selectedIds.length === filteredContacts.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(filteredContacts.map(c => c.id));
    }
  };

  const handleToggleSelect = (id: string) => {
    setSelectedIds(prev => 
      prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]
    );
  };

  const handleDelete = async () => {
    if (!selectedIds.length) return;
    if (confirm(`DELETION PROTOCOL: Permanent removal of ${selectedIds.length} nodes requested. Proceed?`)) {
      try {
        setLoading(true);
        const { error } = await supabase
          .from('contacts')
          .delete()
          .in('id', selectedIds);
        
        if (error) throw error;
        
        setSelectedIds([]);
        await fetchContacts();
      } catch (err: any) {
        console.error('DELETION FAILED:', err);
        alert(`DELETION FAILED: ${err.message}`);
      } finally {
        setLoading(false);
      }
    }
  };

  const handleMerge = async () => {
    if (selectedIds.length < 2) return;
    
    const targetId = selectedIds[0];
    const sourceIds = selectedIds.slice(1);
    
    if (!window.confirm(`Are you sure you want to merge ${sourceIds.length} contacts into the selected target? This action cannot be undone.`)) {
      return;
    }
    
    setIsMerging(true);
    try {
      for (const sourceId of sourceIds) {
        const { error } = await db.contacts.merge(sourceId, targetId, tenantId!);
        if (error) throw error;
      }
      
      alert('Contacts merged successfully.');
      setSelectedIds([]);
      fetchContacts();
    } catch (err) {
      console.error('Merge failed:', err);
      alert('Failed to merge contacts. Please try again.');
    } finally {
      setIsMerging(false);
    }
  };

  const filteredContacts = useMemo(() => {
    let result = contacts.filter(contact => 
      contact.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      contact.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      contact.company.toLowerCase().includes(searchQuery.toLowerCase())
    );

    if (filterType === 'COMPANY') {
      result = result.filter(c => c.raw.lead_type === 'LOCATION' || c.raw.lead_type === 'CONTACT');
    } else if (filterType === 'ENTERPRISE') {
      result = result.filter(c => c.raw.lead_type === 'ENTERPRISE' || c.raw.is_enterprise_lead);
    }

    if (timeframe === 'CUSTOM' && startDate && endDate) {
      result = result.filter(contact => {
        const contactDate = new Date(contact.date);
        const start = new Date(startDate);
        const end = new Date(endDate);
        return contactDate >= start && contactDate <= end;
      });
    }

    return result;
  }, [searchQuery, timeframe, startDate, endDate, contacts]);

  return (
    <div className="bg-white rounded-[32px] shadow-2xl border border-slate-100 max-w-5xl w-full mx-auto animate-in fade-in zoom-in duration-300 flex flex-col max-h-[90vh] overflow-hidden">
      {/* Fixed Header */}
      <div className="flex justify-between items-start p-6 pb-4 border-b border-slate-50 bg-white/80 backdrop-blur-md z-20 sticky top-0">
        <div>
          <h1 className="text-xl font-normal text-black leading-none mb-1">Contacts Added Breakdown</h1>
          <p className="text-[9px] font-normal text-slate-400">Track human-verified data entry and lead ingestion.</p>
        </div>
        <button 
          onClick={onClose}
          className="p-1.5 hover:bg-slate-100 rounded-full text-slate-300 hover:text-slate-500 transition-colors"
        >
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-5 h-5">
            <path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" />
          </svg>
        </button>
      </div>

      {/* Scrollable Content */}
      <div className="overflow-y-auto p-6 flex-1 custom-scrollbar bg-slate-50/10">
        <div className="flex items-center justify-between mb-6">
          <ContactsFilter 
            selectedTimeframe={timeframe} 
            onTimeframeChange={setTimeframe} 
          />
          
          <div className="flex items-center bg-slate-100 p-1 rounded-xl border border-slate-200">
            {[
              { id: 'ALL', label: 'All', icon: Globe },
              { id: 'COMPANY', label: 'Company', icon: Building2 },
              { id: 'ENTERPRISE', label: 'Enterprise', icon: Users }
            ].map(type => (
              <button
                key={type.id}
                onClick={() => setFilterType(type.id as any)}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg text-[9px] font-normal transition-all ${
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

        {timeframe === 'CUSTOM' && (
          <DateRangePicker 
            startDate={startDate}
            endDate={endDate}
            onStartDateChange={setStartDate}
            onEndDateChange={setEndDate}
            onApply={() => {}}
          />
        )}

        {loading ? (
          <div className="py-20 flex flex-col items-center justify-center opacity-40">
             <div className="w-10 h-10 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin mb-4"></div>
             <p className="text-[10px] font-normal">Syncing Nodes...</p>
          </div>
        ) : (
          <>
            <div className="flex items-center justify-between mb-4">
              <ContactsSummary count={filteredContacts.length} />
              
              <div className="flex items-center gap-2">
                <button 
                  onClick={handleSelectAll}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-xl text-[9px] font-normal transition-all"
                >
                  {selectedIds.length === filteredContacts.length ? 'Deselect All' : 'Select All'}
                </button>
                
                {selectedIds.length > 0 && (
                  <div className="flex items-center gap-2 animate-in slide-in-from-right-2">
                    <button 
                      onClick={handleMerge}
                      className="px-4 py-2 bg-indigo-50 text-indigo-600 border border-indigo-100 rounded-xl text-[9px] font-normal hover:bg-indigo-100 transition-all"
                    >
                      Merge ({selectedIds.length})
                    </button>
                    <button 
                      onClick={handleDelete}
                      className="px-4 py-2 bg-rose-50 text-rose-600 border border-rose-100 rounded-xl text-[9px] font-normal hover:bg-rose-100 transition-all"
                    >
                      Delete ({selectedIds.length})
                    </button>
                  </div>
                )}
              </div>
            </div>

            <ContactsList 
              contacts={filteredContacts} 
              searchQuery={searchQuery}
              onSearchChange={setSearchQuery}
              onSelectContact={(contact, tab) => setSelectedContactData({ contact, tab })}
              selectedIds={selectedIds}
              onToggleSelect={handleToggleSelect}
            />
          </>
        )}
      </div>

      {/* Lead Intelligence Overlay */}
      {selectedContactData && (
        selectedContactData.contact.raw?.status === 'Lead' ? (
          <LeadProcessModal 
            contact={selectedContactData.contact.raw}
            onClose={() => setSelectedContactData(null)}
            onUpdate={() => {
              // Refresh contacts list if needed
              window.location.reload(); // Simple refresh for now
            }}
          />
        ) : (
          <LeadIntelligencePopup 
            contact={selectedContactData.contact}
            initialTab={selectedContactData.tab}
            onClose={() => setSelectedContactData(null)}
            onBack={() => setSelectedContactData(null)}
          />
        )
      )}

      {/* Fixed Footer */}
      <div className="p-4 px-6 flex justify-between items-center text-[8px] font-normal text-slate-300 border-t border-slate-50 bg-slate-50/30 sticky bottom-0">
        <div className="flex items-center gap-1">
          <div className="w-2 h-2 rounded-full border border-slate-300"></div>
          Neural Insertion Protocol 1.4 Active
        </div>
        <div>© 2025 AGYNTSYNC NEURAL CORE</div>
      </div>
    </div>
  );
};