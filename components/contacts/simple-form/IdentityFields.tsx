
import React from 'react';
import { HumanIdentityFields } from '../../shared/HumanIdentityFields';

interface IdentityFieldsProps {
  formData: any;
  onChange: (f: string, v: string) => void;
}

export const IdentityFields: React.FC<IdentityFieldsProps> = ({ formData, onChange }) => (
  <div className="space-y-6">
    <div className="flex items-center gap-3 px-1">
      <h3 className="text-[9px] font-normal text-black">Personal Identification</h3>
      <div className="h-px flex-1 bg-slate-100"></div>
    </div>

    <HumanIdentityFields 
      firstName={formData.first_name}
      lastName={formData.last_name}
      email={formData.email}
      phone={formData.phone}
      linkedinUrl={formData.linkedin_url}
      onChange={onChange}
      variant="light"
    />
  </div>
);
