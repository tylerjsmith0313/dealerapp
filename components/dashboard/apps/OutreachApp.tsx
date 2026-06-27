
import React from 'react';
import { AppCard } from '../AppCard';

interface OutreachAppProps {
  onClick?: () => void;
}

const RocketIcon = () => (
  <svg fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M15.59 14.37a6 6 0 01-5.84 7.38v-4.8m5.84-2.58a14.98 14.98 0 006.16-12.12A14.98 14.98 0 009.59 8.31m5.84 2.58a14.98 14.98 0 016.16 12.12A14.98 14.98 0 019.59 8.31m5.84 2.58l-5.84-2.58m0 0a14.98 14.98 0 00-6.16 12.12A14.98 14.98 0 0020.41 15.69m-10.82-7.38L3.75 12m6.08-3.69l3.69 6.08" />
  </svg>
);

export const OutreachApp: React.FC<OutreachAppProps> = ({ onClick }) => {
  return (
    <AppCard 
      name="AgyntSync" 
      description="Multi-channel messaging and campaign automation." 
      icon={<RocketIcon />} 
      accentColor="bg-indigo-600" 
      onClick={onClick}
    />
  );
};
