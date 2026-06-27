import React from 'react';
import { AppCard } from '../AppCard';

const ZapIcon = () => (
  <svg fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M3.75 13.5l10.5-11.25L12 10.5h8.25L9.75 21.75 12 13.5H3.75Z" />
  </svg>
);

export const FlowApp: React.FC = () => {
  return (
    <AppCard 
      name="Flow Builder" 
      description="Custom workflow triggers and automated nodes." 
      icon={<ZapIcon />} 
      accentColor="bg-amber-600" 
    />
  );
};