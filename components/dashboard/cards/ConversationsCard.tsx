
import React, { useState, useEffect } from 'react';
import { GenericMetricCard } from '../GenericMetricCard';
import { DashboardIcons } from '../icons/DashboardIcons';
import { supabase } from '../../../lib/supabase';

interface ConversationsCardProps {
  onClick: () => void;
}

export const ConversationsCard: React.FC<ConversationsCardProps> = ({ onClick }) => {
  const [activeCount, setActiveCount] = useState<number | string>('--');
  const [status, setStatus] = useState<string>('Monitoring...');

  useEffect(() => {
    async function fetchActiveCommunications() {
      try {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) return;

        // Fetch count of inbound communications from the last 7 days
        const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString();
        
        const { count, error } = await supabase
          .from('communications')
          .select('id', { count: 'exact', head: true })
          .eq('direction', 'INBOUND')
          .gt('created_at', sevenDaysAgo);

        if (error) throw error;
        
        setActiveCount(count || 0);
        setStatus('7-Day Response Monitor');
      } catch (err: any) {
        console.warn("Communications fetch warning:", err.message);
        setActiveCount(0);
        setStatus('Live Channels Monitor');
      }
    }
    fetchActiveCommunications();
    
    // Subscribe to real-time updates
    const channel = supabase
      .channel('global-communications-count')
      .on('postgres_changes', { 
        event: 'INSERT', 
        schema: 'public', 
        table: 'communications' 
      }, () => {
        fetchActiveCommunications();
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  return (
    <GenericMetricCard 
      label="Conversations" 
      value={`${activeCount} Ongoing`} 
      subValue={status}
      icon={DashboardIcons.Chat} 
      accentClass="text-violet-500 bg-violet-500" 
      onClick={onClick} 
    />
  );
};
