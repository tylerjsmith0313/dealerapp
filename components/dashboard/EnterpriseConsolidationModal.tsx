
import React, { useState } from 'react';
import { Building2, Globe, Phone, User, Mail, Briefcase, Plus, X, MapPin, Check, Loader2, Merge, Trash2 } from 'lucide-react';
import { db } from '../../lib/database';
import { useApp } from '../../App';

interface EnterpriseConsolidationModalProps {
  selectedCompanies: string[];
  onClose: () => void;
  onComplete: (enterprise: any) => void;
}

export const EnterpriseConsolidationModal: React.FC<EnterpriseConsolidationModalProps> = ({ 
  selectedCompanies, 
  onClose, 
  onComplete 
}) => {
  const { tenantId, userProfile } = useApp();
  const [loading, setLoading] = useState(false);
  
  const [enterpriseData, setEnterpriseData] = useState({
    name: '',
    website_url: '',
    phone: '',
    industry: ''
  });

  const [hasCorporateContact, setHasCorporateContact] = useState(false);
  const [corporateContact, setCorporateContact] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    jobTitle: ''
  });

  const [locations, setLocations] = useState<string[]>(selectedCompanies);

  const handleProceed = async () => {
    if (!tenantId) return;
    if (!enterpriseData.name.trim()) {
      alert("Enterprise name is required.");
      return;
    }

    setLoading(true);
    try {
      // 1. Create Enterprise
      const { data: enterprise, error: entError } = await db.enterprise.create(tenantId, {
        name: enterpriseData.name,
        website_url: enterpriseData.website_url,
        industry: enterpriseData.industry,
        phone: enterpriseData.phone
      } as any);

      if (entError) throw entError;

      // 2. Create Corporate Contact if requested
      if (hasCorporateContact && corporateContact.firstName && corporateContact.lastName) {
        await db.contacts.create({
          tenant_id: tenantId,
          user_id: userProfile?.id,
          first_name: corporateContact.firstName,
          last_name: corporateContact.lastName,
          email: corporateContact.email || `contact@${enterpriseData.name.toLowerCase().replace(/\s/g, '')}.com`,
          phone: corporateContact.phone,
          company: enterpriseData.name,
          job_title: corporateContact.jobTitle,
          enterprise_id: enterprise.id,
          organization_id: enterprise.id,
          lead_type: 'ENTERPRISE',
          status: 'Lead'
        });
      }

      // 3. Process Location Clusters
      const { data: existingLocs } = await db.locations.getAll(tenantId);

      for (const locName of locations) {
        if (!locName.trim()) continue;

        let locationId = existingLocs?.find(l => l.name === locName)?.id;

        if (!locationId) {
          const { data: newLoc, error: locError } = await db.locations.create(tenantId, {
            name: locName,
            industry: enterpriseData.industry
          });
          if (!locError && newLoc) locationId = newLoc.id;
        }

        if (locationId) {
          // Atomic cluster synchronization
          await db.locations.synchronizeCluster(
            tenantId, 
            enterprise.id, 
            enterprise.name, 
            locationId, 
            locName
          );
        }
      }

      onComplete(enterprise);
    } catch (err: any) {
      console.error('Consolidation Error:', err);
      alert(`Consolidation failed: ${err.message || 'Unknown error'}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-md animate-in fade-in duration-300" onClick={onClose} />
      
      <div className="bg-white shadow-2xl border border-slate-100 w-full max-w-2xl overflow-hidden animate-in zoom-in-95 duration-300 z-10">
        <div className="p-8 border-b border-slate-100 flex items-center justify-between bg-zinc-50">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-black flex items-center justify-center text-white shadow-lg shadow-black/10">
              <Merge className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-[14px] font-black uppercase tracking-[0.2em]">Neural Cluster Initialization</h2>
              <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-1">Consolidate standalone nodes into a unified enterprise cluster hierarchy</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-slate-100 transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-8 space-y-8 max-h-[70vh] overflow-y-auto custom-scrollbar">
          {/* Section 1: Enterprise Identity */}
          <div className="space-y-6">
            <div className="flex items-center gap-3">
              <span className="w-6 h-6 bg-black text-white text-[10px] font-black flex items-center justify-center">01</span>
              <h3 className="text-[11px] font-black uppercase tracking-widest text-slate-900">Cluster Registry</h3>
            </div>
            
            <div className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1">Cluster Name <span className="text-rose-500">*</span></label>
                <div className="relative border border-slate-200">
                  <Building2 className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-300" />
                  <input 
                    type="text"
                    value={enterpriseData.name}
                    onChange={e => setEnterpriseData({...enterpriseData, name: e.target.value})}
                    placeholder="e.g. Global Manufacturing Cluster"
                    className="w-full pl-12 pr-4 py-4 bg-slate-50 border-none text-[14px] font-bold tracking-tight focus:bg-white transition-all"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1">Headquarters Website</label>
                  <div className="relative border border-slate-200">
                    <Globe className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-300" />
                    <input 
                      type="url"
                      value={enterpriseData.website_url}
                      onChange={e => setEnterpriseData({...enterpriseData, website_url: e.target.value})}
                      placeholder="https://www..."
                      className="w-full pl-12 pr-4 py-3.5 bg-slate-50 border-none text-[12px] font-bold tracking-tight focus:bg-white transition-all"
                    />
                  </div>
                </div>
                <div className="space-y-1.5">
                  <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1">Headquarters Phone</label>
                  <div className="relative border border-slate-200">
                    <Phone className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-300" />
                    <input 
                      type="tel"
                      value={enterpriseData.phone}
                      onChange={e => setEnterpriseData({...enterpriseData, phone: e.target.value})}
                      placeholder="+1 (555) 000-0000"
                      className="w-full pl-12 pr-4 py-3.5 bg-slate-50 border-none text-[12px] font-bold tracking-tight focus:bg-white transition-all"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Section 2: Corporate Contact */}
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <span className="w-6 h-6 bg-black text-white text-[10px] font-black flex items-center justify-center">02</span>
                <h3 className="text-[11px] font-black uppercase tracking-widest text-slate-900">Corporate Identity Node</h3>
              </div>
              <button 
                onClick={() => setHasCorporateContact(!hasCorporateContact)}
                className={`px-4 py-1.5 text-[9px] font-black uppercase tracking-widest transition-all ${hasCorporateContact ? 'bg-black text-white' : 'bg-slate-100 text-slate-400 hover:bg-slate-200'}`}
              >
                {hasCorporateContact ? 'Enabled' : 'Register Corporate Contact'}
              </button>
            </div>

            {hasCorporateContact && (
              <div className="p-6 bg-slate-50 border border-slate-100 space-y-4 animate-in slide-in-from-top-4 duration-300">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-[9px] font-black text-slate-500 uppercase tracking-widest">First Name</label>
                    <div className="relative bg-white border border-slate-200">
                      <User className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-300" />
                      <input 
                        type="text"
                        value={corporateContact.firstName}
                        onChange={e => setCorporateContact({...corporateContact, firstName: e.target.value})}
                        className="w-full pl-9 pr-3 py-2.5 text-[11px] font-bold focus:outline-none"
                      />
                    </div>
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[9px] font-black text-slate-500 uppercase tracking-widest">Last Name</label>
                    <div className="relative bg-white border border-slate-200">
                      <User className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-300" />
                      <input 
                        type="text"
                        value={corporateContact.lastName}
                        onChange={e => setCorporateContact({...corporateContact, lastName: e.target.value})}
                        className="w-full pl-9 pr-3 py-2.5 text-[11px] font-bold focus:outline-none"
                      />
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-[9px] font-black text-slate-500 uppercase tracking-widest">Corporate Email</label>
                    <div className="relative bg-white border border-slate-200">
                      <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-300" />
                      <input 
                        type="email"
                        value={corporateContact.email}
                        onChange={e => setCorporateContact({...corporateContact, email: e.target.value})}
                        className="w-full pl-9 pr-3 py-2.5 text-[11px] font-bold focus:outline-none"
                      />
                    </div>
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[9px] font-black text-slate-500 uppercase tracking-widest">Job Title</label>
                    <div className="relative bg-white border border-slate-200">
                      <Briefcase className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-300" />
                      <input 
                        type="text"
                        value={corporateContact.jobTitle}
                        onChange={e => setCorporateContact({...corporateContact, jobTitle: e.target.value})}
                        placeholder="e.g. CEO"
                        className="w-full pl-9 pr-3 py-2.5 text-[11px] font-bold focus:outline-none tracking-tighter"
                      />
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Section 3: Locations */}
          <div className="space-y-6">
            <div className="flex items-center gap-3">
              <span className="w-6 h-6 bg-black text-white text-[10px] font-black flex items-center justify-center">03</span>
              <h3 className="text-[11px] font-black uppercase tracking-widest text-slate-900">Regional Location Clusters</h3>
            </div>

            <div className="space-y-3">
              {locations.map((loc, i) => (
                <div key={i} className="flex items-center gap-3 animate-in fade-in slide-in-from-left-2" style={{ animationDelay: `${i * 50}ms` }}>
                  <div className="flex-1 relative border border-slate-200">
                    <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-300" />
                    <input 
                      type="text"
                      value={loc}
                      onChange={(e) => {
                        const next = [...locations];
                        next[i] = e.target.value;
                        setLocations(next);
                      }}
                      className="w-full pl-12 pr-4 py-3.5 bg-slate-50 border-none text-[12px] font-bold tracking-tight focus:bg-white transition-all"
                    />
                  </div>
                  <button 
                    onClick={() => setLocations(locations.filter((_, idx) => idx !== i))}
                    className="p-3.5 text-slate-400 hover:text-rose-500 transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
              <button 
                onClick={() => setLocations([...locations, ''])}
                className="w-full py-3 border-2 border-dashed border-slate-100 text-slate-400 hover:border-black hover:text-black transition-all flex items-center justify-center gap-2 text-[10px] font-black uppercase tracking-widest"
              >
                <Plus className="w-3.5 h-3.5" />
                Add Geographic Node
              </button>
            </div>
          </div>
        </div>

        <div className="p-8 bg-zinc-50 border-t border-slate-100 flex gap-4">
          <button 
            onClick={handleProceed}
            disabled={loading || !enterpriseData.name.trim()}
            className="flex-1 py-4 bg-teal-600 text-white text-[12px] font-black uppercase tracking-[0.2em] hover:bg-teal-700 transition-all shadow-xl active:scale-95 disabled:opacity-30 flex items-center justify-center gap-3"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />}
            Promote to Enterprise Cluster
          </button>
          <button 
            onClick={onClose}
            className="px-8 py-4 bg-white border border-slate-200 text-black text-[12px] font-black uppercase tracking-[0.2em] hover:bg-slate-50 transition-all"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
};
