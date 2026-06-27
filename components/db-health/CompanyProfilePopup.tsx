
import React, { useState, useEffect } from 'react';
import { db } from '../../lib/database';
import { useApp } from '../../App';
import { Upload, Plus, X, Building2, MapPin, Globe, Loader2, Link as LinkIcon, Search, Pencil, Trash2 } from 'lucide-react';
import { BulkUploadModal } from '../enterprise/BulkUploadModal';
import { ScrubWebsiteModal } from '../enterprise/ScrubWebsiteModal';

interface CompanyProfilePopupProps {
  companyName: string;
  onClose: () => void;
  onSelectContact: (contact: any) => void;
}

export const CompanyProfilePopup: React.FC<CompanyProfilePopupProps> = ({ companyName, onClose, onSelectContact }) => {
  const { tenantId } = useApp();
  const [employees, setEmployees] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [activeTab, setActiveTab] = useState<'METADATA' | 'LOCATIONS'>('LOCATIONS');
  const [expandedLocation, setExpandedLocation] = useState<string | null>(null);
  const [isAddingLocation, setIsAddingLocation] = useState(false);
  const [editingLocationId, setEditingLocationId] = useState<string | null>(null);
  const [isBulkUploadOpen, setIsBulkUploadOpen] = useState(false);
  const [isScrubModalOpen, setIsScrubModalOpen] = useState(false);
  const [newLocation, setNewLocation] = useState({
    name: '',
    address: '',
    city: '',
    phone: ''
  });
  
  const [metadata, setMetadata] = useState({
    url: '',
    phone: '',
    street: '',
    city: '',
    linkedin: '',
    twitter: '',
    instagram: ''
  });

  const [enterprise, setEnterprise] = useState<any | null>(null);

  useEffect(() => {
    async function loadData() {
      if (!tenantId) return;
      setLoading(true);
      const { data: contactsData } = await db.contacts.getByCompany(tenantId, companyName);
      if (contactsData) {
        setEmployees(contactsData);
        
        // Check if this is an enterprise
        const enterpriseContact = contactsData.find(c => c.enterprise_id);
        if (enterpriseContact) {
          const { data: entData } = await db.enterprise.getOne(enterpriseContact.enterprise_id);
          if (entData) {
            setEnterprise(entData);
            setMetadata({
              url: entData.website_url || '',
              phone: entData.phone || '',
              street: entData.street_address || '',
              city: entData.city || '',
              linkedin: entData.linkedin_url || '',
              twitter: entData.twitter_handle || '',
              instagram: entData.instagram_handle || ''
            });
          }
        } else {
          // Extract metadata from the most complete profile
          const source = contactsData.find(c => c.website_url || c.phone || c.street_address) || contactsData[0];
          if (source) {
            setMetadata({
              url: source.website_url || '',
              phone: source.phone || '',
              street: source.street_address || '',
              city: source.city || '',
              linkedin: source.linkedin_url || '',
              twitter: source.twitter_handle || '',
              instagram: source.instagram_handle || ''
            });
          }
        }
      }
      setLoading(false);
    }
    loadData();
  }, [companyName, tenantId]);

  const handleSave = async () => {
    setIsSaving(true);
    try {
      if (enterprise) {
        // Update Enterprise record
        await db.enterprise.update(enterprise.id, {
          website_url: metadata.url,
          linkedin_url: metadata.linkedin,
          twitter_handle: metadata.twitter,
          instagram_handle: metadata.instagram
        });
      }

      // Synchronize metadata across all linked personnel in this organization
      const updatePromises = employees.map(emp => 
        db.contacts.update(emp.id, {
          website_url: metadata.url,
          linkedin_url: metadata.linkedin,
          twitter_handle: metadata.twitter,
          instagram_handle: metadata.instagram
        })
      );

      await Promise.all(updatePromises);
      setIsEditing(false);
      
      // Refresh local employee list to show updated metadata
      const { data } = await db.contacts.getByCompany(tenantId!, companyName);
      if (data) setEmployees(data);

    } catch (err: any) {
      console.error('Corporate Sync Error:', err);
      alert(`Sync failure: ${err.message || 'Check network connection.'}`);
    } finally {
      setIsSaving(false);
    }
  };

  const handleAddLocation = async () => {
    if (!newLocation.address || !newLocation.city || !newLocation.name) {
      alert('Location Name, Address, and City are required for a new location node.');
      return;
    }

    setIsSaving(true);
    try {
      const { error } = await db.contacts.create({
        tenant_id: tenantId!,
        company: companyName,
        first_name: 'Location',
        last_name: 'Node',
        street_address: newLocation.address,
        city: newLocation.city,
        phone: newLocation.phone,
        job_title: newLocation.name, // Use job_title to store the specific location name for display in logic
        status: 'LEAD',
        website_url: metadata.url,
        node_integrity: 50
      });

      if (error) throw error;

      // Refresh data
      const { data } = await db.contacts.getByCompany(tenantId!, companyName);
      if (data) setEmployees(data);
      
      setIsAddingLocation(false);
      setNewLocation({ name: '', address: '', city: '', phone: '' });
    } catch (err: any) {
      console.error('Add Location Error:', err);
      alert(`Failed to add location: ${err.message}`);
    } finally {
      setIsSaving(false);
    }
  };

  const handleUpdateLocation = async (id: string, updatedData: any) => {
    setIsSaving(true);
    try {
      const { error } = await db.contacts.update(id, {
        job_title: updatedData.name,
        street_address: updatedData.address,
        city: updatedData.city,
        phone: updatedData.phone
      });

      if (error) throw error;

      // Refresh data
      const { data: contactsData } = await db.contacts.getByCompany(tenantId!, companyName);
      if (contactsData) setEmployees(contactsData);
      setEditingLocationId(null);
    } catch (err: any) {
      console.error('Update Location Error:', err);
      alert(`Failed to update location node: ${err.message || 'Quantum integrity failure.'}`);
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteLocation = async (id: string) => {
    if (!confirm('Are you sure you want to terminate this physical location node? Associated human leads will remain in the database but will become unmapped.')) return;
    
    setIsSaving(true);
    try {
      const { error } = await db.contacts.delete(id);
      
      if (error) throw error;

      // Refresh data
      const { data: contactsData } = await db.contacts.getByCompany(tenantId!, companyName);
      if (contactsData) {
        setEmployees(contactsData);
      } else {
        setEmployees([]);
      }
      
      // If the deleted node was the expanded one, collapse it
      setExpandedLocation(null);
      
    } catch (err: any) {
      console.error('Delete Location Error:', err);
      alert(`Termination failed: ${err.message || 'System rejection.'}`);
    } finally {
      setIsSaving(false);
    }
  };

  const locations = React.useMemo(() => {
    const map = new Map();
    employees.forEach(emp => {
      // Use location_id as primary key, fallback to street address
      const locKey = emp.location_id || `${emp.street_address || 'Unknown'}-${emp.city || 'Unknown'}`;
      if (!map.has(locKey)) {
        map.set(locKey, {
          address: emp.street_address || 'No Address Provided',
          city: emp.city || 'No City Provided',
          phone: emp.phone,
          contacts: [],
          locationLead: null
        });
      }
      const loc = map.get(locKey);
      const isPlaceholder = emp.first_name === 'Location' || emp.first_name === 'Lead';
      
      if (isPlaceholder) {
        loc.locationLead = emp;
      } else {
        loc.contacts.push(emp);
      }
    });
    return Array.from(map.values());
  }, [employees]);

  return (
    <div className="fixed inset-0 z-[150] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-md animate-in fade-in duration-300" onClick={onClose} />
      
      <div className="relative bg-white rounded-[42px] shadow-2xl w-full max-w-4xl h-[85vh] flex flex-col overflow-hidden animate-in zoom-in-95 duration-500 border border-white">
        {/* Header */}
        <div className="p-8 border-b border-slate-50 flex justify-between items-center bg-slate-50/30">
          <div className="flex items-center gap-5">
            <div className="w-14 h-14 bg-indigo-600 rounded-2xl flex items-center justify-center text-white shadow-lg">
              <svg className="w-7 h-7" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                <path d="M2.25 21h19.5m-18-18v18m10.5-18v18m6-13.5V21M6.75 6.75h.75m-.75 3h.75m-.75 3h.75m3-6h.75m-.75 3h.75m-.75 3h.75M6.75 21v-3.375c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125V21M3 3h12m-.75 4.5H21m-3.75 3.75h.008v.008h-.008v-.008Zm0 3h.008v.008h-.008v-.008Zm3-3h.008v.008h-.008v-.008Zm0 3h.008v.008h-.008v-.008Z" />
              </svg>
            </div>
            <div>
              <h2 className="text-2xl font-black text-slate-900 tracking-tighter leading-none mb-1">{companyName}</h2>
              <p className="text-[10px] font-black text-indigo-500 uppercase tracking-[0.2em]">Corporate Entity Node</p>
            </div>
          </div>
          
          <div className="flex items-center gap-3">
            {!isEditing ? (
              <button 
                onClick={() => setIsEditing(true)}
                className="px-6 py-2.5 bg-white border border-slate-200 rounded-xl text-[10px] font-black uppercase tracking-widest text-slate-500 hover:border-indigo-200 hover:text-indigo-600 transition-all shadow-sm active:scale-95"
              >
                Edit Profile
              </button>
            ) : (
              <div className="flex gap-2">
                <button 
                  onClick={() => setIsEditing(false)}
                  className="px-6 py-2.5 bg-white text-slate-400 text-[10px] font-black uppercase tracking-widest hover:text-slate-600"
                >
                  Cancel
                </button>
                <button 
                  onClick={handleSave}
                  disabled={isSaving}
                  className="px-8 py-2.5 bg-indigo-600 text-white rounded-xl text-[10px] font-black uppercase tracking-widest shadow-lg shadow-indigo-100 hover:bg-indigo-700 transition-all active:scale-95 disabled:opacity-50"
                >
                  {isSaving ? 'Saving...' : 'Commit Changes'}
                </button>
              </div>
            )}
            <div className="w-px h-6 bg-slate-100 mx-2" />
            <button onClick={onClose} className="p-2 hover:bg-white rounded-xl text-slate-300 hover:text-slate-500 transition-all border border-transparent hover:border-slate-100">
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}><path d="M6 18L18 6M6 6l12 12" /></svg>
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-10 space-y-12 custom-scrollbar">
          {/* Tab Switcher */}
          <div className="flex bg-slate-100 p-1 rounded-2xl border border-slate-200 shadow-inner w-fit">
            <button 
              onClick={() => setActiveTab('METADATA')}
              className={`px-6 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${activeTab === 'METADATA' ? 'bg-white text-indigo-600 shadow-md' : 'text-slate-400 hover:text-slate-600'}`}
            >
              Metadata
            </button>
            <button 
              onClick={() => setActiveTab('LOCATIONS')}
              className={`px-6 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${activeTab === 'LOCATIONS' ? 'bg-white text-indigo-600 shadow-md' : 'text-slate-400 hover:text-slate-600'}`}
            >
              Locations ({locations.length})
            </button>
          </div>

          {activeTab === 'METADATA' ? (
            <>
              {/* Metadata Grid */}
              <div className="space-y-6">
                <h3 className="text-[11px] font-black text-slate-900 uppercase tracking-[0.3em] mb-4">Corporate Metadata</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <InfoField 
                    label="Website URL" 
                    value={metadata.url} 
                    isEditing={isEditing} 
                    onChange={(v) => setMetadata({...metadata, url: v})} 
                    placeholder="https://acmecorp.com"
                  />
                  <InfoField 
                    label="Primary Phone" 
                    value={metadata.phone} 
                    isEditing={isEditing} 
                    onChange={(v) => setMetadata({...metadata, phone: v})} 
                    placeholder="+1 (555) 000-0000"
                  />
                  <InfoField 
                    label="Street Address" 
                    value={metadata.street} 
                    isEditing={isEditing} 
                    onChange={(v) => setMetadata({...metadata, street: v})} 
                    placeholder="123 Corporate Way"
                  />
                  <InfoField 
                    label="City / Region" 
                    value={metadata.city} 
                    isEditing={isEditing} 
                    onChange={(v) => setMetadata({...metadata, city: v})} 
                    placeholder="New York, NY"
                  />
                </div>
              </div>

              {/* Social Nodes */}
              <div className="space-y-6">
                <h3 className="text-[11px] font-black text-slate-900 uppercase tracking-[0.3em] mb-4">Social Signatures</h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <SocialField 
                    label="LinkedIn" 
                    value={metadata.linkedin} 
                    isEditing={isEditing} 
                    onChange={(v) => setMetadata({...metadata, linkedin: v})}
                    icon={<LinkedInIcon />}
                  />
                  <SocialField 
                    label="Twitter / X" 
                    value={metadata.twitter} 
                    isEditing={isEditing} 
                    onChange={(v) => setMetadata({...metadata, twitter: v})}
                    icon={<TwitterIcon />}
                  />
                  <SocialField 
                    label="Instagram" 
                    value={metadata.instagram} 
                    isEditing={isEditing} 
                    onChange={(v) => setMetadata({...metadata, instagram: v})}
                    icon={<InstaIcon />}
                  />
                </div>
              </div>
            </>
          ) : (
            /* Locations Tab */
            <div className="space-y-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-[11px] font-black text-slate-900 uppercase tracking-[0.3em]">Organization Footprint</h3>
                <div className="flex items-center gap-2">
                  <button 
                    onClick={() => setIsScrubModalOpen(true)}
                    className="flex items-center gap-2 px-4 py-2 bg-indigo-50 border border-indigo-100 text-indigo-600 rounded-xl text-[9px] font-black uppercase tracking-widest hover:bg-indigo-100 transition-all active:scale-95 shadow-sm"
                  >
                    <Search className="w-3.5 h-3.5" />
                    Scrub Website
                  </button>
                  <button 
                    onClick={() => setIsBulkUploadOpen(true)}
                    className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 text-slate-500 rounded-xl text-[9px] font-black uppercase tracking-widest hover:border-indigo-200 hover:text-indigo-600 transition-all active:scale-95 shadow-sm"
                  >
                    <Upload className="w-3.5 h-3.5" />
                    Bulk Upload
                  </button>
                  <button 
                    onClick={() => setIsAddingLocation(true)}
                    className="flex items-center gap-2 px-4 py-2 bg-black text-white rounded-xl text-[9px] font-black uppercase tracking-widest hover:bg-zinc-800 transition-all active:scale-95 shadow-lg shadow-black/5"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Add Location
                  </button>
                </div>
              </div>

              {isAddingLocation && (
                <div className="bg-slate-50 border border-slate-200 rounded-[32px] p-8 space-y-6 animate-in slide-in-from-top-4 duration-300">
                  <div className="flex items-center justify-between">
                    <h4 className="text-[10px] font-black text-slate-900 uppercase tracking-widest">New Location Node</h4>
                    <button onClick={() => setIsAddingLocation(false)} className="text-slate-400 hover:text-slate-600">
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}><path d="M6 18L18 6M6 6l12 12" /></svg>
                    </button>
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2 md:col-span-2">
                      <label className="text-[8px] font-black text-slate-400 uppercase tracking-widest ml-1">Location Name</label>
                      <input 
                        type="text"
                        value={newLocation.name}
                        onChange={(e) => setNewLocation({...newLocation, name: e.target.value})}
                        placeholder="e.g. Downtown Branch"
                        className="w-full px-5 py-3 bg-white border border-slate-200 rounded-2xl text-[11px] font-bold text-slate-700 focus:outline-none focus:ring-4 focus:ring-indigo-500/5 transition-all"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-[8px] font-black text-slate-400 uppercase tracking-widest ml-1">Street Address</label>
                      <input 
                        type="text"
                        value={newLocation.address}
                        onChange={(e) => setNewLocation({...newLocation, address: e.target.value})}
                        placeholder="123 Main St"
                        className="w-full px-5 py-3 bg-white border border-slate-200 rounded-2xl text-[11px] font-bold text-slate-700 focus:outline-none focus:ring-4 focus:ring-indigo-500/5 transition-all"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-[8px] font-black text-slate-400 uppercase tracking-widest ml-1">City / Region</label>
                      <input 
                        type="text"
                        value={newLocation.city}
                        onChange={(e) => setNewLocation({...newLocation, city: e.target.value})}
                        placeholder="Austin, TX"
                        className="w-full px-5 py-3 bg-white border border-slate-200 rounded-2xl text-[11px] font-bold text-slate-700 focus:outline-none focus:ring-4 focus:ring-indigo-500/5 transition-all"
                      />
                    </div>
                    <div className="space-y-2 md:col-span-2">
                      <label className="text-[8px] font-black text-slate-400 uppercase tracking-widest ml-1">Location Phone</label>
                      <input 
                        type="text"
                        value={newLocation.phone}
                        onChange={(e) => setNewLocation({...newLocation, phone: e.target.value})}
                        placeholder="+1 (555) 000-0000"
                        className="w-full px-5 py-3 bg-white border border-slate-200 rounded-2xl text-[11px] font-bold text-slate-700 focus:outline-none focus:ring-4 focus:ring-indigo-500/5 transition-all"
                      />
                    </div>
                  </div>

                  <div className="flex justify-end gap-3 pt-2">
                    <button 
                      onClick={() => setIsAddingLocation(false)}
                      className="px-6 py-3 text-[9px] font-black text-slate-400 uppercase tracking-widest hover:text-slate-600"
                    >
                      Cancel
                    </button>
                    <button 
                      onClick={handleAddLocation}
                      disabled={isSaving}
                      className="px-8 py-3 bg-indigo-600 text-white rounded-2xl text-[9px] font-black uppercase tracking-widest shadow-lg shadow-indigo-100 hover:bg-indigo-700 transition-all active:scale-95 disabled:opacity-50"
                    >
                      {isSaving ? 'Syncing...' : 'Deploy Location Node'}
                    </button>
                  </div>
                </div>
              )}

              <div className="space-y-4">
                {locations.map((loc, idx) => (
                  <div key={idx} className="bg-white border border-slate-100 rounded-[32px] overflow-hidden shadow-sm hover:shadow-md transition-all">
                    <div 
                      className="p-6 flex items-center justify-between cursor-pointer hover:bg-slate-50 transition-colors"
                      onClick={() => setExpandedLocation(expandedLocation === `${loc.address}-${loc.city}` ? null : `${loc.address}-${loc.city}`)}
                    >
                      <div className="flex items-center gap-4 flex-1">
                        <div className="w-10 h-10 bg-slate-100 rounded-2xl flex items-center justify-center text-slate-400">
                          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M15 10.5a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z" />
                            <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1 1 15 0Z" />
                          </svg>
                        </div>
                        {editingLocationId === loc.locationLead?.id ? (
                          <div className="flex-1 grid grid-cols-2 gap-2" onClick={(e) => e.stopPropagation()}>
                            <input 
                              className="text-[11px] font-black p-1 border rounded" 
                              value={newLocation.name} 
                              onChange={(e) => setNewLocation({...newLocation, name: e.target.value})}
                              placeholder="Name"
                            />
                            <input 
                              className="text-[11px] font-black p-1 border rounded" 
                              value={newLocation.address} 
                              onChange={(e) => setNewLocation({...newLocation, address: e.target.value})}
                              placeholder="Address"
                            />
                          </div>
                        ) : (
                          <div>
                            <p className="text-[11px] font-black text-slate-800 tracking-tight">{loc.locationLead?.job_title || loc.address}</p>
                            <p className="text-[9px] font-bold text-slate-400 tracking-widest">{loc.address}, {loc.city}</p>
                          </div>
                        )}
                      </div>
                      <div className="flex items-center gap-3 ml-4">
                        {editingLocationId === loc.locationLead?.id ? (
                          <div className="flex gap-1" onClick={(e) => e.stopPropagation()}>
                            <button 
                              onClick={() => handleUpdateLocation(loc.locationLead.id, newLocation)}
                              className="px-2 py-1 bg-black text-white rounded-lg text-[8px] font-black uppercase"
                            >
                              Save
                            </button>
                            <button 
                              onClick={() => setEditingLocationId(null)}
                              className="px-2 py-1 bg-slate-100 text-slate-400 rounded-lg text-[8px] font-black uppercase"
                            >
                              Cancel
                            </button>
                          </div>
                        ) : (
                          <>
                            <div className="text-right hidden sm:block">
                              <p className="text-[9px] font-black text-indigo-600 uppercase tracking-widest">{loc.contacts.length} Contacts</p>
                              <p className="text-[8px] font-bold text-slate-300 uppercase tracking-[0.2em]">{loc.phone || 'No Phone'}</p>
                            </div>
                            {loc.locationLead && (
                              <div className="flex items-center gap-1">
                                <button 
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setEditingLocationId(loc.locationLead.id);
                                    setNewLocation({
                                      name: loc.locationLead.job_title || '',
                                      address: loc.locationLead.street_address || '',
                                      city: loc.locationLead.city || '',
                                      phone: loc.locationLead.phone || ''
                                    });
                                  }}
                                  className="p-1.5 text-slate-300 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-all"
                                  title="Edit Node"
                                >
                                  <Pencil className="w-3.5 h-3.5" />
                                </button>
                                <button 
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    onSelectContact(loc.locationLead);
                                  }}
                                  className="px-3 py-1.5 bg-emerald-50 text-emerald-600 rounded-lg text-[8px] font-black uppercase tracking-widest hover:bg-emerald-100 transition-all active:scale-95"
                                >
                                  Qualify
                                </button>
                              </div>
                            )}
                          </>
                        )}
                        <svg 
                          className={`w-4 h-4 text-slate-300 transition-transform duration-300 ${expandedLocation === `${loc.address}-${loc.city}` ? 'rotate-180' : ''}`} 
                          fill="none" 
                          viewBox="0 0 24 24" 
                          stroke="currentColor" 
                          strokeWidth={3}
                        >
                          <path strokeLinecap="round" strokeLinejoin="round" d="m19.5 8.25-7.5 7.5-7.5-7.5" />
                        </svg>
                      </div>
                    </div>

                    {expandedLocation === `${loc.address}-${loc.city}` && (
                      <div className="px-6 pb-6 pt-2 border-t border-slate-50 bg-slate-50/30 animate-in slide-in-from-top-2 duration-300">
                        <div className="space-y-3 mt-4">
                          <p className="text-[8px] font-black text-slate-400 uppercase tracking-[0.3em] mb-4 ml-1">Verified Personnel at this Location</p>
                          {loc.contacts.length > 0 ? (
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                              {loc.contacts.map((emp: any) => (
                                <button 
                                  key={emp.id}
                                  onClick={() => onSelectContact(emp)}
                                  className="flex items-center gap-3 p-4 bg-white border border-slate-100 rounded-2xl hover:border-indigo-200 hover:shadow-md transition-all text-left group"
                                >
                                  <div className="w-8 h-8 bg-slate-50 rounded-xl flex items-center justify-center text-slate-400 font-black text-[10px] group-hover:bg-indigo-600 group-hover:text-white transition-all shadow-inner">
                                    {emp.first_name[0]}{emp.last_name[0]}
                                  </div>
                                  <div className="flex-1 min-w-0">
                                    <p className="text-[10px] font-black text-slate-800 tracking-tight truncate">{emp.first_name} {emp.last_name}</p>
                                    <p className="text-[8px] font-bold text-slate-400 tracking-widest truncate">{emp.job_title || 'Unbound Node'}</p>
                                  </div>
                                </button>
                              ))}
                            </div>
                          ) : (
                            <div className="py-8 text-center bg-white rounded-2xl border border-dashed border-slate-200">
                              <p className="text-[9px] font-black text-slate-300 uppercase tracking-widest">No verified human nodes at this location.</p>
                              <p className="text-[8px] font-bold text-slate-400 uppercase tracking-widest mt-1">Identify a decision maker via the Lead Wizard.</p>
                            </div>
                          )}
                          
                          {loc.locationLead && (
                            <div className="flex justify-end pt-4 mt-4 border-t border-slate-100 border-dashed">
                              <button 
                                onClick={() => handleDeleteLocation(loc.locationLead.id)}
                                className="flex items-center gap-2 px-4 py-2 text-rose-400 hover:text-rose-600 hover:bg-rose-50 rounded-xl text-[9px] font-black uppercase tracking-widest transition-all"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                                Terminate Node
                              </button>
                            </div>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="p-6 border-t border-slate-50 bg-slate-50/20 flex justify-between items-center px-10">
          <span className="text-[8px] font-black text-slate-300 uppercase tracking-[0.4em]">SYNC PROTOCOL: CORP_ORCH_V2.1</span>
          <div className="flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
            <span className="text-[8px] font-black text-slate-400 uppercase tracking-widest">Cross-Node Integrity Verified</span>
          </div>
        </div>
      </div>

      {isBulkUploadOpen && (
        <BulkUploadModal
          enterpriseId={enterprise?.id || `temp-${companyName}`}
          tenantId={tenantId!}
          baseCompanyName={companyName}
          onClose={() => setIsBulkUploadOpen(false)}
          onComplete={async () => {
            const { data } = await db.contacts.getByCompany(tenantId!, companyName);
            if (data) setEmployees(data);
          }}
        />
      )}

      {isScrubModalOpen && (
        <ScrubWebsiteModal
          enterpriseId={enterprise?.id || `temp-${companyName}`}
          tenantId={tenantId!}
          baseCompanyName={companyName}
          initialUrl={metadata.url}
          onClose={() => setIsScrubModalOpen(false)}
          onComplete={async () => {
            const { data } = await db.contacts.getByCompany(tenantId!, companyName);
            if (data) setEmployees(data);
          }}
        />
      )}
    </div>
  );
};

const InfoField: React.FC<{ label: string, value: string, isEditing: boolean, onChange: (v: string) => void, placeholder: string }> = ({ label, value, isEditing, onChange, placeholder }) => (
  <div className="space-y-2">
    <label className="block text-[8px] font-black text-slate-300 uppercase tracking-widest ml-1">{label}</label>
    {isEditing ? (
      <input 
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full px-5 py-3 bg-slate-50 border border-slate-100 rounded-2xl text-[11px] font-bold text-slate-700 focus:outline-none focus:ring-4 focus:ring-indigo-500/5 focus:bg-white transition-all"
      />
    ) : (
      <div className="px-5 py-3 bg-white border border-slate-100 rounded-2xl">
        <p className="text-[11px] font-bold text-slate-600 truncate">{value || 'NOT DEFINED'}</p>
      </div>
    )}
  </div>
);

const SocialField: React.FC<{ label: string, value: string, isEditing: boolean, onChange: (v: string) => void, icon: React.ReactNode }> = ({ label, value, isEditing, onChange, icon }) => (
  <div className="space-y-2 group">
    <div className="flex items-center gap-2 px-1">
      <div className="text-slate-300 group-hover:text-indigo-400 transition-colors">{icon}</div>
      <label className="text-[8px] font-black text-slate-300 uppercase tracking-widest">{label}</label>
    </div>
    {isEditing ? (
      <input 
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Link/Handle..."
        className="w-full px-4 py-2.5 bg-slate-50 border border-slate-100 rounded-xl text-[10px] font-bold text-slate-700 focus:outline-none focus:ring-4 focus:ring-indigo-500/5 focus:bg-white transition-all"
      />
    ) : (
      <div className="px-4 py-2.5 bg-white border border-slate-100 rounded-xl">
        <p className="text-[10px] font-bold text-slate-400 truncate">{value || 'Not Linked'}</p>
      </div>
    )}
  </div>
);

const LinkedInIcon = () => <svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 24 24"><path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z"/></svg>;
const TwitterIcon = () => <svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 24 24"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.045 4.126H5.078z"/></svg>;
const InstaIcon = () => <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}><rect x="2" y="2" width="20" height="20" rx="5" ry="5"></rect><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"></path><line x1="17.5" y1="6.5" x2="17.51" y2="6.5"></line></svg>;
