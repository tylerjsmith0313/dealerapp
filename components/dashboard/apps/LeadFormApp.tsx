import React from 'react';
import { AppCard } from '../AppCard';
import { UserPlus } from 'lucide-react';

interface LeadFormAppProps {
  onClick?: () => void;
}

export const LeadFormApp: React.FC<LeadFormAppProps> = ({ onClick }) => {
  return (
    <AppCard 
      name="Lead Capture" 
      description="Intelligent intake forms for prospect acquisition." 
      icon={<UserPlus size={20} />} 
      accentColor="bg-emerald-600" 
      onClick={onClick}
    />
  );
};
