
import React from 'react';
import { OutreachNodesGrid } from './OutreachNodesGrid';
import { BudgetSlider } from './BudgetSlider';
import { CollapsibleContainer } from '../../CollapsibleContainer';

interface StrategySectionProps {
  data: any;
  onChange: (f: string, v: any) => void;
}

export const StrategySection: React.FC<StrategySectionProps> = ({ data, onChange }) => {
  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-right-4 duration-500">
      <CollapsibleContainer 
        title="Multi-Channel Outreach Nodes" 
        subtitle="Select engagement points for this identity node"
        defaultOpen={true}
      >
        <div className="py-4">
          <OutreachNodesGrid 
            selectedNodes={data.selectedNodes}
            onToggle={(nodeId) => {
              const nodes = data.selectedNodes.includes(nodeId)
                ? data.selectedNodes.filter((n: string) => n !== nodeId)
                : [...data.selectedNodes, nodeId];
              onChange('selectedNodes', nodes);
            }}
          />
        </div>
      </CollapsibleContainer>

      <CollapsibleContainer 
        title="Automation Budget Control" 
        subtitle="Configure expenditure limits for neural autonomous actions"
        defaultOpen={true}
      >
        <div className="py-4">
          <BudgetSlider 
            value={data.budgetLimit}
            onChange={(val) => onChange('budgetLimit', val)}
          />
        </div>
      </CollapsibleContainer>
    </div>
  );
};
