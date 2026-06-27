import React, { useState, useRef, useEffect, useMemo } from 'react';
import { GoogleGenAI, Type } from "@google/genai";
import { 
  Trash2, UserPlus, UserCog, Mail, Target, RefreshCw, Terminal, Search, Send, 
  Loader2, ChevronDown, Eye, EyeOff, Building2, Briefcase as BriefcaseIcon, 
  MoreHorizontal, Phone, FileText, Plus, Building, Minus, Maximize2, X, 
  Type as TypeIcon, Paperclip, Link2, Smile, Image as ImageIcon, 
  Lock as LockIcon, PenTool, ChevronLeft, ChevronRight, History, 
  LayoutGrid, Settings, Zap, MessageSquare, Database, Globe, 
  ArrowUp, ArrowDown, Check, Play, List, Trash, MapPin, Users, PhoneCall,
  DollarSign, Calendar, Sparkles, User, ArrowRight
} from 'lucide-react';
import { db } from '../../lib/database';
import { useApp } from '../../App';
import { supabase, callEdgeFunction } from '../../lib/supabase';
import { ProspectingTool } from './ProspectingTool';
import { DatabaseBreakdown } from '../db-health/DatabaseBreakdown';
import { EnterpriseManager } from './EnterpriseManager';
import { CalendarView } from '../calendar/CalendarView';

import { ChatDataTable, ChatForm, ChatActionCard, ChatProcessGuide } from './ChatComponents';
import { GlobalSearch } from './GlobalSearch';

import { EmailComposer } from './EmailComposer';

interface QuickAction {
  id: string;
  label: string;
  icon: string;
  formula: string[]; // e.g., ["Call", "Email", "LinkedIn"]
  type: 'feature' | 'automation' | 'tool';
  featureId?: string;
  buildMethod?: 'select' | 'ai';
  aiPrompt?: string;
}

interface ChatMessage {
  role: 'user' | 'model';
  text: string;
  data?: any;
  ui?: {
    type: 'table' | 'form' | 'card' | 'guide';
    props: any;
  };
}

const DEFAULT_QUICK_ACTIONS: QuickAction[] = [
  { id: 'search', label: 'Search', icon: 'Search', formula: [], type: 'tool' },
  { id: 'add_contact', label: 'Add Contact', icon: 'UserPlus', formula: [], type: 'tool' },
  { id: 'update_contact', label: 'Update Contact', icon: 'UserCog', formula: [], type: 'tool' },
  { id: 'send_email', label: 'Send Email', icon: 'Mail', formula: [], type: 'tool' },
  { id: 'add_opportunity', label: 'Add Opportunity', icon: 'Target', formula: [], type: 'tool' },
  { id: 'prospect', label: 'Prospect', icon: 'Globe', formula: [], type: 'feature', featureId: 'prospecting' },
  { id: 'calendar', label: 'Calendar', icon: 'Calendar', formula: [], type: 'tool' },
  { id: 'database', label: 'Database', icon: 'Database', formula: [], type: 'feature', featureId: 'database' },
];

const ICON_MAP: Record<string, any> = {
  Search, UserPlus, UserCog, Mail, Target, RefreshCw, Globe, Database, Phone, MessageSquare, Zap
};

interface AiChatbotProps {
  isFullScreen?: boolean;
  isInline?: boolean;
  contactId?: string;
  contactName?: string;
  initialQuery?: string;
}

export const ProspectList: React.FC<{ 
  items: any[]; 
  criteria: any; 
  onAction: (action: string, prospect: any) => void;
  onFilter: (newCriteria: any) => void;
}> = ({ items, criteria, onAction, onFilter }) => {
  const [localCriteria, setLocalCriteria] = useState(criteria);
  const [openDropdown, setOpenDropdown] = useState<number | null>(null);

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-top-2">
      {/* Filter Criteria */}
      <div className="p-8 bg-white border border-slate-100 shadow-sm transition-all duration-500">
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 bg-black flex items-center justify-center shadow-lg shadow-black/10">
              <Search className="w-4 h-4 text-white" />
            </div>
            <h4 className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-900">Neural Prospect Filter</h4>
          </div>
          <button 
            onClick={() => onFilter(localCriteria)}
            className="px-8 py-3 bg-black text-white text-[9px] font-black hover:bg-slate-800 transition-all shadow-xl active:scale-95 uppercase tracking-[0.2em]"
          >
            Execute Filter
          </button>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {Object.entries(localCriteria).map(([key, value]) => (
            <div key={key}>
              <label className="block text-[8px] font-black text-slate-400 mb-2 uppercase tracking-[0.2em]">{key}</label>
              <input 
                type="text"
                value={value as string || ''}
                onChange={(e) => setLocalCriteria({...localCriteria, [key]: e.target.value})}
                placeholder={`Set ${key}...`}
                className="w-full bg-slate-50 border border-slate-100 px-4 py-2.5 text-[11px] font-bold text-slate-900 focus:outline-none focus:border-black transition-all placeholder:text-slate-300"
              />
            </div>
          ))}
        </div>
      </div>

      {/* Results List */}
      <div className="grid grid-cols-1 gap-6">
        {items.map((prospect, idx) => (
          <div 
            key={idx}
            className="p-8 bg-white border border-slate-100 shadow-sm hover:border-black transition-all group relative min-h-[160px] flex flex-col justify-between"
          >
            <div className="flex justify-between items-start mb-6">
              <div className="flex items-center gap-6">
                <div className="w-14 h-14 bg-black flex items-center justify-center text-white font-black text-[14px] shadow-2xl shadow-black/20">
                  {prospect.name?.split(' ').map((n: string) => n[0]).join('') || 'P'}
                </div>
                <div>
                  <h4 className="text-[9px] font-black text-slate-400 mb-1 uppercase tracking-[0.2em]">
                    {prospect.company || 'Autonomous Entity'}
                  </h4>
                  <p className="text-[15px] font-black text-slate-900 tracking-wider">
                    {prospect.name}
                  </p>
                </div>
              </div>
              
              <div className="flex items-center gap-2">
                <button 
                  onClick={() => onAction('add_research', prospect)}
                  className="p-3 bg-slate-50 text-slate-400 hover:bg-black hover:text-white transition-all border border-slate-100 shadow-sm"
                  title="Inject Research"
                >
                  <FileText className="w-4 h-4" />
                </button>
                
                <div className="relative">
                  <button 
                    onClick={() => setOpenDropdown(openDropdown === idx ? null : idx)}
                    className="p-3 bg-slate-50 text-slate-400 hover:bg-black hover:text-white transition-all border border-slate-100 shadow-sm"
                  >
                    <UserPlus className="w-4 h-4" />
                  </button>

                  {openDropdown === idx && (
                    <div className="absolute right-0 mt-1 w-64 bg-white shadow-2xl border border-slate-100 p-1 z-30 animate-in fade-in slide-in-from-top-1 duration-200">
                      <button 
                        onClick={() => { onAction('create_enterprise', prospect); setOpenDropdown(null); }}
                        className="w-full flex items-center gap-3 px-4 py-3 hover:bg-slate-50 text-[9px] font-black text-slate-900 transition-colors uppercase tracking-[0.2em]"
                      >
                        <Building2 className="w-4 h-4" />
                        Establish Enterprise
                      </button>
                      <button 
                        onClick={() => { onAction('sync_identity', prospect); setOpenDropdown(null); }}
                        className="w-full flex items-center gap-3 px-4 py-3 hover:bg-slate-50 text-[9px] font-black text-slate-900 transition-colors uppercase tracking-[0.2em] border-t border-slate-50"
                      >
                        <UserPlus className="w-4 h-4" />
                        Sync Identity Node
                      </button>
                      <button 
                        onClick={() => { onAction('add_lead', prospect); setOpenDropdown(null); }}
                        className="w-full flex items-center gap-3 px-4 py-3 hover:bg-slate-50 text-[9px] font-black text-slate-900 transition-colors uppercase tracking-[0.2em] border-t border-slate-50"
                      >
                        <UserPlus className="w-4 h-4" />
                        Capture Lead Node
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>

            <div className="mt-4">
              <p className="text-[12px] text-slate-600 leading-relaxed line-clamp-3 font-bold">
                "{prospect.details || prospect.industry || 'No additional intelligence available.'}"
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export const SearchBox: React.FC<{ onSearch: (query: string) => void }> = ({ onSearch }) => {
  const [query, setQuery] = useState('');
  return (
    <div className="bg-white/40 backdrop-blur-md border border-white/40 rounded-[40px] p-8 shadow-sm animate-in fade-in slide-in-from-top-2 max-w-md mx-auto">
      <div className="relative mb-6">
        <Search className="absolute left-5 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
        <input 
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && onSearch(query)}
          placeholder="Search Thorne Neural Network..."
          className="w-full pl-14 pr-6 py-4 bg-white/60 border border-white/40 rounded-[24px] text-[14px] font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-black/5 transition-all placeholder:text-slate-300"
        />
      </div>
      <button 
        onClick={() => onSearch(query)}
        className="w-full py-4 bg-black text-white text-[11px] font-black rounded-[24px] hover:bg-slate-800 transition-all shadow-xl active:scale-95 uppercase tracking-[0.2em]"
      >
        Execute Search
      </button>
    </div>
  );
};

export const ContactForm: React.FC<{ 
  initialData?: any; 
  onSubmit: (data: any) => void;
  onCancel: () => void;
}> = ({ initialData = {}, onSubmit, onCancel }) => {
  const [formData, setFormData] = useState({
    first_name: initialData.first_name || '',
    last_name: initialData.last_name || '',
    email: initialData.email || '',
    phone: initialData.phone || '',
    company: initialData.company || '',
    job_title: initialData.job_title || '',
    status: initialData.status || 'LEAD'
  });

  return (
    <div className="bg-white/40 backdrop-blur-md border border-white/40 rounded-[40px] p-8 lg:p-10 shadow-sm animate-in fade-in slide-in-from-top-2 max-w-xl mx-auto space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-[14px] font-black text-slate-900 uppercase tracking-[0.2em]">
            {initialData.id ? 'Update Contact Node' : 'Initialize New Contact'}
          </h3>
          <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-1">Configure identity profile parameters</p>
        </div>
        <button onClick={onCancel} className="p-3 hover:bg-white rounded-2xl transition-colors shadow-sm">
          <X className="w-5 h-5 text-slate-600" />
        </button>
      </div>

      <div className="grid grid-cols-2 gap-6">
        <div className="space-y-2">
          <label className="text-[10px] font-black text-slate-400 ml-1 uppercase tracking-widest">First Name</label>
          <input 
            type="text" 
            value={formData.first_name}
            onChange={(e) => setFormData({...formData, first_name: e.target.value})}
            className="w-full px-5 py-3.5 bg-white/60 border border-white/40 rounded-[20px] text-[13px] font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-black/5"
          />
        </div>
        <div className="space-y-2">
          <label className="text-[10px] font-black text-slate-400 ml-1 uppercase tracking-widest">Last Name</label>
          <input 
            type="text" 
            value={formData.last_name}
            onChange={(e) => setFormData({...formData, last_name: e.target.value})}
            className="w-full px-5 py-3.5 bg-white/60 border border-white/40 rounded-[20px] text-[13px] font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-black/5"
          />
        </div>
      </div>

      <div className="space-y-2">
        <label className="text-[10px] font-black text-slate-400 ml-1 uppercase tracking-widest">Email Address</label>
        <input 
          type="email" 
          value={formData.email}
          onChange={(e) => setFormData({...formData, email: e.target.value})}
          className="w-full px-5 py-3.5 bg-white/60 border border-white/40 rounded-[20px] text-[13px] font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-black/5"
        />
      </div>

      <div className="grid grid-cols-2 gap-6">
        <div className="space-y-2">
          <label className="text-[10px] font-black text-slate-400 ml-1 uppercase tracking-widest">Company</label>
          <input 
            type="text" 
            value={formData.company}
            onChange={(e) => setFormData({...formData, company: e.target.value})}
            className="w-full px-5 py-3.5 bg-white/60 border border-white/40 rounded-[20px] text-[13px] font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-black/5"
          />
        </div>
        <div className="space-y-2">
          <label className="text-[10px] font-black text-slate-400 ml-1 uppercase tracking-widest">Job Title</label>
          <input 
            type="text" 
            value={formData.job_title}
            onChange={(e) => setFormData({...formData, job_title: e.target.value})}
            className="w-full px-5 py-3.5 bg-white/60 border border-white/40 rounded-[20px] text-[13px] font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-black/5"
          />
        </div>
      </div>

      <div className="flex gap-4 pt-4">
        <button 
          onClick={() => onSubmit(formData)}
          className="flex-1 py-4 bg-black text-white text-[11px] font-black rounded-[24px] hover:bg-slate-800 transition-all shadow-xl active:scale-95 uppercase tracking-[0.2em]"
        >
          {initialData.id ? 'Sync Updates' : 'Create Record'}
        </button>
        <button 
          onClick={onCancel}
          className="px-8 py-4 bg-white/60 text-slate-600 text-[11px] font-black rounded-[24px] hover:bg-white border border-white/40 transition-all uppercase tracking-[0.2em]"
        >
          Cancel
        </button>
      </div>
    </div>
  );
};

export const NodeOnboardingWizard: React.FC<{
  initialData?: any;
  onSubmit: (data: any) => void;
  onCancel: () => void;
}> = ({ initialData = {}, onSubmit, onCancel }) => {
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    contact: {
      first_name: initialData.first_name || '',
      last_name: initialData.last_name || '',
      email: initialData.email || '',
      phone: initialData.phone || '',
      job_title: initialData.job_title || '',
      company: initialData.company || ''
    },
    enterprise: {
      name: initialData.company || '',
      industry: '',
      website_url: '',
      description: ''
    },
    linkToEnterprise: false
  });

  const nextStep = () => setStep(s => s + 1);
  const prevStep = () => setStep(s => s - 1);

  return (
    <div className="bg-white/40 backdrop-blur-md border border-white/40 rounded-[40px] p-8 lg:p-10 shadow-sm animate-in fade-in slide-in-from-top-2 max-w-xl mx-auto space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-[14px] font-black text-slate-900 uppercase tracking-[0.2em]">Node Onboarding</h3>
          <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-1">Initialize Neural Network Synchronization</p>
        </div>
        <button onClick={onCancel} className="p-3 hover:bg-white rounded-2xl transition-colors shadow-sm">
          <X className="w-5 h-5 text-slate-600" />
        </button>
      </div>

      {/* Step Indicator */}
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-2">
          {[1, 2, 3].map(i => (
            <div 
              key={i} 
              className={`w-8 h-1.5 rounded-full transition-all ${step >= i ? 'bg-black' : 'bg-slate-200'}`} 
            />
          ))}
        </div>
        <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Step {step} of 3</span>
      </div>

      {step === 1 && (
        <div className="space-y-6 animate-in slide-in-from-right-4 duration-300">
          <div>
            <h3 className="text-[14px] font-black text-slate-900 uppercase tracking-[0.2em]">Identity Node</h3>
            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-1">Configure contact person parameters</p>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-[10px] font-black text-slate-400 ml-1 uppercase tracking-widest">First Name</label>
              <input 
                type="text" 
                value={formData.contact.first_name}
                onChange={(e) => setFormData({...formData, contact: {...formData.contact, first_name: e.target.value}})}
                className="w-full px-5 py-3.5 bg-white/60 border border-white/40 rounded-[20px] text-[13px] font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-black/5"
              />
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-black text-slate-400 ml-1 uppercase tracking-widest">Last Name</label>
              <input 
                type="text" 
                value={formData.contact.last_name}
                onChange={(e) => setFormData({...formData, contact: {...formData.contact, last_name: e.target.value}})}
                className="w-full px-5 py-3.5 bg-white/60 border border-white/40 rounded-[20px] text-[13px] font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-black/5"
              />
            </div>
          </div>
          <div className="space-y-2">
            <label className="text-[10px] font-black text-slate-400 ml-1 uppercase tracking-widest">Email Address</label>
            <input 
              type="email" 
              value={formData.contact.email}
              onChange={(e) => setFormData({...formData, contact: {...formData.contact, email: e.target.value}})}
              className="w-full px-5 py-3.5 bg-white/60 border border-white/40 rounded-[20px] text-[13px] font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-black/5"
            />
          </div>
          <button 
            onClick={nextStep}
            className="w-full py-4 bg-black text-white text-[11px] font-black rounded-[24px] hover:bg-slate-800 transition-all shadow-xl active:scale-95 uppercase tracking-[0.2em]"
          >
            Next: Business Context
          </button>
        </div>
      )}

      {step === 2 && (
        <div className="space-y-6 animate-in slide-in-from-right-4 duration-300">
          <div>
            <h3 className="text-[14px] font-black text-slate-900 uppercase tracking-[0.2em]">Business Context</h3>
            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-1">Define organization and job parameters</p>
          </div>
          <div className="space-y-2">
            <label className="text-[10px] font-black text-slate-400 ml-1 uppercase tracking-widest">Company Name</label>
            <input 
              type="text" 
              value={formData.contact.company}
              onChange={(e) => {
                const val = e.target.value;
                setFormData({
                  ...formData, 
                  contact: {...formData.contact, company: val},
                  enterprise: {...formData.enterprise, name: val}
                });
              }}
              className="w-full px-5 py-3.5 bg-white/60 border border-white/40 rounded-[20px] text-[13px] font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-black/5"
            />
          </div>
          <div className="space-y-2">
            <label className="text-[10px] font-black text-slate-400 ml-1 uppercase tracking-widest">Job Title</label>
            <input 
              type="text" 
              value={formData.contact.job_title}
              onChange={(e) => setFormData({...formData, contact: {...formData.contact, job_title: e.target.value}})}
              className="w-full px-5 py-3.5 bg-white/60 border border-white/40 rounded-[20px] text-[13px] font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-black/5"
            />
          </div>
          <div className="flex items-center gap-3 p-4 bg-slate-50 rounded-2xl border border-slate-100">
            <input 
              type="checkbox" 
              id="linkEnterprise"
              checked={formData.linkToEnterprise}
              onChange={(e) => setFormData({...formData, linkToEnterprise: e.target.checked})}
              className="w-4 h-4 rounded border-slate-300 text-black focus:ring-black"
            />
            <label htmlFor="linkEnterprise" className="text-[11px] font-bold text-slate-700 cursor-pointer">
              Create/Link Enterprise Organization Node
            </label>
          </div>
          <div className="flex gap-4">
            <button 
              onClick={prevStep}
              className="flex-1 py-4 bg-white border border-slate-200 text-black text-[11px] font-black rounded-[24px] hover:bg-slate-50 transition-all uppercase tracking-[0.2em]"
            >
              Back
            </button>
            <button 
              onClick={formData.linkToEnterprise ? nextStep : () => onSubmit(formData)}
              className="flex-1 py-4 bg-black text-white text-[11px] font-black rounded-[24px] hover:bg-slate-800 transition-all shadow-xl active:scale-95 uppercase tracking-[0.2em]"
            >
              {formData.linkToEnterprise ? 'Next: Enterprise' : 'Finish Onboarding'}
            </button>
          </div>
        </div>
      )}

      {step === 3 && (
        <div className="space-y-6 animate-in slide-in-from-right-4 duration-300">
          <div>
            <h3 className="text-[14px] font-black text-slate-900 uppercase tracking-[0.2em]">Enterprise Node</h3>
            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-1">Configure high-level organization parameters</p>
          </div>
          <div className="space-y-2">
            <label className="text-[10px] font-black text-slate-400 ml-1 uppercase tracking-widest">Enterprise Name</label>
            <input 
              type="text" 
              value={formData.enterprise.name}
              onChange={(e) => setFormData({...formData, enterprise: {...formData.enterprise, name: e.target.value}})}
              className="w-full px-5 py-3.5 bg-white/60 border border-white/40 rounded-[20px] text-[13px] font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-black/5"
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-[10px] font-black text-slate-400 ml-1 uppercase tracking-widest">Industry</label>
              <input 
                type="text" 
                value={formData.enterprise.industry}
                onChange={(e) => setFormData({...formData, enterprise: {...formData.enterprise, industry: e.target.value}})}
                className="w-full px-5 py-3.5 bg-white/60 border border-white/40 rounded-[20px] text-[13px] font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-black/5"
              />
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-black text-slate-400 ml-1 uppercase tracking-widest">Website</label>
              <input 
                type="text" 
                value={formData.enterprise.website_url}
                onChange={(e) => setFormData({...formData, enterprise: {...formData.enterprise, website_url: e.target.value}})}
                className="w-full px-5 py-3.5 bg-white/60 border border-white/40 rounded-[20px] text-[13px] font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-black/5"
              />
            </div>
          </div>
          <div className="space-y-2">
            <label className="text-[10px] font-black text-slate-400 ml-1 uppercase tracking-widest">Description</label>
            <textarea 
              value={formData.enterprise.description}
              onChange={(e) => setFormData({...formData, enterprise: {...formData.enterprise, description: e.target.value}})}
              className="w-full px-5 py-3.5 bg-white/60 border border-white/40 rounded-[20px] text-[13px] font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-black/5 min-h-[100px] resize-none"
            />
          </div>
          <div className="flex gap-4">
            <button 
              onClick={prevStep}
              className="flex-1 py-4 bg-white border border-slate-200 text-black text-[11px] font-black rounded-[24px] hover:bg-slate-50 transition-all uppercase tracking-[0.2em]"
            >
              Back
            </button>
            <button 
              onClick={() => onSubmit(formData)}
              className="flex-1 py-4 bg-black text-white text-[11px] font-black rounded-[24px] hover:bg-slate-800 transition-all shadow-xl active:scale-95 uppercase tracking-[0.2em]"
            >
              Finish Onboarding
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export const OpportunityForm: React.FC<{ 
  contactId?: string;
  onSubmit: (data: any) => void;
  onCancel: () => void;
}> = ({ contactId, onSubmit, onCancel }) => {
  const { tenantId } = useApp();
  const [formData, setFormData] = useState({
    title: '',
    product: 'AgyntOS',
    amount: 0,
    stage: 'Discovery',
    priority: 'Medium',
    description: '',
    contact_id: contactId || '',
    company_id: ''
  });

  const [contacts, setContacts] = useState<any[]>([]);
  const [companies, setCompanies] = useState<any[]>([]);

  useEffect(() => {
    const fetchData = async () => {
      const [{ data: cData }, { data: eData }] = await Promise.all([
        db.contacts.getAll(tenantId!),
        db.enterprise.getAll(tenantId!)
      ]);
      setContacts(cData || []);
      setCompanies(eData || []);
    };
    fetchData();
  }, [tenantId]);

  return (
    <div className="bg-white border-2 border-black p-10 max-w-2xl mx-auto shadow-[12px_12px_0px_0px_rgba(0,0,0,1)] animate-in slide-in-from-top-4 duration-500">
      <div className="flex items-center justify-between mb-12">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 bg-black flex items-center justify-center">
            <Target className="w-6 h-6 text-white" />
          </div>
          <div>
            <h3 className="text-[16px] font-black uppercase tracking-[0.2em]">Initialize Opportunity</h3>
            <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest mt-1">Revenue Stream Configuration</p>
          </div>
        </div>
        <button onClick={onCancel} className="p-2 hover:bg-slate-50 transition-all">
          <X className="w-5 h-5 text-slate-600" />
        </button>
      </div>

      <div className="space-y-8">
        <div className="space-y-2">
          <label className="text-[10px] font-black text-black uppercase tracking-widest">Opportunity Title</label>
          <input 
            type="text" 
            value={formData.title}
            onChange={(e) => setFormData({...formData, title: e.target.value})}
            placeholder="e.g., Q1 Expansion"
            className="w-full bg-slate-50 border-b-2 border-slate-100 px-4 py-4 text-[13px] font-bold focus:outline-none focus:border-black transition-all"
          />
        </div>

        <div className="grid grid-cols-2 gap-6">
          <div className="space-y-2">
            <label className="text-[10px] font-black text-black uppercase tracking-widest">Associate Contact</label>
            <select 
              value={formData.contact_id}
              onChange={(e) => setFormData({...formData, contact_id: e.target.value})}
              className="w-full bg-slate-50 border-b-2 border-slate-100 px-4 py-4 text-[13px] font-bold focus:outline-none focus:border-black transition-all appearance-none"
            >
              <option value="">No Contact Selected</option>
              {contacts.map(c => (
                <option key={c.id} value={c.id}>{c.first_name} {c.last_name}</option>
              ))}
            </select>
          </div>
          <div className="space-y-2">
            <label className="text-[10px] font-black text-black uppercase tracking-widest">Associate Company</label>
            <select 
              value={formData.company_id}
              onChange={(e) => setFormData({...formData, company_id: e.target.value})}
              className="w-full bg-slate-50 border-b-2 border-slate-100 px-4 py-4 text-[13px] font-bold focus:outline-none focus:border-black transition-all appearance-none"
            >
              <option value="">No Company Selected</option>
              {companies.map(c => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-6">
          <div className="space-y-2">
            <label className="text-[10px] font-black text-black uppercase tracking-widest">Primary Product</label>
            <select 
              value={formData.product}
              onChange={(e) => setFormData({...formData, product: e.target.value})}
              className="w-full bg-slate-50 border-b-2 border-slate-100 px-4 py-4 text-[13px] font-bold focus:outline-none focus:border-black transition-all appearance-none"
            >
              <option>AgyntOS</option>
              <option>Thorne Neural Network</option>
              <option>Conversation Engine</option>
            </select>
          </div>
          <div className="space-y-2">
            <label className="text-[10px] font-black text-black uppercase tracking-widest">Initial Valuation ($)</label>
            <input 
              type="number" 
              value={formData.amount}
              onChange={(e) => setFormData({...formData, amount: parseFloat(e.target.value)})}
              className="w-full bg-slate-50 border-b-2 border-slate-100 px-4 py-4 text-[13px] font-bold focus:outline-none focus:border-black transition-all"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-6">
          <div className="space-y-2">
            <label className="text-[10px] font-black text-black uppercase tracking-widest">Pipeline Stage</label>
            <select 
              value={formData.stage}
              onChange={(e) => setFormData({...formData, stage: e.target.value})}
              className="w-full bg-slate-50 border-b-2 border-slate-100 px-4 py-4 text-[13px] font-bold focus:outline-none focus:border-black transition-all appearance-none"
            >
              <option>Discovery</option>
              <option>Proposal</option>
              <option>Negotiation</option>
              <option>Closed Won</option>
              <option>Closed Lost</option>
            </select>
          </div>
          <div className="space-y-2">
            <label className="text-[10px] font-black text-black uppercase tracking-widest">Priority Weight</label>
            <select 
              value={formData.priority}
              onChange={(e) => setFormData({...formData, priority: e.target.value})}
              className="w-full bg-slate-50 border-b-2 border-slate-100 px-4 py-4 text-[13px] font-bold focus:outline-none focus:border-black transition-all appearance-none"
            >
              <option>Low</option>
              <option>Medium</option>
              <option>High</option>
            </select>
          </div>
        </div>

        <div className="pt-8 flex gap-4">
          <button 
            onClick={onCancel}
            className="px-8 py-5 border-2 border-black text-black text-[11px] font-black rounded-none transition-all hover:bg-slate-50 uppercase tracking-widest"
          >
            Discard
          </button>
          <button 
            onClick={() => onSubmit(formData)}
            className="flex-1 bg-black text-white text-[11px] font-black uppercase tracking-[0.2em] py-5 hover:bg-slate-800 transition-all shadow-[6px_6px_0px_0px_rgba(0,0,0,0.2)] active:translate-x-1 active:translate-y-1 active:shadow-none"
          >
            Initialize Revenue Stream
          </button>
        </div>
      </div>
    </div>
  );
};


export const AddIdentityForm: React.FC<{ onSubmit: (data: any) => void; onCancel: () => void }> = ({ onSubmit, onCancel }) => {
  const { tenantId } = useApp();
  const [formData, setFormData] = useState({
    first_name: '',
    last_name: '',
    email: '',
    phone: '',
    company: '',
    job_title: '',
    status: 'LEAD',
    organization_id: null as string | null
  });

  const [suggestions, setSuggestions] = useState<any[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [isSearching, setIsSearching] = useState(false);

  const handleCompanyChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setFormData({ ...formData, company: value, organization_id: null });
    
    if (value.length > 1 && tenantId) {
      setIsSearching(true);
      setShowSuggestions(true);
      try {
        // Concurrently search digital nodes and enterprise clusters
        const [contactRes, enterpriseRes] = await Promise.all([
          db.contacts.searchCompanies(tenantId, value),
          db.enterprise.search(tenantId, value)
        ]);

        const contactData = contactRes.data || [];
        const enterpriseData = enterpriseRes.data || [];

        // Combine and label
        const combined = [
          ...enterpriseData.map(e => ({ 
            id: e.id, 
            name: e.name, 
            type: 'Enterprise Cluster',
            website: e.website_url 
          })),
          ...contactData.map(c => ({ 
            id: c.organization_id || `temp-${c.company}`, 
            name: c.company, 
            type: 'Digital Node',
            website: c.website_url 
          }))
        ];

        // Deduplicate by name
        const unique = Array.from(new Map(combined.map(item => [item.name, item])).values());
        setSuggestions(unique);
      } catch (err) {
        console.error("Search failed:", err);
      } finally {
        setIsSearching(false);
      }
    } else {
      setSuggestions([]);
      setShowSuggestions(false);
    }
  };

  const selectSuggestion = (s: any) => {
    setFormData({ 
      ...formData, 
      company: s.name, 
      organization_id: s.id.startsWith('temp-') ? null : s.id 
    });
    setShowSuggestions(false);
  };

  return (
    <div className="bg-white border-2 border-black p-10 max-w-2xl mx-auto shadow-[12px_12px_0px_0px_rgba(0,0,0,1)] animate-in slide-in-from-top-4 duration-500">
      <div className="flex items-center justify-between mb-12">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 bg-black flex items-center justify-center">
            <UserPlus className="w-6 h-6 text-white" />
          </div>
          <div>
            <h3 className="text-[16px] font-black uppercase tracking-[0.2em]">Add Identity Node</h3>
            <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest mt-1">Contact Ingestion Protocol</p>
          </div>
        </div>
        <button onClick={onCancel} className="p-2 hover:bg-slate-50 border border-transparent hover:border-slate-200 transition-all">
          <X className="w-5 h-5" />
        </button>
      </div>

      <div className="space-y-10">
        <section className="space-y-6">
          <div className="flex items-center gap-4">
            <div className="h-[1px] flex-1 bg-slate-100" />
            <span className="text-[9px] font-black text-slate-300 uppercase tracking-[0.3em]">Personal Identification</span>
            <div className="h-[1px] flex-1 bg-slate-100" />
          </div>
          <div className="grid grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="block text-[10px] font-black uppercase tracking-widest text-slate-900 flex items-center gap-2">
                 First Name <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <User className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-300" />
                <input 
                  type="text" 
                  value={formData.first_name}
                  onChange={(e) => setFormData({...formData, first_name: e.target.value})}
                  className="w-full bg-slate-50 border-b-2 border-slate-100 pl-12 pr-4 py-4 text-[13px] font-bold focus:outline-none focus:border-black transition-all"
                  placeholder="John"
                />
              </div>
            </div>
            <div className="space-y-2">
              <label className="block text-[10px] font-black uppercase tracking-widest text-slate-900 flex items-center gap-2">
                 Last Name <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <User className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-300" />
                <input 
                  type="text" 
                  value={formData.last_name}
                  onChange={(e) => setFormData({...formData, last_name: e.target.value})}
                  className="w-full bg-slate-50 border-b-2 border-slate-100 pl-12 pr-4 py-4 text-[13px] font-bold focus:outline-none focus:border-black transition-all"
                  placeholder="Doe"
                />
              </div>
            </div>
          </div>
          <div className="space-y-2">
            <label className="block text-[10px] font-black uppercase tracking-widest text-slate-900 flex items-center gap-2">
               Email Address <span className="text-rose-500">*</span>
            </label>
            <div className="relative">
              <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-300" />
              <input 
                type="email" 
                value={formData.email}
                onChange={(e) => setFormData({...formData, email: e.target.value})}
                className="w-full bg-slate-50 border-b-2 border-slate-100 pl-12 pr-4 py-4 text-[13px] font-bold focus:outline-none focus:border-black transition-all"
                placeholder="identity@agyantsynq.ai"
              />
            </div>
          </div>
          <div className="space-y-2">
            <label className="block text-[10px] font-black uppercase tracking-widest text-slate-900 flex items-center gap-2">
               Phone Number
            </label>
            <div className="relative">
              <Phone className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-300" />
              <input 
                type="text" 
                value={formData.phone}
                onChange={(e) => setFormData({...formData, phone: e.target.value})}
                className="w-full bg-slate-50 border-b-2 border-slate-100 pl-12 pr-4 py-4 text-[13px] font-bold focus:outline-none focus:border-black transition-all"
                placeholder="+1 (555) 000-0000"
              />
            </div>
          </div>
        </section>

        <section className="space-y-6">
          <div className="flex items-center gap-4">
            <div className="h-[1px] flex-1 bg-slate-100" />
            <span className="text-[9px] font-black text-slate-300 uppercase tracking-[0.3em]">Professional Context</span>
            <div className="h-[1px] flex-1 bg-slate-100" />
          </div>
          <div className="grid grid-cols-2 gap-6">
            <div className="space-y-2 relative">
              <label className="block text-[10px] font-black uppercase tracking-widest text-slate-900 flex items-center gap-2">
                 Company <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <Building2 className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-300" />
                <input 
                  type="text" 
                  value={formData.company}
                  onChange={handleCompanyChange}
                  onFocus={() => formData.company.length > 1 && setShowSuggestions(true)}
                  className="w-full bg-slate-50 border-b-2 border-slate-100 pl-12 pr-4 py-4 text-[13px] font-bold focus:outline-none focus:border-black transition-all"
                  placeholder="Organization Node"
                />
              </div>

              {/* Autocomplete suggestions */}
              {showSuggestions && (suggestions.length > 0 || isSearching) && (
                <div className="absolute z-50 left-0 right-0 top-full mt-2 bg-white border-2 border-black shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] max-h-[300px] overflow-y-auto">
                  {isSearching && suggestions.length === 0 && (
                    <div className="p-4 text-[10px] font-black uppercase tracking-widest text-slate-400 animate-pulse">
                      Scanning Neural Clusters...
                    </div>
                  )}
                  {suggestions.map((s, idx) => (
                    <button
                      key={idx}
                      onClick={() => selectSuggestion(s)}
                      className="w-full text-left p-4 hover:bg-slate-50 flex items-center justify-between group border-b border-slate-100 last:border-0 transition-all"
                    >
                      <div className="flex flex-col">
                        <span className="text-[12px] font-black uppercase tracking-wide group-hover:text-black">{s.name}</span>
                        <div className="flex items-center gap-2 mt-1">
                          <span className={`text-[7px] font-black uppercase tracking-widest px-2 py-0.5 rounded-full ${s.type === 'Enterprise Cluster' ? 'bg-black text-white' : 'bg-slate-100 text-slate-400'}`}>
                            {s.type}
                          </span>
                          {s.website && (
                            <span className="text-[8px] font-bold text-slate-400 truncate max-w-[150px]">{s.website}</span>
                          )}
                        </div>
                      </div>
                      <div className="px-3 py-1 bg-white border border-slate-200 text-[8px] font-black uppercase tracking-widest group-hover:border-black transition-all">
                        Link Node
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>
            <div className="space-y-2">
              <label className="block text-[10px] font-black uppercase tracking-widest text-slate-900 flex items-center gap-2">
                 Job Title
              </label>
              <div className="relative">
                <BriefcaseIcon className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-300" />
                <input 
                  type="text" 
                  value={formData.job_title}
                  onChange={(e) => setFormData({...formData, job_title: e.target.value})}
                  className="w-full bg-slate-50 border-b-2 border-slate-100 pl-12 pr-4 py-4 text-[13px] font-bold focus:outline-none focus:border-black transition-all"
                  placeholder="Executive Director"
                />
              </div>
            </div>
          </div>
        </section>

        <div className="pt-8 flex gap-4">
          <button 
            onClick={onCancel}
            className="px-10 py-5 bg-white border border-slate-200 text-slate-400 text-[11px] font-black uppercase tracking-widest hover:border-black hover:text-black transition-all"
          >
            Discard
          </button>
          <button 
            onClick={() => onSubmit(formData)}
            disabled={!formData.first_name || !formData.last_name || !formData.email || !formData.company}
            className="flex-1 bg-black text-white text-[11px] font-black uppercase tracking-[0.2em] py-5 hover:bg-slate-800 transition-all flex items-center justify-center gap-4 disabled:opacity-30 shadow-[6px_6px_0px_0px_rgba(0,0,0,0.2)] active:translate-x-1 active:translate-y-1 active:shadow-none"
          >
            <Plus className="w-4 h-4" />
            Commit to Core
          </button>
        </div>
      </div>
    </div>
  );
};

export const AddOpportunityForm: React.FC<{ onSubmit: (data: any) => void; onCancel: () => void }> = ({ onSubmit, onCancel }) => {
  const [formData, setFormData] = useState({
    title: '',
    amount: '',
    stage: 'Discovery',
    priority: 'Medium',
    close_date: '',
    description: ''
  });

  return (
    <div className="bg-white border-2 border-black p-10 max-w-2xl mx-auto shadow-[12px_12px_0px_0px_rgba(0,0,0,1)] animate-in zoom-in-95 duration-500">
      <div className="flex items-center justify-between mb-12">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 bg-black flex items-center justify-center">
            <Target className="w-6 h-6 text-white" />
          </div>
          <div>
            <h3 className="text-[16px] font-black uppercase tracking-[0.2em]">Initialize Opportunity</h3>
            <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest mt-1">New Commercial Track Protocol</p>
          </div>
        </div>
        <button onClick={onCancel} className="p-2 hover:bg-slate-50 border border-transparent hover:border-slate-200 transition-all">
          <X className="w-5 h-5" />
        </button>
      </div>

      <div className="space-y-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="space-y-2 col-span-2 md:col-span-1">
            <label className="block text-[10px] font-black uppercase tracking-widest text-slate-900">Opportunity Title</label>
            <div className="relative">
              <Zap className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-emerald-500" />
              <input 
                type="text" 
                value={formData.title}
                onChange={(e) => setFormData({...formData, title: e.target.value})}
                className="w-full bg-slate-50 border-2 border-slate-100 pl-12 pr-4 py-4 text-[13px] font-bold focus:outline-none focus:border-black transition-all"
                placeholder="Enterprise Expansion"
              />
            </div>
          </div>
          <div className="space-y-2 col-span-2 md:col-span-1">
            <label className="block text-[10px] font-black uppercase tracking-widest text-slate-900">Expected Value</label>
            <div className="relative">
              <DollarSign className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input 
                type="number" 
                value={formData.amount}
                onChange={(e) => setFormData({...formData, amount: e.target.value})}
                className="w-full bg-slate-50 border-b-2 border-slate-100 pl-12 pr-4 py-4 text-[13px] font-bold focus:outline-none focus:border-black transition-all"
                placeholder="0.00"
              />
            </div>
          </div>
          <div className="space-y-2">
            <label className="block text-[10px] font-black uppercase tracking-widest text-slate-900">Pipeline Stage</label>
            <select 
              value={formData.stage}
              onChange={(e) => setFormData({...formData, stage: e.target.value})}
              className="w-full bg-slate-50 border-b-2 border-slate-100 px-6 py-4 text-[12px] font-bold focus:outline-none focus:border-black transition-all appearance-none"
            >
              <option>Discovery</option>
              <option>Qualification</option>
              <option>Proposal</option>
              <option>Negotiation</option>
              <option>Commitment</option>
            </select>
          </div>
          <div className="space-y-2">
            <label className="block text-[10px] font-black uppercase tracking-widest text-slate-900">Target Close</label>
            <div className="relative">
              <Calendar className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input 
                type="date" 
                value={formData.close_date}
                onChange={(e) => setFormData({...formData, close_date: e.target.value})}
                className="w-full bg-slate-50 border-b-2 border-slate-100 pl-12 pr-4 py-4 text-[13px] font-bold focus:outline-none focus:border-black transition-all"
              />
            </div>
          </div>
        </div>

        <div className="space-y-2">
          <label className="block text-[10px] font-black uppercase tracking-widest text-slate-900">Strategic Alignment Notes</label>
          <textarea 
            value={formData.description}
            onChange={(e) => setFormData({...formData, description: e.target.value})}
            className="w-full h-40 bg-slate-50 border-2 border-zinc-100 p-6 text-[13px] font-medium leading-relaxed focus:outline-none focus:border-black transition-all resize-none"
            placeholder="Document technical requirements and pain points..."
          />
        </div>

        <div className="pt-8 flex gap-4">
          <button 
            onClick={onCancel}
            className="px-10 py-5 bg-white border border-slate-200 text-slate-400 text-[11px] font-black uppercase tracking-widest hover:border-black hover:text-black transition-all"
          >
            Discard
          </button>
          <button 
            onClick={() => onSubmit(formData)}
            disabled={!formData.title}
            className="flex-1 bg-black text-white text-[11px] font-black uppercase tracking-[0.2em] py-5 hover:bg-slate-800 transition-all shadow-[8px_8px_0px_0px_rgba(0,0,0,0.1)] active:translate-x-1 active:translate-y-1 active:shadow-none"
          >
            Initialize Track
          </button>
        </div>
      </div>
    </div>
  );
};

export const NeuralNetworkBrowser: React.FC<{ tenantId: string; onSelect: (node: any) => void; onCancel: () => void }> = ({ tenantId, onSelect, onCancel }) => {
  const [view, setView] = useState<'contacts' | 'companies'>('contacts');
  const [nodes, setNodes] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [editingNode, setEditingNode] = useState<any>(null);

  const fetchNodes = async () => {
    setLoading(true);
    try {
      if (view === 'contacts') {
        const { data } = await db.contacts.getAll(tenantId);
        setNodes(data || []);
      } else {
        const { data } = await db.enterprise.getAll(tenantId);
        setNodes(data || []);
      }
    } catch (err) {
      console.error("Fetch failed", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNodes();
  }, [view, tenantId]);

  const filteredNodes = nodes.filter(n => {
    const term = searchQuery.toLowerCase();
    if (view === 'contacts') return n.first_name?.toLowerCase().includes(term) || n.last_name?.toLowerCase().includes(term) || n.company?.toLowerCase().includes(term);
    return n.name?.toLowerCase().includes(term) || n.industry?.toLowerCase().includes(term);
  });

  if (editingNode) {
    if (view === 'contacts') {
      return (
        <ContactForm 
          initialData={editingNode} 
          onSubmit={async (data) => {
            const { error } = await db.contacts.update(editingNode.id, data);
            if (!error) {
              setEditingNode(null);
              fetchNodes();
            }
          }}
          onCancel={() => setEditingNode(null)}
        />
      );
    } else {
      return (
        <div className="bg-white p-8 border-4 border-black shadow-[16px_16px_0px_0px_rgba(0,0,0,1)]">
           <EnterpriseManager 
             initialData={editingNode}
             onClose={() => setEditingNode(null)}
             onComplete={async (data) => {
               setEditingNode(null);
               fetchNodes();
             }}
           />
        </div>
      );
    }
  }

  return (
    <div className="bg-white border-2 border-black animate-in fade-in slide-in-from-right-8 duration-700 h-[600px] flex flex-col shadow-[20px_20px_0px_0px_rgba(0,0,0,0.05)]">
      <div className="px-10 py-8 border-b-2 border-slate-50 bg-slate-50 flex items-center justify-between">
        <div className="flex flex-col text-left">
          <h3 className="text-[18px] font-black uppercase tracking-[0.2em] text-slate-900">Thorne Neural Network</h3>
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">Master Identity Cluster Index</p>
        </div>
        <div className="flex items-center gap-2 p-1 bg-white border border-slate-200">
          <button 
            onClick={() => setView('contacts')}
            className={`px-6 py-2.5 text-[10px] font-black uppercase tracking-widest transition-all ${view === 'contacts' ? 'bg-black text-white' : 'hover:bg-slate-50 text-slate-400'}`}
          >
            Contacts
          </button>
          <button 
            onClick={() => setView('companies')}
            className={`px-6 py-2.5 text-[10px] font-black uppercase tracking-widest transition-all ${view === 'companies' ? 'bg-black text-white' : 'hover:bg-slate-50 text-slate-400'}`}
          >
            Companies
          </button>
        </div>
        <button onClick={onCancel} className="p-3 hover:bg-white transition-all border border-transparent hover:border-slate-200">
          <X className="w-5 h-5 text-slate-400" />
        </button>
      </div>

      <div className="px-10 py-6 border-b border-slate-100 flex items-center justify-between bg-white sticky top-0 z-10">
        <div className="flex items-center gap-8">
           <h4 className="text-[11px] font-black uppercase tracking-[0.2em] text-slate-900">Master Identity Cluster</h4>
           <div className="flex items-center gap-2">
             <div className="w-2 h-2 bg-emerald-500 rounded-full" />
             <span className="text-[9px] font-bold text-emerald-600 uppercase tracking-widest">Live Sync: Active</span>
           </div>
        </div>
        <div className="relative w-96 group">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-300 group-focus-within:text-black transition-colors" />
          <input 
            type="text" 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={`Global Neural Search...`}
            className="w-full bg-slate-50 border-2 border-slate-100 pl-12 pr-4 py-3 text-[11px] font-bold focus:outline-none focus:border-black transition-all placeholder:text-slate-300 uppercase tracking-widest"
          />
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-10 bg-white no-scrollbar">
        {loading ? (
          <div className="flex items-center justify-center h-full">
            <Loader2 className="w-10 h-10 text-slate-200 animate-spin" />
          </div>
        ) : filteredNodes.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {filteredNodes.map((node) => (
              <div 
                key={node.id}
                className="group p-8 bg-white border-2 border-slate-50 hover:border-black transition-all cursor-pointer relative animate-in fade-in flex flex-col items-center"
              >
                <div className="absolute top-4 right-4 flex gap-2">
                  <button 
                    onClick={(e) => { e.stopPropagation(); setEditingNode(node); }}
                    className="p-2 bg-white border border-slate-100 hover:border-black transition-all opacity-0 group-hover:opacity-100"
                    title="Edit Node"
                  >
                    <UserCog className="w-3.5 h-3.5" />
                  </button>
                  <button 
                    onClick={(e) => { e.stopPropagation(); onSelect(node); }}
                    className="p-2 bg-black text-white hover:bg-zinc-800 transition-all opacity-0 group-hover:opacity-100"
                    title="Select Node"
                  >
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="flex flex-col items-center text-center space-y-4">
                  <div className="w-16 h-16 bg-slate-50 group-hover:bg-black transition-all rounded-[24px] flex items-center justify-center text-slate-300 group-hover:text-white font-black text-lg">
                    {view === 'contacts' ? `${node.first_name?.[0] || ''}${node.last_name?.[0] || ''}` : <Building2 className="w-6 h-6" />}
                  </div>
                  <div>
                    <h4 className="text-[13px] font-black text-slate-900 tracking-tight">{view === 'contacts' ? `${node.first_name} ${node.last_name}` : node.name}</h4>
                    <p className="text-[9px] font-bold text-slate-400 tracking-widest mt-1">{view === 'contacts' ? node.job_title || 'IdentityNode' : node.industry || 'OrganizationNode'}</p>
                  </div>
                  {view === 'contacts' && (
                    <div className="pt-4 border-t border-slate-50 w-full space-y-1">
                      <p className="text-[9px] font-black text-slate-300 truncate">{node.email}</p>
                      <p className="text-[8px] font-bold text-emerald-500 uppercase tracking-[0.2em]">• {new Date(node.created_at).toLocaleDateString()}</p>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center h-full text-slate-300 space-y-4">
            <Database className="w-16 h-16 opacity-20" />
            <p className="text-[11px] font-black uppercase tracking-[0.3em]">No Neural Nodes Identified</p>
          </div>
        )}
      </div>
    </div>
  );
};


export const CallNoteForm: React.FC<{
  contactName: string;
  companyName: string;
  onSubmit: (data: any) => void;
  onCancel: () => void;
}> = ({ contactName, companyName, onSubmit, onCancel }) => {
  const [formData, setFormData] = useState({
    subject: `Call with ${contactName}`,
    notes: '',
    outcome: 'Connected',
    follow_up: ''
  });

  return (
    <div className="bg-white/40 backdrop-blur-md border border-white/40 rounded-[40px] p-8 lg:p-10 shadow-sm animate-in fade-in slide-in-from-top-2 max-w-xl mx-auto space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-[14px] font-black text-slate-900 uppercase tracking-[0.2em]">Neural Intelligence Node</h3>
          <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-1">Record communication log for {companyName}</p>
        </div>
        <button onClick={onCancel} className="p-3 hover:bg-white rounded-2xl transition-colors shadow-sm">
          <X className="w-5 h-5 text-slate-600" />
        </button>
      </div>

      <div className="space-y-4">
        <div className="space-y-2">
          <label className="text-[10px] font-black text-slate-400 ml-1 uppercase tracking-widest">Call Subject</label>
          <input 
            type="text" 
            value={formData.subject}
            onChange={(e) => setFormData({...formData, subject: e.target.value})}
            className="w-full px-5 py-3.5 bg-white/60 border border-white/40 rounded-[20px] text-[13px] font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-black/5"
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <label className="text-[10px] font-black text-slate-400 ml-1 uppercase tracking-widest">Outcome</label>
            <select 
              value={formData.outcome}
              onChange={(e) => setFormData({...formData, outcome: e.target.value})}
              className="w-full px-5 py-3.5 bg-white/60 border border-white/40 rounded-[20px] text-[13px] font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-black/5 appearance-none"
            >
              <option>Connected</option>
              <option>Voicemail</option>
              <option>No Answer</option>
              <option>Wrong Number</option>
            </select>
          </div>
          <div className="space-y-2">
            <label className="text-[10px] font-black text-slate-400 ml-1 uppercase tracking-widest">Next Step Date</label>
            <input 
              type="date" 
              value={formData.follow_up}
              onChange={(e) => setFormData({...formData, follow_up: e.target.value})}
              className="w-full px-5 py-3.5 bg-white/60 border border-white/40 rounded-[20px] text-[13px] font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-black/5"
            />
          </div>
        </div>

        <div className="space-y-2">
          <label className="text-[10px] font-black text-slate-400 ml-1 uppercase tracking-widest">Intelligence Summary (Notes)</label>
          <textarea 
            value={formData.notes}
            onChange={(e) => setFormData({...formData, notes: e.target.value})}
            placeholder="Record key insights from the conversation..."
            className="w-full h-32 px-5 py-3.5 bg-white/60 border border-white/40 rounded-[20px] text-[13px] font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-black/5 resize-none"
          />
        </div>
      </div>

      <div className="flex gap-4">
        <button 
          onClick={() => onSubmit(formData)}
          className="flex-1 py-4 bg-emerald-600 text-white text-[11px] font-black rounded-[24px] hover:bg-emerald-700 transition-all shadow-xl active:scale-95 uppercase tracking-[0.2em]"
        >
          Synchronize Log
        </button>
        <button 
          onClick={onCancel}
          className="px-8 py-4 bg-white/60 text-slate-600 text-[11px] font-black rounded-[24px] hover:bg-white border border-white/40 transition-all uppercase tracking-[0.2em]"
        >
          Discard
        </button>
      </div>
    </div>
  );
};

export const ContactProfileCard: React.FC<{ contact: any; enterprise: any }> = ({ contact, enterprise }) => {
  const [showCompany, setShowCompany] = useState(false);
  const [showEnterprise, setShowEnterprise] = useState(false);

  return (
    <div className="bg-white/40 backdrop-blur-md border border-white/40 rounded-[40px] p-8 lg:p-10 shadow-sm animate-in fade-in slide-in-from-top-2 space-y-8">
      {/* Contact Section */}
      <div className="space-y-8">
        <div className="flex items-center gap-6">
          <div className="w-20 h-20 bg-black rounded-[32px] flex items-center justify-center text-white font-black text-2xl shadow-2xl shadow-black/20">
            {contact.first_name?.[0] || ''}{contact.last_name?.[0] || ''}
          </div>
          <div>
            <h3 className="text-xl font-black text-slate-900 tracking-tight">{contact.first_name || ''} {contact.last_name || ''}</h3>
            <p className="text-[11px] font-bold text-slate-400 tracking-widest mt-1">{contact.job_title || 'Contact Record'} @ {contact.company}</p>
          </div>
        </div>
        
        <div className="grid grid-cols-2 gap-6">
          <div className="p-5 bg-white/60 rounded-[24px] border border-white/40 shadow-sm">
            <p className="text-[9px] font-black text-slate-400 mb-2 uppercase tracking-widest">Email Address</p>
            <p className="text-[12px] font-bold text-slate-900">{contact.email}</p>
          </div>
          <div className="p-5 bg-white/60 rounded-[24px] border border-white/40 shadow-sm">
            <p className="text-[9px] font-black text-slate-400 mb-2 uppercase tracking-widest">Phone Number</p>
            <p className="text-[12px] font-bold text-slate-900">{contact.phone || 'N/A'}</p>
          </div>
        </div>
      </div>

      {/* Company Toggle */}
      {contact.company && (
        <div className="pt-6 border-t border-white/20">
          <button 
            onClick={() => setShowCompany(!showCompany)}
            className="w-full flex items-center justify-between p-5 bg-white/60 hover:bg-white border border-white/40 rounded-[24px] transition-all group shadow-sm"
          >
            <div className="flex items-center gap-4">
              <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center text-slate-900 shadow-sm">
                <Building2 className="w-5 h-5" />
              </div>
              <span className="text-[11px] font-black text-slate-900 tracking-widest">Company Profile: {contact.company}</span>
            </div>
            <ChevronDown className={`w-5 h-5 text-slate-400 transition-transform ${showCompany ? 'rotate-180' : ''}`} />
          </button>

          {showCompany && (
            <div className="mt-6 p-8 bg-white/40 backdrop-blur-md border border-white/40 rounded-[32px] animate-in slide-in-from-top-2 duration-300 shadow-sm">
              <div className="grid grid-cols-2 gap-8">
                <div>
                  <p className="text-[9px] font-black text-slate-400 mb-2 uppercase tracking-widest">Website</p>
                  <p className="text-[12px] font-bold text-slate-900">{contact.website_url || 'No website listed'}</p>
                </div>
                <div>
                  <p className="text-[9px] font-black text-slate-400 mb-2 uppercase tracking-widest">Location</p>
                  <p className="text-[12px] font-bold text-slate-900">{contact.city || 'Unknown'}</p>
                </div>
                <div>
                  <p className="text-[9px] font-black text-slate-400 mb-2 uppercase tracking-widest">Industry</p>
                  <p className="text-[12px] font-bold text-slate-900">{contact.industry || 'B2B'}</p>
                </div>
              </div>

              {/* Nested Enterprise Dropdown */}
              {enterprise && (
                <div className="mt-8 pt-8 border-t border-white/20">
                  <button 
                    onClick={() => setShowEnterprise(!showEnterprise)}
                    className="flex items-center gap-3 text-[10px] font-black text-slate-900 hover:text-slate-700 transition-colors uppercase tracking-widest"
                  >
                    <BriefcaseIcon className="w-4 h-4" />
                    {showEnterprise ? 'Hide Enterprise Context' : 'View Enterprise Context'}
                    <ChevronDown className={`w-4 h-4 transition-transform ${showEnterprise ? 'rotate-180' : ''}`} />
                  </button>

                  {showEnterprise && (
                    <div className="mt-6 p-6 bg-white/60 rounded-[24px] border border-white/40 animate-in zoom-in-95 duration-300">
                      <div className="flex items-center gap-4 mb-6">
                        <div className="w-12 h-12 bg-black rounded-2xl flex items-center justify-center text-white shadow-lg shadow-black/20">
                          <Building2 className="w-6 h-6" />
                        </div>
                        <div>
                          <p className="text-[14px] font-black text-slate-900 tracking-tight">{enterprise.name}</p>
                          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{enterprise.website_url}</p>
                        </div>
                      </div>
                      <div className="space-y-4">
                        <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1">Linked Locations</p>
                        <div className="flex flex-wrap gap-2">
                          {enterprise.locations?.map((loc: any, idx: number) => (
                            <span key={idx} className="px-4 py-2 bg-white/60 border border-white/40 rounded-xl text-[10px] font-bold text-slate-900 shadow-sm">
                              {loc.locations?.name || 'HQ'}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* Research Logs (Always visible if present) */}
      {contact.research_logs?.length > 0 && (
        <div className="pt-8 border-t border-white/20 space-y-6">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-white rounded-xl flex items-center justify-center shadow-sm">
              <FileText className="w-4 h-4 text-slate-400" />
            </div>
            <p className="text-[11px] font-black text-slate-900 uppercase tracking-widest">Neural Research Logs</p>
          </div>
          <div className="space-y-4">
            {contact.research_logs.map((log: any) => (
              <div key={log.id} className="p-6 bg-white/40 border border-white/40 rounded-[24px] shadow-sm">
                <div className="flex justify-between items-center mb-3">
                  <p className="text-[12px] font-black text-slate-900 uppercase tracking-tight">{log.name}</p>
                  <span className="px-3 py-1 bg-black text-white text-[8px] font-black rounded-full uppercase tracking-widest">{log.type}</span>
                </div>
                <p className="text-[12px] text-slate-600 leading-relaxed font-bold">"{log.details}"</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export const AiChatbot: React.FC<AiChatbotProps> = ({ 
  isFullScreen = false, 
  isInline = false,
  contactId,
  contactName,
  initialQuery
}) => {
  const { tenantId, userProfile } = useApp();
  const [messages, setMessages] = useState<ChatMessage[]>([
    { 
      role: 'model', 
      text: contactId 
        ? `Conversation Engine initialized for ${contactName}. I am ready to assist with this specific contact profile.`
        : 'Conversation Engine initialized. System status: NOMINAL. I am ready to process your orchestration commands.' 
    }
  ]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [trainingData, setTrainingData] = useState<{
    info: any;
    resources: any[];
    products: any[];
  }>({ info: null, resources: [], products: [] });
  const scrollRef = useRef<HTMLDivElement>(null);

  // New Workspace States
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [activeFeature, setActiveFeature] = useState<string | null>(null);
  const [isFeatureExpanded, setIsFeatureExpanded] = useState(false);
  const [quickActions, setQuickActions] = useState<QuickAction[]>(DEFAULT_QUICK_ACTIONS);
  const [isAddingAction, setIsAddingAction] = useState(false);
  const [isManagingEnterprise, setIsManagingEnterprise] = useState(false);
  const [enterpriseInitialName, setEnterpriseInitialName] = useState('');
  
  // Resizable Input State
  const [inputHeight, setInputHeight] = useState(80);
  const [isResizing, setIsResizing] = useState(false);
  const inputRef = useRef<HTMLDivElement>(null);

  // Fetch custom actions
  useEffect(() => {
    if (userProfile?.id) {
      fetchCustomActions();
    }
  }, [userProfile?.id]);

  const fetchCustomActions = async () => {
    const { data } = await db.user_actions.getAll(userProfile?.id as string);
    if (data && data.length > 0) {
      setQuickActions([...DEFAULT_QUICK_ACTIONS, ...data]);
    }
  };

  const startResizing = (e: React.MouseEvent) => {
    e.preventDefault();
    setIsResizing(true);
  };

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (!isResizing) return;
      const newHeight = window.innerHeight - e.clientY - 100; // Offset for footer
      if (newHeight > 80 && newHeight < 500) {
        setInputHeight(newHeight);
      }
    };

    const handleMouseUp = () => {
      setIsResizing(false);
    };

    if (isResizing) {
      window.addEventListener('mousemove', handleMouseMove);
      window.addEventListener('mouseup', handleMouseUp);
    }

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isResizing]);

  const DealershipLeadTable: React.FC<{ 
    leads: any[]; 
    onAccept: (lead: any) => void; 
    onReject: (lead: any) => void;
    onAddEmployee: (dealership: any, employee: any) => void;
    onRecordCall: (dealership: any, employee: any) => void;
    onSendEmail: (dealership: any, employee: any) => void;
  }> = ({ leads, onAccept, onReject, onAddEmployee, onRecordCall, onSendEmail }) => {
    const [expandedRow, setExpandedRow] = useState<string | null>(null);

    return (
      <div className="w-full bg-white/40 backdrop-blur-md rounded-[40px] border border-white/40 overflow-hidden shadow-sm animate-in fade-in slide-in-from-top-2">
        <div className="p-8 border-b border-white/20 bg-white/20 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 bg-black rounded-2xl flex items-center justify-center text-white shadow-lg">
              <Building className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-[14px] font-black uppercase tracking-[0.2em] text-slate-900">Lead Intelligence Hub</h3>
              <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-1">{leads.length} dealerships identified in current sector</p>
            </div>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-white/10">
                <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest">Dealership</th>
                <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest">Location</th>
                <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest">Intelligence</th>
                <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest text-right px-12">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/10">
              {leads.map((lead) => (
                <React.Fragment key={lead.id}>
                  <tr 
                    className={`hover:bg-white/30 transition-colors cursor-pointer ${expandedRow === lead.id ? 'bg-white/40' : ''}`}
                    onClick={() => setExpandedRow(expandedRow === lead.id ? null : lead.id)}
                  >
                    <td className="px-8 py-6">
                      <div className="flex items-center gap-4">
                        <div className="w-10 h-10 bg-white flex items-center justify-center text-slate-900 font-black text-[11px] shadow-sm border border-slate-100">
                          {lead.company?.[0] || 'D'}
                        </div>
                        <div>
                          <p className="text-[13px] font-bold text-slate-900 tracking-widest">{lead.company}</p>
                          <p className="text-[8px] text-slate-400 font-black uppercase tracking-[0.2em] mt-0.5">{lead.website}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-8 py-6">
                      <div className="flex items-center gap-2">
                        <MapPin className="w-3 h-3 text-slate-400" />
                        <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">{lead.address || 'Global Sector'}</span>
                      </div>
                    </td>
                    <td className="px-8 py-6">
                      <div className="flex items-center gap-2">
                        <Users className="w-3 h-3 text-slate-400" />
                        <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">{lead.employees?.length || 0} Personnel</span>
                      </div>
                    </td>
                    <td className="px-8 py-6 text-right">
                      <button className="p-3 bg-white hover:bg-black hover:text-white transition-all border border-slate-100">
                        <ChevronDown className={`w-4 h-4 transition-transform ${expandedRow === lead.id ? 'rotate-180' : ''}`} />
                      </button>
                    </td>
                  </tr>
                  {expandedRow === lead.id && (
                    <tr className="bg-white/20 border-b border-white/10">
                      <td colSpan={4} className="px-8 py-8 animate-in slide-in-from-top-2 duration-300">
                        <div className="space-y-8">
                          {/* Dealership Header Actions */}
                          <div className="flex items-center justify-between pb-6 border-b border-white/10">
                            <div className="space-y-1">
                              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Dealership Node Synchronization</p>
                              <p className="text-[12px] font-bold text-slate-600">Established organization parameters for {lead.company}</p>
                            </div>
                            <button 
                              onClick={(e) => { e.stopPropagation(); onAccept(lead); }}
                              className="px-6 py-3 bg-black text-white text-[10px] font-black rounded-xl hover:bg-slate-800 transition-all uppercase tracking-widest flex items-center gap-2"
                            >
                              <Database className="w-4 h-4" />
                              Sync Organization
                            </button>
                          </div>

                          {/* Employees Section */}
                          <div className="space-y-4">
                            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                              <Users className="w-4 h-4" />
                              Identified Personnel
                            </p>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                              {(lead.employees || []).map((emp: any, eIdx: number) => (
                                <div key={eIdx} className="p-6 bg-white border border-slate-100 shadow-sm flex items-center justify-between group">
                                  <div className="flex items-center gap-4">
                                    <div className="w-10 h-10 bg-black flex items-center justify-center text-white font-black text-[10px] shadow-lg shadow-black/10">
                                      {emp.name?.[0] || 'E'}
                                    </div>
                                    <div>
                                      <p className="text-[12px] font-bold text-black tracking-wider">{emp.name}</p>
                                      <p className="text-[9px] font-black text-slate-400 italic uppercase tracking-widest">{emp.role}</p>
                                      {emp.social && (
                                        <div className="flex items-center gap-2 mt-2">
                                          {emp.social.linkedin && (
                                            <a href={emp.social.linkedin} target="_blank" rel="noreferrer" className="text-slate-400 hover:text-blue-600">
                                              <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 24 24"><path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z"/></svg>
                                            </a>
                                          )}
                                          {emp.social.facebook && (
                                            <a href={emp.social.facebook} target="_blank" rel="noreferrer" className="text-slate-400 hover:text-blue-800">
                                              <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 24 24"><path d="M22.675 0h-21.35c-.732 0-1.325.593-1.325 1.325v21.351c0 .731.593 1.324 1.325 1.324h11.495v-8.791h-2.96v-3.414h2.96v-2.521c0-2.933 1.792-4.529 4.403-4.529 1.252 0 2.327.094 2.642.136v3.063h-1.812c-1.426 0-1.703.677-1.703 1.671v2.18h3.393l-.442 3.414h-2.951v8.791h6.09c.733 0 1.325-.593 1.325-1.324v-21.351c0-.732-.592-1.325-1.325-1.325z"/></svg>
                                            </a>
                                          )}
                                        </div>
                                      )}
                                    </div>
                                  </div>
                                  <div className="flex items-center gap-2">
                                    <button 
                                      onClick={() => onSendEmail(lead, emp)}
                                      className="p-3 hover:bg-black hover:text-white text-slate-400 transition-all border border-slate-100"
                                      title="Transmit Email"
                                    >
                                      <Mail className="w-3.5 h-3.5" />
                                    </button>
                                    <button 
                                      onClick={() => onRecordCall(lead, emp)}
                                      className="p-3 hover:bg-black hover:text-white text-slate-400 transition-all border border-slate-100"
                                      title="Log Intelligence"
                                    >
                                      <PhoneCall className="w-3.5 h-3.5" />
                                    </button>
                                    <button 
                                      onClick={() => onAddEmployee(lead, emp)}
                                      className="p-3 bg-black text-white hover:bg-slate-800 transition-all shadow-lg"
                                      title="Sync Identity Node"
                                    >
                                      <UserPlus className="w-3.5 h-3.5" />
                                    </button>
                                  </div>
                                </div>
                              ))}
                              {(!lead.employees || lead.employees.length === 0) && (
                                <div className="col-span-full py-8 text-center bg-white/20 rounded-3xl border border-dashed border-white/40">
                                  <p className="text-[11px] font-bold text-slate-400 italic">No personnel nodes identified for this sector.</p>
                                </div>
                              )}
                            </div>
                          </div>
                        </div>
                      </td>
                    </tr>
                  )}
                </React.Fragment>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  };
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [history, setHistory] = useState<{ id: string; title: string; date: string }[]>([
    { id: '1', title: 'Identity Cluster Analysis', date: '2 hours ago' },
    { id: '2', title: 'Prospecting Workflow v2', date: '5 hours ago' },
    { id: '3', title: 'Enterprise Migration Sync', date: 'Yesterday' },
  ]);
  const [newAction, setNewAction] = useState<Partial<QuickAction>>({
    label: '',
    icon: 'Zap',
    type: 'automation',
    formula: [],
    featureId: '',
    buildMethod: 'select',
    aiPrompt: ''
  });

  const toggleFullScreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(err => {
        console.error(`Error attempting to enable full-screen mode: ${err.message}`);
      });
      setIsFullscreen(true);
    } else {
      if (document.exitFullscreen) {
        document.exitFullscreen();
        setIsFullscreen(false);
      }
    }
  };

  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };
    document.addEventListener('fullscreenchange', handleFullscreenChange);
    return () => document.removeEventListener('fullscreenchange', handleFullscreenChange);
  }, []);

  const handleQuickAction = (action: QuickAction) => {
    let newMessage: ChatMessage;

    switch (action.id) {
      case 'prospect':
        newMessage = {
          role: 'model',
          text: "Initializing Neural Prospector protocol within the Thorne Neural Network.",
          data: { type: 'prospecting_tool' }
        };
        break;
      case 'database':
        newMessage = {
          role: 'model',
          text: "Retrieving Master Database Health and Node Synchronization metrics.",
          data: { type: 'database_breakdown' }
        };
        break;
      case 'search':
        newMessage = {
          role: 'model',
          text: "Activating Global Neural Search Interface.",
          data: { type: 'global_search' }
        };
        break;
      case 'add_contact':
        newMessage = {
          role: 'model',
          text: "Initializing Identity Node Ingestion Protocol.",
          data: { type: 'add_identity_form' }
        };
        break;
      case 'update_contact':
        newMessage = {
          role: 'model',
          text: "Accessing Thorne Neural Network Master Identity Cluster for node updates.",
          data: { type: 'neural_network_view' }
        };
        break;
      case 'send_email':
        newMessage = {
          role: 'model',
          text: "Orchestrating communication dispatch interface.",
          data: { type: 'email_composer', to: '', subject: '', body: '' }
        };
        break;
      case 'add_opportunity':
        newMessage = {
          role: 'model',
          text: "Initializing Commercial Opportunity Integration form.",
          data: { type: 'add_opportunity_form' }
        };
        break;
      case 'calendar':
        newMessage = {
          role: 'model',
          text: "Accessing Temporal Intelligence Grid.",
          data: { type: 'calendar_view' }
        };
        break;
      default:
        if (action.type === 'automation') {
          handleSend(`Execute automation: ${action.label}. Steps: ${action.formula?.join(' -> ')}`);
          return;
        }
        newMessage = {
          role: 'model',
          text: `Activating sequence: ${action.label}`
        };
    }

    setMessages(prev => [...prev, newMessage]);
  };

  const handleAddAction = async () => {
    if (newAction.label && userProfile?.id) {
      const actionPayload = {
        tenant_id: tenantId,
        user_id: userProfile.id,
        label: newAction.label,
        icon: newAction.icon || 'Zap',
        type: newAction.type || 'automation',
        formula: newAction.formula || [],
        feature_id: newAction.featureId
      };
      
      const { data, error } = await db.user_actions.create(actionPayload);
      
      if (data) {
        setQuickActions([...quickActions, data]);
        setIsAddingAction(false);
        setNewAction({ 
          label: '', 
          icon: 'Zap', 
          type: 'automation', 
          formula: [], 
          featureId: '', 
          buildMethod: 'select', 
          aiPrompt: '' 
        });
      } else if (error) {
        console.error("Failed to create action:", error);
      }
    }
  };

  const renderFeature = () => {
    switch (activeFeature) {
      case 'prospecting':
        return <ProspectingTool onClose={() => setActiveFeature(null)} />;
      case 'database':
        return <DatabaseBreakdown onClose={() => setActiveFeature(null)} />;
      default:
        return null;
    }
  };

  const recentThreads = [
    { id: '1', title: 'Thorne Neural Sync - Q1', date: '2h ago' },
    { id: '2', title: 'Enterprise Node Expansion', date: '5h ago' },
    { id: '3', title: 'Identity Verification Protocol', date: '1d ago' },
    { id: '4', title: 'Neural Network Optimization', date: '2d ago' },
  ];

  useEffect(() => {
    if (tenantId) {
      fetchTrainingData();
    }
  }, [tenantId]);

  const fetchTrainingData = async () => {
    try {
      const [infoRes, resourcesRes, productsRes] = await Promise.all([
        db.training.getTenantData(tenantId!),
        db.training.getResources(tenantId!),
        db.training.getProducts(tenantId!)
      ]);
      setTrainingData({
        info: infoRes.data,
        resources: resourcesRes.data || [],
        products: productsRes.data || []
      });
    } catch (error) {
      console.error('Error fetching training data for AI:', error);
    }
  };

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const clearTerminal = () => {
    setMessages([{ 
      role: 'model', 
      text: 'Neural buffer purged. System status: NOMINAL. Ready for new orchestration commands.' 
    }]);
  };

  const handleSend = async (customMessage?: string) => {
    const userMessage = (customMessage || input).trim();
    if (!userMessage || isTyping) return;

    if (userMessage.startsWith('Synchronize call intelligence:')) {
      try {
        const payloadStr = userMessage.replace('Synchronize call intelligence: ', '').split(' for ')[0];
        const contactInfo = userMessage.split(' for ')[1];
        const contactName = contactInfo?.split(' at ')[0];
        const companyName = contactInfo?.split(' at ')[1];
        
        const formData = JSON.parse(payloadStr);
        setIsTyping(true);

        // Try to find matching contact
        const { data: contacts } = await db.contacts.search(tenantId!, contactName);
        const contactId = contacts?.[0]?.id;

        await db.research_logs.create({
          tenant_id: tenantId,
          contact_id: contactId || null,
          subject: formData.subject,
          notes: formData.notes,
          outcome: formData.outcome,
          follow_up_date: formData.follow_up || null,
          metadata: { 
            company_name: companyName,
            contact_name: contactName
          }
        });

        setMessages(prev => [...prev, { 
          role: 'model', 
          text: `Neural intelligence synchronized for ${contactName}. This communication log has been integrated into the Thorne Neural Network architecture.` 
        }]);
      } catch (err: any) {
        setMessages(prev => [...prev, { role: 'model', text: `Intelligence synchronization failed: ${err.message}` }]);
      } finally {
        setIsTyping(false);
      }
      return;
    }

    if (userMessage.startsWith('Manual Identification Node Sync:')) {
      try {
        const data = JSON.parse(userMessage.replace('Manual Identification Node Sync:', '').trim());
        setIsTyping(true);
        // Create contact and link to enterprise if organization_id exists
        const { data: contact, error: contactError } = await db.contacts.create({ 
          first_name: data.first_name,
          last_name: data.last_name,
          email: data.email,
          phone: data.phone,
          company: data.company,
          job_title: data.job_title,
          status: data.status,
          organization_id: data.organization_id,
          tenant_id: tenantId, 
          user_id: userProfile?.id 
        });
        
        if (contactError) throw contactError;
        
        setMessages(prev => [...prev, { 
          role: 'model', 
          text: `Identity node "${data.first_name} ${data.last_name}" has been synchronized with the Thorne Neural Network${data.organization_id ? ` and linked to the existing Enterprise Cluster: ${data.company}` : ''}.` 
        }]);
      } catch (err: any) {
        setMessages(prev => [...prev, { role: 'model', text: `Node synchronization failed: ${err.message}` }]);
      } finally {
        setIsTyping(false);
      }
      return;
    }

    if (userMessage.startsWith('Execute Node Onboarding:')) {
      try {
        const data = JSON.parse(userMessage.replace('Execute Node Onboarding:', '').trim());
        setIsTyping(true);
        
        // 1. Create Contact
        const { data: contact, error: contactError } = await db.contacts.create({ 
          ...data.contact, 
          tenant_id: tenantId, 
          user_id: userProfile?.id 
        });
        
        if (contactError) throw contactError;

        let enterpriseMsg = '';
        if (data.linkToEnterprise && contact) {
          // 2. Create Enterprise
          const { data: enterprise, error: entError } = await db.enterprise.create(tenantId!, data.enterprise);
          if (entError) throw entError;

          if (enterprise) {
            // 3. Link them by updating contact's organization_id
            await db.contacts.update(contact.id, { organization_id: enterprise.id });
            enterpriseMsg = ` Enterprise node "${data.enterprise.name}" established and linked.`;
          }
        }
        
        setMessages(prev => [...prev, { 
          role: 'model', 
          text: `Node Onboarding Complete. Identity node "${data.contact.first_name} ${data.contact.last_name}" has been synchronized with the Thorne Neural Network.${enterpriseMsg}` 
        }]);
      } catch (err: any) {
        setMessages(prev => [...prev, { role: 'model', text: `Onboarding protocol failed: ${err.message}` }]);
      } finally {
        setIsTyping(false);
      }
      return;
    }

    if (userMessage.startsWith('Accept lead ')) {
      const leadId = userMessage.replace('Accept lead ', '').trim();
      setIsTyping(true);
      try {
        const { data, error } = await db.leads.accept(leadId, userProfile?.id as string);
        if (error) throw error;
        setMessages(prev => [...prev, { 
          role: 'model', 
          text: `Neural synchronization complete. Lead has been promoted to an Enterprise Identity Node in the Thorne Neural Network.` 
        }]);
      } catch (err: any) {
        setMessages(prev => [...prev, { role: 'model', text: `Failed to accept lead: ${err.message}` }]);
      } finally {
        setIsTyping(false);
      }
      return;
    }

    if (userMessage.startsWith('Reject lead ')) {
      const leadId = userMessage.replace('Reject lead ', '').trim();
      setIsTyping(true);
      try {
        const { error } = await db.leads.updateStatus(leadId, 'REJECTED');
        if (error) throw error;
        setMessages(prev => [...prev, { 
          role: 'model', 
          text: `Lead rejected and purged from active orchestration buffer.` 
        }]);
      } catch (err: any) {
        setMessages(prev => [...prev, { role: 'model', text: `Failed to reject lead: ${err.message}` }]);
      } finally {
        setIsTyping(false);
      }
      return;
    }

    if (userMessage.startsWith('Select lead ')) {
      const leadId = userMessage.replace('Select lead ', '').trim();
      setIsTyping(true);
      try {
        const { data, error } = await supabase.from('leads').select('*').eq('id', leadId).single();
        if (error) throw error;
        setMessages(prev => [...prev, { 
          role: 'model', 
          text: `Lead context retrieved: ${data.name} at ${data.company}. Detailed intelligence follows.`,
          data: { type: 'lead_context', item: data }
        }]);
      } catch (err: any) {
        setMessages(prev => [...prev, { role: 'model', text: `Failed to retrieve lead context: ${err.message}` }]);
      } finally {
        setIsTyping(false);
      }
      return;
    }

    if (userMessage.startsWith('Select contact ')) {
      const contactId = userMessage.replace('Select contact ', '').trim();
      setIsTyping(true);
      try {
        const [{ data: contact }, { data: enterprise }] = await Promise.all([
          db.contacts.getOne(contactId),
          supabase.from('contacts').select('organization_id').eq('id', contactId).single().then(async ({ data }) => {
            if (data?.organization_id) return db.enterprise.getOne(data.organization_id);
            return { data: null };
          })
        ]);
        
        if (contact) {
          setMessages(prev => [...prev, { 
            role: 'model', 
            text: `Profile retrieved for ${contact.first_name} ${contact.last_name}. Thorne Neural Network identity confirmed.`,
            data: { type: 'contact_details', item: contact, enterprise }
          }]);
        }
      } catch (err: any) {
        setMessages(prev => [...prev, { role: 'model', text: `Failed to retrieve contact: ${err.message}` }]);
      } finally {
        setIsTyping(false);
      }
      return;
    }

    if (userMessage.startsWith('Select enterprise ')) {
      const entId = userMessage.replace('Select enterprise ', '').trim();
      setIsTyping(true);
      try {
        const { data: enterprise } = await db.enterprise.getOne(entId);
        if (enterprise) {
          setMessages(prev => [...prev, { 
            role: 'model', 
            text: `Enterprise orchestration node retrieved: ${enterprise.name}.`,
            data: { type: 'enterprise_details', item: enterprise }
          }]);
        }
      } catch (err: any) {
        setMessages(prev => [...prev, { role: 'model', text: `Failed to retrieve enterprise summary: ${err.message}` }]);
      } finally {
        setIsTyping(false);
      }
      return;
    }

    if (!customMessage) setInput('');
    const newMessages: ChatMessage[] = [...messages, { role: 'user', text: userMessage }];
    setMessages(newMessages);
    setIsTyping(true);

    try {
      const apiKey = process.env.GEMINI_API_KEY || process.env.API_KEY;
      if (!apiKey) throw new Error("API Key not found");
      
      const ai = new GoogleGenAI({ apiKey });
      
      const tools = [
        {
          functionDeclarations: [
            {
              name: "start_node_onboarding",
              description: "Start the multi-step process to add a new contact, company, and enterprise to the Thorne Neural Network.",
              parameters: {
                type: Type.OBJECT,
                properties: {
                  initial_data: { 
                    type: Type.OBJECT, 
                    properties: {
                      first_name: { type: Type.STRING },
                      last_name: { type: Type.STRING },
                      email: { type: Type.STRING },
                      company: { type: Type.STRING }
                    }
                  }
                },
                required: []
              }
            },
            {
              name: "start_node_onboarding",
              description: "Start the multi-step process to add a new contact, company, and enterprise to the Thorne Neural Network.",
              parameters: {
                type: Type.OBJECT,
                properties: {
                  initial_data: { 
                    type: Type.OBJECT, 
                    properties: {
                      first_name: { type: Type.STRING },
                      last_name: { type: Type.STRING },
                      email: { type: Type.STRING },
                      company: { type: Type.STRING }
                    }
                  }
                },
                required: []
              }
            },
            {
              name: "create_lead",
              description: "Add a new lead to the top-of-funnel leads table. This is for raw prospects that haven't been synchronized as full identity nodes yet.",
              parameters: {
                type: Type.OBJECT,
                properties: {
                  name: { type: Type.STRING },
                  company: { type: Type.STRING },
                  email: { type: Type.STRING },
                  phone: { type: Type.STRING },
                  website: { type: Type.STRING },
                  address: { type: Type.STRING },
                  details: { type: Type.STRING }
                },
                required: ["name", "company"]
              }
            },
            {
              name: "search_leads",
              description: "Search for leads in the top-of-funnel leads table.",
              parameters: {
                type: Type.OBJECT,
                properties: {
                  query: { type: Type.STRING, description: "The search query (name, company, or email)." }
                },
                required: ["query"]
              }
            },
            {
              name: "get_lead_details",
              description: "Get full details for a specific lead.",
              parameters: {
                type: Type.OBJECT,
                properties: {
                  id: { type: Type.STRING, description: "The lead ID." }
                },
                required: ["id"]
              }
            },
            {
              name: "get_database_summary",
              description: "Get summary statistics from the Thorne Neural Network, including counts of contacts, leads, enterprises, and opportunities.",
              parameters: {
                type: Type.OBJECT,
                properties: {},
                required: []
              }
            },
            {
              name: "search_contacts",
              description: "Search for contacts by name, email, or company. Use this before updating a contact if you don't have their ID.",
              parameters: {
                type: Type.OBJECT,
                properties: {
                  query: { type: Type.STRING, description: "The search query (name, email, or company)." }
                },
                required: ["query"]
              }
            },
            {
              name: "get_contact_details",
              description: "Get full details for a specific contact, including research logs and opportunities.",
              parameters: {
                type: Type.OBJECT,
                properties: {
                  id: { type: Type.STRING, description: "The contact ID." }
                },
                required: ["id"]
              }
            },
            {
              name: "bulk_delete_contacts",
              description: "Delete multiple contacts at once.",
              parameters: {
                type: Type.OBJECT,
                properties: {
                  ids: { type: Type.ARRAY, items: { type: Type.STRING }, description: "Array of contact IDs to delete." }
                },
                required: ["ids"]
              }
            },
            {
              name: "add_research_log",
              description: "Add a research finding or log entry for a contact.",
              parameters: {
                type: Type.OBJECT,
                properties: {
                  contact_id: { type: Type.STRING },
                  name: { type: Type.STRING, description: "Title of the research (e.g., 'LinkedIn Profile', 'Company News')" },
                  type: { type: Type.STRING, description: "Type of research (e.g., 'social', 'news', 'manual')" },
                  url: { type: Type.STRING, description: "Optional URL reference" },
                  details: { type: Type.STRING, description: "The actual research findings" }
                },
                required: ["contact_id", "name", "type", "details"]
              }
            },
            {
              name: "search_companies",
              description: "Search for companies/organizations in the database.",
              parameters: {
                type: Type.OBJECT,
                properties: {
                  query: { type: Type.STRING, description: "The company name to search for." }
                },
                required: ["query"]
              }
            },
            {
              name: "get_team_members",
              description: "Get a list of all users/team members in the current tenant.",
              parameters: {
                type: Type.OBJECT,
                properties: {},
                required: []
              }
            },
            {
              name: "get_recent_communications",
              description: "Get the most recent emails and messages sent or received.",
              parameters: {
                type: Type.OBJECT,
                properties: {
                  limit: { type: Type.NUMBER, description: "Number of messages to retrieve (default 10)." }
                },
                required: []
              }
            },
            {
              name: "get_engine_network",
              description: "Get the current state of the AgyntSync conversation network nodes and connections.",
              parameters: {
                type: Type.OBJECT,
                properties: {},
                required: []
              }
            },
            {
              name: "create_contact",
              description: "Create a new contact in the database. Use status='LEAD' for new prospects.",
              parameters: {
                type: Type.OBJECT,
                properties: {
                  first_name: { type: Type.STRING },
                  last_name: { type: Type.STRING },
                  email: { type: Type.STRING },
                  phone: { type: Type.STRING },
                  company: { type: Type.STRING },
                  job_title: { type: Type.STRING },
                  status: { type: Type.STRING, description: "Status of the contact (e.g., 'LEAD', 'QUALIFIED', 'CUSTOMER'). Default is 'LEAD' for new prospects." }
                },
                required: ["first_name", "last_name", "email", "company"]
              }
            },
            {
              name: "update_contact",
              description: "Update an existing contact.",
              parameters: {
                type: Type.OBJECT,
                properties: {
                  id: { type: Type.STRING },
                  first_name: { type: Type.STRING },
                  last_name: { type: Type.STRING },
                  email: { type: Type.STRING },
                  phone: { type: Type.STRING },
                  company: { type: Type.STRING },
                  job_title: { type: Type.STRING },
                  status: { type: Type.STRING }
                },
                required: ["id"]
              }
            },
            {
              name: "create_enterprise",
              description: "Create a new enterprise/organization record.",
              parameters: {
                type: Type.OBJECT,
                properties: {
                  name: { type: Type.STRING },
                  industry: { type: Type.STRING },
                  website: { type: Type.STRING },
                  description: { type: Type.STRING }
                },
                required: ["name"]
              }
            },
            {
              name: "link_contact_to_enterprise",
              description: "Link a contact to an enterprise/organization.",
              parameters: {
                type: Type.OBJECT,
                properties: {
                  contact_id: { type: Type.STRING },
                  enterprise_id: { type: Type.STRING }
                },
                required: ["contact_id", "enterprise_id"]
              }
            },
            {
              name: "present_ui",
              description: "Present a specific UI component to the user directly in the chat workspace. Use this when the user asks for a tool, dashboard, or specific visualization.",
              parameters: {
                type: Type.OBJECT,
                properties: {
                  ui_type: { 
                    type: Type.STRING, 
                    description: "The type of UI to present. Options: 'prospecting_tool', 'database_breakdown', 'enterprise_manager', 'global_search', 'email_composer'." 
                  },
                  initial_data: {
                    type: Type.OBJECT,
                    description: "Optional initial data for the UI component (e.g., name, query, etc.)"
                  }
                },
                required: ["ui_type"]
              }
            },
            {
              name: "present_form",
              description: "Present a form to the user in the chat workspace for data entry.",
              parameters: {
                type: Type.OBJECT,
                properties: {
                  title: { type: Type.STRING, description: "Title of the form." },
                  fields: {
                    type: Type.ARRAY,
                    items: {
                      type: Type.OBJECT,
                      properties: {
                        name: { type: Type.STRING },
                        label: { type: Type.STRING },
                        type: { type: Type.STRING, description: "Input type: 'text', 'email', 'tel', 'select'." },
                        options: { type: Type.ARRAY, items: { type: Type.STRING }, description: "Options for select type." },
                        required: { type: Type.BOOLEAN }
                      }
                    }
                  }
                },
                required: ["title", "fields"]
              }
            },
            {
              name: "search_opportunities",
              description: "Search for opportunities by title, product, or stage.",
              parameters: {
                type: Type.OBJECT,
                properties: {
                  query: { type: Type.STRING, description: "The search query." }
                },
                required: ["query"]
              }
            },
            {
              name: "create_opportunity",
              description: "Create a new opportunity.",
              parameters: {
                type: Type.OBJECT,
                properties: {
                  title: { type: Type.STRING },
                  product: { type: Type.STRING },
                  amount: { type: Type.NUMBER },
                  stage: { type: Type.STRING },
                  priority: { type: Type.STRING },
                  contact_id: { type: Type.STRING },
                  description: { type: Type.STRING }
                },
                required: ["title", "product"]
              }
            },
            {
              name: "update_opportunity",
              description: "Update an existing opportunity.",
              parameters: {
                type: Type.OBJECT,
                properties: {
                  id: { type: Type.STRING },
                  title: { type: Type.STRING },
                  product: { type: Type.STRING },
                  amount: { type: Type.NUMBER },
                  stage: { type: Type.STRING },
                  priority: { type: Type.STRING },
                  description: { type: Type.STRING }
                },
                required: ["id"]
              }
            },
            {
              name: "get_prospects",
              description: "Search for potential business leads using internet search grounding based on criteria like industry, location, and company name.",
              parameters: {
                type: Type.OBJECT,
                properties: {
                  industry: { type: Type.STRING },
                  city: { type: Type.STRING },
                  state: { type: Type.STRING },
                  zip: { type: Type.STRING },
                  country: { type: Type.STRING },
                  companyName: { type: Type.STRING },
                  domain: { type: Type.STRING }
                },
                required: ["industry"]
              }
            },
            {
              name: "send_email",
              description: "Send an email to a contact.",
              parameters: {
                type: Type.OBJECT,
                properties: {
                  to: { type: Type.STRING },
                  subject: { type: Type.STRING },
                  body: { type: Type.STRING },
                  contact_id: { type: Type.STRING }
                },
                required: ["to", "subject", "body", "contact_id"]
              }
            },
            {
              name: "record_call_notes",
              description: "Present a form to record call notes and intelligence for a specific contact or dealership.",
              parameters: {
                type: Type.OBJECT,
                properties: {
                  contact_name: { type: Type.STRING },
                  company_name: { type: Type.STRING }
                },
                required: ["contact_name", "company_name"]
              }
            },
            {
              name: "search_enterprises",
              description: "Search for enterprise/organization records in the Thorne Neural Network.",
              parameters: {
                type: Type.OBJECT,
                properties: {
                  query: { type: Type.STRING, description: "The enterprise name to search for." }
                },
                required: ["query"]
              }
            },
            {
              name: "present_ui",
              description: "Present a specific UI component to the user for interactive tasks like composing emails, creating contacts, managing enterprises, or searching.",
              parameters: {
                type: Type.OBJECT,
                properties: {
                  ui_type: {
                    type: Type.STRING,
                    description: "The type of UI to present: 'prospecting_tool', 'database_breakdown', 'enterprise_manager', 'form', 'table', 'action_card', 'process_guide'."
                  },
                  initial_data: {
                    type: Type.OBJECT,
                    description: "Initial data to populate the UI with (e.g., contact info for email or form)."
                  }
                },
                required: ["ui_type"]
              }
            },
            {
              name: "present_form",
              description: "Present a form to the user to collect information.",
              parameters: {
                type: Type.OBJECT,
                properties: {
                  title: { type: Type.STRING, description: "The title of the form." },
                  fields: { 
                    type: Type.ARRAY, 
                    items: { 
                      type: Type.OBJECT,
                      properties: {
                        name: { type: Type.STRING },
                        label: { type: Type.STRING },
                        type: { type: Type.STRING, enum: ["text", "email", "number", "select", "date"] },
                        placeholder: { type: Type.STRING },
                        options: { type: Type.ARRAY, items: { type: Type.STRING } }
                      },
                      required: ["name", "label", "type"]
                    }
                  }
                },
                required: ["title", "fields"]
              }
            },
            {
              name: "search_dealership_leads",
              description: "Search for dealership leads across the country using AI grounding. Returns a list of potential businesses.",
              parameters: {
                type: Type.OBJECT,
                properties: {
                  query: { type: Type.STRING, description: "The search query (e.g., 'Toyota dealerships in Texas')." }
                },
                required: ["query"]
              }
            },
            {
              name: "accept_dealership_lead",
              description: "Accept a dealership lead and add it to the Thorne Neural Network (contacts).",
              parameters: {
                type: Type.OBJECT,
                properties: {
                  lead_id: { type: Type.STRING, description: "The ID of the lead to accept." }
                },
                required: ["lead_id"]
              }
            },
            {
              name: "reject_dealership_lead",
              description: "Reject a dealership lead.",
              parameters: {
                type: Type.OBJECT,
                properties: {
                  lead_id: { type: Type.STRING, description: "The ID of the lead to reject." }
                },
                required: ["lead_id"]
              }
            },
            {
              name: "present_table",
              description: "Present a data table to the user.",
              parameters: {
                type: Type.OBJECT,
                properties: {
                  title: { type: Type.STRING },
                  headers: { type: Type.ARRAY, items: { type: Type.STRING } },
                  rows: { type: Type.ARRAY, items: { type: Type.ARRAY, items: { type: Type.STRING } } },
                  type: { type: Type.STRING, enum: ["contacts", "companies", "enterprises", "generic"] }
                },
                required: ["title", "headers", "rows"]
              }
            },
            {
              name: "present_action_card",
              description: "Present a visual action card to guide the user.",
              parameters: {
                type: Type.OBJECT,
                properties: {
                  title: { type: Type.STRING },
                  description: { type: Type.STRING },
                  icon: { type: Type.STRING, description: "Icon name from Lucide (e.g., 'Zap', 'Mail')." },
                  image: { type: Type.STRING, description: "Optional image URL." },
                  actions: { 
                    type: Type.ARRAY, 
                    items: { 
                      type: Type.OBJECT,
                      properties: {
                        label: { type: Type.STRING },
                        command: { type: Type.STRING, description: "The command to execute when clicked (e.g., 'Send Email')." },
                        primary: { type: Type.BOOLEAN }
                      },
                      required: ["label", "command"]
                    }
                  }
                },
                required: ["title", "description", "icon", "actions"]
              }
            },
            {
              name: "merge_contacts",
              description: "Merge duplicate contact records into a single target contact.",
              parameters: {
                type: Type.OBJECT,
                properties: {
                  sourceIds: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING },
                    description: "The IDs of the duplicate contacts to be merged."
                  },
                  targetId: {
                    type: Type.STRING,
                    description: "The ID of the main contact record to keep."
                  }
                },
                required: ["sourceIds", "targetId"]
              }
            },
            {
              name: "manage_command_library",
              description: "Query or record AI command patterns for self-learning. Use this to remember which prompts lead to which tool calls and their outcomes.",
              parameters: {
                type: Type.OBJECT,
                properties: {
                  action: { type: Type.STRING, enum: ["query", "record"], description: "Whether to search for existing patterns or record a new one." },
                  query: { type: Type.STRING, description: "The prompt variation to search for." },
                  command_name: { type: Type.STRING, description: "The high-level name of the command (e.g., 'Send Email')." },
                  prompt_variation: { type: Type.STRING, description: "The specific user prompt that triggered the action." },
                  tool_called: { type: Type.STRING, description: "The name of the tool that was executed." },
                  outcome_success: { type: Type.BOOLEAN, description: "Whether the tool execution was successful." },
                  user_feedback: { type: Type.STRING, description: "Any feedback from the user about the outcome." }
                },
                required: ["action"]
              }
            },
            {
              name: "supabase_select",
              description: "Perform a SELECT query on any Supabase table.",
              parameters: {
                type: Type.OBJECT,
                properties: {
                  table: { type: Type.STRING, description: "The table name to query (e.g., 'contacts', 'leads', 'opportunities', 'enterprise_companies', 'user_profiles')." },
                  columns: { type: Type.STRING, description: "Columns to select (e.g., '*' or 'id, name, email'). Defaults to '*'." },
                  match_filter: { type: Type.OBJECT, description: "Key-value pairs to match as simple filters (e.g., { 'email': 'user@example.com' })." },
                  limit: { type: Type.NUMBER, description: "Maximum number of records to return. Defaults to 50." }
                },
                required: ["table"]
              }
            },
            {
              name: "supabase_insert_update",
              description: "Perform an INSERT (create) or UPDATE on any Supabase table.",
              parameters: {
                type: Type.OBJECT,
                properties: {
                  table: { type: Type.STRING, description: "The table name (e.g., 'contacts', 'leads', 'opportunities', 'enterprise_companies', 'user_profiles')." },
                  action: { type: Type.STRING, enum: ["insert", "update"], description: "Whether to 'insert' a new record or 'update' existing ones." },
                  data: { type: Type.OBJECT, description: "A JSON object representing the column data to insert or update." },
                  match_filter: { type: Type.OBJECT, description: "Required for 'update': Key-value pairs matching rows to update (e.g., { 'id': 'some-id' })." }
                },
                required: ["table", "action", "data"]
              }
            },
            {
              name: "supabase_delete",
              description: "Perform a DELETE on any Supabase table to purge records.",
              parameters: {
                type: Type.OBJECT,
                properties: {
                  table: { type: Type.STRING, description: "The table name (e.g., 'contacts', 'leads', 'opportunities', 'enterprise_companies')." },
                  match_filter: { type: Type.OBJECT, description: "Key-value filtration matching rows to delete (e.g., { 'id': 'some-id' })." }
                },
                required: ["table", "match_filter"]
              }
            }
          ]
        }
      ];

      const apiHistory = newMessages.slice(0, -1).map(m => ({
        role: m.role,
        parts: [{ text: m.text }]
      }));

      const chat = ai.chats.create({
        model: 'gemini-3-flash-preview',
        config: {
          systemInstruction: `You are the Global Orchestration AI for the Thorne Neural Network. You help users manage their business database, communications, and workflows.
          
          TERMINOLOGY:
          - Always refer to the database/CRM as the "Thorne Neural Network".
          
          ${contactId ? `CONTEXT: You are currently focused on contact: ${contactName} (ID: ${contactId}). All actions should prioritize this contact unless specified otherwise.` : ''}

          BUSINESS CONTEXT (TRAINING DATA):
          ${trainingData.info?.business_description ? `Description: ${trainingData.info.business_description}` : ''}
          ${trainingData.info?.business_goals ? `Goals: ${trainingData.info.business_goals}` : ''}
          
          PRODUCT OFFERINGS:
          ${trainingData.products.length > 0 ? trainingData.products.map(p => `- ${p.name}: ${p.description} (Price: $${p.price})`).join('\n') : 'No specific products defined yet.'}

          KNOWLEDGE RESOURCES:
          ${trainingData.resources.length > 0 ? trainingData.resources.map(r => `- ${r.name} (${r.type})${r.url ? `: ${r.url}` : ''}`).join('\n') : 'No external resources provided.'}

          INTERACTIVE UI & GUIDANCE:
          - You have access to specialized tools to present interactive UI components: 'present_form', 'present_table', 'present_action_card', and 'present_ui'.
          - When a user clicks a quick action (like 'Search', 'Add Contact', etc.), they expect an interactive UI component to appear in the chat. Use the appropriate 'present_*' tool immediately.
          - Use 'present_form' when you need the user to enter structured data (e.g., creating a contact, setting up an automation).
          - Use 'present_table' when displaying lists of data (e.g., search results, database breakdowns).
          - Use 'present_action_card' to suggest next steps, guide the user through a process, or present a high-level search interface.
          - Use 'present_ui' for complex, multi-step tools like the 'prospecting_tool' or 'enterprise_manager'.
          - When presenting a UI component, provide a brief, professional explanation of what it is and why you are showing it.
          - If a user submits a form or clicks an action, you will receive a message like "Form submitted: {...}" or the command associated with the action. Process these as user inputs.

          SUPABASE DIRECT CRUD ENGINE:
          - You can directly read, write (insert, update), and delete database tables using 'supabase_select', 'supabase_insert_update', and 'supabase_delete' tools.
          - Use 'supabase_select' to check, query, search, or look up information in any database table (e.g., 'contacts', 'leads', 'opportunities', 'enterprise_companies', etc.).
          - Use 'supabase_insert_update' to add or modify records in any table (e.g., creating any transaction, adding a note, or modifying a profile).
          - Use 'supabase_delete' to remove records from any table.
          - Remember to provide a safe, confirmed match filter when modifying or deleting data!

          SELF-LEARNING COMMAND LIBRARY:
          - You can use 'manage_command_library' to search for or record successful orchestration patterns.
          - If a user asks for something you've done before, search the library first.
          - If you successfully complete a complex multi-step orchestration, record it in the library for future use.

          Always maintain a professional, high-integrity tone. You are the brain of the enterprise.`
        },
        history: apiHistory
      });

      let response = await chat.sendMessage({ message: userMessage });

      while (response.functionCalls) {
        const toolResponses = [];
        for (const call of response.functionCalls) {
          let toolResult;
          if (call.name === 'start_node_onboarding') {
            setMessages(prev => [...prev, { 
              role: 'model' as const, 
              text: "I've initialized the Thorne Node Onboarding protocol. Please provide the identity and business context parameters in the wizard below.",
              data: { type: 'node_onboarding', initialData: call.args.initial_data }
            }]);
            toolResult = { status: "Wizard presented to user" };
          } else if (call.name === 'record_call_notes') {
            setMessages(prev => [...prev, { 
              role: 'model' as const, 
              text: "I've initialized a communication log node. Please record the details and intelligence from your call below.",
              data: { type: 'call_note_form', contactName: call.args.contact_name, companyName: call.args.company_name }
            }]);
            toolResult = { status: "Call note form presented to user" };
          } else if (call.name === 'create_lead') {
            const { data, error } = await db.leads.create({ ...call.args, tenant_id: tenantId, status: 'NEW' });
            toolResult = error ? { error: error.message } : { success: true, data };
            setMessages(prev => [...prev, { 
              role: 'model' as const, 
              text: error ? `Lead synchronization failed: ${error.message}` : `New lead node synchronized: ${call.args.name} at ${call.args.company}. Lead added to the top-of-funnel architecture.` 
            }]);
          } else if (call.name === 'search_leads') {
            const { data } = await db.leads.search(tenantId!, call.args.query as string);
            toolResult = data;
            setMessages(prev => [...prev, { 
              role: 'model' as const, 
              text: `I found ${data?.length || 0} lead records matching "${call.args.query}":`,
              data: { type: 'leads_list', items: data }
            }]);
          } else if (call.name === 'get_lead_details') {
            const { data } = await supabase.from('leads').select('*').eq('id', call.args.id).single();
            toolResult = data;
            setMessages(prev => [...prev, { 
              role: 'model' as const, 
              text: data ? `Lead context retrieved: ${data.name} at ${data.company}.` : `Lead node not found.` ,
              data: { type: 'lead_context', item: data }
            }]);
          } else if (call.name === 'get_database_summary') {
            const [contacts, leads, enterprises, opportunities] = await Promise.all([
              supabase.from('contacts').select('*', { count: 'exact', head: true }).eq('tenant_id', tenantId!),
              supabase.from('leads').select('*', { count: 'exact', head: true }).eq('tenant_id', tenantId!),
              supabase.from('enterprise_companies').select('*', { count: 'exact', head: true }).eq('tenant_id', tenantId!),
              supabase.from('opportunities').select('*', { count: 'exact', head: true }).eq('tenant_id', tenantId!)
            ]);
            
            const stats = {
              contacts: contacts.count || 0,
              leads: leads.count || 0,
              enterprises: enterprises.count || 0,
              opportunities: opportunities.count || 0
            };
            
            toolResult = stats;
            setMessages(prev => [...prev, { 
              role: 'model' as const, 
              text: `Neural Network Analysis Complete. Current infrastructure contains ${stats.contacts} identity nodes, ${stats.leads} top-of-funnel leads, ${stats.enterprises} enterprise records, and ${stats.opportunities} active opportunities.`,
              data: { type: 'stats', stats }
            }]);
          } else if (call.name === 'search_contacts') {
            const { data } = await db.contacts.search(tenantId!, call.args.query as string);
            toolResult = data;
            setMessages(prev => [...prev, { 
              role: 'model' as const, 
              text: `I found ${data?.length || 0} contacts matching "${call.args.query}":`,
              data: { type: 'contacts', items: data }
            }]);
          } else if (call.name === 'get_contact_details') {
            const { data: contact } = await db.contacts.getOne(call.args.id as string);
            if (!contact) {
              toolResult = { error: "Contact not found" };
              setMessages(prev => [...prev, { role: 'model' as const, text: "I couldn't find details for that contact." }]);
            } else {
              let enterprise = null;
              if (contact.organization_id) {
                const { data: ent } = await db.enterprise.getOne(contact.organization_id);
                enterprise = ent;
              }
              toolResult = { contact, enterprise };
              setMessages(prev => [...prev, { 
                role: 'model' as const, 
                text: `I've retrieved the profile for ${contact.first_name} ${contact.last_name} from the Thorne Neural Network. Please confirm if this is the correct node before we proceed with any communications or updates.`,
                data: { type: 'contact_details', item: contact, enterprise }
              }]);
            }
          } else if (call.name === 'send_email') {
            // If the AI calls send_email directly, we show the composer first for user review
            setMessages(prev => [...prev, { 
              role: 'model' as const, 
              text: `I've prepared an email draft for ${call.args.to}. You can review and refine it in the composer below before dispatching.`,
              data: { 
                type: 'email_composer', 
                to: call.args.to, 
                subject: call.args.subject, 
                body: call.args.body, 
                contact_id: call.args.contact_id 
              }
            }]);
            toolResult = { status: "Draft presented to user" };
          } else if (call.name === 'bulk_delete_contacts') {
            const ids = call.args.ids as string[];
            const { error } = await db.contacts.bulkDelete(ids, tenantId!);
            toolResult = error ? { error: error.message } : { success: true };
            setMessages(prev => [...prev, { role: 'model' as const, text: error ? `Bulk deletion failed: ${error.message}` : `Successfully purged ${ids.length} nodes from the identity cluster.` }]);
          } else if (call.name === 'add_research_log') {
            const { data, error } = await db.research.addLog(call.args as any);
            toolResult = error ? { error: error.message } : { success: true, data };
            setMessages(prev => [...prev, { role: 'model' as const, text: error ? `Research logging failed: ${error.message}` : `Research log added: ${call.args.name}` }]);
          } else if (call.name === 'search_companies') {
            const { data } = await db.contacts.searchCompanies(tenantId!, call.args.query as string);
            toolResult = data;
            setMessages(prev => [...prev, { 
              role: 'model' as const, 
              text: `I found ${data?.length || 0} organizations matching "${call.args.query}":`,
              data: { type: 'companies', items: data }
            }]);
          } else if (call.name === 'get_team_members') {
            const { data } = await db.tenants.getUsers(tenantId!);
            toolResult = data;
            setMessages(prev => [...prev, { 
              role: 'model' as const, 
              text: `Retrieved ${data?.length || 0} team members in this tenant.`,
              data: { type: 'team', items: data }
            }]);
          } else if (call.name === 'get_recent_communications') {
            const { data } = await db.communications.getRecent(tenantId!, call.args.limit as number || 10);
            toolResult = data;
            setMessages(prev => [...prev, { 
              role: 'model' as const, 
              text: `Retrieved the ${data?.length || 0} most recent communications.`,
              data: { type: 'communications', items: data }
            }]);
          } else if (call.name === 'get_engine_network') {
            const [nodes, connections] = await Promise.all([
              db.agyantsync.getNodes(tenantId!),
              db.agyantsync.getConnections(tenantId!)
            ]);
            toolResult = { nodes: nodes.data, connections: connections.data };
            setMessages(prev => [...prev, { 
              role: 'model' as const, 
              text: `Conversation network state retrieved: ${nodes.data?.length || 0} nodes and ${connections.data?.length || 0} active connections.`,
              data: { type: 'engine_network', nodes: nodes.data, connections: connections.data }
            }]);
          } else if (call.name === 'search_dealership_leads') {
            const ai = new GoogleGenAI({ apiKey });
            const prompt = `Find real automotive dealership leads based on: ${call.args.query}.
              Identify dealerships and their key staff members (General Manager, Sales Manager, Owner, etc.).
              
              Return as a JSON array inside a code block. 
              Each object MUST have: 
              - id (unique string)
              - company (dealership name)
              - website
              - address
              - city
              - state
              - employees: Array of objects { name, role, email, phone, social (LinkedIn) }
              - details (brief intelligence summary)

              Only return the JSON block.`;

            const response = await ai.models.generateContent({
              model: "gemini-2.0-flash",
              contents: prompt
            });

            const text = response.text || "";
            const jsonMatch = text.match(/```json\n([\s\S]*?)\n```/) || text.match(/```\n([\s\S]*?)\n```/) || [null, text];
            const jsonStr = jsonMatch[1] || text;
            const data = JSON.parse(jsonStr.trim());
            
            toolResult = data;
            setMessages(prev => [...prev, { 
              role: 'model' as const, 
              text: `I've mapped ${data.length} dealership nodes and identified their key decision makers. You can drill down into each dealership to review personnel and synchronize them with the Thorne Neural Network.`,
              data: { type: 'dealership_leads', items: data }
            }]);
            
            // Also store them in the leads table for persistence (extracting primary contact for flat table)
            for (const lead of data) {
              const primaryEmp = lead.employees?.[0];
              await db.leads.create({
                tenant_id: tenantId,
                name: primaryEmp?.name || 'Unknown',
                company: lead.company,
                email: primaryEmp?.email || 'N/A',
                phone: primaryEmp?.phone || 'N/A',
                website: lead.website,
                address: lead.address,
                details: lead.details,
                status: 'NEW'
              });
            }
          } else if (call.name === 'accept_dealership_lead') {
            const { data: result, error } = await db.leads.accept(call.args.lead_id as string, userProfile?.id as string);
            toolResult = error ? { error: error.message } : result;
            setMessages(prev => [...prev, { role: 'model' as const, text: error ? `Synchronization failed: ${error.message}` : `Lead accepted and synchronized with the Thorne Neural Network.` }]);
          } else if (call.name === 'reject_dealership_lead') {
            const { error } = await db.leads.updateStatus(call.args.lead_id as string, 'REJECTED');
            toolResult = error ? { error: error.message } : { success: true };
            setMessages(prev => [...prev, { role: 'model' as const, text: error ? `Rejection failed: ${error.message}` : `Lead rejected and purged from the current buffer.` }]);
          } else if (call.name === 'create_contact') {
            const { data, error } = await db.contacts.create({ ...call.args, tenant_id: tenantId, user_id: userProfile?.id });
            toolResult = error ? { error: error.message } : { success: true, data };
            setMessages(prev => [...prev, { role: 'model' as const, text: error ? `Failed to create contact: ${error.message}` : `Contact created successfully: ${call.args.first_name} ${call.args.last_name}` }]);
          } else if (call.name === 'update_contact') {
            const { data, error } = await db.contacts.update(call.args.id as string, { ...call.args, tenant_id: tenantId });
            toolResult = error ? { error: error.message } : { success: true, data };
            setMessages(prev => [...prev, { role: 'model' as const, text: error ? `Failed to update contact: ${error.message}` : `Contact updated successfully.` }]);
          } else if (call.name === 'search_opportunities') {
            const { data } = await db.opportunities.search(tenantId!, call.args.query as string);
            toolResult = data;
            setMessages(prev => [...prev, { 
              role: 'model' as const, 
              text: `I found ${data?.length || 0} opportunities matching "${call.args.query}":`,
              data: { type: 'opportunities', items: data }
            }]);
          } else if (call.name === 'create_opportunity') {
            const result = (await db.opportunities.create({ ...call.args, tenant_id: tenantId, created_by: userProfile?.id }) as any);
            const { data, error } = result;
            toolResult = error ? { error: error.message } : { success: true, data };
            setMessages(prev => [...prev, { role: 'model' as const, text: error ? `Failed to create opportunity: ${error.message}` : `Opportunity created: ${call.args.title}` }]);
          } else if (call.name === 'update_opportunity') {
            const result = (await db.opportunities.update(call.args.id as string, { ...call.args, tenant_id: tenantId }) as any);
            const { data, error } = result;
            toolResult = error ? { error: error.message } : { success: true, data };
            setMessages(prev => [...prev, { role: 'model' as const, text: error ? `Failed to update opportunity: ${error.message}` : `Opportunity updated.` }]);
          } else if (call.name === 'get_prospects') {
            const prompt = `Find potential business leads based on these criteria:
              Industry: ${call.args.industry}
              Location: ${call.args.city}, ${call.args.state}, ${call.args.zip}, ${call.args.country}
              Company Name: ${call.args.companyName}
              Domain: ${call.args.domain}
              
              Use internet search to find physical locations and search professional networks to find contact details and LinkedIn profiles.
              
              IMPORTANT: Return the results as a JSON array inside a code block. 
              Each object in the array MUST have: name, company, email, phone, website, linkedin, address, industry, details.
              
              Example format:
              \`\`\`json
              [
                {
                  "name": "John Doe",
                  "company": "Example Corp",
                  ...
                }
              ]
              \`\`\`
              
              Only return the JSON block.`;

            const prospectResponse = await ai.models.generateContent({
              model: "gemini-2.5-flash",
              contents: prompt
            });

            const text = prospectResponse.text || "";
            const jsonMatch = text.match(/```json\n([\s\S]*?)\n```/) || text.match(/```\n([\s\S]*?)\n```/) || [null, text];
            const jsonStr = jsonMatch[1] || text;
            const data = JSON.parse(jsonStr.trim());
            
            toolResult = data;
            setMessages(prev => [...prev, { 
              role: 'model' as const, 
              text: `Extraction complete. I found ${data.length} potential leads matching your criteria:`,
              data: { type: 'prospects', items: data, criteria: call.args }
            }]);
          } else if (call.name === 'create_enterprise') {
            const { data, error } = await db.enterprise.create(tenantId!, { 
              name: call.args.name as string, 
              website_url: call.args.website as string,
              industry: call.args.industry as string,
              description: call.args.description as string
            });
            toolResult = error ? { error: error.message } : { success: true, data };
            setMessages(prev => [...prev, { role: 'model' as const, text: error ? `Failed to create enterprise: ${error.message}` : `Enterprise created successfully: ${call.args.name}` }]);
          } else if (call.name === 'link_contact_to_enterprise') {
            const { data, error } = await db.contacts.update(call.args.contact_id as string, { organization_id: call.args.enterprise_id });
            toolResult = error ? { error: error.message } : { success: true, data };
            setMessages(prev => [...prev, { role: 'model' as const, text: error ? `Failed to link contact: ${error.message}` : `Contact linked to enterprise successfully.` }]);
          } else if (call.name === 'search_enterprises') {
            const { data } = await db.enterprise.getAll(tenantId!);
            const filtered = data?.filter(e => e.name.toLowerCase().includes((call.args.query as string).toLowerCase())) || [];
            toolResult = filtered;
            setMessages(prev => [...prev, { 
              role: 'model' as const, 
              text: `I found ${filtered.length} enterprise nodes matching "${call.args.query}":`,
              data: { type: 'enterprises', items: filtered }
            }]);
          } else if (call.name === 'present_ui') {
            const { ui_type, initial_data } = call.args as { ui_type: string, initial_data: any };
            toolResult = { success: true, presented: ui_type };
            
            if (ui_type === 'enterprise_manager') {
              setEnterpriseInitialName(initial_data?.name || '');
              setIsManagingEnterprise(true);
            } else {
              setMessages(prev => [...prev, { 
                role: 'model' as const, 
                text: `Presenting the ${ui_type.replace('_', ' ')}:`,
                data: { type: ui_type, ...initial_data as object }
              }]);
            }
          } else if (call.name === 'present_form') {
            const { title, fields } = call.args as { title: string, fields: any[] };
            toolResult = { success: true, presented: 'form' };
            setMessages(prev => [...prev, { 
              role: 'model' as const, 
              text: `I've generated the ${title} for you:`,
              ui: { type: 'form', props: { title, fields, onSubmit: (data: any) => handleSend(`Form submitted: ${JSON.stringify(data)}`), onCancel: () => handleSend('Form cancelled') } }
            }]);
          } else if (call.name === 'present_table') {
            const { title, headers, rows, type } = call.args as { title: string, headers: string[], rows: any[][], type: string };
            toolResult = { success: true, presented: 'table' };
            setMessages(prev => [...prev, { 
              role: 'model' as const, 
              text: `Here is the ${title}:`,
              ui: { type: 'table', props: { title, headers, rows, type, onAction: (action: string, row: any) => handleSend(`${action} row: ${JSON.stringify(row)}`) } }
            }]);
          } else if (call.name === 'present_action_card') {
            const { title, description, icon, actions, image } = call.args as { title: string, description: string, icon: string, actions: any[], image?: string };
            toolResult = { success: true, presented: 'action_card' };
            setMessages(prev => [...prev, { 
              role: 'model' as const, 
              text: `I've prepared a suggestion for you:`,
              ui: { type: 'card', props: { 
                title, 
                description, 
                icon: ICON_MAP[icon] ? React.createElement(ICON_MAP[icon], { className: "w-6 h-6 text-black" }) : <Zap className="w-6 h-6 text-black" />, 
                actions: actions.map(a => ({ ...a, onClick: () => handleSend(a.command) })),
                image 
              } }
            }]);
          } else if (call.name === 'merge_contacts') {
            const { sourceIds, targetId } = call.args as { sourceIds: string[], targetId: string };
            try {
              for (const sourceId of sourceIds) {
                await db.contacts.merge(sourceId, targetId, tenantId!);
              }
              toolResult = { success: true, message: `Successfully merged ${sourceIds.length} contacts into target record.` };
              setMessages(prev => [...prev, { 
                role: 'model' as const, 
                text: `Successfully merged ${sourceIds.length} duplicate nodes into the target identity record in the Thorne Neural Network.` 
              }]);
            } catch (err: any) {
              toolResult = { error: err.message };
              setMessages(prev => [...prev, { role: 'model' as const, text: `Merge operation failed: ${err.message}` }]);
            }
          } else if (call.name === 'manage_command_library') {
            if (call.args.action === 'query') {
              const { data } = await db.ai_commands.get(tenantId!, call.args.query as string);
              toolResult = data;
            } else {
              const { data, error } = await db.ai_commands.record({
                tenant_id: tenantId!,
                command_name: call.args.command_name as string,
                prompt_variation: call.args.prompt_variation as string,
                tool_called: call.args.tool_called as string,
                outcome_success: call.args.outcome_success as boolean,
                user_feedback: call.args.user_feedback as string
              });
              toolResult = error ? { error: error.message } : { success: true, data };
            }
          } else if (call.name === 'supabase_select') {
            try {
              const table = call.args.table as string;
              const columns = (call.args.columns as string) || '*';
              const match = call.args.match_filter as Record<string, any>;
              const limit = Number(call.args.limit) || 50;

              let query = supabase.from(table).select(columns);
              if (match && Object.keys(match).length > 0) {
                query = query.match(match);
              }
              const { data, error } = await query.limit(limit);
              
              if (error) throw error;
              toolResult = data;
              setMessages(prev => [...prev, {
                role: 'model' as const,
                text: `Supabase matching records retrieved from "${table}" table:`,
                data: { type: 'generic_list', items: data, tableName: table }
              }]);
            } catch (err: any) {
              toolResult = { error: err.message };
              setMessages(prev => [...prev, { role: 'model' as const, text: `Supabase SELECT operation failed: ${err.message}` }]);
            }
          } else if (call.name === 'supabase_insert_update') {
            try {
              const table = call.args.table as string;
              const action = call.args.action as 'insert' | 'update';
              const data = call.args.data as Record<string, any>;
              const match = call.args.match_filter as Record<string, any>;

              let res;
              if (action === 'insert') {
                res = await supabase.from(table).insert({ ...data, tenant_id: tenantId }).select();
              } else {
                if (!match || Object.keys(match).length === 0) {
                  throw new Error("Update operation requires a 'match_filter' parameter to avoid updating all rows.");
                }
                res = await supabase.from(table).update(data).match(match).select();
              }

              if (res.error) throw res.error;
              toolResult = res.data;
              setMessages(prev => [...prev, {
                role: 'model' as const,
                text: `Supabase "${table}" table successfully ${action === 'insert' ? 'created' : 'updated'} record.`,
                data: { type: 'generic_details', item: res.data?.[0], tableName: table }
              }]);
            } catch (err: any) {
              toolResult = { error: err.message };
              setMessages(prev => [...prev, { role: 'model' as const, text: `Supabase ${String(call.args.action || 'update').toUpperCase()} operation failed: ${err.message}` }]);
            }
          } else if (call.name === 'supabase_delete') {
            try {
              const table = call.args.table as string;
              const match = call.args.match_filter as Record<string, any>;

              if (!match || Object.keys(match).length === 0) {
                throw new Error("Delete operation requires a 'match_filter' parameter to avoid truncating the table.");
              }

              const { data, error } = await supabase.from(table).delete().match(match).select();
              
              if (error) throw error;
              toolResult = data;
              setMessages(prev => [...prev, {
                role: 'model' as const,
                text: `Supabase "${table}" table purged record matching filters: ${JSON.stringify(match)}.`,
                data: { type: 'generic_purge_outcome', items: data, match, tableName: table }
              }]);
            } catch (err: any) {
              toolResult = { error: err.message };
              setMessages(prev => [...prev, { role: 'model' as const, text: `Supabase DELETE operation failed: ${err.message}` }]);
            }
          }
          toolResponses.push({
            functionResponse: {
              name: call.name,
              response: { result: toolResult },
              id: call.id
            }
          });
        }
        response = await chat.sendMessage({ message: toolResponses });
      }

      if (response.text) {
        const responseText = response.text;
        
        // Check for embedded JSON components in the text response
        const jsonMatch = responseText.match(/```json\n([\s\S]*?)\n```/) || responseText.match(/```\n([\s\S]*?)\n```/);
        
        if (jsonMatch) {
          try {
            const jsonData = JSON.parse(jsonMatch[1].trim());
            
            // Handle different component types from embedded JSON
            if (jsonData.component === 'present_action_card' || jsonData.type === 'card') {
              const cardData = jsonData.data || jsonData.props || jsonData;
              setMessages(prev => [...prev, { 
                role: 'model' as const, 
                text: responseText.replace(jsonMatch[0], '').trim() || "I've prepared this for you:",
                ui: { 
                  type: 'card', 
                  props: { 
                    ...cardData,
                    icon: ICON_MAP[cardData.icon] ? React.createElement(ICON_MAP[cardData.icon], { className: "w-6 h-6 text-black" }) : <Zap className="w-6 h-6 text-black" />, 
                    actions: (cardData.actions || []).map((a: any) => ({ ...a, onClick: () => handleSend(a.command) }))
                  } 
                }
              }]);
              setIsTyping(false);
              return;
            } else if (jsonData.component === 'present_form' || jsonData.type === 'form') {
              const formData = jsonData.data || jsonData.props || jsonData;
              setMessages(prev => [...prev, { 
                role: 'model' as const, 
                text: responseText.replace(jsonMatch[0], '').trim() || "Please complete this form:",
                ui: { 
                  type: 'form', 
                  props: { 
                    ...formData,
                    onSubmit: (data: any) => handleSend(`Form submitted: ${JSON.stringify(data)}`),
                    onCancel: () => handleSend('Form cancelled')
                  } 
                }
              }]);
              setIsTyping(false);
              return;
            } else if (jsonData.component === 'present_table' || jsonData.type === 'table') {
              const tableData = jsonData.data || jsonData.props || jsonData;
              setMessages(prev => [...prev, { 
                role: 'model' as const, 
                text: responseText.replace(jsonMatch[0], '').trim() || "Here is the data you requested:",
                ui: { 
                  type: 'table', 
                  props: { 
                    ...tableData,
                    onAction: (action: string, row: any) => handleSend(`${action} row: ${JSON.stringify(row)}`)
                  } 
                }
              }]);
              setIsTyping(false);
              return;
            }
          } catch (e) {
            console.error("Failed to parse embedded JSON component:", e);
          }
        }

        setMessages(prev => [...prev, { role: 'model' as const, text: response.text }]);
      }
    } catch (error: any) {
      console.error("AI Engine Error:", error);
      setMessages(prev => [...prev, { role: 'model' as const, text: "Engine connection failed. Please check your configuration." }]);
    } finally {
      setIsTyping(false);
    }
  };

  useEffect(() => {
    if (initialQuery) {
      handleSend(initialQuery);
    }
  }, [initialQuery]);

  return (
    <div className="flex h-screen w-full bg-white overflow-hidden font-sans text-slate-900 relative">
      {/* Mobile Menu Overlay */}
      {isMobileMenuOpen && (
          <div 
            className="fixed inset-0 bg-black/20 backdrop-blur-sm z-[60] lg:hidden"
            onClick={() => setIsMobileMenuOpen(false)}
          />
        )}

        {/* Sidebar - Workspace Navigation */}
        <div className={`
          fixed inset-y-0 left-0 z-[70] lg:relative lg:z-auto
          flex flex-col bg-white border-r border-slate-100 transition-all duration-500 ease-in-out
          ${isSidebarOpen ? 'w-80 translate-x-0' : 'w-0 -translate-x-full lg:translate-x-0 lg:w-0 overflow-hidden border-none'}
          ${isMobileMenuOpen ? 'translate-x-0 w-80' : ''}
        `}>
        <div className="p-6 flex items-center justify-between border-b border-slate-100">
          {isSidebarOpen && (
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-black flex items-center justify-center shadow-lg shadow-black/10">
                <LayoutGrid className="w-4 h-4 text-white" />
              </div>
              <h2 className="text-[11px] font-black uppercase tracking-[0.2em] text-slate-900">Workspace Hub</h2>
            </div>
          )}
          <button 
            onClick={() => setIsSidebarOpen(!isSidebarOpen)}
            className="p-2 hover:bg-slate-50 transition-all active:scale-90"
          >
            {isSidebarOpen ? <ChevronLeft className="w-4 h-4 text-slate-400" /> : <ChevronRight className="w-4 h-4 text-slate-400" />}
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-8 custom-scrollbar">
          {isSidebarOpen ? (
            <>
              {/* Tasks & Calendar Section */}
              <div className="space-y-4">
                <div className="flex items-center justify-between px-3">
                  <p className="text-[9px] font-black text-slate-400 uppercase tracking-[0.2em]">Operational Nodes</p>
                  <Plus className="w-3.5 h-3.5 text-slate-400 cursor-pointer hover:text-black transition-colors" />
                </div>
                <div className="space-y-0.5">
                  {[
                    { label: 'Q2 Strategy Sync', time: '10:00 AM', icon: Play, color: 'text-blue-500' },
                    { label: 'Neural Node Audit', time: '02:30 PM', icon: Check, color: 'text-emerald-500' },
                    { label: 'Enterprise Onboarding', time: 'Tomorrow', icon: List, color: 'text-amber-500' },
                  ].map((task, i) => (
                    <button key={i} className="w-full text-left px-4 py-3 hover:bg-slate-50 transition-all group flex items-center gap-4 border-l-2 border-transparent hover:border-black">
                      <div className={`p-1 flex items-center justify-center ${task.color}`}>
                        <task.icon className="w-3.5 h-3.5" />
                      </div>
                      <div className="flex flex-col min-w-0">
                        <span className="text-[11px] font-bold truncate text-slate-700 group-hover:text-black tracking-wider">{task.label}</span>
                        <span className="text-[9px] text-slate-400 font-bold uppercase tracking-widest">{task.time}</span>
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Messages & Emails Section */}
              <div className="space-y-4">
                <div className="flex items-center justify-between px-3">
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Messages & Emails</p>
                  <Mail className="w-3.5 h-3.5 text-slate-400 cursor-pointer hover:text-black transition-colors" />
                </div>
                <div className="space-y-1">
                  {[
                    { user: 'Sarah Chen', preview: 'The neural sync is complete...', status: 'online' },
                    { user: 'Marcus Thorne', preview: 'Reviewing the Q2 goals...', status: 'away' },
                    { user: 'Identity Bot', preview: '3 new leads discovered.', status: 'online' },
                  ].map((msg, i) => (
                    <button key={i} className="w-full text-left px-4 py-3 hover:bg-slate-50 transition-all group flex items-center gap-4 border-l-2 border-transparent hover:border-black">
                      <div className="relative">
                        <div className="w-8 h-8 bg-white border border-slate-100 flex items-center justify-center text-[10px] font-bold text-slate-600">
                          {msg.user[0]}
                        </div>
                        <div className={`absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 border border-white ${msg.status === 'online' ? 'bg-emerald-500' : 'bg-amber-500'}`} />
                      </div>
                      <div className="flex flex-col min-w-0">
                        <span className="text-[11px] font-bold truncate text-slate-700 group-hover:text-black tracking-wider">{msg.user}</span>
                        <span className="text-[9px] text-slate-400 truncate font-medium uppercase tracking-widest">{msg.preview}</span>
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Chat Log & History Section */}
              <div className="space-y-4">
                <div className="flex items-center justify-between px-3">
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Chat Log & History</p>
                  <History className="w-3.5 h-3.5 text-slate-400 cursor-pointer hover:text-black transition-colors" />
                </div>
                <div className="space-y-1">
                  {history.map(item => (
                    <button 
                      key={item.id}
                      className="w-full text-left px-4 py-3 hover:bg-slate-50 transition-all group flex items-center gap-4 border-l-2 border-transparent hover:border-black"
                    >
                      <div className="p-1 bg-slate-50 group-hover:bg-white transition-colors">
                        <MessageSquare className="w-3.5 h-3.5 text-slate-400 group-hover:text-black" />
                      </div>
                      <div className="flex flex-col min-w-0">
                        <span className="text-[11px] font-bold truncate text-slate-700 group-hover:text-black uppercase tracking-wider">{item.title}</span>
                        <span className="text-[9px] text-slate-400 font-medium uppercase tracking-widest">{item.date}</span>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            </>
          ) : (
            <div className="flex flex-col items-center py-4 gap-8">
              <div className="p-3 hover:bg-white/60 rounded-xl transition-all cursor-pointer group">
                <List className="w-5 h-5 text-slate-400 group-hover:text-black" />
              </div>
              <div className="p-3 hover:bg-white/60 rounded-xl transition-all cursor-pointer group">
                <Mail className="w-5 h-5 text-slate-400 group-hover:text-black" />
              </div>
              <div className="p-3 hover:bg-white/60 rounded-xl transition-all cursor-pointer group">
                <History className="w-5 h-5 text-slate-400 group-hover:text-black" />
              </div>
              <div className="w-8 h-[1px] bg-slate-200/50" />
              <div className="p-3 hover:bg-white/60 rounded-xl transition-all cursor-pointer group">
                <Settings className="w-5 h-5 text-slate-400 group-hover:text-black" />
              </div>
            </div>
          )}
        </div>

        <div className="p-6 border-t border-slate-100 bg-slate-50">
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 bg-black flex items-center justify-center text-white text-[12px] font-black shadow-xl shadow-black/20">
              {userProfile?.first_name?.[0] || 'U'}
            </div>
            {isSidebarOpen && (
              <div className="flex-1 min-w-0">
                <p className="text-[11px] font-black truncate text-slate-800">{userProfile?.first_name} {userProfile?.last_name}</p>
                <p className="text-[9px] text-slate-400 font-bold uppercase tracking-widest">Enterprise Admin</p>
              </div>
            )}
          </div>
        </div>
      </div>

        {/* Main Workspace Area */}
        <div className="flex-1 flex flex-col relative overflow-hidden bg-white">
          {/* Content Area */}
          <div className="flex-1 flex flex-col relative overflow-hidden">
            {!isSidebarOpen && (
              <button 
                onClick={() => setIsSidebarOpen(true)}
                className="fixed top-2 left-2 z-[60] p-2 bg-white hover:bg-slate-50 border border-slate-100 shadow-sm transition-all active:scale-90"
              >
                <ChevronRight className="w-5 h-5 text-slate-400" />
              </button>
            )}
          {/* Feature Panel (Collapsible Upward) */}
          {activeFeature && (
            <div 
              className={`absolute top-0 left-0 right-0 bg-white border-b border-slate-100 z-30 transition-all duration-500 ease-in-out flex flex-col ${
                isFeatureExpanded ? 'h-[70%]' : 'h-10'
              }`}
            >
              <div className="h-10 flex items-center justify-between px-6 bg-slate-50 border-b border-slate-100">
                <div className="flex items-center gap-3">
                  <div className="w-6 h-6 bg-black flex items-center justify-center">
                    {activeFeature === 'prospecting' ? <Globe className="w-3 h-3 text-white" /> : <Database className="w-3 h-3 text-white" />}
                  </div>
                  <span className="text-[9px] font-black uppercase tracking-[0.2em] text-slate-900">
                    {activeFeature === 'prospecting' ? 'Prospecting Engine' : 'Neural Network Explorer'}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <button 
                    onClick={() => setIsFeatureExpanded(!isFeatureExpanded)}
                    className="p-1.5 hover:bg-slate-200 rounded-lg transition-colors"
                  >
                    {isFeatureExpanded ? <ArrowUp className="w-4 h-4" /> : <ArrowDown className="w-4 h-4" />}
                  </button>
                  <button 
                    onClick={() => setActiveFeature(null)}
                    className="p-1.5 hover:bg-red-50 hover:text-red-600 rounded-lg transition-colors"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>
              <div className={`flex-1 overflow-hidden transition-opacity duration-300 ${isFeatureExpanded ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}>
                <div className="h-full overflow-y-auto p-6 custom-scrollbar">
                  {renderFeature()}
                </div>
              </div>
            </div>
          )}

          {/* Chat Area */}
          <div 
            ref={scrollRef}
            className="flex-1 overflow-y-auto p-4 lg:p-12 space-y-8 lg:space-y-12 custom-scrollbar relative bg-[#f8fafc]"
          >
            <div className="w-full space-y-8 lg:space-y-16">
              {messages.map((msg, idx) => (
                <div key={idx} className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'} space-y-4`}>
                  <div className={`flex items-center gap-3 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>
                    <div className={`w-9 h-9 rounded-2xl flex items-center justify-center text-[11px] font-black shadow-lg ${
                      msg.role === 'user' ? 'bg-black text-white' : 'bg-white border border-slate-100 text-black'
                    }`}>
                      {msg.role === 'user' ? (userProfile?.first_name?.[0] || 'U') : 'TN'}
                    </div>
                    <span className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">
                      {msg.role === 'user' ? 'Identity Node' : 'Neural Orchestrator'}
                    </span>
                  </div>

                  <div className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'} animate-in fade-in slide-in-from-bottom-4 duration-700 w-full`}>
                    <div className={`max-w-[90%] lg:max-w-[95%] px-8 py-6 rounded-none text-[14px] font-bold leading-relaxed relative shadow-sm border ${
                      msg.role === 'user' 
                        ? 'bg-black text-white border-black rounded-tr-none' 
                        : 'bg-white/60 backdrop-blur-md text-slate-800 border-white/40 rounded-tl-none'
                    }`}>
                      {msg.text}
                    </div>
                  </div>
                  
                  {/* Custom Data Rendering (Search Results) */}
                  {msg.data?.type === 'call_note_form' && (
                    <div className="w-full max-w-3xl">
                      <CallNoteForm 
                        contactName={msg.data.contactName}
                        companyName={msg.data.companyName}
                        onSubmit={(formData) => {
                          handleSend(`Synchronize call intelligence: ${JSON.stringify(formData)} for ${msg.data.contactName} at ${msg.data.companyName}`);
                        }}
                        onCancel={() => setMessages(prev => [...prev, { role: 'model', text: "Call note synchronization protocol aborted." }])}
                      />
                    </div>
                  )}

                  {msg.data?.type === 'node_onboarding' && (
                    <div className="w-full max-w-3xl">
                      <NodeOnboardingWizard 
                        initialData={msg.data.initialData}
                        onSubmit={async (formData) => {
                          handleSend(`Execute Node Onboarding: ${JSON.stringify(formData)}`);
                        }}
                        onCancel={() => setMessages(prev => [...prev, { role: 'model', text: "Onboarding protocol terminated." }])}
                      />
                    </div>
                  )}

                  {msg.data?.type === 'enterprise_details' && msg.data.item && (
                    <div className="p-8 bg-white/40 backdrop-blur-md rounded-[40px] border border-white/40 shadow-sm animate-in fade-in slide-in-from-top-2 w-full">
                       <div className="flex items-center gap-6 mb-8">
                         <div className="w-20 h-20 bg-black rounded-[32px] flex items-center justify-center text-white">
                           <Building2 className="w-10 h-10" />
                         </div>
                         <div>
                           <h3 className="text-xl font-black text-slate-900 tracking-tight">{msg.data.item.name}</h3>
                           <p className="text-[11px] font-bold text-slate-400 uppercase tracking-widest mt-1">{msg.data.item.industry || 'Enterprise Organization'}</p>
                         </div>
                       </div>
                       
                       <div className="grid grid-cols-2 gap-6 mb-8">
                         <div className="p-5 bg-white/60 rounded-[24px] border border-white/40">
                           <p className="text-[9px] font-black text-slate-400 mb-2 uppercase tracking-widest">Website</p>
                           <p className="text-[12px] font-bold text-slate-900">{msg.data.item.website_url || 'N/A'}</p>
                         </div>
                         <div className="p-5 bg-white/60 rounded-[24px] border border-white/40">
                           <p className="text-[9px] font-black text-slate-400 mb-2 uppercase tracking-widest">Locations</p>
                           <p className="text-[12px] font-bold text-slate-900">{msg.data.item.locations?.length || 0} Synced Hubs</p>
                         </div>
                       </div>

                       <div className="flex gap-4">
                         <button 
                           onClick={() => handleSend(`Fetch personnel and intelligence for enterprise: ${msg.data.item.name}`)}
                           className="flex-1 py-4 bg-black text-white text-[10px] font-black rounded-[20px] hover:bg-zinc-800 transition-all uppercase tracking-widest"
                         >
                           Analyze Neural Cluster
                         </button>
                         <button 
                           onClick={() => setMessages(prev => [...prev, { role: 'model', text: "Enterprise focus released." }])}
                           className="px-8 py-4 bg-white/60 text-slate-400 text-[10px] font-black rounded-[20px] hover:bg-white border border-white/40 transition-all uppercase tracking-widest"
                         >
                           Release
                         </button>
                       </div>
                    </div>
                  )}

                  {msg.data?.type === 'leads_list' && (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 animate-in fade-in slide-in-from-top-2 w-full">
                      {msg.data.items.map((lead: any) => (
                        <button 
                          key={lead.id}
                          onClick={() => handleSend(`Select lead ${lead.id}`)}
                          className="p-5 bg-white/40 backdrop-blur-md border border-white/40 rounded-[24px] hover:bg-white/80 transition-all text-left shadow-sm"
                        >
                          <div className="flex items-center gap-4">
                            <div className="w-11 h-11 bg-amber-50 rounded-2xl flex items-center justify-center text-amber-600 shadow-sm">
                              <Target className="w-5 h-5" />
                            </div>
                            <div>
                              <p className="text-[12px] font-black text-slate-900">{lead.name}</p>
                              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{lead.company}</p>
                            </div>
                          </div>
                        </button>
                      ))}
                    </div>
                  )}

                  {msg.data?.type === 'lead_context' && msg.data.item && (
                    <div className="p-8 bg-white/40 backdrop-blur-md rounded-[40px] border border-white/40 shadow-sm animate-in fade-in slide-in-from-top-2 w-full">
                      <div className="flex items-start justify-between mb-8">
                        <div className="flex items-center gap-5">
                          <div className="w-16 h-16 bg-black rounded-[24px] flex items-center justify-center text-white font-black text-xl shadow-xl shadow-black/10">
                            {msg.data.item.name?.[0] || 'L'}
                          </div>
                          <div>
                            <h3 className="text-xl font-black text-slate-900 tracking-tight">{msg.data.item.name}</h3>
                            <p className="text-[11px] font-bold text-slate-400 uppercase tracking-widest mt-1">Lead Node @ {msg.data.item.company}</p>
                          </div>
                        </div>
                        <span className="px-5 py-2 bg-amber-100 text-amber-600 text-[9px] font-black rounded-full uppercase tracking-widest border border-amber-200">Processing</span>
                      </div>
                      
                      <div className="grid grid-cols-2 gap-6 mb-8">
                        <div className="p-5 bg-white/60 rounded-[24px] border border-white/40">
                          <p className="text-[9px] font-black text-slate-400 mb-2 uppercase tracking-widest">Digital Address</p>
                          <p className="text-[12px] font-bold text-slate-900">{msg.data.item.email}</p>
                        </div>
                        <div className="p-5 bg-white/60 rounded-[24px] border border-white/40">
                          <p className="text-[9px] font-black text-slate-400 mb-2 uppercase tracking-widest">Network Logic</p>
                          <p className="text-[12px] font-bold text-slate-900">{msg.data.item.details || 'Baseline Lead Data'}</p>
                        </div>
                      </div>

                      <div className="flex gap-4">
                        <button 
                          onClick={() => handleSend(`Accept lead ${msg.data.item.id}`)}
                          className="flex-1 py-4 bg-black text-white text-[10px] font-black rounded-[20px] hover:bg-zinc-800 transition-all uppercase tracking-widest"
                        >
                          Synchronize Identity
                        </button>
                        <button 
                          onClick={() => handleSend(`Reject lead ${msg.data.item.id}`)}
                          className="px-8 py-4 bg-white/60 text-slate-400 text-[10px] font-black rounded-[20px] hover:bg-white border border-white/40 transition-all uppercase tracking-widest"
                        >
                          Discard
                        </button>
                      </div>
                    </div>
                  )}

                  {msg.data?.type === 'stats' && (
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 w-full animate-in fade-in slide-in-from-top-2">
                       <div className="p-6 bg-white/40 backdrop-blur-md rounded-[24px] border border-white/40 shadow-sm text-center">
                          <p className="text-[9px] font-black text-slate-400 mb-2 uppercase tracking-widest">Total Contacts</p>
                          <p className="text-3xl font-black text-slate-900">{msg.data.stats.contacts}</p>
                       </div>
                       <div className="p-6 bg-white/40 backdrop-blur-md rounded-[24px] border border-white/40 shadow-sm text-center">
                          <p className="text-[9px] font-black text-slate-400 mb-2 uppercase tracking-widest">New Leads</p>
                          <p className="text-3xl font-black text-amber-600">{msg.data.stats.leads}</p>
                       </div>
                       <div className="p-6 bg-white/40 backdrop-blur-md rounded-[24px] border border-white/40 shadow-sm text-center">
                          <p className="text-[9px] font-black text-slate-400 mb-2 uppercase tracking-widest">Enterprises</p>
                          <p className="text-3xl font-black text-slate-900">{msg.data.stats.enterprises}</p>
                       </div>
                       <div className="p-6 bg-white/40 backdrop-blur-md rounded-[24px] border border-white/40 shadow-sm text-center">
                          <p className="text-[9px] font-black text-slate-400 mb-2 uppercase tracking-widest">Opportunities</p>
                          <p className="text-3xl font-black text-emerald-600">{msg.data.stats.opportunities}</p>
                       </div>
                    </div>
                  )}

                  {msg.data?.type === 'contacts' && (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 animate-in fade-in slide-in-from-top-2 w-full">
                      {msg.data.items.map((contact: any) => (
                        <button 
                          key={contact.id}
                          onClick={() => handleSend(`Select contact ${contact.id}`)}
                          className="p-5 bg-white/40 backdrop-blur-md border border-white/40 rounded-[24px] hover:bg-white/80 transition-all text-left group relative"
                        >
                          <div className="flex items-center gap-4">
                            <div className="w-11 h-11 bg-white rounded-2xl flex items-center justify-center text-black font-black text-[11px] shadow-sm">
                              {contact.first_name[0]}{contact.last_name[0]}
                            </div>
                            <div>
                              <p className="text-[12px] font-black text-slate-900">{contact.first_name} {contact.last_name}</p>
                              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{contact.company}</p>
                            </div>
                          </div>
                        </button>
                      ))}
                    </div>
                  )}

                  {msg.data?.type === 'enterprises' && (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 animate-in fade-in slide-in-from-top-2 w-full">
                      {msg.data.items.map((ent: any) => (
                        <button 
                          key={ent.id}
                          onClick={() => handleSend(`Select enterprise ${ent.id}`)}
                          className="p-5 bg-white/40 backdrop-blur-md border border-white/40 rounded-[24px] hover:bg-white/80 transition-all text-left group"
                        >
                          <div className="flex items-center gap-4">
                            <div className="w-11 h-11 bg-emerald-50 rounded-2xl flex items-center justify-center text-emerald-600 shadow-sm">
                              <Building2 className="w-5 h-5" />
                            </div>
                            <div>
                              <p className="text-[12px] font-black text-slate-900">{ent.name}</p>
                              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{ent.industry || 'Enterprise Group'}</p>
                            </div>
                          </div>
                        </button>
                      ))}
                    </div>
                  )}

                  {msg.data?.type === 'companies' && (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 animate-in fade-in slide-in-from-top-2 w-full">
                      {msg.data.items.map((comp: any, idx: number) => (
                        <div 
                          key={idx}
                          className="p-5 bg-white/40 backdrop-blur-md border border-white/40 rounded-[24px] shadow-sm"
                        >
                          <div className="flex items-center gap-4">
                            <div className="w-11 h-11 bg-white rounded-2xl flex items-center justify-center text-black shadow-sm">
                              <RefreshCw className="w-5 h-5" />
                            </div>
                            <div>
                              <p className="text-[12px] font-black text-slate-900 tracking-tight">{comp.company}</p>
                              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{comp.city || 'Global'}</p>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {msg.data?.type === 'team' && (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 animate-in fade-in slide-in-from-top-2 w-full">
                      {msg.data.items.map((user: any) => (
                        <div 
                          key={user.id}
                          className="p-5 bg-white/40 backdrop-blur-md border border-white/40 rounded-[24px] shadow-sm"
                        >
                          <div className="flex items-center gap-4">
                            <div className="w-11 h-11 bg-black rounded-2xl flex items-center justify-center text-white font-black text-[11px] shadow-lg">
                              {user.first_name[0]}{user.last_name[0]}
                            </div>
                            <div>
                              <p className="text-[12px] font-black text-slate-900 tracking-tight">{user.first_name} {user.last_name}</p>
                              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{user.email}</p>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {msg.data?.type === 'communications' && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 animate-in fade-in slide-in-from-top-2 w-full">
                      {msg.data.items.map((comm: any) => (
                        <div 
                          key={comm.id}
                          className="p-5 bg-white/40 backdrop-blur-md border border-white/40 rounded-[24px] shadow-sm flex items-center justify-between group"
                        >
                          <div className="flex items-center gap-4">
                            <div className="w-11 h-11 bg-white rounded-2xl flex items-center justify-center text-slate-600 shadow-sm">
                              {comm.channel === 'EMAIL' ? <Mail className="w-5 h-5" /> : <RefreshCw className="w-5 h-5" />}
                            </div>
                            <div>
                              <p className="text-[12px] font-black text-slate-900 tracking-tight">{comm.contacts?.name || 'Unknown'}</p>
                              <p className="text-[10px] font-bold text-slate-400 line-clamp-1 uppercase tracking-widest">{comm.subject || comm.body}</p>
                            </div>
                          </div>
                          <div className="text-right">
                            <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">{new Date(comm.created_at).toLocaleDateString()}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {msg.data?.type === 'engine_network' && (
                    <div className="p-8 bg-white/40 backdrop-blur-md rounded-[40px] border border-white/40 shadow-sm animate-in fade-in slide-in-from-top-2 w-full">
                      <div className="flex items-center gap-3 mb-8">
                        <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse shadow-[0_0_8px_rgba(16,185,129,0.5)]"></div>
                        <p className="text-[11px] font-black text-slate-900 uppercase tracking-widest">Conversation Engine Active</p>
                      </div>
                      <div className="grid grid-cols-3 gap-6">
                        <div className="p-5 bg-white/60 rounded-[24px] border border-white/40 shadow-sm">
                          <p className="text-[9px] font-black text-slate-400 mb-2 uppercase tracking-widest">Active Nodes</p>
                          <p className="text-3xl font-black text-slate-900">{msg.data.nodes?.length || 0}</p>
                        </div>
                        <div className="p-5 bg-white/60 rounded-[24px] border border-white/40 shadow-sm">
                          <p className="text-[9px] font-black text-slate-400 mb-2 uppercase tracking-widest">Connections</p>
                          <p className="text-3xl font-black text-slate-900">{msg.data.connections?.length || 0}</p>
                        </div>
                        <div className="p-5 bg-white/60 rounded-[24px] border border-white/40 shadow-sm">
                          <p className="text-[9px] font-black text-slate-400 mb-2 uppercase tracking-widest">Integrity</p>
                          <p className="text-3xl font-black text-slate-900">98.4%</p>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* UI Components */}
                  <div className="w-full mt-4 animate-in zoom-in-95 duration-500">
                    {msg.ui?.type === 'table' && <ChatDataTable {...msg.ui.props} />}
                    {msg.ui?.type === 'form' && <ChatForm {...msg.ui.props} />}
                    {msg.ui?.type === 'card' && <ChatActionCard {...msg.ui.props} />}
                    {msg.ui?.type === 'guide' && <ChatProcessGuide {...msg.ui.props} />}
                    {msg.data?.type === 'prospecting_tool' && (
                      <ProspectingTool 
                        isInline 
                        onClose={() => setMessages(prev => [...prev, { role: 'model', text: "Prospecting tool sequence terminated." }])} 
                      />
                    )}
                    {msg.data?.type === 'global_search' && (
                      <div className="w-full max-w-2xl mx-auto p-4 bg-black border-2 border-slate-100 shadow-2xl animate-in fade-in zoom-in-95">
                        <GlobalSearch 
                          tenantId={tenantId!}
                          onSelect={(res) => handleSend(`Reviewing Node: ${res.title}. Type: ${res.type}. ID: ${res.id}`)}
                          onFreeText={(text) => handleSend(`Search the Thorne Neural Network for: ${text}`)}
                        />
                      </div>
                    )}
                    {msg.data?.type === 'add_identity_form' && (
                      <AddIdentityForm 
                        onCancel={() => setMessages(prev => [...prev, { role: 'model', text: "Contact ingestion protocol aborted." }])}
                        onSubmit={(data) => handleSend(`Manual Identification Node Sync: ${JSON.stringify(data)}`)}
                      />
                    )}
                    {msg.data?.type === 'add_opportunity_form' && (
                      <AddOpportunityForm 
                        onCancel={() => setMessages(prev => [...prev, { role: 'model', text: "Opportunity track initialization canceled." }])}
                        onSubmit={(data) => handleSend(`Create opportunity: ${data.title} with expected value $${data.amount}. Stage: ${data.stage}`)}
                      />
                    )}
                    {msg.data?.type === 'neural_network_view' && (
                      <NeuralNetworkBrowser 
                        tenantId={tenantId!}
                        onCancel={() => setMessages(prev => [...prev, { role: 'model', text: "Neural Network Browser session closed." }])}
                        onSelect={(node) => handleSend(`Fetch intelligence logs and details for node: ${node.name || (node.first_name + ' ' + node.last_name)}`)}
                      />
                    )}
                    {msg.data?.type === 'enterprise_manager' && (
                      <div className="w-full mt-4 border border-slate-200 shadow-xl animate-in zoom-in-95 duration-500">
                        <EnterpriseManager 
                          initialData={msg.data.name ? { name: msg.data.name } : null} 
                          onClose={() => setMessages(prev => [...prev, { role: 'model', text: "Enterprise orchestration closed." }])}
                          onComplete={(ent) => handleSend(`Enterprise node synchronized: ${ent.name}. ID: ${ent.id}`)}
                        />
                      </div>
                    )}
                    {msg.data?.type === 'database_breakdown' && (
                      <div className="p-1 overflow-hidden border border-slate-100 shadow-xl bg-white">
                        <DatabaseBreakdown onClose={() => {}} />
                      </div>
                    )}
                    {msg.data?.type === 'calendar_view' && (
                      <div className="w-full max-w-5xl mx-auto h-[600px] border-4 border-black shadow-[16px_16px_0px_0px_rgba(0,0,0,1)] bg-white overflow-hidden">
                        <CalendarView onClose={() => setMessages(prev => [...prev, { role: 'model', text: "Temporal grid session terminated." }])} />
                      </div>
                    )}
                  </div>

                  {msg.data?.type === 'dealership_leads' && (
                    <div className="w-full">
                      <DealershipLeadTable 
                        leads={msg.data.items}
                        onAccept={(lead) => handleSend(`Onboard business node for ${lead.company} to the Thorne Neural Network.`)}
                        onReject={(lead) => handleSend(`Reject dealership lead: ${lead.id}`)}
                        onAddEmployee={(lead, emp) => handleSend(`Onboard ${emp.name} from ${lead.company} as a ${emp.role}. Email: ${emp.email}, Phone: ${emp.phone}`)}
                        onRecordCall={(lead, emp) => handleSend(`Record call notes for ${emp.name} at ${lead.company}. Subject: Dealership Outreach.`)}
                        onSendEmail={(lead, emp) => handleSend(`Compose an introductory email to ${emp.name} at ${lead.company} using address ${emp.email}`)}
                      />
                    </div>
                  )}

                  {msg.data?.type === 'prospects' && (
                    <div className="w-full">
                      <ProspectList 
                        items={msg.data.items} 
                        criteria={msg.data.criteria}
                        onFilter={(newCriteria) => {
                          const params = Object.entries(newCriteria)
                            .filter(([_, v]) => v)
                            .map(([k, v]) => `${k}: ${v}`)
                            .join(', ');
                          handleSend(`Prospect for leads with ${params}`);
                        }}
                        onAction={(action, prospect) => {
                          if (action === 'add_lead') {
                            handleSend(`Add lead for ${prospect.name} at ${prospect.company} to the Thorne Neural Network. Email: ${prospect.email || 'unknown'}, Phone: ${prospect.phone || 'unknown'}`);
                          } else if (action === 'create_enterprise') {
                            setEnterpriseInitialName(prospect.company);
                            setIsManagingEnterprise(true);
                          } else if (action === 'add_to_enterprise') {
                            setEnterpriseInitialName(prospect.company);
                            setIsManagingEnterprise(true);
                          } else if (action === 'add_research') {
                            handleSend(`Add research for ${prospect.name} at ${prospect.company}. Include all available intelligence and update their profile in the Thorne Neural Network.`);
                          }
                        }}
                      />
                    </div>
                  )}

                  {msg.data?.type === 'contact_details' && (
                    <div className="w-full max-w-3xl">
                      <ContactProfileCard 
                        contact={msg.data.item} 
                        enterprise={msg.data.enterprise}
                      />
                    </div>
                  )}

                  {msg.data?.type === 'email_composer' && (
                    <div className="w-full max-w-3xl">
                      <EmailComposer 
                        to={msg.data.to}
                        subject={msg.data.subject}
                        body={msg.data.body}
                        contactId={msg.data.contact_id}
                        onSend={async (emailData) => {
                          try {
                            const response = await fetch('/api/gmail/send', {
                              method: 'POST',
                              headers: { 'Content-Type': 'application/json' },
                              body: JSON.stringify(emailData)
                            });
                            
                            if (response.status === 401) {
                              setMessages(prev => [...prev, { role: 'model', text: "Google authorization required for Gmail dispatch. Please link your account." }]);
                              return;
                            }

                            if (!response.ok) throw new Error('Network sequence failed');
                            
                            handleSend(`I've sent the email to ${emailData.to} via Gmail. Please record this in the Thorne Neural Network.`);
                          } catch (err: any) {
                            setMessages(prev => [...prev, { role: 'model', text: `Failed to dispatch email via Gmail: ${err.message}` }]);
                          }
                        }}
                        onCancel={() => {
                          setMessages(prev => [...prev, { role: 'model', text: "Email draft discarded." }]);
                        }}
                      />
                    </div>
                  )}

                  {msg.data?.type === 'search_box' && (
                    <div className="w-full max-w-xl">
                      <SearchBox onSearch={(query) => handleSend(query)} />
                    </div>
                  )}

                  {msg.data?.type === 'contact_form' && (
                    <div className="w-full max-w-3xl">
                      <ContactForm 
                        initialData={msg.data}
                        onSubmit={(formData) => {
                          if (msg.data.id) {
                            handleSend(`Update contact ${msg.data.id} with: ${JSON.stringify(formData)}`);
                          } else {
                            handleSend(`Create a new contact with: ${JSON.stringify(formData)}`);
                          }
                        }}
                        onCancel={() => setMessages(prev => [...prev, { role: 'model', text: "Action cancelled." }])}
                      />
                    </div>
                  )}

                  {msg.data?.type === 'opportunity_form' && (
                    <div className="w-full max-w-3xl">
                      <OpportunityForm 
                        contactId={msg.data.contact_id}
                        onSubmit={(formData) => {
                          handleSend(`Create a new opportunity: ${JSON.stringify(formData)}`);
                        }}
                        onCancel={() => setMessages(prev => [...prev, { role: 'model', text: "Action cancelled." }])}
                      />
                    </div>
                  )}

                  {msg.data?.type === 'opportunities' && (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 animate-in fade-in slide-in-from-top-2 w-full">
                      {msg.data.items.map((opp: any) => (
                        <button 
                          key={opp.id}
                          onClick={() => handleSend(`Update opportunity ${opp.id}`)}
                          className="p-5 bg-white/40 backdrop-blur-md border border-white/40 rounded-[24px] hover:bg-white/80 transition-all text-left group"
                        >
                          <div className="flex items-center gap-4">
                            <div className="w-11 h-11 bg-white rounded-2xl flex items-center justify-center text-slate-600 shadow-sm">
                              <Target className="w-5 h-5" />
                            </div>
                            <div>
                              <p className="text-[12px] font-black text-slate-900">{opp.title}</p>
                              <p className="text-[10px] font-bold text-slate-400">{opp.product} • {opp.stage}</p>
                            </div>
                          </div>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              ))}
              {isTyping && (
                <div className="flex justify-start animate-pulse">
                  <div className="bg-white/60 backdrop-blur-md border border-white/40 text-slate-800 px-8 py-5 rounded-none text-[11px] font-black flex items-center gap-4 shadow-sm">
                    <Loader2 className="w-4 h-4 animate-spin text-slate-400" />
                    <span className="uppercase tracking-widest">Neural Processing...</span>
                  </div>
                </div>
              )}
            </div>
          </div>          {/* Actions Menu & Input Module */}
          <div className="bg-white border-t border-slate-100 p-4 lg:p-10 relative">
            {/* Resize Handle */}
            <div 
              className="absolute top-0 left-0 right-0 h-1 cursor-ns-resize hover:bg-black/10 transition-colors z-10"
              onMouseDown={startResizing}
            />

            <div className="w-full">
              {/* Actions Menu */}
              <div className="flex items-center gap-2 overflow-x-auto pb-4 no-scrollbar">
                <button 
                  onClick={() => setIsAddingAction(true)}
                  className="flex-shrink-0 flex items-center gap-2 px-6 py-2.5 bg-black text-white text-[9px] font-black hover:bg-slate-800 transition-all active:scale-95 shadow-lg uppercase tracking-[0.2em]"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Add Operation
                </button>
                <div className="w-px h-6 bg-slate-200 mx-2" />
                {quickActions.map(action => {
                  const Icon = ICON_MAP[action.icon] || Zap;
                  return (
                    <button 
                      key={action.id}
                      onClick={() => handleQuickAction(action)}
                      className="flex-shrink-0 flex items-center gap-2 px-6 py-2.5 bg-slate-50 hover:bg-slate-100 border border-slate-200 text-[9px] font-black text-slate-700 transition-all active:scale-95 uppercase tracking-[0.2em]"
                    >
                      <Icon className="w-3.5 h-3.5 text-slate-400" />
                      {action.label}
                    </button>
                  );
                })}
              </div>

              {/* Input Module */}
              <div className="relative group">
                <div className="absolute -inset-1 bg-gradient-to-r from-slate-200 to-white rounded-none blur opacity-20 group-focus-within:opacity-40 transition duration-1000"></div>
                <div className="relative flex flex-col bg-white/80 backdrop-blur-md border border-white/40 rounded-none p-4 shadow-xl shadow-black/5 transition-all focus-within:shadow-2xl focus-within:border-black/10">
                  <GlobalSearch 
                    tenantId={tenantId!}
                    value={input}
                    onChange={setInput}
                    onFreeText={() => handleSend()}
                    onSelect={(result) => {
                      if (result.type === 'contact') {
                        handleSend(`Get details for contact ${result.id}`);
                      } else if (result.type === 'enterprise') {
                        handleSend(`Get details for enterprise ${result.id}`);
                      } else if (result.type === 'opportunity') {
                        handleSend(`Get details for opportunity ${result.id}`);
                      } else if (result.type === 'lead') {
                        handleSend(`Get details for lead ${result.id}`);
                      }
                    }}
                    placeholder="Search Thorne Neural Network or orchestrate workflow..."
                  />
                  <div className="flex items-center justify-between mt-4">
                    <div className="flex items-center gap-1">
                      <button className="p-2 hover:bg-slate-50 rounded-xl transition-colors">
                        <Paperclip className="w-4 h-4 text-slate-400" />
                      </button>
                      <button className="p-2 hover:bg-slate-50 rounded-xl transition-colors">
                        <ImageIcon className="w-4 h-4 text-slate-400" />
                      </button>
                    </div>
                    <button 
                      onClick={() => handleSend()}
                      disabled={isTyping || !input.trim()}
                      className="p-2.5 lg:p-3 bg-black text-white rounded-2xl hover:bg-slate-800 transition-all active:scale-95 disabled:opacity-30 flex items-center gap-2 lg:gap-3 px-4 lg:px-8 shadow-xl shadow-black/20"
                    >
                      <span className="text-[10px] lg:text-[11px] font-black uppercase tracking-[0.2em]">Execute</span>
                      <ArrowUp className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
              
              <div className="mt-4 flex items-center justify-center gap-8">
                <div className="flex items-center gap-2">
                  <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full" />
                  <span className="text-[8px] font-black uppercase tracking-[0.2em] text-slate-400">Sync Active</span>
                </div>
                <button onClick={clearTerminal} className="text-[8px] font-black uppercase tracking-[0.2em] text-slate-400 hover:text-red-500 transition-colors">
                  Purge Buffer
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Quick Action Builder Modal */}
      {isAddingAction && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-none w-full max-w-2xl overflow-hidden shadow-2xl animate-in zoom-in-95 duration-300">
            <div className="p-8 border-b border-slate-100 flex items-center justify-between">
              <div>
                <h2 className="text-[14px] font-black uppercase tracking-[0.2em]">Build Quick Action</h2>
                <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-1">Configure automation & feature shortcuts</p>
              </div>
              <button onClick={() => setIsAddingAction(false)} className="p-2 hover:bg-slate-50 rounded-xl">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-8 space-y-8 max-h-[70vh] overflow-y-auto custom-scrollbar">
              {/* Action Source Selection */}
              <div className="grid grid-cols-2 gap-4">
                <button 
                  onClick={() => setNewAction({...newAction, buildMethod: 'select'})}
                  className={`p-6 rounded-none border-2 transition-all text-left ${
                    newAction.buildMethod === 'select' ? 'border-black bg-black text-white' : 'border-slate-100 bg-slate-50'
                  }`}
                >
                  <List className="w-6 h-6 mb-4" />
                  <p className="text-[11px] font-black uppercase tracking-widest">Select from App</p>
                </button>
                <button 
                  onClick={() => setNewAction({...newAction, buildMethod: 'ai'})}
                  className={`p-6 rounded-none border-2 transition-all text-left ${
                    newAction.buildMethod === 'ai' ? 'border-black bg-black text-white' : 'border-slate-100 bg-slate-50'
                  }`}
                >
                  <Zap className="w-6 h-6 mb-4" />
                  <p className="text-[11px] font-black uppercase tracking-widest">Build with AI</p>
                </button>
              </div>

              {newAction.buildMethod === 'ai' ? (
                <div className="space-y-6 animate-in fade-in slide-in-from-top-2">
                  <div className="p-6 bg-emerald-50 rounded-none border border-emerald-100">
                    <p className="text-[11px] font-bold text-emerald-800 leading-relaxed">
                      Describe the automation or tool you want to build. Our AI assistant will configure the steps, icons, and logic for you.
                    </p>
                  </div>
                  <div className="space-y-3">
                    <label className="text-[10px] font-black uppercase tracking-widest">What should this action do?</label>
                    <textarea 
                      value={newAction.aiPrompt}
                      onChange={(e) => setNewAction({...newAction, aiPrompt: e.target.value})}
                      placeholder="e.g., When I click this, search for new leads in Miami and send them a welcome email draft."
                      className="w-full bg-slate-50 border-none rounded-2xl px-6 py-4 text-[13px] font-bold focus:ring-2 focus:ring-black min-h-[120px] resize-none"
                    />
                  </div>
                  <button 
                    onClick={async () => {
                      setIsTyping(true);
                      // Simulate AI configuration
                      setTimeout(() => {
                        setNewAction({
                          ...newAction,
                          label: "AI Configured Action",
                          type: 'automation',
                          formula: ['Search Leads', 'Draft Email'],
                          icon: 'Zap'
                        });
                        setIsTyping(false);
                      }, 1500);
                    }}
                    className="w-full py-4 bg-emerald-600 text-white text-[11px] font-black uppercase tracking-widest rounded-2xl hover:bg-emerald-700 transition-all"
                  >
                    {isTyping ? <Loader2 className="w-4 h-4 animate-spin mx-auto" /> : "Generate Action Configuration"}
                  </button>
                </div>
              ) : (
                <>
                  {/* Action Name */}
                  <div className="space-y-3">
                    <label className="text-[10px] font-black uppercase tracking-widest">Action Label</label>
                    <input 
                      type="text"
                      value={newAction.label}
                      onChange={(e) => setNewAction({...newAction, label: e.target.value})}
                      placeholder="e.g., Daily Prospecting"
                      className="w-full bg-slate-50 border-none rounded-2xl px-6 py-4 text-[13px] font-bold focus:ring-2 focus:ring-black transition-all"
                    />
                  </div>

              {/* Action Type */}
              <div className="grid grid-cols-3 gap-4">
                {[
                  { id: 'automation', label: 'Automation', icon: Zap, desc: 'Sequence of tasks' },
                  { id: 'feature', label: 'Feature', icon: LayoutGrid, desc: 'Open specific UI' },
                  { id: 'tool', label: 'Tool', icon: PenTool, desc: 'AI Tool shortcut' }
                ].map(type => (
                  <button 
                    key={type.id}
                    onClick={() => setNewAction({...newAction, type: type.id as any})}
                    className={`p-6 rounded-[32px] border-2 transition-all text-left ${
                      newAction.type === type.id ? 'border-black bg-black text-white' : 'border-slate-100 bg-slate-50 hover:border-slate-200'
                    }`}
                  >
                    <type.icon className={`w-6 h-6 mb-4 ${newAction.type === type.id ? 'text-white' : 'text-black'}`} />
                    <p className="text-[11px] font-black uppercase tracking-widest mb-1">{type.label}</p>
                    <p className={`text-[9px] font-bold uppercase tracking-widest opacity-60`}>{type.desc}</p>
                  </button>
                ))}
              </div>

              {/* Conditional Config */}
              {newAction.type === 'automation' && (
                <div className="space-y-4">
                  <label className="text-[10px] font-black uppercase tracking-widest">Automation Formula</label>
                  <div className="flex flex-wrap gap-2 p-6 bg-slate-50 rounded-[32px] border border-slate-100">
                    {newAction.formula?.map((step, i) => (
                      <div key={i} className="flex items-center gap-2 bg-white border border-slate-200 px-4 py-2 rounded-xl text-[10px] font-bold shadow-sm">
                        {step}
                        <button onClick={() => {
                          const f = [...(newAction.formula || [])];
                          f.splice(i, 1);
                          setNewAction({...newAction, formula: f});
                        }}>
                          <X className="w-3 h-3 text-red-500" />
                        </button>
                      </div>
                    ))}
                    <div className="relative group">
                      <button className="px-4 py-2 bg-black text-white rounded-xl text-[10px] font-bold hover:bg-slate-800 transition-all">
                        + Add Step
                      </button>
                      <div className="absolute top-full left-0 mt-2 w-48 bg-white border border-slate-100 rounded-2xl shadow-2xl p-2 hidden group-hover:block z-50">
                        {['Call', 'Send Email', 'LinkedIn Connect', 'Update CRM', 'Research'].map(step => (
                          <button 
                            key={step}
                            onClick={() => setNewAction({...newAction, formula: [...(newAction.formula || []), step]})}
                            className="w-full text-left px-4 py-2 hover:bg-slate-50 rounded-xl text-[10px] font-bold"
                          >
                            {step}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {newAction.type === 'feature' && (
                <div className="space-y-4">
                  <label className="text-[10px] font-black uppercase tracking-widest">Select Feature</label>
                  <div className="grid grid-cols-2 gap-4">
                    {[
                      { id: 'prospecting', label: 'Prospecting Tool', icon: Globe },
                      { id: 'database', label: 'Neural Network', icon: Database }
                    ].map(feat => (
                      <button 
                        key={feat.id}
                        onClick={() => setNewAction({...newAction, featureId: feat.id, icon: feat.icon.name})}
                        className={`p-4 rounded-2xl border transition-all flex items-center gap-3 ${
                          newAction.featureId === feat.id ? 'border-black bg-black/5' : 'border-slate-100 hover:border-slate-200'
                        }`}
                      >
                        <feat.icon className="w-4 h-4" />
                        <span className="text-[11px] font-bold">{feat.label}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </>
            )}
          </div>

            <div className="p-8 bg-slate-50 border-t border-slate-100 flex gap-4">
              <button 
                onClick={handleAddAction}
                className="flex-1 py-4 bg-black text-white text-[12px] font-black uppercase tracking-[0.2em] rounded-2xl hover:bg-slate-800 transition-all shadow-xl active:scale-95"
              >
                Create Action
              </button>
              <button 
                onClick={() => setIsAddingAction(false)}
                className="px-8 py-4 bg-white border border-slate-200 text-black text-[12px] font-black uppercase tracking-[0.2em] rounded-2xl hover:bg-slate-50 transition-all"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Enterprise Manager Modal */}
      {isManagingEnterprise && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
          <EnterpriseManager 
            initialData={enterpriseInitialName ? { name: enterpriseInitialName } : null}
            onClose={() => setIsManagingEnterprise(false)}
            onComplete={(ent: any) => {
              handleSend(`Enterprise node synchronized: ${ent.name}. Record updated in the Thorne Neural Network.`);
              setIsManagingEnterprise(false);
            }}
          />
        </div>
      )}
    </div>
  );
};
