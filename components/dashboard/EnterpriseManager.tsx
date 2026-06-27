
import React, { useState, useEffect, useMemo } from 'react';
import { Building2, Search, Plus, X, MapPin, Check, Loader2, RefreshCw, ChevronRight, Trash2, Building, Merge } from 'lucide-react';
import { db } from '../../lib/database';
import { useApp } from '../../App';

interface EnterpriseManagerProps {
  onClose: () => void;
  onComplete?: (enterprise: any) => void;
  initialData?: any;
}

export const EnterpriseManager: React.FC<EnterpriseManagerProps> = ({ onClose, onComplete, initialData }) => {
  const { tenantId } = useApp();
  const [searchQuery, setSearchQuery] = useState(initialData?.name || '');
  const [enterprises, setEnterprises] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedEnterprise, setSelectedEnterprise] = useState<any | null>(null);
  const [isCreatingNew, setIsCreatingNew] = useState<boolean>(!!(initialData?.locations && initialData.locations.length > 1) || true);
  const [newEnterprise, setNewEnterprise] = useState({
    name: initialData?.name || '',
    industry: initialData?.industry || '',
    website_url: initialData?.website_url || '',
    description: initialData?.description || ''
  });
  const [locations, setLocations] = useState<string[]>(initialData?.locations || ['']);

  useEffect(() => {
    if (tenantId && (!initialData?.locations || initialData.locations.length <= 1)) {
      fetchEnterprises();
    }
  }, [tenantId]);

  const fetchEnterprises = async () => {
    try {
      const { data } = await db.enterprise.getAll(tenantId!);
      setEnterprises(data || []);
      
      // If we have an exact match for the name in initialData, pre-select it
      if (initialData?.name) {
        const match = (data || []).find(e => e.name.toLowerCase() === initialData.name.toLowerCase());
        if (match) {
          setSelectedEnterprise(match);
          setIsCreatingNew(false);
          setNewEnterprise({
            name: match.name,
            industry: match.industry || '',
            website_url: match.website_url || '',
            description: match.description || ''
          });
        }
      }
    } catch (err) {
      console.error('Error fetching enterprises:', err);
    }
  };

  const filteredEnterprises = useMemo(() => {
    if (!searchQuery) return [];
    return enterprises.filter(e => 
      e.name.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [searchQuery, enterprises]);

  const handleAddLocation = () => setLocations([...locations, '']);
  const handleRemoveLocation = (index: number) => {
    const newLocs = [...locations];
    newLocs.splice(index, 1);
    setLocations(newLocs);
  };
  const handleLocationChange = (index: number, value: string) => {
    const newLocs = [...locations];
    newLocs[index] = value;
    setLocations(newLocs);
  };

  const handleProceed = async () => {
    if (!tenantId) return;
    setLoading(true);
    try {
      let enterpriseId = selectedEnterprise?.id;

      // 1. Create or Update Enterprise
      if (isCreatingNew) {
        if (!newEnterprise.name.trim()) throw new Error("Enterprise name is required");
        const { data, error } = await db.enterprise.create(tenantId, newEnterprise);
        if (error) throw error;
        enterpriseId = data.id;
      } else if (selectedEnterprise) {
        const { error } = await db.enterprise.update(selectedEnterprise.id, newEnterprise);
        if (error) throw error;
      }

      const finalEnterpriseName = isCreatingNew ? newEnterprise.name : selectedEnterprise.name;

      // 2. Process Locations & Neural Sync
      const { data: existingLocs } = await db.locations.getAll(tenantId);
      
      for (const locName of locations) {
        if (!locName.trim()) continue;

        let locationId = existingLocs?.find(l => l.name === locName)?.id;

        if (!locationId) {
          const { data: newLoc, error: locError } = await db.locations.create(tenantId, {
            name: locName,
            industry: isCreatingNew ? newEnterprise.industry : selectedEnterprise?.industry
          });
          if (!locError && newLoc) locationId = newLoc.id;
        }

        if (locationId) {
          // Atomic cluster synchronization
          await db.locations.synchronizeCluster(
            tenantId, 
            enterpriseId, 
            finalEnterpriseName, 
            locationId, 
            locName
          );
        }
      }

      const finalEnterprise = isCreatingNew ? { ...newEnterprise, id: enterpriseId } : { ...selectedEnterprise, ...newEnterprise };
      
      if (onComplete) onComplete(finalEnterprise);
      onClose();
    } catch (err: any) {
      console.error('Error in Enterprise Manager:', err);
      alert(`Failed to process enterprise request: ${err.message || 'Unknown error'}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white shadow-xl border border-slate-100 w-full max-w-2xl overflow-hidden animate-in zoom-in-95 duration-300">
      <div className="p-8 border-b border-slate-100 flex items-center justify-between bg-zinc-50">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 bg-black flex items-center justify-center text-white shadow-lg shadow-black/10">
            <Building2 className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-[14px] font-black uppercase tracking-[0.2em]">Enterprise Orchestration</h2>
            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-1">Sync organization nodes & location clusters</p>
          </div>
        </div>
        <button onClick={onClose} className="p-2 hover:bg-slate-100 transition-colors">
          <X className="w-5 h-5" />
        </button>
      </div>

      <div className="p-8 space-y-8 max-h-[70vh] overflow-y-auto custom-scrollbar">
        {!selectedEnterprise && !isCreatingNew ? (
          <div className="space-y-6">
            <div className="relative group">
              <Search className="absolute left-6 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-300 group-focus-within:text-black transition-colors" />
              <input 
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search Thorne Neural Network for Enterprise..."
                className="w-full pl-16 pr-6 py-5 bg-slate-50 border border-slate-200 text-[13px] font-bold focus:border-black focus:ring-0 transition-all placeholder:text-slate-400 tracking-tight"
              />
            </div>

            {filteredEnterprises.length > 0 ? (
              <div className="space-y-2">
                <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-2">Existing Nodes Found</p>
                <div className="grid grid-cols-1 gap-2">
                  {filteredEnterprises.map(e => (
                    <button 
                      key={e.id}
                      onClick={() => setSelectedEnterprise(e)}
                      className="flex items-center justify-between p-5 bg-white border border-slate-100 hover:border-black hover:bg-slate-50 transition-all group"
                    >
                      <div className="flex items-center gap-4">
                        <div className="w-10 h-10 bg-slate-100 flex items-center justify-center text-black group-hover:bg-black group-hover:text-white transition-colors">
                          <Building className="w-5 h-5" />
                        </div>
                        <div className="text-left">
                          <p className="text-[12px] font-bold tracking-tight">{e.name}</p>
                          <p className="text-[9px] text-slate-400 font-bold uppercase tracking-widest">{e.industry || 'General Enterprise'}</p>
                        </div>
                      </div>
                      <ChevronRight className="w-4 h-4 text-slate-300 group-hover:text-black transition-all group-hover:translate-x-1" />
                    </button>
                  ))}
                </div>
              </div>
            ) : searchQuery.length > 2 && (
              <div className="p-8 border-2 border-dashed border-slate-100 text-center space-y-4">
                <div className="w-12 h-12 bg-slate-50 flex items-center justify-center mx-auto">
                  <Plus className="w-6 h-6 text-slate-300" />
                </div>
                <div>
                  <p className="text-[12px] font-bold text-slate-900 uppercase tracking-tight">No matching enterprise found</p>
                  <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-1">Initialize a new organization node?</p>
                </div>
                <button 
                  onClick={() => {
                    setIsCreatingNew(true);
                    setNewEnterprise({ ...newEnterprise, name: searchQuery });
                  }}
                  className="px-8 py-3 bg-black text-white text-[11px] font-black uppercase tracking-widest hover:bg-slate-800 transition-all active:scale-95 shadow-lg shadow-black/10"
                >
                  Create "{searchQuery}"
                </button>
              </div>
            )}
          </div>
        ) : (
          <div className="space-y-8 animate-in slide-in-from-bottom-4 duration-500">
            <div className="flex items-center justify-between p-6 bg-black text-white shadow-xl">
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 bg-white/20 flex items-center justify-center">
                  <Merge className="w-5 h-5 text-white" />
                </div>
                <div>
                  <p className="text-[8px] font-black uppercase tracking-[0.2em] opacity-60">Consolidation Mode</p>
                  <p className="text-[14px] font-black tracking-tight">
                    {isCreatingNew ? (newEnterprise.name || 'NEW ENTERPRISE GROUP') : selectedEnterprise.name}
                  </p>
                </div>
              </div>
              {!initialData?.locations && (
                <button 
                  onClick={() => { setSelectedEnterprise(null); setIsCreatingNew(false); }}
                  className="p-2 hover:bg-white/10 transition-colors"
                >
                  <RefreshCw className="w-4 h-4" />
                </button>
              )}
            </div>

            {isCreatingNew && (
              <div className="space-y-6">
                <div className="space-y-2">
                  <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1">Enterprise Name <span className="text-red-500">*</span></label>
                  <input 
                    type="text"
                    value={newEnterprise.name}
                    onChange={(e) => setNewEnterprise({...newEnterprise, name: e.target.value})}
                    placeholder="Enter Enterprise Group Name..."
                    className="w-full px-5 py-4 bg-slate-50 border border-slate-200 text-[14px] font-bold focus:border-black tracking-tight"
                    required
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1">Industry</label>
                    <input 
                      type="text"
                      value={newEnterprise.industry}
                      onChange={(e) => setNewEnterprise({...newEnterprise, industry: e.target.value})}
                      placeholder="e.g. Technology"
                      className="w-full px-5 py-3.5 bg-slate-50 border border-slate-200 text-[12px] font-bold focus:border-black tracking-tight"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1">Website</label>
                    <input 
                      type="text"
                      value={newEnterprise.website_url}
                      onChange={(e) => setNewEnterprise({...newEnterprise, website_url: e.target.value})}
                      placeholder="https://..."
                      className="w-full px-5 py-3.5 bg-slate-50 border border-slate-200 text-[12px] font-bold focus:border-black tracking-tight"
                    />
                  </div>
                </div>
              </div>
            )}

            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <label className="text-[10px] font-black uppercase tracking-widest ml-1">Location Clusters</label>
                <button 
                  onClick={handleAddLocation}
                  className="flex items-center gap-2 text-[9px] font-black text-black hover:text-slate-600 uppercase tracking-widest"
                >
                  <Plus className="w-3 h-3" />
                  Add Location
                </button>
              </div>
              <div className="space-y-3">
                {locations.map((loc, i) => (
                  <div key={i} className="flex items-center gap-3 animate-in fade-in slide-in-from-left-2" style={{ animationDelay: `${i * 50}ms` }}>
                    <div className="flex-1 relative border border-slate-200">
                      <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-300" />
                      <input 
                        type="text"
                        value={loc}
                        onChange={(e) => handleLocationChange(i, e.target.value)}
                        placeholder="Enter location address or city..."
                        className="w-full pl-12 pr-4 py-3.5 bg-slate-50 border-none text-[12px] font-bold focus:border-black transition-all tracking-tight"
                      />
                    </div>
                    {locations.length > 1 && (
                      <button 
                        onClick={() => handleRemoveLocation(i)}
                        className="p-3.5 bg-slate-50 text-slate-400 hover:text-red-500 hover:bg-red-50 border border-slate-200 transition-all"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="p-8 bg-zinc-50 border-t border-slate-100 flex gap-4">
        <button 
          onClick={handleProceed}
          disabled={loading || (!selectedEnterprise && !isCreatingNew) || (isCreatingNew && !newEnterprise.name.trim())}
          className="flex-1 py-4 bg-black text-white text-[12px] font-black uppercase tracking-[0.2em] hover:bg-slate-800 transition-all shadow-xl active:scale-95 disabled:opacity-30 flex items-center justify-center gap-3"
        >
          {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />}
          {isCreatingNew ? 'Initialize & Sync Cluster' : 'Synchronize Node'}
        </button>
        <button 
          onClick={onClose}
          className="px-8 py-4 bg-white border border-slate-200 text-black text-[12px] font-black uppercase tracking-[0.2em] hover:bg-slate-50 transition-all"
        >
          Cancel
        </button>
      </div>
    </div>
  );
};
