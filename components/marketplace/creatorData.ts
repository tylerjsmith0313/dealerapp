export interface Review {
  id: string;
  dealerName: string;
  rating: number;
  date: string;
  comment: string;
  reply?: string;
  replyDate?: string;
}

export interface PortfolioItem {
  id: string;
  title: string;
  category: string;
  imageUrl: string;
  description: string;
}

export interface NewsComment {
  id: string;
  author: string;
  avatar?: string;
  text: string;
  date: string;
}

export interface NewsPost {
  id: string;
  title: string;
  content: string;
  date: string;
  likes?: number;
  likedByUser?: boolean;
  comments?: NewsComment[];
}

export interface Creator {
  id: string;
  name: string;
  specialty: string;
  avatarUrl: string;
  bannerUrl: string;
  rating: number;
  reviewCount: number;
  reviews: Review[];
  skills: string[];
  services: {
    name: string;
    price: number;
    description: string;
    priceDisplay?: string;
    isFlexible?: boolean;
    flexiblePricingOption?: string;
  }[];
  portfolio: PortfolioItem[];
  about: string;
  schedule: string[]; // e.g. ["Mon 10:00 AM", "Mon 2:00 PM"]
  equipment: string[]; // gear/equipment list
  travelRadius: number; // free travel distance (miles)
  baseLocation: string; // origin city
  coordinates: { lat: number; lng: number }; // geo point
  vendorType?: 'creative' | 'agency' | 'saas' | 'crm' | 'auto_services'; // vendor categorization: creative freelancer, full agency, saas, or crm tool
  news?: NewsPost[];
  brandColor?: string; // Hex color for button accents (e.g. #dc2626)
  brandFont?: 'Inter' | 'Space Grotesk' | 'JetBrains Mono' | 'Playfair Display' | 'Outfit'; // Custom Typography Pairings
  brandSlogan?: string; // Brand secondary tag line
  servicesProvided?: string[]; // services provided, e.g. ["CRM", "SMS", "AI & Agents"]
  isNationwide?: boolean;
  logoUrl?: string;
  websiteUrl?: string;
  phone?: string;
  email?: string;
  portfolioType?: 'default' | 'custom_ad_article';
  portfolioAdTitle?: string;
  portfolioAdSubtitle?: string;
  portfolioAdHtml?: string;
  introVideoUrl?: string;
}

export interface DealershipContact {
  id: string;
  dealershipName: string;
  baseLocation: string;
  brandFocus: string;
  contactName: string;
  contactTitle: string;
  email: string;
  phone: string;
  coordinates: { lat: number; lng: number };
  verifiedDate: string;
  status: 'Active Partner' | 'Preferred Tier' | 'Key Account';
  optInToPublic?: boolean;
}

export const INITIAL_CREATORS: Creator[] = [
  {
    id: 'creator_1',
    name: 'Alex Rivera',
    specialty: 'Automotive Cinema Specialist',
    avatarUrl: 'https://assets.mixkit.co/videos/preview/mixkit-close-up-of-a-luxury-car-wheel-spinning-preview-33832-large.mp4',
    bannerUrl: 'https://assets.mixkit.co/videos/preview/mixkit-sports-car-driving-tunnel-preview-33827-large.mp4',
    introVideoUrl: 'https://assets.mixkit.co/videos/preview/mixkit-car-drifting-on-a-wet-track-preview-33830-large.mp4',
    rating: 4.9,
    reviewCount: 12,
    reviews: [
      {
        id: 'rev_1',
        dealerName: 'Parkway Porsche',
        rating: 5.0,
        date: '2026-03-12',
        comment: 'Superb UHD showroom reels. Delivered within 48 hours and absolute premium grade.'
      }
    ],
    skills: ['Cinematic B-Roll', 'POV Tracking', 'Drone Pilot', 'Color Grading'],
    services: [
      { 
        name: 'Standard Showroom Consultation Package', 
        price: 350, 
        description: '15-minute diagnostic session with custom media proposal and video storyboard blueprint.' 
      }
    ],
    portfolio: [
      { 
        id: 'p1', 
        title: 'Showroom Dawn Runway', 
        category: 'UHD Showcase', 
        imageUrl: 'https://images.unsplash.com/photo-1503376780353-7e6692767b70?w=500&auto=format&fit=crop&q=80', 
        description: 'An elegant showroom showcase cinematically captured during early morning hours.' 
      }
    ],
    about: 'Professional automotive media producer and cinematic videographer. Specialized in high-fps dealership showcase assets and organic social media content.',
    schedule: ['Monday 10:00 AM', 'Wednesday 2:00 PM', 'Friday 4:30 PM'],
    equipment: ['Sony A7SIII Cinema Rig', 'DJI Mavic 3 Pro Drone', 'Rode Wireless Microphones'],
    travelRadius: 75,
    baseLocation: 'Austin, TX',
    coordinates: { lat: 30.2672, lng: -97.7431 },
    vendorType: 'creative',
    brandColor: '#4f46e5',
    brandSlogan: 'Visuals as powerful as structural engineering.',
    brandFont: 'Space Grotesk',
    servicesProvided: ['Cinematic B-Roll', 'POV Tracking'],
    news: []
  },
  {
    id: 'creator_2',
    name: 'Zenith Media Agency',
    specialty: 'Omnichannel Digital Branding',
    avatarUrl: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&auto=format&fit=crop&q=80',
    bannerUrl: 'https://images.unsplash.com/photo-1504384308090-c894fdcc538d?w=800&auto=format&fit=crop&q=80',
    introVideoUrl: 'https://assets.mixkit.co/videos/preview/mixkit-driving-in-a-futuristic-neon-lit-city-preview-43950-large.mp4',
    rating: 4.8,
    reviewCount: 8,
    reviews: [],
    skills: ['Social CRM Management', 'SMS Campaigns', 'Lead Generation & Capture', 'Creative Operations'],
    services: [
      { 
        name: 'Omnichannel Integration Strategy', 
        price: 950, 
        description: 'Comprehensive digital strategy mapping and social automation setup.' 
      }
    ],
    portfolio: [
      { 
        id: 'p2', 
        title: 'Rethink Automotive Branding', 
        category: 'Consulting Portfolio', 
        imageUrl: 'https://images.unsplash.com/photo-1512428559087-560fa5ceab42?w=500&auto=format&fit=crop&q=80', 
        description: 'Cohesive branding across 8 dealerships, increasing premium leads count by 23%.' 
      }
    ],
    about: 'Zenith is a premium full-service creative agency specializing in automated CRM campaign setups, digital identity hub alignment, and high-conversion retargeting.',
    schedule: ['Tuesday 9:00 AM', 'Thursday 1:30 PM'],
    equipment: ['Omnichannel Social Stack', 'Salesforce Partnership Integrations', 'Visual Asset Studios'],
    travelRadius: 150,
    baseLocation: 'Dallas, TX',
    coordinates: { lat: 32.7767, lng: -96.7970 },
    vendorType: 'agency',
    brandColor: '#0f172a',
    brandSlogan: 'Elevate identity. Consolidate commercial streams.',
    brandFont: 'Inter',
    servicesProvided: ['CRM', 'SMS', 'Branding'],
    news: [],
    portfolioType: 'custom_ad_article',
    portfolioAdTitle: 'How Zenith Transforms Dealership Pipelines with 12x ROI',
    portfolioAdSubtitle: 'A case study on integrating high-fps showroom videography with automated text campaigns.',
    portfolioAdHtml: `<div class="sponsored-article-wrapper font-sans bg-slate-950 text-white rounded-3xl p-8 border border-white/10 space-y-8 max-w-2xl mx-auto shadow-2xl relative overflow-hidden text-left">
  <!-- Glowing Background Accent -->
  <div class="absolute top-0 left-1/4 w-96 h-96 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none"></div>
  <div class="absolute bottom-0 right-10 w-80 h-80 bg-pink-500/10 rounded-full blur-3xl pointer-events-none"></div>

  <!-- Editorial Ribbon -->
  <div class="flex justify-between items-center border-b border-white/10 pb-4">
    <span class="text-[9px] font-black tracking-widest text-indigo-400 uppercase bg-indigo-500/10 border border-indigo-500/20 px-3 py-1 rounded-full">Sponsored Editorial Feature</span>
    <span class="text-[9px] font-bold text-slate-400">Published June 2026</span>
  </div>

  <!-- Heading -->
  <div class="space-y-3">
    <h1 class="text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r from-white via-indigo-200 to-slate-400 tracking-tight leading-tight uppercase">
      HOW ZENITH TRANSFORMS DEALERSHIP PIPELINES WITH 12X ROI IN 30 DAYS
    </h1>
    <p class="text-slate-350 text-sm font-semibold leading-relaxed">
      A case study of how custom-designed CRM integration and automated campaign response systems drove a 400% surge in showroom foot traffic for modern retail hubs.
    </p>
  </div>

  <!-- Hero Photo Media Section -->
  <div class="group relative rounded-2xl overflow-hidden border border-white/10 shadow-lg">
    <img src="https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?w=800&auto=format&fit=crop&q=80" alt="Dealership Innovation" class="w-full h-64 object-cover" />
    <div class="absolute bottom-3 left-3 bg-slate-900/40 backdrop-blur-md px-3 py-1 rounded text-[10px] text-zinc-200 font-medium">
      📸 Zenith Premium Operations Hub
    </div>
  </div>

  <!-- Editorial Copy -->
  <div class="space-y-4 text-slate-300 text-xs leading-relaxed font-normal">
    <p>
      The traditional automotive media workflow is highly siloed. Content creators capture stunning visuals, but fail to tie them directly into dynamic sales funnels. At <strong class="text-white">Zenith Media</strong>, we bridged this gap by creating the digital infrastructure that handles incoming leads using conversational messaging and instant automated follow-ups.
    </p>
    <p>
      Our proprietary approach integrates high-fps showroom videography with native mobile lead-generation widgets, allowing buyers to book a test drive directly inside the media stream. The results were immediate: dealerships saw a <span class="text-emerald-400 font-extrabold underline">12x return on ad spend</span>, reducing average client response latency from 4 hours to just 9 seconds.
    </p>
  </div>

  <!-- Video Media Embed Showcase Section -->
  <div class="bg-slate-900/50 p-5 rounded-2xl border border-white/10 space-y-3">
    <div class="flex items-center gap-2">
      <div class="w-2 h-2 rounded-full bg-red-500 animate-ping"></div>
      <span class="text-[10px] font-black uppercase text-indigo-400 tracking-wider">LIVE SHOWROOM TRAILER VIDEO</span>
    </div>
    <div class="aspect-video rounded-xl overflow-hidden border border-white/5 bg-slate-950">
      <iframe src="https://www.youtube.com/embed/dQw4w9WgXcQ" class="w-full h-full border-0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>
    </div>
    <p class="text-[10px] text-slate-400 text-center italic">
      Watch how Zenith’s lightning-fast workflow automates text messaging campaigns.
    </p>
  </div>

  <!-- Interactive Call To Action Form -> Direct CRM Sync! -->
  <div class="bg-gradient-to-b from-indigo-950 to-slate-950 border border-indigo-500/20 p-6 rounded-2xl space-y-4 shadow-xl">
    <div class="space-y-1">
      <h3 class="text-sm font-black text-white hover:text-indigo-400 transition-colors uppercase leading-tight">Sync Directly with Zenith CRM</h3>
      <p class="text-[10px] text-indigo-205 font-medium leading-normal">
        Fill out your dealership information below. It goes directly into our CRM, instantly triggering a custom consultation blueprint proposal.
      </p>
    </div>

    <!-- The Custom Form that gets intercepted to submit to CRM! -->
    <form class="space-y-3" id="crm-connect-form">
      <div>
        <label class="block text-[8px] font-black uppercase tracking-wider text-indigo-300 mb-1">Dealership Name</label>
        <input type="text" name="dealer_name" required placeholder="e.g., Porsche Austin" class="w-full bg-white/5 border border-white/10 hover:border-white/20 text-white rounded-xl px-3.5 py-2 text-xs font-bold focus:outline-none focus:ring-1 focus:ring-indigo-500 transition-all placeholder-slate-500" />
      </div>
      
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label class="block text-[8px] font-black uppercase tracking-wider text-indigo-300 mb-1">Contact Email</label>
          <input type="email" name="email" required placeholder="manager@porscheaustin.com" class="w-full bg-white/5 border border-white/10 hover:border-white/20 text-white rounded-xl px-3.5 py-2 text-xs font-bold focus:outline-none focus:ring-1 focus:ring-indigo-500 transition-all placeholder-slate-500" />
        </div>
        <div>
          <label class="block text-[8px] font-black uppercase tracking-wider text-indigo-300 mb-1">Authorized Mobile (SMS)</label>
          <input type="tel" name="phone" placeholder="(512) 555-0199" class="w-full bg-white/5 border border-white/10 hover:border-white/20 text-white rounded-xl px-3.5 py-2 text-xs font-bold focus:outline-none focus:ring-1 focus:ring-indigo-500 transition-all placeholder-slate-500" />
        </div>
      </div>

      <div>
        <label class="block text-[8px] font-black uppercase tracking-wider text-indigo-300 mb-1">Special Integration Focus / Problem Theme</label>
        <textarea name="notes" rows="2" placeholder="e.g. Currently using Salesforce, wish to automate SMS response..." class="w-full bg-white/5 border border-white/10 hover:border-white/20 text-white rounded-xl px-3.5 py-2 text-xs font-semibold focus:outline-none focus:ring-1 focus:ring-indigo-500 transition-all placeholder-slate-500 resize-none"></textarea>
      </div>

      <button type="submit" class="w-full bg-gradient-to-r from-indigo-500 to-indigo-600 hover:from-indigo-400 hover:to-indigo-500 text-white font-black uppercase tracking-widest text-[9px] py-3 rounded-xl transition-all shadow-lg active:scale-98 cursor-pointer flex items-center justify-center gap-1.5 border border-indigo-400/20">
        ⚡ Submit Direct CRM Integration Lead
      </button>
    </form>
  </div>
</div>`
  },
  {
    id: 'creator_3',
    name: 'ChatFlow AI Tools',
    specialty: 'Conversational Lead Automation',
    avatarUrl: 'https://images.unsplash.com/photo-1531403009284-440f080d1e12?w=150&auto=format&fit=crop&q=80',
    bannerUrl: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=800&auto=format&fit=crop&q=80',
    rating: 4.7,
    reviewCount: 15,
    reviews: [],
    skills: ['Instant SMS Responders', 'AI Greeting Agents', 'Supabase Real-Time', 'CRM Sync'],
    services: [
      { 
        name: 'ChatFlow AI System Setup', 
        price: 499, 
        description: 'Complete system deployment of real-time lead notification and greeting playbooks.' 
      }
    ],
    portfolio: [
      { 
        id: 'p3', 
        title: 'Toyota Lead Accelerate System', 
        category: 'SaaS Platform Demo', 
        imageUrl: 'https://images.unsplash.com/photo-1551836022-d5d88e9218df?w=500&auto=format&fit=crop&q=80', 
        description: 'Active deployment showing less than 3-seconds automated response latency.' 
      }
    ],
    about: 'ChatFlow AI provides leading conversational software, automated SMS workflows, and visual engagement widgets designed to keep incoming dealership clients synced and engaged.',
    schedule: ['Wednesday 11:15 AM', 'Friday 3:00 PM'],
    equipment: ['Conversational CMS Suite', 'Custom Chat Overlays', 'Supabase Database Node'],
    travelRadius: 0,
    baseLocation: 'Houston, TX',
    coordinates: { lat: 29.7604, lng: -95.3698 },
    vendorType: 'saas',
    brandColor: '#2563eb',
    brandSlogan: 'Automate greeting. Accelerate handshake loops.',
    brandFont: 'JetBrains Mono',
    servicesProvided: ['AI & Agents', 'SMS', 'Chat Tool'],
    news: []
  },
  {
    id: 'creator_4',
    name: 'Apex Auto Rescue & Services',
    specialty: 'Premium Towing & Roadside Assistance',
    avatarUrl: 'https://images.unsplash.com/photo-1563206767-5b18f218e8de?w=150&auto=format&fit=crop&q=80',
    bannerUrl: 'https://images.unsplash.com/photo-1515524418914-380d3d71eda0?w=800&auto=format&fit=crop&q=80',
    rating: 4.9,
    reviewCount: 14,
    reviews: [],
    skills: ['Rapid Lockout Entry', 'Heavy Towing', 'Flat Tire Repair', 'Battery Jumpstart'],
    services: [
      {
        name: 'Emergency Fleet Towing',
        price: 150,
        description: 'Instant local towing dispatch using dynamic fleet routing nodes.'
      },
      {
        name: 'Roadside Fuel & Assistance package',
        price: 75,
        description: 'Fast local fuel drop, battery diagnostics, or flat tire swap.'
      }
    ],
    portfolio: [
      {
        id: 'p4',
        title: 'Aston Martin Retrieval',
        category: 'Vehicle Transport',
        imageUrl: 'https://images.unsplash.com/photo-1503376780353-7e6692767b70?w=500&auto=format&fit=crop&q=80',
        description: 'Zero-clearance flatbed transport of luxury and collector sports cars.'
      }
    ],
    about: 'Apex Auto Rescue offers premium, safe-handling towing, vehicle lockouts, windshield repairs, and roadside support specifically geared towards dealership test-drives and premium inventory transportation.',
    schedule: ['Monday 8:00 AM', 'Wednesday 10:00 AM', 'Friday 2:00 PM'],
    equipment: ['Zero-Clearance Flatbed', 'Inflatable Air Wedge Kits', 'Heavy Duty Jump Packs'],
    travelRadius: 50,
    baseLocation: 'Austin, TX',
    coordinates: { lat: 30.2800, lng: -97.7300 },
    vendorType: 'auto_services',
    brandColor: '#ef4444',
    brandSlogan: 'Safe transit. Absolute priority rescue.',
    brandFont: 'Space Grotesk',
    servicesProvided: ['Auto Services', 'Towing', 'Roadside Assistance', 'Vehicle Lockout'],
    news: []
  }
];

export const VERIFIED_DEALERSHIPS: DealershipContact[] = [
  {
    id: 'dealer_1',
    dealershipName: 'BMW of Austin',
    baseLocation: 'Austin, TX',
    brandFocus: 'BMW, M-Power line',
    contactName: 'Brandon Miller',
    contactTitle: 'General Manager',
    email: 'brandon.miller@bmwofaustin.com',
    phone: '(512) 555-0190',
    coordinates: { lat: 30.2672, lng: -97.7431 },
    verifiedDate: 'May 2026',
    status: 'Key Account',
    optInToPublic: true
  },
  {
    id: 'dealer_2',
    dealershipName: 'Ferrari North Austin',
    baseLocation: 'Austin, TX',
    brandFocus: 'Ferrari, Maserati sport',
    contactName: 'Francesca Luchese',
    contactTitle: 'Marketing Director',
    email: 'francesca@ferrarinaustin.com',
    phone: '(512) 555-0210',
    coordinates: { lat: 30.4012, lng: -97.7123 },
    verifiedDate: 'April 2026',
    status: 'Active Partner',
    optInToPublic: true
  },
  {
    id: 'dealer_3',
    dealershipName: 'Hennessey Performance',
    baseLocation: 'Houston, TX',
    brandFocus: 'Sports Cars, Hypercars',
    contactName: 'Richard Hennessey',
    contactTitle: 'President & CEO',
    email: 'richard@hennessey.com',
    phone: '(713) 555-8800',
    coordinates: { lat: 29.7604, lng: -95.3698 },
    verifiedDate: 'May 2026',
    status: 'Preferred Tier',
    optInToPublic: true
  }
];
