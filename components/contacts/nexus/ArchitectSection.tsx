
import React, { useState } from 'react';
import { WorkflowTier } from './WorkflowTier';
import { ArchitectInstruction } from './ArchitectInstruction';
import { EfficiencyStats } from './EfficiencyStats';
import { WorkflowStepEditor } from './WorkflowStepEditor';

interface ArchitectSectionProps {
  data: any;
  onOpenFlowBuilder?: () => void;
}

export const ArchitectSection: React.FC<ArchitectSectionProps> = ({ data, onOpenFlowBuilder }) => {
  const [selectedStep, setSelectedStep] = useState<any | null>(null);

  const workflowTiers = [
    {
      id: 't1',
      label: 'TIER 01: INITIAL VALIDATION',
      segments: [
        {
          id: 's1',
          type: 'API_CALL' as const,
          title: 'Email Validator',
          description: 'MX & SMTP integrity check for primary uplink.',
          notes: 'Standard validation protocol. Check for disposable domains.',
          links: [{ label: 'Validation API Docs', url: 'https://docs.agynt.ai' }],
          docs: []
        }
      ]
    },
    {
      id: 't2',
      label: 'TIER 02: VERIFICATION & SOCIAL LAYER',
      segments: [
        {
          id: 's2',
          type: 'HTTP_RECEIVE' as const,
          title: 'Human Data Audit',
          description: 'Verified profile parameters for outreach accuracy.',
          notes: 'Manual check required to ensure LinkedIn URL is correct.',
          links: [],
          docs: [{ label: 'Audit Checklist.pdf' }]
        },
        {
          id: 's3',
          type: 'API_CALL' as const,
          title: 'LinkedIn Initial Connect',
          description: 'Outreach mentions upcoming introduction packet.',
          notes: 'Template A: Focus on value proposition.',
          links: [],
          docs: []
        },
        {
          id: 's4',
          type: 'NOTIF' as const,
          title: 'Social Signature Sync',
          description: 'Mapping engagement signals to central hub.',
          notes: 'Auto-tag as "Early Prospect" on successful connect.',
          links: [],
          docs: []
        }
      ]
    },
    {
      id: 't3',
      label: 'TIER 03: OPT-IN ENGAGEMENT',
      segments: [
        {
          id: 's5',
          type: 'NOTIF' as const,
          title: 'Introductory Opt-in',
          description: 'References social msg + business link + user bio.',
          notes: 'Triggered 24 hours after LinkedIn connect.',
          links: [{ label: 'Intro Template', url: 'https://agynt.ai/templates/intro' }],
          docs: []
        }
      ]
    },
    {
      id: 't4',
      label: 'TIER 04: VERBAL INTRODUCTION',
      segments: [
        {
          id: 's6',
          type: 'TIMER' as const,
          title: 'Business Call Step',
          description: 'Manual verbal sync to solidify identity link.',
          notes: 'Check time zone before dialing. Script V4.2.',
          links: [],
          docs: [{ label: 'Sales_Script.docx' }]
        }
      ]
    },
    {
      id: 't5',
      label: 'TIER 05: INTENT BRANCHING',
      segments: [
        {
          id: 's7',
          type: 'API_CALL' as const,
          title: 'Lead Funnel A: Warm',
          description: 'High-intent nurture for verified interest profiles.',
          notes: 'Automatic move to Commercial Pipeline if warm.',
          links: [],
          docs: []
        },
        {
          id: 's8',
          type: 'TIMER' as const,
          title: 'Lead Funnel B: Cold',
          description: 'Long-term awareness fallback logic.',
          notes: 'Send monthly newsletter nudge.',
          links: [],
          docs: []
        }
      ]
    }
  ];

  return (
    <div className="animate-in fade-in slide-in-from-right-4 duration-500 max-w-5xl mx-auto">
      {/* Top Bar for Architect */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-10 gap-6 px-2">
        <div>
          <h2 className="text-2xl font-normal text-black tracking-tighter leading-none mb-2">
            Neural <span className="text-indigo-600">Architect</span>
          </h2>
          <p className="text-[10px] font-normal text-slate-300">TARGET PROTOCOL: MULTI-CHANNEL SEGMENTATION</p>
        </div>
        <EfficiencyStats budget={data.budgetLimit} />
      </div>

      {/* Main Automation Timeline */}
      <div className="space-y-0 pb-12">
        {workflowTiers.map((tier, idx) => (
          <WorkflowTier 
            key={tier.id}
            label={tier.label}
            segments={tier.segments}
            isFirst={idx === 0}
            isLast={idx === workflowTiers.length - 1}
            onStepClick={setSelectedStep}
          />
        ))}

        {/* AI Instruction Overlay Area */}
        <div className="pt-16 pb-8 text-center">
          <h3 className="text-[10px] font-normal text-slate-300 mb-2">Architectural Instruction Stage</h3>
          <p className="text-[9px] font-normal text-slate-400">Transmit neural refinements or operational adjustments below.</p>
        </div>

        <div className="max-w-3xl mx-auto">
          <ArchitectInstruction onOpenFlowBuilder={onOpenFlowBuilder} />
        </div>
      </div>

      {/* Step Editor Overlay */}
      {selectedStep && (
        <WorkflowStepEditor 
          step={selectedStep} 
          onClose={() => setSelectedStep(null)} 
          onSave={(updated) => {
            console.log('Saving Step Data:', updated);
            setSelectedStep(null);
          }}
        />
      )}
    </div>
  );
};
