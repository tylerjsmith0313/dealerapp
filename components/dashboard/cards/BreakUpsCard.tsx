
import React from 'react';
import { GenericMetricCard } from '../GenericMetricCard';
import { DashboardIcons } from '../icons/DashboardIcons';

interface BreakUpsCardProps {
  onClick: () => void;
  value: number;
}

export const BreakUpsCard: React.FC<BreakUpsCardProps> = ({ onClick, value }) => (
  <GenericMetricCard 
    label="Break Ups" 
    value={`${value} Retouch`} 
    subValue="60+ days inactive"
    icon={DashboardIcons.Heart} 
    accentClass="text-rose-500 bg-rose-500" 
    onClick={onClick} 
  />
);
