
import React, { useState, useEffect } from 'react';
import { IntegrationCard } from './IntegrationCard';
import { TechnicalIntegrationCard } from './TechnicalIntegrationCard';
import { supabase, callEdgeFunction, supabaseUrl } from '../../../lib/supabase';

const SupabaseIcon = () => (
  <svg viewBox="0 0 24 24" className="w-5 h-5 fill-emerald-500">
    <path d="M12 0l12 6.928v13.856l-12 6.928-12-6.928v-13.856l12-6.928zm0 2.309l-9.999 5.773v11.547l9.999 5.773 9.999-5.773v-11.547l-9.999-5.773zM12 5.77l7 4.041v8.082l-7 4.041-7-4.041v-8.082l7-4.041z" />
  </svg>
);

const MailgunIcon = () => (
  <svg viewBox="0 0 24 24" className="w-5 h-5 stroke-rose-500 fill-none" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
    <path d="M8 11h8" />
    <path d="M12 7v8" />
  </svg>
);

const GeminiIcon = () => (
  <svg fill="none" viewBox="0 0 24 24" stroke="currentColor" className="w-5 h-5">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9.813 15.904 9 18.75l-.813-2.846a4.5 4.5 0 0 0-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 0 0 3.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 0 0 3.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 0 0-3.09 3.09ZM18.259 8.715 18 9.75l-.259-1.035a3.375 3.375 0 0 0-2.455-2.456L14.25 6l1.036-.259a3.375 3.375 0 0 0 2.455-2.456L18 2.25l.259 1.035a3.375 3.375 0 0 0 2.456 2.456L21.75 6l-1.035.259a3.375 3.375 0 0 0-2.456 2.456ZM16.894 20.567 16.5 21.75l-.394-1.183a2.25 2.25 0 0 0-1.423-1.423L13.5 18.75l1.183-.394a2.25 2.25 0 0 0 1.423-1.423l.394-1.183.394 1.183a2.25 2.25 0 0 0 1.423 1.423l1.183.394-1.183.394a2.25 2.25 0 0 0-1.423 1.423Z" />
  </svg>
);

export const IntegrationsDetails: React.FC = () => {
  const [integrations, setIntegrations] = useState<Record<string, boolean>>({
    gemini: true,
    supabase: false,
    mailgun: false
  });
  
  const [configs, setConfigs] = useState<Record<string, any>>({
    supabase: {},
    mailgun: {}
  });

  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchStatus() {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        const { data } = await supabase
          .from('user_integrations')
          .select('service_name, is_active, encrypted_config')
          .eq('user_id', user.id);
        
        if (data && data.length > 0) {
          const statusMap = { ...integrations };
          const configMap = { ...configs };
          
          data.forEach(item => {
            statusMap[item.service_name] = item.is_active;
            if (item.encrypted_config) {
              configMap[item.service_name] = item.encrypted_config;
            }
          });
          
          setIntegrations(statusMap);
          setConfigs(configMap);
        }
      }
      setLoading(false);
    }
    fetchStatus();
  }, []);

  const handleToggle = async (service: string) => {
    const newVal = !integrations[service];
    setIntegrations(prev => ({ ...prev, [service]: newVal }));
  };

  const handleSaveConfig = async (service: string, config: Record<string, string>) => {
    setConfigs(prev => ({ ...prev, [service]: config }));
    
    const { data: { user } } = await supabase.auth.getUser();
    if (user) {
      const { data: profile } = await supabase
        .from('user_profiles')
        .select('tenant_id')
        .eq('id', user.id)
        .single();

      const { error } = await supabase
        .from('user_integrations')
        .upsert({ 
          user_id: user.id, 
          tenant_id: profile?.tenant_id,
          service_name: service, 
          is_active: integrations[service],
          encrypted_config: config,
          updated_at: new Date().toISOString()
        }, { onConflict: 'user_id,service_name' });
        
      if (error) {
        console.error(`Failed to commit uplink for ${service}:`, error);
        alert(`Uplink Error: ${error.message}`);
      } else {
        alert(`${service} configuration committed to secure tenant vault.`);
      }
    }
  };

  if (loading) return (
    <div className="flex-1 flex items-center justify-center bg-white">
      <div className="animate-pulse text-[10px] font-normal text-slate-300">Scanning Integration Channels...</div>
    </div>
  );

  return (
    <div className="flex-1 flex flex-col bg-white overflow-hidden">
      <div className="flex-1 p-10 overflow-y-auto custom-scrollbar">
        <header className="mb-10">
          <div className="space-y-1.5">
            <h1 className="text-3xl font-normal text-slate-900 leading-none">Integrations Matrix</h1>
            <p className="text-[10px] font-normal text-slate-300">
              Establish secure bridges to external data clusters and neural engines.
            </p>
          </div>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* User Facing Integrations Cluster */}
          <div className="space-y-4">
            <h3 className="text-[10px] font-normal text-slate-300 mb-4">Channel Synchronization</h3>
            <IntegrationCard 
              title="Mailgun"
              subtitle="Email Infrastructure"
              description="Bulk delivery and real-time inbound email routing via Mailgun APIs and Routes."
              icon={<MailgunIcon />}
              isActive={integrations.mailgun}
              onToggle={() => handleToggle('mailgun')}
            />
            <IntegrationCard 
              title="Gemini AI"
              subtitle="Thorne Neural Core"
              description="Configure the underlying orchestration engine. (Model: gemini-3-flash-preview)"
              icon={<GeminiIcon />}
              isActive={integrations.gemini}
              onToggle={() => handleToggle('gemini')}
            />
          </div>

          {/* Technical Infrastructure Cluster */}
          <div className="space-y-4">
            <h3 className="text-[10px] font-normal text-slate-300 mb-4">Infrastructure Uplinks</h3>
            
            <TechnicalIntegrationCard 
              key={`supabase-${integrations.supabase}`}
              title="Supabase"
              subtitle="Database & Auth Node"
              icon={<SupabaseIcon />}
              isActive={integrations.supabase}
              onToggle={() => handleToggle('supabase')}
              fields={[
                { label: 'Project URL', key: 'url', type: 'text', placeholder: 'https://xyz.supabase.co' },
                { label: 'Anon Public Key', key: 'key', type: 'password', placeholder: 'Enter public key...' }
              ]}
              initialValues={configs.supabase || {}}
              onSave={(v) => handleSaveConfig('supabase', v)}
            />

            <TechnicalIntegrationCard 
              key={`mailgun-${integrations.mailgun}`}
              title="Mailgun"
              subtitle="Bulk Email Outbound & Inbound Routing"
              icon={<MailgunIcon />}
              isActive={integrations.mailgun}
              onToggle={() => handleToggle('mailgun')}
              fields={[
                { label: 'Private API Key', key: 'apiKey', type: 'password', placeholder: 'key-xxxxxxxxxxxxxxxxx' },
                { label: 'Sending Domain', key: 'domain', type: 'text', placeholder: 'sandboxxxxxxxxx.mailgun.org' },
                { label: 'Region (US or EU)', key: 'region', type: 'text', placeholder: 'US' },
                { label: 'From Email Signature', key: 'fromEmail', type: 'text', placeholder: 'notifications@yourdomain.com' },
                { label: 'Route Webhook Destination (Read Only)', key: 'webhook_url', type: 'text', placeholder: '', readOnly: true }
              ]}
              initialValues={{
                ...(configs.mailgun || {}),
                webhook_url: `${supabaseUrl}/functions/v1/mailgun-inbound`
              }}
              onSave={(v) => handleSaveConfig('mailgun', v)}
            />
          </div>
        </div>
      </div>

      <div className="p-8 border-t border-slate-50 flex justify-between items-center bg-slate-50/30">
        <div className="flex items-center gap-2.5">
          <span className="w-2 h-2 bg-indigo-500 rounded-full"></span>
          <span className="text-[10px] font-normal text-slate-300">Node-Specific Uplinks v1.5</span>
        </div>
        <p className="text-[8px] font-normal text-slate-200 italic">All technical keys are archived in the encrypted tenant node.</p>
      </div>
    </div>
  );
};
