
import React from 'react';
import { ThumbsUp, Building2, Users, MapPin } from 'lucide-react';

interface ContactItemProps {
  name: string;
  email: string;
  company: string;
  date: string;
  initials: string;
  raw?: any;
  isSelected?: boolean;
  onSelect?: () => void;
  onSendEmail?: () => void;
}

export const ContactItem: React.FC<ContactItemProps> = ({ 
  name, 
  email, 
  company, 
  date, 
  initials, 
  raw, 
  isSelected,
  onSelect,
  onSendEmail 
}) => {
  const isVerified = raw?.is_verified;
  const leadType = raw?.lead_type || 'CONTACT';

  const TypeIcon = leadType === 'ENTERPRISE' ? Building2 : leadType === 'LOCATION' ? MapPin : Users;

  return (
    <div 
      className={`bg-white border rounded-2xl p-4 flex items-center justify-between group transition-all duration-300 ${
        isSelected ? 'border-indigo-500 shadow-md bg-indigo-50/10' : 'border-slate-100 hover:border-slate-300 hover:shadow-sm'
      }`}
    >
      <div className="flex items-center gap-4">
        <div 
          className="flex items-center justify-center p-1"
          onClick={(e) => {
            e.stopPropagation();
            onSelect?.();
          }}
        >
          <div className={`w-5 h-5 rounded-md border-2 transition-all flex items-center justify-center ${
            isSelected ? 'bg-indigo-600 border-indigo-600' : 'border-slate-200 group-hover:border-slate-300'
          }`}>
            {isSelected && <svg className="w-3.5 h-3.5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={4}><path d="M5 13l4 4L19 7" /></svg>}
          </div>
        </div>

        <div className="relative">
          <div className="w-12 h-12 bg-white border border-slate-100 rounded-2xl flex items-center justify-center text-black font-normal text-xs shadow-inner group-hover:bg-indigo-50 group-hover:text-indigo-500 transition-colors">
            {initials}
          </div>
          <div className="absolute -bottom-1 -right-1 w-5 h-5 bg-white rounded-lg shadow-sm border border-slate-100 flex items-center justify-center">
            <TypeIcon className="w-3 h-3 text-slate-400" />
          </div>
        </div>
        <div>
          <div className="flex items-center gap-2">
            <h4 className="text-[11px] font-normal text-black">{name}</h4>
            {isVerified && (
              <div className="flex items-center gap-1 px-1.5 py-0.5 bg-emerald-50 text-emerald-600 rounded-full border border-emerald-100">
                <ThumbsUp className="w-2 h-2" />
                <span className="text-[6px] font-normal">Verified</span>
              </div>
            )}
          </div>
          <p className="text-[9px] font-normal text-black mt-0.5">
            {email} • {company}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-6">
        <div className="text-right">
          <span className="block text-[8px] font-normal bg-slate-100 text-black px-2 py-0.5 rounded-full mb-1">New</span>
          <span className="block text-[9px] font-normal text-black">{date}</span>
        </div>
        
        <div className="flex items-center gap-2">
          <button 
            className="p-2 bg-slate-50 text-slate-400 hover:bg-indigo-50 hover:text-indigo-500 rounded-xl transition-all active:scale-90"
            title="Send Email"
            onClick={(e) => {
              e.stopPropagation();
              if (onSendEmail) onSendEmail();
            }}
          >
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-3.5 h-3.5">
              <path strokeLinecap="round" strokeLinejoin="round" d="M21.75 6.75v10.5a2.25 2.25 0 0 1-2.25 2.25h-15a2.25 2.25 0 0 1-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0 0 19.5 4.5h-15a2.25 2.25 0 0 0-2.25 2.25m19.5 0v.243a2.25 2.25 0 0 1-1.07 1.916l-7.5 4.615a2.25 2.25 0 0 1-2.36 0L3.32 8.91a2.25 2.25 0 0 1-1.07-1.916V6.75" />
            </svg>
          </button>
          
          <div className="text-slate-200 group-hover:text-indigo-300 transition-colors">
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-4 h-4">
              <path strokeLinecap="round" strokeLinejoin="round" d="m4.5 19.5 15-15m0 0H8.25m11.25 0v11.25" />
            </svg>
          </div>
        </div>
      </div>
    </div>
  );
};
