
import React, { useState } from 'react';
import { X, Target, Calendar, DollarSign, BarChart3, AlertCircle, FileText, ArrowRight } from 'lucide-react';
import { useApp } from '../../App';
import { db } from '../../lib/database';

interface OpportunityFormProps {
  contactId?: string;
  initialData?: any;
  onClose: () => void;
  onSuccess?: () => void;
}

export const OpportunityForm: React.FC<OpportunityFormProps> = ({ contactId, initialData, onClose, onSuccess }) => {
  const { tenantId, userProfile } = useApp();
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const [formData, setFormData] = useState({
    title: initialData?.title || '',
    product: initialData?.product || 'AgyntOS',
    amount: initialData?.amount?.toString() || '',
    close_date: initialData?.close_date || '',
    stage: initialData?.stage || 'Discovery',
    priority: initialData?.priority || 'Medium',
    discount_type: (initialData?.discount_type || 'none') as 'none' | 'percentage' | 'fixed',
    discount_value: initialData?.discount_value?.toString() || '0',
    next_step: initialData?.next_step || 'Discovery Call',
    description: initialData?.description || ''
  });

  const isEdit = !!initialData;

  const products = [
    'AgyntOS',
    'AgyntSync',
    'Thorne Neural',
    'Enterprise Suite',
    'Custom Solution'
  ];

  const stages = [
    'Discovery',
    'Qualification',
    'Proposal',
    'Negotiation',
    'Closed Won',
    'Closed Lost'
  ];

  const nextSteps = [
    'Discovery Call',
    'Technical Demo',
    'Proposal Sent',
    'Contract Review',
    'Legal/Security Audit',
    'Final Negotiation'
  ];

  const priorities = ['Low', 'Medium', 'High'];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.title.trim()) {
      alert("Title is required.");
      return;
    }

    if (!tenantId) {
      alert("Tenant ID not found.");
      return;
    }

    setIsSubmitting(true);
    try {
      const payload = {
        title: formData.title.trim(),
        product: formData.product,
        amount: parseFloat(formData.amount) || 0,
        close_date: formData.close_date || null,
        stage: formData.stage,
        priority: formData.priority,
        discount_type: formData.discount_type,
        discount_value: parseFloat(formData.discount_value) || 0,
        next_step: formData.next_step,
        description: formData.description.trim() || null,
        tenant_id: tenantId,
        contact_id: contactId || initialData?.contact_id || null,
        created_by: initialData?.created_by || userProfile?.id
      };

      let result;
      if (isEdit) {
        result = await db.opportunities.update(initialData.id, payload);
      } else {
        result = await db.opportunities.create(payload);
      }
      
      if (result.error) throw result.error;

      if (onSuccess) onSuccess();
      onClose();
    } catch (err: any) {
      console.error(`Failed to ${isEdit ? 'update' : 'create'} opportunity:`, err);
      alert(`Error: ${err.message}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="w-full bg-[#fcfcfc] rounded-[32px] overflow-hidden border border-slate-200 shadow-2xl animate-in fade-in zoom-in-95 duration-300">
      {/* Header */}
      <div className="px-8 py-6 border-bottom border-slate-100 flex items-center justify-between bg-white">
        <div>
          <h2 className="text-xl font-bold text-slate-900 tracking-tight">{isEdit ? 'Update' : 'New'} Opportunity</h2>
          <p className="text-xs text-slate-500 font-semibold mt-0.5">{isEdit ? 'Modify existing' : 'Initialize a new'} commercial track</p>
        </div>
        <button 
          onClick={onClose}
          className="p-2 hover:bg-slate-50 rounded-full transition-colors text-slate-400 hover:text-slate-600"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <form onSubmit={handleSubmit} className="p-8 space-y-6">
        {/* Title & Product Row */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
          <div className="sm:col-span-2 space-y-2">
            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Opportunity Title</label>
            <div className="relative group">
              <Target className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-300 group-focus-within:text-indigo-500 transition-colors" />
              <input 
                autoFocus={!isEdit}
                type="text"
                placeholder="e.g. Enterprise License Expansion"
                className="w-full pl-11 pr-4 py-4 bg-white border border-slate-200 rounded-2xl text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
                value={formData.title}
                onChange={(e) => setFormData({...formData, title: e.target.value})}
                required
              />
            </div>
          </div>
          <div className="space-y-2">
            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Product</label>
            <div className="relative group">
              <BarChart3 className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-300 group-focus-within:text-indigo-500 transition-colors" />
              <select 
                className="w-full pl-11 pr-4 py-4 bg-white border border-slate-200 rounded-2xl text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all appearance-none"
                value={formData.product}
                onChange={(e) => setFormData({...formData, product: e.target.value})}
              >
                {products.map(p => <option key={p} value={p}>{p}</option>)}
              </select>
            </div>
          </div>
        </div>

        {/* Amount & Date Row */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          <div className="space-y-2">
            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Expected Value</label>
            <div className="relative group">
              <DollarSign className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-300 group-focus-within:text-emerald-500 transition-colors" />
              <input 
                type="number"
                placeholder="0.00"
                className="w-full pl-11 pr-4 py-3.5 bg-white border border-slate-200 rounded-2xl text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all"
                value={formData.amount}
                onChange={(e) => setFormData({...formData, amount: e.target.value})}
              />
            </div>
          </div>
          <div className="space-y-2">
            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Target Close</label>
            <div className="relative group">
              <Calendar className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-300 group-focus-within:text-indigo-500 transition-colors" />
              <input 
                type="date"
                className="w-full pl-11 pr-4 py-3.5 bg-white border border-slate-200 rounded-2xl text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
                value={formData.close_date}
                onChange={(e) => setFormData({...formData, close_date: e.target.value})}
              />
            </div>
          </div>
        </div>

        {/* Stage & Priority Row */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          <div className="space-y-2">
            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Pipeline Stage</label>
            <div className="relative group">
              <BarChart3 className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-300 group-focus-within:text-indigo-500 transition-colors" />
              <select 
                className="w-full pl-11 pr-4 py-3.5 bg-white border border-slate-200 rounded-2xl text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all appearance-none"
                value={formData.stage}
                onChange={(e) => setFormData({...formData, stage: e.target.value})}
              >
                {stages.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
          </div>
          <div className="space-y-2">
            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Priority Level</label>
            <div className="relative group">
              <AlertCircle className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-300 group-focus-within:text-amber-500 transition-colors" />
              <select 
                className="w-full pl-11 pr-4 py-3.5 bg-white border border-slate-200 rounded-2xl text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 transition-all appearance-none"
                value={formData.priority}
                onChange={(e) => setFormData({...formData, priority: e.target.value})}
              >
                {priorities.map(p => <option key={p} value={p}>{p}</option>)}
              </select>
            </div>
          </div>
        </div>

        {/* Discount Section */}
        <div className="space-y-4 bg-slate-50 p-6 rounded-3xl border border-slate-100">
          <div className="flex justify-between items-center">
            <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Discount applied</label>
            <div className="flex bg-white p-1 rounded-xl border border-slate-200 shadow-sm">
              {(['none', 'percentage', 'fixed'] as const).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setFormData({ ...formData, discount_type: t })}
                  className={`px-3 py-1.5 text-[9px] font-black uppercase tracking-wider rounded-lg transition-all ${
                    formData.discount_type === t 
                      ? 'bg-slate-900 text-white shadow-md' 
                      : 'text-slate-400 hover:text-slate-600'
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>
          
          {formData.discount_type !== 'none' && (
            <div className="relative group animate-in slide-in-from-top-2 duration-300">
              <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 font-bold text-xs">
                {formData.discount_type === 'percentage' ? '%' : '$'}
              </div>
              <input 
                type="number"
                placeholder="0.00"
                className="w-full pl-10 pr-4 py-3 bg-white border border-slate-200 rounded-2xl text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
                value={formData.discount_value}
                onChange={(e) => setFormData({...formData, discount_value: e.target.value})}
              />
            </div>
          )}
        </div>

        {/* Next Step */}
        <div className="space-y-2">
          <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Immediate Next Step</label>
          <div className="relative group">
            <ArrowRight className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-300 group-focus-within:text-indigo-500 transition-colors" />
            <select 
              className="w-full pl-11 pr-4 py-3.5 bg-white border border-slate-200 rounded-2xl text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all appearance-none"
              value={formData.next_step}
              onChange={(e) => setFormData({...formData, next_step: e.target.value})}
            >
              {nextSteps.map(step => <option key={step} value={step}>{step}</option>)}
            </select>
          </div>
        </div>

        {/* Description */}
        <div className="space-y-2">
          <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Strategic Notes</label>
          <div className="relative group">
            <FileText className="absolute left-4 top-4 w-4 h-4 text-slate-300 group-focus-within:text-indigo-500 transition-colors" />
            <textarea 
              placeholder="Add context, pain points, or strategic alignment..."
              rows={3}
              className="w-full pl-11 pr-4 py-4 bg-white border border-slate-200 rounded-2xl text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all resize-none"
              value={formData.description}
              onChange={(e) => setFormData({...formData, description: e.target.value})}
            />
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-4 pt-4">
          <button 
            type="button"
            onClick={onClose}
            className="flex-1 py-4 text-xs font-bold text-slate-500 uppercase tracking-widest hover:bg-slate-50 rounded-2xl transition-all"
          >
            Discard
          </button>
          <button 
            type="submit"
            disabled={isSubmitting}
            className="flex-[2] py-4 bg-slate-900 text-white text-xs font-bold uppercase tracking-widest rounded-2xl hover:bg-slate-800 transition-all active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed shadow-xl shadow-slate-200"
          >
            {isSubmitting ? 'Processing...' : (isEdit ? 'Update Opportunity' : 'Create Opportunity')}
          </button>
        </div>
      </form>
    </div>
  );
};
