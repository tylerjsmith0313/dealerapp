import React, { useState, useEffect } from 'react';
import { WitheringCard } from './cards/WitheringCard';
import { BreakUpsCard } from './cards/BreakUpsCard';
import { DeadDealsCard } from './cards/DeadDealsCard';
import { db } from '../../lib/database';
import { useApp } from '../../App';

interface RiskAssessmentClusterProps {
  onViewChange: (view: any) => void;
}

export const RiskAssessmentCluster: React.FC<RiskAssessmentClusterProps> = ({ onViewChange }) => {
  const { tenantId } = useApp();
  const [counts, setCounts] = useState({ withering: 0, breakups: 0, deaddeals: 0 });

  useEffect(() => {
    if (!tenantId) return;

    const fetchCounts = async () => {
      const { data: contacts } = await db.contacts.getAll(tenantId);
      if (!contacts) return;

      const now = new Date();
      let w = 0, b = 0, d = 0;

      contacts.forEach(contact => {
        const lastActivity = new Date(contact.last_contacted_at || contact.updated_at || contact.created_at);
        const diffDays = Math.floor((now.getTime() - lastActivity.getTime()) / (1000 * 60 * 60 * 24));

        if (diffDays >= 90) {
          d++;
        } else if (diffDays >= 60) {
          b++;
        } else if (diffDays >= 30) {
          w++;
        }
      });

      setCounts({ withering: w, breakups: b, deaddeals: d });
    };

    fetchCounts();
  }, [tenantId]);

  return (
    <section className="animate-in fade-in slide-in-from-left-4 duration-700 delay-100">
      <div className="px-1 mb-4">
        <h4 className="text-[8.5px] font-bold text-black inline-flex items-center gap-2">
          <span className="w-1 h-1 bg-rose-500 rounded-full"></span>
          Risk Assessment Vectors
        </h4>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <WitheringCard value={counts.withering} onClick={() => onViewChange('withering-breakdown')} />
        <BreakUpsCard value={counts.breakups} onClick={() => onViewChange('breakups-breakdown')} />
        <DeadDealsCard value={counts.deaddeals} onClick={() => onViewChange('deaddeals-analysis')} />
      </div>
    </section>
  );
};
