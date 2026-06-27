import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Briefcase, Calendar, MessageSquare, Award, DollarSign, Camera, CheckCircle, 
  Trash2, Plus, Edit, RefreshCw, BarChart2, Star, User, ChevronRight, UserPlus, Clock, X, ArrowRight,
  MapPin, Map, Phone, Mail, Building, Info, ShieldCheck, Check, Search, Heart, Send, Globe
} from 'lucide-react';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { Creator, VERIFIED_DEALERSHIPS, DealershipContact } from './creatorData';
import { BookingOpportunity } from './bookingState';
import { CreatorProfileEditor } from './CreatorProfileEditor';
import { db } from '../../lib/database';
import { supabase } from '../../lib/supabase';
import { useApp } from '../../App';
import { LeadIntelligencePopup } from '../lead-intelligence/LeadIntelligencePopup';
import { IntelligenceHub } from '../dashboard/IntelligenceHub';

// Fix for default marker icon in Leaflet
// @ts-ignore
if (typeof window !== 'undefined' && L && L.Icon && L.Icon.Default && L.Icon.Default.prototype) {
  delete (L.Icon.Default.prototype as any)._getIconUrl;
  L.Icon.Default.mergeOptions({
    iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
    iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
    shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
  });
}

interface CreatorDashboardProps {
  creators: Creator[];
  bookings: BookingOpportunity[];
  currentCreator: Creator;
  onSetCurrentCreator: (id: string) => void;
  onUpdateCreator: (updated: Creator) => void;
  onAddBooking: (booking: BookingOpportunity) => void;
  onUpdateBookingStatus: (id: string, nextStatus: any) => void;
  onRemoveBooking: (id: string) => void;
  onViewChange?: (view: any) => void;
}

export const CreatorDashboard: React.FC<CreatorDashboardProps> = ({
  creators,
  bookings,
  currentCreator,
  onSetCurrentCreator,
  onUpdateCreator,
  onAddBooking,
  onUpdateBookingStatus,
  onRemoveBooking,
  onViewChange,
}) => {
  const { tenantId } = useApp();
  const [activeTab, setActiveTab] = useState<'dealer_search' | 'profile' | 'reviews' | 'news'>('dealer_search');
  
  // Dealer & Peer Contacts Directory Search states
  const [dirSearchQuery, setDirSearchQuery] = useState('');
  const [dirSubTab, setDirSubTab] = useState<'dealers' | 'vendors'>('dealers');
  const [dirRegion, setDirRegion] = useState('ALL');
  const [selectedGeoId, setSelectedGeoId] = useState<string | null>(null);
  const [hoveredGeoId, setHoveredGeoId] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const displayToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const handleCopyText = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    displayToast(`Copied contact details to clipboard!`);
    setTimeout(() => setCopiedId(null), 1500);
  };

  // Reviews Replies State
  const [replyInput, setReplyInput] = useState<Record<string, string>>({});
  const [showReplyForm, setShowReplyForm] = useState<Record<string, boolean>>({});

  const [localConnections, setLocalConnections] = useState<any[]>([]);
  useEffect(() => {
    const saved = localStorage.getItem('flourish_connections');
    if (saved) {
      setLocalConnections(JSON.parse(saved));
    } else {
      const initialSeed = [
        {
          id: 'conn_1',
          contactId: 'c_fallback_1',
          status: 'CONNECTED',
          exchangedContactInfo: {
            dealer: { dealershipName: 'BMW of Austin', email: 'b.miller@bmwofaustin.com', phone: '512-555-0192', contactTitle: 'General Manager' },
            creator: { name: 'Alex Rivera', email: 'alex@riverafilm.co', phone: '512-555-4420', specialty: 'Automotive Cinema Specialist' }
          }
        },
        {
          id: 'conn_2',
          contactId: 'c_fallback_2',
          status: 'PENDING',
          exchangedContactInfo: {
            dealer: { dealershipName: 'Ferrari North Austin', email: 'francesca@ferrari-austin.com', phone: '512-555-8831', contactTitle: 'Marketing Director' },
            creator: { name: 'Alex Rivera', email: 'alex@riverafilm.co', phone: '512-555-4420', specialty: 'Automotive Cinema Specialist' }
          }
        },
        {
          id: 'conn_3',
          contactId: 'c_fallback_3',
          status: 'BLOCKED'
        }
      ];
      localStorage.setItem('flourish_connections', JSON.stringify(initialSeed));
      setLocalConnections(initialSeed);
    }
  }, [activeTab]);

  const handleSaveReply = (reviewId: string) => {
    const text = replyInput[reviewId]?.trim();
    if (!text) return;

    const updatedReviews = currentCreator.reviews.map(rev => {
      if (rev.id === reviewId) {
        return {
          ...rev,
          reply: text,
          replyDate: "May 24, 2026"
        };
      }
      return rev;
    });

    onUpdateCreator({
      ...currentCreator,
      reviews: updatedReviews
    });

    setReplyInput(prev => ({ ...prev, [reviewId]: '' }));
    setShowReplyForm(prev => ({ ...prev, [reviewId]: false }));
  };

  const handleDeleteReply = (reviewId: string) => {
    const updatedReviews = currentCreator.reviews.map(rev => {
      if (rev.id === reviewId) {
        const copy = { ...rev };
        delete copy.reply;
        delete copy.replyDate;
        return copy;
      }
      return rev;
    });

    onUpdateCreator({
      ...currentCreator,
      reviews: updatedReviews
    });
  };

  // News Updates State
  const [newsTitle, setNewsTitle] = useState('');
  const [newsContent, setNewsContent] = useState('');
  const [bulletinCommentDrafts, setBulletinCommentDrafts] = useState<Record<string, string>>({});

  const handleAddNews = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newsTitle.trim() || !newsContent.trim()) return;

    const newBulletin = {
      id: `news_${Date.now()}`,
      title: newsTitle.trim(),
      content: newsContent.trim(),
      date: "May 24, 2026",
      likes: 0,
      likedByUser: false,
      comments: []
    };

    const updatedNews = [newBulletin, ...(currentCreator.news || [])];
    onUpdateCreator({
      ...currentCreator,
      news: updatedNews
    });

    setNewsTitle('');
    setNewsContent('');
  };

  const handleLikePostSelf = (postId: string) => {
    const updatedNews = (currentCreator.news || []).map(post => {
      if (post.id !== postId) return post;
      const likedByUser = !post.likedByUser;
      const likes = (post.likes || 0) + (likedByUser ? 1 : -1);
      return { ...post, likedByUser, likes: likes >= 0 ? likes : 0 };
    });
    onUpdateCreator({ ...currentCreator, news: updatedNews });
  };

  const handleAddCommentSelf = (postId: string, commentText: string) => {
    if (!commentText.trim()) return;
    const newComment = {
      id: `comment_${Date.now()}`,
      author: currentCreator.name,
      text: commentText.trim(),
      date: 'Just now'
    };
    const updatedNews = (currentCreator.news || []).map(post => {
      if (post.id !== postId) return post;
      return {
        ...post,
        comments: [...(post.comments || []), newComment]
      };
    });
    onUpdateCreator({ ...currentCreator, news: updatedNews });
  };

  const handleDeleteNews = (newsId: string) => {
    const updatedNews = (currentCreator.news || []).filter(item => item.id !== newsId);
    onUpdateCreator({
      ...currentCreator,
      news: updatedNews
    });
  };

  // Custom Lead Generator state (handles "use this for other clients not just auto dealers")
  const [showCustomLeadForm, setShowCustomLeadForm] = useState(false);
  const [leadClientName, setLeadClientName] = useState('');
  const [leadClientEmail, setLeadClientEmail] = useState('');
  const [leadClientPhone, setLeadClientPhone] = useState('');
  const [leadClientService, setLeadClientService] = useState('');
  const [leadClientAmount, setLeadClientAmount] = useState(500);
  const [leadClientNotes, setLeadClientNotes] = useState('');
  const [leadClientSlot, setLeadClientSlot] = useState('Custom Date');

  // Contact profile popover state
  const [selectedContactData, setSelectedContactData] = useState<any | null>(null);
  const [isLoadingContact, setIsLoadingContact] = useState(false);

  // New slot calendar state
  const [newSlotInput, setNewSlotInput] = useState('');

  // Metric Drilldown Breakdown state
  const [activeMetricDetail, setActiveMetricDetail] = useState<'consultations' | 'pipeline' | 'secured' | null>(null);

  // Active creator's opportunities/bookings
  const creatorBookings = bookings.filter((b) => b.creatorId === currentCreator.id);

  // Financial intelligence computations
  const totalProjected = creatorBookings.reduce((sum, b) => sum + b.amount, 0);
  const totalEarned = creatorBookings
    .filter((b) => b.status === 'COMPLETED' || b.status === 'CONTRACT SIGNED')
    .reduce((sum, b) => sum + b.amount, 0);

  const activeConsultCount = creatorBookings.filter((b) => b.status === 'SCHEDULED').length;

  const handleCardClick = async (item: BookingOpportunity) => {
    setIsLoadingContact(true);
    try {
      if (!supabase) throw new Error("Supabase is not initialized");

      // 1. Try search in Supabase by email first
      const { data: searchByEmail } = await supabase
        .from('contacts')
        .select('*')
        .eq('email', item.email);

      let matched = searchByEmail?.[0];

      if (!matched && item.dealerName) {
        // Try by company
        const { data: searchByCompany } = await supabase
          .from('contacts')
          .select('*')
          .eq('company', item.dealerName);
        matched = searchByCompany?.[0];
      }

      if (!matched) {
        // 2. Create dynamic contact in Supabase to back this pipeline deal
        const names = item.dealerName.split(' ');
        const firstName = names[0] || 'Dealer';
        const lastName = names.slice(1).join(' ') || 'Partner';

        const payload = {
          tenant_id: tenantId,
          first_name: firstName,
          last_name: lastName,
          company: item.dealerName,
          email: item.email || `${firstName.toLowerCase()}@autodealer.com`,
          phone: item.phone || '',
          lead_type: 'CONTACT',
          executive_summary: item.notes || "Auto Dealership booking consultation proposal node."
        };

        const { data: newContact, error: createError } = await db.contacts.create(payload);
        if (createError) throw createError;

        const idToQuery = newContact?.id || newContact?.contact?.id || newContact?.raw?.id;
        if (idToQuery) {
          const { data: freshRecord } = await db.contacts.getOne(idToQuery);
          matched = freshRecord;
        } else {
          // fallback search
          const { data: refetch } = await supabase.from('contacts').select('*').eq('email', payload.email).maybeSingle();
          matched = refetch;
        }
      }

      if (matched) {
        const initials = `${matched.first_name?.[0] || ''}${matched.last_name?.[0] || ''}`.toUpperCase() || '??';
        setSelectedContactData({
          id: matched.id,
          name: `${matched.first_name || ''} ${matched.last_name || ''}`.trim(),
          email: matched.email || item.email,
          company: matched.company || item.dealerName,
          initials,
          phone: matched.phone || item.phone || 'N/A',
          jobTitle: matched.job_title || item.serviceName || 'N/A',
          address: matched.street_address ? `${matched.street_address}, ${matched.city}` : 'Location Unverified',
          raw: matched
        });
      } else {
        throw new Error("Unable to assert database handshake link.");
      }
    } catch (err) {
      console.warn("Real-time database integration error; triggering client sandbox context fallback:", err);
      const names = item.dealerName.split(' ');
      const initials = `${names[0]?.[0] || ''}${names[1]?.[0] || ''}`.toUpperCase() || 'DL';
      setSelectedContactData({
        id: item.id,
        name: item.dealerName,
        email: item.email,
        company: item.dealerName,
        initials,
        phone: item.phone || 'N/A',
        jobTitle: item.serviceName,
        address: 'Location Unverified',
        raw: {
          id: item.id,
          first_name: names[0] || 'Dealer',
          last_name: names.slice(1).join(' ') || 'Partner',
          email: item.email,
          phone: item.phone || 'N/A',
          company: item.dealerName,
          executive_summary: item.notes || "Sandbox automotive client opportunity."
        }
      });
    } finally {
      setIsLoadingContact(false);
    }
  };

  const handleAddCustomLead = (e: React.FormEvent) => {
    e.preventDefault();
    if (!leadClientName.trim() || !leadClientService.trim()) {
      alert("Please enter client name and specific service.");
      return;
    }

    const lead: BookingOpportunity = {
      id: `book_${Date.now()}`,
      creatorId: currentCreator.id,
      dealerName: leadClientName.trim(),
      email: leadClientEmail.trim() || "client@custommail.com",
      phone: leadClientPhone.trim(),
      slot: leadClientSlot.trim(),
      serviceName: leadClientService.trim(),
      amount: leadClientAmount,
      status: 'SCHEDULED',
      notes: leadClientNotes.trim(),
      dateCreated: new Date().toISOString().split('T')[0]
    };

    onAddBooking(lead);
    
    // reset
    setLeadClientName('');
    setLeadClientEmail('');
    setLeadClientPhone('');
    setLeadClientService('');
    setLeadClientNotes('');
    setLeadClientAmount(500);
    setShowCustomLeadForm(false);
  };

  const handleAddScheduleSlot = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSlotInput.trim() || currentCreator.schedule.includes(newSlotInput.trim())) return;

    const updated = {
      ...currentCreator,
      schedule: [...currentCreator.schedule, newSlotInput.trim()]
    };
    onUpdateCreator(updated);
    setNewSlotInput('');
  };

  const handleRemoveScheduleSlot = (slot: string) => {
    const updated = {
      ...currentCreator,
      schedule: currentCreator.schedule.filter(s => s !== slot)
    };
    onUpdateCreator(updated);
  };

  return (
    <div className="w-full space-y-6">
      
      {/* HEADER SECTION: Welcome Card */}
      <div className="bg-white rounded-[28px] border border-slate-100 p-6 flex flex-col md:flex-row justify-between items-start md:items-center gap-6 shadow-sm">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 bg-black rounded-2xl flex items-center justify-center text-white">
            <Briefcase className="w-6 h-6 text-amber-400" />
          </div>
          <div>
            <h2 className="text-xl font-black text-slate-900 tracking-tight leading-none mb-1">
              CREATIVE CRM PIPELINE
            </h2>
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 bg-indigo-500 rounded-full animate-ping"></span>
              Orchestrator: {currentCreator.name} | Active Profile Session
            </p>
          </div>
        </div>
      </div>

      {/* CORE VIEW TABS BAR */}
      <div className="bg-white border border-slate-100 p-1.5 rounded-2xl flex gap-1 shadow-sm overflow-x-auto no-scrollbar">
        {[
          { id: 'dealer_search', label: 'Dealer & Partner Search', icon: <Map className="w-4 h-4 text-emerald-500 fill-emerald-50/50" /> },
          { id: 'profile', label: 'Modify My Profile (Portfolio/Skills)', icon: <Camera className="w-4 h-4" /> },
          { id: 'reviews', label: 'Client Feedback Feed', icon: <MessageSquare className="w-4 h-4" /> },
          { id: 'news', label: 'Broadcast News Bulletins', icon: <Briefcase className="w-4 h-4 text-rose-500 fill-rose-50" /> }
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={`flex-1 py-3 px-4 rounded-xl text-[10px] font-black uppercase tracking-widest flex items-center justify-center gap-2 border transition-all ${
              activeTab === tab.id 
                ? 'bg-black text-white border-black shadow' 
                : 'bg-white text-slate-500 border-transparent hover:bg-slate-50'
            }`}
          >
            {tab.icon}
            {tab.label}
          </button>
        ))}
      </div>

      {/* CUSTOM DIRECT CRM LEAD DIALOGUE OVERLAY */}
      <AnimatePresence>
        {showCustomLeadForm && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white w-full max-w-md rounded-[32px] p-8 border border-slate-150 shadow-2xl space-y-6 text-left"
            >
              <div className="flex justify-between items-start">
                <div>
                  <h3 className="text-base font-black text-slate-900 tracking-tight leading-none mb-1">LOG CUSTOM GIG LEAD</h3>
                  <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">Non-Dealership Client Acquisition</p>
                </div>
                <button 
                  onClick={() => setShowCustomLeadForm(false)} 
                  className="p-1 px-1.5 bg-slate-50 rounded hover:bg-slate-100 text-slate-400 hover:text-black"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <form onSubmit={handleAddCustomLead} className="space-y-4">
                <div>
                  <label className="block text-[8.5px] font-black text-slate-400 uppercase mb-1">Corporate Client / Collector Name</label>
                  <input 
                    type="text" 
                    required 
                    placeholder="E.g., Barrett-Jackson Events"
                    value={leadClientName}
                    onChange={(e) => setLeadClientName(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-100 px-3 py-2.5 rounded-xl text-xs font-semibold focus:outline-none focus:ring-1 focus:ring-indigo-500"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[8.5px] font-black text-slate-400 uppercase mb-1">Specific Creative Service</label>
                    <input 
                      type="text" 
                      required 
                      placeholder="E.g., Collector Catalogue Photography"
                      value={leadClientService}
                      onChange={(e) => setLeadClientService(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-100 px-3 py-2.5 rounded-xl text-[11px] font-semibold focus:outline-none focus:ring-1 focus:ring-indigo-500"
                    />
                  </div>
                  <div>
                    <label className="block text-[8.5px] font-black text-slate-400 uppercase mb-1">Contract Value ($)</label>
                    <input 
                      type="number" 
                      required 
                      value={leadClientAmount}
                      onChange={(e) => setLeadClientAmount(parseInt(e.target.value) || 0)}
                      className="w-full bg-slate-50 border border-slate-100 px-3 py-2.5 rounded-xl text-xs font-semibold focus:outline-none focus:ring-1 focus:ring-indigo-500"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[8.5px] font-black text-slate-400 uppercase mb-1">Representative Email</label>
                    <input 
                      type="email" 
                      placeholder="media@bj.com"
                      value={leadClientEmail}
                      onChange={(e) => setLeadClientEmail(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-100 px-3 py-2 rounded-xl text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-[8.5px] font-black text-slate-400 uppercase mb-1">Contact Phone</label>
                    <input 
                      type="text" 
                      placeholder="214-555-0321"
                      value={leadClientPhone}
                      onChange={(e) => setLeadClientPhone(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-100 px-3 py-2 rounded-xl text-xs"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[8.5px] font-black text-slate-400 uppercase mb-1">Session Target / Date Info</label>
                  <input 
                    type="text" 
                    placeholder="Scheduled for late June classic lineup auction"
                    value={leadClientSlot}
                    onChange={(e) => setLeadClientSlot(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-100 px-3 py-2 rounded-xl text-xs font-semibold focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[8.5px] font-black text-slate-400 uppercase mb-1">Project Summary Notes</label>
                  <textarea 
                    rows={2} 
                    placeholder="Capture high dynamic range detail of Shelby catalog lists."
                    value={leadClientNotes}
                    onChange={(e) => setLeadClientNotes(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-100 px-3 py-2 rounded-xl text-xs font-semibold resize-none"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-black text-[10px] tracking-widest uppercase py-3 rounded-xl transition-all"
                >
                  Create Contract Booking Opportunity
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* RENDER DYNAMIC TAB VIEWS */}
      <div>
        
        {/* TAB 2: PORTFOLIO LISTING EDITOR */}
        {activeTab === 'profile' && (
          <div className="animate-in fade-in duration-300">
            <CreatorProfileEditor 
              currentCreator={currentCreator} 
              onUpdateCreator={onUpdateCreator} 
            />
          </div>
        )}

        {/* TAB 4: REVIEWS FEED */}
        {activeTab === 'reviews' && (
          <div className="bg-white rounded-[28px] border border-slate-100 p-8 text-left space-y-6 animate-in fade-in duration-300">
            <div>
              <h3 className="text-sm font-black text-slate-900 tracking-tight leading-none mb-1">DEALERSHIP TESTIMONY MANAGEMENT FEED</h3>
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Read active client satisfaction signals to benchmark Thorne neural matching metrics.</p>
            </div>

            <div className="space-y-4 max-w-4xl">
              {currentCreator.reviews.map((rev) => (
                <div key={rev.id} className="p-4 bg-slate-50 rounded-2xl border border-slate-100 space-y-3">
                  <div className="flex justify-between items-start">
                    <div>
                      <h4 className="font-black text-slate-900 text-xs">{rev.dealerName}</h4>
                      <p className="text-[9.5px] text-slate-400 font-bold">{rev.date}</p>
                    </div>
                    <div className="flex items-center gap-1 font-black text-slate-900 text-xs">
                      <Star className="w-4 h-4 text-amber-400 fill-amber-400" />
                      {rev.rating} / 5
                    </div>
                  </div>

                  <p className="text-xs text-slate-650 font-semibold italic bg-white p-3.5 rounded-xl border border-slate-100/60 pl-4 border-l-2 border-l-indigo-500">
                    "{rev.comment}"
                  </p>

                  {/* Reviews Reply & Replies UI block */}
                  {rev.reply ? (
                    <div className="ml-6 mt-3 bg-indigo-50/65 p-4 rounded-xl border border-indigo-100 flex flex-col gap-1 text-slate-800">
                      <div className="flex justify-between items-center text-[9.5px] uppercase font-black text-indigo-700">
                        <span>Your Official Response</span>
                        <span>{rev.replyDate || rev.date}</span>
                      </div>
                      <p className="text-xs font-semibold italic">"{rev.reply}"</p>
                      <button 
                        onClick={() => handleDeleteReply(rev.id)} 
                        className="text-[9.5px] text-rose-500 hover:text-rose-700 font-extrabold uppercase mt-2.5 self-start bg-rose-50 hover:bg-rose-100 px-2 py-1 rounded transition-colors"
                      >
                        Delete Response
                      </button>
                    </div>
                  ) : (
                    <div className="mt-2.5">
                      {!showReplyForm[rev.id] ? (
                        <button 
                          onClick={() => setShowReplyForm(prev => ({ ...prev, [rev.id]: true }))}
                          className="text-[9.5px] uppercase font-black tracking-widest text-indigo-600 hover:text-indigo-800 flex items-center gap-1.5 bg-indigo-50 hover:bg-indigo-100 px-3 py-1.5 rounded-lg transition-colors"
                        >
                          <MessageSquare className="w-3.5 h-3.5" /> Reply to this testimonial
                        </button>
                      ) : (
                        <div className="mt-3 bg-slate-100/50 p-4 rounded-xl border border-slate-200/50 space-y-2.5">
                          <textarea
                            placeholder="Type your official dealership response..."
                            value={replyInput[rev.id] || ''}
                            onChange={(e) => setReplyInput(prev => ({ ...prev, [rev.id]: e.target.value }))}
                            className="w-full bg-white border border-slate-200 p-2.5 rounded-xl text-xs font-medium focus:outline-none focus:ring-1 focus:ring-black leading-relaxed"
                            rows={2}
                          />
                          <div className="flex gap-2">
                            <button
                              onClick={() => handleSaveReply(rev.id)}
                              className="px-3.5 py-2 bg-indigo-605 bg-indigo-600 hover:bg-indigo-700 text-white font-black text-[9px] uppercase tracking-widest rounded-lg transition-all"
                            >
                              Post Response
                            </button>
                            <button
                              onClick={() => setShowReplyForm(prev => ({ ...prev, [rev.id]: false }))}
                              className="px-3.5 py-2 bg-slate-200 hover:bg-slate-300 text-slate-700 font-black text-[9px] uppercase tracking-widest rounded-lg transition-all"
                            >
                              Cancel
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* NEW TAB: BROADCAST NEWS BULLETINS */}
        {activeTab === 'news' && (
          <div className="bg-white rounded-[28px] border border-slate-100 p-8 text-left space-y-6 animate-in fade-in duration-300">
            <div>
              <h3 className="text-sm font-black text-slate-900 tracking-tight leading-none mb-1">BROADCAST LIVE NEWS BULLETINS & PRESS ALERTS</h3>
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Publish equipment upgrades, bundle discounts, slot openings & campaign announcements directly to your dealer dashboard profile.</p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              
              {/* Left Column: Create News Form */}
              <form onSubmit={handleAddNews} className="lg:col-span-5 bg-slate-50 p-6 rounded-3xl border border-slate-100 space-y-4">
                <h4 className="text-xs font-black text-slate-900 uppercase">Publish New News Bulletin</h4>
                
                <div>
                  <label className="block text-[8.5px] font-black text-slate-400 uppercase mb-1">Bulletin Title</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g., Memorial Day Special Packages are Live!"
                    value={newsTitle}
                    onChange={(e) => setNewsTitle(e.target.value)}
                    className="w-full bg-white border border-slate-200 px-3.5 py-2.5 rounded-xl text-xs font-semibold placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-black"
                  />
                </div>

                <div>
                  <label className="block text-[8.5px] font-black text-slate-400 uppercase mb-1">Content / Announcement details</label>
                  <textarea
                    required
                    placeholder="Provide full promotional details, dates, benefits, and special pricing here..."
                    value={newsContent}
                    onChange={(e) => setNewsContent(e.target.value)}
                    className="w-full bg-white border border-slate-200 px-3.5 py-2.5 rounded-xl text-xs font-medium placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-black leading-relaxed"
                    rows={4}
                  />
                </div>

                <button
                  type="submit"
                  className="w-full bg-slate-900 hover:bg-indigo-600 text-white font-black text-[10px] tracking-widest uppercase py-3 rounded-xl transition-all flex items-center justify-center gap-1.5"
                >
                  <Plus className="w-4 h-4" /> Broadcast news update
                </button>
              </form>

              {/* Right Column: Active Feed list */}
              <div className="lg:col-span-7 space-y-4">
                <h4 className="text-xs font-black text-slate-400 uppercase tracking-widest">Active Bulletins Channel Feed</h4>
                
                {(!currentCreator.news || currentCreator.news.length === 0) ? (
                  <div className="p-8 border border-dashed border-slate-200 rounded-[28px] text-center text-slate-400 text-xs font-bold">
                    No active news bulletins are broadcast yet. Draft one on the left to activate your profile news channel alerts.
                  </div>
                ) : (
                  <div className="space-y-4">
                    {currentCreator.news.map((item) => {
                      const commentsList = item.comments || [];
                      const likesCount = item.likes || 0;
                      const hasLiked = !!item.likedByUser;
                      
                      return (
                        <div 
                          key={item.id} 
                          className="bg-white border border-slate-150 rounded-[22px] overflow-hidden shadow-xs flex flex-col text-left transition-all hover:border-indigo-150"
                        >
                          {/* Social Header */}
                          <div className="p-4 flex items-center justify-between border-b border-slate-50">
                            <div className="flex items-center gap-3">
                              <div className="w-9 h-9 rounded-full bg-slate-900 flex items-center justify-center text-white font-black text-xs">
                                {currentCreator.name ? currentCreator.name.charAt(0) : 'v'}
                              </div>
                              <div>
                                <h5 className="text-[11px] font-black text-slate-900 uppercase tracking-tight leading-none flex items-center gap-1.5">
                                  {currentCreator.name}
                                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" title="Verified Broadcast Channel"></span>
                                </h5>
                                <span className="text-[9px] font-bold text-slate-400 block mt-1 uppercase tracking-wider">{item.date} • BULLETIN ALERT</span>
                              </div>
                            </div>
                            
                            <button
                              type="button"
                              onClick={() => handleDeleteNews(item.id)}
                              className="text-slate-350 hover:text-red-650 p-1.5 hover:bg-red-50 rounded-lg transition-colors"
                              title="Delete bulletin"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>

                          {/* Social Body */}
                          <div className="p-4 space-y-2">
                            <h4 className="text-xs font-black text-slate-900 leading-tight uppercase tracking-tight">{item.title}</h4>
                            <p className="text-[11.5px] text-slate-600 font-medium leading-relaxed">
                              {item.content}
                            </p>
                          </div>

                          {/* Interactive Row */}
                          <div className="px-4 py-2 bg-slate-50/50 border-t border-b border-slate-50 flex items-center gap-4 text-[10px] font-bold text-slate-500">
                            <button
                              type="button"
                              onClick={() => handleLikePostSelf(item.id)}
                              className={`flex items-center gap-1.5 py-1 px-2.5 rounded-lg transition-all ${
                                hasLiked 
                                  ? 'text-rose-600 bg-rose-50 font-black' 
                                  : 'hover:bg-slate-100 hover:text-slate-800'
                              }`}
                            >
                              <Heart className={`w-3.5 h-3.5 ${hasLiked ? 'fill-rose-500 stroke-rose-500 scale-110' : ''}`} />
                              <span>{likesCount} {likesCount === 1 ? 'Like' : 'Likes'}</span>
                            </button>

                            <div className="flex items-center gap-1.5 py-1 px-2.5">
                              <MessageSquare className="w-3.5 h-3.5" />
                              <span>{commentsList.length} {commentsList.length === 1 ? 'Comment' : 'Comments'}</span>
                            </div>
                          </div>

                          {/* Feed Comments List */}
                          <div className="p-4 bg-slate-50/20 space-y-3">
                            {commentsList.length > 0 && (
                              <div className="space-y-2.5 border-b border-slate-100/60 pb-3">
                                {commentsList.map((comment: any) => (
                                  <div key={comment.id} className="text-left bg-slate-50 p-2.5 rounded-xl border border-slate-100/40">
                                    <div className="flex justify-between items-center text-[9px] uppercase font-bold text-slate-400">
                                      <span className="font-extrabold text-slate-700">{comment.author}</span>
                                      <span>{comment.date}</span>
                                    </div>
                                    <p className="text-xs font-medium text-slate-650 mt-1 leading-relaxed">{comment.text}</p>
                                  </div>
                                ))}
                              </div>
                            )}

                            {/* Add comment quick input */}
                            <form 
                              onSubmit={(e) => {
                                e.preventDefault();
                                const txt = bulletinCommentDrafts[item.id] || '';
                                handleAddCommentSelf(item.id, txt);
                                setBulletinCommentDrafts(prev => ({ ...prev, [item.id]: '' }));
                              }}
                              className="flex gap-2"
                            >
                              <input 
                                type="text"
                                placeholder="Add a comment to this bulletin..."
                                value={bulletinCommentDrafts[item.id] || ''}
                                onChange={(e) => setBulletinCommentDrafts(prev => ({ ...prev, [item.id]: e.target.value }))}
                                className="flex-1 bg-white border border-slate-200 px-3 py-1.5 rounded-xl text-xs font-medium placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-slate-400"
                              />
                              <button 
                                type="submit"
                                className="px-3 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-[10px] font-black uppercase tracking-wider transition-colors shrink-0 flex items-center justify-center"
                              >
                                <Send className="w-3 h-3" />
                              </button>
                            </form>
                          </div>

                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

            </div>
          </div>
        )}

        {/* TAB: DEALER & PARTNER DIRECTORY SEARCH */}
        {activeTab === 'dealer_search' && (
          <div className="space-y-6 animate-in fade-in duration-300 pb-4">
            {toastMessage && (
              <div className="fixed top-4 right-4 z-50 bg-black text-white px-4 py-2.5 rounded-xl border border-slate-700 shadow-xl text-[10px] font-black uppercase tracking-widest flex items-center gap-2 animate-bounce">
                <Check className="w-3.5 h-3.5 text-emerald-400" />
                {toastMessage}
              </div>
            )}

            <div className="bg-white rounded-[28px] border border-slate-100 p-8 text-left space-y-6">
              <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-slate-100 pb-6">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="px-2 py-0.5 bg-emerald-50 text-emerald-700 rounded-full text-[8px] font-black uppercase tracking-wider border border-emerald-100">Verified Partner Intelligence</span>
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                  </div>
                  <h3 className="text-base font-black text-slate-900 tracking-tight leading-none mb-1">DEALER & PEER PARTNERSHIP NETWORK</h3>
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest leading-relaxed">
                    Search official human-verified dealerships of Flourish Agency Systems or discover peer media vendors to collaborate.
                  </p>
                </div>

                {/* Sub Tab Switcher */}
                <div className="flex bg-slate-100 p-1 rounded-2xl border border-slate-200 self-stretch md:self-auto">
                  <button
                    onClick={() => { setDirSubTab('dealers'); setSelectedGeoId(null); }}
                    className={`flex-1 md:flex-none px-4 py-2.5 rounded-xl text-[9px] font-black uppercase tracking-widest transition-all leading-none flex items-center justify-center gap-1.5 ${
                      dirSubTab === 'dealers'
                        ? 'bg-black text-white shadow-sm'
                        : 'text-slate-500 hover:text-slate-900'
                    }`}
                  >
                    <Building className="w-3.5 h-3.5" />
                    Verified Dealerships
                  </button>
                  <button
                    onClick={() => { setDirSubTab('vendors'); setSelectedGeoId(null); }}
                    className={`flex-1 md:flex-none px-4 py-2.5 rounded-xl text-[9px] font-black uppercase tracking-widest transition-all leading-none flex items-center justify-center gap-1.5 ${
                      dirSubTab === 'vendors'
                        ? 'bg-black text-white shadow-sm'
                        : 'text-slate-500 hover:text-slate-900'
                    }`}
                  >
                    <User className="w-3.5 h-3.5" />
                    Peer Vendors & Contacts
                  </button>
                </div>
              </div>

              {/* SEARCH & FILTER CONTROLS */}
              <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
                <div className="md:col-span-8 relative">
                  <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
                  <input
                    type="text"
                    placeholder={dirSubTab === 'dealers' ? "Search dealership database by brand, GM contact, city..." : "Search peer vendors by name, creative media skills, location..."}
                    value={dirSearchQuery}
                    onChange={(e) => setDirSearchQuery(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200/80 rounded-2xl pl-12 pr-4 py-3.5 text-[11px] font-bold text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-black transition-colors focus:ring-0"
                  />
                  {dirSearchQuery && (
                    <button onClick={() => setDirSearchQuery('')} className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-black">
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>

                <div className="md:col-span-4 relative select-wrapper">
                  <select
                    value={dirRegion}
                    onChange={(e) => setDirRegion(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200/80 rounded-2xl px-4 py-3.5 text-[11px] font-black uppercase tracking-widest text-slate-700 focus:outline-none focus:border-black cursor-pointer"
                  >
                    <option value="ALL">All Regions (Texas)</option>
                    <option value="Austin">Austin Hub</option>
                    <option value="Dallas">Dallas Hub</option>
                    <option value="Houston">Houston Hub</option>
                    <option value="San Antonio">San Antonio Hub</option>
                  </select>
                </div>
              </div>

              {/* HIGH FIDELITY INTERACTIVE MAPPING NODE */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 pt-2">
                           {/* High Fidelity OpenStreetMap Leaflet Panel */}
                <div className="lg:col-span-5 bg-white border border-slate-200 rounded-[28px] overflow-hidden p-0 relative flex flex-col min-h-[420px] shadow-sm">
                  {/* Compass HUD */}
                  <div className="absolute top-4 left-4 z-[1000] pointer-events-none flex flex-col gap-0.5 bg-slate-900/80 backdrop-blur-xs p-2.5 rounded-lg border border-slate-800">
                    <span className="font-mono text-[7px] text-slate-300 font-bold uppercase tracking-widest">MAP RANGE: TEXAS REGIONAL NETWORK</span>
                    <span className="font-mono text-[6px] text-emerald-400 font-bold tracking-widest animate-pulse">● PUBLIC OPT-IN DIRECTORY LIVE</span>
                  </div>

                  {/* Leaflet Map Workspace */}
                  <div className="w-full h-full flex-1 relative min-h-[350px]">
                    <MapContainer 
                      center={[31.1060, -97.6475]} 
                      zoom={6} 
                      style={{ height: '100%', width: '100%', minHeight: '380px' }}
                      scrollWheelZoom={true}
                    >
                      <TileLayer
                        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                      />
                      
                      {dirSubTab === 'dealers' ? (
                        VERIFIED_DEALERSHIPS
                          .filter(d => dirRegion === 'ALL' || d.baseLocation.includes(dirRegion))
                          .filter(d => {
                            const query = dirSearchQuery.toLowerCase();
                            return d.dealershipName.toLowerCase().includes(query) ||
                                   d.contactName.toLowerCase().includes(query) ||
                                   d.brandFocus.toLowerCase().includes(query) ||
                                   d.baseLocation.toLowerCase().includes(query);
                          })
                          .filter(d => d.optInToPublic !== false) // Only show opted-in dealers!
                          .map((d) => (
                            <Marker 
                              key={d.id} 
                              position={[d.coordinates.lat, d.coordinates.lng]}
                              eventHandlers={{
                                click: () => {
                                  setSelectedGeoId(d.id);
                                }
                              }}
                            >
                              <Popup>
                                <div className="p-2 min-w-[200px] text-slate-800 font-sans">
                                  <div className="flex items-center gap-1.5 mb-1">
                                    <span className="px-1.5 py-0.5 bg-emerald-50 text-emerald-700 text-[8px] font-black rounded border border-emerald-200">
                                      {d.status}
                                    </span>
                                    <span className="text-[7px] text-slate-400 font-bold uppercase">Opted-In</span>
                                  </div>
                                  <h4 className="text-xs font-black text-slate-900 leading-tight uppercase mb-1">{d.dealershipName}</h4>
                                  <div className="text-[10px] text-slate-600 font-semibold space-y-0.5">
                                    <p>👔 Contact: <strong className="text-slate-800">{d.contactName} ({d.contactTitle})</strong></p>
                                    <p>📍 Location: {d.baseLocation}</p>
                                    <p>🚗 Brands: {d.brandFocus}</p>
                                    <p>📞 Phone: {d.phone}</p>
                                  </div>
                                </div>
                              </Popup>
                            </Marker>
                          ))
                      ) : (
                        creators
                          .filter(c => dirRegion === 'ALL' || c.baseLocation.includes(dirRegion))
                          .filter(c => {
                            const query = dirSearchQuery.toLowerCase();
                            return c.name.toLowerCase().includes(query) ||
                                   c.specialty.toLowerCase().includes(query) ||
                                   c.skills.some(s => s.toLowerCase().includes(query)) ||
                                   c.baseLocation.toLowerCase().includes(query);
                          })
                          .map((c) => {
                            const cCoords = c.coordinates || { lat: 30.2672, lng: -97.7431 };
                            return (
                              <Marker 
                                key={c.id} 
                                position={[cCoords.lat, cCoords.lng]}
                                eventHandlers={{
                                  click: () => {
                                    setSelectedGeoId(c.id);
                                  }
                                }}
                              >
                                <Popup>
                                  <div className="p-2 min-w-[180px] text-slate-800 font-sans">
                                    <div className="flex items-center justify-between gap-1.5 mb-1.5">
                                      <span className="px-1.5 py-0.5 bg-indigo-50 text-indigo-700 text-[8px] font-black rounded border border-indigo-200 uppercase">
                                        {c.specialty}
                                      </span>
                                      <span className="text-[9px] font-black text-amber-500">★ {c.rating}</span>
                                    </div>
                                    <h4 className="text-xs font-black text-slate-900 leading-tight mb-1">{c.name}</h4>
                                    <p className="text-[9.5px] text-slate-500 leading-normal mb-1">{c.about.slice(0, 80)}...</p>
                                    <p className="text-[8.5px] text-slate-400 font-bold uppercase tracking-wider">📍 {c.baseLocation}</p>
                                  </div>
                                </Popup>
                              </Marker>
                            );
                          })
                      )}
                    </MapContainer>
                  </div>

                  {/* Map Legend */}
                  <div className="border-t border-slate-100 p-4 bg-slate-50 flex items-center justify-between font-mono text-[7px] text-slate-500 font-bold tracking-widest rounded-b-[28px]">
                    <div className="flex items-center gap-3">
                      <div className="flex items-center gap-1.5">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                        <span>Verified Dealership Partner</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <span className="w-1.5 h-1.5 rounded-full bg-indigo-500"></span>
                        <span>Peer Service Vendor</span>
                      </div>
                    </div>
                    <span>COOR_REF: WGS-84</span>
                  </div>
                </div>

                {/* Directory Content List */}
                <div className="lg:col-span-7 space-y-4 max-h-[460px] overflow-y-auto pr-1">
                  {dirSubTab === 'dealers' ? (
                    (() => {
                      const filtered = VERIFIED_DEALERSHIPS
                        .filter(d => dirRegion === 'ALL' || d.baseLocation.includes(dirRegion))
                        .filter(d => {
                          const query = dirSearchQuery.toLowerCase();
                          return d.dealershipName.toLowerCase().includes(query) ||
                                 d.contactName.toLowerCase().includes(query) ||
                                 d.brandFocus.toLowerCase().includes(query) ||
                                 d.baseLocation.toLowerCase().includes(query);
                        });

                      if (filtered.length === 0) {
                        return (
                          <div className="bg-slate-50 border border-dashed border-slate-200 rounded-2xl p-12 text-center">
                            <Building className="w-8 h-8 text-slate-300 mx-auto mb-3" />
                            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">No matching dealerships found</p>
                            <p className="text-[9px] font-bold text-slate-450 mt-1 uppercase">Try refining your search keyword or region filter</p>
                          </div>
                        );
                      }

                      return filtered.map((d) => {
                        const isSelected = selectedGeoId === d.id;
                        return (
                          <div
                            key={d.id}
                            onMouseEnter={() => setHoveredGeoId(d.id)}
                            onMouseLeave={() => setHoveredGeoId(null)}
                            className={`p-5 rounded-2xl border transition-all text-left flex flex-col justify-between gap-4 ${
                              isSelected
                                ? 'bg-amber-50/50 border-amber-300 shadow-md ring-1 ring-amber-300'
                                : 'bg-white border-slate-100 hover:border-slate-200 hover:shadow-xs'
                            }`}
                          >
                            <div className="flex justify-between items-start">
                              <div className="space-y-1">
                                <div className="flex items-center gap-2">
                                  <h4 className="text-xs font-black text-slate-900 leading-none">{d.dealershipName}</h4>
                                  <span className={`px-2 py-0.5 rounded-full text-[7px] font-black uppercase tracking-wider border ${
                                    d.status === 'Key Account' 
                                      ? 'bg-rose-50 border-rose-100 text-rose-700 font-extrabold' 
                                      : 'bg-indigo-50 border-indigo-100 text-indigo-700 font-extrabold'
                                  }`}>
                                    {d.status}
                                  </span>
                                </div>
                                <p className="text-[9px] font-semibold text-slate-400 flex items-center gap-1">
                                  <MapPin className="w-3 h-3 text-slate-350" />
                                  {d.baseLocation}
                                </p>
                              </div>
                              <span className="text-[8px] font-bold text-slate-400 uppercase tracking-widest">Verified: {d.verifiedDate}</span>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 border-t border-slate-100/80 pt-4">
                              <div className="space-y-1">
                                <span className="text-[8px] font-bold text-slate-400 uppercase tracking-widest block font-mono">Official Contact</span>
                                <div className="flex items-center gap-1.5">
                                  <User className="w-3.5 h-3.5 text-slate-500" />
                                  <div>
                                    <p className="text-[10px] font-bold text-slate-900 leading-none">{d.contactName}</p>
                                    <p className="text-[8px] font-medium text-slate-450 mt-0.5">{d.contactTitle}</p>
                                  </div>
                                </div>
                              </div>

                              <div className="space-y-1">
                                <span className="text-[8px] font-bold text-slate-400 uppercase tracking-widest block font-mono">Brand Focus</span>
                                <div className="flex items-center gap-1.5">
                                  <Award className="w-3.5 h-3.5 text-slate-500 font-bold animate-pulse" />
                                  <p className="text-[10px] font-extrabold text-slate-800 leading-none uppercase">{d.brandFocus}</p>
                                </div>
                              </div>
                            </div>

                            <div className="border-t border-slate-100/80 pt-4 flex flex-wrap justify-between items-center gap-2">
                              <div className="flex items-center gap-3">
                                <button
                                  onClick={() => handleCopyText(d.email, `mail_${d.id}`)}
                                  className="px-3 py-1.5 bg-slate-50 hover:bg-slate-100 active:bg-slate-200 border border-slate-200/50 rounded-xl text-[9px] font-bold text-slate-600 transition-colors flex items-center gap-1.5 font-mono"
                                >
                                  {copiedId === `mail_${d.id}` ? <Check className="w-3 h-3 text-emerald-500" /> : <Mail className="w-3 h-3 text-slate-400" />}
                                  {d.email}
                                </button>
                                <button
                                  onClick={() => handleCopyText(d.phone, `tel_${d.id}`)}
                                  className="px-3 py-1.5 bg-slate-50 hover:bg-slate-100 active:bg-slate-200 border border-slate-200/50 rounded-xl text-[9px] font-bold text-slate-600 transition-colors flex items-center gap-1.5 font-mono"
                                >
                                  {copiedId === `tel_${d.id}` ? <Check className="w-3 h-3 text-emerald-500" /> : <Phone className="w-3 h-3 text-slate-400" />}
                                  {d.phone}
                                </button>
                              </div>

                              {(() => {
                                const dConn = localConnections.find(c => 
                                  c.contactId === d.id || 
                                  c.contactId === `c_fallback_${d.id.replace('dealer_', '')}`
                                );

                                return (
                                  <div className="w-full border-t border-dashed border-zinc-200 pt-3.5 mt-1 pb-1 font-mono text-[9px] uppercase tracking-widest text-left flex flex-col gap-2 shrink-0">
                                    <div className="flex justify-between items-center bg-zinc-50 p-2 border border-zinc-200">
                                      <span className="font-extrabold text-zinc-500">🔗 THORNE PARTNERSHIP:</span>
                                      <span className={`text-[8px] font-black px-1.5 py-0.5 border ${
                                        !dConn 
                                          ? 'bg-white border-zinc-200 text-zinc-450' 
                                          : dConn.status === 'CONNECTED' 
                                          ? 'bg-zinc-950 border-zinc-950 text-white' 
                                          : dConn.status === 'PENDING' 
                                          ? 'bg-amber-50 border-amber-200 text-amber-700 animate-pulse' 
                                          : 'bg-rose-50 border-rose-250 text-rose-700'
                                      }`}>
                                        {!dConn ? 'UNESTABLISHED' : dConn.status === 'BLOCKED' ? 'BLOCKED' : dConn.status}
                                      </span>
                                    </div>

                                    {!dConn ? (
                                      <button
                                        onClick={() => {
                                          const targetVal = `c_fallback_${d.id.replace('dealer_', '')}`;
                                          const fresh = {
                                            id: `conn_${Date.now()}`,
                                            contactId: targetVal,
                                            status: 'PENDING' as const
                                          };
                                          const updated = [...localConnections, fresh];
                                          localStorage.setItem('flourish_connections', JSON.stringify(updated));
                                          setLocalConnections(updated);
                                        }}
                                        className="w-full py-1.5 bg-black uppercase tracking-widest text-[8px] font-black text-white hover:bg-zinc-800 rounded-none border border-black"
                                      >
                                        🤝 Request Handshake Connection
                                      </button>
                                    ) : dConn.status === 'PENDING' ? (
                                      <div className="flex flex-col gap-1 w-full">
                                        <button
                                          onClick={() => {
                                            const targetVal = `c_fallback_${d.id.replace('dealer_', '')}`;
                                            const updated = localConnections.map(c => 
                                              c.contactId === targetVal ? { ...c, status: 'CONNECTED' as const } : c
                                            );
                                            localStorage.setItem('flourish_connections', JSON.stringify(updated));
                                            setLocalConnections(updated);

                                            // Auto systems sync exchange system chat log
                                            const sysExchange = {
                                              id: `ex_${Date.now()}`,
                                              contact_id: targetVal,
                                              channel: 'SMS',
                                              direction: 'INBOUND',
                                              body: `🤝 Partnership Handshake Verified! Verified Contact Information Exchanged:

• Creator Brand: ${currentCreator.name}
• Specialty: ${currentCreator.specialty}
• Contact Email: ${currentCreator.email || 'media@riverafilms.com'}
• Business Phone: ${currentCreator.phone || '(512) 555-4420'}
————————————————————————————————
• Dealership: ${d.dealershipName}
• Lead Contact: ${d.contactName} (${d.contactTitle})
• Sync Email: ${d.email}
• Mobile Line: ${d.phone}
————————————————————————————————
Direct Messaging tunnel unlocked. Interactive billing & assets active.`,
                                              created_at: new Date().toISOString()
                                           };
                                           const localSaved = localStorage.getItem(`chat_fallback_${targetVal}`);
                                           const parsed = localSaved ? JSON.parse(localSaved) : [];
                                           localStorage.setItem(`chat_fallback_${targetVal}`, JSON.stringify([...parsed, sysExchange]));
                                         }}
                                         className="w-full py-1.5 bg-zinc-900 font-black uppercase tracking-widest text-[8px] text-white hover:bg-black rounded-none border border-black"
                                       >
                                         ⏱️ Simulate GM Confirming Partnership Request
                                       </button>
                                       <button
                                         onClick={() => {
                                           const targetVal = `c_fallback_${d.id.replace('dealer_', '')}`;
                                           const filtered = localConnections.filter(c => c.contactId !== targetVal);
                                           localStorage.setItem('flourish_connections', JSON.stringify(filtered));
                                           setLocalConnections(filtered);
                                         }}
                                         className="w-full py-1 bg-transparent border border-zinc-200 hover:border-black text-black font-black text-[8px] rounded-none mt-0.5"
                                       >
                                         REVOKE HANDSHAKE REQUEST
                                       </button>
                                     </div>
                                   ) : dConn.status === 'CONNECTED' ? (
                                     <div className="flex gap-2 justify-between items-center w-full my-1">
                                       <span className="text-[7.5px] text-emerald-800 font-extrabold">✓ DIRECT VERIFIED TUNNEL OPEN</span>
                                       <button
                                         onClick={() => {
                                           const targetVal = `c_fallback_${d.id.replace('dealer_', '')}`;
                                           const updated = localConnections.map(c => 
                                             c.contactId === targetVal ? { ...c, status: 'BLOCKED' as const } : c
                                           );
                                           localStorage.setItem('flourish_connections', JSON.stringify(updated));
                                           setLocalConnections(updated);
                                         }}
                                         className="px-2 py-0.5 border border-zinc-200 hover:border-red-600 hover:bg-rose-50 hover:text-red-700 transition-colors text-[7.5px] font-black rounded-none"
                                       >
                                         🚫 BLOCK LINK
                                       </button>
                                     </div>
                                   ) : (
                                     <div className="flex gap-2 justify-between items-center w-full my-1">
                                       <span className="text-[7.5px] text-rose-700 font-extrabold">🚫 THIS NODE DISARMED / BLOCKED</span>
                                       <button
                                         onClick={() => {
                                           const targetVal = `c_fallback_${d.id.replace('dealer_', '')}`;
                                           const updated = localConnections.map(c => 
                                             c.contactId === targetVal ? { ...c, status: 'CONNECTED' as const } : c
                                           );
                                           localStorage.setItem('flourish_connections', JSON.stringify(updated));
                                           setLocalConnections(updated);
                                         }}
                                         className="px-2 py-0.5 bg-black text-white hover:bg-zinc-800 transition-colors text-[7.5px] font-black rounded-none"
                                       >
                                         🔓 UNBLOCK
                                       </button>
                                     </div>
                                   )}
                                 </div>
                               );
                             })()}

                              <button
                                onClick={() => setSelectedGeoId(isSelected ? null : d.id)}
                                className="text-[9px] font-black uppercase tracking-widest text-emerald-600 hover:text-emerald-750 transition-colors flex items-center gap-0.5"
                              >
                                {isSelected ? 'Deselect GPS Trace' : 'Trace on GPS Map'}
                                <ChevronRight className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        );
                      });
                    })()
                  ) : (
                    (() => {
                      const filtered = creators
                        .filter(c => dirRegion === 'ALL' || c.baseLocation.includes(dirRegion))
                        .filter(c => {
                          const query = dirSearchQuery.toLowerCase();
                          return c.name.toLowerCase().includes(query) ||
                                 c.specialty.toLowerCase().includes(query) ||
                                 c.skills.some(s => s.toLowerCase().includes(query)) ||
                                 c.baseLocation.toLowerCase().includes(query);
                        });

                      if (filtered.length === 0) {
                        return (
                          <div className="bg-slate-50 border border-dashed border-slate-200 rounded-2xl p-12 text-center">
                            <User className="w-8 h-8 text-slate-300 mx-auto mb-3" />
                            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">No matching peer vendors found</p>
                            <p className="text-[9px] font-bold text-slate-450 mt-1 uppercase">Try adjusting your keyword or city filter</p>
                          </div>
                        );
                      }

                      return filtered.map((c) => {
                        const isSelected = selectedGeoId === c.id;
                        return (
                          <div
                            key={c.id}
                            onMouseEnter={() => setHoveredGeoId(c.id)}
                            onMouseLeave={() => setHoveredGeoId(null)}
                            className={`p-5 rounded-2xl border transition-all text-left flex flex-col justify-between gap-4 ${
                              isSelected
                                ? 'bg-indigo-50/50 border-indigo-300 shadow-md ring-1 ring-indigo-300'
                                : 'bg-white border-slate-100 hover:border-slate-200 hover:shadow-xs'
                            }`}
                          >
                            <div className="flex justify-between items-start">
                              <div className="flex items-center gap-3">
                                <img
                                  src={c.avatarUrl}
                                  alt={c.name}
                                  className="w-10 h-10 rounded-full border border-slate-100 object-cover"
                                  referrerPolicy="no-referrer"
                                />
                                <div className="space-y-0.5">
                                  <div className="flex items-center gap-2">
                                    <h4 className="text-xs font-black text-slate-900 leading-none">{c.name}</h4>
                                    <span className="px-1.5 py-0.5 bg-indigo-50 text-indigo-700 rounded-full text-[7.5px] font-black uppercase tracking-wider border border-indigo-150">
                                      {c.vendorType || 'Creative'}
                                    </span>
                                  </div>
                                  <p className="text-[9px] font-bold text-indigo-600 leading-none">{c.specialty}</p>
                                </div>
                              </div>
                              <div className="text-right flex flex-col justify-between h-10">
                                <span className="text-[8px] font-bold text-slate-400 uppercase tracking-widest block font-mono">Base Hub: {c.baseLocation}</span>
                                <span className="text-[9px] font-extrabold text-slate-900 tracking-tight block">Rating: ★{c.rating}</span>
                              </div>
                            </div>

                            <div className="flex flex-wrap gap-1.5 pt-1">
                              {c.skills.slice(0, 4).map((skill, index) => (
                                <span key={index} className="px-2 py-0.5 bg-slate-100 border border-slate-200/50 rounded-lg text-[7.5px] font-bold text-slate-600 uppercase tracking-wider">
                                  {skill}
                                </span>
                              ))}
                              {c.skills.length > 4 && (
                                <span className="px-2 py-0.5 bg-slate-50 text-slate-400 font-semibold text-[7.5px] rounded-lg">+{c.skills.length - 4} More</span>
                              )}
                            </div>

                            <p className="text-[10px] text-slate-500 font-medium leading-relaxed italic border-l-2 border-indigo-500 pl-3">
                              "{c.about}"
                            </p>

                            <div className="border-t border-slate-100/80 pt-4 flex flex-wrap justify-between items-center gap-2">
                              <div className="flex items-center gap-3">
                                <button
                                  onClick={() => handleCopyText(`${c.name.toLowerCase().replace(/\s+/g, '')}@flourish-partner.com`, `mail_${c.id}`)}
                                  className="px-3 py-1.5 bg-slate-50 hover:bg-slate-100 active:bg-slate-200 border border-slate-200/50 rounded-xl text-[9px] font-bold text-slate-600 transition-colors flex items-center gap-1.5 font-mono"
                                >
                                  {copiedId === `mail_${c.id}` ? <Check className="w-3 h-3 text-emerald-400" /> : <Mail className="w-3 h-3 text-slate-400" />}
                                  {c.name.split(' ')[0].toLowerCase()}@flourish-partner.com
                                </button>
                              </div>

                              <button
                                onClick={() => setSelectedGeoId(isSelected ? null : c.id)}
                                className="text-[9px] font-black uppercase tracking-widest text-indigo-650 hover:text-indigo-750 transition-colors flex items-center gap-0.5"
                              >
                                {isSelected ? 'Deselect GPS Trace' : 'Trace on GPS Map'}
                                <ChevronRight className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        );
                      });
                    })()
                  )}
                </div>

              </div>

            </div>
          </div>
        )}

      </div>

      {/* Loading Indicator for Contact handshakes */}
      {isLoadingContact && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white p-8 rounded-[32px] border border-slate-100 shadow-2xl flex flex-col items-center">
            <div className="w-10 h-10 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin mb-4"></div>
            <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 animate-pulse">Syncing Contact Profile Node...</p>
          </div>
        </div>
      )}

      {/* Detailed Contact Profile LeadIntelligencePopup */}
      {selectedContactData && (
        <LeadIntelligencePopup 
          contact={selectedContactData}
          initialTab="PROFILE"
          onClose={() => setSelectedContactData(null)}
          onBack={() => setSelectedContactData(null)}
        />
      )}

      {/* Metric Drilldown Breakdown Modal Overlay */}
      <AnimatePresence>
        {activeMetricDetail && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-40 bg-slate-900/40 backdrop-blur-md flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ scale: 0.95, y: 15 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: 15 }}
              className="bg-white w-full max-w-4xl max-h-[85vh] rounded-[24px] border-[3px] border-black shadow-[12px_12px_0px_0px_rgba(0,0,0,1)] overflow-hidden flex flex-col text-slate-800"
            >
              <div className="bg-black text-white px-6 py-4 flex justify-between items-center shrink-0">
                <div className="flex items-center gap-2">
                  <BarChart2 className="w-5 h-5 text-indigo-400" />
                  <h2 className="text-xs font-black uppercase tracking-[0.2em] text-white">
                    {activeMetricDetail === 'consultations' && "Booked Consultations Logs"}
                    {activeMetricDetail === 'pipeline' && "Interactive Pipeline Breakdown"}
                    {activeMetricDetail === 'secured' && "Secured Revenue Ledger"}
                  </h2>
                </div>
                <button
                  onClick={() => setActiveMetricDetail(null)}
                  className="p-1 hover:bg-zinc-800 transition-colors rounded-lg text-white/70 hover:text-white"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="p-6 md:p-8 flex-1 overflow-y-auto">
                <div className="mb-6 flex justify-between items-center pb-4 border-b border-slate-150">
                  <div>
                    <h3 className="text-lg font-black text-slate-800">
                      {activeMetricDetail === 'consultations' && "Brand Consultations Details"}
                      {activeMetricDetail === 'pipeline' && "Project Opportunities Timeline"}
                      {activeMetricDetail === 'secured' && "Secured Contracts & Invoiced Capital"}
                    </h3>
                    <p className="text-xs text-slate-500 font-semibold mt-1">
                      {activeMetricDetail === 'consultations' && "A comprehensive breakdown of all prospective corporate dealer consult meetings."}
                      {activeMetricDetail === 'pipeline' && "Active project structures, contract proposal files, and target amounts."}
                      {activeMetricDetail === 'secured' && "Closed-won business listings. Click any card to drill down into historical media assets."}
                    </p>
                  </div>
                  <div className="bg-indigo-50 border border-indigo-100 px-4 py-2 rounded-xl text-center shrink-0">
                    <span className="text-[10px] uppercase font-black tracking-widest text-indigo-750 block">Count</span>
                    <p className="text-xl font-black text-slate-900 leading-none mt-1">
                      {activeMetricDetail === 'consultations' && creatorBookings.filter(b => b.status === 'SCHEDULED').length}
                      {activeMetricDetail === 'pipeline' && creatorBookings.filter(b => ['PROPOSAL SENT', 'CONTRACT SIGNED', 'SCHEDULED'].includes(b.status)).length}
                      {activeMetricDetail === 'secured' && creatorBookings.filter(b => ['COMPLETED', 'CONTRACT SIGNED'].includes(b.status)).length}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {(() => {
                    const filteredBookings = creatorBookings.filter(b => {
                      if (activeMetricDetail === 'consultations') {
                        return b.status === "SCHEDULED";
                      } else if (activeMetricDetail === 'pipeline') {
                        return ["PROPOSAL SENT", "CONTRACT SIGNED", "SCHEDULED"].includes(b.status);
                      } else {
                        return ["COMPLETED", "CONTRACT SIGNED"].includes(b.status);
                      }
                    });

                    if (filteredBookings.length === 0) {
                      return (
                        <div className="col-span-2 text-center py-12 bg-slate-50 border-2 border-dashed border-slate-205 rounded-2xl">
                          <p className="text-xs font-black text-slate-400 uppercase tracking-widest">No matching activities found for this node.</p>
                        </div>
                      );
                    }

                    return filteredBookings.map((b) => {
                      const displayInitials = b.dealerName.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase();
                      return (
                        <div
                          key={b.id}
                          onClick={() => {
                            setActiveMetricDetail(null);
                            handleCardClick(b);
                          }}
                          className="bg-white p-5 border-2 border-slate-200 hover:border-black rounded-2xl cursor-pointer shadow-sm hover:shadow-md transition-all text-left flex flex-col justify-between group active:scale-[0.99] relative overflow-hidden"
                        >
                          <div>
                            <div className="flex justify-between items-start gap-2 mb-3">
                              <div className="flex items-center gap-2">
                                <div className="w-8 h-8 rounded-xl bg-slate-150 text-slate-800 font-extrabold text-xs flex items-center justify-center">
                                  {displayInitials}
                                </div>
                                <div className="min-w-0 flex-1">
                                  <h4 className="text-xs font-black text-slate-800 line-clamp-1">{b.dealerName}</h4>
                                  <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest truncate">{b.email}</p>
                                </div>
                              </div>
                              <span className={`text-[8.5px] font-black px-2 py-1 rounded-lg uppercase tracking-wider shrink-0 ${
                                b.status === 'COMPLETED' ? 'bg-emerald-50 text-emerald-700 border border-emerald-100' :
                                b.status === 'CONTRACT SIGNED' ? 'bg-indigo-50 text-indigo-700 border border-indigo-100' :
                                b.status === 'PROPOSAL SENT' ? 'bg-amber-50 text-amber-700 border border-amber-100' :
                                'bg-slate-55 text-slate-650 border border-slate-100'
                              }`}>
                                {b.status}
                              </span>
                            </div>

                            <div className="space-y-2 mt-4 pb-4 border-b border-slate-100">
                              <div className="flex items-center gap-2 text-slate-650">
                                <Briefcase className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                                <span className="text-[11px] font-bold text-slate-700 line-clamp-1">{b.serviceName}</span>
                              </div>
                              <div className="flex items-center gap-2 text-slate-500">
                                <Calendar className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                                <span className="text-[10px] font-bold block">{b.slot}</span>
                              </div>
                              {b.notes && (
                                <p className="text-[10px] text-slate-400 line-clamp-2 mt-1 leading-relaxed bg-slate-50 p-2.5 rounded-lg border border-slate-100/50">
                                  {b.notes}
                                </p>
                              )}
                            </div>
                          </div>

                          <div className="flex justify-between items-center mt-3 pt-1">
                            <span className="text-[10px] font-extrabold text-slate-500 uppercase tracking-wider">Estimated Yield:</span>
                            <span className="text-sm font-black text-slate-850">
                              ${b.amount}
                            </span>
                          </div>

                          <div className="flex justify-between items-center mt-2.5 pt-2 border-t border-slate-100/60">
                            <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Stage Control:</span>
                            {b.status !== 'COMPLETED' ? (
                              <button 
                                onClick={(e) => {
                                  e.stopPropagation();
                                  let nextStatus: BookingOpportunity['status'] = 'SCHEDULED';
                                  if (b.status === 'SCHEDULED') nextStatus = 'PROPOSAL SENT';
                                  else if (b.status === 'PROPOSAL SENT') nextStatus = 'CONTRACT SIGNED';
                                  else if (b.status === 'CONTRACT SIGNED') nextStatus = 'COMPLETED';
                                  onUpdateBookingStatus(b.id, nextStatus);
                                }}
                                className="px-2.5 py-1.5 bg-indigo-600 hover:bg-slate-900 border border-transparent shadow-xs text-white font-extrabold text-[8px] uppercase tracking-wider rounded-lg flex items-center gap-1 transition-all"
                              >
                                <span>Advance</span>
                                <ArrowRight className="w-2.5 h-2.5" />
                              </button>
                            ) : (
                              <span className="text-[8px] text-emerald-600 font-extrabold uppercase tracking-wider bg-emerald-50 px-2 py-1 rounded-md">
                                Completed Loop
                              </span>
                            )}
                          </div>

                          <div className="absolute bottom-2.5 right-2 opacity-0 group-hover:opacity-100 transition-opacity flex items-center text-[9px] font-black text-indigo-600 uppercase tracking-widest gap-0.5 pointer-events-none">
                            Drill Down Profile
                            <ChevronRight className="w-3 h-3" />
                          </div>
                        </div>
                      );
                    });
                  })()}
                </div>
              </div>

              <div className="p-4 bg-slate-50 border-t border-slate-100 shrink-0 flex items-center justify-between">
                <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">
                  Thorne Precision CRM Drill-down matrix v2.8
                </span>
                <button
                  onClick={() => setActiveMetricDetail(null)}
                  className="px-4 py-2 bg-black hover:bg-zinc-800 text-white text-[10px] font-black uppercase tracking-widest rounded-xl shadow-sm"
                >
                  Close Screen
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
};
