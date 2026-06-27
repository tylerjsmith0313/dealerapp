
import React, { useState, useEffect } from 'react';
import { GenericMetricCard } from '../GenericMetricCard';
import { DashboardIcons } from '../icons/DashboardIcons';
import { supabase } from '../../../lib/supabase';

interface ContactsCardProps {
  onClick: () => void;
}

export const ContactsCard: React.FC<ContactsCardProps> = ({ onClick }) => {
  const [count, setCount] = useState<number | string>('--');
  const [status, setStatus] = useState<string>('Syncing...');

  useEffect(() => {
    async function fetchCount() {
      try {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) return;

        const { data: profile } = await supabase
          .from('user_profiles')
          .select('tenant_id')
          .eq('id', user.id)
          .single();

        if (!profile) return;

        const { count: dbCount, error } = await supabase
          .from('contacts')
          .select('id', { count: 'exact', head: true })
          .eq('tenant_id', profile.tenant_id);

        if (error) throw error;
        
        setCount(dbCount || 0);
        setStatus('Uplink: Stable');
      } catch (err: any) {
        console.error("Dashboard count retrieval failure:", err.message);
        setCount('ERR');
        setStatus('Sync Conflict');
      }
    }
    fetchCount();
  }, []);

  return (
    <GenericMetricCard 
      label="Contacts" 
      value={`${count} Total`} 
      icon={DashboardIcons.Users} 
      accentClass="text-blue-500 bg-blue-500" 
      subValue={status}
      onClick={onClick} 
    />
  );
};
