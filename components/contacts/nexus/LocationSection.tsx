import React from 'react';
import { NexusInput } from './NexusInput';

interface LocationSectionProps {
  data: any;
  onChange: (f: string, v: string) => void;
}

export const LocationSection: React.FC<LocationSectionProps> = ({ data, onChange }) => {
  return (
    <div className="bg-white border border-slate-100 rounded-[32px] p-8 shadow-sm h-full">
      <div className="flex items-center gap-2 mb-8">
        <svg className="w-4 h-4 text-indigo-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M15 10.5a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z" />
          <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25s-7.5-4.108-7.5-11.25a7.5 7.5 0 1 1 15 0Z" />
        </svg>
        <h3 className="text-[10px] font-normal text-indigo-600">Location Details</h3>
      </div>

      <div className="space-y-6">
        <NexusInput 
          label="Street Address" 
          placeholder="123 Main Street" 
          value={data.street} 
          onChange={(v) => onChange('street', v)} 
        />

        <div className="grid grid-cols-2 gap-4">
          <NexusInput 
            label="City" 
            placeholder="San Francisco" 
            value={data.city} 
            onChange={(v) => onChange('city', v)} 
          />
          <NexusInput 
            label="State" 
            placeholder="CA" 
            value={data.state} 
            onChange={(v) => onChange('state', v)} 
          />
        </div>

        <NexusInput 
          label="Zip Code" 
          placeholder="94105" 
          value={data.zip} 
          onChange={(v) => onChange('zip', v)} 
        />
        
        <NexusInput 
          label="Country" 
          placeholder="United States" 
          value={data.country} 
          onChange={(v) => onChange('country', v)} 
        />
      </div>
    </div>
  );
};