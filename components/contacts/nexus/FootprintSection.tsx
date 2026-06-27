import React from 'react';
import { NexusInput } from './NexusInput';

interface FootprintSectionProps {
  data: any;
  onChange: (f: string, v: string) => void;
}

export const FootprintSection: React.FC<FootprintSectionProps> = ({ data, onChange }) => {
  return (
    <div className="bg-white border border-slate-100 rounded-[32px] p-8 shadow-sm">
      <div className="flex items-center gap-2 mb-8">
        <svg className="w-4 h-4 text-indigo-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M13.19 8.688a4.5 4.5 0 0 1 1.242 7.244l-4.5 4.5a4.5 4.5 0 0 1-6.364-6.364l1.757-1.757m13.35-.622 1.757-1.757a4.5 4.5 0 0 0-6.364-6.364l-4.5 4.5a4.5 4.5 0 0 0 1.242 7.244" />
        </svg>
        <h3 className="text-[10px] font-normal text-indigo-600">Digital Footprint</h3>
      </div>

      <div className="space-y-6">
        <NexusInput 
          label="Company URL" 
          placeholder="https://acmecorp.com" 
          value={data.companyUrl} 
          onChange={(v) => onChange('companyUrl', v)}
          icon={<GlobeIcon />}
        />
        <NexusInput 
          label="LinkedIn Profile URL" 
          placeholder="LinkedIn Profile URL" 
          value={data.linkedinUrl} 
          onChange={(v) => onChange('linkedinUrl', v)}
          icon={<LinkedInIcon />}
        />
        <NexusInput 
          label="Twitter / X Handle" 
          placeholder="Twitter / X Handle" 
          value={data.twitterHandle} 
          onChange={(v) => onChange('twitterHandle', v)}
          icon={<TwitterIcon />}
        />
        <NexusInput 
          label="Instagram Handle" 
          placeholder="Instagram Handle" 
          value={data.instagramHandle} 
          onChange={(v) => onChange('instagramHandle', v)}
          icon={<InstaIcon />}
        />
      </div>
    </div>
  );
};

const GlobeIcon = () => <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M12 21a9.004 9.004 0 0 0 8.716-6.747M12 21a9.004 9.004 0 0 1-8.716-6.747M12 21c2.485 0 4.5-4.03 4.5-9S14.485 3 12 3m0 18c-2.485 0-4.5-4.03-4.5-9s2.015-9 4.5-9m0 18c-5.035 0-9-4.03-9-9s3.965-9 9-9 9 4.03 9 9-3.965 9-9 9Z" /></svg>;
const LinkedInIcon = () => <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24"><path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z"/></svg>;
const TwitterIcon = () => <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.045 4.126H5.078z"/></svg>;
const InstaIcon = () => <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><rect x="2" y="2" width="20" height="20" rx="5" ry="5"></rect><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"></path><line x1="17.5" y1="6.5" x2="17.51" y2="6.5"></line></svg>;