
import React from 'react';

interface DeploymentReviewProps {
  data: any;
}

export const DeploymentReview: React.FC<DeploymentReviewProps> = ({ data }) => {
  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-right-4 duration-500 max-w-4xl mx-auto">
      <div className="text-center mb-10">
        <div className="w-20 h-20 bg-indigo-50 text-indigo-600 rounded-full flex items-center justify-center mx-auto mb-6 border border-indigo-100 shadow-sm animate-pulse">
           <svg fill="none" className="w-10 h-10" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
             <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75 11.25 15 15 9.75m-3-7.036A11.959 11.959 0 0 1 3.598 6 11.99 11.99 0 0 0 3 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285Z" />
           </svg>
        </div>
        <h3 className="text-2xl font-normal text-black tracking-tight">Final Verification</h3>
        <p className="text-[10px] font-normal text-slate-400 mt-2">Committing Node {data.firstName} {data.lastName} to Thorne Core</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Contact Identity Summary */}
        <div className="bg-white border border-slate-100 rounded-[32px] p-8 shadow-sm">
          <h4 className="text-[10px] font-normal text-indigo-600 mb-6">Node Identity</h4>
          <div className="space-y-4">
            <ReviewItem label="Full Name" value={`${data.firstName} ${data.lastName}`} />
            <ReviewItem label="Email" value={data.email || 'NOT SPECIFIED'} />
            <ReviewItem label="Organization" value={data.company || 'NOT SPECIFIED'} />
            <ReviewItem label="Job Title" value={data.jobTitle || 'NOT SPECIFIED'} />
          </div>
        </div>

        {/* Strategy Summary */}
        <div className="bg-white border border-slate-100 rounded-[32px] p-8 shadow-sm">
          <h4 className="text-[10px] font-normal text-indigo-600 mb-6">Campaign Strategy</h4>
          <div className="space-y-4">
            <ReviewItem label="Outreach Nodes" value={data.selectedNodes.length > 0 ? data.selectedNodes.join(', ') : 'NONE SELECTED'} />
            <ReviewItem label="Automation Budget" value={`$${data.budgetLimit}`} />
            <ReviewItem label="Footprint Links" value={`${[data.companyUrl, data.linkedinUrl].filter(Boolean).length} Verified`} />
          </div>
        </div>
      </div>

      <div className="bg-emerald-50/40 border border-emerald-100/50 rounded-[32px] p-8 text-center">
        <p className="text-[11px] font-normal text-emerald-800 leading-relaxed">
          Proceeding will establish a permanent neural uplink and initialize the multi-channel sequence defined in Phase 3.
        </p>
      </div>
    </div>
  );
};

const ReviewItem: React.FC<{ label: string; value: string }> = ({ label, value }) => (
  <div className="flex justify-between items-center gap-4">
    <span className="text-[9px] font-normal text-slate-300">{label}</span>
    <span className="text-[10px] font-normal text-black text-right truncate">{value}</span>
  </div>
);
