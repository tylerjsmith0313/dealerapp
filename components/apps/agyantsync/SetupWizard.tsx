
import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Check, ChevronRight, ChevronLeft, Rocket, Target, Zap, Activity, BarChart3, Users, Globe, Database } from 'lucide-react';
import { db } from '../../../lib/database';
import { useApp } from '../../../App';
import { generateInitialNodes } from '../../../lib/nodeGenerator';

interface SetupWizardProps {
  onComplete: () => void;
  onClose: () => void;
}

const INDUSTRIES = [
  "Automotive Vendor",
  "Automotive Sales",
  "Insurance Sales",
  "Powersports Sales",
  "Powersports Vendor",
  "Gym & Fitness Studio",
  "Barber Shop & Salon",
  "Tattoo Studio",
  "Freight & Logistics Broker"
];

const GOALS = [
  { id: 'fresh-data', label: 'Fresh Data', icon: <Database className="w-4 h-4" /> },
  { id: 'enrichment', label: 'Data Enrichment', icon: <Zap className="w-4 h-4" /> },
  { id: 'crm', label: 'Data Management & CRM', icon: <Users className="w-4 h-4" /> },
  { id: 'automation', label: 'Automation', icon: <Activity className="w-4 h-4" /> },
  { id: 'ai-assistant', label: 'AI Sales Assistant', icon: <Rocket className="w-4 h-4" /> },
  { id: 'nurturing', label: 'Lead nurturing', icon: <Target className="w-4 h-4" /> },
  { id: 'social', label: 'Social Media Management', icon: <Globe className="w-4 h-4" /> },
  { id: 'website', label: 'Website Services', icon: <BarChart3 className="w-4 h-4" /> }
];

const AUTOMATIONS = [
  { id: 'transactional', label: 'Transactional emails', desc: 'Purchases, lead form auto responders, receipts, invoices, reminders, etc.' },
  { id: 'cold-outreach', label: 'Cold outreach', desc: 'Automated cold email and LinkedIn sequences.' },
  { id: 'email-blasts', label: 'Email blasts', desc: 'Mass communication for announcements and promotions.' },
  { id: 'warm-outreach', label: 'Warm outreach', desc: 'Follow-ups for existing leads and customers.' },
  { id: 'lead-qualification', label: 'Lead qualification', desc: 'AI-driven scoring and qualification of new leads.' },
  { id: 'referral', label: 'Referral generation', desc: 'Automated referral request workflows.' },
  { id: 'sales-velocity', label: 'Sales velocity', desc: 'Optimizing the speed of your sales pipeline.' },
  { id: 'win-back', label: 'Re-activation/win back', desc: 'Re-engaging dormant or lost customers.' }
];

export const SetupWizard: React.FC<SetupWizardProps> = ({ onComplete, onClose }) => {
  const { tenantId } = useApp();
  const [step, setStep] = useState(1);
  const [industry, setIndustry] = useState('');
  const [selectedGoals, setSelectedGoals] = useState<string[]>([]);
  const [selectedAutomations, setSelectedAutomations] = useState<string[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleNext = () => setStep(s => s + 1);
  const handleBack = () => setStep(s => s - 1);

  const toggleGoal = (id: string) => {
    setSelectedGoals(prev => 
      prev.includes(id) ? prev.filter(g => g !== id) : [...prev, id]
    );
  };

  const toggleAutomation = (id: string) => {
    setSelectedAutomations(prev => 
      prev.includes(id) ? prev.filter(a => a !== id) : [...prev, id]
    );
  };

  const handleSubmit = async () => {
    if (!tenantId) return;
    setIsSubmitting(true);
    try {
      // 1. Save Setup
      const { error: setupError } = await db.agyantsync.saveSetup({
        tenant_id: tenantId,
        industry,
        goals: selectedGoals,
        automations: selectedAutomations,
        is_completed: true,
        updated_at: new Date().toISOString()
      });

      if (setupError) throw setupError;

      // 2. Generate Initial Nodes
      const initialNodes = generateInitialNodes(tenantId, industry, selectedGoals);
      const { error: nodeError } = await db.agyantsync.createNodes(initialNodes);
      
      if (nodeError) throw nodeError;

      onComplete();
    } catch (err: any) {
      console.error("Setup failed:", err);
      const message = err.message || "Failed to save setup. Please check your connection and try again.";
      alert(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[100] bg-slate-900/40 backdrop-blur-xl flex items-center justify-center p-4">
      <motion.div 
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        className="bg-white w-full max-w-4xl rounded-[40px] shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
      >
        {/* Header */}
        <div className="p-8 border-b border-slate-100 flex justify-between items-center relative">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-indigo-600 rounded-2xl flex items-center justify-center text-white shadow-lg shadow-indigo-100">
              <Rocket className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-xl font-black text-slate-900 tracking-tight uppercase">AgyntSync Setup</h2>
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Step {step} of 4</p>
            </div>
          </div>
          <div className="flex gap-1 mr-12">
            {[1, 2, 3, 4].map(s => (
              <div 
                key={s} 
                className={`w-8 h-1.5 rounded-full transition-all duration-500 ${s <= step ? 'bg-indigo-600' : 'bg-slate-100'}`}
              />
            ))}
          </div>
          
          <button 
            onClick={onClose}
            className="absolute top-6 right-6 p-2 hover:bg-slate-100 rounded-xl text-slate-900 transition-all z-20"
            title="Close and return to dashboard"
          >
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={4} stroke="currentColor" className="w-8 h-8">
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-8 custom-scrollbar">
          <AnimatePresence mode="wait">
            {step === 1 && (
              <motion.div 
                key="step1"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-8"
              >
                <div className="max-w-2xl">
                  <h3 className="text-3xl font-black text-slate-900 tracking-tighter uppercase leading-tight mb-4">
                    Welcome to the Neural Orchestration Layer
                  </h3>
                  <p className="text-slate-500 text-sm leading-relaxed">
                    AgyntSync automates your entire sales and marketing lifecycle. Before we activate the neural nodes, we need to understand your business landscape and objectives.
                  </p>
                </div>

                <div className="bg-slate-50 rounded-3xl p-8 border border-slate-100">
                  <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-8">Automation Architecture Tree</h4>
                  <div className="relative flex flex-col items-center">
                    {/* Root Node */}
                    <div className="w-48 p-4 bg-indigo-600 rounded-2xl text-white text-center shadow-xl shadow-indigo-100 z-10">
                      <p className="text-[10px] font-black uppercase tracking-widest">AgyntSync Core</p>
                    </div>
                    
                    {/* Connections */}
                    <div className="w-px h-12 bg-indigo-200"></div>
                    
                    <div className="grid grid-cols-3 gap-8 w-full relative">
                      <div className="absolute top-0 left-1/4 right-1/4 h-px bg-indigo-200"></div>
                      
                      {/* Branch 1 */}
                      <div className="flex flex-col items-center">
                        <div className="w-px h-8 bg-indigo-200"></div>
                        <div className="w-full p-3 bg-white border border-slate-200 rounded-xl text-center shadow-sm">
                          <p className="text-[9px] font-bold text-slate-600 uppercase tracking-widest">Inbound</p>
                        </div>
                        <div className="w-px h-6 bg-indigo-100"></div>
                        <div className="space-y-2 w-full">
                          <div className="p-2 bg-slate-50 rounded-lg text-[8px] font-bold text-slate-400 text-center uppercase">Auto-Responders</div>
                          <div className="p-2 bg-slate-50 rounded-lg text-[8px] font-bold text-slate-400 text-center uppercase">Qualification</div>
                        </div>
                      </div>

                      {/* Branch 2 */}
                      <div className="flex flex-col items-center">
                        <div className="w-px h-8 bg-indigo-200"></div>
                        <div className="w-full p-3 bg-white border border-slate-200 rounded-xl text-center shadow-sm">
                          <p className="text-[9px] font-bold text-slate-600 uppercase tracking-widest">Outbound</p>
                        </div>
                        <div className="w-px h-6 bg-indigo-100"></div>
                        <div className="space-y-2 w-full">
                          <div className="p-2 bg-slate-50 rounded-lg text-[8px] font-bold text-slate-400 text-center uppercase">Cold Sequences</div>
                          <div className="p-2 bg-slate-50 rounded-lg text-[8px] font-bold text-slate-400 text-center uppercase">Warm Outreach</div>
                        </div>
                      </div>

                      {/* Branch 3 */}
                      <div className="flex flex-col items-center">
                        <div className="w-px h-8 bg-indigo-200"></div>
                        <div className="w-full p-3 bg-white border border-slate-200 rounded-xl text-center shadow-sm">
                          <p className="text-[9px] font-bold text-slate-600 uppercase tracking-widest">Retention</p>
                        </div>
                        <div className="w-px h-6 bg-indigo-100"></div>
                        <div className="space-y-2 w-full">
                          <div className="p-2 bg-slate-50 rounded-lg text-[8px] font-bold text-slate-400 text-center uppercase">Referrals</div>
                          <div className="p-2 bg-slate-50 rounded-lg text-[8px] font-bold text-slate-400 text-center uppercase">Win-Back</div>
                        </div>
                      </div>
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
                className="space-y-8"
              >
                <div>
                  <h3 className="text-2xl font-black text-slate-900 tracking-tighter uppercase mb-2">Select Your Industry</h3>
                  <p className="text-slate-500 text-sm">This helps us tailor the automation templates to your specific market.</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                  {INDUSTRIES.map(ind => (
                    <button
                      key={ind}
                      onClick={() => setIndustry(ind)}
                      className={`p-4 rounded-2xl text-left border transition-all ${
                        industry === ind 
                        ? 'bg-indigo-600 border-indigo-600 text-white shadow-lg shadow-indigo-100' 
                        : 'bg-white border-slate-100 text-slate-600 hover:border-indigo-200'
                      }`}
                    >
                      <p className="text-[11px] font-black uppercase tracking-widest">{ind}</p>
                    </button>
                  ))}
                </div>
              </motion.div>
            )}

            {step === 3 && (
              <motion.div 
                key="step3"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-8"
              >
                <div>
                  <h3 className="text-2xl font-black text-slate-900 tracking-tighter uppercase mb-2">Business Goals</h3>
                  <p className="text-slate-500 text-sm">What are you looking to achieve with AgyntSync? Select all that apply.</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {GOALS.map(goal => (
                    <button
                      key={goal.id}
                      onClick={() => toggleGoal(goal.id)}
                      className={`p-6 rounded-3xl text-left border transition-all flex items-center gap-4 ${
                        selectedGoals.includes(goal.id)
                        ? 'bg-indigo-50 border-indigo-200 text-indigo-900 shadow-sm' 
                        : 'bg-white border-slate-100 text-slate-600 hover:border-slate-200'
                      }`}
                    >
                      <div className={`w-10 h-10 rounded-xl flex items-center justify-center transition-colors ${
                        selectedGoals.includes(goal.id) ? 'bg-indigo-600 text-white' : 'bg-slate-50 text-slate-400'
                      }`}>
                        {goal.icon}
                      </div>
                      <div className="flex-1">
                        <p className="text-[11px] font-black uppercase tracking-widest">{goal.label}</p>
                      </div>
                      {selectedGoals.includes(goal.id) && <Check className="w-4 h-4 text-indigo-600" />}
                    </button>
                  ))}
                </div>
              </motion.div>
            )}

            {step === 4 && (
              <motion.div 
                key="step4"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-8"
              >
                <div>
                  <h3 className="text-2xl font-black text-slate-900 tracking-tighter uppercase mb-2">Automation Services</h3>
                  <p className="text-slate-500 text-sm">Select the automation workflows you want to activate initially.</p>
                </div>

                <div className="grid grid-cols-1 gap-3">
                  {AUTOMATIONS.map(auto => (
                    <button
                      key={auto.id}
                      onClick={() => toggleAutomation(auto.id)}
                      className={`p-5 rounded-2xl text-left border transition-all flex items-start gap-4 ${
                        selectedAutomations.includes(auto.id)
                        ? 'bg-indigo-50 border-indigo-200 shadow-sm' 
                        : 'bg-white border-slate-100 hover:border-slate-200'
                      }`}
                    >
                      <div className={`mt-1 w-5 h-5 rounded-md border-2 flex items-center justify-center transition-all ${
                        selectedAutomations.includes(auto.id) ? 'bg-indigo-600 border-indigo-600' : 'bg-slate-100 border-slate-200'
                      }`}>
                        {selectedAutomations.includes(auto.id) && <Check className="w-3 h-3 text-white" />}
                      </div>
                      <div>
                        <p className={`text-[11px] font-black uppercase tracking-widest mb-1 ${
                          selectedAutomations.includes(auto.id) ? 'text-indigo-900' : 'text-slate-900'
                        }`}>{auto.label}</p>
                        <p className="text-[10px] font-medium text-slate-400 leading-relaxed">{auto.desc}</p>
                      </div>
                    </button>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Footer */}
        <div className="p-8 border-t border-slate-100 bg-slate-50/50 flex justify-between items-center">
          <button
            onClick={handleBack}
            disabled={step === 1}
            className={`flex items-center gap-2 px-6 py-3 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all ${
              step === 1 ? 'opacity-0 pointer-events-none' : 'text-slate-400 hover:text-slate-600 hover:bg-slate-100'
            }`}
          >
            <ChevronLeft className="w-4 h-4" />
            Back
          </button>

          {step < 4 ? (
            <button
              onClick={handleNext}
              disabled={step === 2 && !industry}
              className={`flex items-center gap-2 px-8 py-3 bg-indigo-600 text-white rounded-2xl text-[10px] font-black uppercase tracking-widest shadow-lg shadow-indigo-100 hover:bg-indigo-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed`}
            >
              Continue
              <ChevronRight className="w-4 h-4" />
            </button>
          ) : (
            <button
              onClick={handleSubmit}
              disabled={isSubmitting || selectedAutomations.length === 0}
              className={`flex items-center gap-2 px-10 py-3 bg-indigo-600 text-white rounded-2xl text-[10px] font-black uppercase tracking-widest shadow-lg shadow-indigo-100 hover:bg-indigo-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed`}
            >
              {isSubmitting ? 'Activating Layer...' : 'Complete Setup'}
              <Check className="w-4 h-4" />
            </button>
          )}
        </div>
      </motion.div>
    </div>
  );
};
