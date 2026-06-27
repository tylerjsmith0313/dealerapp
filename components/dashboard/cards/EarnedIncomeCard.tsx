
import React, { useState, useEffect } from 'react';
import { GenericMetricCard } from '../GenericMetricCard';
import { DashboardIcons } from '../icons/DashboardIcons';
import { supabase } from '../../../lib/supabase';

interface EarnedIncomeCardProps {
  onClick: () => void;
}

export const EarnedIncomeCard: React.FC<EarnedIncomeCardProps> = ({ onClick }) => {
  const [income, setIncome] = useState<string>('--');
  const [status, setStatus] = useState<string>('Verifying...');

  useEffect(() => {
    async function fetchEarnedIncome() {
      try {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) return;

        const { data, error } = await supabase
          .from('opportunities')
          .select('amount, stage');

        if (error) throw error;
        
        const won = data?.filter(o => o.stage === 'Closed Won').reduce((sum, opp) => sum + (opp.amount || 0), 0) || 0;
        const lost = data?.filter(o => o.stage === 'Closed Lost').reduce((sum, opp) => sum + (opp.amount || 0), 0) || 0;
        const pipeline = data?.filter(o => o.stage !== 'Closed Won' && o.stage !== 'Closed Lost').reduce((sum, opp) => sum + (opp.amount || 0), 0) || 0;
        
        const formatter = new Intl.NumberFormat('en-US', {
          style: 'currency',
          currency: 'USD',
          maximumFractionDigits: 0
        });

        setIncome(formatter.format(won));
        setStatus(`Pipeline: ${formatter.format(pipeline)} | Lost: ${formatter.format(lost)}`);
      } catch (err: any) {
        console.error("Income fetch error:", err.message);
        setIncome('$0');
        setStatus('Audit Required');
      }
    }
    fetchEarnedIncome();
  }, []);

  return (
    <GenericMetricCard 
      label="Earned Income" 
      value={income} 
      subValue={status}
      icon={DashboardIcons.Wallet} 
      accentClass="text-emerald-500 bg-emerald-500" 
      onClick={onClick} 
    />
  );
};
