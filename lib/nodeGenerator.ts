
import { NodeType } from '../types';

interface NodeTemplate {
  type: NodeType;
  label: string;
  description: string;
  config?: any;
}

const INDUSTRY_TEMPLATES: Record<string, NodeTemplate[]> = {
  "Automotive Sales": [
    { type: 'KNOWLEDGE', label: 'Vehicle Inventory Matrix', description: 'Real-time sync of available stock, trims, and pricing.' },
    { type: 'SKILL', label: 'Trade-In Valuation Engine', description: 'Automated appraisal logic based on market data.' },
    { type: 'SKILL', label: 'Test Drive Orchestrator', description: 'Scheduling and follow-up for dealership visits.' }
  ],
  "Insurance Sales": [
    { type: 'KNOWLEDGE', label: 'Policy Coverage Database', description: 'Deep mapping of plan benefits and exclusions.' },
    { type: 'SKILL', label: 'Risk Assessment Logic', description: 'Automated underwriting pre-qualification.' },
    { type: 'SKILL', label: 'Renewal Nurture Loop', description: 'Retention sequences for expiring policies.' }
  ],
  "Gym & Fitness Studio": [
    { type: 'KNOWLEDGE', label: 'Class Schedule Sync', description: 'Integration with booking systems and instructor availability.' },
    { type: 'SKILL', label: 'Membership Conversion', description: 'Trial-to-paid automated conversion sequences.' },
    { type: 'SKILL', label: 'Churn Prevention Node', description: 'Engagement triggers for low-attendance members.' }
  ],
  "Freight & Logistics Broker": [
    { type: 'KNOWLEDGE', label: 'Carrier Network Map', description: 'Database of verified carriers and preferred lanes.' },
    { type: 'SKILL', label: 'Rate Quote Generator', description: 'Automated shipping estimates based on lane data.' },
    { type: 'SKILL', label: 'Load Tracking Signal', description: 'Real-time status updates for active shipments.' }
  ]
};

const GOAL_TEMPLATES: Record<string, NodeTemplate[]> = {
  "fresh-data": [
    { type: 'SIGNAL', label: 'Web Visit Tracker', description: 'Real-time website activity monitoring.' },
    { type: 'SIGNAL', label: 'LinkedIn Engagement', description: 'Tracking interactions on key social posts.' }
  ],
  "enrichment": [
    { type: 'ENGINE', label: 'Data Enrichment Engine', description: 'Automated profile enhancement via third-party APIs.' }
  ],
  "ai-assistant": [
    { type: 'ENGINE', label: 'Reasoning Engine', description: 'Neural mapping of intent and next-best-action logic.' },
    { type: 'SKILL', label: 'Objection Shield', description: 'AI-driven handling of common sales pushbacks.' }
  ],
  "automation": [
    { type: 'SKILL', label: 'Nurture Loop', description: 'Multi-stage engagement flow for long-term leads.' }
  ]
};

export function generateInitialNodes(tenantId: string, industry: string, goals: string[]) {
  const nodes: any[] = [];
  
  // Add core engine (always present)
  nodes.push({
    tenant_id: tenantId,
    type: 'ENGINE',
    label: 'Neural Core',
    description: 'Central orchestration node for all system signals.',
    position_x: 400,
    position_y: 300,
    config: {}
  });

  // Add industry specific nodes
  const industryNodes = INDUSTRY_TEMPLATES[industry] || [
    { type: 'KNOWLEDGE', label: `${industry} Playbook`, description: `Core training material for ${industry}.` }
  ];
  
  industryNodes.forEach((template, i) => {
    nodes.push({
      tenant_id: tenantId,
      ...template,
      position_x: 100,
      position_y: 100 + (i * 150),
      config: {}
    });
  });

  // Add goal specific nodes
  goals.forEach((goalId, goalIdx) => {
    const goalNodes = GOAL_TEMPLATES[goalId] || [];
    goalNodes.forEach((template, nodeIdx) => {
      nodes.push({
        tenant_id: tenantId,
        ...template,
        position_x: 700,
        position_y: 100 + (goalIdx * 150) + (nodeIdx * 80),
        config: {}
      });
    });
  });

  return nodes;
}
