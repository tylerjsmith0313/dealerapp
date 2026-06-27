
import React, { useState, useEffect } from 'react';

interface VerifiedInformationProps {
  email: string;
  phone: string;
  company: string;
  jobTitle: string;
  address: string;
  city: string;
  state: string;
  zipCode: string;
  officePhone: string;
  officeExt: string;
  websiteUrl: string;
  onUpdate: (fields: Record<string, string>) => void;
}

export const VerifiedInformation: React.FC<VerifiedInformationProps> = ({ 
  email, phone, company, jobTitle, address, city, state, zipCode, officePhone, officeExt, websiteUrl, onUpdate 
}) => {
  const [isEditing, setIsEditing] = useState(false);
  const [localFields, setLocalFields] = useState({
    email, phone, company, jobTitle, address, city, state, zipCode, officePhone, officeExt, websiteUrl
  });

  // Sync if parent props change while not editing
  useEffect(() => {
    if (!isEditing) {
      setLocalFields({ email, phone, company, jobTitle, address, city, state, zipCode, officePhone, officeExt, websiteUrl });
    }
  }, [email, phone, company, jobTitle, address, city, state, zipCode, officePhone, officeExt, websiteUrl, isEditing]);

  const handleToggleEdit = () => {
    if (isEditing) {
      onUpdate({
        email: localFields.email,
        phone: localFields.phone,
        company: localFields.company,
        job_title: localFields.jobTitle,
        street_address: localFields.address,
        city: localFields.city,
        state: localFields.state,
        zip_code: localFields.zipCode,
        office_phone: localFields.officePhone,
        office_ext: localFields.officeExt,
        website_url: localFields.websiteUrl
      });
    }
    setIsEditing(!isEditing);
  };

  const updateField = (field: string, value: string) => {
    setLocalFields(prev => ({ ...prev, [field]: value }));
  };

  return (
    <div className="bg-white border border-slate-100 rounded-[32px] p-8 shadow-sm relative group">
      <div className="flex justify-between items-start mb-8">
        <h3 className="text-[10px] font-black text-slate-800 uppercase tracking-[0.2em]">Verified Information</h3>
        <button 
          onClick={handleToggleEdit}
          className={`flex items-center gap-2 px-4 py-1.5 rounded-lg text-[9px] font-black uppercase tracking-widest transition-all ${
            isEditing 
            ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-100' 
            : 'border border-slate-100 text-slate-400 hover:bg-slate-50'
          }`}
        >
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-3 h-3">
            <path strokeLinecap="round" strokeLinejoin="round" d="m16.862 4.487 1.687-1.688a1.875 1.875 0 1 1 2.652 2.652L6.832 19.82a4.5 4.5 0 0 1-1.897 1.13l-2.685.8.8-2.685a4.5 4.5 0 0 1 1.13-1.897L16.863 4.487Zm0 0L19.5 7.125" />
          </svg>
          {isEditing ? 'Finish Editing' : 'Edit'}
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-8">
        <InfoItem label="email" value={localFields.email} icon={<MailIcon />} isEditing={isEditing} onUpdate={(v) => updateField('email', v)} />
        <InfoItem label="mobile phone" value={localFields.phone} icon={<PhoneIcon />} isEditing={isEditing} onUpdate={(v) => updateField('phone', v)} />
        <InfoItem label="office phone" value={localFields.officePhone} icon={<PhoneIcon />} isEditing={isEditing} onUpdate={(v) => updateField('officePhone', v)} />
        <InfoItem label="extension" value={localFields.officeExt} icon={<HashIcon />} isEditing={isEditing} onUpdate={(v) => updateField('officeExt', v)} />
        <InfoItem label="company" value={localFields.company} icon={<CompanyIcon />} isEditing={isEditing} onUpdate={(v) => updateField('company', v)} />
        <InfoItem label="job title" value={localFields.jobTitle} icon={<TitleIcon />} isEditing={isEditing} onUpdate={(v) => updateField('jobTitle', v)} />
        <InfoItem label="website" value={localFields.websiteUrl} icon={<GlobeIcon />} isEditing={isEditing} onUpdate={(v) => updateField('websiteUrl', v)} />
        
        <div className="md:col-span-2 grid grid-cols-1 md:grid-cols-4 gap-4 pt-4 border-t border-slate-50">
          <div className="md:col-span-2">
            <InfoItem label="street address" value={localFields.address} icon={<LocationIcon />} isEditing={isEditing} onUpdate={(v) => updateField('address', v)} />
          </div>
          <InfoItem label="city" value={localFields.city} icon={<CityIcon />} isEditing={isEditing} onUpdate={(v) => updateField('city', v)} />
          <div className="grid grid-cols-2 gap-2">
            <InfoItem label="state" value={localFields.state} icon={<MapIcon />} isEditing={isEditing} onUpdate={(v) => updateField('state', v)} />
            <InfoItem label="zip" value={localFields.zipCode} icon={<HashIcon />} isEditing={isEditing} onUpdate={(v) => updateField('zipCode', v)} />
          </div>
        </div>
      </div>
    </div>
  );
};

// ... existing icons ...
const GlobeIcon = () => <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}><path d="M12 21a9.004 9.004 0 0 0 8.716-6.747M12 21a9.004 9.004 0 0 1-8.716-6.747M12 21c2.485 0 4.5-4.03 4.5-9S14.485 3 12 3m0 18c-2.485 0-4.5-4.03-4.5-9s2.015-9 4.5-9m0 18c-5.035 0-9-4.03-9-9s3.965-9 9-9 9 4.03 9 9-3.965 9-9 9Z" /></svg>;
const CityIcon = () => <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}><path d="M2.25 21h19.5m-18-18v18m10.5-18v18m6-13.5V21M6.75 6.75h.75m-.75 3h.75m-.75 3h.75m3-6h.75m-.75 3h.75m-.75 3h.75M6.75 21v-3.375c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125V21M3 3h12m-.75 4.5H21m-3.75 3.75h.008v.008h-.008v-.008Zm0 3h.008v.008h-.008v-.008Zm3-3h.008v.008h-.008v-.008Zm0 3h.008v.008h-.008v-.008Z" /></svg>;
const MapIcon = () => <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}><path d="M9 6.75V15m6-6v8.25m.75 3.375c-.621 0-1.125-.504-1.125-1.125V18a2.25 2.25 0 0 0-2.25-2.25H12a2.25 2.25 0 0 0-2.25 2.25v.75c0 .621-.504 1.125-1.125 1.125M3 18.75V7.5a2.25 2.25 0 0 1 2.25-2.25h13.5A2.25 2.25 0 0 1 21 7.5v11.25m-18 0A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75m-18 0v-7.5A2.25 2.25 0 0 1 5.25 9h13.5A2.25 2.25 0 0 1 21 11.25v7.5" /></svg>;
const HashIcon = () => <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}><path d="M5.25 8.25h15m-16.5 7.5h15m-1.8-13.5-3.9 19.5m-2.1-19.5-3.9 19.5" /></svg>;


const InfoItem: React.FC<{ 
  label: string; 
  value: string; 
  icon: React.ReactNode; 
  isEditing: boolean;
  onUpdate: (val: string) => void;
}> = ({ label, value, icon, isEditing, onUpdate }) => (
  <div className="flex items-start gap-3">
    <div className="text-slate-200 mt-0.5">{icon}</div>
    <div className="flex-1">
      <span className="block text-[8px] font-black text-slate-300 uppercase tracking-widest mb-1">{label}</span>
      {isEditing ? (
        <input 
          type="text"
          value={value}
          onChange={(e) => onUpdate(e.target.value)}
          className="w-full bg-slate-50 border border-slate-100 rounded-lg px-2 py-1 text-[10px] font-bold text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500/10"
        />
      ) : (
        <span className="block text-[10px] font-bold text-slate-700 tracking-tight">{value || 'N/A'}</span>
      )}
    </div>
  </div>
);

const MailIcon = () => <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}><path d="M21.75 6.75v10.5a2.25 2.25 0 0 1-2.25 2.25h-15a2.25 2.25 0 0 1-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0 0 19.5 4.5h-15a2.25 2.25 0 0 0-2.25 2.25m19.5 0v.243a2.25 2.25 0 0 1-1.07 1.916l-7.5 4.615a2.25 2.25 0 0 1-2.36 0L3.32 8.91a2.25 2.25 0 0 1-1.07-1.916V6.75" /></svg>;
const PhoneIcon = () => <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}><path d="M2.25 6.75c0 8.284 6.716 15 15 15h2.25a2.25 2.25 0 0 0 2.25-2.25v-1.372c0-.516-.351-.966-.852-1.091l-4.423-1.106c-.44-.11-.902.055-1.173.417l-.97 1.293c-.282.376-.769.542-1.21.38a12.035 12.035 0 0 1-7.143-7.143c-.162-.441.004-.928.38-1.21l1.293-.97c.363-.271.527-.734.417-1.173L6.963 3.102a1.125 1.125 0 0 0-1.091-.852H4.5A2.25 2.25 0 0 0 2.25 4.5v2.25Z" /></svg>;
const CompanyIcon = () => <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}><path d="M2.25 21h19.5m-18-18v18m10.5-18v18m6-13.5V21M6.75 6.75h.75m-.75 3h.75m-.75 3h.75m3-6h.75m-.75 3h.75m-.75 3h.75M6.75 21v-3.375c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125V21M3 3h12m-.75 4.5H21m-3.75 3.75h.008v.008h-.008v-.008Zm0 3h.008v.008h-.008v-.008Zm3-3h.008v.008h-.008v-.008Zm0 3h.008v.008h-.008v-.008Z" /></svg>;
const TitleIcon = () => <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}><path d="M15.75 6a3.75 3.75 0 1 1-7.5 0 3.75 3.75 0 0 1 7.5 0ZM4.501 20.118a7.5 7.5 0 0 1 14.998 0A17.933 17.933 0 0 1 12 21.75c-2.676 0-5.216-.584-7.499-1.632Z" /></svg>;
const LocationIcon = () => <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}><path d="M15 10.5a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z" /><path d="M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25s-7.5-4.108-7.5-11.25a7.5 7.5 0 1 1 15 0Z" /></svg>;
