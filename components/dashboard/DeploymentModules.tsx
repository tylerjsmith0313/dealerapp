
import React from 'react';
import { DatabaseCard } from './cards/DatabaseCard';
import { OutreachApp } from './apps/OutreachApp';
import { EnterpriseCard } from './cards/EnterpriseCard';

interface DeploymentModulesProps {
  onViewChange: (view: any) => void;
  activeRole?: 'vendor' | 'dealer';
}

export const DeploymentModules: React.FC<DeploymentModulesProps> = ({ onViewChange, activeRole = 'vendor' }) => {
  return (
    <div className="grid grid-cols-1 gap-4">
      <DatabaseCard onClick={() => onViewChange('contact-database')} />
      <OutreachApp onClick={() => onViewChange('agyantsync-app')} />
      {activeRole === 'dealer' && (
        <EnterpriseCard onClick={() => onViewChange('enterprise-management')} />
      )}
    </div>
  );
};
