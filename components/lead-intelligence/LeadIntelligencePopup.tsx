
import React, { useState, useEffect } from 'react';
import { LeadHeader } from './LeadHeader';
import { NavigationTabs } from './NavigationTabs';
import { VerifiedInformation } from './VerifiedInformation';
import { AssignedTo } from './AssignedTo';
import { SocialMediaNodes } from './SocialMediaNodes';
import { OutreachChannels } from './OutreachChannels';
import { ActionButtons } from './ActionButtons';
import { ConversationEngine } from '../conversation-engine/ConversationEngine';
import { CommercialPipeline } from '../opportunities/CommercialPipeline';
import { ResearchTab } from './research/ResearchTab';
import { SummaryTab } from './summary/SummaryTab';
import { TimelineEntry } from './summary/TimelineItem';
import { db } from '../../lib/database';
import { useApp } from '../../App';

interface LeadIntelligencePopupProps {
  contact: {
    id: string;
    name: string;
    email: string;
    company: string;
    initials: string;
    phone?: string;
    jobTitle?: string;
    address?: string;
    raw?: any;
  };
  initialTab?: 'PROFILE' | 'CONVERSATIONS' | 'OPPORTUNITIES' | 'RESEARCH' | 'SUMMARY';
  onClose: () => void;
  onBack: () => void;
}

export const LeadIntelligencePopup: React.FC<LeadIntelligencePopupProps> = ({ contact: initialContact, initialTab = 'PROFILE', onClose, onBack }) => {
  const { tenantId, userProfile } = useApp();
  const [activeTab, setActiveTab] = useState<'PROFILE' | 'CONVERSATIONS' | 'OPPORTUNITIES' | 'RESEARCH' | 'SUMMARY'>(initialTab);
  const [contact, setContact] = useState({
    ...initialContact,
    phone: initialContact.phone || 'N/A',
    jobTitle: initialContact.jobTitle || 'N/A',
    address: initialContact.address || 'Location Unverified',
    assigned_to_email: initialContact.raw?.assigned_to_email || '',
    website_url: initialContact.raw?.website_url || 'N/A',
    city: initialContact.raw?.city || 'N/A',
    state: initialContact.raw?.state || 'N/A',
    zip_code: initialContact.raw?.zip_code || 'N/A',
    office_phone: initialContact.raw?.office_phone || 'N/A',
    office_ext: initialContact.raw?.office_ext || 'N/A',
    outreach_channels: initialContact.raw?.outreach_channels || ['LINKEDIN', 'EMAIL'],
    outreach_budget: initialContact.raw?.outreach_budget || 100,
    executive_summary: initialContact.raw?.executive_summary || ''
  });
  const [isSyncing, setIsSyncing] = useState(false);
  const [isEditingSummary, setIsEditingSummary] = useState(false);

  const [timeline, setTimeline] = useState<TimelineEntry[]>([]);

  useEffect(() => {
    async function loadContactTimeline() {
      try {
        const { data, error } = await db.contacts.getOne(initialContact.id);
        if (data) {
          const logs = data.research_logs || [];
          const mapped: TimelineEntry[] = logs.map((log: any) => ({
            id: log.id,
            type: (log.type === 'EMAIL' || log.type === 'CALL' || log.type === 'MEETING' || log.type === 'GIFT' || log.type === 'CREATED') ? log.type : 'CREATED',
            title: log.name || 'Activity Logged',
            description: log.details || '',
            timestamp: log.created_at || new Date().toISOString()
          }));
          
          mapped.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());

          if (mapped.length === 0) {
            mapped.push({
              id: '1',
              type: 'CREATED',
              title: 'Node Initialized',
              timestamp: initialContact.raw?.added_date || new Date().toISOString(),
              description: `Synchronized ${initialContact.name} to the neural database cluster.`
            });
          }

          setTimeline(mapped);
        }
      } catch (err) {
        console.error('Failed to load contact logs:', err);
      }
    }
    loadContactTimeline();
  }, [initialContact.id]);

  const addTimelineEntry = async (entry: Omit<TimelineEntry, 'id' | 'timestamp'>) => {
    try {
      const { data, error } = await db.research.addLog({
        contact_id: initialContact.id,
        name: entry.title,
        type: entry.type,
        details: entry.description
      });
      
      if (error) throw error;
      
      if (data) {
        const newEntry: TimelineEntry = {
          id: data.id,
          type: (data.type === 'EMAIL' || data.type === 'CALL' || data.type === 'MEETING' || data.type === 'GIFT' || data.type === 'CREATED') ? data.type : 'CREATED',
          title: data.name || entry.title,
          description: data.details || entry.description,
          timestamp: data.created_at || new Date().toISOString()
        };
        setTimeline(prev => [newEntry, ...prev]);
      }
    } catch (err) {
      console.error("Failed to save activity to DB:", err);
      // Native fallback
      const newEntry: TimelineEntry = {
        ...entry,
        id: Math.random().toString(36).substr(2, 9),
        timestamp: new Date().toISOString()
      };
      setTimeline(prev => [newEntry, ...prev]);
    }
  };

  const handleUpdateProfile = async (fields: Record<string, any>) => {
    setIsSyncing(true);
    try {
      const dbPayload: any = {};
      const dbFieldMap: Record<string, string> = {
        email: 'email',
        phone: 'phone',
        company: 'company',
        jobTitle: 'job_title',
        address: 'street_address',
        linkedin_url: 'linkedin_url',
        twitter_handle: 'twitter_handle',
        instagram_handle: 'instagram_handle',
        assigned_to_email: 'assigned_to_email',
        website_url: 'website_url',
        city: 'city',
        state: 'state',
        zip_code: 'zip_code',
        office_phone: 'office_phone',
        office_ext: 'office_ext',
        outreach_channels: 'outreach_channels',
        outreach_budget: 'outreach_budget',
        executive_summary: 'executive_summary'
      };

      Object.entries(fields).forEach(([key, val]) => {
        const dbKey = dbFieldMap[key] || key;
        dbPayload[dbKey] = val;
      });

      const { data, error } = await db.contacts.update(contact.id, dbPayload);
      
      if (error) throw error;

      // Update local state
      const updated = data?.contact || data || { ...contact.raw, ...dbPayload };
      
      setContact(prev => ({ 
        ...prev, 
        email: updated.email || prev.email,
        phone: updated.phone || prev.phone,
        company: updated.company || prev.company,
        jobTitle: updated.job_title || prev.jobTitle,
        address: updated.street_address || prev.address,
        assigned_to_email: updated.assigned_to_email || prev.assigned_to_email,
        website_url: updated.website_url || prev.website_url,
        city: updated.city || prev.city,
        state: updated.state || prev.state,
        zip_code: updated.zip_code || prev.zip_code,
        office_phone: updated.office_phone || prev.office_phone,
        office_ext: updated.office_ext || prev.office_ext,
        outreach_channels: updated.outreach_channels || prev.outreach_channels,
        outreach_budget: updated.outreach_budget || prev.outreach_budget,
        executive_summary: updated.executive_summary || prev.executive_summary,
        raw: updated
      }));
      
      addTimelineEntry({
        type: 'CREATED',
        title: 'Neural Attributes Synchronized',
        description: `Updated profile parameters for ${contact.name} via Edge Function uplink.`
      });
    } catch (err: any) {
      console.error('Database Sync Error:', err);
      alert(`Sync failure: ${err.message || 'Check terminal logs for rejection signature.'}`);
    } finally {
      setIsSyncing(false);
    }
  };

  const handleBack = () => {
    if (activeTab !== 'PROFILE') {
      setActiveTab('PROFILE');
    } else {
      onBack();
    }
  };

  const handleMerge = () => {
    alert(`MERGE PROTOCOL: Consolidating ${contact.name} with another node... (Logic pending selection)`);
  };

  const handleDelete = async () => {
    if (confirm(`DELETION PROTOCOL: Permanent removal of ${contact.name} requested. Proceed?`)) {
      try {
        setIsSyncing(true);
        const { error } = await db.contacts.delete(contact.id);
        if (error) throw error;
        onClose();
      } catch (err: any) {
        console.error('DELETION FAILED:', err);
        alert(`DELETION FAILED: ${err.message}`);
      } finally {
        setIsSyncing(false);
      }
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6">
      <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm animate-in fade-in duration-300" onClick={onClose} />
      
      <div className="relative bg-slate-50 rounded-[42px] shadow-2xl w-[95vw] lg:w-[80vw] h-[95vh] flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-500 border border-white/50">
        <LeadHeader onBack={handleBack} onClose={onClose} />
        
        <NavigationTabs activeTab={activeTab} onTabChange={setActiveTab} />
        
        <div className={`flex-1 overflow-y-auto custom-scrollbar p-8 pt-4`}>
          {activeTab === 'PROFILE' ? (
            <div className="space-y-8 pb-20">
              <div className="flex items-center gap-6 mb-10 px-4">
                <div className="w-24 h-24 bg-white rounded-[32px] shadow-xl border border-slate-100 flex items-center justify-center text-3xl font-black text-indigo-500 tracking-tighter">
                  {contact.initials}
                </div>
                <div>
                  <h2 className="text-3xl font-black text-slate-900 tracking-tighter mb-2 leading-none">{contact.name}</h2>
                  <div className="flex flex-wrap gap-2">
                    <span className="px-3 py-1 bg-indigo-50 text-indigo-500 rounded-full text-[9px] font-black uppercase tracking-widest border border-indigo-100">Verified Profile</span>
                    <span className="px-3 py-1 bg-emerald-50 text-emerald-500 rounded-full text-[9px] font-black uppercase tracking-widest border border-emerald-100">Integrity: {contact.raw?.node_integrity || '--'}%</span>
                  </div>
                </div>
              </div>

              {/* Executive Summary Section */}
              <div className="bg-white border border-slate-100 rounded-[32px] p-8 shadow-sm relative group">
                <div className="flex justify-between items-center mb-6">
                  <h3 className="text-[10px] font-black text-slate-800 uppercase tracking-[0.2em]">Executive Summary</h3>
                  <button 
                    onClick={() => {
                      if (isEditingSummary) {
                        handleUpdateProfile({ executive_summary: contact.executive_summary });
                      }
                      setIsEditingSummary(!isEditingSummary);
                    }}
                    className={`flex items-center gap-2 px-4 py-1.5 rounded-lg text-[9px] font-black uppercase tracking-widest transition-all ${
                      isEditingSummary 
                      ? 'bg-indigo-600 text-white shadow-lg' 
                      : 'border border-slate-100 text-slate-400 hover:bg-slate-50'
                    }`}
                  >
                    {isEditingSummary ? 'Save Summary' : 'Edit Summary'}
                  </button>
                </div>
                {isEditingSummary ? (
                  <textarea 
                    className="w-full bg-slate-50 border border-slate-100 rounded-2xl p-4 text-[11px] font-medium text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500/10 min-h-[120px] resize-none"
                    value={contact.executive_summary}
                    onChange={(e) => setContact({ ...contact, executive_summary: e.target.value })}
                    placeholder="Enter a high-level executive summary for this contact..."
                  />
                ) : (
                  <p className="text-[11px] font-medium text-slate-600 leading-relaxed italic">
                    {contact.executive_summary || "No executive summary available. Click edit to add strategic context."}
                  </p>
                )}
              </div>

              <VerifiedInformation 
                email={contact.email}
                phone={contact.phone}
                company={contact.company}
                jobTitle={contact.jobTitle}
                address={contact.address}
                city={contact.city}
                state={contact.state}
                zipCode={contact.zip_code}
                officePhone={contact.office_phone}
                officeExt={contact.office_ext}
                websiteUrl={contact.website_url}
                onUpdate={handleUpdateProfile}
              />


              <AssignedTo 
                tenantId={tenantId}
                currentValue={contact.assigned_to_email}
                currentUserEmail={userProfile?.email}
                onUpdate={(email) => handleUpdateProfile({ assigned_to_email: email })}
              />

              <SocialMediaNodes 
                data={{
                  linkedin_url: contact.raw?.linkedin_url,
                  twitter_handle: contact.raw?.twitter_handle,
                  instagram_handle: contact.raw?.instagram_handle
                }} 
                onUpdate={handleUpdateProfile} 
              />
              <OutreachChannels 
                selectedChannels={contact.outreach_channels}
                budget={contact.outreach_budget}
                onUpdate={handleUpdateProfile}
              />
              <ActionButtons 
                onDelete={handleDelete}
                onMerge={handleMerge}
              />
            </div>
          ) : activeTab === 'CONVERSATIONS' ? (
            <ConversationEngine contact={contact} />
          ) : activeTab === 'OPPORTUNITIES' ? (
            <CommercialPipeline contact={contact} />
          ) : activeTab === 'RESEARCH' ? (
            <ResearchTab 
              contactId={contact.id} 
              initialData={contact.raw} 
              onLogActivity={addTimelineEntry} 
            />
          ) : activeTab === 'SUMMARY' ? (
            <SummaryTab timeline={timeline} onAddActivity={addTimelineEntry} />
          ) : null}
        </div>

        <div className="px-8 py-4 bg-white/50 border-t border-slate-100 flex justify-between items-center text-[8px] font-bold text-slate-300 uppercase tracking-widest">
           <div className="flex items-center gap-1.5">
            <span className={`w-1.5 h-1.5 rounded-full ${isSyncing ? 'bg-amber-400 animate-pulse' : 'bg-emerald-400'}`}></span>
            Identity Hub Status: {isSyncing ? 'SYNCHRONIZING' : 'NOMINAL'}
          </div>
          <div className="flex items-center gap-4">
            <span>Uptime: 99.9%</span>
            <span>ID: {contact.id}</span>
          </div>
        </div>
      </div>
    </div>
  );
};
