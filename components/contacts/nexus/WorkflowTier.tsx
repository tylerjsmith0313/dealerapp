import React from 'react';
import { WorkflowNode } from './WorkflowNode';

interface Segment {
  id: string;
  type: 'HTTP_RECEIVE' | 'API_CALL' | 'TIMER' | 'NOTIF';
  title: string;
  description: string;
  notes?: string;
  links?: Array<{ label: string; url: string }>;
  docs?: Array<{ label: string }>;
}

interface WorkflowTierProps {
  label: string;
  segments: Segment[];
  isFirst?: boolean;
  isLast?: boolean;
  onStepClick?: (step: Segment) => void;
}

export const WorkflowTier: React.FC<WorkflowTierProps> = ({ label, segments, isFirst, isLast, onStepClick }) => {
  return (
    <div className="relative group flex flex-col items-center">
      {/* Tier Label */}
      <div className="mb-4 z-20">
        <span className="bg-slate-100 text-slate-400 text-[8px] font-normal px-3 py-1 rounded-full">
          {label}
        </span>
      </div>

      {/* Connecting Vertical Spine (from above) */}
      {!isFirst && (
        <div className="absolute top-[-30px] left-1/2 w-px h-[30px] bg-slate-100 group-hover:bg-indigo-200 transition-colors -translate-x-1/2"></div>
      )}

      {/* Grid of Segments */}
      <div className={`grid gap-4 w-full px-4 mb-12 ${
        segments.length === 1 ? 'max-w-xl' : 
        segments.length === 2 ? 'grid-cols-2 max-w-3xl' : 
        'grid-cols-3 max-w-5xl'
      }`}>
        {segments.map((segment, idx) => (
          <div key={idx} className="flex flex-col items-center relative">
             {/* Local branch connector for multi-segment tiers */}
             {segments.length > 1 && (
                <div className="absolute top-[-15px] left-1/2 w-px h-[15px] bg-slate-100 group-hover:bg-indigo-100 transition-colors -translate-x-1/2"></div>
             )}
             <WorkflowNode 
               {...segment} 
               isFirst={isFirst} 
               isLast={isLast} 
               isCompact={segments.length > 1}
               onClick={() => onStepClick?.(segment)}
             />
          </div>
        ))}

        {/* Horizontal Connector bar for multi-segment tiers */}
        {segments.length > 1 && (
          <div className="absolute top-[-15px] left-[calc(100%/6)] right-[calc(100%/6)] h-px bg-slate-100 group-hover:bg-indigo-100 transition-colors"></div>
        )}
      </div>

      {/* Connecting Vertical Spine (to below) */}
      {!isLast && (
        <div className="absolute bottom-0 left-1/2 w-px h-[12px] bg-slate-100 group-hover:bg-indigo-200 transition-colors -translate-x-1/2"></div>
      )}
    </div>
  );
};