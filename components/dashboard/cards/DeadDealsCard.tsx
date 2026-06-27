
import React from 'react';
import { GenericMetricCard } from '../GenericMetricCard';
import { DashboardIcons } from '../icons/DashboardIcons';

interface DeadDealsCardProps {
  onClick: () => void;
  value: number;
}

export const DeadDealsCard: React.FC<DeadDealsCardProps> = ({ onClick, value }) => (
  <GenericMetricCard 
    label="Dead Deals" 
    value={`${value} Lost`} 
    subValue="90+ days inactive"
    icon={DashboardIcons.Dead} 
    accentClass="text-slate-500 bg-slate-500" 
    onClick={onClick} 
  />
);
