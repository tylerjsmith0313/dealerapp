
import React from 'react';
import { CollapsibleContainer } from '../CollapsibleContainer';
import { DashboardIcons } from './icons/DashboardIcons';
import { DeploymentModules } from './DeploymentModules';

interface AppsSectionProps {
  onViewChange: (view: any) => void;
  activeRole?: 'vendor' | 'dealer';
}

export const AppsSection: React.FC<AppsSectionProps> = ({ onViewChange, activeRole = 'vendor' }) => {
  return (
    <div className="animate-in fade-in slide-in-from-right-4 duration-700">
      <CollapsibleContainer 
        title="Modules" 
        subtitle="System Orchestrator Nodes"
        icon={DashboardIcons.Apps}
        defaultOpen={true}
      >
        <div className="py-2">
          <DeploymentModules onViewChange={onViewChange} activeRole={activeRole} />
        </div>
      </CollapsibleContainer>
    </div>
  );
};
