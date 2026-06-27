import React, { useState } from 'react';
import { 
  Plus, Trash2, Camera, Briefcase, Award, CheckCircle, 
  Sparkles, DollarSign, ListPlus, Trash, ChevronRight, Save,
  Link, Mail, Phone, Upload, Check, Video, FileText, Image,
  Eye, X, Heart, Star
} from 'lucide-react';
import { Creator, PortfolioItem } from './creatorData';
import { CustomPortfolioView } from './CustomPortfolioView';

const EDITORIAL_TEMPLATE = `<div class="sponsored-article-wrapper font-sans bg-slate-950 text-white rounded-3xl p-8 border border-white/10 space-y-8 max-w-2xl mx-auto shadow-2xl relative overflow-hidden text-left">
  <!-- Editorial Ribbon -->
  <div class="flex justify-between items-center border-b border-white/10 pb-4">
    <span class="text-[9px] font-black tracking-widest text-indigo-400 uppercase bg-indigo-500/10 border border-indigo-500/20 px-3 py-1 rounded-full">Sponsored Editorial Feature</span>
    <span class="text-[9px] font-bold text-slate-400">June 2026</span>
  </div>

  <div class="space-y-3">
    <h1 class="text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r from-white via-indigo-200 to-slate-400 tracking-tight leading-tight uppercase">
      Driving 12x Conversion Loops with High-Fps Dealership Media
    </h1>
    <p class="text-slate-350 text-sm font-semibold leading-relaxed">
      A case study of how custom-designed CRM integration and automated campaign response systems drove a 400% surge in showroom foot traffic.
    </p>
  </div>

  <!-- Hero Photo Media Section -->
  <div class="group relative rounded-2xl overflow-hidden border border-white/10 shadow-lg">
    <img src="https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?w=800&auto=format&fit=crop&q=80" alt="Dealership Innovation" class="w-full h-64 object-cover" />
    <div class="absolute bottom-3 left-3 bg-slate-900/40 backdrop-blur-md px-3 py-1 rounded text-[10px] text-zinc-200 font-medium">
      📸 Premium Operations Hub
    </div>
  </div>

  <!-- Editorial Copy -->
  <div class="space-y-4 text-slate-300 text-xs leading-relaxed font-normal">
    <p>
      The traditional automotive media workflow is highly siloed. Content creators capture stunning visuals, but fail to tie them directly into dynamic sales funnels. At our agency, we bridged this gap by creating the digital infrastructure that handles incoming leads using conversational messaging and instant automated follow-ups.
    </p>
    <p>
      Our proprietary approach integrates high-fps showroom videography with native mobile lead-generation widgets, allowing buyers to book a test drive directly inside the media stream. The results were immediate: dealerships saw a <span class="text-emerald-400 font-extrabold underline">12x return on ad spend</span>, reducing average client response latency from 4 hours to just 9 seconds.
    </p>
  </div>

  <!-- Dynamic Form Section -->
  <div class="bg-indigo-950/50 border border-indigo-500/20 p-6 rounded-2xl space-y-3 shadow-xl">
    <h3 class="text-sm font-black text-white uppercase leading-tight">Request Personal Strategy Blueprint</h3>
    <p class="text-[10.5px] text-indigo-205">Fill out your details to receive an instant performance estimate ticket directly in your vendor CRM hub.</p>
    <form class="space-y-3">
      <div>
        <label class="block text-[8px] font-black uppercase text-indigo-300 mb-1">Dealership Name</label>
        <input type="text" name="dealer_name" required placeholder="e.g., Parkway Porsche" class="w-full bg-white/5 border border-white/10 hover:border-white/20 text-white rounded-xl px-3.5 py-2 text-xs font-bold focus:outline-none" />
      </div>
      <div>
        <label class="block text-[8px] font-black uppercase text-indigo-300 mb-1">Contact Email</label>
        <input type="email" name="email" required placeholder="manager@dealer.com" class="w-full bg-white/5 border border-white/10 hover:border-white/20 text-white rounded-xl px-3.5 py-2 text-xs font-bold focus:outline-none" />
      </div>
      <button type="submit" class="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-black uppercase tracking-widest text-[9px] py-3 rounded-xl transition-all">
        ⚡ Submit CRM Integration Ticket
      </button>
    </form>
  </div>
</div>`;

const MIDNIGHT_TEMPLATE = `<div class="midnight-ad-wrapper font-sans bg-zinc-950 text-zinc-100 rounded-3xl p-8 border border-zinc-805 space-y-8 max-w-2xl mx-auto shadow-2xl relative overflow-hidden text-left">
  <!-- Ad Ribbon -->
  <div class="flex justify-between items-center border-b border-zinc-800 pb-3">
    <span class="text-[8px] font-black tracking-widest text-amber-400 uppercase bg-amber-400/10 px-2 py-0.5 rounded border border-amber-400/20">VIP Product Ad</span>
    <span class="text-[8px] font-mono text-zinc-500">FORMAT: DIRECT-RESPONSE</span>
  </div>

  <div class="space-y-2">
    <h1 class="text-3xl font-black tracking-tighter text-white uppercase italic leading-none">
      THE SPEEDWAY SHOWCASE
    </h1>
    <p class="text-zinc-400 text-xs font-semibold leading-normal">
      Pre-book our ultra high-definition cinema crew for your upcoming launch event. High-fps tracking, night light-painting, drone flight sweeps.
    </p>
  </div>

  <div class="rounded-2xl overflow-hidden border border-zinc-800 bg-zinc-900 group relative aspect-[16/9]">
    <img src="https://images.unsplash.com/photo-1511919884226-fd3cad34687c?w=800&auto=format&fit=crop&q=80" alt="Supercar" class="w-full h-full object-cover opacity-80" />
    <div class="absolute inset-x-0 bottom-0 p-3 bg-gradient-to-t from-black to-transparent">
      <span class="text-[8.5px] font-black uppercase bg-red-650 px-2 py-0.5 text-white rounded">🎬 RED CARPET ROSTER</span>
    </div>
  </div>

  <div class="p-6 bg-zinc-900 border border-zinc-800 rounded-2xl space-y-4">
    <h3 class="text-sm font-black text-white uppercase tracking-tight">Lock Speedway Dispatch Window</h3>
    <form class="space-y-3">
      <div class="grid grid-cols-2 gap-3">
        <div>
          <label class="block text-[8px] font-bold text-zinc-400 uppercase mb-1">Dealership</label>
          <input type="text" name="dealer_name" required placeholder="Dealership name..." class="w-full bg-zinc-950 border border-zinc-800 text-white rounded-lg px-3 py-2 text-xs focus:outline-none" />
        </div>
        <div>
          <label class="block text-[8px] font-bold text-zinc-400 uppercase mb-1">Contact Phone</label>
          <input type="tel" name="phone" placeholder="(512) 555-0100" class="w-full bg-zinc-950 border border-zinc-800 text-zinc-100 rounded-lg px-3 py-2 text-xs focus:outline-none" />
        </div>
      </div>
      <div>
        <label class="block text-[8px] font-bold text-zinc-400 uppercase mb-1">Email Coords</label>
        <input type="email" name="email" required placeholder="manager@dealership.com" class="w-full bg-zinc-950 border border-zinc-800 text-zinc-100 rounded-lg px-3 py-2 text-xs focus:outline-none" />
      </div>
      <button type="submit" class="w-full bg-amber-400 text-zinc-950 font-black tracking-widest text-[9px] py-3 rounded-xl uppercase hover:bg-amber-300 transition-colors">
        ⚡ Dispatch Crew request Directly to CRM
      </button>
    </form>
  </div>
</div>`;

const SAAS_TEMPLATE = `<div class="saas-ad-wrapper font-mono bg-slate-900 text-slate-200 rounded-3xl p-6 border border-slate-800 space-y-6 max-w-2xl mx-auto shadow-2xl relative overflow-hidden text-left">
  <div class="flex items-center justify-between border-b border-slate-800 pb-3">
    <div class="flex items-center gap-1.5">
      <span class="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-ping"></span>
      <span class="text-[9px] font-black uppercase text-emerald-400 bg-emerald-950 px-2 py-0.5 rounded border border-emerald-900/40">SYSTEM: ACTIVE</span>
    </div>
    <span class="text-[9px] text-slate-500">INTEGRATION GATEWAY v4.8</span>
  </div>

  <div class="space-y-1">
    <h2 class="text-xl font-bold tracking-tight text-white uppercase">⚡ REAL-TIME SMS LEAD GRABBER</h2>
    <p class="text-[10px] text-slate-400">Automate your inbound listings parsing. Reduce text latency to less than 3.5 seconds.</p>
  </div>

  <div class="bg-slate-950 border border-slate-800 p-5 rounded-xl space-y-4">
    <h3 class="text-xs font-black text-white uppercase">DEPLOY INSTANT SYSTEM INTEGRATION TICKET</h3>
    <form class="space-y-3">
      <div>
        <label class="block text-[8px] text-slate-400 uppercase mb-1">Dealership</label>
        <input type="text" name="dealer_name" required placeholder="Toyota Austin" class="w-full bg-slate-900 border border-slate-800 text-white rounded px-2.5 py-1.5 text-xs focus:outline-none" />
      </div>
      <div>
        <label class="block text-[8px] text-slate-400 uppercase mb-1">Direct Email</label>
        <input type="email" name="email" required placeholder="brandon@toyotaaustin.com" class="w-full bg-slate-900 border border-slate-800 text-white rounded px-2.5 py-1.5 text-xs focus:outline-none" />
      </div>
      <button type="submit" class="w-full bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold uppercase tracking-widest text-[9.5px] py-2.5 rounded transition-colors cursor-pointer">
        [INITIALIZE PIPELINE HANDSHAKE]
      </button>
    </form>
  </div>
</div>`;

interface CreatorProfileEditorProps {
  currentCreator: Creator;
  onUpdateCreator: (updated: Creator) => void;
}

export const CreatorProfileEditor: React.FC<CreatorProfileEditorProps> = ({
  currentCreator,
  onUpdateCreator,
}) => {
  // New State additions
  const [newSkill, setNewSkill] = useState('');
  const [newPortfolioTitle, setNewPortfolioTitle] = useState('');
  const [newPortfolioCat, setNewPortfolioCat] = useState('Videography');
  const [newPortfolioUrl, setNewPortfolioUrl] = useState('');
  const [newPortfolioDesc, setNewPortfolioDesc] = useState('');

  const [newServiceName, setNewServiceName] = useState('');
  const [newServicePrice, setNewServicePrice] = useState(150);
  const [newServiceDesc, setNewServiceDesc] = useState('');
  const [pricingMode, setPricingMode] = useState<'fixed' | 'range' | 'plus' | 'upto'>('fixed');
  const [maxPrice, setNewMaxPrice] = useState(300);

  const [showNotification, setShowNotification] = useState(false);
  const [hexColorInput, setHexColorInput] = useState(currentCreator.brandColor || '#4f46e5');
  const [dragActive, setDragActive] = useState(false);

  // Interactive Live Profile Preview modal states
  const [localPreviewActive, setLocalPreviewActive] = useState(false);
  const [previewTab, setPreviewTab] = useState<'PORTFOLIO' | 'SERVICES' | 'UPDATES' | 'REVIEWS' | 'CONNECTIONS'>('PORTFOLIO');
  const [demoSuccess, setDemoSuccess] = useState(false);
  const [previewServiceSelected, setPreviewServiceSelected] = useState('');
  const [previewDate, setPreviewDate] = useState('');
  const [previewTime, setPreviewTime] = useState('');
  const [previewNotes, setPreviewNotes] = useState('');

  // Helper to detect video file content
  const isVideoUrl = (url?: string) => {
    if (!url) return false;
    return (
      url.endsWith('.mp4') || 
      url.endsWith('.webm') || 
      url.endsWith('.ogg') || 
      url.endsWith('.mov') || 
      url.startsWith('data:video/')
    );
  };

  // Drag and drop event handlers for HTML files
  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0];
      if (file.name.endsWith('.html') || file.type === 'text/html') {
        const reader = new FileReader();
        reader.onload = (event) => {
          const text = event.target?.result as string;
          const updated = {
            ...currentCreator,
            portfolioAdHtml: text
          };
          onUpdateCreator(updated);
          notifySuccess();
        };
        reader.readAsText(file);
      } else {
        alert("Please drop a valid HTML file (.html)");
      }
    }
  };

  const handleHtmlFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      const text = event.target?.result as string;
      const updated = {
        ...currentCreator,
        portfolioAdHtml: text
      };
      onUpdateCreator(updated);
      notifySuccess();
    };
    reader.readAsText(file);
  };

  const getFontFamily = (font?: string) => {
    if (font === 'Space Grotesk') return "'Space Grotesk', sans-serif";
    if (font === 'JetBrains Mono') return "'JetBrains Mono', monospace";
    if (font === 'Playfair Display') return "'Playfair Display', serif";
    if (font === 'Outfit') return "'Outfit', sans-serif";
    return "'Inter', sans-serif";
  };

  // Convert files to Base64 dataURL for upload
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>, field: 'avatarUrl' | 'bannerUrl' | 'logoUrl') => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const dataUrl = event.target?.result as string;
      const updated = {
        ...currentCreator,
        [field]: dataUrl
      };
      onUpdateCreator(updated);
      notifySuccess();
    };
    reader.readAsDataURL(file);
  };

  // Trigger profile updates
  const handleAddSkill = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSkill.trim() || currentCreator.skills.includes(newSkill.trim())) return;
    
    const updated = {
      ...currentCreator,
      skills: [...currentCreator.skills, newSkill.trim()]
    };
    onUpdateCreator(updated);
    setNewSkill('');
    notifySuccess();
  };

  const handleRemoveSkill = (skillToRemove: string) => {
    const updated = {
      ...currentCreator,
      skills: currentCreator.skills.filter(s => s !== skillToRemove)
    };
    onUpdateCreator(updated);
    notifySuccess();
  };

  const handleAddPortfolio = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPortfolioTitle.trim() || !newPortfolioUrl.trim()) {
      alert("Please supply portfolio title and image/video URL.");
      return;
    }

    const item: PortfolioItem = {
      id: `p_${Date.now()}`,
      title: newPortfolioTitle.trim(),
      category: newPortfolioCat,
      imageUrl: newPortfolioUrl.trim(),
      description: newPortfolioDesc.trim()
    };

    const updated = {
      ...currentCreator,
      portfolio: [item, ...currentCreator.portfolio]
    };
    onUpdateCreator(updated);
    
    // Clear forms
    setNewPortfolioTitle('');
    setNewPortfolioUrl('');
    setNewPortfolioDesc('');
    notifySuccess();
  };

  const handleRemovePortfolio = (id: string) => {
    const updated = {
      ...currentCreator,
      portfolio: currentCreator.portfolio.filter(item => item.id !== id)
    };
    onUpdateCreator(updated);
    notifySuccess();
  };

  const handleAddService = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newServiceName.trim()) return;

    let priceDisplay = `$${newServicePrice}`;
    if (pricingMode === 'plus') {
      priceDisplay = `$${newServicePrice}+`;
    } else if (pricingMode === 'upto') {
      priceDisplay = `Up to $${newServicePrice}`;
    } else if (pricingMode === 'range') {
      priceDisplay = `$${newServicePrice} - $${maxPrice}`;
    }

    const newService = {
      name: newServiceName.trim(),
      price: newServicePrice,
      description: newServiceDesc.trim(),
      priceDisplay,
      isFlexible: pricingMode !== 'fixed',
      flexiblePricingOption: pricingMode
    };

    const updated = {
      ...currentCreator,
      services: [...currentCreator.services, newService]
    };
    onUpdateCreator(updated);

    // Clear
    setNewServiceName('');
    setNewServicePrice(200);
    setNewServiceDesc('');
    setNewMaxPrice(300);
    setPricingMode('fixed');
    notifySuccess();
  };

  const handleRemoveService = (idx: number) => {
    const updated = {
      ...currentCreator,
      services: currentCreator.services.filter((_, i) => i !== idx)
    };
    onUpdateCreator(updated);
    notifySuccess();
  };

  const notifySuccess = () => {
    setShowNotification(true);
    setTimeout(() => setShowNotification(false), 3000);
  };

  return (
    <div className="bg-white rounded-[28px] border border-slate-100 p-8 space-y-8 text-left h-full overflow-y-auto max-h-[85vh] custom-scrollbar">
      
      {/* Floating Sync alert banner */}
      {showNotification && (
        <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 text-[10.5px] font-black uppercase tracking-widest px-4 py-3 rounded-xl flex items-center gap-2 animate-in fade-in slide-in-from-top-1">
          <CheckCircle className="w-4 h-4 text-emerald-500" />
          Creative Profile Synchronized & Saved to Supabase
        </div>
      )}

      {/* HEADER TITLE */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100">
        <div>
          <h2 className="text-base font-black text-slate-950 tracking-tight flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-indigo-500 animate-pulse" />
            VIBRANT SOCIAL MEDIA PROFILE BUILDER
          </h2>
          <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
            Configure immersive visuals, live video media, logo overrides, and color branding.
          </p>
        </div>
        <div className="self-start sm:self-auto flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => {
              setDemoSuccess(false);
              setPreviewServiceSelected(currentCreator.services[0]?.name || '');
              setPreviewNotes('');
              setLocalPreviewActive(true);
            }}
            className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-[10px] font-black uppercase tracking-widest flex items-center gap-1.5 transition-all shadow-md active:scale-95 cursor-pointer hover:scale-[1.02]"
          >
            <Eye className="w-3.5 h-3.5 text-emerald-300" />
            Preview Profile
          </button>
          <div className="bg-slate-50 px-4 py-2.5 border border-slate-100 rounded-2xl text-[9px] font-black uppercase text-slate-400 tracking-wider">
            Agynt Link: <span className="text-indigo-650 font-extrabold">Active</span>
          </div>
        </div>
      </div>

      {/* RENDER LIVE SOCIAL MEDIA CARD PREVIEW */}
      <div className="border border-slate-200/80 rounded-3xl overflow-hidden bg-white shadow-sm hover:shadow-md transition-shadow">
        <div className="p-3 bg-slate-50 border-b border-slate-100 flex items-center justify-between">
          <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-1.5">
            <CheckCircle className="w-3.5 h-3.5 text-indigo-500" />
            Live Marketplace Preview Window Reacting to Inputs
          </span>
          {currentCreator.brandFont && (
            <span className="text-[8px] font-bold text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded-lg border border-indigo-100">
              Font: {currentCreator.brandFont}
            </span>
          )}
        </div>
        
        {/* Banner Preview Block */}
        <div className="relative h-48 bg-slate-950 overflow-hidden">
          {isVideoUrl(currentCreator.bannerUrl) ? (
            <video 
              src={currentCreator.bannerUrl} 
              autoPlay 
              loop 
              muted 
              playsInline 
              className="w-full h-full object-cover"
            />
          ) : (
            <img 
              src={currentCreator.bannerUrl || 'https://images.unsplash.com/photo-1542282088-72c9c27ed0cd?w=800&auto=format&fit=crop&q=80'} 
              alt="Profile Banner" 
              className="w-full h-full object-cover"
            />
          )}
          <div className="absolute inset-0 bg-black/20"></div>
          
          {/* Custom Brand Logo Accent on top right */}
          {currentCreator.logoUrl && (
            <div className="absolute top-4 right-4 bg-white/95 backdrop-blur-md px-3.5 py-1.5 rounded-2xl shadow-lg border border-slate-100 max-w-[150px] flex items-center justify-center">
              <img src={currentCreator.logoUrl} className="max-h-7 object-contain" alt="Brand Logo" />
            </div>
          )}
        </div>
        
        {/* Profile Avatar & Details Overlap */}
        <div className="px-6 pb-6 relative flex flex-col md:flex-row items-start md:items-end justify-between gap-5 -mt-12 z-10 text-left">
          <div className="flex flex-col md:flex-row items-start md:items-end gap-4">
            <div className="w-24 h-24 rounded-3xl overflow-hidden border-4 border-white shadow-lg bg-slate-100 shrink-0">
              {isVideoUrl(currentCreator.avatarUrl) ? (
                <video 
                  src={currentCreator.avatarUrl} 
                  autoPlay 
                  loop 
                  muted 
                  playsInline 
                  className="w-full h-full object-cover"
                />
              ) : (
                <img 
                  src={currentCreator.avatarUrl || 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&auto=format&fit=crop&q=80'} 
                  alt="Profile Avatar" 
                  className="w-full h-full object-cover"
                />
              )}
            </div>
            
            <div className="mb-1 space-y-1">
              <div className="flex items-center gap-2">
                <h3 className="text-xl font-black text-slate-900 leading-tight tracking-tight">
                  {currentCreator.name}
                </h3>
                <span className="w-5 h-5 rounded-full bg-indigo-600 flex items-center justify-center border border-white" title="Verified Creator Hub">
                  <Check className="w-3 h-3 text-white stroke-[3.5]" />
                </span>
                {currentCreator.vendorType && (
                  <span className="text-[7.5px] font-black uppercase px-2 py-0.5 bg-indigo-50 text-indigo-700 border border-indigo-100 rounded-full">
                    {currentCreator.vendorType}
                  </span>
                )}
              </div>
              
              <p className="text-xs font-bold text-slate-500 inline-flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                {currentCreator.specialty}
              </p>
              
              {currentCreator.brandSlogan && (
                <p className="text-[10.5px] text-slate-400 italic font-medium leading-none">
                  "{currentCreator.brandSlogan}"
                </p>
              )}
            </div>
          </div>
          
          {/* Quick Social / Contact badges */}
          <div className="flex flex-wrap gap-1.5 self-start md:self-auto max-w-sm">
            {currentCreator.email && (
              <a href={`mailto:${currentCreator.email}`} className="px-3 py-1 bg-slate-50 hover:bg-slate-100 border border-slate-150 rounded-xl text-[9px] font-black text-slate-600 transition-colors uppercase flex items-center gap-1">
                <Mail className="w-3 h-3 text-slate-400" />
                {currentCreator.email}
              </a>
            )}
            {currentCreator.phone && (
              <a href={`tel:${currentCreator.phone}`} className="px-3 py-1 bg-slate-50 hover:bg-slate-100 border border-slate-150 rounded-xl text-[9px] font-black text-slate-600 transition-colors uppercase flex items-center gap-1">
                <Phone className="w-3 h-3 text-slate-400" />
                {currentCreator.phone}
              </a>
            )}
            {currentCreator.websiteUrl && (
              <a href={currentCreator.websiteUrl} target="_blank" rel="noreferrer" className="px-3 py-1 bg-indigo-50 hover:bg-indigo-100 border border-indigo-150 rounded-xl text-[9px] font-black text-indigo-700 transition-colors uppercase flex items-center gap-1">
                <Link className="w-3 h-3 text-indigo-500" />
                Website
              </a>
            )}
          </div>
        </div>
      </div>

      {/* CORE PROFILE PROFILE DETAILS EDITOR */}
      <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest text-left -mb-4 flex items-center gap-2">
        <FileText className="w-4 h-4 text-indigo-500" />
        Basic Profile Details & Social Info
      </h3>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 bg-slate-50/50 p-6 rounded-3xl border border-slate-150">
        <div className="space-y-3">
          <div>
            <label className="block text-[9px] font-black uppercase tracking-wider text-slate-500 mb-1">
              Public Name
            </label>
            <input 
              type="text"
              required
              value={currentCreator.name || ''}
              onChange={(e) => {
                onUpdateCreator({
                  ...currentCreator,
                  name: e.target.value
                });
              }}
              className="w-full bg-white border border-slate-200 px-3.5 py-2.5 rounded-xl text-xs font-bold text-slate-800 leading-normal focus:outline-none focus:ring-1 focus:ring-indigo-500"
            />
          </div>

          <div>
            <label className="block text-[9px] font-black uppercase tracking-wider text-slate-500 mb-1">
              Creative Specialty Header
            </label>
            <input 
              type="text"
              required
              placeholder="e.g. Automotive Cinema Producer"
              value={currentCreator.specialty || ''}
              onChange={(e) => {
                onUpdateCreator({
                  ...currentCreator,
                  specialty: e.target.value
                });
              }}
              className="w-full bg-white border border-slate-200 px-3.5 py-2.5 rounded-xl text-xs font-bold text-slate-800 leading-normal focus:outline-none focus:ring-1 focus:ring-indigo-500"
            />
          </div>

          <div>
            <label className="block text-[9px] font-black uppercase tracking-wider text-slate-500 mb-1">
              About Bio Description
            </label>
            <textarea 
              rows={4}
              placeholder="Introduce your automotive film style or agency credentials..."
              value={currentCreator.about || ''}
              onChange={(e) => {
                onUpdateCreator({
                  ...currentCreator,
                  about: e.target.value
                });
              }}
              className="w-full bg-white border border-slate-200 px-3.5 py-2.5 rounded-xl text-xs font-bold text-slate-800 leading-normal focus:outline-none focus:ring-1 focus:ring-indigo-500 resize-none"
            />
          </div>
        </div>

        <div className="space-y-3">
          <div>
            <label className="block text-[9px] font-black uppercase tracking-wider text-slate-500 mb-1 flex items-center gap-1">
              <Link className="w-3.5 h-3.5 text-indigo-500" />
              Website / Portfolio URL
            </label>
            <input 
              type="url"
              placeholder="https://yourportfolio.co"
              value={currentCreator.websiteUrl || ''}
              onChange={(e) => {
                onUpdateCreator({
                  ...currentCreator,
                  websiteUrl: e.target.value
                });
              }}
              className="w-full bg-white border border-slate-200 px-3.5 py-2.5 rounded-xl text-xs font-bold text-slate-800 leading-normal focus:outline-none focus:ring-1 focus:ring-indigo-500"
            />
          </div>

          <div>
            <label className="block text-[9px] font-black uppercase tracking-wider text-slate-500 mb-1 flex items-center gap-1">
              <Video className="w-3.5 h-3.5 text-indigo-505" />
              Company Introduction Video URL
            </label>
            <input 
              type="url"
              placeholder="https://assets.mixkit.co/videos/preview/mixkit-car-drifting-on-a-wet-track-preview-33830-large.mp4"
              value={currentCreator.introVideoUrl || ''}
              onChange={(e) => {
                onUpdateCreator({
                  ...currentCreator,
                  introVideoUrl: e.target.value
                });
              }}
              className="w-full bg-white border border-slate-200 px-3.5 py-2.5 rounded-xl text-xs font-bold text-slate-800 leading-normal focus:outline-none focus:ring-1 focus:ring-indigo-500"
            />
          </div>

          <div>
            <label className="block text-[9px] font-black uppercase tracking-wider text-slate-500 mb-1 flex items-center gap-1">
              <Mail className="w-3.5 h-3.5 text-indigo-500" />
              Contact Email
            </label>
            <input 
              type="email"
              placeholder="tyler.smith0313@gmail.com"
              value={currentCreator.email || ''}
              onChange={(e) => {
                onUpdateCreator({
                  ...currentCreator,
                  email: e.target.value
                });
              }}
              className="w-full bg-white border border-slate-200 px-3.5 py-2.5 rounded-xl text-xs font-bold text-slate-800 leading-normal focus:outline-none focus:ring-1 focus:ring-indigo-500"
            />
          </div>

          <div>
            <label className="block text-[9px] font-black uppercase tracking-wider text-slate-500 mb-1 flex items-center gap-1">
              <Phone className="w-3.5 h-3.5 text-indigo-500" />
              Contact Phone
            </label>
            <input 
              type="tel"
              placeholder="512-555-0199"
              value={currentCreator.phone || ''}
              onChange={(e) => {
                onUpdateCreator({
                  ...currentCreator,
                  phone: e.target.value
                });
              }}
              className="w-full bg-white border border-slate-200 px-3.5 py-2.5 rounded-xl text-xs font-bold text-slate-800 leading-normal focus:outline-none focus:ring-1 focus:ring-indigo-500"
            />
          </div>

          <div>
            <label className="block text-[9px] font-black uppercase tracking-wider text-slate-500 mb-1">
              Vendor Profile Category
            </label>
            <select
              value={currentCreator.vendorType || 'creative'}
              onChange={(e) => {
                onUpdateCreator({
                  ...currentCreator,
                  vendorType: e.target.value as any
                });
                notifySuccess();
              }}
              className="w-full bg-white border border-slate-200 px-3.5 py-2.5 rounded-xl text-xs font-bold text-slate-800 focus:outline-none focus:ring-1 focus:ring-indigo-500 cursor-pointer"
            >
              <option value="creative">Creative Freelancer (Solo Videographer / Drone Pilot)</option>
              <option value="agency">Omnichannel Agency (Production & Ad Campaigns Staff)</option>
              <option value="saas">SaaS Creator Suite (Video Generators & Interactive Bots)</option>
              <option value="crm">Commercial Lead CRM (Funnels & Dynamic CRM Systems)</option>
              <option value="auto_services">Auto Services (Automotive Repair, Body, Towing, Lockout)</option>
            </select>
          </div>
        </div>
      </div>

      {/* RICH VISUAL MEDIA ASSETS & UPLOAD CENTER */}
      <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest text-left -mb-4 flex items-center gap-2">
        <Camera className="w-4 h-4 text-indigo-500" />
        Media Upload Center (Supports Video + Image Files)
      </h3>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 bg-slate-50/50 p-6 rounded-3xl border border-slate-150 text-left">
        
        {/* AVATAR PROFILE PICTURE */}
        <div className="space-y-2 p-4 bg-white rounded-2xl border border-slate-100 flex flex-col justify-between">
          <div>
            <span className="text-[10px] font-black text-slate-800 uppercase flex items-center gap-1 mb-1 bg-indigo-50 text-indigo-700 px-2 py-0.5 rounded-md self-start w-max">
              1. Profile Avatar
            </span>
            <p className="text-[9.5px] leading-snug text-slate-400 font-bold mb-3">
              Change your main profile picture/logo. Accepts any image or .mp4/.webm video file.
            </p>

            {/* Preview element */}
            <div className="w-16 h-16 rounded-2xl border border-slate-200 bg-slate-50 overflow-hidden mb-3">
              {isVideoUrl(currentCreator.avatarUrl) ? (
                <video src={currentCreator.avatarUrl} autoPlay loop muted playsInline className="w-full h-full object-cover" />
              ) : (
                <img src={currentCreator.avatarUrl || 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&auto=format&fit=crop&q=80'} className="w-full h-full object-cover" alt="" />
              )}
            </div>

            {/* Input URL */}
            <input 
              type="text"
              placeholder="Or paste Avatar URL..."
              value={currentCreator.avatarUrl || ''}
              onChange={(e) => {
                onUpdateCreator({
                  ...currentCreator,
                  avatarUrl: e.target.value
                });
              }}
              className="w-full bg-slate-50 border border-slate-150 px-2.5 py-1.5 rounded-xl text-[10.5px] font-bold focus:outline-none mb-2"
            />
          </div>

          <div>
            {/* File Upload Button */}
            <label className="w-full bg-slate-900 hover:bg-black text-white rounded-xl text-[9px] font-black uppercase tracking-widest py-2.5 flex items-center justify-center gap-1.5 cursor-pointer transition-all">
              <Upload className="w-3.5 h-3.5" />
              Upload Avatar / Video
              <input 
                type="file"
                accept="image/*,video/*"
                onChange={(e) => handleFileUpload(e, 'avatarUrl')}
                className="hidden"
              />
            </label>
          </div>
        </div>

        {/* PROFILE BANNER */}
        <div className="space-y-2 p-4 bg-white rounded-2xl border border-slate-100 flex flex-col justify-between">
          <div>
            <span className="text-[10px] font-black text-slate-800 uppercase flex items-center gap-1 mb-1 bg-indigo-50 text-indigo-700 px-2 py-0.5 rounded-md self-start w-max">
              2. Profile Banner
            </span>
            <p className="text-[9.5px] leading-snug text-slate-400 font-bold mb-3">
              Change your landing hero background. Supports high-resolution images or UHD loops.
            </p>

            {/* Preview element */}
            <div className="w-full h-10 rounded-xl border border-slate-200 bg-slate-50 overflow-hidden mb-3">
              {isVideoUrl(currentCreator.bannerUrl) ? (
                <video src={currentCreator.bannerUrl} autoPlay loop muted playsInline className="w-full h-full object-cover" />
              ) : (
                <img src={currentCreator.bannerUrl || 'https://images.unsplash.com/photo-1542282088-72c9c27ed0cd?w=800&auto=format&fit=crop&q=80'} className="w-full h-full object-cover" alt="" />
              )}
            </div>

            {/* Input URL */}
            <input 
              type="text"
              placeholder="Or paste Banner URL..."
              value={currentCreator.bannerUrl || ''}
              onChange={(e) => {
                onUpdateCreator({
                  ...currentCreator,
                  bannerUrl: e.target.value
                });
              }}
              className="w-full bg-slate-50 border border-slate-150 px-2.5 py-1.5 rounded-xl text-[10.5px] font-bold focus:outline-none mb-2"
            />
          </div>

          <div>
            {/* File Upload Button */}
            <label className="w-full bg-slate-900 hover:bg-black text-white rounded-xl text-[9px] font-black uppercase tracking-widest py-2.5 flex items-center justify-center gap-1.5 cursor-pointer transition-all">
              <Upload className="w-3.5 h-3.5" />
              Upload Banner / Video
              <input 
                type="file"
                accept="image/*,video/*"
                onChange={(e) => handleFileUpload(e, 'bannerUrl')}
                className="hidden"
              />
            </label>
          </div>
        </div>

        {/* BRAND LOGO */}
        <div className="space-y-2 p-4 bg-white rounded-2xl border border-slate-100 flex flex-col justify-between">
          <div>
            <span className="text-[10px] font-black text-slate-800 uppercase flex items-center gap-1 mb-1 bg-indigo-50 text-indigo-700 px-2 py-0.5 rounded-md self-start w-max">
              3. Corporate Logo
            </span>
            <p className="text-[9.5px] leading-snug text-slate-400 font-bold mb-3">
              Upload primary logo (preferably transparent PNG) to layer in corner of profile card.
            </p>

            {/* Preview element */}
            <div className="w-full h-10 rounded-xl border border-slate-200 bg-slate-50 flex items-center justify-center overflow-hidden mb-3 p-1">
              {currentCreator.logoUrl ? (
                <img src={currentCreator.logoUrl} className="max-h-full object-contain" alt="" />
              ) : (
                <span className="text-[9px] font-bold text-slate-350 uppercase">No Logo Loaded</span>
              )}
            </div>

            {/* Input URL */}
            <input 
              type="text"
              placeholder="Or paste Logo URL..."
              value={currentCreator.logoUrl || ''}
              onChange={(e) => {
                onUpdateCreator({
                  ...currentCreator,
                  logoUrl: e.target.value
                });
              }}
              className="w-full bg-slate-50 border border-slate-150 px-2.5 py-1.5 rounded-xl text-[10.5px] font-bold focus:outline-none mb-2"
            />
          </div>

          <div>
            {/* File Upload Button */}
            <label className="w-full bg-slate-900 hover:bg-black text-white rounded-xl text-[9px] font-black uppercase tracking-widest py-2.5 flex items-center justify-center gap-1.5 cursor-pointer transition-all">
              <Upload className="w-3.5 h-3.5" />
              Upload Brand Logo
              <input 
                type="file"
                accept="image/*"
                onChange={(e) => handleFileUpload(e, 'logoUrl')}
                className="hidden"
              />
            </label>
          </div>
        </div>

      </div>

      {/* BRAND IDENTITY / CUSTOMIZE WORKSPACE PANEL */}
      <div className="bg-slate-50 border border-slate-200 rounded-3xl p-6 space-y-4">
        <div className="flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-amber-500 animate-pulse" />
          <div>
            <h4 className="text-[11px] font-black uppercase tracking-wider text-slate-800 leading-none">
              Customize Profile Theme Colors & Fonts
            </h4>
            <span className="text-[9px] font-bold text-slate-400 uppercase">
              Configure accent highlights and typography used for your profile segments
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 text-left">
          {/* Accent Color picker swatches */}
          <div className="space-y-3.5">
            <label className="block text-[9px] font-black uppercase tracking-wider text-slate-500">
              Brand Accent Color Highlights
            </label>
            <div className="flex flex-wrap gap-2 pt-0.5">
              {[
                { name: 'Supercar Crimson', hex: '#dc2626' },
                { name: 'Launch Indigo', hex: '#4f46e5' },
                { name: 'Active Green', hex: '#10b981' },
                { name: 'Luxury Amber', hex: '#d97706' },
                { name: 'Racing Purple', hex: '#7c3aed' },
                { name: 'Sky Tech', hex: '#0284c7' },
                { name: 'Carbon Black', hex: '#0f172a' }
              ].map((color) => {
                const isActive = (currentCreator.brandColor || '#4f46e5').toLowerCase() === color.hex.toLowerCase();
                return (
                  <button
                    key={color.hex}
                    type="button"
                    onClick={() => {
                      onUpdateCreator({
                        ...currentCreator,
                        brandColor: color.hex
                      });
                      setHexColorInput(color.hex);
                      notifySuccess();
                    }}
                    className={`w-7 h-7 rounded-xl border flex items-center justify-center transition-all hover:scale-110 relative ${
                      isActive ? 'border-slate-800 shadow-sm scale-105' : 'border-slate-200'
                    }`}
                    style={{ backgroundColor: color.hex }}
                    title={color.name}
                  >
                    {isActive && (
                      <span className="w-2 h-2 rounded-full bg-white shadow-xs"></span>
                    )}
                  </button>
                );
              })}
            </div>
            
            {/* CUSTOM HEX/HUE CODES MANUALLY INPUT */}
            <div className="space-y-1 bg-white p-3.5 rounded-2xl border border-slate-150">
              <label className="block text-[8.5px] font-black uppercase text-slate-400">
                Custom Hex / Hue Color Code
              </label>
              <div className="flex gap-2">
                <input 
                  type="text"
                  placeholder="#4f46e5"
                  value={hexColorInput}
                  onChange={(e) => {
                    const val = e.target.value;
                    setHexColorInput(val);
                    // Validate hex code length or values before updating to be safe
                    if (val.startsWith('#') && (val.length === 4 || val.length === 7)) {
                      onUpdateCreator({
                        ...currentCreator,
                        brandColor: val
                      });
                    }
                  }}
                  className="flex-1 bg-slate-50 border border-slate-200 px-2.5 py-1.5 rounded-lg text-xs font-mono font-bold leading-none uppercase focus:outline-none focus:ring-1 focus:ring-indigo-500"
                />
                <div 
                  className="w-7 h-7 rounded-lg border border-slate-200 shadow-xs" 
                  style={{ backgroundColor: currentCreator.brandColor || '#4f46e5' }}
                />
              </div>
              <p className="text-[8px] font-black uppercase text-slate-400 mt-1">
                Press update swatch. Supported format: <code className="text-indigo-650">#HEXCODE</code>
              </p>
            </div>
          </div>

          {/* Slogan Identity */}
          <div className="space-y-2">
            <label className="block text-[9px] font-black uppercase tracking-wider text-slate-500">
              Brand Slogan / Tagline
            </label>
            <input 
              type="text"
              placeholder="e.g. Speed. Depth. Cinematic Elegance."
              value={currentCreator.brandSlogan || ''}
              onChange={(e) => {
                onUpdateCreator({
                  ...currentCreator,
                  brandSlogan: e.target.value
                });
              }}
              className="w-full bg-white border border-slate-200 px-3 py-2.5 rounded-xl text-xs font-bold text-slate-800 focus:outline-none focus:ring-1 focus:ring-indigo-500"
            />
            <p className="text-[8px] font-black text-slate-450 uppercase tracking-widest mt-0.5">Displays prominently under logo name</p>
          </div>

          {/* Typography Selection */}
          <div className="space-y-2">
            <label className="block text-[9px] font-black uppercase tracking-wider text-slate-500">
              Custom Brand Typography
            </label>
            <select
              value={currentCreator.brandFont || 'Inter'}
              onChange={(e) => {
                onUpdateCreator({
                  ...currentCreator,
                  brandFont: e.target.value as any
                });
                notifySuccess();
              }}
              className="w-full bg-white border border-slate-200 px-3 py-2.5 rounded-xl text-xs font-bold text-slate-805 focus:outline-none focus:ring-1 focus:ring-indigo-500 cursor-pointer"
            >
              <option value="Inter">Inter (Corporate Clean/Modern)</option>
              <option value="Space Grotesk">Space Grotesk (Tech Forward/Kinetic)</option>
              <option value="JetBrains Mono">JetBrains Mono (Logical Technical/Mono)</option>
              <option value="Playfair Display">Playfair Display (Luxury Serif/Executive)</option>
              <option value="Outfit">Outfit (Premium Sans/Sleek)</option>
            </select>
            <p className="text-[8px] font-black text-slate-450 uppercase tracking-widest mt-0.5">Alters heading family types reactive to select</p>
          </div>
        </div>
      </div>

      {/* Grid customization layouts: skills, services, portfolios */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 text-left">
        
        {/* SKILLS PANEL */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
              <Award className="w-3.5 h-3.5 text-indigo-500" />
              Manage Platform Skills ({currentCreator.skills?.length || 0})
            </h4>
          </div>

          <form onSubmit={handleAddSkill} className="flex gap-2">
            <input 
              type="text" 
              placeholder="Add skill (e.g. Sony FX6, Rigging)..."
              value={newSkill}
              onChange={(e) => setNewSkill(e.target.value)}
              className="flex-1 bg-slate-50 border border-slate-100 px-3.5 py-2.5 rounded-xl text-xs font-bold placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-indigo-500"
            />
            <button 
              type="submit"
              className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-[10px] font-black uppercase tracking-widest shrink-0 self-center"
            >
              Add
            </button>
          </form>

          <div className="flex flex-wrap gap-1.5 p-3.5 bg-slate-50/65 rounded-2xl border border-slate-100">
            {currentCreator.skills?.map((skill) => (
              <span 
                key={skill}
                className="bg-white border border-slate-200 text-slate-700 font-bold text-[10px] px-2.5 py-1 rounded-lg flex items-center gap-1.5 hover:border-rose-200 hover:text-rose-600 cursor-pointer group transition-all"
                onClick={() => handleRemoveSkill(skill)}
                title="Click to remove"
              >
                {skill}
                <Trash2 className="w-3 h-3 text-slate-400 group-hover:text-rose-500 transition-colors" />
              </span>
            ))}
            {(!currentCreator.skills || currentCreator.skills.length === 0) && (
              <span className="text-[9.5px] font-bold text-slate-400 uppercase tracking-wide">No skill tags listed yet.</span>
            )}
          </div>
        </div>

        {/* SERVICES PANEL */}
        <div className="space-y-4">
          <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
            <DollarSign className="w-3.5 h-3.5 text-indigo-500" />
            Add Active Dealership Services
          </h4>

          <form onSubmit={handleAddService} className="space-y-2.5 p-4 bg-slate-50 border border-slate-100 rounded-2xl">
            <div className="grid grid-cols-3 gap-2">
              <input 
                type="text" 
                required
                placeholder="Service Name"
                value={newServiceName}
                onChange={(e) => setNewServiceName(e.target.value)}
                className="col-span-2 bg-white border border-slate-200 px-3 py-2 rounded-xl text-xs font-semibold"
              />
              <input 
                type="number" 
                required
                placeholder="Price $"
                value={newServicePrice}
                onChange={(e) => setNewServicePrice(parseInt(e.target.value) || 0)}
                className="bg-white border border-slate-200 px-3 py-2 rounded-xl text-xs font-semibold"
              />
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
              <div>
                <label className="block text-[8px] font-bold text-slate-400 uppercase mb-0.5">Flexible Pricing Option</label>
                <select
                  value={pricingMode}
                  onChange={(e) => setPricingMode(e.target.value as any)}
                  className="w-full bg-white border border-slate-200 px-3 py-1.5 rounded-xl text-[11px] font-semibold focus:outline-none focus:ring-1 focus:ring-indigo-500 cursor-pointer"
                >
                  <option value="fixed">Fixed Price Structure</option>
                  <option value="plus">Starting at (+)</option>
                  <option value="upto">Up to Price ceiling</option>
                  <option value="range">Range (Min to Max)</option>
                </select>
              </div>

              {pricingMode === 'range' && (
                <div className="animate-in fade-in slide-in-from-top-1 duration-200">
                  <label className="block text-[8px] font-bold text-slate-400 uppercase mb-0.5">Max Cost Limit ($)</label>
                  <input 
                    type="number" 
                    required
                    placeholder="Max Price $"
                    value={maxPrice}
                    onChange={(e) => setNewMaxPrice(parseInt(e.target.value) || 0)}
                    className="w-full bg-white border border-slate-200 px-3 py-1.5 rounded-xl text-[11px] font-semibold"
                  />
                </div>
              )}
            </div>

            <textarea 
              rows={2}
              placeholder="Package details or gear list..."
              value={newServiceDesc}
              onChange={(e) => setNewServiceDesc(e.target.value)}
              className="w-full bg-white border border-slate-200 px-3 py-2 rounded-xl text-xs font-semibold resize-none"
            />
            <button 
              type="submit"
              className="w-full bg-slate-900 hover:bg-black text-white rounded-xl text-[10px] font-black uppercase tracking-widest py-2.5 cursor-pointer transition-colors"
            >
              Publish Active Service Package
            </button>
          </form>

          {/* Service items scroll */}
          <div className="max-h-48 overflow-y-auto space-y-2 custom-scrollbar">
            {currentCreator.services?.map((service, index) => (
              <div key={index} className="flex justify-between items-start gap-4 p-3 bg-white border border-slate-100 rounded-xl relative group">
                <div className="min-w-0">
                  <span className="text-[10px] font-bold text-slate-500 bg-slate-50 px-1.5 py-0.5 rounded mr-2">
                    {service.priceDisplay || `$${service.price}`}
                  </span>
                  <span className="text-xs font-black text-slate-900">{service.name}</span>
                  <p className="text-[10px] text-slate-400 font-medium leading-normal mt-0.5 truncate">{service.description}</p>
                </div>
                <button 
                  onClick={() => handleRemoveService(index)}
                  className="p-1.5 text-slate-400 hover:text-rose-500 hover:bg-rose-50 rounded cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>

      </div>

      {/* PORTFOLIO PORTAL MANAGEMENT */}
      <div className="space-y-4 pt-6 border-t border-slate-100 text-left">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
          <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
            <Camera className="w-3.5 h-3.5 text-indigo-500" />
            Portfolio and Custom Ads Designer
          </h4>

          {/* Quick toggle choice */}
          <div className="flex bg-slate-100 p-0.5 rounded-xl border border-slate-200">
            <button
              type="button"
              onClick={() => {
                onUpdateCreator({ ...currentCreator, portfolioType: 'default' });
                notifySuccess();
              }}
              className={`px-3 py-1.5 rounded-lg text-[9px] font-black uppercase tracking-wider transition-all cursor-pointer ${
                (!currentCreator.portfolioType || currentCreator.portfolioType === 'default')
                  ? 'bg-white text-indigo-600 shadow-xs'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              🎬 Media Grid
            </button>
            <button
              type="button"
              onClick={() => {
                const updated: Creator = { ...currentCreator, portfolioType: 'custom_ad_article' };
                if (!updated.portfolioAdHtml) {
                  updated.portfolioAdHtml = EDITORIAL_TEMPLATE;
                }
                onUpdateCreator(updated);
                notifySuccess();
              }}
              className={`px-3 py-1.5 rounded-lg text-[9px] font-black uppercase tracking-wider transition-all cursor-pointer ${
                currentCreator.portfolioType === 'custom_ad_article'
                  ? 'bg-white text-indigo-600 shadow-xs'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              📰 Sponsored Ad & Article
            </button>
          </div>
        </div>

        {/* Dynamic Display Panel based on chosen portfolio format */}
        {currentCreator.portfolioType === 'custom_ad_article' ? (
          <div className="space-y-5 animate-in fade-in duration-200">
            <div className="bg-sky-50 border border-sky-100 text-slate-800 p-4 rounded-2xl text-[11px] leading-relaxed relative overflow-hidden">
              <span className="font-black text-sky-800 uppercase tracking-wider text-[9px] bg-sky-100 px-2.5 py-0.5 rounded mr-2 flex-inline items-center gap-1">Bespoke Ad Funnel Engine</span>
              Vendors can upload or write complete <strong>responsive HTML layouts</strong>. Include custom headings, background color gradients, embedded photos, high-performance video showreels, and <strong>lead capture Forms</strong>. Form inputs automatically map to your CRM pipeline to capture and record live dealer leads!
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {/* HTML Editor & File Upload Deck */}
              <div className="lg:col-span-6 space-y-4">
                
                {/* File Dropzone */}
                <div>
                  <label className="block text-[8px] font-black uppercase text-slate-400 tracking-wider mb-2">Upload Raw HTML Template</label>
                  <div
                    onDragEnter={handleDrag}
                    onDragOver={handleDrag}
                    onDragLeave={handleDrag}
                    onDrop={handleDrop}
                    className={`border-2 border-dashed rounded-2xl p-6 transition-all text-center flex flex-col items-center justify-center cursor-pointer ${
                      dragActive 
                        ? 'border-indigo-600 bg-indigo-50/40 scale-[0.99]' 
                        : 'border-slate-200 bg-slate-50 hover:bg-slate-100/50'
                    }`}
                  >
                    <Upload className={`w-8 h-8 ${dragActive ? 'text-indigo-600' : 'text-slate-400'} mb-2.5`} />
                    <p className="text-xs font-bold text-slate-700">Drag & Drop your .html portfolio here</p>
                    <p className="text-[10px] text-slate-400 font-semibold mt-1">Or click to select file manually</p>
                    <input
                      type="file"
                      accept=".html,text/html"
                      onChange={handleHtmlFileSelect}
                      className="hidden"
                      id="html-raw-uploader-input"
                    />
                    <label 
                      htmlFor="html-raw-uploader-input" 
                      className="mt-3.5 bg-slate-900 hover:bg-black text-white rounded-xl text-[8.5px] font-black uppercase tracking-widest px-4 py-2 cursor-pointer transition-colors"
                    >
                      Select Local File
                    </label>
                  </div>
                </div>

                {/* Templates pre-set */}
                <div>
                  <label className="block text-[8px] font-black uppercase text-slate-400 tracking-wider mb-2">Instant Quick-Load Preset Code</label>
                  <div className="grid grid-cols-3 gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        if (confirm("Replace active HTML with Editorial Case Study template?")) {
                          onUpdateCreator({ ...currentCreator, portfolioAdHtml: EDITORIAL_TEMPLATE });
                          notifySuccess();
                        }
                      }}
                      className="p-2.5 bg-white border border-slate-200 hover:border-slate-350 hover:bg-slate-50 rounded-xl text-[9px] font-black text-slate-750 text-center transition-colors cursor-pointer"
                    >
                      📰 Editorial
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        if (confirm("Replace active HTML with Midnight Speedway Showcase template?")) {
                          onUpdateCreator({ ...currentCreator, portfolioAdHtml: MIDNIGHT_TEMPLATE });
                          notifySuccess();
                        }
                      }}
                      className="p-2.5 bg-white border border-slate-200 hover:border-slate-350 hover:bg-slate-50 rounded-xl text-[9px] font-black text-slate-750 text-center transition-colors cursor-pointer"
                    >
                      🌌 Midnight Ad
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        if (confirm("Replace active HTML with SaaS API Lead Gateway template?")) {
                          onUpdateCreator({ ...currentCreator, portfolioAdHtml: SAAS_TEMPLATE });
                          notifySuccess();
                        }
                      }}
                      className="p-2.5 bg-white border border-slate-200 hover:border-slate-350 hover:bg-slate-50 rounded-xl text-[9px] font-black text-slate-750 text-center transition-colors cursor-pointer"
                    >
                      ⚡ SaaS Funnel
                    </button>
                  </div>
                </div>
              </div>

              {/* Textarea Editor and code structure mapping */}
              <div className="lg:col-span-6 space-y-4 text-left">
                <div>
                  <label className="block text-[8px] font-black uppercase text-slate-400 tracking-wider mb-1.5 flex justify-between">
                    <span>PORTFOLIO HTML SOURCE CODE (LIVE)</span>
                    <span className="text-[7.5px] text-indigo-500 font-extrabold flex items-center gap-1">💻 REAL-TIME EDITOR ACTIVE</span>
                  </label>
                  <textarea
                    rows={12}
                    value={currentCreator.portfolioAdHtml || ''}
                    onChange={(e) => {
                      onUpdateCreator({ ...currentCreator, portfolioAdHtml: e.target.value });
                    }}
                    className="w-full bg-slate-950 text-slate-200 p-4 border border-slate-800 rounded-2xl font-mono text-[10.5px] leading-relaxed resize-none focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 custom-scrollbar shadow-inner"
                    placeholder="<!-- Write or upload custom HTML here -->"
                  />
                </div>

                <div className="p-3 bg-indigo-50/50 rounded-xl border border-indigo-100 text-[8.5px] text-indigo-900 leading-normal flex flex-wrap gap-2 gap-y-1">
                  <span className="font-black text-indigo-950 uppercase tracking-wider block w-full mb-0.5">Forms Mapping Schema Instructions:</span>
                  <span>Any <code>&lt;form&gt;</code> parses input fields matching:</span>
                  <span><strong>dealer_name</strong> (Dealership)</span>
                  <span>&bull;</span>
                  <span><strong>email</strong> (Contact)</span>
                  <span>&bull;</span>
                  <span><strong>phone</strong> (SMS)</span>
                  <span>&bull;</span>
                  <span><strong>notes</strong> (Message)</span>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start animate-in fade-in duration-200">
            {/* Add media form */}
            <form onSubmit={handleAddPortfolio} className="md:col-span-5 p-5 bg-slate-50 border border-slate-100 rounded-2xl space-y-3">
              <h5 className="text-[10px] font-black text-slate-700 uppercase">Upload Portfolio Media Link</h5>
              <div>
                <label className="block text-[8px] font-bold text-slate-400 uppercase mb-1">Project Heading</label>
                <input 
                  type="text" 
                  required
                  placeholder="2026 BMW M4 Track Package"
                  value={newPortfolioTitle}
                  onChange={(e) => setNewPortfolioTitle(e.target.value)}
                  className="w-full bg-white border border-slate-200 px-3 py-2 rounded-xl text-xs font-semibold focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[8px] font-bold text-slate-400 uppercase mb-1">Medium Category</label>
                  <select
                    value={newPortfolioCat}
                    onChange={(e) => setNewPortfolioCat(e.target.value)}
                    className="w-full bg-white border border-slate-200 px-2 py-2 rounded-xl text-xs font-semibold focus:outline-none cursor-pointer"
                  >
                    <option>Videography</option>
                    <option>Photography</option>
                    <option>UGC Review</option>
                    <option>Copywriting</option>
                    <option>Aerial Shoots</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[8px] font-bold text-slate-400 uppercase mb-1">Media URL</label>
                  <input 
                    type="text" 
                    required
                    placeholder="https://images.unsplash.com/... or video link"
                    value={newPortfolioUrl}
                    onChange={(e) => setNewPortfolioUrl(e.target.value)}
                    className="w-full bg-white border border-slate-200 px-2 py-2 rounded-xl text-[10px] font-semibold focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[8px] font-bold text-slate-400 uppercase mb-1">Short Description</label>
                <textarea 
                  rows={2}
                  placeholder="Captured lead tracking shots using custom hood mounts at thermal speedway..."
                  value={newPortfolioDesc}
                  onChange={(e) => setNewPortfolioDesc(e.target.value)}
                  className="w-full bg-white border border-slate-200 px-3 py-2 rounded-xl text-xs font-semibold resize-none"
                />
              </div>

              <button 
                type="submit"
                className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-black text-[9px] uppercase tracking-widest py-3 rounded-xl transition-colors cursor-pointer"
              >
                Publish Portfolio Media
              </button>
            </form>

            {/* Current portfolios listing cards */}
            <div className="md:col-span-7 grid grid-cols-2 gap-3 max-h-[350px] overflow-y-auto custom-scrollbar">
              {currentCreator.portfolio?.map((item) => (
                <div key={item.id} className="relative rounded-2xl overflow-hidden group aspect-[4/3] border border-slate-100 bg-slate-900">
                  {isVideoUrl(item.imageUrl) ? (
                    <video 
                      src={item.imageUrl} 
                      autoPlay 
                      loop 
                      muted 
                      playsInline 
                      className="w-full h-full object-cover opacity-85 group-hover:scale-105 transition-transform"
                    />
                  ) : (
                    <img 
                      src={item.imageUrl} 
                      alt="" 
                      className="w-full h-full object-cover opacity-85 group-hover:scale-105 transition-transform"
                    />
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-black to-transparent"></div>
                  <div className="absolute top-2 right-2 flex gap-1 z-20">
                    <button 
                      onClick={() => handleRemovePortfolio(item.id)}
                      className="p-1 px-2.5 bg-black/70 hover:bg-rose-600 rounded text-white text-[8.5px] font-black uppercase tracking-widest flex items-center gap-1 transition-all cursor-pointer"
                    >
                      Delete
                    </button>
                  </div>
                  <div className="absolute bottom-3 left-3 right-3 text-left">
                    <span className="text-[7.5px] font-black uppercase text-indigo-400 bg-black/45 px-1.5 py-0.5 rounded">{item.category}</span>
                    <h5 className="text-white text-[11px] font-black truncate mt-1 leading-snug">{item.title}</h5>
                    <p className="text-slate-300 text-[8.5px] font-normal truncate">{item.description}</p>
                  </div>
                </div>
              ))}
              {(!currentCreator.portfolio || currentCreator.portfolio.length === 0) && (
                <div className="col-span-2 p-12 bg-slate-50 rounded-2xl text-center flex flex-col items-center justify-center border border-slate-100">
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-wider">No portfolio media assets found.</p>
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {localPreviewActive && currentCreator.portfolioType === 'custom_ad_article' ? (
        <div 
          className="fixed inset-0 z-[20000] bg-zinc-950 w-screen h-screen overflow-y-auto animate-in fade-in duration-200 text-slate-900 custom-scrollbar"
          style={{ 
            fontFamily: getFontFamily(currentCreator.brandFont),
            backgroundColor: hexColorInput || '#09090b',
            color: '#0f172a'
          }}
        >
          {/* Floating Close trigger on whole viewport */}
          <button 
            onClick={() => setLocalPreviewActive(false)}
            className="fixed top-5 right-5 z-[22000] p-3 rounded-full bg-zinc-900 hover:bg-zinc-800 text-white hover:scale-110 active:scale-95 transition-all outline-hidden cursor-pointer flex items-center justify-center shadow-2xl w-12 h-12 border border-white/10"
            title="Close Preview Screen"
          >
            <X className="w-5 h-5" />
          </button>
          
          <div className="w-full min-h-screen p-4 sm:p-8 flex items-center justify-center">
            <CustomPortfolioView 
              creator={currentCreator} 
              onBookConsult={(...args) => {
                console.log("Interactive form pre-routed inside preview mode:", args);
              }} 
              isAdminPreview={true}
            />
          </div>
        </div>
      ) : localPreviewActive && (
        <div 
          className="fixed inset-0 z-[20000] bg-zinc-950 flex flex-col md:flex-row w-screen h-screen overflow-hidden animate-in fade-in duration-200 text-slate-900"
          style={{ 
            fontFamily: getFontFamily(currentCreator.brandFont),
            color: '#0f172a'
          }}
        >
          {/* Floating Close trigger on whole viewport */}
          <button 
            onClick={() => setLocalPreviewActive(false)}
            className="absolute top-5 right-5 z-[22000] p-3 rounded-full bg-zinc-900 hover:bg-zinc-800 text-white hover:scale-110 active:scale-95 transition-all outline-hidden cursor-pointer flex items-center justify-center shadow-2xl w-12 h-12 border border-white/10"
            title="Close Preview Screen"
          >
            <X className="w-5 h-5" />
          </button>

          {/* LEFT COLUMN: Creator Portfolio, Details, Reels (60% width on desktop, scrollable) */}
          <div className="flex-1 overflow-y-auto custom-scrollbar flex flex-col h-full bg-white relative">
            
            {/* Creator Card Hub Header */}
            <div className="relative h-56 sm:h-64 md:h-72 shrink-0 shadow-inner" style={{ backgroundColor: hexColorInput }}>
              <div className="absolute top-4 left-4 z-10 font-sans">
                <span className="p-2.5 rounded-full bg-rose-500 text-white border-rose-500 shadow-md flex items-center justify-center">
                  <Heart className="w-4 h-4 fill-current" />
                </span>
              </div>

              {currentCreator.bannerUrl && (
                <img 
                  src={currentCreator.bannerUrl}
                  alt="" 
                  className="w-full h-full object-cover opacity-35"
                />
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/40 to-transparent"></div>
              <div className="absolute bottom-6 left-8 right-8 flex items-end justify-between gap-4">
                <div className="flex items-end gap-4">
                  {currentCreator.avatarUrl && (
                    <img 
                      src={currentCreator.avatarUrl}
                      alt={currentCreator.name}
                      className="w-20 h-20 md:w-24 md:h-24 rounded-[22px] md:rounded-[28px] object-cover border-2 border-white/40 shrink-0 shadow-2xl"
                    />
                  )}
                  <div>
                    <h3 className="font-black text-white text-2xl md:text-3xl leading-none tracking-tight mb-1.5">{currentCreator.name}</h3>
                    <p className="text-xs md:text-sm font-black text-white/85 uppercase tracking-widest">{currentCreator.specialty || 'CREATIVE MEDIA PARTNER'}</p>
                  </div>
                </div>
                {currentCreator.brandSlogan && (
                  <div className="text-right hidden sm:block max-w-[280px]">
                    <p className="text-[11px] md:text-xs text-white/95 font-black tracking-tight italic drop-shadow-xs leading-relaxed">
                      ❝ {currentCreator.brandSlogan} ❞
                    </p>
                  </div>
                )}
              </div>
            </div>

            {/* Action and Metric Stats Panel */}
            <div className="grid grid-cols-4 text-center border-y border-black/10 bg-zinc-50/50 backdrop-blur-xs relative shrink-0">
              <div className="py-4 border-r border-black/10">
                <span className="text-[10px] uppercase font-black tracking-widest text-zinc-400 block">REELS</span>
                <p className="text-sm font-black text-black mt-0.5">{currentCreator.portfolio?.length || 0}</p>
              </div>
              <div className="py-4 border-r border-black/10">
                <span className="text-[10px] uppercase font-black tracking-widest text-zinc-400 block">SCORE</span>
                <p className="text-sm font-black text-black mt-0.5 flex items-center justify-center gap-0.5">
                  <Star className="w-4 h-4 text-black fill-current shrink-0" />
                  {currentCreator.rating || 4.9}
                </p>
              </div>
              <div className="py-4 border-r border-black/10">
                <span className="text-[10px] uppercase font-black tracking-widest text-zinc-400 block">PARTNERS</span>
                <p className="text-sm font-black text-black mt-0.5">
                  12
                </p>
              </div>
              <div className="py-4">
                <span className="text-[10px] uppercase font-black tracking-widest text-zinc-400 block">RESPONSE</span>
                <p className="text-sm font-black text-emerald-600 mt-0.5">&lt; 15 mins</p>
              </div>
            </div>

            {/* BIO */}
            <div className="px-8 py-5 border-b border-black/10 text-left bg-zinc-50/20 relative shrink-0">
              <p className="text-xs font-semibold text-zinc-700 leading-relaxed">
                {currentCreator.about || "Creative automotive media partner specializing in content production, dealership reels, photography, and live event broadcasts."}
              </p>
              <div className="flex flex-wrap gap-1.5 mt-3">
                {currentCreator.skills?.map((skill) => (
                  <span 
                    key={skill} 
                    className="text-[8.5px] font-bold text-zinc-800 bg-black/5 border border-black/5 px-2.5 py-0.5 rounded-full"
                  >
                    #{skill.replace(/\s+/g, '').toLowerCase()}
                  </span>
                ))}
              </div>
            </div>

            {/* Selector Tabs: Five High-fidelity social preview tabs */}
            <div className="sticky top-0 z-20 flex border-b border-black/10 bg-white/95 backdrop-blur-md overflow-x-auto no-scrollbar shadow-xs">
              {[
                { id: 'PORTFOLIO' as const, label: '🎬 REELS' },
                { id: 'SERVICES' as const, label: '💼 OFFERS' },
                { id: 'UPDATES' as const, label: '📢 FEED' },
                { id: 'REVIEWS' as const, label: `⭐ REVIEWS (${currentCreator.reviews?.length || 0})` },
                { id: 'CONNECTIONS' as const, label: '🤝 LINK' },
              ].map((item) => {
                const isActive = previewTab === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => setPreviewTab(item.id)}
                    className={`flex-1 py-4 px-3 text-xs font-black uppercase tracking-widest text-center transition-all border-b-2 shrink-0 cursor-pointer ${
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

            {/* Details Content Body - Unified single robust scrolling region */}
            <div className="p-8 space-y-8 bg-white relative text-left">
              {previewTab === 'PORTFOLIO' && (
                <div className="space-y-4">
                  {currentCreator.portfolioType === 'custom_ad_article' ? (
                    <CustomPortfolioView 
                      creator={currentCreator} 
                      onBookConsult={(creatorId, slot, dName, email, phone, notes) => {
                        alert(`[INTERACTIVE CRM DEMO] Lead submission captured!\n\nDealership Name: ${dName}\nEmail: ${email}\nPhone: ${phone}\nNotes: ${notes}\n\nIn standard operation, this will dump raw database values directly into your live Partnerships CRM panel pipeline!`);
                      }}
                      isAdminPreview={true}
                    />
                  ) : (
                    <div className="space-y-3">
                      <h4 className="text-[10.5px] font-black text-slate-400 uppercase tracking-widest border-b border-slate-100 pb-2">Cinematic Media & Recent Reels</h4>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        {currentCreator.portfolio?.map((item) => (
                          <div key={item.id} className="bg-slate-50 border border-slate-100 rounded-2xl overflow-hidden shadow-xs hover:scale-[1.01] transition-transform">
                            <div className="aspect-[16/9] bg-zinc-950 relative">
                              {isVideoUrl(item.imageUrl) ? (
                                <div className="w-full h-full relative">
                                  <video src={item.imageUrl} loop muted autoPlay playsInline className="w-full h-full object-cover opacity-85" />
                                  <span className="absolute bottom-2.5 left-2.5 bg-indigo-650 text-white font-black text-[7px] uppercase tracking-widest px-2 py-0.5 rounded border border-indigo-500/20">VIDEO DEMO</span>
                                </div>
                              ) : (
                                <img src={item.imageUrl} alt="" className="w-full h-full object-cover" />
                              )}
                            </div>
                            <div className="p-4">
                              <span className="text-[7.5px] font-black uppercase tracking-widest text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded border border-indigo-100">{item.category}</span>
                              <h5 className="text-[11.5px] font-black text-slate-900 mt-2.5 uppercase leading-snug">{item.title}</h5>
                              <p className="text-[10px] text-slate-500 font-semibold mt-1 leading-relaxed">{item.description}</p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {previewTab === 'SERVICES' && (
                <div className="space-y-4">
                  <div className="bg-slate-950 text-white p-5 rounded-3xl border border-white/5 flex flex-col justify-between relative overflow-hidden">
                    <div className="z-10">
                      <h4 className="text-[11px] font-black uppercase tracking-widest text-indigo-300">ACTIVE INTEGRATION OFFERS</h4>
                      <p className="text-xl font-black mt-1 uppercase tracking-tight">Interactive Dealership Services Catalog</p>
                      <p className="text-[10.5px] text-slate-350 font-medium leading-relaxed mt-2.5 max-w-xl">
                        Click any package below to inspect the service terms. Clicking will <span className="text-indigo-300 font-extrabold underline">automatically pre-fill</span> the VIP Consultation Booking System on the right console deck!
                      </p>
                    </div>
                    <div className="absolute right-[-40px] bottom-[-20px] text-[180px] font-black text-white/[0.03] select-none pointer-events-none tracking-tight">VIP</div>
                  </div>

                  <div className="space-y-3">
                    {currentCreator.services?.map((service, index) => (
                      <div 
                        key={index}
                        onClick={() => {
                          setPreviewServiceSelected(service.name);
                          setPreviewNotes(`Interested in ${service.name} (${service.priceDisplay || `${service.price}`}). Let's discuss campaign goals, deliverables and tracking integration!`);
                        }}
                        className={`p-5 rounded-3xl border text-left cursor-pointer transition-all flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 hover:shadow-md ${
                          previewServiceSelected === service.name 
                            ? 'bg-zinc-950 text-white border-zinc-950 scale-[1.01]' 
                            : 'bg-white border-slate-150 text-slate-900 hover:border-slate-300'
                        }`}
                      >
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <span className={`text-[9px] font-black uppercase px-2 py-0.5 rounded ${
                              previewServiceSelected === service.name ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-700'
                            }`}>{service.priceDisplay || `${service.price}`}</span>
                            <h5 className="font-extrabold tracking-tight text-xs uppercase">{service.name}</h5>
                          </div>
                          <p className={`text-[10px] leading-relaxed max-w-xl font-semibold ${previewServiceSelected === service.name ? 'text-slate-300' : 'text-slate-500'}`}>
                            {service.description || "Interactive campaign media deployment sequence, engineered for high social lead matching metrics."}
                          </p>
                        </div>
                        <span className={`text-[9.5px] font-black uppercase tracking-widest px-3 py-1.5 rounded-xl border shrink-0 ${
                          previewServiceSelected === service.name 
                            ? 'bg-white text-zinc-950 border-white font-black' 
                            : 'bg-slate-50 text-slate-550 border-slate-200 hover:bg-zinc-50'
                        }`}>
                          {previewServiceSelected === service.name ? "Selected Offer" : "Select Service"}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {previewTab === 'UPDATES' && (
                <div className="space-y-4">
                  <h4 className="text-[10.5px] font-black text-slate-400 uppercase tracking-widest border-b border-slate-100 pb-2">Active Broadcast Feed updates</h4>
                  <div className="p-6 bg-slate-50 rounded-2xl border border-slate-100 text-center">
                    <p className="text-xs text-slate-500 font-semibold italic">"Broadcast bulletins synchronize directly with active dealership portfolios. Live event updates render dynamically in real-time."</p>
                  </div>
                </div>
              )}

              {previewTab === 'REVIEWS' && (
                <div className="space-y-4">
                  <h4 className="text-[10.5px] font-black text-slate-400 uppercase tracking-widest border-b border-slate-100 pb-2">Dealership Testimonials ({currentCreator.reviews?.length || 0})</h4>
                  <div className="space-y-3.5">
                    {currentCreator.reviews?.map((review, i) => (
                      <div key={i} className="p-4 bg-slate-55/65 rounded-2xl border border-slate-100/80">
                        <div className="flex justify-between items-center pb-2">
                          <div>
                            <span className="text-[11px] font-black text-slate-800">{review.dealerName}</span>
                            <span className="text-[8.5px] text-zinc-450 font-bold ml-2 uppercase">{review.date}</span>
                          </div>
                          <div className="flex gap-0.5">
                            {Array.from({ length: review.rating || 5 }).map((_, s) => (
                              <Star key={s} className="w-3.5 h-3.5 text-black fill-current" />
                            ))}
                          </div>
                        </div>
                        <p className="text-[10px] text-zinc-600 font-semibold leading-relaxed mt-1">{review.comment}</p>
                      </div>
                    ))}
                    {(!currentCreator.reviews || currentCreator.reviews.length === 0) && (
                      <div className="p-6 text-center text-slate-400 text-xs italic">No dealer reviews yet posted.</div>
                    )}
                  </div>
                </div>
              )}

              {previewTab === 'CONNECTIONS' && (
                <div className="space-y-4">
                  <h4 className="text-[10.5px] font-black text-slate-400 uppercase tracking-widest border-b border-slate-100 pb-2">Alliance Link & Secure Connections</h4>
                  <div className="p-6 bg-slate-55 rounded-2xl border border-slate-100 text-left space-y-3 font-mono">
                    <div className="flex justify-between border-b border-black/10 pb-1 text-[9px] font-bold text-slate-500 uppercase">
                      <span>SECURE CONNECTION NODE</span>
                      <span className="text-indigo-650">UNESTABLISHED LINK (PREVIEW MODE)</span>
                    </div>
                    <p className="text-[10px] text-slate-600 uppercase leading-relaxed font-bold pt-1">
                      Connecting with {currentCreator.name} initiates standard chat routing protocols. Direct contact lines, Slack bridges, and live dashboard communication parameters.
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* RIGHT COLUMN: VIP Demo Conversion Console (40% width, bg-zinc-950, conversion driven) */}
          <div className="w-full md:w-[420px] lg:w-[460px] bg-zinc-950 text-white flex flex-col h-full shrink-0 border-l border-white/5 p-8 relative overflow-hidden">
            
            <div className="absolute right-[-60px] top-[-30px] w-48 h-48 bg-indigo-600/10 blur-[80px] rounded-full pointer-events-none"></div>
            <div className="absolute left-[-20px] bottom-[-20px] w-56 h-56 bg-emerald-600/5 blur-[90px] rounded-full pointer-events-none"></div>

            <div className="my-auto space-y-6 relative z-10">
              <div className="space-y-2">
                <span className="text-[9.5px] font-black tracking-widest text-indigo-400 uppercase bg-indigo-950 px-2.5 py-0.5 rounded border border-indigo-500/10 inline-block">VIP INVITATION NODE</span>
                <h3 className="text-xl font-black uppercase tracking-tight text-white leading-snug">
                  REQUEST CONSULTATION & LIVE DEMO
                </h3>
                <p className="text-[10.5px] text-zinc-400 font-bold leading-normal">
                  Secure direct deployment with {currentCreator.name} through Thorne's matching engine. Our systems coordinate all logistics and campaign metrics.
                </p>
              </div>

              {demoSuccess ? (
                <div className="p-6 bg-indigo-950/70 border border-indigo-500/40 rounded-3xl space-y-4 text-center animate-in zoom-in-95 duration-200">
                  <span className="text-3xl text-indigo-400 block">🚀</span>
                  <h4 className="text-sm font-black text-indigo-300 uppercase tracking-widest leading-none">VIP MATCH REQUEST SENT!</h4>
                  <p className="text-[10.5px] text-slate-350 leading-relaxed font-semibold">
                    Success! A custom campaign briefs request was submitted. The Thorne AI scheduler holds your slot, and will alert contact tyler.smith0313@gmail.com dynamically.
                  </p>
                  <button 
                    onClick={() => setDemoSuccess(false)}
                    className="w-full bg-white text-zinc-950 hover:bg-zinc-100 font-black text-[9px] uppercase tracking-widest py-2.5 rounded-xl transition-all"
                  >
                    Send Another Preview Booking
                  </button>
                </div>
              ) : (
                <form 
                  onSubmit={(e) => {
                    e.preventDefault();
                    setDemoSuccess(true);
                  }}
                  className="space-y-4"
                >
                  <div className="space-y-1">
                    <label className="block text-[8.5px] font-black text-slate-400 uppercase tracking-widest">Select Showcase Offer</label>
                    <div className="relative">
                      <select
                        value={previewServiceSelected}
                        onChange={(e) => setPreviewServiceSelected(e.target.value)}
                        className="w-full bg-zinc-900 border border-white/10 px-3.5 py-3 rounded-xl text-xs font-semibold text-white focus:outline-none focus:ring-1 focus:ring-indigo-500 cursor-pointer"
                        required
                      >
                        <option value="">-- Choose from {currentCreator.name}'s Catalog --</option>
                        {currentCreator.services?.map((s, index) => (
                          <option key={index} value={s.name}>{s.name} ({s.priceDisplay || `${s.price}`})</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3.5">
                    <div className="space-y-1">
                      <label className="block text-[8.5px] font-black text-slate-400 uppercase tracking-widest">Select Target Date</label>
                      <input 
                        type="date"
                        className="w-full bg-zinc-900 border border-white/10 px-3.5 py-2.5 rounded-xl text-xs font-semibold text-white focus:outline-none focus:ring-1 focus:ring-indigo-500 cursor-pointer"
                        required
                        value={previewDate}
                        onChange={(e) => setPreviewDate(e.target.value)}
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="block text-[8.5px] font-black text-slate-400 uppercase tracking-widest">Select Window</label>
                      <input 
                        type="time"
                        className="w-full bg-zinc-900 border border-white/10 px-3.5 py-2.5 rounded-xl text-xs font-semibold text-white focus:outline-none focus:ring-1 focus:ring-indigo-500 cursor-pointer"
                        required
                        value={previewTime}
                        onChange={(e) => setPreviewTime(e.target.value)}
                      />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="block text-[8.5px] font-black text-slate-400 uppercase tracking-widest">Dealership Campaign Brief Notes</label>
                    <textarea 
                      rows={3}
                      placeholder="e.g., We want to run a 30-day showroom campaign matching new classic inventories..."
                      value={previewNotes}
                      onChange={(e) => setPreviewNotes(e.target.value)}
                      className="w-full bg-zinc-900 border border-white/10 px-3.5 py-2.5 rounded-xl text-xs font-semibold text-slate-300 placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-indigo-500 resize-none leading-relaxed"
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full py-3.5 bg-indigo-600 hover:bg-indigo-500 text-white font-black text-[10.5px] tracking-widest uppercase rounded-xl transition-all shadow-md active:scale-95 cursor-pointer hover:scale-[1.01]"
                  >
                    Request Consultation & Book Live Demo
                  </button>
                </form>
              )}

              {/* Trust Factor Grid */}
              <div className="border-t border-white/5 pt-5 space-y-3">
                <div className="grid grid-cols-2 gap-4">
                  <div className="flex gap-2.5 items-start">
                    <span className="text-[14px] text-emerald-400">🛡️</span>
                    <div>
                      <h5 className="text-[8.5px] font-black text-slate-300 uppercase tracking-widest leading-none">Thorne Verified Match</h5>
                      <p className="text-[9px] text-slate-400 mt-0.5 leading-snug">Escrowed creative milestones guarantee delivery security.</p>
                    </div>
                  </div>
                  <div className="flex gap-2.5 items-start">
                    <span className="text-[14px] text-indigo-400">⚡</span>
                    <div>
                      <h5 className="text-[8.5px] font-black text-slate-300 uppercase tracking-widest leading-none">Instant Provisioning</h5>
                      <p className="text-[9px] text-slate-400 mt-0.5 leading-snug">Prebuilt assets, cameras, and campaign parameters ready to sync.</p>
                    </div>
                  </div>
                </div>
              </div>

            </div>

          </div>

        </div>
      )}

    </div>
  );
};

