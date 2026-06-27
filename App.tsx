
import React, { useState, useEffect, createContext, useContext, useMemo } from 'react';
import { ChatInbox } from './ChatInbox';
import { AnimatePresence } from 'framer-motion';
import { supabase } from './lib/supabase';
import LoginScreen from './LoginScreen';
import { Search } from 'lucide-react';
import { IncomeBreakdown } from './components/earned-income/IncomeBreakdown';
import { OpportunitiesPipeline } from './components/opportunities-pipeline/OpportunitiesPipeline';
import { ContactsBreakdown } from './components/contacts/ContactsBreakdown';
import { ActiveConversations } from './components/conversations/ActiveConversations';
import { BreakUpsBreakdown } from './components/break-ups/BreakUpsBreakdown';
import { DeadDealsBreakdown } from './components/dead-deals/DeadDealsBreakdown';
import { WitheringBreakdown } from './components/withering/WitheringBreakdown';
import { DatabaseBreakdown } from './components/db-health/DatabaseBreakdown';
import { CalendarView } from './components/calendar/CalendarView';
import { SettingsView } from './components/settings/SettingsView';
import { SettingsButton } from './components/dashboard/SettingsButton';
import { LogoutButton } from './components/dashboard/LogoutButton';
import { UserManagementButton } from './components/dashboard/UserManagementButton';
import { NotificationsButton } from './components/dashboard/NotificationsButton';
import { FeedSection } from './components/dashboard/FeedSection';
import { AppsSection } from './components/dashboard/AppsSection';
import { AiCommandSection } from './components/dashboard/AiCommandSection';
import { AiCommandView } from './components/dashboard/AiCommandView';
import { QuickActionsSection } from './components/dashboard/QuickActionsSection';
import { NewContactModal } from './components/contacts/NewContactModal';
import { UserManagementView } from './components/user-management/UserManagementView';
import { NotificationsView } from './components/dashboard/NotificationsView';
import { AgyntSyncApp } from './components/apps/agyantsync/AgyntSyncApp';
import { LeadForm } from './components/marketing/LeadForm';
import { ProspectingTool } from './components/dashboard/ProspectingTool';
import { EnterpriseManagement } from './components/enterprise/EnterpriseManagement';
import { BulkUpload } from './components/dashboard/BulkUpload';

import { SetupWizard } from './components/dashboard/SetupWizard';
import { GlobalSearch } from './components/dashboard/GlobalSearch';
import { DealerMarketplace } from './components/marketplace/DealerMarketplace';
import { CreatorDashboard } from './components/marketplace/CreatorDashboard';
import { DealerCRM } from './components/marketplace/DealerCRM';
import { INITIAL_CREATORS, Creator } from './components/marketplace/creatorData';
import { INITIAL_BOOKINGS, BookingOpportunity } from './components/marketplace/bookingState';

interface AppContextType {
  userProfile: any | null;
  tenantId: string | null;
  refreshProfile: () => Promise<void>;
  openAddContact?: (prefill?: any) => void;
}

const AppContext = createContext<AppContextType>({
  userProfile: null,
  tenantId: null,
  refreshProfile: async () => {},
});

export const useApp = () => useContext(AppContext);

type AppView = 'main' | 'earned-income' | 'opportunities-pipeline' | 'contacts-breakdown' | 'active-conversations' | 'breakups-breakdown' | 'deaddeals-analysis' | 'withering-breakdown' | 'contact-database' | 'calendar-view' | 'settings' | 'user-management' | 'ai-command' | 'notifications' | 'agyantsync-app' | 'lead-form' | 'enterprise-management' | 'chat-inbox';

const parseDbCreator = (dbRow: any): Creator => {
  let aboutText = dbRow.about || '';
  let websiteUrl = '';
  let phone = '';
  let email = '';
  let logoUrl = '';

  if (dbRow.about && dbRow.about.trim().startsWith('{')) {
    try {
      const parsed = JSON.parse(dbRow.about);
      aboutText = parsed.text || '';
      websiteUrl = parsed.websiteUrl || '';
      phone = parsed.phone || '';
      email = parsed.email || '';
      logoUrl = parsed.logoUrl || '';
    } catch (e) {
      console.error("Failed to parse creator about JSON:", e);
    }
  }

  return {
    id: `creator_usr_${dbRow.id}`,
    name: dbRow.name,
    specialty: dbRow.specialty,
    avatarUrl: dbRow.avatar_url || 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&auto=format&fit=crop&q=80',
    bannerUrl: dbRow.banner_url || 'https://images.unsplash.com/photo-1542282088-72c9c27ed0cd?w=800&auto=format&fit=crop&q=80',
    rating: Number(dbRow.rating) || 5.0,
    reviewCount: Number(dbRow.review_count) || 0,
    reviews: [],
    skills: dbRow.skills || [],
    services: [],
    portfolio: [],
    about: aboutText,
    schedule: dbRow.schedule || ['Monday 10:00 AM', 'Wednesday 2:00 PM', 'Friday 4:30 PM'],
    equipment: dbRow.equipment || [],
    travelRadius: dbRow.travel_radius || 50,
    baseLocation: dbRow.base_location || 'Austin, TX',
    coordinates: { lat: Number(dbRow.latitude) || 30.2672, lng: Number(dbRow.longitude) || -97.7431 },
    vendorType: dbRow.vendor_type || 'creative',
    servicesProvided: dbRow.services_provided || [],
    brandColor: dbRow.brand_color || '#4f46e5',
    brandSlogan: dbRow.brand_slogan || '',
    brandFont: dbRow.brand_font || 'Inter',
    isNationwide: dbRow.is_nationwide || false,
    websiteUrl,
    phone,
    email,
    logoUrl,
  };
};

const App: React.FC = () => {
  const [session, setSession] = useState<any>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [bootError, setBootError] = useState<string | null>(null);
  const [activeView, setActiveView] = useState<AppView>('main');
  const [isAddContactOpen, setIsAddContactOpen] = useState(false);
  const [addContactPrefill, setAddContactPrefill] = useState<any>(null);
  const [isProspectingOpen, setIsProspectingOpen] = useState(false);
  const [prospectingQuery, setProspectingQuery] = useState('');
  const [isBulkUploadOpen, setIsBulkUploadOpen] = useState(false);
  const [userProfile, setUserProfile] = useState<any>(null);
  const [notificationCount, setNotificationCount] = useState(0);
  const [onboardingCompleted, setOnboardingCompleted] = useState<boolean>(false);
  const [isFloatingChatOpen, setIsFloatingChatOpen] = useState<boolean>(false);

  useEffect(() => {
    if (session?.user) {
      const isCompleted = localStorage.getItem(`onboarding_completed_${session.user.id}`) === 'true' || 
                          session.user.user_metadata?.onboarding_completed === true;
      setOnboardingCompleted(isCompleted);
    }
  }, [session]);

  // Synchronized Multi-Role Creator Hub States
  const [creators, setCreators] = useState<Creator[]>(() => {
    const saved = localStorage.getItem('flourish_creators');
    if (saved) {
      try {
        const parsed = JSON.parse(saved) as Creator[];
        return parsed.map(c => ({
          ...c,
          reviews: c.reviews || [],
          skills: c.skills || [],
          services: c.services || [],
          portfolio: c.portfolio || [],
          schedule: c.schedule || [],
          equipment: c.equipment || [],
          news: c.news || []
        }));
      } catch (e) {
        return INITIAL_CREATORS;
      }
    }
    return INITIAL_CREATORS;
  });
  const [bookings, setBookings] = useState<BookingOpportunity[]>(() => {
    const saved = localStorage.getItem('flourish_bookings');
    return saved ? JSON.parse(saved) : INITIAL_BOOKINGS;
  });
  const [activeRole, setActiveRole] = useState<'dealer'>(() => {
    return 'dealer';
  });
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

  const handleToggleFollow = (creatorId: string) => {
    setFollowedIds(prev => 
      prev.includes(creatorId) 
        ? prev.filter(id => id !== creatorId) 
        : [...prev, creatorId]
    );
  };

  const [dealerSubTab, setDealerSubTab] = useState<'directory' | 'crm'>('directory');
  const [dashboardTab, setDashboardTab] = useState<'marketplace' | 'systems'>(() => {
    return (localStorage.getItem('flourish_dashboard_tab') as any) || 'marketplace';
  });
  const [currentCreatorId, setCurrentCreatorId] = useState<string>(() => {
    return localStorage.getItem('flourish_current_creator_id') || 'creator_1';
  });

  const currentCreator = useMemo<Creator>(() => {
    if (session?.user) {
      const creatorId = `creator_usr_${session.user.id}`;
      const found = creators.find((c) => c.id === creatorId);
      if (found) return found;

      const first = userProfile?.first_name || session?.user?.user_metadata?.first_name || 'Tyler';
      const last = userProfile?.last_name || session?.user?.user_metadata?.last_name || 'Smith';
      return {
        id: creatorId,
        name: `${first} ${last}`,
        specialty: 'Automotive Cinema Specialist',
        avatarUrl: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&auto=format&fit=crop&q=80',
        bannerUrl: 'https://images.unsplash.com/photo-1542282088-72c9c27ed0cd?w=800&auto=format&fit=crop&q=80',
        rating: 4.9,
        reviewCount: 1,
        reviews: [],
        skills: ['Cinematic B-Roll', 'POV Tracking', 'Drone Pilot'],
        services: [
          { name: 'Standard Showroom Consultation Package', price: 350, description: '15-minute diagnostic session with custom media proposal.' }
        ],
        portfolio: [
          { id: 'p_init_1', title: 'Showroom Dawn Runway', category: 'UHD Showcase', imageUrl: 'https://images.unsplash.com/photo-1503376780353-7e6692767b70?w=500&auto=format&fit=crop&q=80', description: 'Configured showcase cinematic segment.' }
        ],
        about: 'Automotive media producer specializing in premium cinematic B-Roll and showcase content.',
        schedule: ['Monday 10:00 AM', 'Wednesday 2:00 PM', 'Friday 4:30 PM'],
        equipment: ['Sony A7SIII Cinema Rig', 'DJI Mavic 3 Pro Drone', 'Rode Wireless Microphones'],
        travelRadius: 50,
        baseLocation: 'Austin, TX',
        coordinates: { lat: 30.2672, lng: -97.7431 },
        vendorType: 'creative',
        servicesProvided: ['Cinematic B-Roll', 'POV Tracking'],
        news: [],
        brandColor: '#4f46e5',
        brandSlogan: '',
        brandFont: 'Inter'
      };
    }
    return creators.find((c) => c.id === currentCreatorId) || creators[0] || {
      id: 'creator_fallback_temp',
      name: 'Alex Rivera',
      specialty: 'Automotive Cinema Specialist',
      avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
      bannerUrl: 'https://images.unsplash.com/photo-1542282088-72c9c27ed0cd?w=800&auto=format&fit=crop&q=80',
      rating: 4.9,
      reviewCount: 1,
      reviews: [],
      skills: ['Cinematic B-Roll', 'POV Tracking', 'Drone Pilot'],
      services: [
        { name: 'Standard Showroom Consultation Package', price: 350, description: '15-minute diagnostic session with custom media proposal.' }
      ],
      portfolio: [],
      about: 'Automotive media producer specializing in premium cinematic B-Roll and showcase content.',
      schedule: ['Monday 10:00 AM', 'Wednesday 2:00 PM', 'Friday 4:30 PM'],
      equipment: ['Sony A7SIII Cinema Rig', 'DJI Mavic 3 Pro Drone', 'Rode Wireless Microphones'],
      travelRadius: 50,
      baseLocation: 'Austin, TX',
      coordinates: { lat: 30.2672, lng: -97.7431 },
      vendorType: 'creative',
      servicesProvided: ['Cinematic B-Roll', 'POV Tracking'],
      news: [],
      brandColor: '#4f46e5',
      brandSlogan: '',
      brandFont: 'Inter'
    };
  }, [creators, currentCreatorId, session, userProfile]);

  useEffect(() => {
    localStorage.setItem('flourish_creators', JSON.stringify(creators));
  }, [creators]);

  const loadCreatorsFromSupabase = async () => {
    if (!supabase) return;
    try {
      const { data: profiles, error: profileErr } = await supabase
        .from('vendor_profiles')
        .select('*');
        
      if (profileErr) throw profileErr;
      if (!profiles) return;
      
      const { data: portfolios } = await supabase
        .from('vendor_portfolios')
        .select('*');
        
      const { data: services } = await supabase
        .from('vendor_services')
        .select('*');
        
      const portfolioMap: Record<string, any[]> = {};
      if (portfolios) {
        portfolios.forEach(p => {
          if (!portfolioMap[p.vendor_id]) portfolioMap[p.vendor_id] = [];
          portfolioMap[p.vendor_id].push({
            id: p.id,
            title: p.title,
            category: p.category,
            imageUrl: p.image_url,
            description: p.description
          });
        });
      }
      
      const serviceMap: Record<string, any[]> = {};
      if (services) {
        services.forEach(s => {
          if (!serviceMap[s.vendor_id]) serviceMap[s.vendor_id] = [];
          serviceMap[s.vendor_id].push({
            name: s.name,
            price: Number(s.price) || 0,
            description: s.description,
            priceDisplay: `$${s.price}`
          });
        });
      }
      
      const dbCreators = profiles.map(p => {
        const creator = parseDbCreator(p);
        return {
          ...creator,
          portfolio: portfolioMap[p.id] || [],
          services: serviceMap[p.id] || []
        };
      });
      
      setCreators(prev => {
        const list = [...prev];
        dbCreators.forEach(dbc => {
          const idx = list.findIndex(c => c.id === dbc.id);
          if (idx !== -1) {
            list[idx] = dbc;
          } else {
            list.push(dbc);
          }
        });
        return list;
      });
      
      if (session?.user) {
        const myUid = session.user.id;
        const hasMyRepo = profiles.some(p => p.id === myUid);
        if (!hasMyRepo) {
          const first = userProfile?.first_name || session?.user?.user_metadata?.first_name || 'Tyler';
          const last = userProfile?.last_name || session?.user?.user_metadata?.last_name || 'Smith';
          const email = session?.user?.email || 'tyler.smith0313@gmail.com';
          const name = `${first} ${last}`;
          
          const defaultAbout = {
            text: 'Automotive media producer specializing in premium cinematic B-Roll and showcase content.',
            websiteUrl: 'https://flourishmedia.co',
            phone: '512-555-0199',
            email: email,
            logoUrl: 'https://images.unsplash.com/photo-1614162692292-7ac56d7f7f1e?w=150&auto=format&fit=crop&q=80'
          };
          
          await supabase.from('vendor_profiles').insert({
            id: myUid,
            name: name,
            specialty: 'Automotive Cinema Specialist',
            vendor_type: 'creative',
            avatar_url: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&auto=format&fit=crop&q=80',
            banner_url: 'https://images.unsplash.com/photo-1542282088-72c9c27ed0cd?w=800&auto=format&fit=crop&q=80',
            skills: ['Cinematic B-Roll', 'POV Tracking', 'Drone Pilot'],
            about: JSON.stringify(defaultAbout),
            brand_color: '#4f46e5',
            brand_font: 'Inter',
            brand_slogan: 'Visuals as powerful as structural engineering.',
            equipment: ['Sony A7SIII Cinema Rig', 'DJI Mavic 3 Pro Drone', 'Rode Wireless Microphones'],
            travel_radius: 50,
            base_location: 'Austin, TX',
            is_nationwide: false,
            services_provided: ['Cinematic B-Roll', 'POV Tracking']
          });
          
          await supabase.from('vendor_services').insert({
            vendor_id: myUid,
            name: 'Standard Showroom Consultation Package',
            price: 350,
            description: '15-minute diagnostic session with custom media proposal.'
          });
          
          await supabase.from('vendor_portfolios').insert({
            vendor_id: myUid,
            title: 'Showroom Dawn Runway',
            category: 'UHD Showcase',
            image_url: 'https://images.unsplash.com/photo-1503376780353-7e6692767b70?w=500&auto=format&fit=crop&q=80',
            description: 'Configured showcase cinematic segment.'
          });
          
          setTimeout(loadCreatorsFromSupabase, 500);
        } else {
          const creatorId = `creator_usr_${myUid}`;
          setCurrentCreatorId(creatorId);
        }
      }
    } catch (err) {
      console.error("Failed to sync creators from Supabase:", err);
    }
  };

  useEffect(() => {
    if (session) {
      loadCreatorsFromSupabase();
    }
  }, [session, userProfile]);

  useEffect(() => {
    localStorage.setItem('flourish_bookings', JSON.stringify(bookings));
  }, [bookings]);

  useEffect(() => {
    localStorage.setItem('flourish_active_role', activeRole);
  }, [activeRole]);

  useEffect(() => {
    localStorage.setItem('flourish_current_creator_id', currentCreatorId);
  }, [currentCreatorId]);

  useEffect(() => {
    localStorage.setItem('flourish_dashboard_tab', dashboardTab);
  }, [dashboardTab]);

  useEffect(() => {
    const handleSwitch = (e: Event) => {
      const customEvent = e as CustomEvent;
      if (customEvent.detail) {
        if (customEvent.detail.tab) {
          setDashboardTab(customEvent.detail.tab);
        }
        if (customEvent.detail.subTab) {
          setDealerSubTab(customEvent.detail.subTab);
        }
      }
    };
    window.addEventListener('flourish_switch_tab', handleSwitch);
    return () => window.removeEventListener('flourish_switch_tab', handleSwitch);
  }, []);

  const handleBookConsultInApp = (
    creatorId: string,
    slot: string,
    dealerName: string,
    email: string,
    phone: string,
    notes: string
  ) => {
    const targetCreator = creators.find((c) => c.id === creatorId);
    if (!targetCreator) return;

    const baseServicePrice = targetCreator.services[0]?.price || 300;
    const baseServiceName = targetCreator.services[0]?.name || "Consultation Package";

    const newBooking: BookingOpportunity = {
      id: `book_${Date.now()}`,
      creatorId,
      dealerName,
      email,
      phone,
      slot,
      serviceName: baseServiceName,
      amount: baseServicePrice,
      status: 'SCHEDULED',
      notes,
      dateCreated: new Date().toISOString().split('T')[0]
    };

    setBookings((prev) => [newBooking, ...prev]);
    setNotificationCount(n => n + 1);
  };

  const handleUpdateCreator = async (updated: Creator) => {
    setCreators((prev) => prev.map((c) => c.id === updated.id ? updated : c));
    
    if (session?.user && supabase) {
      const cleanId = updated.id.startsWith('creator_usr_') 
        ? updated.id.replace('creator_usr_', '') 
        : updated.id;
        
      const aboutData = {
        text: updated.about || '',
        websiteUrl: (updated as any).websiteUrl || '',
        phone: (updated as any).phone || '',
        email: (updated as any).email || '',
        logoUrl: (updated as any).logoUrl || '',
      };
      
      try {
        const { error: profileErr } = await supabase
          .from('vendor_profiles')
          .upsert({
            id: cleanId,
            name: updated.name,
            specialty: updated.specialty,
            vendor_type: updated.vendorType || 'creative',
            avatar_url: updated.avatarUrl,
            banner_url: updated.bannerUrl,
            skills: updated.skills || [],
            about: JSON.stringify(aboutData),
            brand_color: updated.brandColor || '#4f46e5',
            brand_font: updated.brandFont || 'Inter',
            brand_slogan: updated.brandSlogan || '',
            equipment: updated.equipment || [],
            travel_radius: updated.travelRadius || 50,
            is_nationwide: updated.isNationwide || false,
            services_provided: updated.servicesProvided || [],
            base_location: updated.baseLocation || 'Austin, TX'
          });
          
        if (profileErr) {
          console.error("Error upserting vendor profile:", profileErr);
        }

        // Sync Portfolios
        await supabase
          .from('vendor_portfolios')
          .delete()
          .eq('vendor_id', cleanId);
          
        if (updated.portfolio && updated.portfolio.length > 0) {
          const portfoliosToInsert = updated.portfolio.map(p => ({
            vendor_id: cleanId,
            title: p.title,
            category: p.category,
            image_url: p.imageUrl,
            description: p.description
          }));
          await supabase.from('vendor_portfolios').insert(portfoliosToInsert);
        }

        // Sync Services
        await supabase
          .from('vendor_services')
          .delete()
          .eq('vendor_id', cleanId);
          
        if (updated.services && updated.services.length > 0) {
          const servicesToInsert = updated.services.map(s => ({
            vendor_id: cleanId,
            name: s.name,
            price: s.price,
            description: s.description
          }));
          await supabase.from('vendor_services').insert(servicesToInsert);
        }
      } catch (err) {
        console.error("Failed to sync creator to Supabase database:", err);
      }
    }
  };

  const handleUpdateBookingStatus = (id: string, nextStatus: any) => {
    setBookings((prev) => prev.map((b) => b.id === id ? { ...b, status: nextStatus } : b));
  };

  const handleRemoveBooking = (id: string) => {
    setBookings((prev) => prev.filter((b) => b.id !== id));
  };

  const handleAddBooking = (newB: BookingOpportunity) => {
    setBookings((prev) => [newB, ...prev]);
  };

  const syncOnboardingSettings = (userId: string, first_name: string, last_name: string, userEmail: string) => {
    const pendingOnboardingStr = localStorage.getItem('pending_onboarding_profile');
    if (!pendingOnboardingStr) return;

    try {
      const data = JSON.parse(pendingOnboardingStr);
      const dealerProfile = {
        dealershipName: data.dealershipName || `${last_name} Premium Motors`,
        brandFocus: data.brandFocus || "Porsche, BMW",
        contactTitle: data.contactTitle || "Marketing Director",
        email: userEmail,
        phone: ""
      };
      localStorage.setItem('flourish_dealer_profile', JSON.stringify(dealerProfile));
      setActiveRole('dealer');

      // Cleanup pending queue
      localStorage.removeItem('pending_onboarding_profile');
    } catch (err) {
      console.error("Error synchronizing onboarding settings state:", err);
    }
  };

  const fetchProfile = async (userId: string) => {
    try {
      const { data, error } = await supabase
        .from('user_profiles')
        .select('*, tenants(*)')
        .eq('id', userId)
        .maybeSingle();
      
      if (error) {
        console.error("Supabase profile fetch error:", error);
        return;
      }
      
      if (data) {
        setUserProfile(data);
        syncOnboardingSettings(userId, data.first_name, data.last_name, data.email);
      } else {
        // Auto-provision a default tenant and profile if missing
        const userEmail = session?.user?.email || 'user@agyantsync.ai';
        const emailDomain = userEmail.split('@')[1] || 'agyantsync.ai';
        const companyName = emailDomain.split('.')[0].charAt(0).toUpperCase() + emailDomain.split('.')[0].slice(1);

        const { data: tenant, error: tError } = await supabase
          .from('tenants')
          .insert([{ 
            name: companyName, 
            subdomain: emailDomain.replace('.', '-'),
            setup_completed: true 
          }])
          .select()
          .single();
        
        if (tError) throw tError;

        // Trigger Domain Provisioning
        supabase.functions.invoke('provision-tenant-domain', {
          body: {
            tenant_id: tenant.id,
            user_email: userEmail
          }
        }).catch(err => console.error("Domain provisioning trigger failed:", err));

        const pendingOnboardingStr = localStorage.getItem('pending_onboarding_profile');
        let onboardingData = null;
        try {
          if (pendingOnboardingStr) onboardingData = JSON.parse(pendingOnboardingStr);
        } catch (e) {}

        const first_name = onboardingData ? onboardingData.firstName : 'System';
        const last_name = onboardingData ? onboardingData.lastName : 'User';

        const { data: profile, error: pError } = await supabase
          .from('user_profiles')
          .insert([{
            id: userId,
            tenant_id: tenant.id,
            first_name: first_name,
            last_name: last_name,
            email: session?.user?.email || 'user@agyantsync.ai'
          }])
          .select('*, tenants(*)')
          .single();
        
        if (pError) throw pError;
        setUserProfile(profile);
        syncOnboardingSettings(userId, profile.first_name, profile.last_name, profile.email);
      }
    } catch (err: any) {
      console.error("Profile handshake failed:", err);
    }
  };

  useEffect(() => {
    async function initSession() {
      try {
        if (!supabase) {
          throw new Error('Supabase configuration missing (SUPABASE_URL/SUPABASE_ANON_KEY).');
        }
        const { data: { session } } = await supabase.auth.getSession();
        setSession(session);
        if (session) await fetchProfile(session.user.id);
      } catch (err: any) {
        setBootError(err.message);
      } finally {
        setAuthLoading(false);
      }
    }

    initSession();

    if (!supabase) return;

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
      if (session) {
        fetchProfile(session.user.id);
      } else {
        setUserProfile(null);
      }
    });

    return () => subscription.unsubscribe();
  }, [session?.user?.id]);

  if (authLoading) {
    return (
      <div className="min-h-screen bg-[#f8f8f8] flex flex-col items-center justify-center">
        <div className="w-8 h-8 border-4 border-black/10 border-t-black rounded-full animate-spin mb-4"></div>
        <p className="text-[10px] font-normal text-black animate-pulse">Syncing Hub...</p>
      </div>
    );
  }

  if (bootError) {
    return (
      <div className="min-h-screen bg-[#f8f8f8] flex flex-col items-center justify-center p-8 text-center">
        <div className="w-16 h-16 bg-rose-50 rounded-full flex items-center justify-center mb-6">
          <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-rose-500"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
        </div>
        <h2 className="text-lg font-black text-slate-900 uppercase tracking-widest mb-2">Boot Error</h2>
        <p className="text-[11px] font-bold text-slate-400 uppercase tracking-widest leading-relaxed max-w-sm mb-8">
          {bootError}
        </p>
        <button 
          onClick={() => window.location.reload()}
          className="px-8 py-4 bg-black text-white rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-zinc-800 transition-all"
        >
          Retry Connection
        </button>
      </div>
    );
  }

  if (!session) {
    return <LoginScreen onLoginSuccess={() => {}} />;
  }

  if (session && !onboardingCompleted) {
    let wizardRole: 'dealer' = 'dealer';

    return (
      <SetupWizard 
        userId={session.user.id} 
        userEmail={session.user.email || ''} 
        initialFirstName={userProfile?.first_name || session?.user?.user_metadata?.first_name || 'System'} 
        initialLastName={userProfile?.last_name || session?.user?.user_metadata?.last_name || 'User'} 
        role={wizardRole} 
        onComplete={(settings) => {
          localStorage.setItem(`onboarding_completed_${session.user.id}`, 'true');
          setOnboardingCompleted(true);
          
          setActiveRole('dealer');
          const dealerProfileObj = {
            dealershipName: settings.dealershipName || "Premium Motors",
            brandFocus: settings.brandFocus || "Porsche, BMW",
            contactTitle: settings.contactTitle || "Marketing Director",
            email: session.user.email,
            phone: settings.dealerPhone || ""
          };
          localStorage.setItem('flourish_dealer_profile', JSON.stringify(dealerProfileObj));
          
          fetchProfile(session.user.id);
        }} 
      />
    );
  }

  const displayName = userProfile ? `${userProfile.first_name} ${userProfile.last_name}` : session.user.email;
  const tenantName = userProfile?.tenants?.name || 'Unbound Node';

  const openAddContact = (prefill?: any) => {
    setAddContactPrefill(prefill || null);
    setIsAddContactOpen(true);
  };

  return (
    <AppContext.Provider value={{ 
      userProfile, 
      tenantId: userProfile?.tenant_id || null,
      refreshProfile: () => fetchProfile(session.user.id),
      openAddContact
    }}>
    <div className="min-h-screen bg-[#f8f8f8] transition-all duration-300">
      <div className="w-full">
          {(activeView === 'main' || ['earned-income', 'opportunities-pipeline', 'contacts-breakdown', 'active-conversations', 'breakups-breakdown', 'deaddeals-analysis', 'withering-breakdown', 'contact-database', 'calendar-view', 'agyantsync-app', 'enterprise-management', 'chat-inbox', 'settings', 'user-management', 'ai-command', 'notifications'].includes(activeView)) && (
            <div className="space-y-4 animate-in fade-in slide-in-from-bottom-2 duration-500">
              <header className="flex flex-col md:flex-row justify-between items-start md:items-center mb-4 px-2 gap-4">
                <div className="flex items-center gap-4">
                  <div 
                    className="flex items-center cursor-pointer group"
                    onClick={() => setActiveView('main')}
                  >
                    <div className="font-script text-2xl text-black mr-3 select-none group-hover:scale-105 transition-transform">
                      Flourish
                    </div>
                  </div>
                  <div className="w-px h-6 bg-slate-200 hidden md:block"></div>
                  <div>
                    <h2 className="text-base font-black text-black leading-none mb-0.5 tracking-tight">AgyntOS</h2>
                    <p className="text-slate-400 font-semibold text-[7px] flex items-center gap-1.5">
                      <span className="w-1 h-1 bg-emerald-500 rounded-full shadow-[0_0_5px_rgba(16,185,129,0.3)] animate-pulse"></span>
                      {displayName} | {tenantName}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 flex-wrap">
                  {/* Global Dashboard Tabs Selector */}
                  <div className="flex bg-slate-100 p-1 rounded-2xl border border-slate-200">
                    <button
                      id="tab-systems"
                      onClick={() => setDashboardTab('systems')}
                      className={`px-3.5 py-2 rounded-xl text-[9px] font-black uppercase tracking-widest transition-all leading-none flex items-center gap-1.5 ${
                        dashboardTab === 'systems' 
                          ? 'bg-white text-slate-950 shadow-sm ring-1 ring-slate-200' 
                          : 'text-slate-500 hover:text-slate-900'
                      }`}
                    >
                      <span className={`w-1 h-1 rounded-full ${dashboardTab === 'systems' ? 'bg-black' : 'bg-slate-400'}`}></span>
                      Partner Relationship Manager
                    </button>
                    <button
                      id="tab-marketplace"
                      onClick={() => setDashboardTab('marketplace')}
                      className={`px-3.5 py-2 rounded-xl text-[9px] font-black uppercase tracking-widest transition-all leading-none flex items-center gap-1.5 ${
                        dashboardTab === 'marketplace' 
                          ? 'bg-white text-slate-950 shadow-sm ring-1 ring-slate-200' 
                          : 'text-slate-500 hover:text-slate-900'
                      }`}
                    >
                      <span className={`w-1 h-1 rounded-full ${dashboardTab === 'marketplace' ? 'bg-black' : 'bg-slate-400'}`}></span>
                      Marketplace
                    </button>
                  </div>
                </div>
                
                <div className="flex items-center gap-4 flex-1 max-w-xl">
                  <GlobalSearch 
                    tenantId={userProfile?.tenant_id}
                    onSelect={(result) => {
                      if (result.type === 'contact') {
                        setProspectingQuery(`Get details for contact ${result.id}`);
                      } else if (result.type === 'enterprise') {
                        setProspectingQuery(`Get details for enterprise ${result.id}`);
                      } else if (result.type === 'opportunity') {
                        setProspectingQuery(`Get details for opportunity ${result.id}`);
                      } else if (result.type === 'lead') {
                        setProspectingQuery(`Get details for lead ${result.id}`);
                      }
                      setActiveView('ai-command');
                    }}
                    onFreeText={(text) => {
                      setProspectingQuery(text);
                      setActiveView('ai-command');
                    }}
                    placeholder="Search Thorne Neural Network..."
                  />
                </div>

                <div className="flex items-center gap-1 bg-white p-1 rounded-[16px] shadow-sm border border-slate-100">
                  <button 
                    onClick={() => setActiveView('chat-inbox')}
                    className="p-2 hover:bg-slate-50 rounded-xl transition-all text-slate-400 hover:text-black relative group"
                    title="Real-Time Chat"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>
                    <span className="absolute -top-8 left-1/2 -translate-x-1/2 px-2 py-1 bg-black text-white text-[8px] font-bold rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none uppercase tracking-widest">Chat</span>
                  </button>
                  <NotificationsButton onClick={() => setActiveView('notifications')} count={notificationCount} />
                  <UserManagementButton onClick={() => setActiveView('user-management')} />
                  <SettingsButton onClick={() => setActiveView('settings')} />
                  <div className="h-4 w-px bg-slate-100 mx-1"></div>
                  <LogoutButton />
                </div>
              </header>

              {dashboardTab === 'systems' ? (
                <div className="space-y-4 animate-in fade-in duration-500">
                  <DealerCRM 
                    creators={creators}
                    bookings={bookings}
                    followedIds={followedIds}
                    onToggleFollow={handleToggleFollow}
                    onUpdateBookingStatus={handleUpdateBookingStatus}
                    onRemoveBooking={handleRemoveBooking}
                    onSelectCreator={(creator) => {
                      setDashboardTab('marketplace');
                    }}
                  />
                </div>
              ) : (
                <div className="space-y-4 animate-in fade-in duration-500">
                  <DealerMarketplace 
                    creators={creators}
                    onBookConsult={handleBookConsultInApp}
                    bookings={bookings}
                    onUpdateBookingStatus={handleUpdateBookingStatus}
                    onRemoveBooking={handleRemoveBooking}
                    activeSubTab="directory"
                  />
                </div>
              )}
            </div>
          )}

          {/* View Overlays */}
          <div className="relative">
            {isAddContactOpen && (
              <NewContactModal 
                onClose={() => {
                  setIsAddContactOpen(false);
                  setAddContactPrefill(null);
                }} 
                initialData={addContactPrefill}
              />
            )}
            {isProspectingOpen && (
          <ProspectingTool 
            onClose={() => {
              setIsProspectingOpen(false);
              setProspectingQuery('');
            }} 
            initialQuery={prospectingQuery}
          />
        )}
            {isBulkUploadOpen && <BulkUpload onClose={() => setIsBulkUploadOpen(false)} />}
            {/* Modal-aligned Breakdowns */}
            {activeView === 'earned-income' && (
              <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm overflow-y-auto animate-in fade-in duration-200">
                <div className="w-full max-w-5xl my-auto animate-in zoom-in-95 duration-200">
                  <IncomeBreakdown onClose={() => setActiveView('main')} />
                </div>
              </div>
            )}
            {activeView === 'opportunities-pipeline' && (
              <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm overflow-y-auto animate-in fade-in duration-200">
                <div className="w-full max-w-5xl my-auto animate-in zoom-in-95 duration-200">
                  <OpportunitiesPipeline 
                    onClose={() => setActiveView('main')} 
                    bookings={bookings}
                    onUpdateBookingStatus={handleUpdateBookingStatus}
                  />
                </div>
              </div>
            )}
            {activeView === 'contacts-breakdown' && (
              <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm overflow-y-auto animate-in fade-in duration-200">
                <div className="w-full max-w-5xl my-auto animate-in zoom-in-95 duration-200">
                  <ContactsBreakdown onClose={() => setActiveView('main')} />
                </div>
              </div>
            )}
            {activeView === 'active-conversations' && (
              <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm overflow-y-auto animate-in fade-in duration-200">
                <div className="w-full max-w-5xl my-auto animate-in zoom-in-95 duration-200">
                  <ActiveConversations onClose={() => setActiveView('main')} />
                </div>
              </div>
            )}
            {activeView === 'breakups-breakdown' && (
              <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm overflow-y-auto animate-in fade-in duration-200">
                <div className="w-full max-w-5xl my-auto animate-in zoom-in-95 duration-200">
                  <BreakUpsBreakdown onClose={() => setActiveView('main')} />
                </div>
              </div>
            )}
            {activeView === 'deaddeals-analysis' && (
              <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm overflow-y-auto animate-in fade-in duration-200">
                <div className="w-full max-w-5xl my-auto animate-in zoom-in-95 duration-200">
                  <DeadDealsBreakdown onClose={() => setActiveView('main')} />
                </div>
              </div>
            )}
            {activeView === 'withering-breakdown' && (
              <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm overflow-y-auto animate-in fade-in duration-200">
                <div className="w-full max-w-5xl my-auto animate-in zoom-in-95 duration-200">
                  <WitheringBreakdown onClose={() => setActiveView('main')} />
                </div>
              </div>
            )}
            {activeView === 'contact-database' && (
              <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm overflow-y-auto animate-in fade-in duration-200">
                <div className="w-full max-w-7xl my-auto animate-in zoom-in-95 duration-200">
                  <DatabaseBreakdown onClose={() => setActiveView('main')} />
                </div>
              </div>
            )}
            {activeView === 'calendar-view' && <CalendarView onClose={() => setActiveView('main')} />}
            {activeView === 'settings' && (
              <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm overflow-y-auto animate-in fade-in duration-200">
                <div className="w-full max-w-5xl my-auto animate-in zoom-in-95 duration-200">
                  <SettingsView onClose={() => setActiveView('main')} />
                </div>
              </div>
            )}
            {activeView === 'user-management' && (
              <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm overflow-y-auto animate-in fade-in duration-200">
                <div className="w-full max-w-5xl my-auto animate-in zoom-in-95 duration-200">
                  <UserManagementView onClose={() => setActiveView('main')} />
                </div>
              </div>
            )}
            {activeView === 'ai-command' && (
              <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm overflow-y-auto animate-in fade-in duration-200">
                <div className="w-full max-w-5xl my-auto animate-in zoom-in-95 duration-200">
                  <AiCommandView onClose={() => setActiveView('main')} initialQuery={prospectingQuery} />
                </div>
              </div>
            )}
            {activeView === 'notifications' && (
              <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm overflow-y-auto animate-in fade-in duration-200">
                <div className="w-full max-w-5xl my-auto animate-in zoom-in-95 duration-200">
                  <NotificationsView onClose={() => setActiveView('main')} />
                </div>
              </div>
            )}
            {activeView === 'chat-inbox' && (
              <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm overflow-y-auto animate-in fade-in duration-200">
                <div className="w-full max-w-5xl my-auto animate-in zoom-in-95 duration-200">
                  <ChatInbox onClose={() => setActiveView('main')} />
                </div>
              </div>
            )}
            {activeView === 'agyantsync-app' && <AgyntSyncApp onClose={() => setActiveView('main')} />}
            {activeView === 'enterprise-management' && (
              <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm overflow-y-auto animate-in fade-in duration-200">
                <div className="w-full max-w-5xl my-auto animate-in zoom-in-95 duration-200">
                  <EnterpriseManagement onClose={() => setActiveView('main')} />
                </div>
              </div>
            )}
            {activeView === 'lead-form' && (
              <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
                <div className="relative w-full max-w-md">
                  <button 
                    onClick={() => setActiveView('main')}
                    className="absolute -top-12 right-0 p-2 text-white hover:text-slate-200 transition-colors"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-6 h-6">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" />
                    </svg>
                  </button>
                  <LeadForm tenantId={userProfile?.tenant_id} />
                </div>
              </div>
            )}

            {/* FLOATING REAL-TIME CONVERSATION BUBBLE */}
            {session?.user && (
              <div className="fixed bottom-6 right-6 z-[98000] flex flex-col items-end">
                {/* Floating Compact Chat Window */}
                <AnimatePresence>
                  {isFloatingChatOpen && (
                    <div className="mb-4 relative">
                      <ChatInbox 
                        isFloating={true} 
                        onClose={() => setIsFloatingChatOpen(false)} 
                      />
                    </div>
                  )}
                </AnimatePresence>

                {/* Pulsing Toggle Circular Button */}
                <button
                  onClick={() => setIsFloatingChatOpen(!isFloatingChatOpen)}
                  className="w-14 h-14 bg-black hover:bg-zinc-900 text-white rounded-full flex items-center justify-center shadow-[6px_6px_0px_0px_rgba(251,191,36,1)] border-2 border-black hover:scale-105 active:scale-95 transition-all outline-none relative group"
                  title="Synapse Real-Time Chat Engine"
                  id="floating-chat-bubble"
                >
                  {/* Active notification indicator dot */}
                  <span className="absolute top-0.5 right-0.5 w-3.5 h-3.5 bg-emerald-500 border-2 border-black rounded-full animate-pulse" />
                  
                  {isFloatingChatOpen ? (
                    <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                      <line x1="18" y1="6" x2="6" y2="18"></line>
                      <line x1="6" y1="6" x2="18" y2="18"></line>
                    </svg>
                  ) : (
                    <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path>
                    </svg>
                  )}
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </AppContext.Provider>
  );
};

export default App;