import React from 'react';
import { 
  Search, MoreHorizontal, Check, X, ArrowRight, 
  Play, List, Trash, Building2, User, Mail, 
  Target, Globe, Database, Zap, ChevronRight,
  ExternalLink, Download, Share2, Filter
} from 'lucide-react';

interface ChatDataTableProps {
  title: string;
  headers: string[];
  rows: any[][];
  onAction?: (action: string, row: any) => void;
  type?: 'contacts' | 'companies' | 'enterprises' | 'generic';
}

export const ChatDataTable: React.FC<ChatDataTableProps> = ({ title, headers, rows, onAction, type = 'generic' }) => {
  return (
    <div className="my-4 bg-white border border-slate-200 overflow-hidden shadow-sm animate-in fade-in slide-in-from-bottom-2">
      <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-zinc-50">
        <div className="flex items-center gap-2">
          <Database className="w-3.5 h-3.5 text-black" />
          <h4 className="text-[10px] font-black uppercase tracking-[0.2em] text-black">Node Index: {title}</h4>
        </div>
        <div className="flex items-center gap-2">
          <button className="p-1.5 hover:bg-white transition-colors border border-transparent hover:border-slate-200">
            <Filter className="w-3 h-3 text-slate-400" />
          </button>
          <button className="p-1.5 hover:bg-white transition-colors border border-transparent hover:border-slate-200">
            <Download className="w-3 h-3 text-slate-400" />
          </button>
        </div>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-50/30">
              {headers.map((header, i) => (
                <th key={i} className="px-6 py-3 text-[9px] font-bold text-slate-400 uppercase tracking-widest border-b border-slate-100">
                  {header}
                </th>
              ))}
              <th className="px-6 py-3 border-b border-slate-100"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {rows.map((row, i) => (
              <tr key={i} className="hover:bg-slate-50/50 transition-colors group">
                {row.map((cell, j) => (
                  <td key={j} className="px-6 py-4 text-[11px] font-medium text-black tracking-tight">
                    {cell}
                  </td>
                ))}
                <td className="px-6 py-4 text-right">
                  <button 
                    onClick={() => onAction?.('view', row)}
                    className="p-1.5 opacity-0 group-hover:opacity-100 hover:bg-white transition-all border border-transparent hover:border-slate-200"
                  >
                    <ChevronRight className="w-3.5 h-3.5 text-black" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

interface ChatFormProps {
  title: string;
  fields: { name: string; label: string; type: string; placeholder?: string; options?: string[] }[];
  onSubmit: (data: any) => void;
  onCancel: () => void;
}

export const ChatForm: React.FC<ChatFormProps> = ({ title, fields, onSubmit, onCancel }) => {
  const [formData, setFormData] = React.useState<any>({});

  return (
    <div className="my-4 bg-white border border-black p-8 shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] animate-in zoom-in-95 duration-200">
      <div className="flex items-center justify-between mb-8">
        <h4 className="text-[14px] font-black uppercase tracking-[0.2em] text-black">{title}</h4>
        <button onClick={onCancel} className="p-2 hover:bg-slate-100 transition-colors">
          <X className="w-4 h-4 text-black" />
        </button>
      </div>
      <div className="space-y-6">
        {fields.map((field) => (
          <div key={field.name} className="space-y-2">
            <label className="block text-[10px] font-black uppercase tracking-widest text-black">
              {field.label}
            </label>
            {field.type === 'select' ? (
              <select 
                className="w-full bg-slate-50 border-2 border-slate-100 px-4 py-3 text-[12px] font-bold text-black focus:outline-none focus:border-black transition-all appearance-none uppercase tracking-tight"
                onChange={(e) => setFormData({ ...formData, [field.name]: e.target.value })}
              >
                <option value="">Select an option...</option>
                {field.options?.map(opt => <option key={opt} value={opt}>{opt}</option>)}
              </select>
            ) : (
              <input 
                type={field.type}
                placeholder={field.placeholder}
                className="w-full bg-slate-50 border-2 border-slate-100 px-4 py-3 text-[12px] font-bold text-black focus:outline-none focus:border-black transition-all placeholder:text-slate-300 uppercase tracking-tight"
                onChange={(e) => setFormData({ ...formData, [field.name]: e.target.value })}
              />
            )}
          </div>
        ))}
      </div>
      <div className="mt-10 flex gap-4">
        <button 
          onClick={() => onSubmit(formData)}
          className="flex-1 bg-black text-white text-[11px] font-black uppercase tracking-widest py-4 hover:bg-slate-800 transition-all shadow-lg active:scale-95 flex items-center justify-center gap-2"
        >
          Execute Submission
          <ArrowRight className="w-4 h-4" />
        </button>
        <button 
          onClick={onCancel}
          className="px-8 bg-white border-2 border-black text-black text-[11px] font-black uppercase tracking-widest py-4 hover:bg-slate-50 transition-all active:scale-95"
        >
          Cancel
        </button>
      </div>
    </div>
  );
};

interface ChatActionCardProps {
  title: string;
  description: string;
  icon: React.ReactNode;
  actions: { label: string; onClick: () => void; primary?: boolean }[];
  image?: string;
}

export const ChatActionCard: React.FC<ChatActionCardProps> = ({ title, description, icon, actions, image }) => {
  return (
    <div className="my-4 bg-white border border-slate-200 overflow-hidden shadow-sm hover:shadow-md transition-all group animate-in fade-in slide-in-from-right-4">
      {image && (
        <div className="h-48 w-full overflow-hidden relative">
          <img src={image} alt={title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" referrerPolicy="no-referrer" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
          <div className="absolute bottom-6 left-6 flex items-center gap-3">
            <div className="p-2 bg-white">
              {icon}
            </div>
            <h4 className="text-white font-black uppercase tracking-widest text-[12px]">{title}</h4>
          </div>
        </div>
      )}
      <div className="p-8">
        {!image && (
          <div className="flex items-center gap-4 mb-6">
            <div className="p-3 bg-slate-50 border border-slate-100">
              {icon}
            </div>
            <h4 className="text-black font-black uppercase tracking-widest text-[12px]">{title}</h4>
          </div>
        )}
        <p className="text-[13px] text-slate-600 leading-relaxed mb-8 font-medium">
          {description}
        </p>
        <div className="flex flex-wrap gap-3">
          {actions.map((action, i) => (
            <button 
              key={i}
              onClick={action.onClick}
              className={`px-6 py-2.5 text-[10px] font-black uppercase tracking-widest transition-all active:scale-95 ${
                action.primary 
                  ? 'bg-black text-white hover:bg-slate-800 shadow-md' 
                  : 'bg-slate-50 text-black border border-slate-200 hover:bg-white'
              }`}
            >
              {action.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

interface ChatProcessGuideProps {
  steps: { label: string; status: 'pending' | 'active' | 'completed' }[];
  currentStep: number;
}

export const ChatProcessGuide: React.FC<ChatProcessGuideProps> = ({ steps, currentStep }) => {
  return (
    <div className="my-6 p-6 bg-zinc-900 border border-slate-800 shadow-2xl animate-in fade-in zoom-in-95">
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-3">
          <div className="w-2 h-2 bg-zinc-500 rounded-full animate-pulse" />
          <span className="text-[9px] font-black uppercase tracking-[0.3em] text-slate-400">Process Orchestration</span>
        </div>
        <span className="text-[10px] font-bold text-white uppercase">Phase {currentStep + 1} of {steps.length}</span>
      </div>
      <div className="flex items-center justify-between gap-4">
        {steps.map((step, i) => (
          <React.Fragment key={i}>
            <div className="flex flex-col items-center gap-3 flex-1">
              <div className={`w-10 h-10 flex items-center justify-center transition-all duration-500 ${
                step.status === 'completed' ? 'bg-zinc-500 text-white' :
                step.status === 'active' ? 'bg-white text-black scale-110 shadow-[0_0_20px_rgba(255,255,255,0.3)]' :
                'bg-slate-800 text-slate-500'
              }`}>
                {step.status === 'completed' ? <Check className="w-5 h-5" /> : <span className="text-[12px] font-black">{i + 1}</span>}
              </div>
              <span className={`text-[8px] font-black uppercase tracking-widest text-center ${
                step.status === 'active' ? 'text-white' : 'text-slate-500'
              }`}>
                {step.label}
              </span>
            </div>
            {i < steps.length - 1 && (
              <div className={`h-[1px] flex-1 mb-6 ${
                i < currentStep ? 'bg-zinc-500' : 'bg-slate-800'
              }`} />
            )}
          </React.Fragment>
        ))}
      </div>
    </div>
  );
};
