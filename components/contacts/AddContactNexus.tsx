import React, { useState } from 'react';
import { NexusHeader } from './nexus/NexusHeader';
import { NexusFooter } from './nexus/NexusFooter';
import { IdentitySection } from './nexus/IdentitySection';
import { CompanySection } from './nexus/CompanySection';
import { LocationSection } from './nexus/LocationSection';
import { FootprintSection } from './nexus/FootprintSection';
import { SummarySection } from './nexus/SummarySection';
import { ResearchSection } from './nexus/ResearchSection';
import { DeploymentReview } from './nexus/DeploymentReview';
import { db } from '../../lib/database';
import { useApp } from '../../App';

interface AddContactNexusProps {
  onClose: () => void;
}

export const AddContactNexus: React.FC<AddContactNexusProps> = ({ onClose }) => {
  const { tenantId, userProfile } = useApp();
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const [data, setData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    company: '',
    jobTitle: '',
    street: '',
    city: '',
    state: '',
    zip: '',
    country: '',
    companyUrl: '',
    linkedinUrl: '',
    twitterHandle: '',
    instagramHandle: '',
    executiveSummary: '',
    researchNotes: '',
    dynamicSegments: {} as Record<string, any>,
    selectedNodes: ['EMAIL', 'LINKEDIN'],
    budgetLimit: 100
  });

  const updateData = (field: string, value: any) => {
    setData(prev => ({ ...prev, [field]: value }));
  };

  const handleFinish = async () => {
    if (!tenantId) {
      alert("Neural Link Error: No Tenant ID detected.");
      return;
    }

    if (!data.firstName || !data.lastName) {
      alert("Core Identity Required.");
      setStep(1);
      return;
    }

    setIsSubmitting(true);
    try {
      const payload = {
        tenant_id: tenantId,
        organization_id: tenantId, // DUAL-KEY MAPPING
        first_name: data.firstName,
        last_name: data.lastName,
        email: data.email,
        phone: data.phone,
        company: data.company,
        job_title: data.jobTitle,
        website_url: data.companyUrl,
        linkedin_url: data.linkedinUrl,
        twitter_handle: data.twitterHandle,
        instagram_handle: data.instagramHandle,
        executive_summary: data.executiveSummary,
        research_notes: data.researchNotes,
        dynamic_segments: data.dynamicSegments,
        status: 'New',
        created_by: userProfile?.id
      };

      const { error } = await db.contacts.create(payload);
      if (error) throw error;
      
      onClose();
    } catch (err: any) {
      console.error('Nexus Ingestion Failed:', err);
      alert(`Neural Ingestion Failure: ${err.message}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleAddCustomSegment = () => {
    const title = prompt("Enter Custom Segment Name:");
    if (title) {
      const id = title.toLowerCase().replace(/\s+/g, '-');
      setData(prev => ({
        ...prev,
        dynamicSegments: {
          ...prev.dynamicSegments,
          [id]: { title, tags: [], color: 'text-indigo-500' }
        }
      }));
    }
  };

  return (
    <div className="bg-slate-50 rounded-[48px] shadow-2xl w-full max-w-6xl h-[92vh] flex flex-col overflow-hidden animate-in zoom-in-95 duration-500 border border-white/20">
      <NexusHeader step={step} onClose={onClose} />
      
      <div className="flex-1 overflow-y-auto custom-scrollbar p-10 space-y-10 bg-slate-50/30">
        {step === 1 && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 animate-in fade-in slide-in-from-right-4 duration-500">
            <div className="space-y-8">
              <IdentitySection data={data} onChange={updateData} />
              <CompanySection data={data} onChange={updateData} />
            </div>
            <LocationSection data={data} onChange={updateData} />
          </div>
        )}

        {step === 2 && (
          <div className="max-w-4xl mx-auto space-y-8 animate-in fade-in slide-in-from-right-4 duration-500">
            <FootprintSection data={data} onChange={updateData} />
          </div>
        )}

        {step === 3 && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 animate-in fade-in slide-in-from-right-4 duration-500">
            <div className="space-y-8">
              <SummarySection data={data} onChange={updateData} />
            </div>
            <div className="space-y-8">
              <ResearchSection data={data} onChange={updateData} />
              <div className="p-8 bg-white border border-slate-100 rounded-[32px] shadow-sm">
                <h3 className="text-[10px] font-normal text-slate-300 mb-4">Custom Metadata Segments</h3>
                <div className="space-y-3">
                  {Object.values(data.dynamicSegments).map((seg: any) => (
                    <div key={seg.title} className="px-5 py-3 bg-indigo-50/50 border border-indigo-100 rounded-xl text-[10px] font-normal text-indigo-600">
                      {seg.title}
                    </div>
                  ))}
                  <button 
                    onClick={handleAddCustomSegment}
                    className="w-full py-4 border-2 border-dashed border-slate-100 rounded-2xl text-[9px] font-normal text-slate-300 hover:border-indigo-100 hover:text-indigo-400 transition-all active:scale-95"
                  >
                    + Initialize New Segment
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {step === 4 && <DeploymentReview data={data} />}
      </div>

      <NexusFooter 
        step={step}
        onBack={() => setStep(prev => (prev - 1) as any)}
        onNext={() => setStep(prev => (prev + 1) as any)}
        onFinish={handleFinish}
        onCancel={onClose}
        disabled={isSubmitting}
      />
    </div>
  );
};