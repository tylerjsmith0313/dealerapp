import React, { useState, useEffect, useRef } from 'react';
import { 
  Briefcase, Calendar, DollarSign, Heart, Star, Trash2, 
  CheckCircle, ArrowRight, User, AlertCircle, Sparkles, MessageCircle,
  Plus, Palette, FileText, Send, Check, RefreshCw, MapPin, Camera, 
  Megaphone, Eye, HelpCircle, AlertTriangle, FileDown, Search, Grid, List, ChevronRight
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Creator } from './creatorData';
import { BookingOpportunity } from './bookingState';
import { supabase } from '../../lib/supabase';
import { db } from '../../lib/database';
import { getDistanceMiles } from './DealerMarketplace';

interface DealerCRMProps {
  creators: Creator[];
  bookings: BookingOpportunity[];
  followedIds: string[];
  onToggleFollow: (id: string) => void;
  onUpdateBookingStatus: (id: string, nextStatus: any) => void;
  onRemoveBooking: (id: string) => void;
  onSelectCreator: (creator: Creator) => void;
}

interface BrandAsset {
  id: string;
  name: string;
  type: string;
  size: string;
}

interface BrandKit {
  dealershipName: string;
  brandColor: string;
  slogan: string;
  guidelines: string;
  assets: BrandAsset[];
}

export const DealerCRM: React.FC<DealerCRMProps> = ({
  creators,
  bookings,
  followedIds,
  onToggleFollow,
  onUpdateBookingStatus,
  onRemoveBooking,
  onSelectCreator
}) => {
  // Navigation & View controllers
  const [activeSection, setActiveSection] = useState<'pipelines' | 'brand-kit'>('pipelines');
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'SCHEDULED' | 'PROPOSAL SENT' | 'CONTRACT SIGNED' | 'COMPLETED'>('ALL');
  const [viewMode, setViewMode] = useState<'board' | 'list'>('board');
  const [crmSearch, setCrmSearch] = useState('');
  
  // Spotlight selected vendor
  const [selectedSubCreator, setSelectedSubCreator] = useState<Creator | null>(null);
  const [spotlightTab, setSpotlightTab] = useState<'SERVICES' | 'CHAT'>('SERVICES');

  // Dealership Headquarters selection matching profile
  const [dealerCity, setDealerCity] = useState(() => {
    try {
      const saved = localStorage.getItem('flourish_dealer_profile');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed.city) return parsed.city;
      }
    } catch {}
    return 'Dallas, TX';
  });

  // Dealership Brand Kit local storage state
  const [brandKit, setBrandKit] = useState<BrandKit>(() => {
    try {
      const saved = localStorage.getItem('flourish_dealer_brand_kit');
      if (saved) return JSON.parse(saved);
      
      const savedProfile = localStorage.getItem('flourish_dealer_profile');
      let defaultName = 'Flourish Cadillac Group';
      if (savedProfile) {
        const parsed = JSON.parse(savedProfile);
        if (parsed.dealershipName) defaultName = parsed.dealershipName;
      }
      
      return {
        dealershipName: defaultName,
        brandColor: '#4F46E5', // Electric Indigo
        slogan: 'Precision Automotive Engineering. Pure Luxury Performance.',
        guidelines: 'Our campaign aesthetics focus on premium high-contrast cinematography, dramatic shadow play, and elegant movement. Highlight the Cadillac Lyriq Electric powertrain, the hands-free Super Cruise telemetry, and the whisper-quiet cockpit. Avoid cluttered text overlays; let the stunning vehicular geometry speak for itself.',
        assets: [
          { id: '1', name: 'Flourish_PrimaryLogo_Dark.svg', type: 'Vector Logo (SVG)', size: '142 KB' },
          { id: '2', name: 'Campaign_UGC_VisualBrief_v3.pdf', type: 'Design Specs (PDF)', size: '2.4 MB' },
          { id: '3', name: 'Dealer_Showroom_HeroBanner.jpg', type: 'Media Asset (JPEG)', size: '4.8 MB' },
          { id: '4', name: 'Flourish_ApprovedFonts.otf', type: 'Typography (OTF)', size: '840 KB' }
        ]
      };
    } catch {}
    
    return {
      dealershipName: 'Flourish Cadillac Group',
      brandColor: '#4F46E5',
      slogan: 'Precision Automotive Engineering. Pure Luxury Performance.',
      guidelines: 'Our campaign aesthetics focus on premium high-contrast cinematography, dramatic shadow play, and elegant movement.',
      assets: []
    };
  });

  // Save brand kit on changes
  useEffect(() => {
    localStorage.setItem('flourish_dealer_brand_kit', JSON.stringify(brandKit));
  }, [brandKit]);

  // Brand kit editor state variables
  const [newAssetName, setNewAssetName] = useState('');
  const [newAssetType, setNewAssetType] = useState('Vector Logo (SVG)');
  const [newAssetSize, setNewAssetSize] = useState('1.2 MB');

  // Color preset options for dealership brand kit picker
  const colorPresets = [
    { value: '#4F46E5', label: 'Indigo Flux' },
    { value: '#EF4444', label: 'Apex Red' },
    { value: '#0F172A', label: 'Slate Shadow' },
    { value: '#065F46', label: 'Classic Racing Green' },
    { value: '#B45309', label: 'Amber Gold' },
    { value: '#EC4899', label: 'Neon Fuchia' }
  ];

  const handleAddAsset = () => {
    if (!newAssetName.trim()) return;
    const cleanName = newAssetName.trim();
    // Reformat name extension nicely if missing
    let finalName = cleanName;
    if (!cleanName.includes('.')) {
      if (newAssetType.includes('Logo') || newAssetType.includes('Vector')) finalName += '.svg';
      else if (newAssetType.includes('PDF') || newAssetType.includes('Specs')) finalName += '.pdf';
      else if (newAssetType.includes('Media') || newAssetType.includes('Image')) finalName += '.jpg';
      else finalName += '.zip';
    }

    const newAsset: BrandAsset = {
      id: String(Date.now()),
      name: finalName,
      type: newAssetType,
      size: newAssetSize
    };

    setBrandKit(prev => ({
      ...prev,
      assets: [...prev.assets, newAsset]
    }));
    setNewAssetName('');
  };

  const handleRemoveAsset = (id: string) => {
    setBrandKit(prev => ({
      ...prev,
      assets: prev.assets.filter(asset => asset.id !== id)
    }));
  };

  // Real-time Chat Sync States for selected Spotlight partner
  const [chatMessages, setChatMessages] = useState<any[]>([]);
  const [isSyncingChat, setIsSyncingChat] = useState(false);
  const [chatInput, setChatInput] = useState('');
  const [activeContactRow, setActiveContactRow] = useState<any | null>(null);
  const chatEndRef = useRef<HTMLDivElement>(null);

  // Sync scroll on new messages
  useEffect(() => {
    if (chatEndRef.current) {
      chatEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [chatMessages]);

  // Synchronize Live Chat for selected vendor spotlight
  useEffect(() => {
    if (!selectedSubCreator) {
      setChatMessages([]);
      setActiveContactRow(null);
      return;
    }

    let isTerminated = false;
    let activeChannel: any = null;

    async function syncRealtimeChat() {
      setIsSyncingChat(true);
      try {
        if (!supabase) return;

        // Fetch user dealer profile
        const savedProfile = localStorage.getItem('flourish_dealer_profile');
        const emailToSync = savedProfile ? JSON.parse(savedProfile).email : 'marketing@flourishcadillac.com';
        
        const { data: contactsFound } = await supabase
          .from('contacts')
          .select('*')
          .eq('email', emailToSync);

        let linkedContact = contactsFound?.[0];

        if (!linkedContact && !isTerminated) {
          // Provision contact dynamically
          const savedProfileObj = savedProfile ? JSON.parse(savedProfile) : null;
          const dealershipName = savedProfileObj?.dealershipName || brandKit.dealershipName || "Dealership";
          const names = dealershipName.split(' ');
          const fName = names[0] || 'Dealer';
          const lName = names.slice(1).join(' ') || 'Partner';

          let tenantIdToUse = '00000000-0000-0000-0000-000000000000';
          const { data: potentialTenants } = await supabase.from('user_profiles').select('tenant_id').limit(1);
          if (potentialTenants?.[0]?.tenant_id) {
            tenantIdToUse = potentialTenants[0].tenant_id;
          }

          const { data: createdContact, error: provisionError } = await db.contacts.create({
            tenant_id: tenantIdToUse,
            first_name: fName,
            last_name: lName,
            company: dealershipName,
            email: emailToSync,
            phone: savedProfileObj?.phone || '512-555-0199',
            lead_type: 'CONTACT'
          });

          if (!provisionError) {
            const rawId = createdContact?.id || createdContact?.contact?.id || createdContact?.raw?.id;
            if (rawId) {
              const { data: freshRecord } = await db.contacts.getOne(rawId);
              linkedContact = freshRecord;
            }
          }
        }

        if (isTerminated) return;

        if (linkedContact) {
          setActiveContactRow(linkedContact);

          // Get communications history
          const { data: history } = await supabase
            .from('communications')
            .select('*')
            .eq('contact_id', linkedContact.id)
            .order('created_at', { ascending: true });

          if (!isTerminated) {
            setChatMessages(history || []);
          }

          // Subscribe in real-time
          activeChannel = supabase
            .channel(`dealer-crm-chat-${linkedContact.id}`)
            .on('postgres_changes', {
              event: 'INSERT',
              schema: 'public',
              table: 'communications',
              filter: `contact_id=eq.${linkedContact.id}`
            }, (payload) => {
              if (!isTerminated) {
                setChatMessages(prev => {
                  if (prev.some(m => m.id === payload.new.id)) return prev;
                  return [...prev, payload.new];
                });
              }
            })
            .subscribe();
        }
      } catch (err) {
        console.error("CRM Live chat loading failure:", err);
      } finally {
        if (!isTerminated) setIsSyncingChat(false);
      }
    }

    syncRealtimeChat();

    return () => {
      isTerminated = true;
      if (activeChannel) {
        supabase.removeChannel(activeChannel);
      }
    };
  }, [selectedSubCreator]);

  // Transmit Message handler
  const handleSendCrmMessage = async (e?: React.FormEvent, customText?: string) => {
    if (e) e.preventDefault();
    const finalMsg = (customText || chatInput).trim();
    if (!finalMsg || !activeContactRow || !supabase || !selectedSubCreator) return;

    if (!customText) setChatInput('');

    try {
      let targetTenant = activeContactRow.tenant_id;
      if (selectedSubCreator.id.startsWith('creator_usr_')) {
        const uId = selectedSubCreator.id.replace('creator_usr_', '');
        const { data } = await supabase
          .from('user_profiles')
          .select('tenant_id')
          .eq('id', uId)
          .maybeSingle();
        if (data?.tenant_id) {
          targetTenant = data.tenant_id;
        }
      }

      const { error } = await supabase
        .from('communications')
        .insert([{
          tenant_id: targetTenant,
          contact_id: activeContactRow.id,
          channel: 'SMS',
          direction: 'INBOUND',
          subject: 'Marketplace Direct Chat',
          body: finalMsg,
          status: 'RECEIVED',
          metadata: { client_session_origin: 'dealer_marketplace_crm' }
        }]);

      if (error) throw error;
      
      // Optimistic instant local appending
      setChatMessages(prev => {
        const tempId = `temp-${Date.now()}`;
        if (prev.some(m => m.body === finalMsg && m.created_at && (Date.now() - new Date(m.created_at).getTime() < 3000))) return prev;
        return [...prev, {
          id: tempId,
          body: finalMsg,
          direction: 'INBOUND',
          created_at: new Date().toISOString()
        }];
      });

    } catch (err) {
      console.error("CRM Live-chat direct transmission failure:", err);
    }
  };

  // Brand Kit asset transmission mechanism
  const [isTransmittingBrandKit, setIsTransmittingBrandKit] = useState(false);
  const [transmissionProgress, setTransmissionProgress] = useState(0);
  const [showTransmittedSuccess, setShowTransmittedSuccess] = useState(false);

  const handleTransmitBrandKit = () => {
    if (!selectedSubCreator) return;
    setIsTransmittingBrandKit(true);
    setTransmissionProgress(0);
    setShowTransmittedSuccess(false);

    const interval = setInterval(() => {
      setTransmissionProgress(prev => {
        if (prev >= 100) {
          clearInterval(interval);
          setTimeout(() => {
            setIsTransmittingBrandKit(false);
            setShowTransmittedSuccess(true);
            
            // Build informative automated system brief payload
            const formattedAssets = brandKit.assets.map(a => `• 📁 ${a.name} (${a.type} | Size: ${a.size})`).join('\n');
            const automaticBriefMsg = `[SYSTEM ALIGNMENT - DEALERSHIP BRAND KIT SHARED]
- Dealership: ${brandKit.dealershipName}
- Brand Slogan/Theme: "${brandKit.slogan}"
- Dyn Accent Color: ${brandKit.brandColor}

Design Directives & Corporate UGC Guidelines:
"${brandKit.guidelines}"

Transmitted Assets Bundle (Secured for immediate campaign production):
${formattedAssets}

Assets uploaded. Please align active campaign content and apply our color palette and guidelines!`;

            handleSendCrmMessage(undefined, automaticBriefMsg);
          }, 600);
          return 100;
        }
        return prev + 10;
      });
    }, 120);
  };

  // Pipeline Statuses columns matching opportunities module
  const columns = [
    { status: 'SCHEDULED' as const, title: 'Consultation Booked', borderBg: 'border-slate-200/60', badge: 'bg-slate-100 text-slate-800' },
    { status: 'PROPOSAL SENT' as const, title: 'Proposals Under Review', borderBg: 'border-indigo-100', badge: 'bg-indigo-50 text-indigo-700' },
    { status: 'CONTRACT SIGNED' as const, title: 'Contracts Executed', borderBg: 'border-amber-100', badge: 'bg-amber-50 text-amber-800' },
    { status: 'COMPLETED' as const, title: 'Campaigns Finished', borderBg: 'border-emerald-100', badge: 'bg-emerald-50 text-emerald-800' }
  ];

  // Resolve creator associated with each booking
  const getCreatorOfBooking = (creatorId: string) => {
    return creators.find((c) => c.id === creatorId);
  };

  // Advanced pipeline state modifier
  const handleNextStatus = (id: string, currentStatus: string) => {
    let nextStatus: BookingOpportunity['status'] = 'SCHEDULED';
    if (currentStatus === 'SCHEDULED') nextStatus = 'PROPOSAL SENT';
    else if (currentStatus === 'PROPOSAL SENT') nextStatus = 'CONTRACT SIGNED';
    else if (currentStatus === 'CONTRACT SIGNED') nextStatus = 'COMPLETED';
    
    onUpdateBookingStatus(id, nextStatus);
  };

  // Metrics calculators
  const activeBookings = bookings;
  const filteredBookings = activeBookings.filter(b => {
    const creator = getCreatorOfBooking(b.creatorId);
    const matchesSearch = !crmSearch || 
      (creator?.name.toLowerCase().includes(crmSearch.toLowerCase())) ||
      (b.serviceName.toLowerCase().includes(crmSearch.toLowerCase())) ||
      (b.notes?.toLowerCase().includes(crmSearch.toLowerCase()));

    const matchesStatus = statusFilter === 'ALL' || b.status === statusFilter;
    
    return matchesSearch && matchesStatus;
  });

  const totalCommittedBudget = activeBookings.reduce((sum, item) => sum + (item.amount || 0), 0);
  const scheduledCount = activeBookings.filter(b => b.status === 'SCHEDULED').length;
  const proposalCount = activeBookings.filter(b => b.status === 'PROPOSAL SENT').length;
  const activeContractsCount = activeBookings.filter(b => b.status === 'CONTRACT SIGNED').length;

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      
      {/* 1. HEADER CONTAINER MATCHING OPPORTUNITIES PIPELINE */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center p-8 pb-6 border border-slate-100 bg-white rounded-[32px] gap-6">
        <div className="flex items-center gap-5">
          <div className="w-12 h-12 rounded-2xl flex items-center justify-center text-white shadow-lg relative overflow-hidden" style={{ backgroundColor: brandKit.brandColor }}>
            <div className="absolute inset-0 bg-black/10"></div>
            <Sparkles className="w-6 h-6 z-10" />
          </div>
          <div>
            <h1 className="text-2xl font-black text-slate-900 tracking-tighter uppercase leading-none mb-1">Partnerships CRM</h1>
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest flex items-center gap-2">
              Commercial Telemetry Focus
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
              {statusFilter === 'ALL' ? 'ACTIVE CHANNELS' : `${statusFilter} STAGE`}
            </p>
          </div>
        </div>

        {/* SECTION NAVIGATION DEVIATION */}
        <div className="flex items-center gap-3">
          <div className="flex bg-slate-100 p-1 rounded-2xl border border-slate-200 shadow-inner">
            <button
              onClick={() => setActiveSection('pipelines')}
              className={`px-4 py-2.5 rounded-xl text-[9.5px] font-black uppercase tracking-widest transition-all leading-none flex items-center gap-1.5 ${
                activeSection === 'pipelines' 
                  ? 'bg-white text-slate-950 shadow-sm ring-1 ring-slate-200' 
                  : 'text-slate-500 hover:text-slate-900 font-bold'
              }`}
            >
              <Briefcase className="w-3.5 h-3.5" />
              Campaign Pipelines
            </button>
            <button
              onClick={() => {
                setActiveSection('brand-kit');
                setSelectedSubCreator(null); // Clear spotlight when customizing brand guidelines
              }}
              className={`px-4 py-2.5 rounded-xl text-[9.5px] font-black uppercase tracking-widest transition-all leading-none flex items-center gap-1.5 ${
                activeSection === 'brand-kit' 
                  ? 'bg-white text-slate-950 shadow-sm ring-1 ring-slate-200' 
                  : 'text-slate-500 hover:text-slate-900 font-bold'
              }`}
            >
              <Palette className="w-3.5 h-3.5" />
              My Brand Kit
            </button>
          </div>
        </div>
      </div>

      {/* 2. STATS ROW MATCHING SYSTEM STATS */}
      {activeSection === 'pipelines' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white rounded-3xl border border-slate-100 p-5 shadow-sm flex items-center gap-4 hover:shadow hover:scale-[1.01] transition-all">
            <div className="w-11 h-11 rounded-2xl bg-indigo-50 flex items-center justify-center text-indigo-600 shrink-0">
              <DollarSign className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[9px] font-black tracking-widest text-slate-400 uppercase leading-none block">Committed Budget</span>
              <h3 className="text-lg font-black text-slate-900 mt-1">${totalCommittedBudget.toLocaleString()}</h3>
              <p className="text-[8.5px] font-bold text-indigo-600 mt-0.5">Across {activeBookings.length} pipeline tracks</p>
            </div>
          </div>

          <div className="bg-white rounded-3xl border border-slate-100 p-5 shadow-sm flex items-center gap-4 hover:shadow hover:scale-[1.01] transition-all">
            <div className="w-11 h-11 rounded-2xl bg-rose-50 flex items-center justify-center text-rose-500 shrink-0">
              <Heart className="w-5 h-5 fill-rose-100" />
            </div>
            <div>
              <span className="text-[9px] font-black tracking-widest text-slate-400 uppercase leading-none block">Followed Partners</span>
              <h3 className="text-lg font-black text-slate-900 mt-1">{followedIds.length} Creators</h3>
              <p className="text-[8.5px] font-bold text-rose-500 mt-0.5">Bookmarks active in panel</p>
            </div>
          </div>

          <div className="bg-white rounded-3xl border border-slate-100 p-5 shadow-sm flex items-center gap-4 hover:shadow hover:scale-[1.01] transition-all">
            <div className="w-11 h-11 rounded-2xl bg-amber-50 flex items-center justify-center text-amber-600 shrink-0">
              <Calendar className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[9px] font-black tracking-widest text-slate-400 uppercase leading-none block">Active Booking Slots</span>
              <h3 className="text-lg font-black text-slate-900 mt-1">{scheduledCount} Scheduled</h3>
              <p className="text-[8.5px] font-bold text-amber-600 mt-0.5">{proposalCount} proposals pending review</p>
            </div>
          </div>

          <div className="bg-white rounded-3xl border border-slate-100 p-5 shadow-sm flex items-center gap-4 hover:shadow hover:scale-[1.01] transition-all">
            <div className="w-11 h-11 rounded-2xl bg-emerald-50 flex items-center justify-center text-emerald-500 shrink-0">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[9px] font-black tracking-widest text-slate-400 uppercase leading-none block">Brand Kit Sync Factor</span>
              <h3 className="text-lg font-black text-slate-900 mt-1">98% Resilient</h3>
              <p className="text-[8.5px] font-bold text-emerald-600 mt-0.5">{activeContractsCount} executed contracts active</p>
            </div>
          </div>
        </div>
      )}

      {/* 3. CORE MATRIX SUBDIVISIONS */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* LEFT WORKSPACE (7 columns) - CAN BE PIPELINE OR BRAND KIT */}
        <div className="lg:col-span-8 space-y-6">
          
          <AnimatePresence mode="wait">
            {activeSection === 'pipelines' ? (
              <motion.div 
                key="pipelines-section"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                className="space-y-6 text-left"
              >
                
                {/* ADVANCED SUBTAB FILTERS MATCHING FILTER TABS */}
                <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between bg-white p-4 rounded-[24px] border border-slate-100">
                  <div className="flex flex-wrap gap-1 bg-slate-100 p-1 rounded-xl">
                    {(['ALL', 'SCHEDULED', 'PROPOSAL SENT', 'CONTRACT SIGNED', 'COMPLETED'] as const).map(tab => (
                      <button
                        key={tab}
                        onClick={() => setStatusFilter(tab)}
                        className={`px-3 py-1.5 rounded-lg text-[8.5px] font-black uppercase tracking-wider transition-all ${
                          statusFilter === tab 
                            ? 'bg-white text-slate-950 shadow-sm' 
                            : 'text-slate-400 hover:text-slate-700'
                        }`}
                      >
                        {tab === 'ALL' ? 'All Rows' : tab}
                      </button>
                    ))}
                  </div>

                  {/* SEARCH LAYOUT TOGGLES */}
                  <div className="flex items-center gap-3 w-full sm:w-auto">
                    <div className="relative flex-1 sm:flex-none">
                      <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400" />
                      <input 
                        type="text" 
                        value={crmSearch}
                        onChange={(e) => setCrmSearch(e.target.value)}
                        placeholder="Search active tracks..."
                        className="w-full sm:w-48 pl-9 pr-4 py-2 bg-slate-50 border border-slate-200/60 rounded-xl text-[10px] font-bold focus:outline-none focus:ring-2 focus:ring-slate-300"
                      />
                    </div>

                    <div className="flex items-center bg-slate-50 border border-slate-200 rounded-xl p-0.5">
                      <button 
                        onClick={() => setViewMode('board')} 
                        className={`p-1.5 rounded-lg text-slate-500 hover:text-slate-800 transition-colors ${viewMode === 'board' ? 'bg-white shadow-xs text-indigo-600' : ''}`}
                        title="Kanban Board View"
                      >
                        <Grid className="w-3.5 h-3.5" />
                      </button>
                      <button 
                        onClick={() => setViewMode('list')} 
                        className={`p-1.5 rounded-lg text-slate-500 hover:text-slate-800 transition-colors ${viewMode === 'list' ? 'bg-white shadow-xs text-indigo-600' : ''}`}
                        title="Commercial Track List View"
                      >
                        <List className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>

                {/* VISUAL DISPLAY BOARD: KANBAN OR LIST */}
                {viewMode === 'board' ? (
                  /* KANBAN LAYOUT BOARD */
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    {columns.map(col => {
                      const items = filteredBookings.filter(b => b.status === col.status);
                      return (
                        <div key={col.status} className="bg-slate-50/50 rounded-2xl border border-slate-100 p-4 space-y-4 min-h-[480px] flex flex-col">
                          <div className="flex justify-between items-center bg-white p-3 rounded-xl shadow-xs border border-slate-100">
                            <span className="text-[9px] font-black uppercase tracking-wider text-slate-800">{col.title}</span>
                            <span className={`px-2 py-0.5 rounded-full text-[8.5px] font-black ${col.badge}`}>
                              {items.length}
                            </span>
                          </div>

                          <div className="space-y-3 flex-1 overflow-y-auto no-scrollbar max-h-[500px]">
                            {items.length === 0 ? (
                              <div className="h-44 border border-dashed border-slate-200/80 rounded-2xl flex flex-col items-center justify-center text-center p-4">
                                <AlertCircle className="w-4 h-4 text-slate-300 mb-1" />
                                <span className="text-[8px] font-bold text-slate-400 uppercase tracking-widest leading-normal">Emp Stage Null</span>
                              </div>
                            ) : (
                              items.map(item => {
                                const vendor = getCreatorOfBooking(item.creatorId);
                                const isFocused = selectedSubCreator?.id === item.creatorId;
                                return (
                                  <div 
                                    key={item.id}
                                    onClick={() => {
                                      if (vendor) {
                                        setSelectedSubCreator(vendor);
                                        setSpotlightTab('SERVICES');
                                      }
                                    }}
                                    className={`bg-white p-3.5 rounded-xl border transition-all cursor-pointer relative group flex flex-col justify-between ${
                                      isFocused 
                                        ? 'border-indigo-600 ring-2 ring-indigo-500/10 shadow-md' 
                                        : 'border-slate-150 hover:shadow shadow-xs hover:border-slate-300'
                                    }`}
                                  >
                                    <div className="space-y-2">
                                      <div className="flex justify-between items-start gap-1">
                                        <div>
                                          <span className="text-[7.5px] bg-slate-100 text-slate-500 px-1.5 py-0.5 rounded font-black uppercase tracking-widest">
                                            {vendor?.vendorType || 'vendor'}
                                          </span>
                                          <h5 className="font-black text-slate-900 text-xs mt-1 truncate max-w-[120px]">{vendor?.name || 'Unknown Vendor'}</h5>
                                        </div>
                                        <button 
                                          onClick={(e) => {
                                            e.stopPropagation();
                                            onRemoveBooking(item.id);
                                          }}
                                          className="text-slate-300 hover:text-rose-600 p-1 rounded-md hover:bg-rose-50 transition-colors shrink-0"
                                          title="Cancel Pipeline track"
                                        >
                                          <Trash2 className="w-3 h-3" />
                                        </button>
                                      </div>

                                      <div className="bg-slate-50 p-2 rounded-lg border border-slate-100 text-[9.5px] font-semibold space-y-1">
                                        <p className="text-slate-800 line-clamp-1"><span className="text-slate-400">Pkg:</span> {item.serviceName}</p>
                                        <p className="text-indigo-600 block text-[8.5px] font-black uppercase tracking-wider">🎯 {item.slot}</p>
                                      </div>
                                    </div>

                                    <div className="flex justify-between items-center pt-3 mt-3 border-t border-slate-50">
                                      <span className="text-xs font-black text-slate-900">${item.amount}</span>
                                      
                                      {item.status !== 'COMPLETED' ? (
                                        <button
                                          onClick={(e) => {
                                            e.stopPropagation();
                                            handleNextStatus(item.id, item.status);
                                          }}
                                          className="px-2 py-1 bg-slate-905 hover:bg-indigo-600 text-white rounded text-[7.5px] font-black uppercase tracking-widest flex items-center gap-0.5 transition-all"
                                        >
                                          <span>Advance</span>
                                          <ArrowRight className="w-2.5 h-2.5" />
                                        </button>
                                      ) : (
                                        <span className="text-[7px] text-emerald-600 font-black uppercase tracking-widest bg-emerald-50 px-1.5 py-0.5 rounded">🔒 Complete</span>
                                      )}
                                    </div>
                                  </div>
                                );
                              })
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  /* COMMERCIAL TRACK LIST WORKSPACE MATCHING OPPORTUNITIES */
                  <div className="space-y-3">
                    {filteredBookings.length === 0 ? (
                      <div className="p-16 border-2 border-dashed border-slate-200 rounded-[32px] text-center bg-white">
                        <AlertCircle className="w-12 h-12 text-slate-300 mx-auto mb-3" />
                        <h4 className="text-xs font-black text-slate-800 uppercase tracking-widest">No Commercial Tracks Matching</h4>
                        <p className="text-[10px] text-slate-400 mt-1 uppercase">Try updating filters or search terms</p>
                      </div>
                    ) : (
                      filteredBookings.map((item, idx) => {
                        const vendor = getCreatorOfBooking(item.creatorId);
                        const isFocused = selectedSubCreator?.id === item.creatorId;
                        return (
                          <div 
                            key={idx}
                            onClick={() => {
                              if (vendor) {
                                setSelectedSubCreator(vendor);
                                setSpotlightTab('SERVICES');
                              }
                            }}
                            className={`border rounded-2xl p-4 flex items-center justify-between group transition-all cursor-pointer ${
                              isFocused 
                                ? 'bg-indigo-50/10 border-indigo-500 shadow-sm' 
                                : 'bg-white border-slate-100 hover:border-slate-300 hover:shadow-xs'
                            }`}
                          >
                            <div className="flex items-center gap-4">
                              <img 
                                src={vendor?.avatarUrl} 
                                alt={vendor?.name || 'Vendor'} 
                                className="w-10 h-10 rounded-xl object-cover border border-slate-100"
                              />
                              <div>
                                <h4 className="text-xs font-black text-slate-800 uppercase tracking-tight">{vendor?.name || 'Unknown Vendor'}</h4>
                                <p className="text-[9.5px] font-bold text-slate-400 uppercase tracking-widest mt-0.5 flex flex-wrap items-center gap-2">
                                  <span>{item.serviceName}</span>
                                  <span className="w-1 h-1 bg-slate-300 rounded-full"></span>
                                  <span className="text-indigo-600 font-extrabold">{item.slot}</span>
                                </p>
                              </div>
                            </div>

                            <div className="flex items-center gap-4">
                              <span className="text-sm font-black text-slate-900">${item.amount}</span>
                              <div className={`px-2.5 py-1 rounded-lg text-[8px] font-black border uppercase tracking-widest ${
                                item.status === 'COMPLETED' 
                                  ? 'bg-emerald-50 border-emerald-100 text-emerald-500' 
                                  : item.status === 'CONTRACT SIGNED'
                                  ? 'bg-amber-50 border-amber-100 text-amber-600'
                                  : item.status === 'PROPOSAL SENT'
                                  ? 'bg-indigo-50 border-indigo-150 text-indigo-500'
                                  : 'bg-slate-50 border-slate-150 text-slate-500'
                              }`}>
                                {item.status}
                              </div>
                              
                              {item.status !== 'COMPLETED' && (
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleNextStatus(item.id, item.status);
                                  }}
                                  className="p-1.5 bg-slate-900 hover:bg-slate-800 rounded-lg text-white transition-colors"
                                  title="Advance Pipeline"
                                >
                                  <ArrowRight className="w-3.5 h-3.5" />
                                </button>
                              )}
                            </div>
                          </div>
                        );
                      })
                    )}
                  </div>
                )}

                {/* INTERACTIVE BOOKMARK CAROUSEL */}
                <div className="bg-white rounded-[24px] border border-slate-100 p-6 space-y-4">
                  <div>
                    <h4 className="text-xs font-black text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
                      <Heart className="w-3.5 h-3.5 text-rose-500 fill-rose-100" />
                      Followed Agencies & Creative Assets
                    </h4>
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-0.5">Quick acess contacts list. Click any node to load spotlight.</p>
                  </div>

                  {followedIds.length === 0 ? (
                    <div className="py-8 border border-dashed border-slate-200 rounded-xl text-center text-slate-400 text-[10px] font-bold uppercase">
                      No bookmarked automotive creative partners yet
                    </div>
                  ) : (
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                      {creators.filter(c => followedIds.includes(c.id)).map(creator => (
                        <div 
                          key={creator.id}
                          onClick={() => {
                            setSelectedSubCreator(creator);
                            setSpotlightTab('SERVICES');
                          }}
                          className={`bg-slate-50 p-3 rounded-xl border cursor-pointer hover:bg-slate-100 transition-all flex items-center justify-between ${
                            selectedSubCreator?.id === creator.id ? 'border-slate-800 bg-white ring-1 ring-black/5' : 'border-slate-200/50'
                          }`}
                        >
                          <div className="flex gap-2 items-center min-w-0">
                            <img src={creator.avatarUrl} alt="" className="w-8 h-8 rounded-lg object-cover shrink-0" />
                            <div className="min-w-0">
                              <h5 className="text-[9.5px] font-black text-slate-900 truncate tracking-tight">{creator.name}</h5>
                              <p className="text-[8px] font-bold text-slate-400 uppercase truncate tracking-wider">{creator.specialty}</p>
                            </div>
                          </div>
                          
                          <ChevronRight className="w-3 h-3 text-slate-400 hover:text-slate-900 shrink-0" />
                        </div>
                      ))}
                    </div>
                  )}
                </div>

              </motion.div>
            ) : (
              /* THE NEW BRAND KIT CONSTRUCT COMPONENT */
              <motion.div 
                key="brand-kit-section"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                className="bg-white rounded-[32px] border border-slate-100 p-8 space-y-8 text-left"
              >
                
                {/* BRAND BOARD SHOWCASE HEADER */}
                <div className="p-6 rounded-[24px] text-white space-y-4 shadow-sm relative overflow-hidden" style={{ backgroundColor: brandKit.brandColor }}>
                  <div className="absolute inset-0 bg-linear-to-r from-black/30 via-transparent to-black/20"></div>
                  
                  {/* Decorative grid */}
                  <div className="absolute inset-0 opacity-10 bg-[linear-gradient(to_right,#808080_1px,transparent_1px),linear-gradient(to_bottom,#808080_1px,transparent_1px)] bg-[size:14px_24px]"></div>
                  
                  <div className="relative z-10 space-y-2">
                    <span className="text-[8px] font-black bg-white/20 uppercase tracking-[0.2em] px-2 py-0.5 rounded-md">Interactive Brand Kit Card</span>
                    <h2 className="text-2xl font-black tracking-tight leading-none uppercase">{brandKit.dealershipName}</h2>
                    <p className="text-xs font-bold italic tracking-wide text-white/90">❝ {brandKit.slogan || "Enter your dealership brand focus slogan"} ❞</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4 border-t border-slate-50">
                  
                  {/* LEFT COLUMN: IDENTITY BUILDER inputs */}
                  <div className="space-y-4">
                    <h5 className="text-[10px] font-black uppercase text-slate-400 tracking-wider">Configure Brand Identity</h5>
                    
                    <div className="space-y-1.5">
                      <label className="text-[8.5px] font-black uppercase tracking-widest text-slate-500">Corporate Dealership Name</label>
                      <input 
                        type="text" 
                        value={brandKit.dealershipName}
                        onChange={(e) => setBrandKit(prev => ({ ...prev, dealershipName: e.target.value }))}
                        className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-150 rounded-xl text-xs font-bold focus:outline-none focus:ring-2 focus:ring-slate-300"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-[8.5px] font-black uppercase tracking-widest text-slate-500">Corporate Brand Colors & Token Theme</label>
                      
                      {/* Color preset list buttons */}
                      <div className="grid grid-cols-3 gap-2">
                        {colorPresets.map(preset => (
                          <button
                            key={preset.value}
                            type="button"
                            onClick={() => setBrandKit(prev => ({ ...prev, brandColor: preset.value }))}
                            className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-[8px] font-black uppercase tracking-wider transition-all truncate leading-none ${
                              brandKit.brandColor === preset.value 
                                ? 'border-slate-800 bg-slate-900 text-white shadow-xs' 
                                : 'bg-slate-50 border-slate-200/60 hover:bg-slate-100 text-slate-600'
                            }`}
                          >
                            <span className="w-2.5 h-2.5 rounded-full border border-white/20" style={{ backgroundColor: preset.value }}></span>
                            {preset.label}
                          </button>
                        ))}
                      </div>

                      {/* Manual Custom Hex pick */}
                      <div className="flex gap-2 pt-1.5">
                        <input 
                          type="text" 
                          value={brandKit.brandColor}
                          onChange={(e) => setBrandKit(prev => ({ ...prev, brandColor: e.target.value }))}
                          className="w-24 px-3 py-1.5 bg-slate-50 border border-slate-150 rounded-lg text-xs font-mono font-bold focus:outline-none"
                          placeholder="#000000"
                        />
                        <div className="w-8 h-8 rounded-lg border tracking-normal" style={{ backgroundColor: brandKit.brandColor }} />
                        <span className="text-[8.5px] font-bold text-slate-400 self-center uppercase">Custom HEX input</span>
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-[8.5px] font-black uppercase tracking-widest text-slate-500">Corporate Mission / Slogan</label>
                      <input 
                        type="text" 
                        value={brandKit.slogan}
                        onChange={(e) => setBrandKit(prev => ({ ...prev, slogan: e.target.value }))}
                        className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-150 rounded-xl text-xs font-bold focus:outline-none focus:ring-2 focus:ring-slate-300"
                        placeholder="Pinnacle performance, tailored solutions."
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-[8.5px] font-black uppercase tracking-widest text-slate-500">UGC Creative Directives</label>
                      <textarea 
                        rows={5}
                        value={brandKit.guidelines}
                        onChange={(e) => setBrandKit(prev => ({ ...prev, guidelines: e.target.value }))}
                        className="w-full p-3.5 bg-slate-50 border border-slate-150 rounded-xl text-xs font-semibold focus:outline-none leading-relaxed resize-none"
                        placeholder="Detail specific rules, vehicle cues, interior layouts, and aesthetic guidelines."
                      />
                    </div>
                  </div>

                  {/* RIGHT COLUMN: BRAND ASSETS MANAGER (PDF, SVG Logos) */}
                  <div className="space-y-6">
                    <div className="bg-slate-50 rounded-[20px] p-5 border border-slate-150 space-y-4">
                      <h5 className="text-[10px] font-black uppercase tracking-wider text-slate-600 block">Deploy Digital Brand Assets</h5>
                      
                      <div className="space-y-3">
                        <div className="space-y-1">
                          <label className="text-[8px] font-black uppercase tracking-widest text-slate-400">Asset File Name</label>
                          <input 
                            type="text"
                            value={newAssetName}
                            onChange={(e) => setNewAssetName(e.target.value)}
                            placeholder="Cadillac_Vector_WhiteLogo"
                            className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs font-bold focus:outline-none"
                          />
                        </div>

                        <div className="grid grid-cols-2 gap-3">
                          <div className="space-y-1">
                            <label className="text-[8px] font-black uppercase tracking-widest text-slate-400">Asset Type Category</label>
                            <select
                              value={newAssetType}
                              onChange={(e) => setNewAssetType(e.target.value)}
                              className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs font-bold cursor-pointer"
                            >
                              <option value="Vector Logo (SVG)">Vector Logo (SVG)</option>
                              <option value="Design Specs (PDF)">Design Specs (PDF)</option>
                              <option value="Compression Assets (ZIP)">Compression Assets (ZIP)</option>
                              <option value="Media Asset (PNG/JPG)">Media Asset (PNG/JPG)</option>
                              <option value="Typography (OTF)">Typography (OTF)</option>
                            </select>
                          </div>
                          <div className="space-y-1">
                            <label className="text-[8px] font-black uppercase tracking-widest text-slate-400">File Payload Weight</label>
                            <select
                              value={newAssetSize}
                              onChange={(e) => setNewAssetSize(e.target.value)}
                              className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs font-bold cursor-pointer"
                            >
                              <option value="250 KB">250 KB</option>
                              <option value="1.5 MB">1.5 MB</option>
                              <option value="3.4 MB">3.4 MB</option>
                              <option value="8.9 MB">8.9 MB</option>
                              <option value="15.2 MB">15.2 MB</option>
                            </select>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={handleAddAsset}
                          disabled={!newAssetName.trim()}
                          className="w-full py-2 bg-neutral-900 hover:bg-neutral-800 disabled:opacity-40 text-white rounded-lg text-[9px] font-black uppercase tracking-widest flex items-center justify-center gap-1.5 transition-colors"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          Include Brand Asset Entry
                        </button>
                      </div>
                    </div>

                    {/* DYNAMIC ASSET SLOTS */}
                    <div className="space-y-2.5">
                      <span className="text-[10px] font-black uppercase tracking-wider text-slate-400 block">Registered Asset Sandbox Files ({brandKit.assets.length})</span>
                      
                      <div className="space-y-2 max-h-[240px] overflow-y-auto no-scrollbar pr-1">
                        {brandKit.assets.length === 0 ? (
                          <div className="py-8 border border-dashed border-slate-200 rounded-xl text-center text-[10px] text-slate-400 uppercase font-black">
                            Empty payload. Include files in builder above
                          </div>
                        ) : (
                          brandKit.assets.map(asset => (
                            <div key={asset.id} className="bg-slate-50 border border-slate-100 hover:border-slate-300 p-3.5 rounded-xl flex items-center justify-between transition-all">
                              <div className="flex items-center gap-3">
                                <div className="w-8 h-8 rounded-lg bg-indigo-50 border border-indigo-100 flex items-center justify-center text-indigo-600">
                                  <FileText className="w-4 h-4" />
                                </div>
                                <div className="text-left">
                                  <p className="text-[10.5px] font-black text-slate-800 truncate leading-none mb-1.5 max-w-[200px]">{asset.name}</p>
                                  <span className="text-[8px] font-bold text-slate-400 bg-slate-100 uppercase border border-slate-150 px-1.5 py-0.5 rounded">{asset.type} • {asset.size}</span>
                                </div>
                              </div>
                              
                              <button 
                                onClick={() => handleRemoveAsset(asset.id)}
                                className="p-1.5 text-slate-405 hover:text-rose-500 rounded-md hover:bg-rose-50 transition-colors"
                                title="Nullify file"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          ))
                        )}
                      </div>
                    </div>
                  </div>

                </div>

              </motion.div>
            )}
          </AnimatePresence>

        </div>

        {/* RIGHT COLUMN (4 columns) - THE INTERACTIVE SPOTLIGHT DISPATCH */}
        <div className="lg:col-span-4 sticky top-6">
          <AnimatePresence mode="wait">
            {!selectedSubCreator ? (
              <motion.div 
                key="empty-spotlight"
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.98 }}
                className="bg-white rounded-[32px] border border-slate-150 p-8 text-center bg-slate-50/25 py-24 shadow-xs"
              >
                <HelpCircle className="w-12 h-12 text-slate-300 mx-auto mb-4" />
                <h4 className="text-xs font-black text-slate-800 uppercase tracking-widest leading-none mb-1.5">No Partner Selected</h4>
                <p className="text-[9.5px] text-slate-400 uppercase font-black tracking-wider leading-relaxed max-w-[210px] mx-auto">
                  Click on any listed active commercial track, booking card or followed partner to mount their workspace.
                </p>
              </motion.div>
            ) : (
              /* ACTIVE SPOTLIGHT CHANNEL */
              (() => {
                const themeColor = selectedSubCreator.brandColor || brandKit.brandColor;
                
                return (
                  <motion.div 
                    key={`active-spotlight-${selectedSubCreator.id}`}
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -15 }}
                    className="bg-white rounded-[32px] border border-slate-150 overflow-hidden shadow-md flex flex-col max-h-[820px] relative"
                  >
                    
                    {/* SPOTLIGHT HERO ACCENT HEADER */}
                    <div className="relative h-28 overflow-hidden text-left" style={{ backgroundColor: themeColor }}>
                      <img 
                        src={selectedSubCreator.bannerUrl} 
                        alt="" 
                        className="w-full h-full object-cover opacity-20"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/45 to-transparent"></div>
                      
                      {/* Close slot */}
                      <button 
                        onClick={() => setSelectedSubCreator(null)}
                        className="absolute top-3.5 right-3.5 bg-black/40 hover:bg-black/60 text-white p-1.5 rounded-full backdrop-blur-md transition-colors"
                        title="Dismount spotlight"
                      >
                        <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={3}><path d="M6 18 18 6M6 6l12 12" /></svg>
                      </button>

                      {/* Title overlays */}
                      <div className="absolute bottom-3 left-4 right-4 flex items-end justify-between">
                        <div className="flex gap-2.5 items-end">
                          <img 
                            src={selectedSubCreator.avatarUrl} 
                            alt="" 
                            className="w-10 h-10 rounded-xl object-cover border border-white/20 shadow-xs shrink-0"
                          />
                          <div className="min-w-0">
                            <h4 className="text-[11.5px] font-black text-white leading-none truncate max-w-[140px] mb-1 uppercase tracking-tight">{selectedSubCreator.name}</h4>
                            <p className="text-[8px] font-black text-white/70 uppercase tracking-widest truncate max-w-[130px]">{selectedSubCreator.specialty}</p>
                          </div>
                        </div>

                        <div className="bg-white/10 backdrop-blur-md px-2 py-1 rounded border border-white/10 flex items-center gap-0.5 text-white text-[8px] font-black leading-none">
                          <Star className="w-2.5 h-2.5 fill-amber-400 text-amber-400" />
                          <span>{selectedSubCreator.rating} Rating</span>
                        </div>
                      </div>
                    </div>

                    {/* SPOTLIGHT TABS Row */}
                    <div className="flex border-b border-slate-100 bg-slate-50/50">
                      <button
                        onClick={() => setSpotlightTab('SERVICES')}
                        className={`flex-1 py-3 text-[8.5px] font-black uppercase tracking-widest border-b-2 transition-all ${
                          spotlightTab === 'SERVICES' ? 'bg-white font-black' : 'border-transparent text-slate-400 hover:text-slate-600'
                        }`}
                        style={spotlightTab === 'SERVICES' ? { borderBottomColor: themeColor, color: themeColor } : {}}
                      >
                        📁 Service Specs
                      </button>
                      <button
                        onClick={() => setSpotlightTab('CHAT')}
                        className={`flex-1 py-3 text-[8.5px] font-black uppercase tracking-widest border-b-2 transition-all flex items-center justify-center gap-1 ${
                          spotlightTab === 'CHAT' ? 'bg-white font-black' : 'border-transparent text-slate-400 hover:text-slate-600'
                        }`}
                        style={spotlightTab === 'CHAT' ? { borderBottomColor: themeColor, color: themeColor } : {}}
                      >
                        💬 Live DM Stream
                      </button>
                    </div>

                    {/* SPOTLIGHT CONTENT */}
                    <div className="flex-1 overflow-y-auto p-5 space-y-5 custom-scrollbar max-h-[500px]">
                      
                      <AnimatePresence mode="wait">
                        {spotlightTab === 'SERVICES' ? (
                          <motion.div 
                            key="spotlight-services" 
                            initial={{ opacity: 0 }} 
                            animate={{ opacity: 1 }} 
                            exit={{ opacity: 0 }}
                            className="space-y-5 text-left"
                          >
                            {/* Brand Slogan */}
                            {selectedSubCreator.brandSlogan && (
                              <div className="p-3.5 bg-neutral-50 rounded-2xl border border-neutral-100 italic text-[10px] text-slate-600 font-medium leading-relaxed">
                                ❝ {selectedSubCreator.brandSlogan} ❞
                              </div>
                            )}

                            {/* GEOGRAPHIC ALIGNMENT BLOCK */}
                            <div className="space-y-2.5">
                              <span className="text-[8px] font-black text-slate-400 uppercase tracking-widest block border-b pb-1">Geographic Match Analysis</span>
                              
                              <div className="p-3 bg-slate-50/50 rounded-2xl border border-slate-100 space-y-3">
                                <div className="flex justify-between items-center bg-white p-2.5 rounded-xl border border-slate-200/50 text-[10px]">
                                  <div>
                                    <span className="text-[7.5px] text-slate-400 uppercase tracking-widest font-black block">HQ Reference</span>
                                    <select
                                      value={dealerCity}
                                      onChange={(e) => {
                                        setDealerCity(e.target.value);
                                        const saved = localStorage.getItem('flourish_dealer_profile');
                                        if (saved) {
                                          const parsed = JSON.parse(saved);
                                          parsed.city = e.target.value;
                                          localStorage.setItem('flourish_dealer_profile', JSON.stringify(parsed));
                                        }
                                      }}
                                      className="bg-transparent font-black text-slate-800 text-[10px] focus:outline-none focus:ring-none pb-0.5 border-b border-slate-250 cursor-pointer hover:text-indigo-600"
                                    >
                                      <option value="Austin, TX">Austin, TX Headquarters</option>
                                      <option value="Dallas, TX">Dallas, TX Headquarters</option>
                                      <option value="Houston, TX">Houston, TX Headquarters</option>
                                      <option value="San Antonio, TX">San Antonio, TX Headquarters</option>
                                      <option value="Fort Worth, TX">Fort Worth, TX Headquarters</option>
                                    </select>
                                  </div>

                                  <div className="text-right">
                                    <span className="text-[7.5px] text-slate-400 uppercase tracking-widest font-black block">Vendor Origin</span>
                                    <span className="font-extrabold text-slate-700">📍 {selectedSubCreator.baseLocation}</span>
                                  </div>
                                </div>

                                <div className="grid grid-cols-2 gap-2 text-center text-[10px]">
                                  <div className="bg-white p-2.5 rounded-xl border border-slate-100">
                                    <span className="text-[7.5px] text-slate-400 font-black uppercase tracking-widest block mb-0.5">Static Distance</span>
                                    <p className="font-black text-slate-900 leading-none">
                                      {getDistanceMiles(selectedSubCreator.coordinates, dealerCity)} <span className="text-[8px] text-slate-400 font-bold">miles</span>
                                    </p>
                                  </div>
                                  <div className="bg-white p-2.5 rounded-xl border border-slate-100">
                                    <span className="text-[7.5px] text-indigo-505 font-black uppercase tracking-widest block mb-0.5">Free Limit</span>
                                    <p className="font-black text-slate-900 leading-none">
                                      {selectedSubCreator.travelRadius} <span className="text-[8px] text-indigo-400 font-bold">miles</span>
                                    </p>
                                  </div>
                                </div>

                                {getDistanceMiles(selectedSubCreator.coordinates, dealerCity) > selectedSubCreator.travelRadius ? (
                                  <div className="p-2.5 bg-amber-50 rounded-xl border border-amber-100 flex gap-2 items-start text-[9px] text-amber-800 leading-normal">
                                    <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                                    <p>Distance exceeds free {selectedSubCreator.travelRadius}mi transit limit. Travel overage compensations ($0.65/mi) will apply for on-site media production.</p>
                                  </div>
                                ) : (
                                  <div className="p-2.5 bg-emerald-50 rounded-xl border border-emerald-100 flex gap-2 items-start text-[9px] text-emerald-800 leading-normal">
                                    <CheckCircle className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                                    <p>Within free range! No mileage or transit reimbursement surcharges will burden the campaign budget.</p>
                                  </div>
                                )}
                              </div>
                            </div>

                            {/* BIO & CAPABILITIES Badges */}
                            <div className="space-y-2">
                              <span className="text-[8px] font-black text-slate-400 uppercase tracking-widest block border-b pb-1">Professional Bio</span>
                              <p className="text-[10px] text-slate-600 font-semibold leading-relaxed">{selectedSubCreator.about}</p>
                            </div>

                            <div className="space-y-2.5">
                              <span className="text-[8px] font-black text-slate-400 uppercase tracking-widest block border-b pb-1">Capabilities</span>
                              <div className="flex flex-wrap gap-1">
                                {selectedSubCreator.skills.map(skill => (
                                  <span 
                                    key={skill} 
                                    className="text-[8.5px] font-bold px-2 py-0.5 rounded-full border"
                                    style={{ color: themeColor, borderColor: `${themeColor}22`, backgroundColor: `${themeColor}05` }}
                                  >
                                    {skill}
                                  </span>
                                ))}
                              </div>
                            </div>

                            {/* SERVICES/PRODUCTS CATALOGUE */}
                            <div className="space-y-2.5">
                              <span className="text-[8px] font-black text-slate-400 uppercase tracking-widest block border-b pb-1">Commercial Services Bundle</span>
                              <div className="space-y-2">
                                {selectedSubCreator.services.map((service, sidx) => (
                                  <div key={sidx} className="bg-slate-50 p-3 rounded-xl border border-slate-100 flex justify-between items-start text-[10px]">
                                    <div className="space-y-0.5 text-left max-w-[180px]">
                                      <p className="font-extrabold text-slate-800 uppercase tracking-tight">{service.name}</p>
                                      <p className="text-[8.5px] font-semibold text-slate-405 leading-normal">{service.description}</p>
                                    </div>
                                    <span className="font-black text-slate-900 bg-white border border-slate-150 px-2 py-0.5 rounded-md shrink-0">${service.price}</span>
                                  </div>
                                ))}
                              </div>
                            </div>

                            {/* NEWS bulletins (optional) */}
                            {selectedSubCreator.news && selectedSubCreator.news.length > 0 && (
                              <div className="space-y-2.5">
                                <span className="text-[8px] font-black text-slate-400 uppercase tracking-widest block border-b pb-1">Bulletins & Alerts Feed</span>
                                <div className="space-y-2">
                                  {selectedSubCreator.news.map(alert => (
                                    <div key={alert.id} className="p-3 bg-slate-50 rounded-xl border border-slate-100 border-l-4 text-left text-[9.5px]" style={{ borderLeftColor: themeColor }}>
                                      <div className="flex justify-between font-black text-slate-900 mb-0.5 uppercase tracking-tight">
                                        <span>{alert.title}</span>
                                        <span className="text-[8px] text-slate-400">{alert.date}</span>
                                      </div>
                                      <p className="text-slate-500 font-semibold leading-normal">{alert.content}</p>
                                    </div>
                                  ))}
                                </div>
                              </div>
                            )}

                          </motion.div>
                        ) : (
                          /* INLINE LIVE DIRECT CHAT STREAM */
                          <motion.div 
                            key="spotlight-chat" 
                            initial={{ opacity: 0 }} 
                            animate={{ opacity: 1 }} 
                            exit={{ opacity: 0 }}
                            className="space-y-4 text-left flex flex-col h-[320px]"
                          >
                            <div className="flex-1 overflow-y-auto p-2 space-y-3 no-scrollbar border border-slate-100 rounded-xl bg-slate-50/50">
                              {chatMessages.length === 0 ? (
                                <div className="h-full flex flex-col items-center justify-center text-center p-6 text-slate-400/80">
                                  <MessageCircle className="w-8 h-8 mb-2 stroke-1 text-slate-355" />
                                  <span className="text-[9px] font-black uppercase tracking-widest block">{isSyncingChat ? 'Connecting Securely...' : 'Direct Stream Opened'}</span>
                                  <p className="text-[8px] font-semibold uppercase leading-normal mt-1 text-center max-w-[160px]">{isSyncingChat ? 'Verifying telemetry links...' : 'No previous communications registered. Send a directive to begin'}</p>
                                </div>
                              ) : (
                                chatMessages.map((msg, midx) => {
                                  const isDealer = msg.direction === 'INBOUND';
                                  return (
                                    <div key={midx} className={`flex ${isDealer ? 'justify-end' : 'justify-start'}`}>
                                      <div 
                                        className={`max-w-[85%] rounded-2xl p-3 text-[10px] leading-relaxed shadow-xs border ${
                                          isDealer 
                                            ? 'text-white border-transparent' 
                                            : 'bg-white text-slate-850 border-slate-100'
                                        }`}
                                        style={isDealer ? { backgroundColor: themeColor } : {}}
                                      >
                                        <p className="font-semibold whitespace-pre-wrap">{msg.body}</p>
                                        <span className={`text-[7px] font-bold mt-1.5 block text-right uppercase ${isDealer ? 'text-white/60' : 'text-slate-400'}`}>
                                          {msg.created_at ? new Date(msg.created_at).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }) : 'Pending'}
                                        </span>
                                      </div>
                                    </div>
                                  );
                                })
                              )}
                              <div ref={chatEndRef} />
                            </div>

                            {/* SMS inputs */}
                            <form onSubmit={handleSendCrmMessage} className="flex gap-2">
                              <input 
                                type="text"
                                value={chatInput}
                                onChange={(e) => setChatInput(e.target.value)}
                                placeholder="Issue real-time alignment directive..."
                                className="flex-1 px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-[10px] font-semibold focus:outline-none focus:ring-1 focus:ring-slate-300 focus:bg-white"
                              />
                              <button
                                type="submit"
                                disabled={!chatInput.trim()}
                                className="px-3 rounded-xl text-white flex items-center justify-center transition-opacity"
                                style={{ backgroundColor: themeColor }}
                              >
                                <Send className="w-3.5 h-3.5" />
                              </button>
                            </form>
                          </motion.div>
                        )}
                      </AnimatePresence>

                    </div>

                    {/* INTERACTIVE ASSETS TRANSMISSION OVERLAY TRIGGER */}
                    <div className="p-4 border-t border-slate-100 bg-slate-50/40">
                      
                      {/* Success block */}
                      {showTransmittedSuccess && (
                        <div className="mb-3.5 p-3 bg-emerald-50 rounded-xl border border-emerald-150 flex gap-2 items-center text-[9px] text-emerald-800 leading-none shadow-xs animate-in slide-in-from-bottom-1">
                          <CheckCircle className="w-4 h-4 text-emerald-600 shrink-0" />
                          <p className="font-semibold uppercase tracking-tight">Transmission Complete! Guidelines uploaded to Direct Chat.</p>
                          <button 
                            onClick={() => setShowTransmittedSuccess(false)}
                            className="ml-auto text-[8px] font-black uppercase tracking-widest text-emerald-600 hover:underline"
                          >
                            Dismiss
                          </button>
                        </div>
                      )}

                      {/* Transmission charging bar */}
                      {isTransmittingBrandKit && (
                        <div className="mb-3.5 p-3.5 bg-indigo-50/50 rounded-xl border border-indigo-150 space-y-2 animate-in fade-in-60">
                          <div className="flex justify-between items-center text-[8.5px] font-black text-indigo-700 uppercase tracking-widest">
                            <span className="flex items-center gap-1">
                              <RefreshCw className="w-3 h-3 animate-spin text-indigo-500" />
                              Synchronizing Brand Assets...
                            </span>
                            <span>{transmissionProgress}%</span>
                          </div>
                          <div className="w-full bg-slate-200 rounded-full h-1.5 overflow-hidden">
                            <div className="h-1.5 bg-indigo-600 rounded-full transition-all duration-100" style={{ width: `${transmissionProgress}%` }}></div>
                          </div>
                        </div>
                      )}

                      {/* Master Dispatch button */}
                      <button
                        type="button"
                        onClick={handleTransmitBrandKit}
                        disabled={isTransmittingBrandKit}
                        className="w-full py-3 text-[9px] font-black uppercase tracking-widest text-white rounded-xl shadow-md transition-all duration-300 hover:brightness-105 active:scale-98 flex items-center justify-center gap-2"
                        style={{ backgroundColor: themeColor }}
                      >
                        <Palette className="w-3.5 h-3.5" />
                        Transmit Dealership Brand Kit
                      </button>
                    </div>

                  </motion.div>
                );
              })()
            )}
          </AnimatePresence>
        </div>

      </div>

    </div>
  );
};
