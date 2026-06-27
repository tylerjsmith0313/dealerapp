
import React, { useState, useEffect } from 'react';

interface ConfigField {
  label: string;
  key: string;
  type: 'text' | 'password';
  placeholder: string;
  readOnly?: boolean;
}

interface TechnicalIntegrationCardProps {
  title: string;
  subtitle: string;
  icon: React.ReactNode;
  isActive: boolean;
  onToggle: () => void;
  fields: ConfigField[];
  initialValues: Record<string, string>;
  onSave: (values: Record<string, string>) => void;
  children?: React.ReactNode;
}

export const TechnicalIntegrationCard: React.FC<TechnicalIntegrationCardProps> = ({ 
  title, subtitle, icon, isActive, onToggle, fields, initialValues, onSave, children 
}) => {
  const [isConfiguring, setIsConfiguring] = useState(false);
  const [values, setValues] = useState(initialValues);

  // Sync internal state if initialValues change after mount (e.g. after parent fetch completes)
  useEffect(() => {
    setValues(initialValues);
  }, [initialValues]);

  const handleSave = () => {
    onSave(values);
    setIsConfiguring(false);
  };

  return (
    <div className={`p-6 rounded-[32px] border transition-all duration-300 group ${isActive ? 'bg-white border-indigo-100 shadow-xl shadow-indigo-50/50' : 'bg-slate-50/50 border-slate-100 opacity-60'}`}>
      <div className="flex justify-between items-start mb-4">
        <div className="flex items-center gap-3">
          <div className={`w-10 h-10 rounded-xl flex items-center justify-center shadow-sm border transition-colors ${isActive ? 'bg-indigo-50 border-indigo-100 text-indigo-600' : 'bg-white border-slate-200 text-slate-300'}`}>
             {icon}
          </div>
          <div>
            <h3 className="text-[11px] font-normal text-slate-800 leading-none mb-1">{title}</h3>
            <span className={`text-[8px] font-normal ${isActive ? 'text-indigo-500' : 'text-slate-300'}`}>
              {subtitle}
            </span>
          </div>
        </div>

        <button 
          onClick={onToggle}
          className={`relative w-10 h-5 rounded-full transition-all duration-500 flex items-center p-0.5 ${isActive ? 'bg-indigo-600' : 'bg-slate-200'}`}
        >
          <div className={`w-4 h-4 bg-white rounded-full transition-transform duration-500 shadow-sm ${isActive ? 'translate-x-5' : 'translate-x-0'}`} />
        </button>
      </div>

      {isActive && (
        <div className="space-y-4 animate-in fade-in duration-300">
          {!isConfiguring ? (
            <div className="flex justify-between items-center pt-2">
              <div className="flex items-center gap-1.5">
                <div className="w-1 h-1 rounded-full bg-emerald-400 animate-pulse"></div>
                <span className="text-[8px] font-normal text-emerald-500">Uplink Active</span>
              </div>
              <button 
                onClick={() => setIsConfiguring(true)}
                className="text-[8px] font-normal text-indigo-600 hover:text-indigo-800 transition-colors bg-indigo-50 px-2 py-1 rounded-md"
              >
                Configure Keys
              </button>
            </div>
          ) : (
            <div className="space-y-3 pt-2">
              {fields.map((field) => (
                <div key={field.key} className="space-y-1">
                  <label className="block text-[7px] font-normal text-slate-400 ml-1">{field.label}</label>
                  <input 
                    type={field.type}
                    value={values[field.key] || ''}
                    onChange={(e) => !field.readOnly && setValues({ ...values, [field.key]: e.target.value })}
                    placeholder={field.placeholder}
                    readOnly={field.readOnly}
                    className={`w-full px-3 py-2 border rounded-lg text-[9px] font-normal transition-all focus:outline-none ${
                      field.readOnly 
                        ? 'bg-slate-100 border-slate-200 text-slate-400 cursor-not-allowed' 
                        : 'bg-slate-50 border-slate-100 text-slate-700 focus:border-indigo-200'
                    }`}
                  />
                </div>
              ))}
              <div className="flex gap-2 pt-1">
                <button 
                  onClick={() => setIsConfiguring(false)}
                  className="flex-1 py-2 rounded-lg text-[8px] font-normal text-slate-400 hover:bg-slate-100"
                >
                  Discard
                </button>
                <button 
                  onClick={handleSave}
                  className="flex-1 py-2 bg-indigo-600 text-white rounded-lg text-[8px] font-normal shadow-lg shadow-indigo-100"
                >
                  Save Uplink
                </button>
              </div>
            </div>
          )}
          {children}
        </div>
      )}
    </div>
  );
};
