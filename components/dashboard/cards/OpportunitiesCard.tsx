
import React, { useState, useEffect } from 'react';
import { GenericMetricCard } from '../GenericMetricCard';
import { DashboardIcons } from '../icons/DashboardIcons';
import { supabase } from '../../../lib/supabase';

interface OpportunitiesCardProps {
  onClick: () => void;
}

export const OpportunitiesCard: React.FC<OpportunitiesCardProps> = ({ onClick }) => {
  const [activeCount, setActiveCount] = useState<number | string>('--');
  const [status, setStatus] = useState<string>('Syncing...');

  useEffect(() => {
    async function fetchActiveOpportunities() {
      try {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) return;

        // Active opportunities are those not Closed Won or Closed Lost
        const { count: activeCount, error: activeError } = await supabase
          .from('opportunities')
          .select('id', { count: 'exact', head: true })
          .not('stage', 'in', '("Closed Won","Closed Lost")');

        const { count: totalCount, error: totalError } = await supabase
          .from('opportunities')
          .select('id', { count: 'exact', head: true });

        if (activeError || totalError) throw activeError || totalError;
        
        setActiveCount(activeCount || 0);
        setStatus(`Total: ${totalCount || 0} Deals`);
      } catch (err: any) {
        console.error("Opportunities fetch error:", err.message);
        setActiveCount('0');
        setStatus('Uplink: Offline');
      }
    }
    fetchActiveOpportunities();
  }, []);

  return (
    <GenericMetricCard 
      label="Opportunities" 
      value={`${activeCount} Active`} 
      subValue={status}
      icon={DashboardIcons.Target} 
      accentClass="text-indigo-500 bg-indigo-500" 
      onClick={onClick} 
    />
  );
};
