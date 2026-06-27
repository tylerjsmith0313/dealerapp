
import React from 'react';
import { CollapsibleContainer } from '../CollapsibleContainer';
import { DashboardIcons } from './icons/DashboardIcons';
import { NodeMonitoringCluster } from './NodeMonitoringCluster';
import { RiskAssessmentCluster } from './RiskAssessmentCluster';

interface DiagnosticTelemetryProps {
  onViewChange: (view: any) => void;
}

export const DiagnosticTelemetry: React.FC<DiagnosticTelemetryProps> = ({ onViewChange }) => {
  return (
    <div className="w-full space-y-5">
      <CollapsibleContainer 
        title="Diagnostic Telemetry" 
        subtitle="Global node monitoring & risk assessment"
        icon={DashboardIcons.Feed}
        defaultOpen={true}
      >
        <div className="space-y-10 py-2">
          <NodeMonitoringCluster onViewChange={onViewChange} />
          <RiskAssessmentCluster onViewChange={onViewChange} />
        </div>
      </CollapsibleContainer>
    </div>
  );
};
