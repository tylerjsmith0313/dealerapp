import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Briefcase, Camera, User, Check, ChevronRight, ChevronLeft, 
  Sparkles, Car, Sliders, DollarSign, Image, Eye, EyeOff, ShieldCheck, HelpCircle,
  Globe, FileSpreadsheet, Upload, Paintbrush, CheckSquare, FileText, X, Download, AlertCircle
} from 'lucide-react';
import { supabase } from '../../lib/supabase';

interface SetupWizardProps {
  userId: string;
  userEmail: string;
  initialFirstName: string;
  initialLastName: string;
  role: 'creator' | 'dealer';
  onComplete: (settings: any) => void;
}

const PRESET_CREATOR_SKILLS = [
  "Cinematic B-Roll",
  "Color Grading",
  "4K Drone License",
  "POV Tracking",
  "Reels Optimization",
  "Detail Macro Photography",
  "HDR Compositing",
  "Light Painting",
  "On-Camera hosting"
];

const PRESET_DEALER_BRANDS = [
  "Porsche",
  "BMW",
  "Tesla",
  "Ford",
  "Audi",
  "Ferrari",
  "Mercedes-Benz",
  "Aston Martin",
  "Classic Imports"
];

const PRESET_VENDOR_SERVICES = [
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
  "Auto Services",
  "Auto Body",
  "Windshield Repair",
  "Insurance Agency",
  "Towing",
  "Roadside Assistance",
  "Vehicle Lockout"
];

const SPECIALTIES_BY_CATEGORY: Record<string, string[]> = {
  creative: [
    "Automotive Videographer",
    "Premium Inventory Photographer",
    "UGC Influencer & Vlog Host"
  ],
  agency: [
    "Automotive SMS & Conversational Agency",
    "Omnichannel Lead Automation Agency",
    "Full-Service Brand & Performance Agency"
  ],
  saas: [
    "Automotive CRM & Client Loyalty SaaS",
    "AI Powered Voice Agent SaaS",
    "Instant Lead Routing Middleware"
  ],
  crm: [
    "Enterprise CRM Integrator",
    "Client Retention Systems Analyst",
    "DMS to CRM Syncer"
  ],
  auto_services: [
    "Auto Body",
    "Windshield Repair",
    "Insurance Agency",
    "Towing",
    "Roadside Assistance",
    "Vehicle Lockout"
  ]
};

export const SetupWizard: React.FC<SetupWizardProps> = ({ 
  userId, 
  userEmail, 
  initialFirstName, 
  initialLastName,
  role: initialRole,
  onComplete 
}) => {
  const [role, setRole] = useState<'creator' | 'dealer'>('dealer');
  const [wStep, setWStep] = useState(2); // Onboarding Step inside Wizard, starts at Step 2 for dealer-only app
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Creator Configuration States
  const [specialty, setSpecialty] = useState('Automotive Videographer');
  const [vendorCategory, setVendorCategory] = useState<'creative' | 'agency' | 'saas' | 'crm' | 'auto_services'>('creative');
  const [about, setAbout] = useState('');
  const [basePrice, setBasePrice] = useState(450);

  const isReferralBased = specialty === "Windshield Repair" || specialty === "Insurance Agency";

  React.useEffect(() => {
    if (isReferralBased) {
      if (basePrice > 150 || basePrice < 25) {
        setBasePrice(100); // middle ground referral bonus default
      }
    } else {
      if (basePrice <= 150) {
        setBasePrice(450); // restore standard setup base price
      }
    }
  }, [specialty]);
  const [selectedSkills, setSelectedSkills] = useState<string[]>(["Cinematic B-Roll", "POV Tracking"]);
  const [isNationwide, setIsNationwide] = useState(false);
  const [baseLocation, setBaseLocation] = useState('Austin, TX');
  const [travelRadius, setTravelRadius] = useState(75);
  const [servicesProvided, setServicesProvided] = useState<string[]>(["Photography", "Multi Channel Marketing"]);

  // Dealer Configuration States
  const [dealershipName, setDealershipName] = useState('');
  const [contactTitle, setContactTitle] = useState('Marketing Manager');
  const [selectedBrands, setSelectedBrands] = useState<string[]>(["Porsche", "BMW"]);
  const [dealershipType, setDealershipType] = useState<'solo' | 'group'>('solo');
  const [dealerAddress, setDealerAddress] = useState('');
  const [dealerCity, setDealerCity] = useState('');
  const [dealerState, setDealerState] = useState('');
  const [dealerZip, setDealerZip] = useState('');
  const [dealerPhone, setDealerPhone] = useState('');
  const [dealerInfoEmail, setDealerInfoEmail] = useState('');
  const [dealerUrl, setDealerUrl] = useState('');

  // Executive GM & director names
  const [generalManager, setGeneralManager] = useState('');
  const [generalSalesManager, setGeneralSalesManager] = useState('');
  const [financeDirector, setFinanceDirector] = useState('');
  const [serviceDirector, setServiceDirector] = useState('');

  // Custom design branding attributes
  const [brandColor, setBrandColor] = useState('#4f46e5');
  const [brandFont, setBrandFont] = useState('Inter');
  const [brandSlogan, setBrandSlogan] = useState('');
  const [logoName, setLogoName] = useState('');
  const [logoDataUrl, setLogoDataUrl] = useState('https://images.unsplash.com/photo-1614162692292-7ac56d7f7f1e?w=150&auto=format&fit=crop&q=80');
  const [staffPhotosCount, setStaffPhotosCount] = useState(0);

  // Group locations (spreadsheets)
  const [uploadedSpreadsheetName, setUploadedSpreadsheetName] = useState('');
  const [groupLocations, setGroupLocations] = useState<any[]>([]);

  const toggleSkill = (skill: string) => {
    if (selectedSkills.includes(skill)) {
      setSelectedSkills(selectedSkills.filter(s => s !== skill));
    } else {
      setSelectedSkills([...selectedSkills, skill]);
    }
  };

  const toggleServiceProvided = (service: string) => {
    if (servicesProvided.includes(service)) {
      let nextServices = servicesProvided.filter(s => s !== service);
      if (service === "Auto Services") {
        const autoSubs = ["Auto Body", "Windshield Repair", "Insurance Agency", "Towing", "Roadside Assistance", "Vehicle Lockout"];
        nextServices = nextServices.filter(s => !autoSubs.includes(s));
      }
      setServicesProvided(nextServices);
    } else {
      setServicesProvided([...servicesProvided, service]);
    }
  };

  const toggleBrand = (brand: string) => {
    if (selectedBrands.includes(brand)) {
      setSelectedBrands(selectedBrands.filter(b => b !== brand));
    } else {
      setSelectedBrands([...selectedBrands, brand]);
    }
  };

  const handleNext = () => {
    setError(null);
    if (wStep === 2 && role === 'dealer' && !dealershipName.trim()) {
      setError("Please supply a valid dealership or corporate group name.");
      return;
    }
    setWStep(prev => prev + 1);
  };

  const handlePrev = () => {
    setError(null);
    setWStep(prev => Math.max(2, prev - 1));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const onboardingSettings = {
      firstName: initialFirstName,
      lastName: initialLastName,
      email: userEmail,
      role,
      specialty,
      basePrice,
      skills: selectedSkills,
      about: about ? about.trim() : `Automotive creative specializing in immersive high-fidelity assets. Ready for corporate projects.`,
      isNationwide,
      baseLocation: isNationwide ? 'Nationwide' : baseLocation,
      travelRadius: isNationwide ? 9999 : travelRadius,
      servicesProvided,
      vendorType: vendorCategory,

      // Dealer Details
      dealershipName: dealershipName.trim() || `${initialLastName} Premium Motors`,
      contactTitle,
      brandFocus: selectedBrands.join(', '),
      dealershipType,
      dealerAddress,
      dealerCity: dealerCity || "Austin",
      dealerState: dealerState || "TX",
      dealerZip,
      dealerPhone,
      dealerInfoEmail,
      dealerUrl,
      generalManager,
      generalSalesManager,
      financeDirector,
      serviceDirector,
      brandColor,
      brandFont,
      brandSlogan,
      logoDataUrl,
      groupLocations,
      staffPhotosUploaded: staffPhotosCount > 0,
      staffPhotosCount
    };

    try {
      if (supabase) {
        // 1. Commit update to Supabase User Metadata
        const { error: metadataError } = await supabase.auth.updateUser({
          data: {
            onboarding_completed: true,
            role,
            onboarding_settings: onboardingSettings
          }
        });
        if (metadataError) console.warn("Supabase User metadata sync warning:", metadataError);

        // 2. Commit updates to user_profiles table if connected
        const { error: profileError } = await supabase
          .from('user_profiles')
          .upsert({
            id: userId,
            first_name: initialFirstName,
            last_name: initialLastName,
            email: userEmail,
            company_name: role === 'creator' ? specialty : (dealershipName.trim() || `${initialLastName} Premium Motors`),
            job_title: role === 'creator' ? specialty : contactTitle,
            updated_at: new Date().toISOString()
          }, { onConflict: 'id' });

        if (profileError) console.warn("Supabase profile database upsert warning:", profileError);
      }

      // Finish and notify parent app
      onComplete(onboardingSettings);
    } catch (err: any) {
      console.error("Setup wizard commit failure:", err);
      setError(err.message || "Unable to save configuration to Supabase network.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#f8f8f8] flex items-center justify-center p-4 font-sans overflow-y-auto selection:bg-black selection:text-white">
      <div className="w-full max-w-2xl bg-white rounded-[32px] border border-slate-150 p-8 md:p-10 shadow-[0_32px_80px_rgba(0,0,0,0.08)] my-8">
        
        {/* Top Header */}
        <div className="border-b border-slate-100 pb-6 mb-6 text-left">
          <div className="text-[10px] font-black text-indigo-600 uppercase tracking-widest mb-1.5 flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5" /> Post-Login Set-Up Wizard
          </div>
          <h2 className="text-2xl font-black text-slate-900 tracking-tighter uppercase leading-none">
            Configure Automotive Dealership
          </h2>
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1.5">
            Step {wStep - 1} of 3 • {wStep === 2 ? 'Configure your store rooftop identity' : wStep === 3 ? 'Executive ops directors & brands' : 'Personalize your interactive workspace brand settings'}
          </p>
        </div>

        {error && (
          <div className="mb-6 p-4 bg-rose-50 border border-rose-100 text-rose-600 rounded-2xl text-xs font-bold flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 text-rose-500" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6 text-left">
          
          {/* STEP Progress indicators */}
          <div className="flex gap-2 mb-6">
            {[2, 3, 4].map((i) => (
              <div 
                key={i} 
                className={`flex-1 h-1.5 rounded-full transition-all duration-300 ${
                  i <= wStep ? 'bg-indigo-600' : 'bg-slate-100'
                }`}
              />
            ))}
          </div>

          <AnimatePresence mode="wait">
            {/* STEP 1: General Role Selection */}
            {wStep === 1 && (
              <motion.div 
                key="role-selection-step"
                initial={{ opacity: 0, x: 10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -10 }}
                className="space-y-5"
              >
                <p className="text-[11px] font-semibold text-slate-500 text-center mb-2">Select your functional workspace orientation representational role to load widget segments.</p>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  
                  {/* Creator Card */}
                  <div 
                    onClick={() => setRole('creator')}
                    className={`p-5 rounded-2xl border cursor-pointer transition-all flex flex-col justify-between text-left h-44 ${
                      role === 'creator' 
                        ? 'bg-black text-white border-black shadow' 
                        : 'bg-slate-50 border-slate-100 text-slate-700 hover:bg-slate-100/60'
                    }`}
                  >
                    <div className="flex justify-between items-start">
                      <Briefcase className={`w-6 h-6 ${role === 'creator' ? 'text-indigo-400' : 'text-slate-400'}`} />
                      {role === 'creator' && <div className="w-2 h-2 bg-indigo-400 rounded-full"></div>}
                    </div>
                    <div>
                      <h4 className="font-black text-xs tracking-tight leading-none mb-1 uppercase">Vendor</h4>
                      <p className={`text-[9.5px] leading-relaxed ${role === 'creator' ? 'text-slate-300' : 'text-slate-500'}`}>
                        Vendor representative working to connect with automotive and powersports dealers.
                      </p>
                    </div>
                  </div>

                  {/* Dealer Card */}
                  <div 
                    onClick={() => setRole('dealer')}
                    className={`p-5 rounded-2xl border cursor-pointer transition-all flex flex-col justify-between text-left h-44 ${
                      role === 'dealer' 
                        ? 'bg-black text-white border-black shadow' 
                        : 'bg-slate-50 border-slate-150 text-slate-700 hover:bg-slate-100/60'
                    }`}
                  >
                    <div className="flex justify-between items-start">
                      <Car className={`w-6 h-6 ${role === 'dealer' ? 'text-amber-400' : 'text-slate-400'}`} />
                      {role === 'dealer' && <div className="w-2 h-2 bg-amber-400 rounded-full"></div>}
                    </div>
                    <div>
                      <h4 className="font-black text-sm tracking-tight leading-none mb-1">AUTO DEALERSHIP</h4>
                      <p className={`text-[9.5px] leading-relaxed ${role === 'dealer' ? 'text-slate-300' : 'text-slate-500'}`}>
                        Dealer principals, marketing directors & managers buying top-tier creative assets.
                      </p>
                    </div>
                  </div>

                </div>
              </motion.div>
            )}

            {/* -------------------- CREATOR (VENDOR) WIZARD FLOW -------------------- */}
            {role === 'creator' && wStep > 1 && (
              <>
                {wStep === 2 && (
                  <motion.div 
                    key="creator-step-2"
                    initial={{ opacity: 0, x: 10 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -10 }}
                    className="space-y-5"
                  >
                    <div className="p-4 bg-indigo-50/40 rounded-2xl border border-indigo-100 flex gap-3">
                      <Sliders className="w-5 h-5 text-indigo-650 shrink-0 mt-0.5" />
                      <div>
                        <h4 className="text-[11px] font-black text-indigo-950 uppercase tracking-wider">Services Reach & Classification</h4>
                        <p className="text-[10px] font-bold text-indigo-700 uppercase tracking-tight mt-0.5">Define your core services, specialty, and pricing structure so dealers can filter and find you.</p>
                      </div>
                    </div>                    {/* 1. Marketplace Category Selector */}
                    <div className="space-y-2">
                      <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1 block">1. Marketplace Category</label>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        {[
                          { id: 'creative', label: '📸 Creative Freelancer', desc: 'Photo, Video, Vlog, UGC' },
                          { id: 'agency', label: '💼 Full-Service Agency', desc: 'Marketing, Lead Gen, Ads' },
                          { id: 'saas', label: '⚡ SaaS & Software', desc: 'Automation, Chat Tools, Bots' },
                          { id: 'crm', label: '🗄️ CRM & Systems', desc: 'SMS & Dealer Systems integrations' },
                          { id: 'auto_services', label: '🚗 Auto Services', desc: 'Body Shop, Towing, Windshield, Lockout' }
                        ].map((cat) => {
                          const isSelected = vendorCategory === cat.id;
                          return (
                            <button
                              key={cat.id}
                              type="button"
                              onClick={() => {
                                setVendorCategory(cat.id as any);
                                const defaultSpec = SPECIALTIES_BY_CATEGORY[cat.id]?.[0] || '';
                                setSpecialty(defaultSpec);
                                if (cat.id === 'auto_services') {
                                  // Sync baseAuto service in servicesProvided
                                  if (!servicesProvided.includes("Auto Services")) {
                                    setServicesProvided([...servicesProvided, "Auto Services"]);
                                  }
                                }
                              }}
                              className={`p-3.5 rounded-2xl border text-left cursor-pointer transition-all ${
                                isSelected 
                                  ? 'bg-indigo-600 text-white border-indigo-600 shadow-md scale-[1.01]' 
                                  : 'bg-slate-50 border-slate-100 text-slate-700 hover:bg-slate-150/50'
                              }`}
                            >
                              <div className="font-black text-[11px] uppercase tracking-wide flex items-center justify-between animate-in fade-in">
                                <span>{cat.label}</span>
                                {isSelected && <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse"></span>}
                              </div>
                              <div className={`text-[9px] mt-0.5 leading-tight ${isSelected ? 'text-indigo-100' : 'text-slate-400'}`}>
                                {cat.desc}
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* 2. Specialty Focus Segment Selector */}
                    <div className="space-y-2 animate-in fade-in duration-300">
                      <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1 block">2. Specialty Focus Segment</label>
                      <p className="text-[9px] text-slate-400 mb-2">Select your primary commercial representation specialty for the dealer network matching engine.</p>
                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 bg-slate-50 p-4 rounded-2xl border border-slate-100">
                        {(SPECIALTIES_BY_CATEGORY[vendorCategory] || []).map((specOption) => {
                          const isSpecSelected = specialty === specOption;
                          return (
                            <button
                              key={specOption}
                              type="button"
                              onClick={() => {
                                setSpecialty(specOption);
                                if (vendorCategory === 'auto_services') {
                                  // Ensure Auto Services base & specific subService are added for maximum lookup recall
                                  let next = [...servicesProvided];
                                  if (!next.includes("Auto Services")) next.push("Auto Services");
                                  if (!next.includes(specOption)) next.push(specOption);
                                  setServicesProvided(next);
                                }
                              }}
                              className={`p-3 rounded-xl border text-center transition-all cursor-pointer flex flex-col items-center justify-center gap-1.5 text-xs min-h-[48px] ${
                                isSpecSelected 
                                  ? 'bg-black text-white border-black shadow' 
                                  : 'bg-white border-slate-150 text-slate-700 hover:bg-slate-100 hover:border-slate-300'
                              }`}
                            >
                              <span className="font-extrabold text-[9.5px] uppercase tracking-tight leading-tight">
                                {specOption}
                              </span>
                              {isSpecSelected && <Check className="w-3 h-3 text-indigo-400" />}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div className="space-y-1.5 animate-in fade-in">
                      <div className="flex justify-between items-center px-1">
                        <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest animate-pulse">
                          {isReferralBased ? "🏅 Referral Bonus ($)" : "Base Rate ($)"}
                        </label>
                        <span className="text-xs font-black text-indigo-600 bg-white/80 border border-indigo-100 rounded-lg px-2.5 py-1">
                          ${basePrice} {isReferralBased ? "/ referral" : "/ session"}
                        </span>
                      </div>
                      <input 
                        type="range" 
                        min={isReferralBased ? 25 : 150} 
                        max={isReferralBased ? 150 : 2500} 
                        step={isReferralBased ? 5 : 50}
                        value={basePrice}
                        onChange={(e) => setBasePrice(Number(e.target.value))}
                        className="w-full accent-indigo-600 cursor-pointer"
                      />
                      {isReferralBased && (
                        <p className="text-[8.5px] font-bold text-amber-600 uppercase tracking-wide flex items-center gap-1">
                          ⚠️ Territory presence & client distance are critical for referral fulfillment!
                        </p>
                      )}
                    </div>

                    <div className="space-y-3 bg-slate-50 p-4 rounded-2xl border border-slate-100">
                      <div className="flex justify-between items-center bg-white p-3 rounded-xl border border-slate-100">
                        <div>
                          <h5 className="text-[10px] font-black text-slate-800 uppercase tracking-tight">Open to Nationwide Projects?</h5>
                          <p className="text-[9px] font-bold text-slate-400 uppercase tracking-tight mt-0.5">Expands search and list capabilities nationwide</p>
                        </div>
                        <input 
                          type="checkbox"
                          checked={isNationwide}
                          onChange={(e) => setIsNationwide(e.target.checked)}
                          className="w-5 h-5 rounded text-indigo-650 border-slate-200 focus:ring-indigo-500 cursor-pointer"
                        />
                      </div>

                      {!isNationwide ? (
                        <div className="grid grid-cols-2 gap-3 pt-1">
                          <div className="space-y-1">
                            <label className="text-[8.5px] font-black text-slate-400 uppercase tracking-widest">Base Hub Location</label>
                            <input 
                              type="text" 
                              placeholder="E.g., Austin, TX"
                              value={baseLocation}
                              onChange={(e) => setBaseLocation(e.target.value)}
                              className="w-full bg-white border border-slate-200 px-3 py-2.5 rounded-xl text-xs font-semibold focus:outline-none"
                            />
                          </div>
                          <div className="space-y-1">
                            <div className="flex justify-between text-[8px] font-black text-slate-400 uppercase tracking-widest">
                              <span>Travel Radius</span>
                              <span className="text-indigo-600 font-extrabold">{travelRadius} mi</span>
                            </div>
                            <input 
                              type="range" 
                              min="10" 
                              max="500" 
                              step="10"
                              value={travelRadius}
                              onChange={(e) => setTravelRadius(Number(e.target.value))}
                              className="w-full accent-indigo-650 cursor-pointer mt-1"
                            />
                          </div>
                        </div>
                      ) : (
                        <div className="p-3 bg-emerald-50 rounded-xl border border-emerald-100 text-[10px] text-emerald-800 font-extrabold text-center uppercase tracking-wide flex items-center justify-center gap-1.5">
                          <Globe className="w-3.5 h-3.5 text-emerald-600" />
                          Nationwide Coverage active — Distance filters bypassed!
                        </div>
                      )}
                    </div>
                  </motion.div>
                )}

                {wStep === 3 && (
                  <motion.div 
                    key="creator-step-3"
                    initial={{ opacity: 0, x: 10 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -10 }}
                    className="space-y-5"
                  >
                    <div className="space-y-2">
                      <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1">
                        Services & Tools Provided (Multi-Select)
                      </label>
                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 bg-slate-50 p-4 rounded-2xl border border-slate-100 max-h-48 overflow-y-auto">
                        {PRESET_VENDOR_SERVICES.map((service) => {
                          const active = servicesProvided.includes(service);
                          return (
                            <button
                              key={service}
                              type="button"
                              onClick={() => toggleServiceProvided(service)}
                              className={`p-2.5 rounded-xl text-[9px] font-bold transition-all border text-left flex items-center justify-between ${
                                active 
                                  ? 'bg-indigo-650 text-white border-indigo-650 shadow-xs' 
                                  : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-100'
                              }`}
                            >
                              <span className="truncate">{service}</span>
                              {active && <CheckSquare className="w-3.5 h-3.5 shrink-0 ml-1 fill-indigo-800 text-white" />}
                            </button>
                          );
                        })}
                      </div>

                      {/* Interactive Secondary Auto Services selector */}
                      {servicesProvided.includes("Auto Services") && (
                        <div className="p-4 bg-indigo-50/50 rounded-2xl border border-indigo-150/60 mt-3 space-y-2.5 animate-in fade-in slide-in-from-top-1">
                          <label className="text-[8.5px] font-black text-indigo-950 uppercase tracking-widest block ml-1">
                            🚗 Choose Specialized Auto Service Focus
                          </label>
                          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                            {["Auto Body", "Windshield Repair", "Insurance Agency", "Towing", "Roadside Assistance", "Vehicle Lockout"].map((subService) => {
                              const active = servicesProvided.includes(subService);
                              return (
                                <button
                                  key={subService}
                                  type="button"
                                  onClick={() => {
                                    if (active) {
                                      setServicesProvided(servicesProvided.filter(s => s !== subService));
                                    } else {
                                      setServicesProvided([...servicesProvided, subService]);
                                    }
                                  }}
                                  className={`p-2 rounded-xl text-[8.5px] font-bold transition-all border text-left flex items-center justify-between ${
                                    active 
                                      ? 'bg-indigo-650 text-white border-indigo-650 shadow-xs' 
                                      : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-100'
                                  }`}
                                >
                                  <span className="truncate">{subService}</span>
                                  {active && <CheckSquare className="w-3 h-3 shrink-0 ml-1 fill-indigo-800 text-white" />}
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      )}
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1">About Bio</label>
                      <textarea 
                        rows={3}
                        placeholder="I provide stunning cinematically processed showcase models with customized marketing campaigns..."
                        value={about}
                        onChange={(e) => setAbout(e.target.value)}
                        className="w-full bg-slate-50 border border-slate-100 px-3.5 py-2.5 rounded-xl text-xs font-semibold focus:outline-none focus:bg-white"
                      />
                    </div>

                    {/* Creative Custom Branding Block */}
                    <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100 space-y-4">
                      <h5 className="text-[10px] font-black text-slate-800 uppercase tracking-tight pb-1 border-b border-slate-170">Custom Brand Identity Accents</h5>
                      
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        {/* Selector 1: Brand Accent Color */}
                        <div className="space-y-1.5 bg-white p-3 rounded-xl border border-slate-100 shadow-xs">
                          <label className="text-[8px] font-black text-slate-400 uppercase tracking-widest block">Primary Brand Accent Color</label>
                          <div className="flex items-center gap-2.5 mt-1.5">
                            <input 
                              type="color" 
                              value={brandColor} 
                              onChange={(e) => setBrandColor(e.target.value)}
                              className="w-9 h-9 rounded-xl cursor-pointer border border-slate-200 bg-transparent flex-shrink-0"
                            />
                            <span className="text-[11px] font-mono font-bold uppercase" style={{ color: brandColor }}>{brandColor}</span>
                          </div>
                        </div>

                        {/* Selector 2: Brand Experience Font */}
                        <div className="space-y-1.5 bg-white p-3 rounded-xl border border-slate-100 shadow-xs">
                          <label className="text-[8px] font-black text-slate-400 uppercase tracking-widest block">Brand Experience Font</label>
                          <select 
                            value={brandFont}
                            onChange={(e) => setBrandFont(e.target.value)}
                            className="w-full mt-1.5 bg-slate-50 border border-slate-100 px-2 py-2 rounded-xl text-xs font-bold font-sans focus:outline-none cursor-pointer text-slate-700"
                          >
                            <option value="Inter">Inter (Modern / Sans)</option>
                            <option value="Space Grotesk">Space Grotesk (Tech / Bold)</option>
                            <option value="JetBrains Mono">JetBrains Mono (Technical / Digital)</option>
                            <option value="Playfair Display">Playfair Display (Serif / Elegant)</option>
                          </select>
                        </div>
                      </div>

                      {/* Brand Tagline Slogan */}
                      <div className="space-y-1.5 bg-white p-3 rounded-xl border border-slate-100 shadow-xs">
                        <label className="text-[8px] font-black text-slate-400 uppercase tracking-widest block">Corporate Slogan / Tagline</label>
                        <input 
                          type="text"
                          placeholder="E.g., Visual capture paired with neural scale."
                          value={brandSlogan}
                          onChange={(e) => setBrandSlogan(e.target.value)}
                          className="w-full mt-1 bg-slate-50 border border-slate-100 px-3 py-2 rounded-xl text-xs font-semibold focus:outline-none"
                        />
                      </div>
                    </div>
                  </motion.div>
                )}

                {wStep === 4 && (
                  <motion.div 
                    key="creator-step-4"
                    initial={{ opacity: 0, x: 10 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -10 }}
                    className="space-y-5"
                  >
                    <div className="space-y-2">
                      <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1">Feature Skills Highlight Tags</label>
                      <div className="flex flex-wrap gap-1.5 bg-slate-50 p-3.5 rounded-2xl border border-slate-100 max-h-36 overflow-y-auto animate-in fade-in">
                        {PRESET_CREATOR_SKILLS.map((skill) => {
                          const active = selectedSkills.includes(skill);
                          return (
                            <button
                              key={skill}
                              type="button"
                              onClick={() => toggleSkill(skill)}
                              className={`px-3 py-1.5 rounded-lg text-[9px] font-bold uppercase transition-all border ${
                                active 
                                  ? 'bg-slate-950 text-white border-slate-950 font-extrabold' 
                                  : 'bg-white text-slate-500 border-slate-150 hover:bg-slate-100'
                              }`}
                            >
                              {skill}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div className="bg-indigo-50/30 border border-dashed border-indigo-150 p-5 rounded-2xl text-center space-y-2">
                      <Sparkles className="w-6 h-6 text-indigo-600 mx-auto animate-pulse" />
                      <h5 className="text-[10px] font-black uppercase text-indigo-950 tracking-tight">Onboarding Fleet Ready</h5>
                      <p className="text-[10.5px] font-semibold text-slate-500 max-w-md mx-auto leading-relaxed">
                        Completing this dashboard initializes your public creative profile, hooks up live scheduling links, and logs you into the Flourish Hub terminal.
                      </p>
                    </div>
                  </motion.div>
                )}
              </>
            )}

            {/* -------------------- DEALER WIZARD FLOW -------------------- */}
            {role === 'dealer' && wStep > 1 && (
              <>
                {wStep === 2 && (
                  <motion.div 
                    key="dealer-step-2"
                    initial={{ opacity: 0, x: 10 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -10 }}
                    className="space-y-5"
                  >
                    <div className="p-4 bg-indigo-50/40 rounded-2xl border border-indigo-100 flex gap-3">
                      <Car className="w-5 h-5 text-indigo-650 shrink-0 mt-0.5" />
                      <div>
                        <h4 className="text-[11px] font-black text-indigo-950 uppercase tracking-wider">Rooftop Identity & Scale</h4>
                        <p className="text-[10px] font-bold text-indigo-700 uppercase tracking-tight mt-0.5">Please specify your primary showroom brand focus and physical operational distribution.</p>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                      <div className="space-y-1.5">
                        <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Dealership Name</label>
                        <input 
                          type="text" 
                          required
                          placeholder="E.g., BMW of Austin"
                          value={dealershipName}
                          onChange={(e) => setDealershipName(e.target.value)}
                          className="w-full bg-slate-50 border border-slate-100 px-3.5 py-3 rounded-xl text-xs font-semibold focus:outline-none focus:bg-white"
                        />
                      </div>

                      <div className="space-y-1.5">
                        <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Your Corporate Title</label>
                        <input 
                          type="text" 
                          required
                          placeholder="General Manager"
                          value={contactTitle}
                          onChange={(e) => setContactTitle(e.target.value)}
                          className="w-full bg-slate-100/50 border border-slate-100 px-3.5 py-3 rounded-xl text-xs font-semibold focus:outline-none focus:bg-white"
                        />
                      </div>
                    </div>

                    <div className="space-y-2.5">
                      <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest block ml-1">Store Distribution Level</label>
                      <div className="grid grid-cols-2 gap-3">
                        <button
                          type="button"
                          onClick={() => setDealershipType('solo')}
                          className={`p-3.5 rounded-2xl border text-left flex flex-col gap-1 transition-all ${
                            dealershipType === 'solo'
                              ? 'bg-slate-900 text-white border-slate-950 shadow-sm'
                              : 'bg-slate-50 text-slate-700 border-slate-200/60 hover:bg-slate-100/60'
                          }`}
                        >
                          <span className="text-xs font-black uppercase">Solo Rooftop</span>
                          <span className="text-[9px] opacity-80 leading-none">Single franchise/independent physical store.</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => setDealershipType('group')}
                          className={`p-3.5 rounded-2xl border text-left flex flex-col gap-1 transition-all ${
                            dealershipType === 'group'
                              ? 'bg-slate-900 text-white border-slate-950 shadow-sm'
                              : 'bg-slate-50 text-slate-700 border-slate-200/60 hover:bg-slate-100/60'
                          }`}
                        >
                          <span className="text-xs font-black uppercase">Enterprise Group</span>
                          <span className="text-[9px] opacity-80 leading-none">Multi-store regional or national dealer group.</span>
                        </button>
                      </div>
                    </div>

                    {/* SPREADSHEET MANAGER IN Enterprise */}
                    {dealershipType === 'group' && (
                      <div className="bg-slate-50 border border-indigo-150 p-4 rounded-3xl space-y-3">
                        <div className="flex justify-between items-start border-b border-indigo-100 pb-2.5">
                          <div>
                            <h5 className="text-[10px] font-black text-slate-900 uppercase">Enterprise Multi-Store Location Inflow</h5>
                            <p className="text-[9px] text-slate-400 font-bold uppercase mt-0.5">Supply location CSV data to ingest rooftops automatically</p>
                          </div>
                          <button
                            type="button"
                            onClick={() => {
                              const headers = ["Store Name", "City", "State", "Zip", "Address", "URL", "General Manager", "General Sales Manager", "Finance Director", "Service Director", "Dealer Phone Number", "Info Email", "Brand"];
                              const rows = [
                                ["BMW of Austin", "Austin", "TX", "78701", "1200 Flagship Lane", "https://bmwofaustin.com", "Robert Carlyle", "Sarah Jenkins", "Thomas Vance", "Michael Sterling", "(512) 555-0100", "info@bmwofaustin.com", "BMW"],
                                ["Dallas Porsche Center", "Dallas", "TX", "75201", "5400 Tollway North", "https://porschedallas.com", "Alexander Vance", "Christina Ortiz", "Emma Watson", "David Beckham", "(214) 555-0200", "general@porschedallas.com", "Porsche"]
                              ];
                              const content = [headers.join(','), ...rows.map(r => r.map(cell => `"${cell.replace(/"/g, '""')}"`).join(','))].join('\n');
                              const blob = new Blob([content], { type: 'text/csv;charset=utf-8;' });
                              const url = URL.createObjectURL(blob);
                              const link = document.createElement("a");
                              link.setAttribute("href", url);
                              link.setAttribute("download", "multi_store_locations_template.csv");
                              document.body.appendChild(link);
                              link.click();
                              document.body.removeChild(link);
                            }}
                            className="px-2 py-1 bg-white hover:bg-slate-100 border border-slate-200 text-slate-600 rounded-lg text-[8px] font-black uppercase tracking-wider flex items-center gap-1 transition-all"
                          >
                            <Download className="w-3 h-3 text-indigo-600" /> Get Template
                          </button>
                        </div>

                        <div 
                          onClick={() => {
                            setUploadedSpreadsheetName("enterprise_group_dealerships.csv");
                            setGroupLocations([
                              { name: "Austin Flagship Motors", city: "Austin", state: "TX", zip: "78701", address: "1200 Flagship Lane", manager: "Robert Carlyle", managerSales: "Sarah Jenkins", phone: "(512) 123-4567", email: "hq@austinflagship.com", url: "https://austinflagship.com", brand: "Porsche" },
                              { name: "Dallas North Imports", city: "Dallas", state: "TX", zip: "75201", address: "5400 Tollway North", manager: "Alexander Vance", managerSales: "Christina Ortiz", phone: "(214) 987-6543", email: "dallas@northimports.com", url: "https://dallashq.com", brand: "BMW" }
                            ]);
                          }}
                          className="border-2 border-dashed border-slate-200 hover:border-indigo-400 bg-white p-4 rounded-xl text-center cursor-pointer transition-all space-y-1.5"
                        >
                          <FileSpreadsheet className="w-6 h-6 text-indigo-600 mx-auto" />
                          <div className="text-[10px] font-bold text-slate-850 uppercase tracking-tight">Click to select or drag location spreadsheet CSV here</div>
                          <p className="text-[8.5px] font-semibold text-slate-400 uppercase leading-none">Sets Address, GM, GSM, Phone, Brand automatically on import</p>
                        </div>

                        {uploadedSpreadsheetName && (
                          <div className="bg-emerald-50 rounded-xl p-3 border border-emerald-100 space-y-1.5">
                            <div className="flex justify-between items-center text-[9px] font-black text-emerald-800 uppercase leading-none pb-1 border-b border-emerald-100">
                              <span>📎 {uploadedSpreadsheetName}</span>
                              <span>Parsed successfully</span>
                            </div>
                            <div className="max-h-24 overflow-y-auto space-y-1.5">
                              {groupLocations.map((loc, idx) => (
                                <div key={idx} className="bg-white p-2 rounded-lg border border-slate-100 text-[9px] flex justify-between items-center">
                                  <div>
                                    <h6 className="font-extrabold text-slate-900">{loc.name}</h6>
                                    <p className="text-slate-400 font-semibold">{loc.address}, {loc.city} • GM: {loc.manager}</p>
                                  </div>
                                  <span className="text-[8px] bg-slate-100 px-1.5 py-0.5 rounded text-slate-500 font-extrabold">{loc.brand}</span>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    )}

                    {/* SOLO Rooftop Location attributes */}
                    {dealershipType === 'solo' && (
                      <div className="bg-slate-50 p-4 rounded-3xl border border-slate-100 space-y-3">
                        <h5 className="text-[10px] font-black text-slate-800 uppercase tracking-tight pb-1 border-b border-slate-200">Rooftop Logistics</h5>
                        
                        <div className="space-y-1">
                          <label className="text-[8.5px] font-black text-slate-400 uppercase tracking-widest">Street Address</label>
                          <input 
                            type="text"
                            placeholder="1210 Flagship Lane"
                            value={dealerAddress}
                            onChange={(e) => setDealerAddress(e.target.value)}
                            className="w-full bg-white border border-slate-200 px-3 py-2 rounded-xl text-xs font-semibold focus:outline-none"
                          />
                        </div>

                        <div className="grid grid-cols-3 gap-2">
                          <input 
                            type="text" placeholder="City (Austin)" value={dealerCity} onChange={(e) => setDealerCity(e.target.value)}
                            className="bg-white border border-slate-200 px-3 py-2 rounded-xl text-xs font-semibold focus:outline-none"
                          />
                          <input 
                            type="text" placeholder="State (TX)" value={dealerState} onChange={(e) => setDealerState(e.target.value)}
                            className="bg-white border border-slate-200 px-3 py-2 rounded-xl text-xs font-semibold focus:outline-none"
                          />
                          <input 
                            type="text" placeholder="Zip (78701)" value={dealerZip} onChange={(e) => setDealerZip(e.target.value)}
                            className="bg-white border border-slate-200 px-3 py-2 rounded-xl text-xs font-semibold focus:outline-none"
                          />
                        </div>

                        <div className="grid grid-cols-3 gap-2 pt-1">
                          <input 
                            type="text" placeholder="Phone Number" value={dealerPhone} onChange={(e) => setDealerPhone(e.target.value)}
                            className="bg-white border border-slate-200 px-3 py-2 rounded-xl text-xs font-semibold focus:outline-none"
                          />
                          <input 
                            type="email" placeholder="Store Info Email" value={dealerInfoEmail} onChange={(e) => setDealerInfoEmail(e.target.value)}
                            className="bg-white border border-slate-200 px-3 py-2 rounded-xl text-xs font-semibold focus:outline-none"
                          />
                          <input 
                            type="url" placeholder="Store Website URL" value={dealerUrl} onChange={(e) => setDealerUrl(e.target.value)}
                            className="bg-white border border-slate-200 px-3 py-2 rounded-xl text-xs font-semibold focus:outline-none"
                          />
                        </div>
                      </div>
                    )}
                  </motion.div>
                )}

                {wStep === 3 && (
                  <motion.div 
                    key="dealer-step-3"
                    initial={{ opacity: 0, x: 10 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -10 }}
                    className="space-y-4"
                  >
                    <div className="bg-slate-50 p-4 rounded-3xl border border-slate-100 space-y-3">
                      <h5 className="text-[10px] font-black text-slate-850 uppercase tracking-tight pb-1 border-b border-slate-200 leading-none">Executive Ops Directors</h5>
                      
                      <div className="grid grid-cols-2 gap-3">
                        <div className="space-y-1">
                          <label className="text-[8px] font-black text-slate-400 uppercase tracking-widest">General Manager (GM)</label>
                          <input 
                            type="text" placeholder="Robert Carlyle" value={generalManager} onChange={(e) => setGeneralManager(e.target.value)}
                            className="w-full bg-white border border-slate-200 px-3 py-2 rounded-xl text-xs font-semibold"
                          />
                        </div>
                        <div className="space-y-1">
                          <label className="text-[8px] font-black text-slate-400 uppercase tracking-widest">General Sales Manager (GSM)</label>
                          <input 
                            type="text" placeholder="Sarah Jenkins" value={generalSalesManager} onChange={(e) => setGeneralSalesManager(e.target.value)}
                            className="w-full bg-white border border-slate-200 px-3 py-2 rounded-xl text-xs font-semibold"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-3">
                        <div className="space-y-1">
                          <label className="text-[8px] font-black text-slate-400 uppercase tracking-widest">Finance Director</label>
                          <input 
                            type="text" placeholder="Thomas Vance" value={financeDirector} onChange={(e) => setFinanceDirector(e.target.value)}
                            className="w-full bg-white border border-slate-200 px-3 py-2 rounded-xl text-xs font-semibold"
                          />
                        </div>
                        <div className="space-y-1">
                          <label className="text-[8px] font-black text-slate-400 uppercase tracking-widest">Service Director</label>
                          <input 
                            type="text" placeholder="Michael Sterling" value={serviceDirector} onChange={(e) => setServiceDirector(e.target.value)}
                            className="w-full bg-white border border-slate-200 px-3 py-2 rounded-xl text-xs font-semibold"
                          />
                        </div>
                      </div>
                    </div>

                    {/* Representative brands */}
                    <div className="space-y-1.5 bg-slate-50 p-4 rounded-[24px] border border-slate-100">
                      <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest block ml-1">Featured Brand Representation focus</label>
                      <div className="flex flex-wrap gap-1.5 max-h-24 overflow-y-auto pt-1 ">
                        {PRESET_DEALER_BRANDS.map((brand) => {
                          const active = selectedBrands.includes(brand);
                          return (
                            <button
                              key={brand}
                              type="button"
                              onClick={() => toggleBrand(brand)}
                              className={`px-3 py-2 rounded-lg text-[9px] font-black uppercase tracking-wider transition-all border ${
                                active 
                                  ? 'bg-black text-white border-black font-extrabold shadow-sm' 
                                  : 'bg-white text-slate-500 border-slate-200 hover:bg-slate-100'
                              }`}
                            >
                              {brand}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </motion.div>
                )}

                {wStep === 4 && (
                  <motion.div 
                    key="dealer-step-4"
                    initial={{ opacity: 0, x: 10 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -10 }}
                    className="space-y-5"
                  >
                    <div className="bg-slate-50 p-4 rounded-3xl border border-slate-100 space-y-4">
                      <h5 className="text-[10px] font-black text-slate-800 uppercase tracking-tight pb-1 border-b border-slate-200">Custom Brand Assets & Design Accents</h5>
                      
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        {/* Brand Color picker */}
                        <div className="space-y-1.5 bg-white p-3 rounded-xl border border-slate-100">
                          <label className="text-[8.5px] font-black text-slate-400 uppercase tracking-widest block">Primary Brand Accent Color</label>
                          <div className="flex items-center gap-3 mt-1.5">
                            <input 
                              type="color" value={brandColor} onChange={(e) => setBrandColor(e.target.value)}
                              className="w-10 h-10 rounded-xl cursor-pointer border border-slate-200 bg-transparent"
                            />
                            <span className="text-xs font-mono font-bold uppercase text-slate-700 bg-slate-50 px-2.5 py-1.5 rounded">{brandColor}</span>
                          </div>
                        </div>

                        {/* PNG logo upload simulation */}
                        <div className="space-y-1 bg-white p-3 rounded-xl border border-slate-100 flex flex-col justify-between">
                          <label className="text-[8.5px] font-black text-slate-400 uppercase tracking-widest">Transparent PNG Showroom Logo</label>
                          <div 
                            onClick={() => {
                              setLogoName("dealership_hq_logo.png");
                              setLogoDataUrl("https://images.unsplash.com/photo-1614162692292-7ac56d7f7f1e?w=300&auto=format&fit=crop&q=80");
                            }}
                            className="border border-slate-200 p-2.5 rounded-lg flex items-center justify-between text-xs font-semibold cursor-pointer hover:border-indigo-400 transition-colors"
                          >
                            <span className="text-[9px] uppercase font-bold truncate">
                              {logoName ? `📎 ${logoName}` : "Tap to upload showroom logo"}
                            </span>
                            <Upload className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                          </div>
                        </div>
                      </div>

                      {/* Staff photos mock-uploader */}
                      <div 
                        onClick={() => setStaffPhotosCount(prev => prev + 4)}
                        className="bg-white border border-dashed border-slate-250 p-4 rounded-xl text-center cursor-pointer hover:bg-slate-100/50 transition-colors flex items-center justify-center gap-2"
                      >
                        <Camera className="w-4 h-4 text-indigo-650" />
                        <span className="text-[10px] font-extrabold uppercase tracking-tight text-slate-800">
                          {staffPhotosCount > 0 
                            ? `Ingested ${staffPhotosCount} representative executive staff photos successfully!`
                            : "Tap to auto-upload 4 digital executive staff/showroom photo assets"
                          }
                        </span>
                      </div>
                    </div>

                    <div className="bg-indigo-50/20 border border-indigo-100 p-4 rounded-2xl flex items-start gap-3">
                      <ShieldCheck className="w-5 h-5 text-indigo-600 shrink-0 mt-0.5" />
                      <div>
                        <h6 className="text-[10px] font-black text-indigo-950 uppercase">Ready for Discovery Terminal</h6>
                        <p className="text-[10.5px] font-bold text-indigo-700 leading-tight mt-0.5">Your showroom profile configuration is complete. Hit the activate button to finalize your profile and access the Discovery Terminal.</p>
                      </div>
                    </div>
                  </motion.div>
                )}
              </>
            )}
          </AnimatePresence>

          {/* Navigation Action Footer Row */}
          <div className="flex gap-3 pt-6 border-t border-slate-100 mt-6">
            {wStep > 2 && (
              <button 
                type="button" 
                onClick={handlePrev}
                className="px-6 py-4 bg-slate-50 hover:bg-slate-100 text-slate-500 rounded-2xl text-[10px] font-black uppercase tracking-widest border border-slate-100 flex items-center gap-1.5 transition-all"
              >
                <ChevronLeft className="w-4 h-4" /> Back
              </button>
            )}
            
            {wStep < 4 ? (
              <button 
                type="button" 
                onClick={handleNext}
                className="flex-1 py-4 bg-indigo-600 hover:bg-indigo-750 text-white rounded-2xl text-[10px] font-black uppercase tracking-widest flex items-center justify-center gap-1.5 transition-all shadow-md active:scale-98"
              >
                Continue Setup <ChevronRight className="w-4 h-4" />
              </button>
            ) : (
              <button 
                type="submit" 
                disabled={loading}
                className="flex-1 py-4 bg-slate-900 hover:bg-black text-white rounded-2xl text-[10px] font-black uppercase tracking-widest flex items-center justify-center gap-1.5 transition-all shadow-md disabled:opacity-50 active:scale-98"
              >
                {loading ? 'Activating Profile...' : 'Save Configuration & Launch Hub'}
                <ShieldCheck className="w-4 h-4" />
              </button>
            )}
          </div>

        </form>

      </div>
    </div>
  );
};
