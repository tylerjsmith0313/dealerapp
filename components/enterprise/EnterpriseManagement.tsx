
import React, { useState, useEffect } from 'react';
import { db } from '../../lib/database';
import { useApp } from '../../App';
import { motion, AnimatePresence } from 'motion/react';
import { Building2, MapPin, Plus, Search, X, Link as LinkIcon, Globe, Phone, Mail, Loader2, Sparkles, Upload, LayoutGrid, Network, Pencil, Trash, Trash2 } from 'lucide-react';
import { GoogleGenAI } from "@google/genai";
import { BulkUploadModal } from './BulkUploadModal';
import { ScrubWebsiteModal } from './ScrubWebsiteModal';
import { OrgMap } from './OrgMap';

interface EnterpriseManagementProps {
  onClose: () => void;
}

export const EnterpriseManagement: React.FC<EnterpriseManagementProps> = ({ onClose }) => {
  const { tenantId } = useApp();
  const [enterprises, setEnterprises] = useState<any[]>([]);
  const [locations, setLocations] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearchingGlobal, setIsSearchingGlobal] = useState(false);
  const [globalResults, setGlobalResults] = useState<any[]>([]);
  const [isAddEnterpriseOpen, setIsAddEnterpriseOpen] = useState(false);
  const [selectedEnterprise, setSelectedEnterprise] = useState<any | null>(null);
  const [isAddLocationOpen, setIsAddLocationOpen] = useState(false);
  const [isBulkUploadOpen, setIsBulkUploadOpen] = useState(false);
  const [isScrubModalOpen, setIsScrubModalOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<'OVERVIEW' | 'ORG_MAP'>('OVERVIEW');
  const [enterpriseContacts, setEnterpriseContacts] = useState<any[]>([]);

  const [newEnterprise, setNewEnterprise] = useState({ name: '', website_url: '', description: '', industry: '', logo_url: '' });
  const [newLocation, setNewLocation] = useState({ 
    name: '', 
    website_url: '', 
    phone: '', 
    street_address: '', 
    city: '', 
    state: '', 
    zip_code: '' 
  });

  const [isAddingResearch, setIsAddingResearch] = useState(false);
  const [newResearch, setNewResearch] = useState({ name: '', type: 'Intelligence', url: '', details: '' });

  // Dedicated States for Edit / Delete of clusters and locations
  const [isEditEnterpriseOpen, setIsEditEnterpriseOpen] = useState(false);
  const [editEnterpriseData, setEditEnterpriseData] = useState({ name: '', website_url: '', description: '', industry: '', logo_url: '' });
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  const [isEditLocationOpen, setIsEditLocationOpen] = useState(false);
  const [selectedLocationForEdit, setSelectedLocationForEdit] = useState<any | null>(null);
  const [editLocationData, setEditLocationData] = useState({
    name: '',
    website_url: '',
    phone: '',
    street_address: '',
    city: '',
    state: '',
    zip_code: ''
  });

  useEffect(() => {
    if (tenantId) {
      fetchData();
    }
  }, [tenantId]);

  const handleGlobalSearch = async () => {
    if (!searchQuery) return;
    setIsSearchingGlobal(true);
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY! });
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: `Search for enterprises matching "${searchQuery}". Return a JSON array of objects with name, website_url, and description.`,
        config: {
          responseMimeType: "application/json"
        }
      });

      const text = response.text || "";
      const jsonMatch = text.match(/```json\n([\s\S]*?)\n```/) || text.match(/```\n([\s\S]*?)\n```/) || [null, text];
      const jsonStr = jsonMatch[1] || text;
      const data = JSON.parse(jsonStr.trim());
      setGlobalResults(data);
    } catch (err) {
      console.error('Global search failed:', err);
    } finally {
      setIsSearchingGlobal(false);
    }
  };

  const fetchData = async () => {
    setLoading(true);
    try {
      const [entRes, locRes] = await Promise.all([
        db.enterprise.getAll(tenantId!),
        db.locations.getAll(tenantId!)
      ]);
      setEnterprises(entRes.data || []);
      setLocations(locRes.data || []);
      
      if (selectedEnterprise) {
        await refreshEnterpriseData(selectedEnterprise.id);
      }
    } catch (err) {
      console.error('Failed to fetch enterprise data:', err);
    } finally {
      setLoading(false);
    }
  };

  const refreshEnterpriseData = async (enterpriseId: string) => {
    try {
      const [entRes, contactsRes] = await Promise.all([
        db.enterprise.getOne(enterpriseId),
        db.contacts.getByOrganization(tenantId!, enterpriseId)
      ]);
      setSelectedEnterprise(entRes.data);
      setEnterpriseContacts(contactsRes.data || []);
    } catch (err) {
      console.error('Failed to refresh enterprise data:', err);
    }
  };

  const handleAddEnterprise = async () => {
    if (!newEnterprise.name) return;
    try {
      const { data, error } = await db.enterprise.create(tenantId!, newEnterprise);
      if (!error && data) {
        setEnterprises(prev => [...prev, data]);
        setIsAddEnterpriseOpen(false);
        setNewEnterprise({ name: '', website_url: '', description: '', industry: '', logo_url: '' });
      }
    } catch (err) {
      console.error('Failed to add enterprise:', err);
    }
  };

  const handleAddResearch = async () => {
    if (!selectedEnterprise || !newResearch.name) return;
    try {
      const { data, error } = await db.research.addLog({
        enterprise_id: selectedEnterprise.id,
        ...newResearch
      });
      if (!error && data) {
        await refreshEnterpriseData(selectedEnterprise.id);
        setIsAddingResearch(false);
        setNewResearch({ name: '', type: 'Intelligence', url: '', details: '' });
      }
    } catch (err) {
      console.error('Failed to add research:', err);
    }
  };

  const handleAddLocation = async () => {
    if (!newLocation.name) return;
    try {
      const { data, error } = await db.locations.create(tenantId!, newLocation);
      if (!error && data) {
        setLocations(prev => [...prev, data]);
        if (selectedEnterprise) {
          await db.locations.linkToEnterprise(tenantId!, selectedEnterprise.id, data.id);
          await refreshEnterpriseData(selectedEnterprise.id);
        }
        setIsAddLocationOpen(false);
        setNewLocation({ 
          name: '', 
          website_url: '', 
          phone: '', 
          street_address: '', 
          city: '', 
          state: '', 
          zip_code: '' 
        });
      }
    } catch (err) {
      console.error('Failed to add location:', err);
    }
  };

  const openEditEnterprise = () => {
    if (!selectedEnterprise) return;
    setEditEnterpriseData({
      name: selectedEnterprise.name || '',
      website_url: selectedEnterprise.website_url || '',
      description: selectedEnterprise.description || '',
      industry: selectedEnterprise.industry || '',
      logo_url: selectedEnterprise.logo_url || ''
    });
    setIsEditEnterpriseOpen(true);
  };

  const handleUpdateEnterprise = async () => {
    if (!selectedEnterprise || !editEnterpriseData.name) return;
    try {
      const { data, error } = await db.enterprise.update(selectedEnterprise.id, editEnterpriseData);
      if (!error) {
        await refreshEnterpriseData(selectedEnterprise.id);
        await fetchData();
        setIsEditEnterpriseOpen(false);
      }
    } catch (err) {
      console.error('Failed to update enterprise:', err);
    }
  };

  const handleDeleteEnterprise = async () => {
    if (!selectedEnterprise) return;
    try {
      await db.enterprise.delete(selectedEnterprise.id);
      setSelectedEnterprise(null);
      setShowDeleteConfirm(false);
      await fetchData();
    } catch (err: any) {
      console.error('Failed to delete enterprise:', err);
      alert(`Failed to delete enterprise cluster: ${err?.message || 'Unknown error'}`);
    }
  };

  const openEditLocation = (loc: any) => {
    setSelectedLocationForEdit(loc);
    setEditLocationData({
      name: loc.name || '',
      website_url: loc.website_url || '',
      phone: loc.phone || '',
      street_address: loc.street_address || '',
      city: loc.city || '',
      state: loc.state || '',
      zip_code: loc.zip_code || ''
    });
    setIsEditLocationOpen(true);
  };

  const handleUpdateLocation = async () => {
    if (!selectedLocationForEdit || !editLocationData.name) return;
    try {
      const { data, error } = await db.locations.update(selectedLocationForEdit.id, editLocationData);
      if (!error) {
        await refreshEnterpriseData(selectedEnterprise.id);
        await fetchData();
        setIsEditLocationOpen(false);
        setSelectedLocationForEdit(null);
      }
    } catch (err) {
      console.error('Failed to update location:', err);
    }
  };

  const handleDeleteLocation = async (locationId: string) => {
    if (!confirm("Are you sure you want to permanently delete this location node? This action cannot be undone.")) return;
    try {
      await db.locations.delete(locationId);
      await refreshEnterpriseData(selectedEnterprise.id);
      await fetchData();
    } catch (err: any) {
      console.error('Failed to delete location:', err);
      alert(`Failed to delete location hub: ${err?.message || 'Unknown error'}`);
    }
  };

  const filteredEnterprises = enterprises.filter(e => 
    e.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[100] flex items-center justify-center p-2 lg:p-6 bg-slate-950/80 backdrop-blur-md"
    >
      <motion.div 
        initial={{ scale: 0.95, opacity: 0, y: 20 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.95, opacity: 0, y: 20 }}
        className="bg-white w-full max-w-[1600px] h-[95vh] rounded-[40px] flex overflow-hidden shadow-2xl border border-white/20"
      >
        {/* Sidebar */}
        <div className="w-80 border-r border-slate-200 bg-white flex flex-col shrink-0">
          <div className="p-8 border-b border-slate-50">
            <div className="flex items-center justify-between mb-8">
              <div className="w-12 h-12 bg-black rounded-2xl flex items-center justify-center text-white shadow-xl shadow-black/10">
                <Building2 className="w-6 h-6" />
              </div>
              <button onClick={onClose} className="p-2 hover:bg-slate-50 rounded-xl transition-all">
                <X className="w-5 h-5 text-slate-400" />
              </button>
            </div>
            <h2 className="text-2xl font-black text-black uppercase tracking-tighter">Enterprise Cluster</h2>
            <p className="text-[9px] font-black text-indigo-500 uppercase tracking-widest mt-1">Decision Authority Venues</p>
          </div>

          <div className="p-6">
            <div className="relative mb-6">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input 
                type="text"
                placeholder="Search Clusters..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-11 pr-4 py-3 bg-slate-50 border-none rounded-2xl text-[11px] font-bold text-slate-900 focus:ring-2 focus:ring-black/5 transition-all"
              />
            </div>
            
            <div className="space-y-2 overflow-y-auto max-h-[calc(95vh-350px)] custom-scrollbar pr-1">
              {filteredEnterprises.map(enterprise => (
                <button
                  key={enterprise.id}
                  onClick={async () => {
                    setLoading(true);
                    try {
                      const [entRes, contactsRes] = await Promise.all([
                        db.enterprise.getOne(enterprise.id),
                        db.contacts.getByOrganization(tenantId!, enterprise.id)
                      ]);
                      setSelectedEnterprise(entRes.data);
                      setEnterpriseContacts(contactsRes.data || []);
                      setActiveTab('OVERVIEW');
                    } catch (err) {
                      console.error('Failed to load enterprise details:', err);
                    } finally {
                      setLoading(false);
                    }
                  }}
                  className={`w-full p-4 rounded-2xl text-left transition-all group ${
                    selectedEnterprise?.id === enterprise.id 
                      ? 'bg-black text-white shadow-xl shadow-black/10 scale-[1.02]' 
                      : 'hover:bg-slate-50 text-slate-600 border border-transparent'
                  }`}
                >
                  <p className="text-[11px] font-black uppercase tracking-tight truncate">{enterprise.name}</p>
                  <div className="flex items-center gap-2 mt-1">
                    <MapPin className={`w-3 h-3 ${selectedEnterprise?.id === enterprise.id ? 'text-white/40' : 'text-slate-300'}`} />
                    <span className={`text-[9px] font-black uppercase tracking-widest ${selectedEnterprise?.id === enterprise.id ? 'text-white/40' : 'text-slate-400'}`}>
                      {enterprise.locations?.length || 0} Nodes
                    </span>
                  </div>
                </button>
              ))}
            </div>
            
            <button 
              onClick={() => setIsAddEnterpriseOpen(true)}
              className="w-full mt-6 py-4 border-2 border-dashed border-slate-200 rounded-3xl text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 hover:border-black hover:text-black transition-all flex items-center justify-center gap-2"
            >
              <Plus className="w-4 h-4" />
              New Cluster
            </button>
          </div>
        </div>

        {/* Main Content */}
        <div className="flex-1 flex flex-col min-w-0 bg-slate-50/50">
          {selectedEnterprise ? (
            <div className="flex-1 flex flex-col h-full">
              <div className="p-10 border-b border-slate-200 bg-white shadow-sm z-10">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-4 mb-4">
                      <h3 className="text-4xl font-black text-black uppercase tracking-tighter">{selectedEnterprise.name}</h3>
                      <div className="flex items-center gap-1.5 bg-slate-50 border border-slate-100 rounded-xl p-1 shrink-0">
                        <button 
                          onClick={openEditEnterprise} 
                          title="Edit Cluster"
                          className="p-1.5 hover:bg-white rounded-lg text-slate-400 hover:text-black transition-all shadow-sm hover:shadow"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                        <button 
                          onClick={() => setShowDeleteConfirm(true)} 
                          title="Delete Cluster"
                          className="p-1.5 hover:bg-white rounded-lg text-slate-400 hover:text-red-600 transition-all shadow-sm hover:shadow"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                    <div className="flex items-center gap-6">
                      <a href={selectedEnterprise.website_url} target="_blank" rel="noreferrer" className="flex items-center gap-2 text-[10px] font-bold text-slate-500 hover:text-black transition-colors uppercase tracking-widest bg-slate-50 px-3 py-1.5 rounded-lg border border-slate-100">
                        <Globe className="w-3 h-3" />
                        {selectedEnterprise.website_url || 'Add Website'}
                      </a>
                      <div className="h-4 w-px bg-slate-200" />
                      <div className="flex bg-slate-100 p-1 rounded-2xl border border-slate-200/50 shadow-inner">
                        <button 
                          onClick={() => setActiveTab('OVERVIEW')}
                          className={`px-6 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all flex items-center gap-2 ${activeTab === 'OVERVIEW' ? 'bg-white text-black shadow-md border border-slate-200/50' : 'text-slate-400 hover:text-slate-600'}`}
                        >
                          <LayoutGrid className="w-3.5 h-3.5" />
                          Overview
                        </button>
                        <button 
                          onClick={() => setActiveTab('ORG_MAP')}
                          className={`px-6 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all flex items-center gap-2 ${activeTab === 'ORG_MAP' ? 'bg-white text-black shadow-md border border-slate-200/50' : 'text-slate-400 hover:text-slate-600'}`}
                        >
                          <Network className="w-3.5 h-3.5" />
                          Org Map
                        </button>
                      </div>
                    </div>
                  </div>
                    <div className="flex items-center gap-3">
                      <button 
                        onClick={() => setIsScrubModalOpen(true)}
                        className="px-6 py-4 bg-indigo-50 border border-indigo-100 text-indigo-600 rounded-2xl text-[10px] font-black uppercase tracking-widest flex items-center gap-2 hover:bg-indigo-100 transition-all shadow-sm"
                      >
                        <Search className="w-4 h-4" />
                        Scrub Website
                      </button>
                      <button 
                        onClick={() => setIsBulkUploadOpen(true)}
                        className="px-6 py-4 bg-white border border-slate-200 text-slate-500 rounded-2xl text-[10px] font-black uppercase tracking-widest flex items-center gap-2 hover:bg-slate-50 transition-all shadow-sm border-dashed"
                      >
                        <Upload className="w-4 h-4" />
                        Bulk Upload
                      </button>
                      <button 
                        onClick={() => setIsAddLocationOpen(true)}
                        className="px-6 py-4 bg-black text-white rounded-2xl text-[10px] font-black uppercase tracking-widest flex items-center gap-2 hover:bg-slate-800 transition-all shadow-xl shadow-black/20"
                      >
                        <Plus className="w-4 h-4" />
                        Add Node
                      </button>
                    </div>
                </div>
              </div>

              <div className="flex-1 p-10 overflow-hidden">
                <AnimatePresence mode="wait">
                  {activeTab === 'OVERVIEW' ? (
                    <motion.div 
                      key="overview"
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      className="grid grid-cols-1 xl:grid-cols-3 gap-8 h-full overflow-y-auto pr-4 custom-scrollbar"
                    >
                      <div className="xl:col-span-1 space-y-8">
                        {/* Stats Bento */}
                        <div className="bg-white p-8 rounded-[40px] border border-slate-200 shadow-sm">
                          <h4 className="text-[11px] font-black text-slate-400 uppercase tracking-[0.25em] mb-6">Cluster Statistics</h4>
                          <div className="grid grid-cols-1 gap-4">
                            <div className="p-6 bg-slate-50 rounded-3xl border border-slate-100 group hover:border-black transition-all">
                              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Geographic Nodes</p>
                              <div className="flex items-baseline gap-2">
                                <p className="text-4xl font-black text-black">{selectedEnterprise.locations?.length || 0}</p>
                                <span className="text-[10px] font-bold text-slate-400 uppercase">Registered</span>
                              </div>
                            </div>
                            <div className="p-6 bg-black rounded-3xl shadow-xl shadow-black/10">
                              <p className="text-[10px] font-black text-white/40 uppercase tracking-widest mb-1">Human Intelligence</p>
                              <div className="flex items-baseline gap-2">
                                <p className="text-4xl font-black text-white">{enterpriseContacts.length || 0}</p>
                                <span className="text-[10px] font-bold text-white/40 uppercase">Leads</span>
                              </div>
                            </div>
                          </div>
                        </div>

                        {/* Research Bento */}
                        <div className="bg-white p-8 rounded-[40px] border border-slate-200 shadow-sm">
                          <div className="flex items-center justify-between mb-6">
                            <h4 className="text-[11px] font-black text-slate-400 uppercase tracking-[0.25em]">Cluster Logs</h4>
                            <button 
                              onClick={() => setIsAddingResearch(true)}
                              className="p-2 hover:bg-slate-50 rounded-xl transition-all"
                            >
                              <Plus className="w-4 h-4 text-slate-400" />
                            </button>
                          </div>
                          
                          <div className="space-y-4">
                            {selectedEnterprise.research_logs?.map((log: any) => (
                              <div key={log.id} className="p-5 bg-indigo-50/40 rounded-3xl border border-indigo-100/50">
                                <div className="flex items-center justify-between mb-1">
                                  <p className="text-[11px] font-black text-indigo-900 uppercase tracking-tight">{log.name}</p>
                                  <span className="text-[9px] font-black text-indigo-400 uppercase tracking-widest">{log.type}</span>
                                </div>
                                <p className="text-[11px] font-bold text-indigo-700/70 leading-relaxed truncate">{log.details}</p>
                                {log.url && (
                                  <a href={log.url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 mt-3 text-[9px] font-black text-indigo-500 uppercase hover:text-indigo-700 transition-colors">
                                    <LinkIcon className="w-3 h-3" />
                                    Terminal Entry
                                  </a>
                                )}
                              </div>
                            ))}
                            {(!selectedEnterprise.research_logs || selectedEnterprise.research_logs.length === 0) && (
                              <div className="py-12 text-center">
                                <Sparkles className="w-8 h-8 text-slate-100 mx-auto mb-3" />
                                <p className="text-[10px] font-black text-slate-300 uppercase tracking-widest">Awaiting Analysis</p>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>

                      <div className="xl:col-span-2">
                        {/* Locations Bento */}
                        <div className="bg-white p-8 rounded-[40px] border border-slate-200 shadow-sm h-full flex flex-col">
                          <div className="flex items-center justify-between mb-8 shrink-0">
                            <h4 className="text-[11px] font-black text-slate-400 uppercase tracking-[0.25em]">Decision-Maker Venues</h4>
                            <span className="px-3 py-1 bg-slate-50 rounded-lg text-[9px] font-black text-slate-400 uppercase tracking-widest border border-slate-100">
                              {selectedEnterprise.locations?.length || 0} Decision Locations
                            </span>
                          </div>
                          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 overflow-y-auto pr-2 custom-scrollbar flex-1">
                            {selectedEnterprise.locations?.map((loc: any) => (
                              <div key={loc.locations.id} className="p-6 bg-slate-50 hover:bg-white hover:shadow-xl hover:shadow-black/5 hover:border-slate-200 hover:-translate-y-1 rounded-3xl border border-slate-100 flex items-center justify-between group transition-all duration-300">
                                <div className="flex items-center gap-4">
                                  <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center shadow-sm group-hover:bg-black group-hover:text-white transition-all">
                                    <MapPin className="w-6 h-6 text-slate-400 group-hover:text-white" />
                                  </div>
                                  <div>
                                    <p className="text-sm font-black text-black uppercase tracking-tight">{loc.locations.name}</p>
                                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-0.5">{loc.locations.city}, {loc.locations.state}</p>
                                  </div>
                                </div>
                                <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                  {loc.locations.website_url && (
                                    <a 
                                      href={loc.locations.website_url.startsWith('http') ? loc.locations.website_url : `https://${loc.locations.website_url}`}
                                      target="_blank" 
                                      rel="noreferrer" 
                                      title="Visit Location Website"
                                      className="p-2.5 bg-white border border-slate-100 rounded-xl shadow-sm hover:border-black transition-all text-slate-400 hover:text-black"
                                    >
                                      <LinkIcon className="w-4 h-4" />
                                    </a>
                                  )}
                                  <button 
                                    onClick={() => openEditLocation(loc.locations)}
                                    title="Edit Hub Details"
                                    className="p-2.5 bg-white border border-slate-100 rounded-xl shadow-sm hover:border-black transition-all text-slate-400 hover:text-black"
                                  >
                                    <Pencil className="w-4 h-4" />
                                  </button>
                                  <button 
                                    onClick={() => handleDeleteLocation(loc.locations.id)}
                                    title="Delete Hub"
                                    className="p-2.5 bg-white border border-slate-100 rounded-xl shadow-sm hover:border-red-600 transition-all text-slate-400 hover:text-red-600"
                                  >
                                    <Trash className="w-4 h-4" />
                                  </button>
                                </div>
                              </div>
                            ))}
                            {(!selectedEnterprise.locations || selectedEnterprise.locations.length === 0) && (
                              <div className="col-span-full py-32 text-center">
                                <MapPin className="w-16 h-16 text-slate-100 mx-auto mb-4" />
                                <p className="text-sm font-black text-slate-300 uppercase tracking-[0.2em]">Deployment Awaited</p>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  ) : (
                    <motion.div 
                      key="org_map"
                      initial={{ opacity: 0, scale: 0.98 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.98 }}
                      className="h-full"
                    >
                      <OrgMap enterprise={selectedEnterprise} contacts={enterpriseContacts} />
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>
          ) : (
            <div className="h-full flex flex-col items-center justify-center text-center p-20">
              <div className="w-24 h-24 bg-white rounded-[40px] flex items-center justify-center text-slate-200 mb-8 border border-white shadow-xl shadow-black/5">
                <Network className="w-12 h-12" />
              </div>
              <h3 className="text-3xl font-black text-slate-900 uppercase tracking-tighter mb-4">Enterprise Orchestration</h3>
              <p className="text-sm font-black text-slate-400 uppercase tracking-widest max-w-sm leading-relaxed">
                Select an enterprise cluster from the neural link to begin infrastructure mapping and lead extraction.
              </p>
            </div>
          )}
        </div>
      </motion.div>

      {/* Add Enterprise Modal */}
      <AnimatePresence>
        {isAddEnterpriseOpen && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/60 backdrop-blur-md"
          >
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white w-full max-w-md rounded-[32px] p-8 shadow-2xl border border-white"
            >
              <div className="flex items-center justify-between mb-8">
                <h3 className="text-xl font-black text-black uppercase tracking-tight">New Enterprise</h3>
                <button onClick={() => setIsAddEnterpriseOpen(false)} className="p-2 hover:bg-slate-50 rounded-full transition-colors">
                  <X className="w-5 h-5 text-slate-400" />
                </button>
              </div>
              <div className="space-y-4">
                <div>
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 block">Enterprise Name</label>
                  <input 
                    type="text"
                    value={newEnterprise.name}
                    onChange={(e) => setNewEnterprise({...newEnterprise, name: e.target.value})}
                    placeholder="e.g. AutoNation"
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-100 rounded-xl text-xs font-bold focus:ring-2 ring-black/5 transition-all"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 block">Website URL</label>
                  <input 
                    type="text"
                    value={newEnterprise.website_url}
                    onChange={(e) => setNewEnterprise({...newEnterprise, website_url: e.target.value})}
                    placeholder="https://..."
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-100 rounded-xl text-xs font-bold focus:ring-2 ring-black/5 transition-all"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 block">Industry</label>
                  <input 
                    type="text"
                    value={newEnterprise.industry}
                    onChange={(e) => setNewEnterprise({...newEnterprise, industry: e.target.value})}
                    placeholder="e.g. Automotive"
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-100 rounded-xl text-xs font-bold focus:ring-2 ring-black/5 transition-all"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 block">Logo URL</label>
                  <input 
                    type="text"
                    value={newEnterprise.logo_url}
                    onChange={(e) => setNewEnterprise({...newEnterprise, logo_url: e.target.value})}
                    placeholder="https://..."
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-100 rounded-xl text-xs font-bold focus:ring-2 ring-black/5 transition-all"
                  />
                </div>
                <button 
                  onClick={handleAddEnterprise}
                  className="w-full py-4 bg-black text-white rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-slate-800 transition-all shadow-xl shadow-black/10 mt-4"
                >
                  Create Enterprise Profile
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Add Research Modal */}
      <AnimatePresence>
        {isAddingResearch && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/60 backdrop-blur-md"
          >
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white w-full max-w-md rounded-[32px] p-8 shadow-2xl border border-white"
            >
              <div className="flex items-center justify-between mb-8">
                <h3 className="text-xl font-black text-black uppercase tracking-tight">Add Intelligence</h3>
                <button onClick={() => setIsAddingResearch(false)} className="p-2 hover:bg-slate-50 rounded-full transition-colors">
                  <X className="w-5 h-5 text-slate-400" />
                </button>
              </div>
              <div className="space-y-4">
                <div>
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 block">Log Name</label>
                  <input 
                    type="text"
                    value={newResearch.name}
                    onChange={(e) => setNewResearch({...newResearch, name: e.target.value})}
                    placeholder="e.g. Market Analysis"
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-100 rounded-xl text-xs font-bold focus:ring-2 ring-black/5 transition-all"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 block">Details</label>
                  <textarea 
                    value={newResearch.details}
                    onChange={(e) => setNewResearch({...newResearch, details: e.target.value})}
                    placeholder="Enter intelligence details..."
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-100 rounded-xl text-xs font-bold focus:ring-2 ring-black/5 transition-all h-32 resize-none"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 block">Source URL</label>
                  <input 
                    type="text"
                    value={newResearch.url}
                    onChange={(e) => setNewResearch({...newResearch, url: e.target.value})}
                    placeholder="https://..."
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-100 rounded-xl text-xs font-bold focus:ring-2 ring-black/5 transition-all"
                  />
                </div>
                <button 
                  onClick={handleAddResearch}
                  className="w-full py-4 bg-black text-white rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-slate-800 transition-all shadow-xl shadow-black/10 mt-4"
                >
                  Save Intelligence Log
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Add Location Modal */}
      <AnimatePresence>
        {isAddLocationOpen && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/60 backdrop-blur-md"
          >
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white w-full max-w-lg rounded-[32px] p-8 shadow-2xl border border-white"
            >
              <div className="flex items-center justify-between mb-8">
                <div>
                  <h3 className="text-xl font-black text-black uppercase tracking-tight">Add Location</h3>
                  <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest mt-1">Linking to {selectedEnterprise?.name}</p>
                </div>
                <button onClick={() => setIsAddLocationOpen(false)} className="p-2 hover:bg-slate-50 rounded-full transition-colors">
                  <X className="w-5 h-5 text-slate-400" />
                </button>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 block">Location Name</label>
                  <input 
                    type="text"
                    value={newLocation.name}
                    onChange={(e) => setNewLocation({...newLocation, name: e.target.value})}
                    placeholder="e.g. Toyota of Seattle"
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-100 rounded-xl text-xs font-bold focus:ring-2 ring-black/5 transition-all"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 block">Website</label>
                  <input 
                    type="text"
                    value={newLocation.website_url}
                    onChange={(e) => setNewLocation({...newLocation, website_url: e.target.value})}
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-100 rounded-xl text-xs font-bold focus:ring-2 ring-black/5 transition-all"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 block">Phone</label>
                  <input 
                    type="text"
                    value={newLocation.phone}
                    onChange={(e) => setNewLocation({...newLocation, phone: e.target.value})}
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-100 rounded-xl text-xs font-bold focus:ring-2 ring-black/5 transition-all"
                  />
                </div>
                <div className="col-span-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 block">Street Address</label>
                  <input 
                    type="text"
                    value={newLocation.street_address}
                    onChange={(e) => setNewLocation({...newLocation, street_address: e.target.value})}
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-100 rounded-xl text-xs font-bold focus:ring-2 ring-black/5 transition-all"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 block">City</label>
                  <input 
                    type="text"
                    value={newLocation.city}
                    onChange={(e) => setNewLocation({...newLocation, city: e.target.value})}
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-100 rounded-xl text-xs font-bold focus:ring-2 ring-black/5 transition-all"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 block">State</label>
                  <input 
                    type="text"
                    value={newLocation.state}
                    onChange={(e) => setNewLocation({...newLocation, state: e.target.value})}
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-100 rounded-xl text-xs font-bold focus:ring-2 ring-black/5 transition-all"
                  />
                </div>
                <button 
                  onClick={handleAddLocation}
                  className="col-span-2 py-4 bg-black text-white rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-slate-800 transition-all shadow-xl shadow-black/10 mt-4"
                >
                  Save Location & Link
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Bulk Upload Modal */}
      <AnimatePresence>
        {isBulkUploadOpen && selectedEnterprise && (
          <BulkUploadModal
            enterpriseId={selectedEnterprise.id}
            tenantId={tenantId!}
            baseCompanyName={selectedEnterprise.name}
            onClose={() => setIsBulkUploadOpen(false)}
            onComplete={async () => {
              await refreshEnterpriseData(selectedEnterprise.id);
              fetchData();
            }}
          />
        )}
      </AnimatePresence>

      {/* Scrub Website Modal */}
      <AnimatePresence>
        {isScrubModalOpen && selectedEnterprise && (
          <ScrubWebsiteModal
            enterpriseId={selectedEnterprise.id}
            tenantId={tenantId!}
            baseCompanyName={selectedEnterprise.name}
            initialUrl={selectedEnterprise.website_url}
            onClose={() => setIsScrubModalOpen(false)}
            onComplete={async () => {
              await refreshEnterpriseData(selectedEnterprise.id);
              fetchData();
            }}
          />
        )}
      </AnimatePresence>

      {/* Delete Enterprise Confirmation Modal */}
      <AnimatePresence>
        {showDeleteConfirm && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[120] flex items-center justify-center p-4 bg-black/60 backdrop-blur-md"
          >
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white w-full max-w-md rounded-[32px] p-8 shadow-2xl border border-white text-center"
            >
              <div className="w-16 h-16 bg-red-50 rounded-2xl flex items-center justify-center text-red-500 mx-auto mb-6">
                <Trash2 className="w-8 h-8" />
              </div>
              <h3 className="text-xl font-black text-black uppercase tracking-tight mb-2">Delete Enterprise Cluster</h3>
              <div className="mb-6 space-y-3">
                <p className="text-xs text-slate-500 leading-relaxed">
                  Are you sure you want to permanently delete <strong className="text-black">{selectedEnterprise?.name}</strong>?
                </p>
                <div className="p-4 bg-red-50 border border-red-100 rounded-2xl text-left">
                  <span className="text-[10px] font-black uppercase tracking-wider text-red-600 block mb-1">⚠️ CRITICAL DATA LOSS WARNING</span>
                  <p className="text-[11px] font-medium text-red-700 leading-relaxed">
                    This action will initiate an immediate, cascading purge of all data associated with this enterprise:
                  </p>
                  <ul className="list-disc list-inside text-[11px] font-bold text-red-800 mt-2 space-y-1">
                    <li>All associated Location Nodes (Hubs)</li>
                    <li>All Contacts and Lead Profiles mapped to this suite</li>
                    <li>All active and historical Sales Opportunities</li>
                    <li>All Enterprise Intelligence & Research logs</li>
                  </ul>
                  <p className="text-[10px] font-medium text-red-600/80 mt-2 italic">
                    This action is final and cannot be undone.
                  </p>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <button 
                  onClick={() => setShowDeleteConfirm(false)}
                  className="py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all"
                >
                  Cancel
                </button>
                <button 
                  onClick={handleDeleteEnterprise}
                  className="py-3 bg-red-600 hover:bg-red-700 text-white rounded-xl text-[10px] font-black uppercase tracking-widest transition-all shadow-lg shadow-red-600/20"
                >
                  Purge Cluster & Data
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Edit Enterprise Modal */}
      <AnimatePresence>
        {isEditEnterpriseOpen && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/60 backdrop-blur-md"
          >
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white w-full max-w-md rounded-[32px] p-8 shadow-2xl border border-white"
            >
              <div className="flex items-center justify-between mb-8">
                <h3 className="text-xl font-black text-black uppercase tracking-tight">Edit Cluster Profile</h3>
                <button onClick={() => setIsEditEnterpriseOpen(false)} className="p-2 hover:bg-slate-50 rounded-full transition-colors">
                  <X className="w-5 h-5 text-slate-400" />
                </button>
              </div>
              <div className="space-y-4">
                <div>
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 block">Enterprise Name</label>
                  <input 
                    type="text"
                    value={editEnterpriseData.name}
                    onChange={(e) => setEditEnterpriseData({...editEnterpriseData, name: e.target.value})}
                    placeholder="e.g. AutoNation"
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-100 rounded-xl text-xs font-bold focus:ring-2 ring-black/5 transition-all"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 block">Website URL</label>
                  <input 
                    type="text"
                    value={editEnterpriseData.website_url}
                    onChange={(e) => setEditEnterpriseData({...editEnterpriseData, website_url: e.target.value})}
                    placeholder="https://..."
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-100 rounded-xl text-xs font-bold focus:ring-2 ring-black/5 transition-all"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 block">Industry</label>
                  <input 
                    type="text"
                    value={editEnterpriseData.industry}
                    onChange={(e) => setEditEnterpriseData({...editEnterpriseData, industry: e.target.value})}
                    placeholder="e.g. Automotive"
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-100 rounded-xl text-xs font-bold focus:ring-2 ring-black/5 transition-all"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 block">Logo URL</label>
                  <input 
                    type="text"
                    value={editEnterpriseData.logo_url}
                    onChange={(e) => setEditEnterpriseData({...editEnterpriseData, logo_url: e.target.value})}
                    placeholder="https://..."
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-100 rounded-xl text-xs font-bold focus:ring-2 ring-black/5 transition-all"
                  />
                </div>
                <button 
                  onClick={handleUpdateEnterprise}
                  className="w-full py-4 bg-black text-white rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-slate-800 transition-all shadow-xl shadow-black/10 mt-4"
                >
                  Save Cluster Profile
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Edit Location Modal */}
      <AnimatePresence>
        {isEditLocationOpen && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/60 backdrop-blur-md"
          >
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white w-full max-w-lg rounded-[32px] p-8 shadow-2xl border border-white"
            >
              <div className="flex items-center justify-between mb-8">
                <div>
                  <h3 className="text-xl font-black text-black uppercase tracking-tight">Edit Location Details</h3>
                  <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest mt-1">Modifying {selectedLocationForEdit?.name}</p>
                </div>
                <button onClick={() => { setIsEditLocationOpen(false); setSelectedLocationForEdit(null); }} className="p-2 hover:bg-slate-50 rounded-full transition-colors">
                  <X className="w-5 h-5 text-slate-400" />
                </button>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 block">Location Name</label>
                  <input 
                    type="text"
                    value={editLocationData.name}
                    onChange={(e) => setEditLocationData({...editLocationData, name: e.target.value})}
                    placeholder="e.g. Toyota of Seattle"
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-100 rounded-xl text-xs font-bold focus:ring-2 ring-black/5 transition-all"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 block">Website</label>
                  <input 
                    type="text"
                    value={editLocationData.website_url}
                    onChange={(e) => setEditLocationData({...editLocationData, website_url: e.target.value})}
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-100 rounded-xl text-xs font-bold focus:ring-2 ring-black/5 transition-all"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 block">Phone</label>
                  <input 
                    type="text"
                    value={editLocationData.phone}
                    onChange={(e) => setEditLocationData({...editLocationData, phone: e.target.value})}
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-100 rounded-xl text-xs font-bold focus:ring-2 ring-black/5 transition-all"
                  />
                </div>
                <div className="col-span-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 block">Street Address</label>
                  <input 
                    type="text"
                    value={editLocationData.street_address}
                    onChange={(e) => setEditLocationData({...editLocationData, street_address: e.target.value})}
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-100 rounded-xl text-xs font-bold focus:ring-2 ring-black/5 transition-all"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 block">City</label>
                  <input 
                    type="text"
                    value={editLocationData.city}
                    onChange={(e) => setEditLocationData({...editLocationData, city: e.target.value})}
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-100 rounded-xl text-xs font-bold focus:ring-2 ring-black/5 transition-all"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 block">State</label>
                  <input 
                    type="text"
                    value={editLocationData.state}
                    onChange={(e) => setEditLocationData({...editLocationData, state: e.target.value})}
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-100 rounded-xl text-xs font-bold focus:ring-2 ring-black/5 transition-all"
                  />
                </div>
                <button 
                  onClick={handleUpdateLocation}
                  className="col-span-2 py-4 bg-black text-white rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-slate-800 transition-all shadow-xl shadow-black/10 mt-4"
                >
                  Save Location Node
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};
