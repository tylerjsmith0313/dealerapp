
import React, { useState, useEffect } from 'react';
import { OpportunitiesHeader } from './OpportunitiesHeader';
import { OpportunitiesStats } from './OpportunitiesStats';
import { EmptyPipeline } from './EmptyPipeline';
import { OpportunityForm } from './OpportunityForm';
import { db } from '../../lib/database';

interface CommercialPipelineProps {
  contact: {
    id: string;
    name: string;
  };
}

export const CommercialPipeline: React.FC<CommercialPipelineProps> = ({ contact }) => {
  const [isInitializing, setIsInitializing] = useState(false);
  const [selectedDeal, setSelectedDeal] = useState<any>(null);
  const [deals, setDeals] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchDeals = async () => {
    setLoading(true);
    try {
      const { data } = await db.opportunities.getByContact(contact.id);
      if (data) setDeals(data);
    } catch (err) {
      console.error("Neural Fetch Failed:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDeals();
  }, [contact.id]);

  const totalValue = deals.reduce((acc, d) => acc + (parseFloat(d.amount || d.value) || 0), 0);

  const handleCloseForm = () => {
    setIsInitializing(false);
    setSelectedDeal(null);
  };

  return (
    <div className="flex flex-col h-full animate-in fade-in slide-in-from-right-4 duration-500">
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
        <OpportunitiesHeader contactName={contact.name} />
        
        <div className="bg-white border border-slate-100 rounded-3xl p-4 flex flex-col sm:flex-row items-center gap-6 shadow-sm mb-10">
          <div className="flex-1 flex justify-around w-full sm:w-auto divide-x divide-slate-100">
            <div className="flex flex-col items-center px-8">
              <span className="text-[8px] font-black text-slate-300 uppercase tracking-[0.2em] mb-1">Total Tracks</span>
              <span className="text-lg font-black text-slate-800 tracking-tight">{deals.length}</span>
            </div>
            <div className="flex flex-col items-center px-8">
              <span className="text-[8px] font-black text-slate-300 uppercase tracking-[0.2em] mb-1">Pipeline Value</span>
              <span className="text-lg font-black text-indigo-600 tracking-tight">${totalValue.toLocaleString()}</span>
            </div>
          </div>
          
          <button 
            onClick={() => setIsInitializing(true)}
            className="w-full sm:w-auto flex items-center justify-center gap-2 px-8 py-3 bg-indigo-600 text-white rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-indigo-700 transition-all active:scale-95 shadow-lg shadow-indigo-100"
          >
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={3} stroke="currentColor" className="w-4 h-4">
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
            </svg>
            Initialize Deal
          </button>
        </div>
      </div>
      
      <div className="flex-1 flex flex-col mt-4">
        {loading ? (
          <div className="flex-1 flex flex-col items-center justify-center py-20 opacity-30">
            <div className="w-10 h-10 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin mb-4"></div>
            <p className="text-[10px] font-black uppercase tracking-widest">Querying Commercial Tracks...</p>
          </div>
        ) : deals.length === 0 ? (
          <EmptyPipeline onInitialize={() => setIsInitializing(true)} />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pb-20">
            {deals.map(deal => (
              <div 
                key={deal.id} 
                onClick={() => setSelectedDeal(deal)}
                className="bg-white border border-slate-100 rounded-[32px] p-6 shadow-sm group hover:border-indigo-100 transition-all duration-300 cursor-pointer active:scale-[0.99]"
              >
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h4 className="text-sm font-black text-slate-900 uppercase tracking-tight group-hover:text-indigo-600 transition-colors">{deal.title}</h4>
                    <div className="flex items-center gap-2 mt-1">
                      <span className="text-[8px] font-bold text-indigo-500 bg-indigo-50 px-1.5 py-0.5 rounded uppercase tracking-widest">{deal.product || 'AgyntOS'}</span>
                      <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">Stage: {deal.stage}</p>
                    </div>
                  </div>
                  <div className="flex flex-col items-end gap-1">
                    <span className={`px-2 py-1 rounded-md text-[8px] font-black uppercase tracking-widest ${
                      deal.priority === 'High' ? 'bg-rose-50 text-rose-500 border border-rose-100' : 
                      deal.priority === 'Medium' ? 'bg-amber-50 text-amber-500 border border-amber-100' : 
                      'bg-slate-50 text-slate-400 border border-slate-100'
                    }`}>
                      {deal.priority}
                    </span>
                    {deal.discount_type && deal.discount_type !== 'none' && (
                      <span className="text-[8px] font-bold text-emerald-600">
                        {deal.discount_type === 'percentage' ? `${deal.discount_value}%` : `$${deal.discount_value}`} Off
                      </span>
                    )}
                  </div>
                </div>
                
                { deal.description && (
                  <p className="text-[10px] text-slate-500 line-clamp-2 mb-4 italic">
                    {deal.description}
                  </p>
                )}

                { deal.next_step && (
                  <div className="mb-4 p-2 bg-slate-50 rounded-lg border border-slate-100">
                    <p className="text-[8px] font-bold text-slate-400 uppercase tracking-widest mb-1">Next Step</p>
                    <p className="text-[10px] font-medium text-slate-700">{deal.next_step}</p>
                  </div>
                )}

                <div className="flex justify-between items-end mt-6 pt-4 border-t border-slate-50">
                  <span className="text-xl font-black text-indigo-600 tracking-tighter">${parseFloat(deal.amount || deal.value).toLocaleString()}</span>
                  <span className="text-[9px] font-black text-slate-300 uppercase tracking-widest">Close: {deal.close_date || deal.expected_close || 'N/A'}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {(isInitializing || selectedDeal) && (
        <div className="fixed inset-0 z-[120] flex items-center justify-center p-4 sm:p-6 overflow-y-auto custom-scrollbar">
          <div 
            className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm animate-in fade-in duration-300"
            onClick={handleCloseForm}
          />
          <div className="relative z-10 w-full max-w-[600px] my-auto">
            <OpportunityForm 
              contactId={contact.id}
              initialData={selectedDeal}
              onClose={handleCloseForm} 
              onSuccess={fetchDeals}
            />
          </div>
        </div>
      )}
    </div>
  );
};
