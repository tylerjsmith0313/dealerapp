
import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, CheckCircle2, Building2, Users, MapPin, Search, ArrowRight, Loader2, ThumbsUp, ShieldCheck, Target } from 'lucide-react';
import { db } from '../../lib/database';

interface LeadProcessModalProps {
  contact: any;
  onClose: () => void;
  onUpdate?: (updated: any) => void;
}

export const LeadProcessModal: React.FC<LeadProcessModalProps> = ({ contact, onClose, onUpdate }) => {
  const [step, setStep] = useState(1);
  const [isSaving, setIsSaving] = useState(false);
  const [enterprises, setEnterprises] = useState<any[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearching, setIsSearching] = useState(false);

  const [formData, setFormData] = useState({
    first_name: contact.first_name || '',
    last_name: contact.last_name || '',
    email: contact.email || '',
    phone: contact.phone || '',
    has_decision_maker: contact.has_decision_maker || false,
    spoke_to_decision_maker: contact.spoke_to_decision_maker || false,
    conversation_response: contact.conversation_response || '',
    is_enterprise_lead: contact.is_enterprise_lead || false,
    enterprise_id: contact.enterprise_id || null,
    lead_type: contact.lead_type || 'LOCATION',
    is_verified: contact.is_verified || false
  });

  const [newEnterpriseName, setNewEnterpriseName] = useState('');
  const [isCreatingEnterprise, setIsCreatingEnterprise] = useState(false);
  const [suggestedEnterprise, setSuggestedEnterprise] = useState<any | null>(null);

  useEffect(() => {
    if (contact.company && step === 1 && !searchQuery) {
      setSearchQuery(contact.company);
      handleSuggestEnterprise(contact.company);
    }
  }, [contact.company, step]);

  const handleSuggestEnterprise = async (companyName: string) => {
    try {
      const { data: existingEnts } = await db.enterprise.search(contact.tenant_id, companyName);
      if (existingEnts && existingEnts.length > 0) {
        // Simple fuzzy match for suggestion
        const match = existingEnts.find(e => 
          e.name.toLowerCase().includes(companyName.toLowerCase()) || 
          companyName.toLowerCase().includes(e.name.toLowerCase())
        );
        if (match) setSuggestedEnterprise(match);
      }
    } catch (err) {
      console.error('Failed to suggest enterprise:', err);
    }
  };

  useEffect(() => {
    if (searchQuery.length > 1) {
      const delayDebounceFn = setTimeout(async () => {
        setIsSearching(true);
        try {
          const res = await db.enterprise.search(contact.tenant_id, searchQuery);
          setEnterprises(res.data || []);
        } finally {
          setIsSearching(false);
        }
      }, 300);
      return () => clearTimeout(delayDebounceFn);
    }
  }, [searchQuery]);

  const handleCreateEnterprise = async () => {
    if (!newEnterpriseName) return;
    setIsCreatingEnterprise(true);
    try {
      const { data, error } = await db.enterprise.create(
        contact.tenant_id,
        { name: newEnterpriseName }
      );
      if (!error && data) {
        setFormData({ ...formData, enterprise_id: data.id });
        setStep(2);
      }
    } finally {
      setIsCreatingEnterprise(false);
    }
  };

  const handleSave = async () => {
    setIsSaving(true);
    try {
      const { data, error } = await db.contacts.update(contact.id, {
        ...formData,
        status: 'QUALIFIED' // Move from LEAD to QUALIFIED after process
      });
      if (!error && data) {
        if (onUpdate) onUpdate(data);
        onClose();
      }
    } catch (err) {
      console.error('Failed to update lead process:', err);
    } finally {
      setIsSaving(false);
    }
  };

  const logOutreachActivity = async () => {
    try {
      await db.communications.create({
        tenant_id: contact.tenant_id,
        contact_id: contact.id,
        type: 'Call',
        subject: 'Outreach Call',
        content: `Initiated outreach call to ${formData.first_name} ${formData.last_name} at ${contact.company}.`,
        status: 'Completed',
        direction: 'Outbound'
      });
      
      // Also update contact details in case they were changed in the form
      await db.contacts.update(contact.id, {
        first_name: formData.first_name,
        last_name: formData.last_name,
        email: formData.email,
        phone: formData.phone
      });
    } catch (err) {
      console.error('Failed to log outreach activity:', err);
    }
  };

  return (
    <div className="fixed inset-0 z-[110] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-md animate-in fade-in duration-300" onClick={onClose} />
      
      <motion.div 
        initial={{ scale: 0.9, opacity: 0, y: 20 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        className="relative bg-white w-full max-w-lg rounded-[42px] shadow-2xl border border-white overflow-hidden flex flex-col"
      >
        {/* Header */}
        <div className="p-8 pb-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-indigo-50 rounded-2xl flex items-center justify-center">
              <ShieldCheck className="w-6 h-6 text-indigo-600" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-slate-900 uppercase tracking-tight">Lead Ingestion Protocol</h2>
              <p className="text-[10px] font-semibold text-slate-400 uppercase tracking-widest">Neural Insertion Phase: {step} of 6</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-slate-50 rounded-full transition-colors">
            <X className="w-5 h-5 text-slate-400" />
          </button>
        </div>

        <div className="p-8 pt-4 space-y-8">
          {/* Progress Bar */}
          <div className="flex gap-2">
            {[1, 2, 3, 4, 5, 6].map(i => (
              <div key={i} className={`h-1.5 flex-1 rounded-full transition-all duration-500 ${step >= i ? 'bg-indigo-600' : 'bg-slate-100'}`} />
            ))}
          </div>

          <AnimatePresence mode="wait">
            {step === 1 && (
              <motion.div 
                key="step1"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-6"
              >
                <div>
                  <h3 className="text-lg font-bold text-slate-900 uppercase tracking-tight mb-2">Enterprise Association</h3>
                  <p className="text-xs font-semibold text-slate-400 uppercase tracking-widest leading-relaxed">
                    Does {contact.company} belong to an enterprise or would you like to create a new one?
                  </p>
                </div>

                <div className="space-y-4">
                  <div className="relative">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <input 
                      type="text"
                      placeholder="Search Existing Enterprises..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="w-full pl-12 pr-4 py-4 bg-white border border-slate-200 rounded-2xl text-xs font-bold focus:ring-2 ring-indigo-500/10 transition-all"
                    />
                  </div>

                  <div className="max-h-40 overflow-y-auto space-y-2 custom-scrollbar">
                    {suggestedEnterprise && !formData.enterprise_id && (
                      <div className="p-4 bg-indigo-50/50 border border-indigo-100 rounded-xl mb-2">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <ShieldCheck className="w-3 h-3 text-indigo-600" />
                            <span className="text-[9px] font-bold text-indigo-600 uppercase tracking-widest">AI Suggestion</span>
                          </div>
                          <button 
                            onClick={() => {
                              setFormData({...formData, enterprise_id: suggestedEnterprise.id});
                              setStep(2);
                            }}
                            className="text-[9px] font-black text-indigo-600 uppercase tracking-widest hover:underline"
                          >
                            Pair Now
                          </button>
                        </div>
                        <p className="text-[10px] font-bold text-slate-700 mt-1 uppercase tracking-tight">{suggestedEnterprise.name}</p>
                      </div>
                    )}

                    {isSearching ? (
                      <div className="flex items-center justify-center py-4">
                        <Loader2 className="w-4 h-4 animate-spin text-slate-300" />
                      </div>
                    ) : enterprises.map(ent => (
                      <button 
                        key={ent.id}
                        onClick={() => {
                          setFormData({...formData, enterprise_id: ent.id});
                          setStep(2);
                        }}
                        className={`w-full p-4 rounded-xl text-left flex items-center justify-between transition-all ${
                          formData.enterprise_id === ent.id ? 'bg-indigo-50 border-indigo-200 border' : 'hover:bg-slate-50 border border-transparent'
                        }`}
                      >
                        <span className="text-[10px] font-bold uppercase tracking-tight">{ent.name}</span>
                        {formData.enterprise_id === ent.id && <CheckCircle2 className="w-4 h-4 text-indigo-600" />}
                      </button>
                    ))}
                  </div>

                  <div className="pt-4 border-t border-slate-100">
                    <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest mb-3">Or Create New Enterprise</p>
                    <div className="flex gap-2">
                      <input 
                        type="text"
                        placeholder="Enterprise Name..."
                        value={newEnterpriseName}
                        onChange={(e) => setNewEnterpriseName(e.target.value)}
                        className="flex-1 px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold focus:ring-2 ring-indigo-500/10 transition-all"
                      />
                      <button 
                        onClick={handleCreateEnterprise}
                        disabled={!newEnterpriseName || isCreatingEnterprise}
                        className="px-4 py-3 bg-black text-white rounded-xl text-[9px] font-bold uppercase tracking-widest hover:bg-slate-800 transition-all disabled:opacity-50"
                      >
                        {isCreatingEnterprise ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Create'}
                      </button>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {step === 2 && (
              <motion.div 
                key="step2"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-6"
              >
                <div className="text-center">
                  <div className="w-16 h-16 bg-emerald-50 rounded-full flex items-center justify-center mx-auto mb-4">
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-8 h-8 text-emerald-600">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 6.75c0 8.284 6.716 15 15 15h2.25a2.25 2.25 0 0 0 2.25-2.25v-1.372c0-.516-.351-.966-.852-1.091l-4.423-1.106c-.44-.11-.902.055-1.173.417l-.97 1.293c-.282.376-.769.542-1.21.38a12.035 12.035 0 0 1-7.143-7.143c-.162-.441.004-.928.38-1.21l1.293-.97c.363-.271.527-.734.417-1.173L6.963 3.102a1.125 1.125 0 0 0-1.091-.852H4.5A2.25 2.25 0 0 0 2.25 4.5v2.25Z" />
                    </svg>
                  </div>
                  <h3 className="text-xl font-bold text-slate-900 uppercase tracking-tight mb-2">Initiate Outreach</h3>
                  <p className="text-[10px] font-semibold text-slate-400 uppercase tracking-widest leading-relaxed mb-6">
                    Verify contact details and place the call to begin qualification.
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-[9px] font-bold text-slate-400 uppercase tracking-widest ml-1">First Name</label>
                    <input 
                      type="text"
                      value={formData.first_name}
                      onChange={(e) => setFormData({...formData, first_name: e.target.value})}
                      className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold focus:ring-2 ring-indigo-500/10 transition-all"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[9px] font-bold text-slate-400 uppercase tracking-widest ml-1">Last Name</label>
                    <input 
                      type="text"
                      value={formData.last_name}
                      onChange={(e) => setFormData({...formData, last_name: e.target.value})}
                      className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold focus:ring-2 ring-indigo-500/10 transition-all"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[9px] font-bold text-slate-400 uppercase tracking-widest ml-1">Email Address</label>
                  <input 
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData({...formData, email: e.target.value})}
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold focus:ring-2 ring-indigo-500/10 transition-all"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-[9px] font-bold text-slate-400 uppercase tracking-widest ml-1">Phone Number</label>
                  <input 
                    type="tel"
                    value={formData.phone}
                    onChange={(e) => setFormData({...formData, phone: e.target.value})}
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold focus:ring-2 ring-indigo-500/10 transition-all"
                  />
                </div>

                <button 
                  onClick={() => {
                    logOutreachActivity();
                    setStep(3);
                  }}
                  className="w-full py-4 bg-indigo-600 text-white rounded-2xl text-[10px] font-bold uppercase tracking-widest hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-600/20"
                >
                  I Have Placed the Call
                </button>
              </motion.div>
            )}

            {step === 3 && (
              <motion.div 
                key="step3"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-6"
              >
                <div>
                  <h3 className="text-lg font-bold text-slate-900 uppercase tracking-tight mb-2">Decision Maker Identified?</h3>
                  <p className="text-xs font-semibold text-slate-400 uppercase tracking-widest leading-relaxed">
                    Were you able to identify the primary decision maker during the call?
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <button 
                    onClick={() => {
                      setFormData({...formData, has_decision_maker: true});
                      setStep(4);
                    }}
                    className="p-6 rounded-[24px] border-2 border-slate-100 hover:border-indigo-600 bg-white hover:bg-indigo-50 transition-all flex flex-col items-center gap-3 group"
                  >
                    <div className="w-10 h-10 rounded-xl bg-slate-50 group-hover:bg-indigo-600 group-hover:text-white flex items-center justify-center text-slate-400 transition-all">
                      <CheckCircle2 className="w-5 h-5" />
                    </div>
                    <span className="text-[10px] font-bold uppercase tracking-widest">Yes, Identified</span>
                  </button>
                  <button 
                    onClick={() => {
                      setFormData({...formData, has_decision_maker: false});
                      setStep(4);
                    }}
                    className="p-6 rounded-[24px] border-2 border-slate-100 hover:border-rose-600 bg-white hover:bg-rose-50 transition-all flex flex-col items-center gap-3 group"
                  >
                    <div className="w-10 h-10 rounded-xl bg-slate-50 group-hover:bg-rose-600 group-hover:text-white flex items-center justify-center text-slate-400 transition-all">
                      <X className="w-5 h-5" />
                    </div>
                    <span className="text-[10px] font-bold uppercase tracking-widest">Not Yet</span>
                  </button>
                </div>
              </motion.div>
            )}

            {step === 4 && (
              <motion.div 
                key="step4"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-6"
              >
                <div>
                  <h3 className="text-lg font-bold text-slate-900 uppercase tracking-tight mb-2">Conversation Status</h3>
                  <p className="text-xs font-semibold text-slate-400 uppercase tracking-widest leading-relaxed">
                    Did you successfully speak with the decision maker?
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <button 
                    onClick={() => {
                      setFormData({...formData, spoke_to_decision_maker: true});
                      setStep(5);
                    }}
                    className="p-6 rounded-[24px] border-2 border-slate-100 hover:border-indigo-600 bg-white hover:bg-indigo-50 transition-all flex flex-col items-center gap-3 group"
                  >
                    <div className="w-10 h-10 rounded-xl bg-slate-50 group-hover:bg-indigo-600 group-hover:text-white flex items-center justify-center text-slate-400 transition-all">
                      <ThumbsUp className="w-5 h-5" />
                    </div>
                    <span className="text-[10px] font-bold uppercase tracking-widest">Yes, Spoke</span>
                  </button>
                  <button 
                    onClick={() => {
                      setFormData({...formData, spoke_to_decision_maker: false});
                      setStep(5);
                    }}
                    className="p-6 rounded-[24px] border-2 border-slate-100 hover:border-slate-400 bg-white hover:bg-slate-50 transition-all flex flex-col items-center gap-3 group"
                  >
                    <div className="w-10 h-10 rounded-xl bg-slate-50 group-hover:bg-slate-600 group-hover:text-white flex items-center justify-center text-slate-400 transition-all">
                      <ArrowRight className="w-5 h-5" />
                    </div>
                    <span className="text-[10px] font-bold uppercase tracking-widest">No / Left VM</span>
                  </button>
                </div>
              </motion.div>
            )}

            {step === 5 && (
              <motion.div 
                key="step5"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-6"
              >
                <div>
                  <h3 className="text-lg font-bold text-slate-900 uppercase tracking-tight mb-2">Conversation Response</h3>
                  <p className="text-xs font-semibold text-slate-400 uppercase tracking-widest leading-relaxed">
                    What was the outcome or response from the conversation?
                  </p>
                </div>

                <textarea 
                  value={formData.conversation_response}
                  onChange={(e) => setFormData({...formData, conversation_response: e.target.value})}
                  placeholder="Enter details of the response..."
                  className="w-full h-32 p-4 bg-slate-50 border border-slate-200 rounded-2xl text-xs font-bold focus:ring-2 ring-indigo-500/10 transition-all resize-none"
                />
              </motion.div>
            )}

            {step === 6 && (
              <motion.div 
                key="step6"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-6 text-center"
              >
                <div className="w-20 h-20 bg-indigo-50 rounded-[32px] flex items-center justify-center mx-auto mb-6">
                  <Target className="w-10 h-10 text-indigo-600" />
                </div>
                <div>
                  <h3 className="text-2xl font-bold text-slate-900 uppercase tracking-tight mb-2">Opportunity Detected</h3>
                  <p className="text-sm font-semibold text-slate-400 uppercase tracking-widest leading-relaxed mb-8">
                    Based on the discovery notes, this lead shows high potential. Would you like to initialize an opportunity node in the Thorne Neural Network?
                  </p>
                </div>

                <div className="flex flex-col gap-3">
                  <button 
                    onClick={handleSave}
                    className="w-full py-4 bg-black text-white rounded-2xl text-[10px] font-bold uppercase tracking-widest hover:bg-slate-800 transition-all shadow-xl shadow-black/10"
                  >
                    Initialize Opportunity
                  </button>
                  <button 
                    onClick={handleSave}
                    className="w-full py-4 bg-slate-50 text-slate-600 rounded-2xl text-[10px] font-bold uppercase tracking-widest hover:bg-slate-100 transition-all"
                  >
                    Skip for Now
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Footer */}
        <div className="p-8 bg-slate-50/50 border-t border-slate-100 flex items-center justify-between">
          <button 
            onClick={() => step > 1 ? setStep(step - 1) : onClose()}
            className="px-6 py-3 text-[10px] font-black uppercase tracking-widest text-slate-400 hover:text-slate-600 transition-colors"
          >
            {step === 1 ? 'Cancel' : 'Back'}
          </button>
          
          <button 
            onClick={() => step < 6 ? setStep(step + 1) : handleSave()}
            disabled={isSaving || (step === 1 && !formData.enterprise_id)}
            className="px-8 py-3 bg-black text-white rounded-2xl text-[10px] font-bold uppercase tracking-widest flex items-center gap-2 hover:bg-slate-800 transition-all shadow-xl shadow-black/10 disabled:opacity-50"
          >
            {isSaving ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <>
                {step === 6 ? 'Finalize Profile' : 'Next Step'}
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </div>
      </motion.div>
    </div>
  );
};
