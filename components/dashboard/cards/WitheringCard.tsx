
import React from 'react';
import { GenericMetricCard } from '../GenericMetricCard';
import { DashboardIcons } from '../icons/DashboardIcons';

interface WitheringCardProps {
  onClick: () => void;
  value: number;
}

export const WitheringCard: React.FC<WitheringCardProps> = ({ onClick, value }) => (
  <GenericMetricCard 
    label="Withering" 
    value={`${value} Nodes`} 
    subValue="30+ days inactive"
    icon={DashboardIcons.Wind} 
    accentClass="text-orange-500 bg-orange-500" 
    onClick={onClick} 
  />
);
