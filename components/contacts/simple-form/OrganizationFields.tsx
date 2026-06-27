
import React, { useState, useEffect, useRef } from 'react';
import { db } from '../../../lib/database';
import { useApp } from '../../../App';

interface OrganizationFieldsProps {
  formData: any;
  onChange: (f: string, v: string) => void;
  onSelectCompany: (name: string, id: string | null) => void;
}

export const OrganizationFields: React.FC<OrganizationFieldsProps> = ({ formData, onChange, onSelectCompany }) => {
  const { tenantId } = useApp();
  const [results, setResults] = useState<any[]>([]);
  const [showResults, setShowResults] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setShowResults(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleCompanyChange = async (val: string) => {
    onChange('company', val);
    // If user is typing, we might be breaking a previous association
    onSelectCompany(val, null); 

    if (val.length > 1 && tenantId) {
      const [companiesRes, enterpriseRes] = await Promise.all([
        db.contacts.searchCompanies(tenantId, val),
        db.enterprise.search(tenantId, val)
      ]);

      const combinedResults: any[] = [];

      // Add enterprise clusters first (higher priority)
      if (enterpriseRes.data) {
        enterpriseRes.data.forEach((e: any) => {
          combinedResults.push({
            company: e.name,
            organization_id: e.id,
            type: 'ENTERPRISE',
            website: e.website_url
          });
        });
      }

      // Add verified companies from contacts
      if (companiesRes.data) {
        companiesRes.data.forEach((c: any) => {
          // Avoid duplicates if enterprise already added
          if (!combinedResults.find(item => item.company.toLowerCase() === c.company.toLowerCase())) {
            combinedResults.push({
              company: c.company,
              organization_id: c.organization_id,
              type: 'COMPANY',
              website: c.website_url
            });
          }
        });
      }

      setResults(combinedResults);
      setShowResults(combinedResults.length > 0);
    } else {
      setResults([]);
      setShowResults(false);
    }
  };

  const handleSelect = (companyName: string, orgId: string) => {
    onSelectCompany(companyName, orgId);
    setShowResults(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3 px-1">
        <h3 className="text-[9px] font-normal text-black">Professional Context</h3>
        <div className="h-px flex-1 bg-slate-100"></div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="relative" ref={containerRef}>
          <InputBlock 
            label="Company" 
            required
            value={formData.company} 
            onChange={handleCompanyChange} 
            icon={<svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}><path d="M2.25 21h19.5m-18-18v18m10.5-18v18m6-13.5V21M6.75 6.75h.75m-.75 3h.75m-.75 3h.75m3-6h.75m-.75 3h.75m-.75 3h.75M6.75 21v-3.375c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125V21M3 3h12m-.75 4.5H21m-3.75 3.75h.008v.008h-.008v-.008Zm0 3h.008v.008h-.008v-.008Zm3-3h.008v.008h-.008v-.008Zm0 3h.008v.008h-.008v-.008Z" /></svg>}
          />
          {showResults && (
            <div className="absolute top-full left-0 right-0 z-50 mt-2 bg-white border border-slate-100 rounded-2xl shadow-xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
              <div className="p-2 bg-indigo-50/50 border-b border-indigo-50">
                <span className="text-[8px] font-normal text-black px-2">Existing Organizations Found</span>
              </div>
              {results.map((r, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => handleSelect(r.company, r.organization_id)}
                  className="w-full px-4 py-3 text-left hover:bg-slate-50 transition-colors flex items-center justify-between group"
                >
                  <div className="flex flex-col">
                    <span className="text-[10px] font-black text-slate-900 uppercase tracking-tight">{r.company}</span>
                    <span className={`text-[7px] font-black uppercase tracking-widest mt-0.5 ${r.type === 'ENTERPRISE' ? 'text-indigo-600' : 'text-slate-400'}`}>
                      {r.type === 'ENTERPRISE' ? 'Enterprise Cluster' : 'Digital Node'}
                    </span>
                  </div>
                  <span className="text-[8px] font-black uppercase tracking-widest text-indigo-600 opacity-0 group-hover:opacity-100 transition-opacity">Link Node</span>
                </button>
              ))}
            </div>
          )}
        </div>
        <InputBlock 
          label="Job Title" 
          value={formData.job_title} 
          onChange={(v) => onChange('job_title', v)} 
          icon={<svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}><path d="M20.25 14.15v4.25c0 .621-.504 1.125-1.125 1.125H4.875c-.621 0-1.125-.504-1.125-1.125v-4.25m16.5 0a2.25 2.25 0 0 0-2.25-2.25H18.75V8.25A2.25 2.25 0 0 0 16.5 6H7.5A2.25 2.25 0 0 0 5.25 8.25V11.9H4.125a2.25 2.25 0 0 0-2.25 2.25m16.5 0V8.25m-9 4.5V11.9m-9 2.25a2.25 2.25 0 0 0 2.25 2.25h13.5a2.25 2.25 0 0 0 2.25-2.25" /></svg>}
        />
      </div>

      <div>
        <label className="block text-[8px] font-normal text-black ml-3 mb-1.5">Ingestion Status</label>
        <div className="flex bg-slate-50 border border-slate-100 p-1 rounded-xl">
          {['Lead', 'Client'].map(s => (
            <button
              key={s}
              type="button"
              onClick={() => onChange('status', s)}
              className={`flex-1 py-2 text-[9px] font-normal rounded-lg transition-all ${formData.status === s ? 'bg-white border border-slate-200 text-black shadow-sm' : 'text-slate-400 hover:text-slate-600'}`}
            >
              {s}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

const InputBlock: React.FC<{ label: string; value: string; onChange: (v: string) => void; required?: boolean; type?: string; icon?: React.ReactNode; }> = ({ label, value, onChange, required, type = "text", icon }) => (
  <div className="space-y-1.5 group">
    <label className="block text-[8px] font-normal text-black ml-3">{label} {required && <span className="text-rose-500">*</span>}</label>
    <div className="relative">
      {icon && <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-indigo-500 transition-colors">{icon}</div>}
      <input 
        type={type}
        value={value}
        placeholder={label}
        onChange={(e) => onChange(e.target.value)}
        className={`w-full ${icon ? 'pl-11' : 'px-5'} py-3.5 bg-white border border-slate-100 rounded-2xl text-[11px] font-normal text-black focus:outline-none focus:ring-4 focus:ring-indigo-500/5 focus:bg-white focus:border-indigo-100 transition-all`}
        required={required}
      />
    </div>
  </div>
);
