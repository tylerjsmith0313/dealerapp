
import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Globe, Search, AlertCircle, CheckCircle2, Loader2, MapPin, Building2, Terminal } from 'lucide-react';
import { GoogleGenAI, Type } from "@google/genai";
import { db } from '../../lib/database';

interface ScrubWebsiteModalProps {
  enterpriseId: string;
  tenantId: string;
  baseCompanyName?: string;
  initialUrl?: string;
  onClose: () => void;
  onComplete: () => void;
}

export const ScrubWebsiteModal: React.FC<ScrubWebsiteModalProps> = ({ 
  enterpriseId, 
  tenantId, 
  baseCompanyName, 
  initialUrl = '', 
  onClose, 
  onComplete 
}) => {
  const [url, setUrl] = useState(initialUrl);
  const [manualContent, setManualContent] = useState('');
  const [isScrubbing, setIsScrubbing] = useState(false);
  const [results, setResults] = useState<any[] | null>(null);
  const [isSyncing, setIsSyncing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showManualInput, setShowManualInput] = useState(false);
  const [progress, setProgress] = useState({ current: 0, total: 0 });

  const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

  const handleScrub = async (contentToProcess?: string) => {
    setIsScrubbing(true);
    setError(null);
    setResults(null);

    try {
      let finalContent = contentToProcess;

      if (!finalContent) {
        if (!url) throw new Error("URL is required");
        // 1. Fetch content via proxy
        let response;
        try {
          response = await fetch(`/api/proxy-fetch?url=${encodeURIComponent(url)}`);
        } catch (fetchErr: any) {
          console.error("Network Error:", fetchErr);
          throw new Error("Unable to reach internal proxy server. The neural connection timed out or was blocked by the browser. Try manual paste instead.");
        }

        if (!response.ok) {
          let errorData;
          try {
            errorData = await response.json();
          } catch (e) {
            throw new Error(`Neural link failed with status ${response.status}`);
          }

          if (response.status === 403) {
            setShowManualInput(true);
            throw new Error("Access Blocked: The target network is actively rejecting extraction. They may have advanced bot protection. You can now use the 'Manual Paste' area below to continue.");
          }
          
          if (response.status === 404) {
            throw new Error("Node Not Found: The provided URL does not exist or has been relocated.");
          }

          throw new Error(errorData.error || `Synaptic extraction error (${response.status})`);
        }
        finalContent = await response.text();
      }

      // 2. Extract locations via Gemini
      const scrubResult = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: `Scrub the following HTML/text from a company website and identify all physical location nodes (stores, offices, branches). 
        Extract the following fields for each location: name, street_address, city, state, zip_code, phone.
        
        CONTENT TO ANALYZE:
        ${finalContent.substring(0, 50000)} // Truncate to avoid token limits but keep a good chunk
        `,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              locations: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    name: { type: Type.STRING },
                    street_address: { type: Type.STRING },
                    city: { type: Type.STRING },
                    state: { type: Type.STRING },
                    zip_code: { type: Type.STRING },
                    phone: { type: Type.STRING }
                  },
                  required: ["name", "street_address", "city"]
                }
              }
            },
            required: ["locations"]
          }
        }
      });

      const data = JSON.parse(scrubResult.text || '{"locations": []}');
      setResults(data.locations);
      setProgress({ current: 0, total: data.locations.length });

    } catch (err: any) {
      console.error("Scrub Error:", err);
      setError(err.message || "Failed to scrub website. The neural link was interrupted.");
    } finally {
      setIsScrubbing(false);
    }
  };

  const handleSync = async () => {
    if (!results || results.length === 0) return;
    setIsSyncing(true);
    setError(null);

    try {
      let activeEnterpriseId = enterpriseId;
      
      // Handle placeholder enterprise ID
      if (activeEnterpriseId.startsWith('temp-')) {
        const companyName = activeEnterpriseId.replace('temp-', '');
        const { data: existingEnt } = await db.enterprise.search(tenantId, companyName);
        if (existingEnt && existingEnt.length > 0) {
          activeEnterpriseId = existingEnt[0].id;
        } else {
          const { data: newEnt, error: entError } = await db.enterprise.create(tenantId, { 
            name: companyName,
            website_url: url 
          });
          if (entError || !newEnt) throw new Error(entError?.message || "Failed to create enterprise cluster");
          activeEnterpriseId = newEnt.id;
        }
      }

      for (let i = 0; i < results.length; i++) {
        const loc = results[i];
        
        // 1. Create Location
        const { data: location, error: locError } = await db.locations.create(tenantId, {
          name: loc.name,
          street_address: loc.street_address,
          city: loc.city,
          state: loc.state,
          zip_code: loc.zip_code,
          phone: loc.phone
        });

        if (locError) {
          console.error(`Sync error for location ${i}:`, locError);
          continue;
        }

        if (location) {
          // 2. Link to Enterprise
          await db.locations.linkToEnterprise(tenantId, activeEnterpriseId, location.id);

          // 3. Create placeholder Contact
          await db.contacts.create({
            tenant_id: tenantId,
            company: baseCompanyName || loc.name,
            first_name: 'Location',
            last_name: 'Node',
            street_address: loc.street_address,
            city: loc.city,
            phone: loc.phone,
            status: 'LEAD',
            organization_id: activeEnterpriseId,
            location_id: location.id,
            node_integrity: 60
          });
        }

        setProgress(prev => ({ ...prev, current: i + 1 }));
      }

      onComplete();
      onClose();
    } catch (err: any) {
      setError(`Synchronization failed: ${err.message}`);
    } finally {
      setIsSyncing(false);
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-slate-950/90 backdrop-blur-xl"
    >
      <motion.div 
        initial={{ scale: 0.9, opacity: 0, y: 20 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.9, opacity: 0, y: 20 }}
        className="bg-white w-full max-w-2xl rounded-[40px] p-10 shadow-2xl border border-white/20 flex flex-col max-h-[90vh]"
      >
        <div className="flex items-center justify-between mb-10">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-black rounded-2xl flex items-center justify-center text-white shadow-xl shadow-black/10">
              <Search className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-2xl font-black text-black uppercase tracking-tight">Neural Site Scrub</h3>
              <p className="text-[10px] font-black text-indigo-500 uppercase tracking-widest mt-1">Website Footprint Extraction</p>
            </div>
          </div>
          <button onClick={onClose} className="p-3 hover:bg-slate-50 rounded-2xl transition-all active:scale-90 group">
            <X className="w-6 h-6 text-slate-300 group-hover:text-slate-600 transition-colors" />
          </button>
        </div>

        {!results ? (
          <div className="space-y-8">
            <div className="flex items-center gap-2 mb-2">
              <button 
                onClick={() => setShowManualInput(false)}
                className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${!showManualInput ? 'bg-black text-white shadow-md' : 'text-slate-400 hover:text-slate-600'}`}
              >
                URL Search
              </button>
              <button 
                onClick={() => setShowManualInput(true)}
                className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${showManualInput ? 'bg-black text-white shadow-md' : 'text-slate-400 hover:text-slate-600'}`}
              >
                Manual Paste
              </button>
            </div>

            {showManualInput ? (
              <div className="space-y-3">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Paste Website Content / HTML</label>
                <textarea 
                  value={manualContent}
                  onChange={(e) => setManualContent(e.target.value)}
                  placeholder="Paste the 'Locations' page text or HTML source here..."
                  className="w-full h-40 px-6 py-5 bg-slate-50 border-2 border-slate-100 rounded-[24px] text-xs font-bold text-slate-900 focus:outline-none focus:border-black transition-all resize-none"
                />
                <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest text-center">
                  Tip: Use Ctrl+A, Ctrl+C on the website and paste here.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Company Website Node URL</label>
                <div className="relative group">
                  <div className="absolute inset-y-0 left-0 pl-5 flex items-center pointer-events-none text-slate-300 group-focus-within:text-indigo-500 transition-colors">
                    <Globe className="w-5 h-5" />
                  </div>
                  <input 
                    type="url"
                    value={url}
                    onChange={(e) => setUrl(e.target.value)}
                    placeholder="https://company-locations.com"
                    className="w-full pl-14 pr-6 py-5 bg-slate-50 border-2 border-slate-100 rounded-[24px] text-sm font-bold text-slate-900 focus:outline-none focus:border-black focus:ring-0 transition-all"
                  />
                </div>
              </div>
            )}

            {error && (
              <div className="p-4 bg-rose-50 border border-rose-100 rounded-2xl flex items-center gap-3 text-rose-600 animate-in fade-in slide-in-from-top-2">
                <AlertCircle className="w-5 h-5 flex-shrink-0" />
                <p className="text-[10px] font-black uppercase tracking-tight leading-tight">{error}</p>
              </div>
            )}

            <div className="p-6 bg-indigo-50/50 rounded-[32px] border border-indigo-100/50">
              <div className="flex gap-4">
                <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center text-indigo-600 shadow-sm shrink-0">
                  <Terminal className="w-5 h-5" />
                </div>
                <div className="space-y-1">
                  <p className="text-xs font-black text-indigo-900 uppercase tracking-tight">AI Extraction Logic</p>
                  <p className="text-[11px] font-bold text-indigo-600/70 leading-relaxed uppercase tracking-tighter">
                    Thorne Neural Network will scan the provided {showManualInput ? 'input buffer' : 'URL\'s DOM structure'} to identify geographic coordinates, 
                    physical addresses, and localized contact nodes. All identified data will be mapped to the current Enterprise Cluster.
                  </p>
                </div>
              </div>
            </div>

            <button 
              disabled={(showManualInput ? !manualContent : !url) || isScrubbing}
              onClick={() => handleScrub(showManualInput ? manualContent : undefined)}
              className="w-full py-5 bg-black text-white rounded-3xl text-xs font-black uppercase tracking-widest hover:bg-slate-800 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-2xl shadow-black/20 flex items-center justify-center gap-3 active:scale-[0.98]"
            >
              {isScrubbing ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  Synaptic Scanning in Progress...
                </>
              ) : (
                <>
                  <Search className="w-5 h-5" />
                  Initialize Site Scrub
                </>
              )}
            </button>
          </div>
        ) : (
          <div className="flex-1 flex flex-col overflow-hidden">
            <div className="flex-1 bg-slate-50 rounded-[32px] border border-slate-100 p-6 overflow-y-auto custom-scrollbar mb-8">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h4 className="text-xs font-black text-black uppercase tracking-widest">Identified Footprint</h4>
                  <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest mt-0.5">{results.length} Geographic Nodes Extracted</p>
                </div>
                <button onClick={() => setResults(null)} className="text-[9px] font-black text-indigo-600 uppercase tracking-widest hover:underline">Rescan URL</button>
              </div>

              <div className="space-y-3">
                {results.map((loc, i) => (
                  <div key={i} className="bg-white p-5 rounded-[24px] border border-slate-100 shadow-sm flex items-center gap-4 group hover:border-black transition-all">
                    <div className="w-10 h-10 bg-slate-50 rounded-xl flex items-center justify-center text-slate-400 group-hover:bg-black group-hover:text-white transition-all">
                      <MapPin className="w-5 h-5" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-[11px] font-black text-slate-900 tracking-tight truncate">{loc.name}</p>
                      <p className="text-[9px] font-bold text-slate-400 tracking-widest truncate">{loc.street_address}, {loc.city}</p>
                    </div>
                    {loc.phone && (
                      <div className="px-3 py-1 bg-slate-50 rounded-lg text-[8px] font-black text-slate-400 uppercase tracking-widest">
                        {loc.phone}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {error && (
              <div className="mb-6 p-4 bg-rose-50 border border-rose-100 rounded-2xl flex items-center gap-3 text-rose-600 animate-in fade-in slide-in-from-top-2">
                <AlertCircle className="w-5 h-5 flex-shrink-0" />
                <p className="text-[10px] font-black uppercase tracking-tight leading-tight">{error}</p>
              </div>
            )}

            <div className="mt-auto space-y-4">
              {isSyncing && (
                <div className="space-y-2">
                  <div className="flex items-center justify-between px-1">
                    <p className="text-[9px] font-black text-black uppercase tracking-widest">Network Ingestion</p>
                    <p className="text-[9px] font-black text-indigo-600 uppercase tracking-widest">{Math.round((progress.current / progress.total) * 100)}% Complete</p>
                  </div>
                  <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                    <motion.div 
                      className="h-full bg-black shadow-[0_0_12px_rgba(0,0,0,0.2)]"
                      initial={{ width: 0 }}
                      animate={{ width: `${(progress.current / progress.total) * 100}%` }}
                    />
                  </div>
                </div>
              )}

              <div className="flex gap-4">
                <button 
                  disabled={isSyncing}
                  onClick={handleSync}
                  className="flex-1 py-5 bg-black text-white rounded-3xl text-xs font-black uppercase tracking-widest hover:bg-slate-800 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-2xl shadow-black/20 flex items-center justify-center gap-3 active:scale-[0.98]"
                >
                  {isSyncing ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin" />
                      Ingesting Physical Nodes...
                    </>
                  ) : (
                    <>
                      <CheckCircle2 className="w-5 h-5" />
                      Confirm & Sync to Cluster
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        )}
      </motion.div>
    </motion.div>
  );
};
