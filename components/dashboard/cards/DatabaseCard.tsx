
import React from 'react';
import { AppCard } from '../AppCard';

const BrainIcon = () => (
  <svg fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 18v3m0 0l-3-3m3 3l3-3M6.75 12a5.25 5.25 0 0110.5 0v.75a8.25 8.25 0 01-16.5 0V12zm0 0h10.5M12 7.5a2.25 2.25 0 100-4.5 2.25 2.25 0 000 4.5z" />
  </svg>
);

export const DatabaseCard = ({ onClick }: { onClick: () => void }) => (
  <AppCard 
    name="Thorne Neural Network" 
    description="Neural-indexed repository of verified contact profiles and identity nodes." 
    icon={<BrainIcon />} 
    accentColor="bg-violet-600" 
    onClick={onClick} 
  />
);
