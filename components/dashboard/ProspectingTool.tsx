import React, { useState, useEffect } from 'react';
import { GoogleGenAI } from "@google/genai";
import { Search, MapPin, Globe, Linkedin, Building2, Loader2, Plus, Check, ExternalLink, X, List, Map as MapIcon, Users, Send, User, ChevronRight, Download, Phone, ArrowLeft, Briefcase, Database, RefreshCw, Sparkles, Info } from 'lucide-react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { db } from '../../lib/database';
import { useApp } from '../../App';
import { bulkProcessor } from '../../lib/bulkProcessor';
import { ThumbsUp } from 'lucide-react';

// Fix for default marker icon in Leaflet
// @ts-ignore
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

interface ProspectingToolProps {
  onClose: () => void;
  initialQuery?: string;
  isInline?: boolean;
}

interface Prospect {
  id: string;
  name: string;
  company: string;
  email?: string;
  phone?: string;
  website?: string;
  linkedin?: string;
  address?: string;
  industry?: string;
  details?: string;
  jobTitle?: string;
  lat?: number;
  lng?: number;
  status: 'new' | 'added';
  is_verified?: boolean;
  in_database?: boolean;
  conversation_response?: string;
  has_decision_maker?: boolean;
  spoke_to_decision_maker?: boolean;
  meta_info?: {
    employee_count?: string;
    hq_location?: string;
    description?: string;
    platforms_found?: string[];
    leadership?: Array<{ name: string; title: string; email?: string; phone?: string; linkedin?: string }>;
    contact_availability?: {
      email: boolean;
      phone: boolean;
      name: boolean;
    }
  };
}


// Component to handle map centering, size invalidation, and movement events
const MapController = ({ center, zoom, results, onBoundsChange }: { center: [number, number], zoom: number, results: any[], onBoundsChange?: (bounds: L.LatLngBounds) => void }) => {
  const map = useMap();
  
  useEffect(() => {
    // Force leaflet to recalculate its size
    setTimeout(() => {
      map.invalidateSize();
    }, 100);
  }, [map]);

  useEffect(() => {
    if (results.length > 0 && results[0].lat && results[0].lng && results.length < 5) { // Only auto-center if few results (usually from direct search)
      map.setView([results[0].lat, results[0].lng], 10);
    }
  }, [results, map]);

  useEffect(() => {
    if (!onBoundsChange) return;
    
    const handleMoveEnd = () => {
      onBoundsChange(map.getBounds());
    };

    map.on('moveend', handleMoveEnd);
    return () => {
      map.off('moveend', handleMoveEnd);
    };
  }, [map, onBoundsChange]);

  return null;
};

interface LeadContact {
  name: string;
  jobTitle: string;
  email: string;
  phone: string;
  linkedin: string;
}

const US_STATES = [
  'AL', 'AK', 'AZ', 'AR', 'CA', 'CO', 'CT', 'DE', 'FL', 'GA', 
  'HI', 'ID', 'IL', 'IN', 'IA', 'KS', 'KY', 'LA', 'ME', 'MD', 
  'MA', 'MI', 'MN', 'MS', 'MO', 'MT', 'NE', 'NV', 'NH', 'NJ', 
  'NM', 'NY', 'NC', 'ND', 'OH', 'OK', 'OR', 'PA', 'RI', 'SC', 
  'SD', 'TN', 'TX', 'UT', 'VT', 'VA', 'WA', 'WV', 'WI', 'WY'
];

export const ProspectingTool: React.FC<ProspectingToolProps> = ({ onClose, initialQuery, isInline }) => {
  const { tenantId, userProfile, openAddContact } = useApp();
  const [query, setQuery] = useState({
    industry: initialQuery || '',
    city: '',
    state: '',
    zip: '',
    country: '',
    companyName: '',
    domain: '',
    linkedin: ''
  });
  const [isSearching, setIsSearching] = useState(false);
  const [searchSource, setSearchSource] = useState<'DATABASE' | 'INTERNET'>('INTERNET');
  const [results, setResults] = useState<Prospect[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<'list' | 'map'>('list');
  const [isCreatingList, setIsCreatingList] = useState(false);
  const [activeLeadForm, setActiveLeadForm] = useState<Prospect | null>(null);
  const [formContacts, setFormContacts] = useState<LeadContact[]>([]);
  const [activeMetaView, setActiveMetaView] = useState<Prospect | null>(null);
  const [enterpriseAlert, setEnterpriseAlert] = useState<{ prospect: Prospect, enterprise: any } | null>(null);
  const [scrapingId, setScrapingId] = useState<string | null>(null);
  const [enterprises, setEnterprises] = useState<any[]>([]);
  const [leadFormStep, setLeadFormStep] = useState<1 | 2>(1);
  const [enterpriseMode, setEnterpriseMode] = useState<'NONE' | 'EXISTING' | 'NEW'>('NONE');
  const [enterpriseSearch, setEnterpriseSearch] = useState('');
  const [newEnterpriseName, setNewEnterpriseName] = useState('');
  const [selectedEnterpriseId, setSelectedEnterpriseId] = useState<string | null>(null);

  const handleAddLead = (prospect: Prospect) => {
    if (openAddContact) {
      openAddContact({
        company: prospect.company,
        phone: prospect.phone,
        website: prospect.website,
        linkedin: prospect.linkedin,
        address: prospect.address,
        industry: prospect.industry,
        details: prospect.details
      });
      return;
    }

    setActiveLeadForm(prospect);
    
    // Initialize contacts from intelligence
    const initialContacts: LeadContact[] = [];
    
    // Add primary if it has info
    if (prospect.name || prospect.email || prospect.phone) {
      initialContacts.push({
        name: prospect.name || '',
        jobTitle: prospect.jobTitle || '',
        email: prospect.email || '',
        phone: prospect.phone || '',
        linkedin: prospect.linkedin || ''
      });
    }

    // Aggressively add leadership nodes found during search
    if (prospect.meta_info?.leadership && prospect.meta_info.leadership.length > 0) {
      prospect.meta_info.leadership.forEach(leader => {
        if (!initialContacts.some(c => c.name.toLowerCase() === leader.name.toLowerCase())) {
          initialContacts.push({
            name: leader.name,
            jobTitle: leader.title,
            email: leader.email || '',
            phone: leader.phone || '',
            linkedin: leader.linkedin || ''
          });
        }
      });
    }

    if (initialContacts.length === 0) {
      initialContacts.push({ name: '', jobTitle: '', email: '', phone: '', linkedin: '' });
    }

    setFormContacts(initialContacts);
    setLeadFormStep(1);
    setEnterpriseMode('NONE');
    setEnterpriseSearch('');
    setSelectedEnterpriseId(null);
    setNewEnterpriseName(prospect.company);
  };

  const [filters, setFilters] = useState({
    databaseStatus: 'both' as 'in' | 'out' | 'both',
    timezone: '',
    verifiedOnly: false,
    radius: '50',
    city: '',
    states: [] as string[],
    industryRefinement: '',
    jobTitle: '',
    nameAvailable: false,
    emailAvailable: false,
    phoneAvailable: false
  });
  const [showFilters, setShowFilters] = useState(false);
  const [mapBounds, setMapBounds] = useState<L.LatLngBounds | null>(null);
  const [autoSearchMap, setAutoSearchMap] = useState(true);

  useEffect(() => {
    if (initialQuery) {
      handleSearch();
    }
  }, []);

  const handleLinkedinScrape = async (prospect: Prospect) => {
    setScrapingId(prospect.id);
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || '' });
      const prompt = `Act as an internet research agent. Search for company: "${prospect.company}" and find their official professional company page. 
      Also search for their primary point of contact if possible. 
      Return structured data: company_linkedin_url, employee_count (approx), headquarters, following_count, and any current job titles visible for key leadership.
      
      Company Website: ${prospect.website || 'N/A'}
      Company Address: ${prospect.address || 'N/A'}
      
      Format your response as a JSON block.`;

      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: prompt
      });
      
      const text = response.text || "";
      const jsonMatch = text.match(/```json\n([\s\S]*?)\n```/) || [null, "{}"];
      const extracted = JSON.parse(jsonMatch[1] || "{}");
      
      // Merge intelligence into the prospect
      setResults(prev => prev.map(p => p.id === prospect.id ? { 
        ...p, 
        linkedin: extracted.company_linkedin_url || p.linkedin,
        details: `${p.details || ''}\n\nLinkedIn Intelligence:\nHQ: ${extracted.headquarters}\nEmployees: ${extracted.employee_count}`,
        jobTitle: extracted.key_leadership_title || p.jobTitle
      } : p));
      
    } catch (err) {
      console.error("Scrape failed:", err);
    } finally {
      setScrapingId(null);
    }
  };

  useEffect(() => {
    const fetchEnterprises = async () => {
      const { data } = await db.enterprises.list(tenantId!);
      setEnterprises(data || []);
    };
    if (tenantId) fetchEnterprises();
  }, [tenantId]);

  const processLead = async (prospect: Prospect, asEnterprise: boolean, enterpriseId?: string, contacts?: LeadContact[]) => {
    if (!userProfile || !tenantId) return;
    
    setIsCreatingList(true);
    try {
      const leadsToProcess: any[] = (contacts || []).map(contact => ({
        company: prospect.company,
        website: prospect.website,
        address: prospect.address,
        industry: prospect.industry,
        details: prospect.details,
        lat: prospect.lat,
        lng: prospect.lng,
        is_verified: prospect.is_verified,
        name: contact.name,
        email: contact.email || undefined,
        phone: contact.phone || undefined,
        jobTitle: contact.jobTitle || undefined,
        linkedin: contact.linkedin || undefined
      }));

      if (leadsToProcess.length === 0) {
        leadsToProcess.push({ ...prospect });
      }

      const results = await bulkProcessor.processLeads(
        tenantId,
        userProfile.id,
        leadsToProcess,
        { createEnterprise: asEnterprise, enterpriseId }
      );
      
      if (results.success > 0) {
        setResults(prev => prev.map(p => p.id === prospect.id ? { ...p, status: 'added' } : p));
      }
    } catch (err) {
      console.error("Lead processing failed:", err);
    } finally {
      setIsCreatingList(false);
      setActiveLeadForm(null);
    }
  };

  const handleSearch = async (e?: React.FormEvent, providedBounds?: L.LatLngBounds) => {
    if (e) e.preventDefault();
    if (!query.industry && !query.companyName) {
      setError("Please provide an industry or company name to initiate intelligence extraction.");
      return;
    }

    setIsSearching(true);
    setError(null);

    try {
      if (searchSource === 'DATABASE') {
        const searchTerm = query.companyName || query.industry;
        const { data: localData } = await db.contacts.search(tenantId!, searchTerm);
        let localProspects: Prospect[] = (localData || []).map((c: any) => ({
          id: `local-${c.id}`,
          name: `${c.first_name || ''} ${c.last_name || ''}`.trim() || 'Contact',
          company: c.company,
          email: c.email,
          phone: c.phone,
          website: c.website_url,
          address: c.street_address,
          status: 'added',
          is_verified: c.is_verified || true,
          lat: 0,
          lng: 0
        }));

        // Apply local filters
        if (filters.verifiedOnly) {
          localProspects = localProspects.filter(p => p.is_verified);
        }
        
        if (filters.city) {
          localProspects = localProspects.filter(p => p.address?.toLowerCase().includes(filters.city.toLowerCase()));
        }

        if (filters.states.length > 0) {
          localProspects = localProspects.filter(p => {
            const address = p.address?.toUpperCase() || '';
            return filters.states.some(state => 
              address.includes(`, ${state} `) || 
              address.endsWith(`, ${state}`) || 
              address.includes(` ${state} `)
            );
          });
        }

        if (filters.industryRefinement) {
          localProspects = localProspects.filter(p => 
            p.company.toLowerCase().includes(filters.industryRefinement.toLowerCase()) || 
            p.industry?.toLowerCase().includes(filters.industryRefinement.toLowerCase())
          );
        }
        
        setResults(localProspects);
      } else {
        const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || '' });
        
        let spatialContext = '';
        if (providedBounds) {
          const nw = providedBounds.getNorthWest();
          const se = providedBounds.getSouthEast();
          spatialContext = `Search ONLY within these coordinates: North-West: ${nw.lat}, ${nw.lng}; South-East: ${se.lat}, ${se.lng}.`;
        } else if (filters.city || filters.states.length > 0) {
          const statePart = filters.states.length > 0 
            ? `in the following states: ${filters.states.join(', ')}` 
            : '';
          const cityPart = filters.city ? `${filters.city}` : '';
          
          if (cityPart && statePart) {
            spatialContext = `Focus search on ${cityPart} ${statePart}.`;
          } else if (statePart) {
            spatialContext = `Focus search exclusively on businesses located in: ${filters.states.join(', ')}.`;
          } else {
            spatialContext = `Focus search on ${cityPart}.`;
          }
        } else {
          spatialContext = `Location Context: ${query.city || 'Entire Country'}`;
        }

        const filterConstraints = [];
        if (filters.jobTitle) filterConstraints.push(`Target Job Title: "${filters.jobTitle}" (exact or closely related)`);
        if (filters.nameAvailable) filterConstraints.push(`ONLY include leads where a specific person's name is identified.`);
        if (filters.emailAvailable) filterConstraints.push(`ONLY include leads with a direct work email address.`);
        if (filters.phoneAvailable) filterConstraints.push(`ONLY include leads with a direct or company phone number.`);

        const prompt = `Perform extensive deep-web research across professional networks, news sites, and official company sites to find at least 30 real potential business leads (specifically dealerships if applicable to the industry context) based on these criteria:
          Industry Primary: ${query.industry}
          Industry Refinement: ${filters.industryRefinement || 'None'}
          ${spatialContext}
          
          Strict Constraints:
          Only research and extract business/company-level details. Do NOT search for specific point of contact names or individual decision-maker email addresses. Focus strictly on locating the firm's physical address, web portal, company phone number, and general industry description.
          ${filterConstraints.length > 0 ? filterConstraints.join('\n          ') : 'None'}
          
          Filter - Database Status: ${filters.databaseStatus}
          Filter - Timezone: ${filters.timezone || 'Any'}
          Filter - Verified Only: ${filters.verifiedOnly}
          
          Use internet search grounding for real-time validation. 
          For each business lead, extract:
          - company (the business name)
          - website (their official url)
          - phone (company contact number)
          - address (full street address or city/state location)
          - industry (business domain)
          - details (description of the business and services)
          - lat (geographic latitude)
          - lng (geographic longitude)
          - Set these individual contact fields to EMPTY string/array: name (""), email (""), jobTitle (""), linkedin (""), and leadership ([]) as we find ONLY business-level info.
          
          IMPORTANT: Return the results as a JSON array inside a code block. 
          Each object in the array MUST have the structure of the Prospect interface.
          
          Only return the JSON block.`;

        const response = await ai.models.generateContent({
          model: "gemini-3-flash-preview",
          contents: prompt
        });
        const text = response.text || "";
        const jsonMatch = text.match(/```json\n([\s\S]*?)\n```/) || text.match(/```\n([\s\S]*?)\n```/) || [null, text];
        const jsonStr = jsonMatch[1] || text;
        
        const data = JSON.parse(jsonStr.trim());
        
        // Parallel cross-reference check with database
        const aiResults = await Promise.all(data.map(async (item: any, idx: number) => {
          // Check contacts
          const { data: contactMatch } = await db.contacts.getByCompany(tenantId!, item.company);
          // Check enterprises
          const { data: enterpriseMatch } = await db.enterprise.search(tenantId!, item.company);
          
          const inDatabase = (contactMatch && contactMatch.length > 0) || (enterpriseMatch && enterpriseMatch.length > 0);
          
          return {
            ...item,
            id: `prospect-${Date.now()}-${idx}`,
            status: inDatabase ? 'added' : 'new',
            in_database: inDatabase
          };
        }));
        
        // If searching this area, append or replace? 
        // Google Maps usually replaces for the new area.
        setResults(aiResults); 
      }
    } catch (err: any) {
      console.error("Prospecting error:", err);
      setError("Intelligence uplink unstable. Failed to retrieve live intelligence.");
    } finally {
      setIsSearching(false);
    }
  };

  const mainContent = (
    <div className={`bg-white w-full h-full flex flex-col overflow-hidden relative`}>
      {/* Search & Filter Header */}
      <div className="z-20 px-6 py-4 bg-white/80 backdrop-blur-xl border-b border-slate-200 flex items-center gap-4 shadow-sm">
        <div className="flex items-center gap-3 min-w-[280px]">
          <div className="w-10 h-10 bg-black flex items-center justify-center text-white shrink-0">
            <Search className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-sm font-black text-slate-900 tracking-tight uppercase leading-none">Hub Explorer</h2>
            <p className="text-[8px] font-black text-slate-400 mt-1 uppercase tracking-widest leading-none">Intelligence Extraction</p>
          </div>
        </div>

        <div className="flex-1 max-w-2xl relative group">
          <form onSubmit={handleSearch} className="flex items-center gap-2">
            <div className="relative flex-1">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 group-focus-within:text-black transition-colors" />
              <input 
                type="text"
                placeholder="Search industry, company, or dealerships..."
                value={query.industry}
                onChange={e => setQuery({...query, industry: e.target.value})}
                className="w-full pl-11 pr-4 py-3 bg-slate-100 border-none text-xs font-bold focus:ring-2 focus:ring-black/5 focus:bg-white transition-all rounded-lg"
              />
            </div>
            <div className="relative">
              <button 
                type="button"
                onClick={() => setShowFilters(!showFilters)}
                className={`flex items-center gap-2 px-4 py-3 rounded-lg border text-[10px] font-black uppercase tracking-widest transition-all ${
                  showFilters || 
                  filters.databaseStatus !== 'both' || 
                  filters.timezone !== '' || 
                  filters.verifiedOnly !== false || 
                  filters.radius !== '50' ||
                  filters.city !== '' ||
                  filters.states.length > 0 ||
                  filters.industryRefinement !== ''
                    ? 'bg-black text-white border-black' 
                    : 'bg-white text-slate-600 border-slate-200 hover:border-slate-400'
                }`}
              >
                <Database className="w-3.5 h-3.5" />
                Filters
              </button>

              {showFilters && (
                <div className="absolute top-full right-0 mt-2 w-72 bg-white border border-slate-200 shadow-2xl p-6 z-50 animate-in fade-in slide-in-from-top-2 overflow-y-auto max-h-[80vh]">
                  <div className="flex items-center justify-between mb-6">
                    <h3 className="text-[10px] font-black uppercase tracking-widest text-slate-900">Advanced Logic</h3>
                    <button onClick={() => setShowFilters(false)}><X className="w-4 h-4 text-slate-400" /></button>
                  </div>

                  <div className="space-y-5">
                    <div className="grid grid-cols-1 gap-3">
                      <div className="space-y-2">
                        <label className="text-[8px] font-black text-slate-400 uppercase tracking-[0.2em]">City</label>
                        <input 
                          type="text"
                          value={filters.city}
                          onChange={e => setFilters({...filters, city: e.target.value})}
                          placeholder="Austin"
                          className="w-full bg-slate-50 border border-slate-100 px-3 py-2 text-[10px] font-bold focus:outline-none focus:border-black"
                        />
                      </div>
                      
                      <div className="space-y-2">
                        <label className="text-[8px] font-black text-slate-400 uppercase tracking-[0.2em]">States</label>
                        <div className="flex flex-wrap gap-1 p-2 bg-slate-50 border border-slate-100 min-h-[40px] max-h-32 overflow-y-auto">
                          {filters.states.length === 0 && <span className="text-[10px] text-slate-400 font-bold italic">No states selected</span>}
                          {filters.states.map(state => (
                            <span key={state} className="flex items-center gap-1 bg-black text-white px-2 py-0.5 text-[8px] font-black uppercase tracking-widest rounded">
                              {state}
                              <button onClick={() => setFilters({...filters, states: filters.states.filter(s => s !== state)})} className="hover:text-rose-400"><X className="w-2.5 h-2.5" /></button>
                            </span>
                          ))}
                        </div>
                        <select 
                          className="w-full bg-slate-50 border border-slate-100 px-3 py-2 text-[10px] font-bold focus:outline-none focus:border-black"
                          onChange={(e) => {
                            const val = e.target.value;
                            if (val && !filters.states.includes(val)) {
                              setFilters({...filters, states: [...filters.states, val]});
                            }
                            e.target.value = "";
                          }}
                        >
                          <option value="">Add a State...</option>
                          {US_STATES.map(state => (
                            <option key={state} value={state}>{state}</option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <label className="text-[8px] font-black text-slate-400 uppercase tracking-[0.2em]">Industry Refinement</label>
                      <input 
                        type="text"
                        value={filters.industryRefinement}
                        onChange={e => setFilters({...filters, industryRefinement: e.target.value})}
                        placeholder="e.g. Ford, Toyota"
                        className="w-full bg-slate-50 border border-slate-100 px-3 py-2 text-[10px] font-bold focus:outline-none focus:border-black"
                      />
                    </div>

                    <div className="space-y-2">
                      <label className="text-[8px] font-black text-slate-400 uppercase tracking-[0.2em]">Target Job Title</label>
                      <input 
                        type="text"
                        value={filters.jobTitle}
                        onChange={e => setFilters({...filters, jobTitle: e.target.value})}
                        placeholder="e.g. Sales Manager, CEO"
                        className="w-full bg-slate-50 border border-slate-100 px-3 py-2 text-[10px] font-bold focus:outline-none focus:border-black"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <label className="flex items-center gap-2 p-3 bg-slate-50 border border-slate-100 cursor-pointer group">
                        <input 
                          type="checkbox"
                          checked={filters.nameAvailable}
                          onChange={e => setFilters({...filters, nameAvailable: e.target.checked})}
                          className="w-4 h-4 accent-black"
                        />
                        <span className="text-[8px] font-black uppercase tracking-tight text-slate-600 group-hover:text-black">Name Avail.</span>
                      </label>
                      <label className="flex items-center gap-2 p-3 bg-slate-50 border border-slate-100 cursor-pointer group">
                        <input 
                          type="checkbox"
                          checked={filters.emailAvailable}
                          onChange={e => setFilters({...filters, emailAvailable: e.target.checked})}
                          className="w-4 h-4 accent-black"
                        />
                        <span className="text-[8px] font-black uppercase tracking-tight text-slate-600 group-hover:text-black">Email Avail.</span>
                      </label>
                      <label className="flex items-center gap-2 p-3 bg-slate-50 border border-slate-100 cursor-pointer group">
                        <input 
                          type="checkbox"
                          checked={filters.phoneAvailable}
                          onChange={e => setFilters({...filters, phoneAvailable: e.target.checked})}
                          className="w-4 h-4 accent-black"
                        />
                        <span className="text-[8px] font-black uppercase tracking-tight text-slate-600 group-hover:text-black">Phone Avail.</span>
                      </label>
                      <label className="flex items-center gap-2 p-3 bg-slate-50 border border-slate-100 cursor-pointer group">
                        <input 
                          type="checkbox"
                          checked={filters.verifiedOnly}
                          onChange={e => setFilters({...filters, verifiedOnly: e.target.checked})}
                          className="w-4 h-4 accent-black"
                        />
                        <span className="text-[8px] font-black uppercase tracking-tight text-slate-600 group-hover:text-black">Verified</span>
                      </label>
                    </div>

                    <div className="space-y-2">
                      <label className="text-[8px] font-black text-slate-400 uppercase tracking-[0.2em]">Sync Status</label>
                      <select 
                        value={filters.databaseStatus}
                        onChange={e => setFilters({...filters, databaseStatus: e.target.value as any})}
                        className="w-full bg-slate-50 border border-slate-100 px-3 py-2 text-[10px] font-bold focus:outline-none focus:border-black"
                      >
                        <option value="both">All Nodes</option>
                        <option value="in">In Database Only</option>
                        <option value="out">Out of Database Only</option>
                      </select>
                    </div>

                    <div className="space-y-2">
                      <label className="text-[8px] font-black text-slate-400 uppercase tracking-[0.2em]">Temporal Zone</label>
                      <select 
                        value={filters.timezone}
                        onChange={e => setFilters({...filters, timezone: e.target.value})}
                        className="w-full bg-slate-50 border border-slate-100 px-3 py-2 text-[10px] font-bold focus:outline-none focus:border-black"
                      >
                        <option value="">Detection Disabled</option>
                        <option value="EST">Eastern (EST)</option>
                        <option value="CST">Central (CST)</option>
                        <option value="MST">Mountain (MST)</option>
                        <option value="PST">Pacific (PST)</option>
                      </select>
                    </div>

                    <button 
                      onClick={() => {
                        setShowFilters(false);
                        handleSearch();
                      }}
                      className="w-full bg-black text-white py-3 text-[10px] font-black uppercase tracking-widest hover:bg-slate-800 transition-all shadow-xl shadow-black/10"
                    >
                      Apply Neuro-Logic
                    </button>
                  </div>
                </div>
              )}
            </div>
          </form>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <div className="h-8 w-px bg-slate-200 mx-2" />
          <button 
            onClick={onClose}
            className="p-3 hover:bg-slate-100 transition-colors text-slate-400 hover:text-slate-900 rounded-lg"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>

      <div className="flex-1 flex overflow-hidden">
        {/* Results Side Pillar */}
        <div className="w-[380px] shrink-0 border-r border-slate-200 bg-white flex flex-col">
          <div className="px-6 py-4 flex items-center justify-between border-b border-slate-100 bg-slate-50/50">
            <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">
              {isSearching ? 'Neuro-Syncing...' : `${results.length} Nodes Identified`}
            </span>
            <div className="flex items-center gap-1">
              <button 
                onClick={() => setViewMode('list')}
                className={`p-1.5 rounded-md transition-all ${viewMode === 'list' ? 'bg-black text-white shadow-lg' : 'text-slate-400 hover:bg-slate-100'}`}
              >
                <List className="w-3.5 h-3.5" />
              </button>
              <button 
                onClick={() => setViewMode('map')}
                className={`p-1.5 rounded-md transition-all ${viewMode === 'map' ? 'bg-black text-white shadow-lg' : 'text-slate-400 hover:bg-slate-100'}`}
              >
                <MapIcon className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto custom-scrollbar p-4 space-y-3">
            {isSearching ? (
              Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="p-4 border border-slate-100 animate-pulse space-y-3">
                  <div className="h-4 bg-slate-100 w-3/4" />
                  <div className="h-3 bg-slate-50 w-1/2" />
                  <div className="h-8 bg-slate-50 w-full rounded-md" />
                </div>
              ))
            ) : results.length > 0 ? (
              results.map((prospect) => (
                <div 
                  key={prospect.id}
                  onClick={() => {
                    // Handled by map controller primarily in map view, but can trigger centering
                    if (prospect.lat && prospect.lng) {
                      setResults([prospect, ...results.filter(r => r.id !== prospect.id)]);
                    }
                  }}
                  className="bg-white border border-slate-100 p-4 hover:border-black hover:shadow-xl hover:shadow-black/5 transition-all cursor-pointer group"
                >
                  <div className="flex flex-col gap-3">
                    <div className="flex items-start justify-between">
                      <div className="flex-1 min-w-0">
                        <h4 className="text-[11px] font-black text-slate-900 tracking-tight leading-none truncate mb-1">{prospect.company}</h4>
                        <p className="text-[9px] font-bold text-slate-400 tracking-widest truncate">{prospect.name}</p>
                      </div>
                      <span className={`text-[7px] font-black uppercase tracking-widest px-2 py-0.5 rounded-full shrink-0 ${
                        (prospect.status === 'added' || prospect.in_database) ? 'bg-emerald-50 text-emerald-600 border border-emerald-100' : 'bg-slate-50 text-slate-400 border border-slate-100'
                      }`}>
                        Identified Node
                      </span>
                    </div>
                    
                    {prospect.address && (
                      <div className="flex items-center gap-2 text-[9px] font-bold text-slate-500">
                        <MapPin className="w-3 h-3 flex-shrink-0" />
                        <span className="truncate">{prospect.address}</span>
                      </div>
                    )}

                    <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-50">
                      {prospect.status === 'added' ? (
                        <div className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-50 text-emerald-600 rounded-lg text-[8px] font-black uppercase tracking-widest">
                          <Check className="w-3 h-3" /> Synchronized
                        </div>
                      ) : (
                        <button 
                          onClick={(e) => {
                            e.stopPropagation();
                            handleAddLead(prospect);
                          }}
                          className="bg-black text-white px-3 py-1.5 text-[8px] font-black uppercase tracking-widest hover:bg-slate-800 transition-all flex items-center gap-1.5"
                        >
                          <Plus className="w-3 h-3" /> Add to Sync
                        </button>
                      )}

                      {prospect.website && (
                        <a 
                          href={prospect.website} 
                          target="_blank" 
                          rel="noreferrer" 
                          onClick={e => e.stopPropagation()}
                          className="px-3 py-1.5 bg-white border border-slate-200 text-[8px] font-black uppercase tracking-widest hover:border-black transition-all flex items-center gap-1"
                        >
                          Portal <ExternalLink className="w-2.5 h-2.5" />
                        </a>
                      )}

                      <div className="flex items-center gap-1 ml-auto">
                        <button 
                          onClick={(e) => {
                            e.stopPropagation();
                            handleLinkedinScrape(prospect);
                          }}
                          className={`p-1.5 hover:bg-slate-100 rounded transition-colors ${scrapingId === prospect.id ? 'animate-pulse text-indigo-600' : 'text-slate-300 hover:text-indigo-600'}`}
                          title="LinkedIn Intelligence"
                        >
                          <Linkedin className="w-3.5 h-3.5" />
                        </button>
                        <button 
                          onClick={(e) => {
                            e.stopPropagation();
                            setActiveMetaView(prospect);
                          }}
                          className="p-1.5 hover:bg-slate-100 rounded transition-colors text-slate-300 hover:text-emerald-600"
                          title="More Info"
                        >
                          <Sparkles className="w-3.5 h-3.5" />
                        </button>
                        {prospect.phone && (
                          <a href={`tel:${prospect.phone}`} onClick={e => e.stopPropagation()} className="p-1.5 hover:bg-slate-100 rounded transition-colors text-slate-300 hover:text-black">
                            <Phone className="w-3.5 h-3.5" />
                          </a>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-center p-8 opacity-40">
                <Search className="w-8 h-8 mb-4" />
                <p className="text-[10px] font-black uppercase tracking-widest">No Active Nodes Identified</p>
              </div>
            )}
          </div>
        </div>

        {/* Map Workspace */}
        <div className="flex-1 relative bg-slate-100">
          <div className="absolute inset-0 z-0">
            <MapContainer 
              center={[39.8283, -98.5795]} 
              zoom={4} 
              style={{ height: '100%', width: '100%' }}
              scrollWheelZoom={true}
              zoomControl={false}
            >
              <TileLayer
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              />
              {results.map((prospect) => (
                prospect.lat && prospect.lng && (
                  <Marker 
                    key={prospect.id} 
                    position={[prospect.lat, prospect.lng]}
                    eventHandlers={{
                      click: () => {
                        // Highlight in sidebar or open popup
                      }
                    }}
                  >
                    <Popup className="hub-popup">
                      <div className="p-4 min-w-[240px]">
                        <div className="flex items-start justify-between mb-2">
                          <div className="flex-1 min-w-0">
                            <h4 className="text-[11px] font-black text-slate-900 tracking-tight leading-none truncate mb-1">{prospect.company}</h4>
                            <p className="text-[9px] font-bold text-slate-400 tracking-widest truncate">{prospect.name}</p>
                          </div>
                          <span className={`text-[7px] font-black uppercase tracking-widest px-2 py-0.5 rounded-full shrink-0 ${
                            (prospect.status === 'added' || prospect.in_database) ? 'bg-emerald-50 text-emerald-600 border border-emerald-100' : 'bg-slate-50 text-slate-400 border border-slate-100'
                          }`}>
                            Identified Node
                          </span>
                        </div>

                        <p className="text-[9px] font-bold text-slate-500 mb-3 tracking-widest uppercase flex items-center gap-1.5">
                          <MapPin className="w-3 h-3 shrink-0" />
                          <span className="truncate">{prospect.address}</span>
                        </p>

                        <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-slate-50">
                          {prospect.status === 'added' ? (
                            <div className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-50 text-emerald-600 rounded-lg text-[8px] font-black uppercase tracking-widest">
                              <Check className="w-3 h-3" /> Synced
                            </div>
                          ) : (
                            <button 
                              onClick={() => handleAddLead(prospect)}
                              className="bg-black text-white px-3 py-1.5 text-[8px] font-black uppercase tracking-widest hover:bg-slate-800 transition-all flex items-center gap-1.5"
                            >
                              <Plus className="w-3 h-3" /> Add to Sync
                            </button>
                          )}

                          {prospect.website && (
                            <a 
                              href={prospect.website} 
                              target="_blank" 
                              rel="noreferrer" 
                              className="px-3 py-1.5 bg-white border border-slate-200 text-[8px] font-black uppercase tracking-widest hover:border-black transition-all flex items-center gap-1"
                            >
                              Portal <ExternalLink className="w-2.5 h-2.5" />
                            </a>
                          )}

                          <div className="flex items-center gap-1 ml-auto">
                            <button 
                              onClick={() => handleLinkedinScrape(prospect)}
                              className={`p-1.5 hover:bg-slate-100 rounded transition-colors ${scrapingId === prospect.id ? 'animate-pulse text-indigo-600' : 'text-slate-300 hover:text-indigo-600'}`}
                            >
                              <Linkedin className="w-3.5 h-3.5" />
                            </button>
                            <button 
                              onClick={() => setActiveMetaView(prospect)}
                              className="p-1.5 hover:bg-slate-100 rounded transition-colors text-slate-300 hover:text-emerald-600"
                            >
                              <Sparkles className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      </div>
                    </Popup>
                  </Marker>
                )
              ))}
              <MapController 
                center={[39.8283, -98.5795]} 
                zoom={4} 
                results={results} 
                onBoundsChange={(bounds) => {
                  setMapBounds(bounds);
                  if (autoSearchMap && query.industry) {
                    handleSearch(undefined, bounds);
                  }
                }}
              />
            </MapContainer>
          </div>

          {!autoSearchMap && mapBounds && query.industry && (
            <div className="absolute top-6 left-1/2 -translate-x-1/2 z-10 animate-in fade-in slide-in-from-top-4">
              <button 
                onClick={() => handleSearch(undefined, mapBounds)}
                className="bg-white border border-slate-200 px-6 py-3 rounded-full text-[10px] font-black uppercase tracking-widest shadow-2xl hover:bg-black hover:text-white transition-all flex items-center gap-2"
              >
                <Search className="w-3.5 h-3.5" />
                Search This Area
              </button>
            </div>
          )}

          <div className="absolute top-6 left-6 flex flex-col gap-2 z-10">
            <div className="bg-white p-1 shadow-2xl border border-slate-200 flex flex-col pointer-events-auto">
              <button className="p-2 hover:bg-slate-50 text-slate-400 hover:text-black border-b border-slate-100 transition-colors"><Plus className="w-4 h-4" /></button>
              <button className="p-2 hover:bg-slate-50 text-slate-400 hover:text-black transition-colors"><X className="w-4 h-4 rotate-45" /></button>
            </div>
            
            <button 
              onClick={() => setAutoSearchMap(!autoSearchMap)}
              className={`p-2 shadow-2xl border transition-all ${autoSearchMap ? 'bg-black text-white border-black' : 'bg-white text-slate-400 border-slate-200 hover:text-black'}`}
              title={autoSearchMap ? "Manual Search Mode" : "Auto-Search this area"}
            >
              <RefreshCw className={`w-4 h-4 ${isSearching ? 'animate-spin' : ''}`} />
            </button>
          </div>

          {/* Map Statistics Overlay */}
          <div className="absolute bottom-6 left-6 z-10 pointer-events-none">
            <div className="bg-black text-white p-6 shadow-2xl space-y-4 pointer-events-auto min-w-[200px]">
              <div>
                <p className="text-[8px] font-black uppercase tracking-[0.3em] opacity-50 mb-1">Coverage Scope</p>
                <p className="text-xl font-black">{results.length > 0 ? 'Global Active' : 'Offline'}</p>
              </div>
              <div className="grid grid-cols-2 gap-4 pt-4 border-t border-white/10">
                <div>
                  <p className="text-[7px] font-black uppercase tracking-widest opacity-50">Verified</p>
                  <p className="text-xs font-bold">{results.filter(r => r.is_verified).length}</p>
                </div>
                <div>
                  <p className="text-[7px] font-black uppercase tracking-widest opacity-50">New Nodes</p>
                  <p className="text-xs font-bold">{results.filter(r => r.status === 'new').length}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-0 md:p-6 bg-black/80 backdrop-blur-md">
        <div className="w-full h-full max-w-[1600px] max-h-[1000px] shadow-2xl animate-in zoom-in-95 duration-500 overflow-hidden">
          {mainContent}
        </div>
      </div>

      {/* Add Lead Form Modal */}
      {activeLeadForm && (
        <div className="fixed inset-0 z-[130] flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
          <div className="bg-white w-full max-w-2xl shadow-2xl animate-in zoom-in-95 overflow-hidden flex flex-col max-h-[90vh]">
            {/* Header */}
            <div className="px-8 py-6 border-b border-slate-100 flex items-center justify-between bg-slate-50">
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 bg-black flex items-center justify-center text-white">
                  <Database className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-black text-slate-900 uppercase tracking-tight">
                    {leadFormStep === 1 ? 'Verify Extraction Nodes' : 'Associate Enterprise Cluster'}
                  </h3>
                  <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">
                    Integration Sequence • Step {leadFormStep} of 2
                  </p>
                </div>
              </div>
              <button 
                onClick={() => setActiveLeadForm(null)}
                className="p-2 hover:bg-slate-100 transition-colors text-slate-400 hover:text-slate-900"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-8 custom-scrollbar">
              {leadFormStep === 1 ? (
                <div className="space-y-6">
                  <div className="p-4 bg-amber-50 border border-amber-100 flex items-start gap-4 mb-4">
                    <Check className="w-4 h-4 text-amber-600 mt-0.5" />
                    <div>
                      <p className="text-[11px] font-black uppercase text-amber-800">Verification Required</p>
                      <p className="text-[10px] text-amber-900/60 font-bold uppercase tracking-widest leading-relaxed mt-1">Please audit the extracted intelligence for accuracy before commit.</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-1.5 md:col-span-2">
                      <label className="text-[9px] font-black text-slate-500 uppercase tracking-widest">Company Organization</label>
                      <div className="relative">
                        <Building2 className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-300" />
                        <input 
                          type="text"
                          value={activeLeadForm.company}
                          onChange={e => setActiveLeadForm({...activeLeadForm, company: e.target.value})}
                          className="w-full bg-slate-50 border border-slate-200 px-4 py-3 pl-10 text-[11px] font-bold focus:border-black outline-none transition-all"
                        />
                      </div>
                    </div>

                    <div className="md:col-span-2 space-y-6">
                      <div className="flex items-center justify-between">
                        <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Identified Point of Contacts</label>
                        <button 
                          onClick={() => setFormContacts([...formContacts, { name: '', jobTitle: '', email: '', phone: '', linkedin: '' }])}
                          className="flex items-center gap-1.5 text-[9px] font-black uppercase text-indigo-600 hover:text-black transition-colors"
                        >
                          <Plus className="w-3 h-3" /> Add Lead Point of Contact
                        </button>
                      </div>

                      {formContacts.map((contact, idx) => (
                        <div key={idx} className="p-6 bg-slate-50/50 border border-slate-100 rounded-xl space-y-4 relative group">
                          {formContacts.length > 1 && (
                            <button 
                              onClick={() => setFormContacts(formContacts.filter((_, i) => i !== idx))}
                              className="absolute top-4 right-4 p-1.5 hover:bg-white rounded-md text-slate-400 hover:text-rose-500 transition-all opacity-0 group-hover:opacity-100 shadow-sm border border-transparent hover:border-slate-100"
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                          )}
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="space-y-1.5">
                              <label className="text-[8px] font-black text-slate-400 uppercase tracking-widest">Contact Identity</label>
                              <div className="relative">
                                <User className="absolute left-3 top-1/2 -translate-y-1/2 w-3 h-3 text-slate-300" />
                                <input 
                                  type="text"
                                  value={contact.name}
                                  onChange={e => {
                                    const newContacts = [...formContacts];
                                    newContacts[idx].name = e.target.value;
                                    setFormContacts(newContacts);
                                  }}
                                  className="w-full bg-white border border-slate-200 px-3 py-2.5 pl-8 text-[10px] font-bold focus:border-black outline-none transition-all"
                                  placeholder="Full name"
                                />
                              </div>
                            </div>
                            <div className="space-y-1.5">
                              <label className="text-[8px] font-black text-slate-400 uppercase tracking-widest">Job Title / Designation</label>
                              <div className="relative">
                                <Briefcase className="absolute left-3 top-1/2 -translate-y-1/2 w-3 h-3 text-slate-300" />
                                <input 
                                  type="text"
                                  value={contact.jobTitle}
                                  onChange={e => {
                                    const newContacts = [...formContacts];
                                    newContacts[idx].jobTitle = e.target.value;
                                    setFormContacts(newContacts);
                                  }}
                                  className="w-full bg-white border border-slate-200 px-3 py-2.5 pl-8 text-[10px] font-bold focus:border-black outline-none transition-all"
                                  placeholder="e.g. Sales Director"
                                />
                              </div>
                            </div>
                            <div className="space-y-1.5">
                              <label className="text-[8px] font-black text-slate-400 uppercase tracking-widest">Work Email Node</label>
                              <div className="relative">
                                <Send className="absolute left-3 top-1/2 -translate-y-1/2 w-3 h-3 text-slate-300" />
                                <input 
                                  type="email"
                                  value={contact.email}
                                  onChange={e => {
                                    const newContacts = [...formContacts];
                                    newContacts[idx].email = e.target.value;
                                    setFormContacts(newContacts);
                                  }}
                                  className="w-full bg-white border border-slate-200 px-3 py-2.5 pl-8 text-[10px] font-bold focus:border-black outline-none transition-all"
                                  placeholder="email@company.com"
                                />
                              </div>
                            </div>
                            <div className="space-y-1.5">
                              <label className="text-[8px] font-black text-slate-400 uppercase tracking-widest">Telephony Link</label>
                              <div className="relative">
                                <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-3 h-3 text-slate-300" />
                                <input 
                                  type="text"
                                  value={contact.phone}
                                  onChange={e => {
                                    const newContacts = [...formContacts];
                                    newContacts[idx].phone = e.target.value;
                                    setFormContacts(newContacts);
                                  }}
                                  className="w-full bg-white border border-slate-200 px-3 py-2.5 pl-8 text-[10px] font-bold focus:border-black outline-none transition-all"
                                  placeholder="Direct line"
                                />
                              </div>
                            </div>
                            <div className="space-y-1.5 md:col-span-2">
                              <label className="text-[8px] font-black text-slate-400 uppercase tracking-widest">LinkedIn URL</label>
                              <div className="relative">
                                <Linkedin className="absolute left-3 top-1/2 -translate-y-1/2 w-3 h-3 text-slate-300" />
                                <input 
                                  type="text"
                                  value={contact.linkedin}
                                  onChange={e => {
                                    const newContacts = [...formContacts];
                                    newContacts[idx].linkedin = e.target.value;
                                    setFormContacts(newContacts);
                                  }}
                                  className="w-full bg-white border border-slate-200 px-3 py-2.5 pl-8 text-[10px] font-bold focus:border-black outline-none transition-all"
                                  placeholder="https://linkedin.com/in/..."
                                />
                              </div>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>

                    <div className="space-y-1.5 md:col-span-2">
                      <label className="text-[9px] font-black text-slate-500 uppercase tracking-widest">Physical Data Center (Address)</label>
                      <div className="relative">
                        <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-300" />
                        <input 
                          type="text"
                          value={activeLeadForm.address || ''}
                          onChange={e => setActiveLeadForm({...activeLeadForm, address: e.target.value})}
                          className="w-full bg-slate-50 border border-slate-200 px-4 py-3 pl-10 text-[11px] font-bold focus:border-black outline-none transition-all"
                        />
                      </div>
                    </div>
                    <div className="space-y-1.5 md:col-span-2">
                      <label className="text-[9px] font-black text-slate-500 uppercase tracking-widest">Web Domain Origin</label>
                      <div className="relative">
                        <Globe className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-300" />
                        <input 
                          type="text"
                          value={activeLeadForm.website || ''}
                          onChange={e => setActiveLeadForm({...activeLeadForm, website: e.target.value})}
                          className="w-full bg-slate-50 border border-slate-200 px-4 py-3 pl-10 text-[11px] font-bold focus:border-black outline-none transition-all"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="space-y-8">
                  <div className="p-4 bg-indigo-50 border border-indigo-100">
                    <p className="text-[10px] font-black uppercase text-indigo-700 tracking-widest">Selection Required</p>
                    <p className="text-[11px] text-indigo-900 font-bold mt-1">Determine if this location should be siloed or aggregated into a corporate enterprise cluster.</p>
                  </div>

                  <div className="grid grid-cols-1 gap-4">
                    <button 
                      onClick={() => setEnterpriseMode('NONE')}
                      className={`p-6 border-2 text-left transition-all group ${enterpriseMode === 'NONE' ? 'border-black bg-slate-50 shadow-xl' : 'border-slate-100 hover:border-slate-300'}`}
                    >
                      <div className="flex items-center gap-3 mb-2">
                        <div className={`p-2 rounded transition-colors ${enterpriseMode === 'NONE' ? 'bg-black text-white' : 'bg-slate-100 text-slate-400 group-hover:bg-slate-200'}`}>
                          <User className="w-4 h-4" />
                        </div>
                        <span className="text-xs font-black uppercase">Standalone Entity</span>
                      </div>
                      <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Traditional lead node with no shared parentage.</p>
                    </button>

                    <button 
                      onClick={() => setEnterpriseMode('EXISTING')}
                      className={`p-6 border-2 text-left transition-all group ${enterpriseMode === 'EXISTING' ? 'border-black bg-slate-50 shadow-xl' : 'border-slate-100 hover:border-slate-300'}`}
                    >
                      <div className="flex items-center gap-3 mb-2">
                        <div className={`p-2 rounded transition-colors ${enterpriseMode === 'EXISTING' ? 'bg-black text-white' : 'bg-slate-100 text-slate-400 group-hover:bg-slate-200'}`}>
                          <RefreshCw className="w-4 h-4" />
                        </div>
                        <span className="text-xs font-black uppercase">Sync to Active Cluster</span>
                      </div>
                      <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Connect this location to an existing group database.</p>
                    </button>

                    {enterpriseMode === 'EXISTING' && (
                      <div className="px-6 pb-2 w-full animate-in slide-in-from-top-2">
                        <div className="relative">
                          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                          <input 
                            type="text"
                            value={enterpriseSearch}
                            onChange={e => setEnterpriseSearch(e.target.value)}
                            placeholder="Search active clusters..."
                            className="w-full bg-white border border-slate-200 px-4 py-3 pl-10 text-[11px] font-bold focus:border-black outline-none"
                          />
                          {enterpriseSearch && (
                            <div className="absolute top-full left-0 right-0 bg-white border border-slate-200 shadow-2xl z-10 max-h-40 overflow-y-auto">
                              {enterprises.filter(e => e.name.toLowerCase().includes(enterpriseSearch.toLowerCase())).map(e => (
                                <button 
                                  key={e.id}
                                  onClick={() => {
                                    setSelectedEnterpriseId(e.id);
                                    setEnterpriseSearch(e.name);
                                  }}
                                  className={`w-full px-4 py-3 text-left text-[11px] font-black border-b border-slate-50 transition-colors uppercase tracking-tight ${selectedEnterpriseId === e.id ? 'bg-black text-white' : 'hover:bg-slate-50'}`}
                                >
                                  {e.name}
                                </button>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>
                    )}

                    <button 
                      onClick={() => setEnterpriseMode('NEW')}
                      className={`p-6 border-2 text-left transition-all group ${enterpriseMode === 'NEW' ? 'border-black bg-slate-50 shadow-xl' : 'border-slate-100 hover:border-slate-300'}`}
                    >
                      <div className="flex items-center gap-3 mb-2">
                        <div className={`p-2 rounded transition-colors ${enterpriseMode === 'NEW' ? 'bg-black text-white' : 'bg-slate-100 text-slate-400 group-hover:bg-slate-200'}`}>
                          <Plus className="w-4 h-4" />
                        </div>
                        <span className="text-xs font-black uppercase">Initialize New Cluster</span>
                      </div>
                      <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Create a primary organization node for global aggregation.</p>
                    </button>

                    {enterpriseMode === 'NEW' && (
                      <div className="px-6 pb-2 w-full animate-in slide-in-from-top-2">
                        <div className="space-y-1.5">
                          <label className="text-[9px] font-black text-slate-500 uppercase tracking-widest">Cluster Designation</label>
                          <input 
                            type="text"
                            value={newEnterpriseName}
                            onChange={e => setNewEnterpriseName(e.target.value)}
                            placeholder="e.g. Berkshire Hathaway Group"
                            className="w-full bg-white border border-slate-200 px-4 py-3 text-[11px] font-bold focus:border-black outline-none"
                          />
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>

            <div className="px-8 py-6 border-t border-slate-100 bg-slate-50 flex items-center justify-between">
              <button 
                onClick={() => leadFormStep === 1 ? setActiveLeadForm(null) : setLeadFormStep(1)}
                className="text-[10px] font-black uppercase tracking-widest text-slate-400 hover:text-black transition-colors"
              >
                {leadFormStep === 1 ? 'Cancel Operation' : 'Back to Verify'}
              </button>
              
              <button 
                onClick={async () => {
                  if (leadFormStep === 1) {
                    setLeadFormStep(2);
                  } else {
                    let finalEnterpriseId = selectedEnterpriseId;
                    if (enterpriseMode === 'NEW' && newEnterpriseName) {
                      const { data: newEnt } = await db.enterprises.create(tenantId!, {
                        name: newEnterpriseName,
                        website_url: activeLeadForm.website || '',
                        industry: activeLeadForm.industry || ''
                      });
                      if (newEnt) finalEnterpriseId = newEnt.id;
                    }
                    
                    processLead(activeLeadForm, enterpriseMode !== 'NONE', finalEnterpriseId || undefined, formContacts);
                  }
                }}
                disabled={isCreatingList || (leadFormStep === 2 && enterpriseMode === 'NEW' && !newEnterpriseName) || (leadFormStep === 2 && enterpriseMode === 'EXISTING' && !selectedEnterpriseId)}
                className="bg-black text-white px-8 py-4 text-[10px] font-black uppercase tracking-widest hover:bg-slate-800 transition-all flex items-center gap-3 shadow-xl shadow-black/10 disabled:opacity-50"
              >
                {isCreatingList ? <Loader2 className="w-4 h-4 animate-spin" /> : (
                  <>
                    {leadFormStep === 1 ? 'Next: Strategy' : 'Finalize Sync'}
                    <ChevronRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Enterprise Alert Modal (Keep for auto-matching convenience) */}
      {enterpriseAlert && (
        <div className="fixed inset-0 z-[130] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="bg-white w-full max-w-md p-8 shadow-2xl border border-slate-100 animate-in zoom-in-95">
            <div className="flex items-center gap-4 mb-6">
              <div className="w-12 h-12 bg-slate-50 flex items-center justify-center border border-slate-100">
                <Building2 className="w-6 h-6 text-black" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-slate-900 uppercase tracking-tight">Enterprise Match</h3>
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Pairing Recommendation</p>
              </div>
            </div>
            
            <p className="text-[11px] font-black text-slate-600 leading-relaxed mb-8 tracking-[0.1em]">
              The company <span className="font-bold text-black border-b border-black">{enterpriseAlert.prospect.company}</span> matches an existing enterprise <span className="font-bold text-black border-b border-black">{enterpriseAlert.enterprise.name}</span>. 
              Link this location to the group?
            </p>

            <div className="flex flex-col gap-3">
              <button 
                onClick={() => {
                  const p = enterpriseAlert.prospect;
                  const entId = enterpriseAlert.enterprise.id;
                  setEnterpriseAlert(null);
                  processLead(p, true, entId);
                }}
                className="w-full py-4 bg-black text-white text-[10px] font-black uppercase tracking-widest hover:bg-zinc-800 transition-all shadow-xl shadow-black/10"
              >
                Link to Enterprise Group
              </button>
              <button 
                onClick={() => {
                  const p = enterpriseAlert.prospect;
                  setEnterpriseAlert(null);
                  processLead(p, false);
                }}
                className="w-full py-4 bg-slate-50 text-slate-600 border border-slate-100 text-[10px] font-black uppercase tracking-widest hover:bg-slate-100 transition-all"
              >
                Create Independent Record
              </button>
              <button 
                onClick={() => setEnterpriseAlert(null)}
                className="w-full py-4 text-[10px] font-black uppercase tracking-widest text-slate-400 hover:text-slate-600 transition-colors"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* More Info Intelligence Modal */}
      {activeMetaView && (
        <div className="fixed inset-0 z-[140] flex items-center justify-center p-4 bg-black/90 backdrop-blur-xl">
          <div className="bg-white w-full max-w-4xl h-[80vh] shadow-2xl animate-in zoom-in-95 overflow-hidden flex flex-col rounded-[32px] border border-white/20">
            {/* Header */}
            <div className="px-10 py-8 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
              <div className="flex items-center gap-6">
                <div className="w-14 h-14 bg-indigo-600 rounded-2xl flex items-center justify-center text-white shadow-lg shadow-indigo-100">
                  <Sparkles className="w-7 h-7" />
                </div>
                <div>
                  <h3 className="text-xl font-black text-slate-900 uppercase tracking-tighter">Intelligence Profile</h3>
                </div>
              </div>
              <button 
                onClick={() => setActiveMetaView(null)}
                className="p-4 hover:bg-white rounded-2xl transition-all text-slate-400 hover:text-slate-900 border border-transparent hover:border-slate-100 shadow-sm"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-10 custom-scrollbar">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
                {/* Left Column: Basic Bio */}
                <div className="md:col-span-2 space-y-10">
                  <section>
                    <h4 className="text-[10px] font-black text-slate-300 uppercase tracking-[0.3em] mb-6">Core Identity</h4>
                    <div className="space-y-4">
                      <h2 className="text-4xl font-black text-slate-900 tracking-tight">{activeMetaView.company}</h2>
                      <div className="flex flex-wrap gap-3">
                        <span className="px-4 py-1.5 bg-slate-900 text-white text-[10px] font-black uppercase tracking-widest rounded-full">{activeMetaView.industry || 'General Industry'}</span>
                        <span className="px-4 py-1.5 bg-indigo-50 text-indigo-600 border border-indigo-100 text-[10px] font-black uppercase tracking-widest rounded-full">
                          {activeMetaView.meta_info?.employee_count || 'Employee Count Unknown'}
                        </span>
                      </div>
                    </div>
                    {activeMetaView.meta_info?.description && (
                      <p className="mt-8 text-slate-600 text-sm leading-relaxed font-medium">
                        {activeMetaView.meta_info.description}
                      </p>
                    )}
                  </section>

                  <section className="pt-10 border-t border-slate-50">
                    <h4 className="text-[10px] font-black text-slate-300 uppercase tracking-[0.3em] mb-6">Contact Architecture</h4>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="p-6 bg-slate-50/50 rounded-3xl border border-slate-100 flex flex-col">
                        <div className="flex-1">
                          <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest mb-2">Lead Representative</p>
                          <p className="text-sm font-black text-slate-900">{activeMetaView.name}</p>
                          <p className="text-[10px] font-bold text-slate-500 uppercase mt-1">{activeMetaView.jobTitle || 'Decision Maker'}</p>
                        </div>
                        <div className="flex items-center gap-2 mt-4">
                          {activeMetaView.linkedin && (
                            <a href={activeMetaView.linkedin} target="_blank" rel="noopener noreferrer" className="p-2 bg-white rounded-xl border border-slate-100 text-indigo-600 hover:bg-slate-50 transition-all shadow-sm">
                              <Linkedin className="w-3.5 h-3.5" />
                            </a>
                          )}
                          {activeMetaView.email && (
                            <a href={`mailto:${activeMetaView.email}`} className="p-2 bg-white rounded-xl border border-slate-100 text-slate-600 hover:bg-slate-50 transition-all shadow-sm">
                              <Send className="w-3.5 h-3.5" />
                            </a>
                          )}
                          {activeMetaView.phone && (
                            <a href={`tel:${activeMetaView.phone}`} className="p-2 bg-white rounded-xl border border-slate-100 text-slate-600 hover:bg-slate-50 transition-all shadow-sm">
                              <Phone className="w-3.5 h-3.5" />
                            </a>
                          )}
                        </div>
                      </div>
                      <div className="p-6 bg-slate-50/50 rounded-3xl border border-slate-100 flex flex-col">
                        <div className="flex-1">
                          <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest mb-2">Location Node</p>
                          <p className="text-sm font-black text-slate-900 truncate">{activeMetaView.address || 'Field Location'}</p>
                          <p className="text-[10px] font-bold text-slate-500 uppercase mt-1">{activeMetaView.meta_info?.hq_location || 'Address Verified'}</p>
                        </div>
                        {activeMetaView.website && (
                          <div className="mt-4 pt-4 border-t border-slate-100">
                            <a href={activeMetaView.website} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 text-[9px] font-black uppercase tracking-widest text-indigo-600 hover:text-indigo-700 transition-colors">
                              <Globe className="w-3 h-3" />
                              Visit Website
                            </a>
                          </div>
                        )}
                      </div>
                    </div>
                  </section>

                  {activeMetaView.meta_info?.leadership && activeMetaView.meta_info.leadership.length > 0 && (
                    <section className="pt-10 border-t border-slate-50">
                      <h4 className="text-[10px] font-black text-slate-300 uppercase tracking-[0.3em] mb-6">Leadership Hierarchy</h4>
                      <div className="grid grid-cols-2 gap-4">
                        {activeMetaView.meta_info.leadership.map((leader, i) => (
                          <div key={i} className="flex items-center justify-between p-4 bg-white border border-slate-100 rounded-2xl group hover:border-indigo-100 transition-all shadow-sm">
                            <div className="flex items-center gap-4">
                              <div className="w-10 h-10 bg-slate-50 rounded-xl flex items-center justify-center text-slate-400 group-hover:bg-indigo-50 group-hover:text-indigo-600 transition-colors">
                                <User className="w-5 h-5" />
                              </div>
                              <div>
                                <p className="text-[11px] font-black text-slate-900 uppercase tracking-tight">{leader.name}</p>
                                <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">{leader.title}</p>
                              </div>
                            </div>
                            <div className="flex items-center gap-1.5">
                              {leader.linkedin && (
                                <a href={leader.linkedin} target="_blank" rel="noopener noreferrer" className="p-1.5 hover:bg-slate-50 rounded-lg text-slate-400 hover:text-indigo-600 transition-colors">
                                  <Linkedin className="w-3.5 h-3.5" />
                                </a>
                              )}
                              {leader.email && (
                                <a href={`mailto:${leader.email}`} className="p-1.5 hover:bg-slate-50 rounded-lg text-slate-400 hover:text-indigo-600 transition-colors">
                                  <Send className="w-3.5 h-3.5" />
                                </a>
                              )}
                              {leader.phone && (
                                <a href={`tel:${leader.phone}`} className="p-1.5 hover:bg-slate-50 rounded-lg text-slate-400 hover:text-indigo-600 transition-colors">
                                  <Phone className="w-3.5 h-3.5" />
                                </a>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    </section>
                  )}

                  <section className="pt-10 border-t border-slate-50 flex justify-center md:justify-start">
                    <button 
                       onClick={() => {
                         handleAddLead(activeMetaView);
                         setActiveMetaView(null);
                       }}
                       className="px-12 py-5 bg-emerald-500 text-white rounded-2xl text-[12px] font-black uppercase tracking-[0.2em] hover:bg-emerald-600 transition-all shadow-xl shadow-emerald-500/20 active:scale-95 flex items-center gap-3"
                    >
                       <Plus className="w-5 h-5" />
                       Add Lead
                    </button>
                  </section>
                </div>

                {/* Right Column: Digital Footprint */}
                <div className="space-y-10">
                  <section>
                    <h4 className="text-[10px] font-black text-slate-300 uppercase tracking-[0.3em] mb-6">Data Availability</h4>
                    <div className="space-y-3">
                      <AvailabilityBadge label="Node Name" available={!!activeMetaView.name} />
                      <AvailabilityBadge label="Email Signal" available={!!activeMetaView.email} />
                      <AvailabilityBadge label="Voice Link" available={!!activeMetaView.phone} />
                      <AvailabilityBadge label="Digital HQ" available={!!activeMetaView.website} />
                      <AvailabilityBadge label="Professional ID" available={!!activeMetaView.linkedin} />
                    </div>
                  </section>
                  <section className="pt-10 border-t border-slate-50">
                    <h4 className="text-[10px] font-black text-slate-300 uppercase tracking-[0.3em] mb-6">Platforms Cataloged</h4>
                    <div className="flex flex-wrap gap-2">
                      {activeMetaView.meta_info?.platforms_found?.map((platform, i) => (
                        <div key={i} className="px-3 py-1.5 bg-slate-100 rounded-lg text-[9px] font-black uppercase tracking-widest text-slate-500">
                          {platform}
                        </div>
                      )) || (
                        <div className="text-[10px] font-bold text-slate-400 italic">No external platforms linked</div>
                      )}
                    </div>
                  </section>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

    </>
  );
};

const AvailabilityBadge: React.FC<{ label: string; available: boolean }> = ({ label, available }) => (
  <div className={`flex items-center justify-between p-4 rounded-2xl border transition-all ${available ? 'bg-emerald-50/50 border-emerald-100' : 'bg-rose-50/50 border-rose-100 opacity-50'}`}>
    <span className={`text-[10px] font-black uppercase tracking-widest ${available ? 'text-emerald-700' : 'text-rose-700'}`}>{label}</span>
    {available ? <Check className="w-4 h-4 text-emerald-600" /> : <X className="w-4 h-4 text-rose-600" />}
  </div>
);

