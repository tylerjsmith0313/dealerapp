
import React, { useState, useEffect } from 'react';
import { PasswordResetCard } from './PasswordResetCard';
import { IdentityCard } from './IdentityCard';
import { ProfessionalCard } from './ProfessionalCard';
import { supabase } from '../../../lib/supabase';

export const AccountDetails: React.FC = () => {
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);
  const [profile, setProfile] = useState({
    first_name: '',
    last_name: '',
    email: '',
    company_name: '',
    job_title: ''
  });

  useEffect(() => {
    async function fetchProfile() {
      try {
        setLoading(true);
        const { data: { user } } = await supabase.auth.getUser();
        
        if (user) {
          const { data: dbProfile, error } = await supabase
            .from('user_profiles')
            .select('*')
            .eq('id', user.id)
            .maybeSingle();

          if (error) console.error('Database Retrieval Error:', error);

          const meta = user.user_metadata || {};
          
          setProfile({
            first_name: dbProfile?.first_name || meta.first_name || '',
            last_name: dbProfile?.last_name || meta.last_name || '',
            email: dbProfile?.email || user.email || '',
            company_name: dbProfile?.company_name || meta.company || '',
            job_title: dbProfile?.job_title || meta.job_title || ''
          });
        }
      } catch (err) {
        console.error('Neural Sync Failure:', err);
      } finally {
        setLoading(false);
      }
    }

    fetchProfile();
  }, []);

  const updateProfileField = (field: string, value: string) => {
    setProfile(prev => ({ ...prev, [field]: value }));
  };

  const handleSave = async () => {
    try {
      setSyncing(true);
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('Neural Link Severed');
      
      // UPSERT ensures all fields are committed to user_profiles
      const { error: profileError } = await supabase
        .from('user_profiles')
        .upsert({
          id: user.id,
          first_name: profile.first_name,
          last_name: profile.last_name,
          email: profile.email,
          company_name: profile.company_name,
          job_title: profile.job_title,
          updated_at: new Date().toISOString(),
        }, { onConflict: 'id' });
      
      if (profileError) throw profileError;
      
      // Update session metadata for instant UI updates
      await supabase.auth.updateUser({
        data: { 
          first_name: profile.first_name,
          last_name: profile.last_name,
          company: profile.company_name
        }
      });

      alert('Thorne Core Identity parameters updated successfully.');
    } catch (err: any) {
      console.error('Handshake failure:', err);
      alert(`Sync failed: ${err.message}`);
    } finally {
      setSyncing(false);
    }
  };

  if (loading) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center bg-white p-20">
        <div className="w-12 h-12 border-4 border-indigo-100 border-t-indigo-600 rounded-full animate-spin mb-4"></div>
        <p className="text-[10px] font-normal text-slate-300">Neural Sync Active...</p>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col bg-white min-h-0 overflow-hidden">
      <div className="flex-1 p-10 overflow-y-auto custom-scrollbar">
        <header className="flex justify-between items-start mb-10">
          <div className="space-y-1.5">
            <h1 className="text-3xl font-normal text-slate-900 leading-none">Account Details</h1>
            <p className="text-[10px] font-normal text-slate-300 leading-relaxed">
              Managing your unique digital signature within the network cluster.
            </p>
          </div>
          
          <button 
            onClick={handleSave}
            disabled={syncing}
            className="flex items-center gap-3 px-8 py-3 bg-indigo-600 text-white rounded-2xl text-[10px] font-normal shadow-xl shadow-indigo-100 hover:bg-indigo-700 transition-all active:scale-95 disabled:opacity-50"
          >
            {syncing ? 'Syncing...' : 'Save Configuration'}
          </button>
        </header>

        <div className="max-w-4xl space-y-10 pb-20">
          <IdentityCard 
            firstName={profile.first_name}
            lastName={profile.last_name}
            email={profile.email}
            onUpdate={updateProfileField}
          />

          <ProfessionalCard 
            company={profile.company_name}
            jobTitle={profile.job_title}
            onUpdate={updateProfileField}
          />

          <PasswordResetCard />
        </div>
      </div>

      <div className="p-8 border-t border-slate-50 flex justify-between items-center bg-slate-50/30">
        <div className="flex items-center gap-2.5">
          <span className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse shadow-[0_0_8px_rgba(52,211,153,0.6)]"></span>
          <span className="text-[10px] font-normal text-slate-300">Neural Sync Verified</span>
        </div>
        <div className="text-[8px] font-normal text-slate-200">Terminal Node v1.6.2 Production</div>
      </div>
    </div>
  );
};
