import React, { useState } from 'react';
import { X, Phone, UserPlus, CheckCircle2, AlertCircle, Clock, PhoneOff, User, Mail, Briefcase, Save, Loader2 } from 'lucide-react';
import { db } from '../../lib/database';
import { useApp } from '../../App';

interface LeadWizardProps {
  lead: any;
  onClose: () => void;
  onComplete: () => void;
}

type Step = 'DISPOSITION' | 'IDENTIFY_CONTACT' | 'CONTACT_INFO' | 'SUMMARY';
type Disposition = 'Connected-Positive' | 'Connected-Negative' | 'No Answer/VM' | 'No Answer/No Message Left';

export const LeadWizard: React.FC<LeadWizardProps> = ({ lead, onClose, onComplete }) => {
  const { tenantId } = useApp();
  const [step, setStep] = useState<Step>('DISPOSITION');
  const [disposition, setDisposition] = useState<Disposition | null>(null);
  const [contactIdentified, setContactIdentified] = useState<boolean | null>(null);
  const [contactInfo, setContactInfo] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: lead.phone || '',
    jobTitle: ''
  });
  const [isSaving, setIsSaving] = useState(false);

  const handleSave = async () => {
    if (!tenantId) return;
    setIsSaving(true);
    try {
      // 1. Log the communication (the call) on the lead record
      await db.communications.create({
        tenant_id: tenantId,
        contact_id: lead.id,
        type: 'CALL',
        subject: `Lead Qualification Call: ${disposition}`,
        body: `Call Disposition: ${disposition}. Contact Identified: ${contactIdentified ? 'Yes' : 'No'}.`,
        direction: 'OUTBOUND',
        status: 'COMPLETED'
      });

      // 2. Update the lead record (the location)
      const leadUpdates: any = {
        status: disposition === 'Connected-Positive' ? 'QUALIFIED_LOCATION' : (disposition === 'Connected-Negative' ? 'DISQUALIFIED' : 'LEAD'),
        last_contacted_at: new Date().toISOString()
      };
      await db.contacts.update(lead.id, leadUpdates);

      // 3. If a contact was identified, create a NEW contact record for the decision maker
      if (contactIdentified && contactInfo.firstName) {
        await db.contacts.create({
          tenant_id: tenantId,
          user_id: lead.user_id,
          first_name: contactInfo.firstName,
          last_name: contactInfo.lastName,
          email: contactInfo.email,
          phone: contactInfo.phone,
          company: lead.company,
          job_title: contactInfo.jobTitle,
          street_address: lead.street_address,
          city: lead.city,
          state: lead.state,
          zip: lead.zip,
          country: lead.country,
          website_url: lead.website_url,
          status: 'QUALIFIED', // This moves it to the Contacts tab
          node_integrity: 80 // High integrity since it's human-verified
        });
      }

      onComplete();
    } catch (err) {
      console.error('Wizard Save Error:', err);
      alert('Failed to save lead intelligence.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/60 backdrop-blur-md">
      <div className="bg-white w-full max-w-lg rounded-[32px] shadow-2xl overflow-hidden border border-slate-200 flex flex-col animate-in fade-in zoom-in duration-300">
        {/* Header */}
        <div className="px-8 py-6 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 bg-indigo-600 rounded-2xl flex items-center justify-center text-white shadow-lg shadow-indigo-200">
              <Phone className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-black text-slate-900 uppercase tracking-tight">Lead Qualification</h2>
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{lead.company || 'Unknown Org'}</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-slate-100 rounded-xl transition-colors text-slate-400 hover:text-slate-900">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-8 flex-1 overflow-y-auto custom-scrollbar">
          {step === 'DISPOSITION' && (
            <div className="space-y-6 animate-in slide-in-from-right-4">
              <div className="space-y-2">
                <h3 className="text-sm font-black text-slate-900 uppercase tracking-tight">Step 1: Call Disposition</h3>
                <p className="text-[11px] text-slate-500 font-medium">How did the initial outreach to {lead.phone || 'the location'} go?</p>
              </div>

              <div className="grid grid-cols-1 gap-3">
                {[
                  { id: 'Connected-Positive', icon: CheckCircle2, color: 'text-emerald-500', bg: 'bg-emerald-50' },
                  { id: 'Connected-Negative', icon: AlertCircle, color: 'text-rose-500', bg: 'bg-rose-50' },
                  { id: 'No Answer/VM', icon: Clock, color: 'text-amber-500', bg: 'bg-amber-50' },
                  { id: 'No Answer/No Message Left', icon: PhoneOff, color: 'text-slate-400', bg: 'bg-slate-50' }
                ].map((opt) => (
                  <button
                    key={opt.id}
                    onClick={() => {
                      setDisposition(opt.id as Disposition);
                      setStep('IDENTIFY_CONTACT');
                    }}
                    className="flex items-center gap-4 p-4 rounded-2xl border border-slate-100 hover:border-indigo-200 hover:bg-indigo-50/30 transition-all group text-left"
                  >
                    <div className={`w-10 h-10 ${opt.bg} ${opt.color} rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform`}>
                      <opt.icon className="w-5 h-5" />
                    </div>
                    <span className="text-xs font-bold text-slate-700 uppercase tracking-wide">{opt.id}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {step === 'IDENTIFY_CONTACT' && (
            <div className="space-y-6 animate-in slide-in-from-right-4">
              <div className="space-y-2">
                <h3 className="text-sm font-black text-slate-900 uppercase tracking-tight">Step 2: Identity Verification</h3>
                <p className="text-[11px] text-slate-500 font-medium">Were you able to identify a specific human contact during this interaction?</p>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <button
                  onClick={() => {
                    setContactIdentified(true);
                    setStep('CONTACT_INFO');
                  }}
                  className="flex flex-col items-center gap-4 p-8 rounded-3xl border border-slate-100 hover:border-emerald-200 hover:bg-emerald-50/30 transition-all group"
                >
                  <div className="w-16 h-16 bg-emerald-50 text-emerald-500 rounded-full flex items-center justify-center group-hover:scale-110 transition-transform">
                    <UserPlus className="w-8 h-8" />
                  </div>
                  <span className="text-xs font-black text-slate-900 uppercase tracking-widest">Yes, Identified</span>
                </button>

                <button
                  onClick={() => {
                    setContactIdentified(false);
                    setStep('SUMMARY');
                  }}
                  className="flex flex-col items-center gap-4 p-8 rounded-3xl border border-slate-100 hover:border-slate-200 hover:bg-slate-50 transition-all group"
                >
                  <div className="w-16 h-16 bg-slate-50 text-slate-400 rounded-full flex items-center justify-center group-hover:scale-110 transition-transform">
                    <X className="w-8 h-8" />
                  </div>
                  <span className="text-xs font-black text-slate-900 uppercase tracking-widest">No Contact</span>
                </button>
              </div>

              <button 
                onClick={() => setStep('DISPOSITION')}
                className="text-[10px] font-black text-slate-400 uppercase tracking-widest hover:text-slate-600 transition-colors"
              >
                ← Back to Disposition
              </button>
            </div>
          )}

          {step === 'CONTACT_INFO' && (
            <div className="space-y-6 animate-in slide-in-from-right-4">
              <div className="space-y-2">
                <h3 className="text-sm font-black text-slate-900 uppercase tracking-tight">Step 3: Contact Intelligence</h3>
                <p className="text-[11px] text-slate-500 font-medium">Capture the identity details for this node.</p>
              </div>

              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-[9px] font-black text-slate-500 uppercase ml-1">First Name</label>
                    <div className="relative">
                      <User className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400" />
                      <input 
                        type="text"
                        value={contactInfo.firstName}
                        onChange={e => setContactInfo({...contactInfo, firstName: e.target.value})}
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-9 pr-4 py-2.5 text-xs font-bold focus:outline-none focus:ring-2 focus:ring-indigo-500/10 transition-all"
                        placeholder="John"
                      />
                    </div>
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[9px] font-black text-slate-500 uppercase ml-1">Last Name</label>
                    <input 
                      type="text"
                      value={contactInfo.lastName}
                      onChange={e => setContactInfo({...contactInfo, lastName: e.target.value})}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs font-bold focus:outline-none focus:ring-2 focus:ring-indigo-500/10 transition-all"
                      placeholder="Doe"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[9px] font-black text-slate-500 uppercase ml-1">Email Address</label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400" />
                    <input 
                      type="email"
                      value={contactInfo.email}
                      onChange={e => setContactInfo({...contactInfo, email: e.target.value})}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-9 pr-4 py-2.5 text-xs font-bold focus:outline-none focus:ring-2 focus:ring-indigo-500/10 transition-all"
                      placeholder="john@company.com"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[9px] font-black text-slate-500 uppercase ml-1">Job Title</label>
                  <div className="relative">
                    <Briefcase className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400" />
                    <input 
                      type="text"
                      value={contactInfo.jobTitle}
                      onChange={e => setContactInfo({...contactInfo, jobTitle: e.target.value})}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-9 pr-4 py-2.5 text-xs font-bold focus:outline-none focus:ring-2 focus:ring-indigo-500/10 transition-all"
                      placeholder="Operations Manager"
                    />
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between pt-4">
                <button 
                  onClick={() => setStep('IDENTIFY_CONTACT')}
                  className="text-[10px] font-black text-slate-400 uppercase tracking-widest hover:text-slate-600 transition-colors"
                >
                  ← Back
                </button>
                <button 
                  onClick={() => setStep('SUMMARY')}
                  disabled={!contactInfo.firstName}
                  className="px-6 py-3 bg-indigo-600 text-white rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-indigo-700 transition-all active:scale-95 disabled:opacity-50"
                >
                  Review Summary
                </button>
              </div>
            </div>
          )}

          {step === 'SUMMARY' && (
            <div className="space-y-6 animate-in slide-in-from-right-4">
              <div className="space-y-2">
                <h3 className="text-sm font-black text-slate-900 uppercase tracking-tight">Final Intelligence Summary</h3>
                <p className="text-[11px] text-slate-500 font-medium">Review the captured data before committing to the Thorne Core.</p>
              </div>

              <div className="bg-slate-50 rounded-3xl p-6 space-y-4 border border-slate-100">
                <div className="flex justify-between items-center pb-3 border-b border-slate-200">
                  <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Disposition</span>
                  <span className="text-[10px] font-bold text-slate-900">{disposition}</span>
                </div>
                <div className="flex justify-between items-center pb-3 border-b border-slate-200">
                  <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Contact Identified</span>
                  <span className={`text-[10px] font-bold ${contactIdentified ? 'text-emerald-600' : 'text-rose-600'}`}>
                    {contactIdentified ? 'YES' : 'NO'}
                  </span>
                </div>
                {contactIdentified && (
                  <div className="space-y-3 pt-2">
                    <div className="flex justify-between items-center">
                      <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Name</span>
                      <span className="text-[10px] font-bold text-slate-900">{contactInfo.firstName} {contactInfo.lastName}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Email</span>
                      <span className="text-[10px] font-bold text-slate-900">{contactInfo.email || 'N/A'}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Title</span>
                      <span className="text-[10px] font-bold text-slate-900">{contactInfo.jobTitle || 'N/A'}</span>
                    </div>
                  </div>
                )}
              </div>

              <div className="flex items-center gap-3 pt-4">
                <button 
                  onClick={() => setStep(contactIdentified ? 'CONTACT_INFO' : 'IDENTIFY_CONTACT')}
                  className="flex-1 py-4 border border-slate-200 rounded-2xl text-[10px] font-black text-slate-400 uppercase tracking-widest hover:bg-slate-50 transition-all"
                >
                  Edit Data
                </button>
                <button 
                  onClick={handleSave}
                  disabled={isSaving}
                  className="flex-[2] py-4 bg-black text-white rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-zinc-800 transition-all active:scale-95 flex items-center justify-center gap-2 shadow-xl shadow-black/10"
                >
                  {isSaving ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Save className="w-4 h-4" />
                  )}
                  Commit Intelligence
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
