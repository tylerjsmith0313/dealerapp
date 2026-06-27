import React, { useState } from 'react';
import { supabase } from './lib/supabase';
import { motion, AnimatePresence } from 'framer-motion';

interface LoginScreenProps {
  onLoginSuccess: () => void;
}

const LoginScreen: React.FC<LoginScreenProps> = ({ onLoginSuccess }) => {
  const [mode, setMode] = useState<'LOGIN' | 'SIGNUP'>('LOGIN');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);

  // Form State
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  
  // Help dialogue toggle
  const [showExplainHelp, setShowExplainHelp] = useState(false);

  // Submit flow for real Supabase Sign-Up / Access
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const lowercaseEmail = email.toLowerCase().trim();

    try {
      if (mode === 'SIGNUP') {
        // Enforce validations before sending
        if (!fullName.trim()) {
          throw new Error("Please supply your full represented name.");
        }
        if (password.length < 6) {
          throw new Error("Your security password must span 6 or more characters.");
        }

        const nameParts = fullName.trim().split(/\s+/);
        const firstName = nameParts[0] || 'Jordan';
        const lastName = nameParts.slice(1).join(' ') || 'Vance';

        // Store minimal onboarding preference to localStorage so App.tsx can capture and initialize SetupWizard
        const onboardingProfile = {
          firstName,
          lastName,
          email: lowercaseEmail,
          role: 'dealer', // Enforce dealer role for registration
          onboarding_completed: false
        };
        localStorage.setItem('pending_onboarding_profile', JSON.stringify(onboardingProfile));

        if (!supabase) {
          throw new Error('Supabase client is not initialized in your environment variables.');
        }

        const { error: signUpError } = await supabase.auth.signUp({
          email: lowercaseEmail,
          password,
          options: {
            data: {
              first_name: firstName,
              last_name: lastName,
              role: 'dealer',
              onboarding_completed: false
            }
          }
        });

        if (signUpError) throw signUpError;

        alert(`Account created successfully! Welcome to Flourish. Please check ${lowercaseEmail} to complete verification or log in directly.`);
        setMode('LOGIN');
      } else {
        // LOGIN Flow
        if (!supabase) {
          throw new Error('Supabase client is not initialized in your environment variables.');
        }

        const { error: signInError } = await supabase.auth.signInWithPassword({
          email: lowercaseEmail,
          password,
        });
        if (signInError) throw signInError;
        onLoginSuccess();
      }
    } catch (err: any) {
      setError(err.message || 'Verification failed. Double check configurations.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#f8f8f8] flex items-center justify-center p-4 font-sans selection:bg-black selection:text-white">
      <div className="w-full max-w-lg">
        
        {/* Brand Greeting Header */}
        <div className="flex justify-between items-center mb-4 px-2">
          <div className="font-serif text-3xl font-black text-black cursor-default select-none">
            Flourish
          </div>
          <button 
            type="button"
            onClick={() => setShowExplainHelp(!showExplainHelp)}
            className="p-1.5 md:p-2 bg-white rounded-full text-slate-400 hover:text-black border border-slate-100 hover:shadow-[0_2px_8px_rgba(0,0,0,0.02)] transition-all flex items-center gap-1.5 text-[10px] font-black uppercase tracking-widest cursor-pointer"
          >
            {/* SVG HelpCircle Icon */}
            <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"></circle><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"></path><line x1="12" y1="17" x2="12.01" y2="17"></line></svg>
            <span>About Flow</span>
          </button>
        </div>

        {/* Explain Dialog */}
        <AnimatePresence>
          {showExplainHelp && (
            <motion.div 
              initial={{ height: 0, opacity: 0, y: -10 }}
              animate={{ height: 'auto', opacity: 1, y: 0 }}
              exit={{ height: 0, opacity: 0, y: -10 }}
              className="w-full bg-white rounded-[24px] border border-slate-100 p-6 mb-4 text-left shadow-[0_12px_36px_rgba(0,0,0,0.03)] overflow-hidden"
            >
              <h4 className="text-[10px] font-black text-slate-800 uppercase tracking-widest mb-1.5">Corporate Dealer Marketplace Platform</h4>
              <p className="text-[11px] font-semibold text-[#64748B] leading-relaxed mb-2">
                Flourish provides an elite <strong className="text-slate-900">Automotive Dealer Hub</strong>. Configure your dealership's brand presence, operational directors, corporate styling, and locations. Connect with media assets, and harness advanced auto sales integrations.
              </p>
              <ul className="text-[10px] space-y-1 font-semibold text-[#64748B] list-disc list-inside">
                <li><strong className="text-neutral-800">Design Accents:</strong> Configure custom colors, slogans, and showroom assets.</li>
                <li><strong className="text-neutral-800">Store Management:</strong> Set up solo rooftops or bulk-import multi-store locations.</li>
              </ul>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Outer Panel Card */}
        <div className="bg-white rounded-[36px] border border-slate-150 p-8 md:p-10 shadow-[0_24px_60px_rgba(0,0,0,0.06)]">
          
          {/* Header Section */}
          <div className="border-b border-slate-100 pb-7 flex justify-between items-end">
            <div className="text-left">
              <h2 className="text-2xl font-black text-slate-900 tracking-tighter uppercase leading-none mb-1.5">
                {mode === 'LOGIN' ? 'Login' : 'Register'}
              </h2>
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                {mode === 'LOGIN' 
                  ? 'Access active creative & corporate node structures' 
                  : 'Initialize dealership identity credentials'}
              </p>
            </div>
          </div>

          {/* Form Segment */}
          <form onSubmit={handleSubmit} className="mt-8 space-y-5 text-left">
            
            {/* Error display */}
            {error && (
              <div className="p-4 bg-rose-50 border border-rose-100 text-rose-600 rounded-2xl text-[11px] font-semibold flex items-center gap-2">
                <svg className="w-4 h-4 text-rose-500 shrink-0" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"/>
                </svg>
                <span>{error}</span>
              </div>
            )}

            {/* Registration Full Name Field (Optional depending on Mode state) */}
            {mode === 'SIGNUP' && (
              <div className="space-y-1.5" id="name-field-wrap">
                <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1">Your Name</label>
                <input 
                  type="text" 
                  required 
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Jordan Vance" 
                  className="w-full bg-slate-50 border border-slate-100 px-4 py-3.5 rounded-[18px] text-xs font-semibold focus:outline-none focus:ring-1 focus:ring-black focus:bg-white transition-all text-slate-800"
                />
              </div>
            )}

            {/* Identity Signature (Email) */}
            <div className="space-y-1.5">
              <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1">
                Identity Signature (Email)
              </label>
              <input 
                type="email" 
                required 
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="E.g., jordan@specialistmedia.com" 
                className="w-full bg-slate-50 border border-slate-100 px-4 py-3.5 rounded-[18px] text-xs font-semibold focus:outline-none focus:ring-1 focus:ring-black focus:bg-white transition-all text-slate-800"
              />
            </div>

            {/* Security Key (Password) */}
            <div className="space-y-1.5">
              <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1">
                Security Key (Password)
              </label>
              <div className="relative">
                <input 
                  type={showPassword ? 'text' : 'password'} 
                  required 
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••" 
                  className="w-full bg-slate-50 border border-slate-100 px-4 py-3.5 rounded-[18px] text-xs font-semibold focus:outline-none focus:ring-1 focus:ring-black focus:bg-white transition-all text-slate-800 pr-12"
                />
                <button 
                  type="button" 
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-black cursor-pointer transition-colors"
                >
                  {/* SVG Eye / EyeOff Icon */}
                  {showPassword ? (
                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"></path><line x1="1" y1="1" x2="23" y2="23"></line></svg>
                  ) : (
                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path><circle cx="12" cy="12" r="3"></circle></svg>
                  )}
                </button>
              </div>
            </div>

            {/* Action / Submit Button */}
            <button 
              type="submit" 
              disabled={loading}
              className="w-full py-4 bg-black hover:bg-zinc-800 text-white font-black text-[10px] tracking-widest uppercase rounded-2xl shadow-xl shadow-black/10 transition-all active:scale-[0.98] mt-4 flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
            >
              <span>{loading ? 'Processing...' : (mode === 'LOGIN' ? 'Login' : 'Submit Registration')}</span>
              {/* SVG ChevronRightIcon */}
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 18 15 12 9 6"></polyline></svg>
            </button>

            {/* Secondary Button / Register Trigger */}
            <button 
              type="button" 
              onClick={() => {
                setMode(mode === 'LOGIN' ? 'SIGNUP' : 'LOGIN');
                setError(null);
              }}
              className="w-full py-4 bg-slate-50 hover:bg-slate-100 border border-slate-250 hover:border-slate-300 text-slate-700 font-black text-[10px] tracking-widest uppercase rounded-2xl transition-all flex items-center justify-center gap-1.5 mt-2 cursor-pointer"
            >
              <span>{mode === 'LOGIN' ? 'Register Account' : 'Back to Login'}</span>
            </button>

          </form>

        </div>
      </div>
    </div>
  );
};

export default LoginScreen;
