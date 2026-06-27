import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Search, Star, Calendar, MessageSquare, Briefcase, DollarSign, 
  MapPin, Clock, ArrowRight, CheckCircle, Video, Camera, Award, ChevronRight, Send, X, Car,
  Megaphone, Heart, Trash2, Plus, List, Map as MapIcon, SlidersHorizontal, RotateCcw, Globe,
  ShieldCheck, Ban
} from 'lucide-react';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { Creator, Review, PortfolioItem } from './creatorData';
import { BookingOpportunity } from './bookingState';
import { DealerCRM } from './DealerCRM';
import { CustomPortfolioView } from './CustomPortfolioView';
import { supabase } from '../../lib/supabase';
import { db } from '../../lib/database';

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

const getFontFamily = (font?: string) => {
  switch (font) {
    case 'Space Grotesk': return '"Space Grotesk", sans-serif';
    case 'JetBrains Mono': return '"JetBrains Mono", monospace';
    case 'Playfair Display': return '"Playfair Display", serif';
    case 'Outfit': return '"Outfit", sans-serif';
    default: return '"Inter", sans-serif';
  }
};

const isVideoUrl = (url?: string) => {
  if (!url) return false;
  const cleanUrl = url.split('?')[0].toLowerCase();
  return (
    cleanUrl.endsWith('.mp4') || 
    cleanUrl.endsWith('.webm') || 
    cleanUrl.endsWith('.ogg') || 
    cleanUrl.endsWith('.mov') ||
    url.startsWith('data:video/')
  );
};

interface DealerMarketplaceProps {
  creators: Creator[];
  onBookConsult: (creatorId: string, slot: string, dealerName: string, email: string, phone: string, notes: string) => void;
  onClose?: () => void;
  bookings?: BookingOpportunity[];
  onUpdateBookingStatus?: (id: string, nextStatus: any) => void;
  onRemoveBooking?: (id: string) => void;
  activeSubTab?: 'directory' | 'crm';
  onSubTabChange?: (tab: 'directory' | 'crm') => void;
}

// Landmark coordinates map matching creators geographic centers
export const CITY_COORDINATES: Record<string, { lat: number; lng: number }> = {
  'Austin, TX': { lat: 30.2672, lng: -97.7431 },
  'Dallas, TX': { lat: 32.7767, lng: -96.7970 },
  'Houston, TX': { lat: 29.7604, lng: -95.3698 },
  'San Antonio, TX': { lat: 29.4241, lng: -98.4936 },
  'Fort Worth, TX': { lat: 32.7555, lng: -97.3308 },
  'El Paso, TX': { lat: 31.7619, lng: -106.4850 }
};

// Popular auto retail specialist skills to narrow down matches
export const POPULAR_SKILLS = [
  "Cinematic B-Roll",
  "4K Drone License",
  "Reels Optimization",
  "Studio Lighting",
  "Detail Macro Shots",
  "TikTok Trends",
  "On-Camera Hosting",
  "Lead Generation",
  "Live Chat Integration",
  "24/7 Managed Chat",
  "Inventory Feed Sync",
  "SEO Optimization",
  "ADP Integration",
  "Light Painting",
  "Color Grading"
];

// Preset services list matching signup questions
export const PRESET_VENDOR_SERVICES = [
  "CRM",
  "SMS",
  "Email",
  "DMS",
  "Chat Tool",
  "AI & Agents",
  "Advertising",
  "Social Media Management",
  "Direct Mail",
  "OTT",
  "Connected Television",
  "Multi Channel Marketing",
  "Photography",
  "Auto Services"
];

// Structural business problems face by modern auto dealers with precision resolution mapping
export const SPECIFIC_PROBLEMS = [
  {
    key: "showroom_traffic",
    label: "Low Showroom Foot-Traffic / Hero Car Launch",
    description: "Matches cinematic videographers, dramatic slow motion drone pilots & teaser designers",
    bgColor: "bg-amber-50 text-amber-900 border-amber-200/50",
    iconColor: "text-amber-500",
    matches: (c: Creator) => {
      const text = `${c.name} ${c.specialty} ${c.about} ${c.skills.join(' ')}`.toLowerCase();
      const servicesText = c.services.map(s => `${s.name} ${s.description}`).join(' ').toLowerCase();
      return text.includes('video') || text.includes('drone') || text.includes('cinematic') || text.includes('grading') || text.includes('camera') || servicesText.includes('launch') || servicesText.includes('showroom') || servicesText.includes('reels');
    }
  },
  {
    key: "inventory_photos",
    label: "Outdated Inventory Photography & Graphics",
    description: "Matches professional camera rigorists, HDR composite photo editors, & light painters",
    bgColor: "bg-emerald-50 text-emerald-900 border-emerald-200/50",
    iconColor: "text-emerald-500",
    matches: (c: Creator) => {
      const text = `${c.name} ${c.specialty} ${c.about} ${c.skills.join(' ')}`.toLowerCase();
      return text.includes('photo') || text.includes('photograph') || text.includes('lighting') || text.includes('studio') || text.includes('light painting') || text.includes('macro');
    }
  },
  {
    key: "social_ugc",
    label: "Need High-Energy Social TikTok/Instagram Reels Walkarounds",
    description: "Matches humorous vlog review hosts, micro-influencers & mobile videographers",
    bgColor: "bg-indigo-50 text-indigo-900 border-indigo-200/50",
    iconColor: "text-indigo-500",
    matches: (c: Creator) => {
      const text = `${c.name} ${c.specialty} ${c.about} ${c.skills.join(' ')}`.toLowerCase();
      return text.includes('ugc') || text.includes('tiktok') || text.includes('vlog') || text.includes('hosting') || text.includes('reels') || text.includes('review');
    }
  },
  {
    key: "chat_leads",
    label: "Too Many Missed Website & After-Hours Chat Leads",
    description: "Matches full SaaS conversational tools, AI-guided widgets or 24/7 support operators",
    bgColor: "bg-cyan-50 text-cyan-900 border-cyan-200/50",
    iconColor: "text-cyan-500",
    matches: (c: Creator) => {
      const text = `${c.name} ${c.specialty} ${c.about} ${c.skills.join(' ')}`.toLowerCase();
      return text.includes('chat') || text.includes('lead') || text.includes('sms') || text.includes('conversation') || c.vendorType === 'saas';
    }
  },
  {
    key: "seo_sync",
    label: "Trouble Syncing Inventory Feeds or Poor Google SEO Rank",
    description: "Matches developer agencies, CRM/DMS API coders and regional organic SEO leaders",
    bgColor: "bg-rose-50 text-rose-900 border-rose-200/50",
    iconColor: "text-rose-500",
    matches: (c: Creator) => {
      const text = `${c.name} ${c.specialty} ${c.about} ${c.skills.join(' ')}`.toLowerCase();
      return text.includes('feed') || text.includes('seo') || text.includes('api') || text.includes('sync') || text.includes('adp') || text.includes('integration') || text.includes('ux');
    }
  }
];

// Calculate geodesic travel mileage
export const getDistanceMiles = (creatorCoords: { lat: number; lng: number } | undefined, dealershipCity: string) => {
  if (!creatorCoords) return 0;
  const target = CITY_COORDINATES[dealershipCity] || CITY_COORDINATES['Dallas, TX'];
  const R = 3958.8; // Radius of Earth in miles
  const dLat = (target.lat - creatorCoords.lat) * Math.PI / 180;
  const dLng = (target.lng - creatorCoords.lng) * Math.PI / 180;
  const a = 
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(creatorCoords.lat * Math.PI / 180) * Math.cos(target.lat * Math.PI / 180) * 
    Math.sin(dLng / 2) * Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(R * c);
};

export const DealerMarketplace: React.FC<DealerMarketplaceProps> = ({ 
  creators, 
  onBookConsult,
  onClose,
  bookings = [],
  onUpdateBookingStatus,
  onRemoveBooking,
  activeSubTab,
  onSubTabChange
}) => {
  const [selectedCategory, setSelectedCategory] = useState<'ALL' | 'CREATIVE' | 'AGENCY' | 'SAAS' | 'CRM' | 'AUTO_SERVICES'>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCreator, setSelectedCreator] = useState<Creator | null>(null);
  const [viewMode, setViewMode] = useState<'list' | 'map'>('list');
  const [supabaseVendors, setSupabaseVendors] = useState<Creator[]>(creators);
  const [loadingVendors, setLoadingVendors] = useState(false);
  const [optInPublic, setOptInPublic] = useState(true);

  // Advanced Problem-Solving & Range Filtering State
  const [maxDistance, setMaxDistance] = useState<'ALL' | 25 | 50 | 100 | 250 | 'travelRadius'>('ALL');
  const [selectedSkills, setSelectedSkills] = useState<string[]>([]);
  const [selectedProblems, setSelectedProblems] = useState<string[]>([]);
  const [selectedServicesProvided, setSelectedServicesProvided] = useState<string[]>([]);
  const [ratingThreshold, setRatingThreshold] = useState<number>(0);

  const themeColor = selectedCreator?.brandColor || '#4f46e5';
  const [showAdvancedFilters, setShowAdvancedFilters] = useState<boolean>(false);

  useEffect(() => {
    const fetchSupabaseVendors = async () => {
      try {
        setLoadingVendors(true);
        if (!supabase) {
          setSupabaseVendors(creators);
          return;
        }

        // Fetch contacts representing creators (vendors)
        const { data, error } = await supabase
          .from('contacts')
          .select('*')
          .or('lead_type.eq.VENDOR,lead_type.eq.CREATOR');

        if (data && data.length > 0) {
          const mapped = data.map((v: any, index: number) => {
            const baseCityIdx = index % Object.keys(CITY_COORDINATES).length;
            const cityKey = Object.keys(CITY_COORDINATES)[baseCityIdx];
            const defaultCoords = CITY_COORDINATES[cityKey] || { lat: 30.2672, lng: -97.7431 };
            
            const latJitter = (Math.sin(index * 17) * 0.15);
            const lngJitter = (Math.cos(index * 13) * 0.15);

            const specText = v.company || v.job_title || "Automotive Videographer";
            const specLower = specText.toLowerCase();
            let derivedVendorType: 'creative' | 'agency' | 'saas' | 'crm' = 'creative';
            if (specLower.includes('crm')) {
              derivedVendorType = 'crm';
            } else if (specLower.includes('saas') || specLower.includes('automation') || specLower.includes('software') || specLower.includes('chat tool')) {
              derivedVendorType = 'saas';
            } else if (specLower.includes('agency') || specLower.includes('omnichannel')) {
              derivedVendorType = 'agency';
            }

            return {
              id: v.id || `db_ven_${v.id || index}`,
              name: `${v.first_name} ${v.last_name}`,
              specialty: specText,
              avatarUrl: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80",
              bannerUrl: "https://images.unsplash.com/photo-1542282088-72c9c27ed0cd?w=800&auto=format&fit=crop&q=80",
              rating: 4.8 + (index % 3) * 0.1,
              reviewCount: 4 + (index % 12),
              reviews: [],
              skills: v.outreach_channels || ["Cinematic B-Roll", "Social Media"],
              services: [
                { name: specText + " Standard Package", price: 350, description: "Full diagnostic consult booked via online marketplace." }
              ],
              portfolio: [
                { id: `p_db_${v.id || index}`, title: "Showroom Showcase Reel", category: "UHD Showcase", imageUrl: "https://images.unsplash.com/photo-1503376780353-7e6692767b70?w=500&auto=format&fit=crop&q=80", description: "B-Roll Portfolio Asset" }
              ],
              about: v.notes || "Professional automotive creative & agency partner indexed via Supabase contacts system.",
              schedule: ["Monday 10:00 AM", "Thursday 2:00 PM"],
              equipment: ["Sony Cinema Rig", "Premium DJI Tracking Drone"],
              travelRadius: 75,
              baseLocation: v.city && v.state ? `${v.city}, ${v.state}` : "Austin, TX",
              coordinates: v.latitude && v.longitude ? { lat: v.latitude, lng: v.longitude } : { lat: defaultCoords.lat + latJitter, lng: defaultCoords.lng + lngJitter },
              vendorType: derivedVendorType,
              servicesProvided: v.outreach_channels || [],
              isNationwide: v.lead_source === 'NATIONWIDE',
              news: []
            } as Creator;
          });
          setSupabaseVendors(mapped);
        } else {
          setSupabaseVendors(creators);
        }
      } catch (err) {
        console.warn("Could not fetch vendors from Supabase contacts table, falling back:", err);
        setSupabaseVendors(creators);
      } finally {
        setLoadingVendors(false);
      }
    };

    fetchSupabaseVendors();
  }, [creators]);

  // Sync activeSubTab prop to local selectedCategory
  useEffect(() => {
    if (activeSubTab) {
      setSelectedCategory(activeSubTab === 'crm' ? 'CRM' : 'ALL');
    }
  }, [activeSubTab]);

  const handleSelectLocalCategory = (catId: 'ALL' | 'CREATIVE' | 'AGENCY' | 'SAAS' | 'CRM' | 'AUTO_SERVICES') => {
    setSelectedCategory(catId);
    if (onSubTabChange) {
      onSubTabChange(catId === 'CRM' ? 'crm' : 'directory');
    }
  };

  // Follow states
  const [followedIds, setFollowedIds] = useState<string[]>(() => {
    try {
      const cached = localStorage.getItem('flourish_followed_creators');
      return cached ? JSON.parse(cached) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem('flourish_followed_creators', JSON.stringify(followedIds));
  }, [followedIds]);

  const toggleFollow = (creatorId: string) => {
    setFollowedIds(prev => 
      prev.includes(creatorId) 
        ? prev.filter(id => id !== creatorId) 
        : [...prev, creatorId]
    );
  };
  
  // Booking Form State
  const [bookingSlot, setBookingSlot] = useState<string>('');
  const [dealerName, setDealerName] = useState('');
  const [dealerEmail, setDealerEmail] = useState('');
  const [dealerPhone, setDealerPhone] = useState('');
  const [projectNotes, setProjectNotes] = useState('');
  const [bookingSuccess, setBookingSuccess] = useState(false);

  // Review Input State
  const [newReviewComment, setNewReviewComment] = useState('');
  const [newReviewRating, setNewReviewRating] = useState(5);
  const [reviewSubmitted, setReviewSubmitted] = useState(false);

  // Bulletins Social Feed State and Actions
  const [bulletinCommentDrafts, setBulletinCommentDrafts] = useState<Record<string, string>>({});

  const handleLikePost = (creatorId: string, postId: string) => {
    setSupabaseVendors(prev => prev.map(c => {
      if (c.id !== creatorId) return c;
      const updatedNews = (c.news || []).map(post => {
        if (post.id !== postId) return post;
        const likedByUser = !post.likedByUser;
        const likes = (post.likes || 0) + (likedByUser ? 1 : -1);
        return { ...post, likedByUser, likes: likes >= 0 ? likes : 0 };
      });
      return { ...c, news: updatedNews };
    }));

    if (selectedCreator && selectedCreator.id === creatorId) {
      setSelectedCreator(prev => {
        if (!prev) return prev;
        const updatedNews = (prev.news || []).map(post => {
          if (post.id !== postId) return post;
          const likedByUser = !post.likedByUser;
          const likes = (post.likes || 0) + (likedByUser ? 1 : -1);
          return { ...post, likedByUser, likes: likes >= 0 ? likes : 0 };
        });
        return { ...prev, news: updatedNews };
      });
    }
  };

  const handleAddComment = (creatorId: string, postId: string, commentText: string) => {
    if (!commentText.trim()) return;
    const authorName = dealerProfile?.dealershipName || "Dealer Partner";

    const newComment = {
      id: `comment_${Date.now()}`,
      author: authorName,
      text: commentText.trim(),
      date: 'Just now'
    };

    setSupabaseVendors(prev => prev.map(c => {
      if (c.id !== creatorId) return c;
      const updatedNews = (c.news || []).map(post => {
        if (post.id !== postId) return post;
        return {
          ...post,
          comments: [...(post.comments || []), newComment]
        };
      });
      return { ...c, news: updatedNews };
    }));

    if (selectedCreator && selectedCreator.id === creatorId) {
      setSelectedCreator(prev => {
        if (!prev) return prev;
        const updatedNews = (prev.news || []).map(post => {
          if (post.id !== postId) return post;
          return {
            ...post,
            comments: [...(post.comments || []), newComment]
          };
        });
        return { ...prev, news: updatedNews };
      });
    }
  };

  // Dynamic live-chat tab-state states
  const [creatorDetailTab, setCreatorDetailTab] = useState<'PORTFOLIO' | 'SERVICES' | 'UPDATES' | 'CONNECTIONS' | 'REVIEWS'>('PORTFOLIO');
  const [dealerProfile, setDealerProfile] = useState<any>(() => {
    const cached = localStorage.getItem('flourish_dealer_profile');
    try {
      return cached ? JSON.parse(cached) : null;
    } catch {
      return null;
    }
  });

  const [dealerCity, setDealerCity] = useState<string>(() => {
    const cached = localStorage.getItem('flourish_dealer_profile');
    try {
      if (cached) {
        const decoded = JSON.parse(cached);
        if (decoded.city) return decoded.city;
      }
    } catch {}
    return 'Dallas, TX';
  });

  const [idDealerName, setIdDealerName] = useState('');
  const [idDealerEmail, setIdDealerEmail] = useState('');
  
  const [chatMessages, setChatMessages] = useState<any[]>([]);
  const [isSyncingChat, setIsSyncingChat] = useState(false);
  const [chatInput, setChatInput] = useState('');
  const [activeContactRow, setActiveContactRow] = useState<any | null>(null);
  const chatEndRef = useRef<HTMLDivElement>(null);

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
  }, [selectedCreator, creatorDetailTab]);

  // Sync id inputs if booking inputs filled
  useEffect(() => {
    if (dealerName && !idDealerName) setIdDealerName(dealerName);
    if (dealerEmail && !idDealerEmail) setIdDealerEmail(dealerEmail);
  }, [dealerName, dealerEmail]);

  // Real-time chat synchronization effect
  useEffect(() => {
    if (creatorDetailTab !== 'CONNECTIONS' || !selectedCreator || !dealerProfile?.email) {
      setChatMessages([]);
      setActiveContactRow(null);
      return;
    }

    let activeChannel: any = null;
    let isTerminated = false;

    async function syncRealtimeChat() {
      setIsSyncingChat(true);
      try {
        if (!supabase) return;

        // 1. Fetch or create contact in system
        const emailToSync = dealerProfile.email;
        const { data: contactsFound } = await supabase
          .from('contacts')
          .select('*')
          .eq('email', emailToSync);

        let linkedContact = contactsFound?.[0];

        if (!linkedContact) {
          // Provision contact on demand
          const names = (dealerProfile.dealershipName || "Dealer Companion").split(' ');
          const fName = names[0] || 'Dealer';
          const lName = names.slice(1).join(' ') || 'Partner';

          // Try to lookup a valid tenant_id from user profiles list
          let tenantIdToUse = '00000000-0000-0000-0000-000000000000';
          const { data: potentialTenants } = await supabase.from('user_profiles').select('tenant_id').limit(1);
          if (potentialTenants?.[0]?.tenant_id) {
            tenantIdToUse = potentialTenants[0].tenant_id;
          }

          const { data: createdContact, error: provisionError } = await db.contacts.create({
            tenant_id: tenantIdToUse,
            first_name: fName,
            last_name: lName,
            company: dealerProfile.dealershipName || "Dealership",
            email: emailToSync,
            phone: dealerProfile.phone || '',
            lead_type: 'CONTACT'
          });

          if (provisionError) throw provisionError;
          
          const rawId = createdContact?.id || createdContact?.contact?.id || createdContact?.raw?.id;
          if (rawId) {
            const { data: freshRecord } = await db.contacts.getOne(rawId);
            linkedContact = freshRecord;
          } else {
            const { data: refetch } = await supabase.from('contacts').select('*').eq('email', emailToSync).maybeSingle();
            linkedContact = refetch;
          }
        }

        if (isTerminated) return;

        if (linkedContact) {
          setActiveContactRow(linkedContact);

          // 2. Load historic communications
          const { data: history, error: fetchError } = await supabase
            .from('communications')
            .select('*')
            .eq('contact_id', linkedContact.id)
            .order('created_at', { ascending: true });

          if (fetchError) throw fetchError;
          if (isTerminated) return;

          setChatMessages(history || []);

          // 3. Establish real-time live subscribe connection channel
          activeChannel = supabase
            .channel(`dealer-chat-stream-${linkedContact.id}`)
            .on('postgres_changes', {
              event: 'INSERT',
              schema: 'public',
              table: 'communications',
              filter: `contact_id=eq.${linkedContact.id}`
            }, (payload) => {
              setChatMessages((prev) => {
                // Prevent duplicate logs
                if (prev.some((m) => m.id === payload.new.id)) return prev;
                return [...prev, payload.new];
              });
            })
            .subscribe();
        }
      } catch (err) {
        console.error("Live-chat sync failure:", err);
      } finally {
        setIsSyncingChat(false);
      }
    }

    syncRealtimeChat();

    return () => {
      isTerminated = true;
      if (activeChannel) {
        supabase?.removeChannel(activeChannel);
      }
    };
  }, [creatorDetailTab, selectedCreator, dealerProfile]);

  useEffect(() => {
    if (chatEndRef.current) {
      chatEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [chatMessages]);

  const handleConnectDealer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!idDealerName.trim() || !idDealerEmail.trim()) return;

    const profile = {
      dealershipName: idDealerName.trim(),
      email: idDealerEmail.trim().toLowerCase(),
      brandFocus: "UGC / Social",
      contactTitle: "Marketing Director",
      phone: dealerPhone || "",
      city: dealerCity,
      optInToPublic: optInPublic
    };

    localStorage.setItem('flourish_dealer_profile', JSON.stringify(profile));
    setDealerProfile(profile);
  };

  const handleSendDealerMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim() || !activeContactRow || !supabase) return;

    const msgText = chatInput.trim();
    setChatInput('');

    try {
      // Resolve creator's tenant_id to make it show up in their CRM
      let targetTenant = activeContactRow.tenant_id;
      if (selectedCreator.id.startsWith('creator_usr_')) {
        const uId = selectedCreator.id.replace('creator_usr_', '');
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
          direction: 'INBOUND', // Represents dealer typing into CRM system
          subject: 'Marketplace Direct Chat',
          body: msgText,
          status: 'RECEIVED',
          metadata: { client_session_origin: 'dealer_marketplace' }
        }]);

      if (error) throw error;
    } catch (err) {
      console.error("Failed to transmit marketplace chat packet:", err);
      alert("Transmission failed. Please check core database sync.");
    }
  };

  // Filter logic
  const filteredCreators = supabaseVendors.filter((creator) => {
    // 1. Search match
    const matchesSearch = creator.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          creator.specialty.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          creator.about.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          creator.skills.some(s => s.toLowerCase().includes(searchQuery.toLowerCase()));
    
    if (!matchesSearch) return false;

    // 2. Vendor Specialty and Tech Stack categories
    let matchesCategory = true;
    if (selectedCategory === 'CREATIVE') {
      matchesCategory = !creator.vendorType || creator.vendorType === 'creative';
    } else if (selectedCategory === 'AGENCY') {
      matchesCategory = creator.vendorType === 'agency';
    } else if (selectedCategory === 'SAAS') {
      matchesCategory = creator.vendorType === 'saas';
    } else if (selectedCategory === 'CRM') {
      matchesCategory = creator.vendorType === 'crm';
    } else if (selectedCategory === 'AUTO_SERVICES') {
      matchesCategory = creator.vendorType === 'auto_services';
    }
    if (!matchesCategory) return false;

    // 3. Geodesic distance range with Nationwide bypass (CRITICAL DECOUPLING REQUEST)
    const creatorIsNationwide = creator.isNationwide || 
                                creator.skills.includes("Nationwide Reach") || 
                                creator.about.toLowerCase().includes("nationwide") ||
                                creator.name.toLowerCase().includes("nationwide") ||
                                (creator.servicesProvided && creator.servicesProvided.includes("Nationwide"));

    if (!creatorIsNationwide && maxDistance !== 'ALL') {
      const distanceMiles = getDistanceMiles(creator.coordinates, dealerCity);
      if (maxDistance === 'travelRadius') {
        const allowedRadius = creator.travelRadius || 75;
        if (distanceMiles > allowedRadius) return false;
      } else {
        if (distanceMiles > maxDistance) return false;
      }
    }

    // 4. Specific Business Problem mapping
    if (selectedProblems.length > 0) {
      const matchesAllProblems = selectedProblems.every(probKey => {
        const probObj = SPECIFIC_PROBLEMS.find(p => p.key === probKey);
        return probObj ? probObj.matches(creator) : true;
      });
      if (!matchesAllProblems) return false;
    }

    // 5. Hard skill tag checklist matching (ANY of selected skills is fine)
    if (selectedSkills.length > 0) {
      const matchesAnySkill = selectedSkills.some(skill => creator.skills.includes(skill));
      if (!matchesAnySkill) return false;
    }

    // 6. Upgraded Multi-Select Services Offered Matcher
    if (selectedServicesProvided.length > 0) {
      const matchesAnyService = selectedServicesProvided.some(service => {
        // Direct checklist match if array property is filled
        if (creator.servicesProvided && creator.servicesProvided.includes(service)) return true;
        
        // Conversational/synonym fallback matching on existing profile tags
        const textToSearch = `${creator.name} ${creator.specialty} ${creator.about} ${creator.skills.join(' ')}`.toLowerCase();
        const serviceQuery = service.toLowerCase();
        
        if (serviceQuery === 'ai & agents') {
          return textToSearch.includes('ai') || textToSearch.includes('agent') || textToSearch.includes('bot') || textToSearch.includes('chatgpt') || textToSearch.includes('gpt');
        }
        if (serviceQuery === 'chat tool') {
          return textToSearch.includes('chat') || textToSearch.includes('messenger') || textToSearch.includes('sms');
        }
        if (serviceQuery === 'social media management') {
          return textToSearch.includes('social') || textToSearch.includes('instagram') || textToSearch.includes('tiktok') || textToSearch.includes('facebook') || textToSearch.includes('reels');
        }
        if (serviceQuery === 'direct mail') {
          return textToSearch.includes('mail') || textToSearch.includes('print') || textToSearch.includes('coupon') || textToSearch.includes('envelope');
        }
        if (serviceQuery === 'connected television' || serviceQuery === 'ott') {
          return textToSearch.includes('ott') || textToSearch.includes('tv') || textToSearch.includes('television') || textToSearch.includes('streaming');
        }
        if (serviceQuery === 'multi channel marketing') {
          return textToSearch.includes('marketing') || textToSearch.includes('campaign') || textToSearch.includes('omnichannel');
        }
        return textToSearch.includes(serviceQuery);
      });
      if (!matchesAnyService) return false;
    }

    // 7. Rating constraints
    if (creator.rating < ratingThreshold) return false;

    return true;
  });

  const handleOpenCreator = (creator: Creator) => {
    setSelectedCreator(creator);
    setBookingSlot(creator.schedule[0] || '');
    setBookingSuccess(false);
    setReviewSubmitted(false);
    setNewReviewComment('');
    setNewReviewRating(5);
  };

  const handleConfirmBooking = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCreator || !bookingSlot || !dealerName || !dealerEmail) {
      alert("Please complete dealership name, email, and schedule details.");
      return;
    }

    onBookConsult(
      selectedCreator.id, 
      bookingSlot, 
      dealerName, 
      dealerEmail, 
      dealerPhone, 
      projectNotes
    );
    
    setBookingSuccess(true);
    setProjectNotes('');
    // Clear success after 4s
    setTimeout(() => {
      setBookingSuccess(false);
    }, 4500);
  };

  const handleAddReview = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCreator || !newReviewComment.trim()) return;

    const review: Review = {
      id: `rev_${Date.now()}`,
      dealerName: dealerName || "Alpha Chrysler Motors",
      rating: newReviewRating,
      date: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
      comment: newReviewComment.trim()
    };

    // Update inside creator reviews directly for this interactive session
    selectedCreator.reviews = [review, ...selectedCreator.reviews];
    const totalRatingSum = selectedCreator.reviews.reduce((sum, r) => sum + r.rating, 0);
    selectedCreator.rating = parseFloat((totalRatingSum / selectedCreator.reviews.length).toFixed(1));
    selectedCreator.reviewCount = selectedCreator.reviews.length;

    setReviewSubmitted(true);
    setNewReviewComment('');
  };

  return (
    <div className="w-full min-h-[85vh] bg-[#fafafa] rounded-[42px] border border-slate-100 overflow-hidden flex flex-col shadow-xl">
      
      {/* Dynamic Filter & Banner Strip */}
      <div className="bg-white border-b border-slate-100 px-8 py-10">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
          <div>
            <span className="text-[9px] font-black text-indigo-600 uppercase tracking-widest bg-indigo-50 px-3 py-1.5 rounded-full">Automotive Connections Network</span>
            <h1 className="text-3xl font-black text-slate-900 tracking-tighter mt-3 mb-1.5">DEALER VENDOR & CREATIVE MARKETPLACE</h1>
            <p className="text-xs font-semibold text-slate-500 max-w-xl">
              Connect premium vendors, full-service agencies, SaaS tools, designers, photographers, and video creators to easily introduce services in a low-pressure environment.
            </p>
          </div>
          {onClose && (
            <button 
              onClick={onClose}
              className="p-3 bg-slate-50 hover:bg-slate-100 rounded-2xl text-slate-400 hover:text-black transition-colors border border-slate-100 md:self-start"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>

        {/* Search and filter controls bar */}
        <div className="max-w-6xl mx-auto mt-10 grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
          <div className="md:col-span-5 relative">
            <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
              <Search className="w-4 h-4" />
            </span>
            <input 
              type="text" 
              placeholder="Search by vendor name, skills, tools..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-slate-50 pl-10 pr-4 py-3 rounded-2xl text-xs font-bold text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-black border border-slate-100 transition-all"
            />
          </div>

          <div className="md:col-span-7 flex flex-wrap gap-2 justify-end">
            {[
              { id: 'ALL', label: 'All Vendors', icon: <Award className="w-3.5 h-3.5" /> },
              { id: 'CREATIVE', label: 'Creatives & Designers', icon: <Camera className="w-3.5 h-3.5" /> },
              { id: 'AGENCY', label: 'Advertising Agencies', icon: <Briefcase className="w-3.5 h-3.5" /> },
              { id: 'SAAS', label: 'SaaS & Marketing Tools', icon: <MessageSquare className="w-3.5 h-3.5" /> },
              { id: 'AUTO_SERVICES', label: 'Auto Services', icon: <Car className="w-3.5 h-3.5" /> }
            ].map((cat) => (
              <button
                key={cat.id}
                onClick={() => handleSelectLocalCategory(cat.id as any)}
                className={`px-4 py-3 rounded-2xl text-[10px] font-black uppercase tracking-widest flex items-center gap-2 border transition-all ${
                  selectedCategory === cat.id 
                    ? 'bg-black text-white border-black shadow-md' 
                    : 'bg-white text-slate-500 border-slate-100 hover:bg-slate-50'
                }`}
              >
                {cat.icon}
                {cat.label}
              </button>
            ))}
          </div>

          {/* Quick Stats & Toggle Advanced Filters Buttons */}
          <div className="md:col-span-12 flex flex-col sm:flex-row justify-between items-start sm:items-center bg-slate-50 border border-slate-100/80 rounded-[24px] p-4 gap-4 mt-2">
            <div className="flex flex-wrap items-center gap-2">
              <button
                onClick={() => setShowAdvancedFilters(!showAdvancedFilters)}
                className={`px-3.5 py-2.5 rounded-xl text-[10.5px] font-black uppercase tracking-widest flex items-center gap-2 border transition-all ${
                  showAdvancedFilters 
                    ? 'bg-indigo-600 text-white border-indigo-650 shadow-md' 
                    : 'bg-white text-slate-700 border-slate-205 hover:bg-slate-50 shadow-xs'
                }`}
              >
                <SlidersHorizontal className="w-3.5 h-3.5" />
                Advanced Filters & Specific Needs
                { (maxDistance !== 'ALL' || selectedSkills.length > 0 || selectedProblems.length > 0 || selectedServicesProvided.length > 0 || ratingThreshold > 0) && (
                  <span className="w-5 h-5 rounded-full bg-indigo-200 text-indigo-900 border border-indigo-300 flex items-center justify-center text-[9px] font-black px-1">
                    {[maxDistance !== 'ALL' ? 1 : 0, selectedSkills.length, selectedProblems.length, selectedServicesProvided.length, ratingThreshold > 0 ? 1 : 0].reduce((a,b)=>a+b, 0)}
                  </span>
                )}
              </button>

              { (maxDistance !== 'ALL' || selectedSkills.length > 0 || selectedProblems.length > 0 || selectedServicesProvided.length > 0 || ratingThreshold > 0) && (
                <button
                  onClick={() => {
                    setMaxDistance('ALL');
                    setSelectedSkills([]);
                    setSelectedProblems([]);
                    setSelectedServicesProvided([]);
                    setRatingThreshold(0);
                  }}
                  className="px-3 py-2 rounded-xl text-[9px] font-black uppercase tracking-widest text-slate-500 hover:text-red-600 hover:bg-rose-50/50 hover:border-rose-100 border border-transparent flex items-center gap-1.5 transition-all"
                >
                  <RotateCcw className="w-3 h-3" />
                  Clear Filters
                </button>
              )}
            </div>

            <div className="flex items-center gap-2 text-[10.5px] font-black uppercase tracking-wider text-slate-400">
              <span className="inline-block w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
              Matches: <strong className="text-slate-800 font-extrabold ml-1">{filteredCreators.length}</strong> / {supabaseVendors.length} vendors in {dealerCity.split(',')[0]} network
            </div>
          </div>

          {/* Collapsible Advanced Interactive Filters Panel */}
          {showAdvancedFilters && (
            <div className="md:col-span-12 bg-[#fafbff] border border-slate-200/80 rounded-[28px] p-6 lg:p-7 space-y-7 shadow-xs mt-2 relative overflow-hidden text-left">
              <div className="absolute top-0 right-0 h-1.5 w-full bg-indigo-600/30"></div>
              
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8">
                {/* Section A: Dealership Problems & Core Needs */}
                <div className="lg:col-span-7 space-y-4">
                  <div className="flex justify-between items-center pb-2 border-b border-indigo-100">
                    <div>
                      <h4 className="text-[11px] font-black text-indigo-700 uppercase tracking-widest leading-none mb-1">
                        1. Select Specific Dealership Problems to Solve
                      </h4>
                      <p className="text-[10px] font-semibold text-slate-400">
                        Select one or more active needs. We query vendor portfolios and match optimized specialties.
                      </p>
                    </div>
                  </div>

                  <div className="space-y-2.5">
                    {SPECIFIC_PROBLEMS.map((prob) => {
                      const isSelected = selectedProblems.includes(prob.key);
                      return (
                        <button
                          key={prob.key}
                          type="button"
                          onClick={() => {
                            setSelectedProblems(prev => 
                              isSelected ? prev.filter(k => k !== prob.key) : [...prev, prob.key]
                            );
                          }}
                          className={`w-full text-left p-3.5 rounded-[18px] border transition-all flex items-start gap-3.5 group relative ${
                            isSelected 
                              ? 'bg-white border-indigo-600 border-2 shadow-xs' 
                              : 'bg-white border-slate-100/95 hover:border-indigo-300'
                          }`}
                        >
                          <div className={`w-8 h-8 rounded-xl shrink-0 ${prob.bgColor} border flex items-center justify-center transition-all ${isSelected ? 'scale-110 shadow-xs' : ''}`}>
                            <Briefcase className={`w-4 h-4 ${prob.iconColor}`} />
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between gap-2">
                              <h5 className="font-extrabold text-slate-900 text-xs">
                                {prob.label}
                              </h5>
                              <input 
                                type="checkbox"
                                checked={isSelected}
                                readOnly
                                className="w-4 h-4 shrink-0 rounded border-slate-300 text-indigo-650 focus:ring-indigo-500 cursor-pointer"
                              />
                            </div>
                            <p className="text-[10px] font-semibold text-slate-400 mt-1 leading-tight group-hover:text-slate-500 transition-colors">
                              {prob.description}
                            </p>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Left Side Column: Range Proximity, Required Skill Tags, Rating Scale */}
                <div className="lg:col-span-5 space-y-6 flex flex-col justify-between">
                  {/* Section B: Geodesic Range Limit */}
                  <div className="space-y-2.5">
                    <h4 className="text-[11px] font-black text-indigo-700 uppercase tracking-widest pb-1 border-b border-indigo-100">
                      2. Distance Range from Dealership
                    </h4>
                    <span className="text-[10px] font-bold text-slate-400 block -mt-1 uppercase">
                      Current HQ City: <strong className="text-slate-700">{dealerCity}</strong>
                    </span>
                    <div className="grid grid-cols-2 gap-2 mt-2">
                      {[
                        { val: 'ALL', label: 'Any Proximity' },
                        { val: 25, label: 'Within 25 miles' },
                        { val: 50, label: 'Within 50 miles' },
                        { val: 100, label: 'Within 100 miles' },
                        { val: 250, label: 'Within 250 miles' },
                        { val: 'travelRadius', label: "Within Free Travel" }
                      ].map((item) => (
                        <button
                          key={item.val.toString()}
                          type="button"
                          onClick={() => setMaxDistance(item.val as any)}
                          className={`py-2 px-3 rounded-xl border text-[10px] font-extrabold uppercase tracking-widest text-center transition-all ${
                            maxDistance === item.val
                              ? 'bg-indigo-650 text-white border-indigo-650 shadow-xs'
                              : 'bg-white border-slate-150 text-slate-500 hover:bg-slate-50'
                          }`}
                        >
                          {item.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Section C: Minimum Trust Rating */}
                  <div className="space-y-2.5">
                    <h4 className="text-[11px] font-black text-indigo-700 uppercase tracking-widest pb-1 border-b border-indigo-100">
                      3. Minimum Partner Trust Rating
                    </h4>
                    <div className="flex gap-2.5 mt-2">
                      {[
                        { val: 0, label: 'Any Rating' },
                        { val: 4.5, label: 'Excellent 4.5+ ★' },
                        { val: 4.8, label: 'Superb 4.8+ ★' }
                      ].map((rat) => (
                        <button
                          key={rat.val}
                          type="button"
                          onClick={() => setRatingThreshold(rat.val)}
                          className={`flex-1 py-1.5 px-2 rounded-xl border text-[9px] font-extrabold uppercase tracking-wider text-center transition-all ${
                            ratingThreshold === rat.val
                              ? 'bg-black text-white border-black font-extrabold'
                              : 'bg-white border-slate-150 text-slate-500 hover:bg-slate-50'
                          }`}
                        >
                          {rat.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Section D: Direct Skill Tag Filters */}
                  <div className="space-y-3">
                    <h4 className="text-[11px] font-black text-indigo-700 uppercase tracking-widest pb-1 border-b border-indigo-100">
                      4. Filter by Concrete Skill Sets
                    </h4>
                    <div className="flex flex-wrap gap-1.5 max-h-[140px] overflow-y-auto custom-scrollbar pr-1">
                      {POPULAR_SKILLS.map((skill) => {
                        const isSkillSelected = selectedSkills.includes(skill);
                        return (
                          <button
                            key={skill}
                            type="button"
                            onClick={() => {
                              setSelectedSkills(prev => 
                                isSkillSelected ? prev.filter(s => s !== skill) : [...prev, skill]
                              );
                            }}
                            className={`px-2 py-1 rounded-[10px] text-[8.5px] font-extrabold uppercase tracking-wide border transition-all ${
                              isSkillSelected
                                ? 'bg-indigo-600 border-indigo-600 text-white font-black'
                                : 'bg-white border-slate-150 text-slate-500 hover:bg-slate-50'
                            }`}
                          >
                            {skill}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Section E: Service & Technology Offered */}
                  <div className="space-y-3 col-span-1 sm:col-span-2 md:col-span-1">
                    <h4 className="text-[11px] font-black text-indigo-700 uppercase tracking-widest pb-1 border-b border-indigo-100">
                      5. Core Tool & Service Classifications
                    </h4>
                    <div className="flex flex-wrap gap-1.5 max-h-[140px] overflow-y-auto custom-scrollbar pr-1">
                      {PRESET_VENDOR_SERVICES.map((service) => {
                        const isServiceSelected = selectedServicesProvided.includes(service);
                        return (
                          <button
                            key={service}
                            type="button"
                            onClick={() => {
                              setSelectedServicesProvided(prev => {
                                let updated = isServiceSelected ? prev.filter(s => s !== service) : [...prev, service];
                                // if we deselect Auto Services, clear the sub-selections as well
                                if (service === "Auto Services" && isServiceSelected) {
                                  const autoSubs = ["Auto Body", "Windshield Repair", "Insurance Agency", "Towing", "Roadside Assistance", "Vehicle Lockout"];
                                  updated = updated.filter(s => !autoSubs.includes(s));
                                }
                                return updated;
                              });
                            }}
                            className={`px-2 py-1 rounded-[10px] text-[8.5px] font-extrabold uppercase tracking-wide border transition-all ${
                              isServiceSelected
                                ? 'bg-indigo-600 border-indigo-600 text-white font-black'
                                : 'bg-white border-slate-150 text-slate-500 hover:bg-slate-50'
                            }`}
                          >
                            {service}
                          </button>
                        );
                      })}
                    </div>

                    {/* Specific Auto Service Sub-filters */}
                    {selectedServicesProvided.includes("Auto Services") && (
                      <div className="mt-3.5 p-3 bg-indigo-50/50 rounded-2xl border border-indigo-150/60 space-y-2 animate-in fade-in slide-in-from-top-1">
                        <label className="text-[8px] font-black text-indigo-950 uppercase tracking-widest block">
                          🚗 Auto Services Focus Segment
                        </label>
                        <div className="flex flex-wrap gap-1">
                          {["Auto Body", "Windshield Repair", "Insurance Agency", "Towing", "Roadside Assistance", "Vehicle Lockout"].map((subService) => {
                            const isSubSelected = selectedServicesProvided.includes(subService);
                            return (
                              <button
                                key={subService}
                                type="button"
                                onClick={() => {
                                  setSelectedServicesProvided(prev =>
                                    isSubSelected ? prev.filter(s => s !== subService) : [...prev, subService]
                                  );
                                }}
                                className={`px-2 py-1 rounded-[8px] text-[8px] font-bold uppercase transition-all border ${
                                  isSubSelected
                                    ? 'bg-indigo-600 border-indigo-600 text-white font-black'
                                    : 'bg-white border-slate-200 text-slate-500 hover:bg-slate-100'
                                }`}
                              >
                                {subService}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Main Content Layout */}
      <div className="flex-1 max-w-6xl w-full mx-auto p-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {selectedCategory === 'CRM' ? (
          <div className="col-span-12">
            <DealerCRM 
              creators={creators}
              bookings={bookings}
              followedIds={followedIds}
              onToggleFollow={toggleFollow}
              onUpdateBookingStatus={onUpdateBookingStatus || (() => {})}
              onRemoveBooking={onRemoveBooking || (() => {})}
              onSelectCreator={(c) => {
                setSelectedCategory('ALL');
                setSelectedCreator(c);
              }}
            />
          </div>
        ) : (
          <>
            {/* Visual Header & Adaptive Directory Pane */}
            <div className="lg:col-span-12 space-y-6">
              <div className="flex justify-between items-center px-1">
                <div>
                  <h3 className="text-xs font-black tracking-widest text-slate-400 uppercase">
                    Matched Talents ({filteredCreators.length})
                  </h3>
                  <span className="text-[8px] font-bold text-slate-400 uppercase">Active Core Network Routing</span>
                </div>

                <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl border border-slate-200">
                  <button
                    onClick={() => setViewMode('list')}
                    className={`px-3 py-1.5 rounded-lg text-[9px] font-black uppercase transition-all duration-200 flex items-center gap-1 ${
                      viewMode === 'list' 
                        ? 'bg-white text-black shadow-xs' 
                        : 'text-slate-400 hover:text-slate-700'
                    }`}
                  >
                    <List className="w-3 h-3" />
                    List
                  </button>
                  <button
                    onClick={() => setViewMode('map')}
                    className={`px-3 py-1.5 rounded-lg text-[9px] font-black uppercase transition-all duration-200 flex items-center gap-1 ${
                      viewMode === 'map' 
                        ? 'bg-white text-black shadow-xs' 
                        : 'text-slate-400 hover:text-slate-700'
                    }`}
                  >
                    <MapIcon className="w-3 h-3" />
                    Map
                  </button>
                </div>
              </div>

              {viewMode === 'map' ? (
                /* High Fidelity OpenStreetMap Leaflet Container for Vendors */
                <div className="w-full bg-white border border-slate-100 rounded-[28px] overflow-hidden shadow-sm p-0 min-h-[460px] relative">
                  {/* Map Header Overlay */}
                  <div className="absolute top-4 left-4 z-[1000] pointer-events-none flex flex-col gap-0.5 bg-slate-900/85 backdrop-blur-xs p-2.5 rounded-lg border border-slate-800">
                    <span className="font-mono text-[7px] text-slate-300 font-bold uppercase tracking-widest">MAP MODE: SUVP VENDORS & AGENCIES</span>
                    <span className="font-mono text-[6px] text-emerald-400 font-bold tracking-widest animate-pulse">● SUPABASE DATABASE LINK LIVE</span>
                  </div>

                  <div className="w-full h-full min-h-[460px] relative">
                    <MapContainer
                      center={[31.1060, -97.6475]}
                      zoom={6}
                      style={{ height: '460px', width: '100%', minHeight: '460px' }}
                      scrollWheelZoom={true}
                    >
                      <TileLayer
                        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                      />
                      {filteredCreators.map((creator) => {
                        const coords = creator.coordinates || { lat: 30.2672, lng: -97.7431 };
                        return (
                          <Marker 
                            key={creator.id} 
                            position={[coords.lat, coords.lng]}
                            eventHandlers={{
                              click: () => handleOpenCreator(creator)
                            }}
                          >
                            <Popup>
                              <div className="p-2 min-w-[210px] text-slate-800 font-sans text-left">
                                <div className="flex items-center justify-between gap-1.5 mb-1.5">
                                  <span className="px-1.5 py-0.5 bg-indigo-50 text-indigo-700 text-[8px] font-black rounded border border-indigo-200 uppercase">
                                    {creator.specialty}
                                  </span>
                                  <span className="text-[9.5px] font-black text-amber-500">★ {creator.rating}</span>
                                </div>
                                <h4 className="text-xs font-black text-slate-900 leading-tight mb-1">{creator.name}</h4>
                                <p className="text-[9.5px] text-slate-500 leading-normal mb-2">{creator.about.slice(0, 90)}...</p>
                                <div className="text-[8.5px] font-bold text-slate-400 uppercase tracking-wider flex items-center justify-between border-t border-slate-100 pt-1.5">
                                  <span>📍 {creator.baseLocation}</span>
                                  <button 
                                    onClick={() => handleOpenCreator(creator)}
                                    className="text-indigo-605 font-black hover:underline uppercase text-[8px] tracking-wider"
                                  >
                                    Select User &rarr;
                                  </button>
                                </div>
                              </div>
                            </Popup>
                          </Marker>
                        );
                      })}
                    </MapContainer>
                  </div>

                  {/* Map Legend */}
                  <div className="border-t border-slate-100 p-4 bg-slate-50 flex items-center justify-between font-mono text-[7px] text-slate-400 font-bold tracking-widest rounded-b-[28px]">
                    <div className="flex items-center gap-1.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-indigo-500"></span>
                      <span>Verified Media Vendor Node</span>
                    </div>
                    <span>REF_SYS: SUPABASE ENDPOINT</span>
                  </div>
                </div>
              ) : filteredCreators.length === 0 ? (
                <div className="bg-white rounded-3xl border border-slate-100 p-12 text-center">
                  <p className="text-xs font-black text-slate-400 uppercase tracking-widest">No matching auto creators detected</p>
                  <p className="text-[11px] font-semibold text-slate-400 mt-2">Try revising spelling or active category filters.</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {filteredCreators.map((creator) => (
                    <div 
                      key={creator.id}
                      onClick={() => handleOpenCreator(creator)}
                      className={`bg-white rounded-[28px] border overflow-hidden cursor-pointer hover:shadow-lg transition-all group ${
                        selectedCreator?.id === creator.id ? 'ring-2 ring-black border-transparent shadow-md' : 'border-slate-100'
                      }`}
                    >
                      {/* Banner image representation */}
                      <div className="h-28 relative overflow-hidden bg-slate-950">
                        <img 
                          src={creator.bannerUrl} 
                          alt="" 
                          className="w-full h-full object-cover opacity-80 group-hover:scale-105 transition-transform duration-500"
                        />
                        <div className="absolute top-3 right-3 bg-black/50 backdrop-blur-sm px-2.5 py-1 rounded-full flex items-center gap-1.5 border border-white/10">
                          <Star className="w-3 h-3 text-amber-400 fill-amber-400" />
                          <span className="text-[10px] font-black text-white">{creator.rating}</span>
                        </div>
                      </div>

                      {/* Profile Info */}
                      <div className="p-5 flex gap-4">
                        <img 
                          src={creator.avatarUrl} 
                          alt={creator.name} 
                          className="w-12 h-12 rounded-2xl object-cover shrink-0 border border-white shadow -mt-10 relative z-10"
                        />
                        <div className="flex-1 min-w-0">
                          <h4 className="font-black text-slate-900 text-sm tracking-tight leading-none mb-1 group-hover:text-indigo-600 transition-colors">
                            {creator.name}
                          </h4>
                          <p className="text-[11px] font-bold text-indigo-600 tracking-tight flex items-center gap-1">
                            {creator.specialty}
                          </p>
                          <div className="flex items-center gap-1 mt-1.5 text-[10px] font-bold text-slate-400">
                            <MapPin className="w-3 h-3 text-rose-500 shrink-0" />
                            <span>
                              {(creator.isNationwide || creator.about?.toLowerCase().includes("nationwide") || creator.skills.includes("Nationwide Reach") || (creator.servicesProvided && creator.servicesProvided.includes("Nationwide")) ) ? (
                                <span className="text-emerald-650 bg-emerald-50 px-2 py-0.5 rounded-md font-extrabold uppercase tracking-widest text-[8.5px]">Nationwide Reach</span>
                              ) : (
                                `${getDistanceMiles(creator.coordinates, dealerCity)} mi from ${dealerCity.split(',')[0]} HQ`
                              )}
                            </span>
                          </div>
                          
                          <div className="flex flex-wrap gap-1 mt-3">
                            {creator.skills.slice(0, 3).map((skill) => (
                              <span 
                                key={skill} 
                                className="bg-slate-50 text-slate-500 text-[9px] font-bold px-2 py-0.5 rounded"
                              >
                                {skill}
                              </span>
                            ))}
                            {creator.skills.length > 3 && (
                              <span className="text-[9px] font-bold text-slate-400 px-1">+{creator.skills.length - 3}</span>
                            )}
                                               <div className="mt-4 pt-3 border-t border-slate-50 flex justify-between items-center">
                            <span className="text-[10px] font-bold text-slate-400">
                              {creator.services.length} services listed
                            </span>
                            <span className="text-xs font-black text-slate-900 flex items-center gap-0.5">
                              {creator.specialty === 'Windshield Repair' || creator.specialty === 'Insurance Agency' ? (
                                <span className="text-[9.5px] text-amber-800 font-extrabold bg-amber-50 border border-amber-100 px-2 py-0.5 rounded-lg flex items-center gap-1">
                                  <span>🎁 Referral:</span>
                                  <span>${Math.min(...creator.services.map(s => s.price))} - ${Math.max(...creator.services.map(s => s.price))}</span>
                                </span>
                              ) : creator.services.some(s => s.priceDisplay) ? (
                                <span className="text-[10px] text-slate-500 font-bold bg-slate-100 px-1.5 py-0.5 rounded">Flexible Pricing</span>
                              ) : (
                                <>
                                  <span className="text-[10px] text-slate-400 font-bold">from</span> 
                                  ${Math.min(...creator.services.map(s => s.price))}
                                </>
                              )}
                            </span>
                          </div>        </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
        </div>

      {/* Creator Expanded View & Booking Hub - Custom Styled Full-screen split layout designed for maximum conversion */}
      {selectedCreator && selectedCreator.portfolioType === 'custom_ad_article' ? (
        <div 
          className="fixed inset-0 z-[10000] bg-zinc-950 w-screen h-screen overflow-y-auto animate-in fade-in duration-200 text-slate-900 custom-scrollbar"
          style={{ fontFamily: getFontFamily(selectedCreator.brandFont), backgroundColor: selectedCreator.brandColor || '#09090b' }}
        >
          {/* Floating Close trigger on whole viewport */}
          <button 
            onClick={() => setSelectedCreator(null)}
            className="fixed top-5 right-5 z-[12000] p-3 rounded-full bg-zinc-900 hover:bg-zinc-800 text-white hover:scale-110 active:scale-95 transition-all outline-hidden cursor-pointer flex items-center justify-center shadow-2xl w-12 h-12 border border-white/10"
            title="Close Full Screen Portfolio"
          >
            <X className="w-5 h-5" />
          </button>
          
          <div className="w-full min-h-screen p-4 sm:p-8 flex items-center justify-center">
            <CustomPortfolioView 
              creator={selectedCreator} 
              onBookConsult={onBookConsult} 
            />
          </div>
        </div>
      ) : selectedCreator && (
        <div 
          className="fixed inset-0 z-[10000] bg-zinc-950/85 backdrop-blur-md flex justify-center items-center p-4 md:p-8 overflow-y-auto custom-scrollbar animate-in fade-in duration-200 text-slate-900"
        >
          <div 
            className="relative w-full max-w-4xl bg-white rounded-[32px] shadow-2xl border border-slate-200/50 overflow-hidden flex flex-col max-h-[92vh] select-text"
            style={{ fontFamily: getFontFamily(selectedCreator.brandFont) }}
          >
            {/* Close trigger inside the card on top right */}
            <button 
              onClick={() => setSelectedCreator(null)}
              className="absolute top-4 right-4 z-[12000] p-2.5 rounded-full bg-black/60 hover:bg-black/80 text-white hover:scale-110 active:scale-95 transition-all outline-hidden cursor-pointer flex items-center justify-center shadow-lg w-10 h-10 border border-white/10"
              title="Close Profile Container"
            >
              <X className="w-5 h-5" />
            </button>

            {/* Scrollable Card Content Body */}
            <div className="overflow-y-auto custom-scrollbar flex-1 flex flex-col bg-white relative">
            
            {/* Creator Card Hub Header */}
            <div className="relative h-56 sm:h-64 md:h-72 shrink-0 shadow-inner" style={{ backgroundColor: themeColor }}>
              <div className="absolute top-4 left-4 z-10 font-sans">
                <button 
                  onClick={() => toggleFollow(selectedCreator.id)}
                  className={`p-2.5 rounded-full backdrop-blur-md border hover:scale-105 active:scale-95 transition-all ${
                    followedIds.includes(selectedCreator.id)
                      ? 'bg-rose-500 hover:bg-rose-600 text-white border-rose-500 shadow-md'
                      : 'bg-black/40 hover:bg-black/60 text-white border-white/20'
                  }`}
                  title={followedIds.includes(selectedCreator.id) ? "Bookmarked Partner" : "Follow Creator/Vendor"}
                >
                  <Heart className={`w-4 h-4 ${followedIds.includes(selectedCreator.id) ? 'fill-current' : ''}`} />
                </button>
              </div>

              {isVideoUrl(selectedCreator.bannerUrl) ? (
                <video 
                  src={selectedCreator.bannerUrl}
                  autoPlay
                  loop
                  muted
                  playsInline
                  className="w-full h-full object-cover opacity-85"
                />
              ) : (
                <img 
                  src={selectedCreator.bannerUrl}
                  alt="" 
                  className="w-full h-full object-cover opacity-35"
                />
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/40 to-transparent"></div>
              <div className="absolute bottom-6 left-8 right-8 flex items-end justify-between gap-4">
                <div className="flex items-end gap-4">
                  <div className="w-20 h-20 md:w-24 md:h-24 rounded-[22px] md:rounded-[28px] overflow-hidden border-2 border-white/40 shrink-0 shadow-2xl bg-zinc-900 flex items-center justify-center">
                    {isVideoUrl(selectedCreator.avatarUrl) ? (
                      <video 
                        src={selectedCreator.avatarUrl}
                        autoPlay
                        loop
                        muted
                        playsInline
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <img 
                        src={selectedCreator.avatarUrl}
                        alt={selectedCreator.name}
                        className="w-full h-full object-cover"
                      />
                    )}
                  </div>
                  <div>
                    <h3 className="font-black text-white text-2xl md:text-3xl leading-none tracking-tight mb-1.5">{selectedCreator.name}</h3>
                    <p className="text-xs md:text-sm font-black text-white/80 uppercase tracking-widest">{selectedCreator.specialty}</p>
                  </div>
                </div>
                {selectedCreator.brandSlogan && (
                  <div className="text-right hidden sm:block max-w-[280px]">
                    <p className="text-[11px] md:text-xs text-white/95 font-black tracking-tight italic drop-shadow-xs leading-relaxed">
                      ❝ {selectedCreator.brandSlogan} ❞
                    </p>
                  </div>
                )}
              </div>
            </div>

              {/* Action and Metric Stats Panel - Black and White Glass Layout */}
              <div className="grid grid-cols-3 text-center border-y border-black/10 bg-white/20 backdrop-blur-sm relative">
                <div className="py-3.5 border-r border-black/10">
                  <span className="text-[10px] uppercase font-black tracking-widest text-zinc-400 block">REELS</span>
                  <p className="text-sm font-black text-black mt-0.5">{selectedCreator.portfolio.length}</p>
                </div>
                <div className="py-3.5 border-r border-black/10">
                  <span className="text-[10px] uppercase font-black tracking-widest text-zinc-400 block">SCORE</span>
                  <p className="text-sm font-black text-black mt-0.5 flex items-center justify-center gap-0.5">
                    <Star className="w-4 h-4 text-black fill-current shrink-0" />
                    {selectedCreator.rating}
                  </p>
                </div>
                <div className="py-3.5">
                  <span className="text-[10px] uppercase font-black tracking-widest text-zinc-400 block">PARTNERS</span>
                  <p className="text-sm font-black text-black mt-0.5">
                    {localConnections.filter(c => c.status === 'CONNECTED').length + 3}
                  </p>
                </div>
              </div>

              {/* SOCIAL BIO / BRAND WRAPPER */}
              <div className="px-6 py-4 border-b border-black/10 text-left bg-white/10 relative">
                <p className="text-xs font-semibold text-zinc-700 leading-relaxed">
                  {selectedCreator.about || "Creative automotive media partner specializing in content production, dealership reels, photography, and live event broadcasts."}
                </p>
                <div className="flex flex-wrap gap-1.5 mt-3">
                  {selectedCreator.skills?.map((skill) => (
                    <span 
                      key={skill} 
                      className="text-[8.5px] font-bold text-zinc-800 bg-black/5 border border-black/5 px-2.5 py-0.5 rounded-full"
                    >
                      #{skill.replace(/\s+/g, '').toLowerCase()}
                    </span>
                  ))}
                </div>
              </div>
                   {/* Selector Tabs: Streamlined into two high-fidelity tabs */}
              <div className="sticky top-0 z-20 flex border-b border-black/10 bg-white/95 backdrop-blur-md overflow-x-auto no-scrollbar font-sans shadow-xs">
                {[
                  { id: 'PORTFOLIO' as const, label: '💼 SERVICES & BOOKING' },
                  { id: 'UPDATES' as const, label: '📱 SOCIAL FEED' },
                ].map((item) => {
                  const isActive = creatorDetailTab === item.id;
                  return (
                    <button
                      key={item.id}
                      onClick={() => setCreatorDetailTab(item.id)}
                      className={`flex-1 py-4 px-3 text-xs md:text-sm font-black uppercase tracking-widest text-center transition-all border-b-2 cursor-pointer ${
                        isActive 
                          ? 'bg-black/5 text-black border-black font-black' 
                          : 'border-transparent text-zinc-500 hover:text-black hover:bg-black/5'
                      }`}
                    >
                      {item.label}
                    </button>
                  );
                })}
              </div>

              {/* Core Details Content - Unified single robust scrolling region */}
              <div className="p-6 md:p-8 space-y-8 text-left bg-white relative">
                {creatorDetailTab === 'PORTFOLIO' && (
                  <>
                    {/* 1. 📽️ COMPANY INTRODUCTION VIDEO */}
                    <div className="space-y-4">
                      <h4 className="text-[11px] font-black uppercase tracking-widest flex items-center gap-1.5 border-b pb-2 text-slate-800" style={{ color: themeColor, borderColor: `${themeColor}20` }}>
                        <Video className="w-4 h-4 shrink-0" style={{ color: themeColor }} />
                        Company Introduction Video & Brand Spotlight
                      </h4>
                      <div className="relative aspect-video rounded-3xl overflow-hidden shadow-lg border border-slate-205 bg-slate-950 group">
                        <video 
                          src={selectedCreator.introVideoUrl || 'https://assets.mixkit.co/videos/preview/mixkit-car-drifting-on-a-wet-track-preview-33830-large.mp4'}
                          controls
                          autoPlay
                          muted
                          loop
                          playsInline
                          className="w-full h-full object-cover"
                        />
                        <div className="absolute top-3 left-3 bg-black/60 backdrop-blur-md text-white font-sans text-[8.5px] font-black uppercase px-2.5 py-1 rounded-full border border-white/10 select-none tracking-wider flex items-center gap-1.5">
                          <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse"></span>
                          🎬 Brand Spotlight & Capabilities Showcase
                        </div>
                      </div>
                    </div>

                    {/* 2. 🎬 DEALERSHIP PORTFOLIO MEDIA & REELS */}
                    <div className="space-y-4">
                      <h4 className="text-[11px] font-black uppercase tracking-widest flex items-center gap-1.5 border-b pb-2 text-slate-800" style={{ color: themeColor, borderColor: `${themeColor}20` }}>
                        <Camera className="w-4 h-4 shrink-0" style={{ color: themeColor }} />
                        Dealership Portfolio Media & Premium Reels
                      </h4>
                      {selectedCreator.portfolioType === 'custom_ad_article' ? (
                        <CustomPortfolioView 
                          creator={selectedCreator} 
                          onBookConsult={onBookConsult} 
                        />
                      ) : (
                        <div className="grid grid-cols-2 gap-3">
                          {selectedCreator.portfolio.map((item) => (
                            <div key={item.id} className="group relative rounded-2xl overflow-hidden bg-slate-950 aspect-[4/3] border border-slate-200">
                              {isVideoUrl(item.imageUrl) ? (
                                <video 
                                  src={item.imageUrl}
                                  autoPlay
                                  loop
                                  muted
                                  playsInline
                                  className="w-full h-full object-cover opacity-90 group-hover:scale-105 transition-transform duration-300"
                                />
                              ) : (
                                <img 
                                  src={item.imageUrl} 
                                  alt={item.title} 
                                  className="w-full h-full object-cover opacity-90 group-hover:scale-105 transition-transform duration-300"
                                  referrerPolicy="no-referrer"
                                />
                              )}
                              <div className="absolute inset-x-0 bottom-0 p-3 bg-gradient-to-t from-black/90 to-black/0 text-left">
                                <p className="text-[10px] font-black text-white truncate leading-none mb-1">{item.title}</p>
                                <p className="text-[8px] font-bold text-white/75 leading-none uppercase tracking-wider">{item.category}</p>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* 3. 📍 DISTANCE RESTRICTIONS (Geographic Match) */}
                    <div className="space-y-4">
                      <h4 className="text-[11px] font-black uppercase tracking-widest flex items-center gap-1.5 border-b pb-2 text-slate-800" style={{ color: themeColor, borderColor: `${themeColor}20` }}>
                        <MapPin className="w-4 h-4 shrink-0" style={{ color: themeColor }} />
                        Geographic Match & Travel Logistics
                      </h4>
                      <div className="p-4 rounded-[24px] border space-y-4" style={{ borderColor: `${themeColor}15`, backgroundColor: `${themeColor}05` }}>
                        {/* Interactive HQ city selection */}
                        <div className="flex flex-col sm:flex-row gap-3 justify-between items-start sm:items-center bg-white p-3 rounded-2xl border border-slate-200">
                          <div>
                            <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest block mb-0.5">Your Dealership Headquarters</span>
                            <select
                              value={dealerCity}
                              onChange={(e) => {
                                setDealerCity(e.target.value);
                                if (dealerProfile) {
                                  const updated = { ...dealerProfile, city: e.target.value };
                                  localStorage.setItem('flourish_dealer_profile', JSON.stringify(updated));
                                  setDealerProfile(updated);
                                }
                              }}
                              className="bg-transparent text-xs font-black text-slate-800 focus:outline-none cursor-pointer border-b border-indigo-200 hover:border-indigo-600 transition-colors pb-0.5"
                            >
                              <option value="Austin, TX">Austin, TX Headquarters</option>
                              <option value="Dallas, TX">Dallas, TX Headquarters</option>
                              <option value="Houston, TX">Houston, TX Headquarters</option>
                              <option value="San Antonio, TX">San Antonio, TX Headquarters</option>
                              <option value="Fort Worth, TX">Fort Worth, TX Headquarters</option>
                              <option value="El Paso, TX">El Paso, TX Headquarters</option>
                            </select>
                          </div>
                          <div className="sm:text-right">
                            <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest block mb-1">Creator Hub Base</span>
                            <span className="bg-slate-100 text-slate-700 text-[10px] font-black px-2.5 py-1 rounded-lg border border-slate-200">
                              📍 {selectedCreator.baseLocation}
                            </span>
                          </div>
                        </div>

                        {/* Travel distance matching metrics */}
                        {(selectedCreator.isNationwide || selectedCreator.about?.toLowerCase().includes("nationwide") || selectedCreator.skills?.includes("Nationwide Reach") || (selectedCreator.servicesProvided && selectedCreator.servicesProvided.includes("Nationwide"))) ? (
                          <div className="p-4 bg-emerald-50 rounded-2xl border border-emerald-150 flex gap-3 items-center justify-center text-center">
                            <Globe className="w-5 h-5 text-emerald-650 shrink-0" />
                            <div>
                              <h5 className="text-[10px] font-black text-emerald-950 uppercase tracking-widest leading-none mb-1">Nationwide Coverage Active</h5>
                              <p className="text-[10px] text-emerald-800 font-bold leading-normal mt-1">
                                This partner accepts clients across all physical coordinates. Standard travel limitations and radial transit surcharge fees are fully disabled.
                              </p>
                            </div>
                          </div>
                        ) : (
                          <>
                            <div className="grid grid-cols-2 gap-3">
                              <div className="bg-white p-3 rounded-2xl border border-slate-200 text-center flex flex-col justify-center items-center">
                                <span className="text-[8.5px] font-black text-slate-400 uppercase tracking-widest mb-1">HQ Distance</span>
                                <p className="text-xl font-black text-slate-900 leading-none">
                                  {getDistanceMiles(selectedCreator.coordinates, dealerCity)} <span className="text-[10px] text-slate-400 font-bold">miles</span>
                                </p>
                                <span className="text-[8px] text-slate-400 font-bold mt-1.5 uppercase">dynamic route transit</span>
                              </div>

                              <div className="bg-white p-3 rounded-2xl border border-indigo-100 text-center flex flex-col justify-center items-center">
                                <span className="text-[8.5px] font-black text-indigo-500 uppercase tracking-widest mb-1">Travel Limit Range</span>
                                <p className="text-xl font-black text-slate-900 leading-none">
                                  {selectedCreator.travelRadius} <span className="text-[10px] text-indigo-400 font-bold">miles</span>
                                </p>
                                <span className="text-[8px] text-indigo-400 font-bold mt-1.5 uppercase">included travel radius</span>
                              </div>
                            </div>

                            {/* Travel reimbursement condition alert box */}
                            {getDistanceMiles(selectedCreator.coordinates, dealerCity) > selectedCreator.travelRadius ? (
                              <div className="p-3.5 bg-amber-50 rounded-2xl border border-amber-150 flex gap-2.5 items-start">
                                <span className="text-base text-amber-600">⚠️</span>
                                <div className="flex-1">
                                  <h5 className="text-[9.5px] font-black text-amber-900 uppercase tracking-widest leading-none mb-1">Travel Restriction Active</h5>
                                  <p className="text-[10px] text-amber-800 font-semibold leading-relaxed">
                                    Transit distance exceeds {selectedCreator.name.split(' ')[0]}'s {selectedCreator.travelRadius} mile free threshold by <span className="font-extrabold text-amber-900">{getDistanceMiles(selectedCreator.coordinates, dealerCity) - selectedCreator.travelRadius} miles</span>. Compensation for overage ($0.65/mi) is required.
                                  </p>
                                </div>
                              </div>
                            ) : (
                              <div className="p-3.5 bg-emerald-50 rounded-2xl border border-emerald-150 flex gap-2.5 items-start">
                                <span className="text-base text-emerald-600">✅</span>
                                <div className="flex-1">
                                  <h5 className="text-[9.5px] font-black text-emerald-950 uppercase tracking-widest leading-none mb-1">No Travel Surcharge</h5>
                                  <p className="text-[10px] text-emerald-800 font-semibold leading-relaxed">
                                    This creator's base location is within your <span className="font-extrabold underline">{selectedCreator.travelRadius} mile</span> limit. Zero mileage surcharge applies!
                                  </p>
                                </div>
                              </div>
                            )}
                          </>
                        )}
                      </div>
                    </div>

                    {/* 4. 🔥 PROBLEMS THE VENDOR SOLVES */}
                    <div className="space-y-4">
                      <h4 className="text-[11px] font-black uppercase tracking-widest flex items-center gap-1.5 border-b pb-2 text-slate-800" style={{ color: themeColor, borderColor: `${themeColor}20` }}>
                        <CheckCircle className="w-4 h-4 shrink-0" style={{ color: themeColor }} />
                        Dealership Business Problems We Solve
                      </h4>
                      <div className="grid grid-cols-1 gap-2.5">
                        {SPECIFIC_PROBLEMS.filter(p => p.matches(selectedCreator)).map((p) => (
                          <div key={p.key} className={`p-4 rounded-3xl border transition-all ${p.bgColor} flex gap-3 text-left`}>
                            <div className="text-lg pt-0.5">🎯</div>
                            <div>
                              <h5 className="text-xs font-black uppercase tracking-tight leading-none mb-1 text-slate-900">
                                {p.label}
                              </h5>
                              <p className="text-[11px] text-slate-700 font-semibold leading-normal">
                                {p.description}
                              </p>
                            </div>
                          </div>
                        ))}
                        {SPECIFIC_PROBLEMS.filter(p => p.matches(selectedCreator)).length === 0 && (
                          <div className="p-4 rounded-2xl border border-slate-150 bg-slate-50 text-slate-500 text-center text-xs font-semibold">
                            Tailored custom content, physical walkarounds, organic dealership growth, and premium media assets.
                          </div>
                        )}
                      </div>
                    </div>

                    {/* 5. ✨ SERVICES & OFFERS CATALOG */}
                    <div className="space-y-4">
                      <div className="flex justify-between items-center pb-2 border-b border-zinc-100" style={{ borderColor: `${themeColor}20` }}>
                        <h4 className="text-[11px] font-black uppercase tracking-widest flex items-center gap-1.5 text-slate-800" style={{ color: themeColor }}>
                          <Briefcase className="w-4 h-4 shrink-0" style={{ color: themeColor }} />
                          Services Offered & Product Pricing
                        </h4>
                        <span className="text-[9px] font-black text-indigo-600 bg-indigo-50 px-2.5 py-0.5 rounded-full uppercase">Instant Select</span>
                      </div>
                      <p className="text-[10px] text-zinc-500 font-semibold uppercase italic leading-relaxed">
                        💡 Click any service below to automatically pre-configure the consultation form below with targeted package notes!
                      </p>
                      <div className="space-y-3 mt-4">
                        {selectedCreator.services.map((service, idx) => {
                          const isSpecialtyReferral = selectedCreator.specialty === 'Windshield Repair' || selectedCreator.specialty === 'Insurance Agency';
                          const priceTextOnCard = isSpecialtyReferral ? `🎁 Referral: $${service.price}` : (service.priceDisplay || `$${service.price}`);
                          
                          return (
                            <div 
                              key={idx} 
                              onClick={() => {
                                setProjectNotes(`Interested in Service/Offer: ${service.name} (${priceTextOnCard}). ${service.description}`);
                                const formElement = document.getElementById('consultation-booking-form');
                                if (formElement) {
                                  formElement.scrollIntoView({ behavior: 'smooth' });
                                }
                              }}
                              className="p-4 bg-zinc-50 hover:bg-indigo-50/40 hover:border-indigo-200 rounded-2xl border border-zinc-150 cursor-pointer transition-all group relative overflow-hidden text-left"
                            >
                              <div className="flex justify-between items-start gap-2">
                                <h5 className="text-xs font-black text-slate-900 group-hover:text-indigo-600 transition-colors uppercase">{service.name}</h5>
                                <span className="text-xs font-black text-slate-900 bg-white/80 border border-slate-200 px-2 py-0.5 rounded-lg shrink-0">
                                  {priceTextOnCard}
                                </span>
                              </div>
                              <p className="text-[11px] text-slate-500 font-semibold mt-1 leading-normal">
                                {service.description}
                              </p>
                              <div className="mt-2 flex items-center gap-1 text-[8.5px] font-black uppercase text-indigo-600 opacity-0 group-hover:opacity-100 transition-opacity">
                                <span>⚡ Click to pre-fill campaign consultation form below</span>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    {/* 6. ⭐ TESTIMONIALS / REVIEWS */}
                    <div className="space-y-4">
                      <h4 className="text-[11px] font-black uppercase tracking-widest flex items-center gap-1.5 border-b pb-2 text-slate-800" style={{ color: themeColor, borderColor: `${themeColor}20` }}>
                        <Star className="w-4 h-4 shrink-0 fill-current" style={{ color: themeColor }} />
                        Testimonials & Client Reviews
                      </h4>
                      
                      {/* Testimonial post box */}
                      <div className="p-4 bg-slate-50 rounded-2xl border border-slate-150">
                        <h5 className="text-[10px] font-black text-slate-900 uppercase">Write a review</h5>
                        
                        {reviewSubmitted ? (
                          <p className="text-[10px] text-indigo-600 font-bold mt-2 flex items-center gap-1">
                            <CheckCircle className="w-3.5 h-3.5 text-emerald-500" />
                            Thank you! Your feedback strengthens matching integrity.
                          </p>
                        ) : (
                          <form onSubmit={handleAddReview} className="mt-2.5 space-y-3">
                            <div className="flex items-center gap-2">
                              <span className="text-[10px] font-bold text-slate-450">Rating:</span>
                              <div className="flex gap-1">
                                {[1,2,3,4,5].map((star) => (
                                  <button
                                    key={star}
                                    type="button"
                                    onClick={() => setNewReviewRating(star)}
                                    className="text-amber-400 hover:scale-110 transition-transform"
                                  >
                                    {star <= newReviewRating ? (
                                      <Star className="w-4.5 h-4.5 fill-amber-450" />
                                    ) : (
                                      <Star className="w-4.5 h-4.5 text-slate-300" />
                                    )}
                                  </button>
                                ))}
                              </div>
                            </div>

                            <textarea
                              placeholder="Describe your collaboration outline & final marketing production quality..."
                              value={newReviewComment}
                              onChange={(e) => setNewReviewComment(e.target.value)}
                              rows={2}
                              className="w-full bg-white border border-slate-200 px-3.5 py-2 rounded-xl text-xs font-semibold placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-black"
                            />

                            <button 
                              type="submit"
                              className="px-4 py-1.5 bg-slate-900 text-white font-black text-[9px] uppercase tracking-widest rounded-lg hover:bg-black transition-colors"
                            >
                              Submit Testimonial
                            </button>
                          </form>
                        )}
                      </div>

                      {/* Previous Reviews list */}
                      <div className="space-y-3.5 mt-4">
                        {selectedCreator.reviews.map((rev) => (
                          <div key={rev.id} className="border-b border-slate-100 pb-3 last:border-0 text-left">
                            <div className="flex justify-between items-start">
                              <div>
                                <span className="text-xs font-black text-slate-900 uppercase">{rev.dealerName}</span>
                                <span className="text-[9px] font-bold text-slate-400 ml-2">{rev.date}</span>
                              </div>
                              <div className="flex items-center gap-0.5">
                                <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
                                <span className="text-[10px] font-black text-slate-900">{rev.rating}</span>
                              </div>
                            </div>
                            <p className="text-[11px] text-slate-600 font-semibold mt-1 leading-normal italic">
                              "{rev.comment}"
                            </p>
                            {rev.reply && (
                              <div className="ml-4 mt-2 p-3 bg-indigo-50/60 rounded-xl border border-indigo-100/50 flex flex-col gap-0.5">
                                <div className="flex justify-between items-center text-[9px] uppercase font-black text-indigo-700">
                                  <span>Response from {selectedCreator.name.split(' ')[0]}</span>
                                  <span>{rev.replyDate || rev.date}</span>
                                </div>
                                <p className="text-[10.5px] text-slate-700 font-semibold italic">
                                  "{rev.reply}"
                                </p>
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* 7. 📅 CONSULTATION BOOKING FORM */}
                    <div id="consultation-booking-form" className="p-5 rounded-[28px] bg-zinc-950 text-white border border-zinc-800">
                      <h4 className="text-[11px] font-black text-amber-400 uppercase tracking-widest mb-4 flex items-center gap-2">
                        <Calendar className="w-4 h-4 text-amber-400" />
                        Campaign Consultation Scheduling Panel
                      </h4>
                      
                      {bookingSuccess ? (
                        <div className="text-center py-6 space-y-3 bg-white/5 rounded-2xl p-4">
                          <CheckCircle className="w-10 h-10 text-emerald-400 mx-auto animate-bounce" />
                          <h5 className="text-sm font-black text-white uppercase">
                            CONSULTATION RECORDED
                          </h5>
                          <p className="text-[11px] text-emerald-300 font-semibold leading-relaxed">
                            Matched core signals! A representative requested booking slot: {bookingSlot}. Shift to the CRM Creative Hub tab on the home view to manage this direct campaign pipeline ticket.
                          </p>
                        </div>
                      ) : (
                        <form onSubmit={handleConfirmBooking} className="space-y-4">
                          {/* Select Date Slot */}
                          <div>
                            <label className="block text-[9px] font-black text-indigo-300 uppercase tracking-widest mb-1.5">
                              Select Consultation Slot
                            </label>
                            <select
                              value={bookingSlot}
                              onChange={(e) => setBookingSlot(e.target.value)}
                              className="w-full bg-white/10 border border-white/15 px-3 py-2.5 rounded-xl text-xs font-bold text-white focus:outline-none focus:ring-1 focus:ring-amber-400"
                            >
                              {selectedCreator.schedule.map((slot) => (
                                <option key={slot} value={slot} className="text-slate-900 bg-white font-sans font-bold">
                                  {slot}
                                </option>
                              ))}
                            </select>
                          </div>

                          {/* Client Form inputs */}
                          <div className="grid grid-cols-2 gap-3">
                            <div>
                              <label className="block text-[8.5px] font-black text-indigo-300 uppercase tracking-widest mb-1">Dealership Name</label>
                              <input 
                                type="text" 
                                required
                                placeholder="BMW of Dallas"
                                value={dealerName}
                                onChange={(e) => setDealerName(e.target.value)}
                                className="w-full bg-white/10 border border-white/15 px-3 py-2 rounded-xl text-xs font-semibold placeholder-indigo-300/50 text-white focus:outline-none focus:ring-1 focus:ring-amber-400"
                              />
                            </div>
                            <div>
                              <label className="block text-[8.5px] font-black text-indigo-300 uppercase tracking-widest mb-1">Contact Email</label>
                              <input 
                                type="email" 
                                required
                                placeholder="manager@bmwdallas.com"
                                value={dealerEmail}
                                onChange={(e) => setDealerEmail(e.target.value)}
                                className="w-full bg-white/10 border border-white/15 px-3 py-2 rounded-xl text-xs font-semibold placeholder-indigo-300/50 text-white focus:outline-none focus:ring-1 focus:ring-amber-400"
                              />
                            </div>
                          </div>

                          <div>
                            <label className="block text-[8.5px] font-black text-indigo-300 uppercase tracking-widest mb-1">
                              Campaign Requirements & Focus Notes
                            </label>
                            <textarea 
                              rows={3}
                              placeholder="Looking to shoot high FPS walkarounds of incoming performance models, configure organic Facebook walkarounds, or align media timelines..."
                              value={projectNotes}
                              onChange={(e) => setProjectNotes(e.target.value)}
                              className="w-full bg-white/10 border border-white/15 px-3 py-2 rounded-xl text-xs font-semibold placeholder-indigo-300/50 text-white focus:outline-none focus:ring-1 focus:ring-amber-400 resize-none font-sans"
                            />
                          </div>

                          <button
                            type="submit"
                            className="w-full bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-[10px] tracking-widest uppercase py-3 rounded-xl transition-all flex items-center justify-center gap-1.5 mt-2 cursor-pointer"
                          >
                            Schedule Consultation Campaign
                            <ArrowRight className="w-3.5 h-3.5" />
                          </button>
                        </form>
                      )}
                    </div>
                  </>
                )}

                {/* 📱 SECOND TAB: SOCIAL FEED CHANNEL */}
                {creatorDetailTab === 'UPDATES' && (
                  <div className="space-y-4 pt-1 text-left">
                    <h4 className="text-[11px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-1.5 pb-2 border-b border-slate-100">
                      <Megaphone className="w-4 h-4 text-rose-500 shrink-0" />
                      Live News & Broadcast feed
                    </h4>
                    
                    {selectedCreator.news && selectedCreator.news.length > 0 ? (
                      <div className="space-y-4">
                        {selectedCreator.news.map((item) => {
                          const commentsList = item.comments || [];
                          const likesCount = item.likes || 0;
                          const hasLiked = !!item.likedByUser;
                          
                          return (
                            <div 
                              key={item.id} 
                              className="bg-white border border-slate-200 rounded-[24px] overflow-hidden shadow-xs flex flex-col text-left transition-all hover:border-slate-300"
                            >
                              {/* Social Header */}
                              <div className="p-4 flex items-center justify-between border-b border-slate-50">
                                <div className="flex items-center gap-3">
                                  <div className="w-9 h-9 rounded-full bg-slate-900 flex items-center justify-center text-white font-black text-xs">
                                    {selectedCreator.name ? selectedCreator.name.charAt(0) : 'v'}
                                  </div>
                                  <div>
                                    <h5 className="text-[11px] font-black text-slate-900 uppercase tracking-tight leading-none flex items-center gap-1.5">
                                      {selectedCreator.name}
                                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" title="Verified Creator Account"></span>
                                    </h5>
                                    <span className="text-[9px] font-bold text-slate-400 block mt-1 uppercase tracking-wider">{item.date} • BROADCAST UPDATE</span>
                                  </div>
                                </div>
                              </div>

                              {/* Social Body */}
                              <div className="p-4 space-y-2">
                                <h4 className="text-xs font-black text-slate-900 leading-tight uppercase tracking-tight">{item.title}</h4>
                                <p className="text-[11.5px] text-slate-600 font-semibold leading-relaxed">
                                  {item.content}
                                </p>
                              </div>

                              {/* Interactive Action Indicators */}
                              <div className="px-4 py-2 bg-slate-50/50 border-t border-b border-slate-50 flex items-center gap-4 text-[10px] font-bold text-slate-500">
                                <button
                                  type="button"
                                  onClick={() => handleLikePost(selectedCreator.id, item.id)}
                                  className={`flex items-center gap-1.5 py-1 px-2.5 rounded-lg transition-all cursor-pointer ${
                                    hasLiked 
                                      ? 'text-rose-600 bg-rose-50 font-black' 
                                      : 'hover:bg-slate-150 hover:text-slate-800'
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

                              {/* Comments Thread */}
                              <div className="p-4 bg-slate-50/20 space-y-3">
                                {commentsList.length > 0 && (
                                  <div className="space-y-2.5 border-b border-slate-100 pb-3">
                                    {commentsList.map((comment: any) => (
                                      <div key={comment.id} className="text-left bg-slate-50 p-2.5 rounded-xl border border-slate-150">
                                        <div className="flex justify-between items-center text-[9px] uppercase font-bold text-slate-400">
                                          <span className="font-extrabold text-slate-700">{comment.author}</span>
                                          <span>{comment.date}</span>
                                        </div>
                                        <p className="text-xs font-medium text-slate-600 mt-1 leading-relaxed">{comment.text}</p>
                                      </div>
                                    ))}
                                  </div>
                                )}

                                {/* Comment Submission box */}
                                <form 
                                  onSubmit={(e) => {
                                    e.preventDefault();
                                    const txt = bulletinCommentDrafts[item.id] || '';
                                    if (!txt.trim()) return;
                                    handleAddComment(selectedCreator.id, item.id, txt);
                                    setBulletinCommentDrafts(prev => ({ ...prev, [item.id]: '' }));
                                  }}
                                  className="flex gap-2"
                                >
                                  <input 
                                    type="text"
                                    placeholder="Add a comment on this bulletin..."
                                    value={bulletinCommentDrafts[item.id] || ''}
                                    onChange={(e) => setBulletinCommentDrafts(prev => ({ ...prev, [item.id]: e.target.value }))}
                                    className="flex-1 bg-white border border-slate-200 px-3 py-1.5 rounded-xl text-xs font-medium placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-slate-400"
                                  />
                                  <button 
                                    type="submit"
                                    className="px-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-[10px] font-black uppercase tracking-wider transition-colors shrink-0 flex items-center justify-center gap-1 cursor-pointer"
                                  >
                                    <Send className="w-3 h-3" />
                                  </button>
                                </form>
                              </div>

                            </div>
                          );
                        })}
                      </div>
                    ) : (
                      <p className="text-[10px] font-bold text-slate-400 italic">No news updates or live broadcast feeds published yet.</p>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
          </>
        )}
      </div>
    </div>
  );
};
