import React, { useState } from 'react';
import { OpportunitiesCard } from './cards/OpportunitiesCard';
import { EarnedIncomeCard } from './cards/EarnedIncomeCard';
import { ConversationsCard } from './cards/ConversationsCard';
import { ContactsCard } from './cards/ContactsCard';
import { GenericMetricCard } from './GenericMetricCard';
import { BookingOpportunity } from '../marketplace/bookingState';
import { Creator } from '../marketplace/creatorData';
import { DollarSign, Heart, Calendar, ShieldCheck } from 'lucide-react';

interface NodeMonitoringClusterProps {
  onViewChange: (view: any) => void;
  activeRole?: 'vendor' | 'dealer';
  bookings?: BookingOpportunity[];
  creators?: Creator[];
}

export const NodeMonitoringCluster: React.FC<NodeMonitoringClusterProps> = ({ 
  onViewChange,
  activeRole = 'vendor',
  bookings = [],
  creators = []
}) => {
  const [followedIds] = useState<string[]>(() => {
    try {
      const cached = localStorage.getItem('flourish_followed_creators');
      return cached ? JSON.parse(cached) : [];
    } catch {
      return [];
    }
  });

  const totalCommitted = bookings.reduce((sum, item) => sum + (item.amount || 0), 0);
  const scheduledCount = bookings.filter(b => b.status === 'SCHEDULED').length;

  const handleCardClick = (subTab: 'directory' | 'crm') => {
    localStorage.setItem('flourish_dashboard_tab', 'marketplace');
    localStorage.setItem('flourish_dealer_sub_tab', subTab);
    window.dispatchEvent(new CustomEvent('flourish_switch_tab', { detail: { tab: 'marketplace', subTab } }));
  };

  if (activeRole === 'dealer') {
    return (
      <section className="animate-in fade-in slide-in-from-left-4 duration-700">
        <div className="px-1 mb-4">
          <h4 className="text-[8.5px] font-bold text-black inline-flex items-center gap-2 uppercase tracking-wider">
            <span className="w-1.5 h-1.5 bg-indigo-500 rounded-full animate-pulse shadow-[0_0_5px_rgba(79,70,229,0.5)]"></span>
            Active Relationship & Vendor Monitor
          </h4>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <GenericMetricCard 
            label="Committed Budget" 
            value={`$${totalCommitted.toLocaleString()}`} 
            subValue={`Across ${bookings.length} active channels`}
            icon={<DollarSign className="w-4 h-4 text-indigo-600" />} 
            accentClass="text-indigo-500 bg-indigo-500" 
            onClick={() => handleCardClick('crm')} 
          />
          <GenericMetricCard 
            label="Followed Partners" 
            value={`${followedIds.length} Following`} 
            subValue="Bookmarked partners & crew"
            icon={<Heart className="w-4 h-4 text-rose-500 fill-rose-50" />} 
            accentClass="text-rose-500 bg-rose-500" 
            onClick={() => handleCardClick('directory')} 
          />
          <GenericMetricCard 
            label="Active Booking Slots" 
            value={`${scheduledCount} Scheduled`} 
            subValue="Proposals & active bookings"
            icon={<Calendar className="w-4 h-4 text-amber-600" />} 
            accentClass="text-amber-500 bg-amber-500" 
            onClick={() => handleCardClick('crm')} 
          />
          <GenericMetricCard 
            label="Brand Sync Factor" 
            value="98% Resilient" 
            subValue="Perfect campaign alignment"
            icon={<ShieldCheck className="w-4 h-4 text-emerald-600" />} 
            accentClass="text-emerald-500 bg-emerald-500" 
            onClick={() => handleCardClick('crm')} 
          />
        </div>
      </section>
    );
  }

  return (
    <section className="animate-in fade-in slide-in-from-left-4 duration-700">
      <div className="px-1 mb-4">
        <h4 className="text-[8.5px] font-bold text-black inline-flex items-center gap-2">
          <span className="w-1 h-1 bg-black rounded-full"></span>
          Active Node Monitoring
        </h4>
      </div>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <OpportunitiesCard onClick={() => onViewChange('opportunities-pipeline')} />
        <EarnedIncomeCard onClick={() => onViewChange('earned-income')} />
        <ConversationsCard onClick={() => onViewChange('active-conversations')} />
        <ContactsCard onClick={() => onViewChange('contacts-breakdown')} />
      </div>
    </section>
  );
};
