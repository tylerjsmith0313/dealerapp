
import React, { useState, useMemo } from 'react';
import { FilterTabs, PipelineStatus } from './FilterTabs';
import { PipelineStats } from './PipelineStats';
import { PulseBanner } from './PulseBanner';
import { DealItem } from './DealItem';
import { DateRangePicker } from '../contacts/DateRangePicker';
import { Building2, Users, Globe, ArrowRight } from 'lucide-react';
import { BookingOpportunity } from '../marketplace/bookingState';

interface OpportunitiesPipelineProps {
  onClose: () => void;
  bookings?: BookingOpportunity[];
  onUpdateBookingStatus?: (id: string, nextStatus: any) => void;
}

export const OpportunitiesPipeline: React.FC<OpportunitiesPipelineProps> = ({ 
  onClose,
  bookings = [],
  onUpdateBookingStatus
}) => {
  // Map dynamic consultation booking opportunities as commercial tracks
  const deals = useMemo((): { id: string; name: string; amount: string; closingDate: string; status: 'OPEN' | 'CLOSED-WON' | 'CLOSED-LOST'; rawStatus: any; slot: string; notes: string; email: string }[] => {
    return bookings.map(b => {
      let mappedStatus: 'OPEN' | 'CLOSED-WON' | 'CLOSED-LOST' = 'OPEN';
      if (b.status === 'COMPLETED' || b.status === 'CONTRACT SIGNED') {
        mappedStatus = 'CLOSED-WON';
      }
      return {
        id: b.id,
        name: `${b.dealerName} (${b.serviceName})`,
        amount: `$${(b.amount || 0).toLocaleString()}`,
        closingDate: b.dateCreated || new Date().toISOString().split('T')[0],
        status: mappedStatus,
        rawStatus: b.status,
        slot: b.slot,
        notes: b.notes,
        email: b.email
      };
    });
  }, [bookings]);

  const [status, setStatus] = useState<PipelineStatus>('ALL');
  const [startDate, setStartDate] = useState('2024-01-01');
  const [endDate, setEndDate] = useState('2024-12-31');
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [filterType, setFilterType] = useState<'ALL' | 'COMPANY' | 'ENTERPRISE'>('ALL');
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  const filteredDeals = useMemo(() => {
    return deals.filter(deal => {
      const dealDate = new Date(deal.closingDate);
      const start = new Date(startDate);
      const end = new Date(endDate);
      const inRange = dealDate >= start && dealDate <= end;
      
      if (!inRange) return false;
      if (status === 'ALL') return true;
      if (status === 'OPEN') return deal.status === 'OPEN';
      if (status === 'CLOSED-WON') return deal.status === 'CLOSED-WON';
      if (status === 'CLOSED-LOST') return deal.status === 'CLOSED-LOST';
      
      return true;
    });
  }, [deals, status, startDate, endDate]);

  const handleSelectAll = () => {
    if (selectedIds.length === filteredDeals.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(filteredDeals.map(d => d.name)); // Using name as ID for mock data
    }
  };

  const handleToggleSelect = (id: string) => {
    setSelectedIds(prev => 
      prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]
    );
  };

  const handleDelete = () => {
    if (!selectedIds.length) return;
    alert(`DELETION PROTOCOL: Permanent removal of ${selectedIds.length} commercial tracks. Please manage cancellation of active campaigns or contract schedules from the Partnerships CRM board.`);
  };

  const handleMerge = () => {
    if (selectedIds.length < 2) return;
    alert(`MERGE PROTOCOL: Consolidating ${selectedIds.length} commercial tracks...`);
  };

  const totalValue = useMemo(() => {
    return filteredDeals.reduce((acc, deal) => {
      const val = parseInt(deal.amount.replace(/[^0-9]/g, ''));
      return acc + (isNaN(val) ? 0 : val);
    }, 0);
  }, [filteredDeals]);

  return (
    <div className="bg-white rounded-[42px] shadow-2xl border border-slate-100 max-w-5xl w-full mx-auto animate-in fade-in zoom-in-95 duration-500 flex flex-col max-h-[92vh] overflow-hidden">
      {/* Header */}
      <div className="flex justify-between items-start p-8 pb-6 border-b border-slate-50 bg-white/80 backdrop-blur-md z-20 sticky top-0">
        <div className="flex items-center gap-5">
          <div className="w-12 h-12 bg-indigo-600 rounded-2xl flex items-center justify-center text-white shadow-lg">
            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <div>
            <h1 className="text-2xl font-black text-slate-900 tracking-tighter uppercase leading-none mb-1">Opportunities</h1>
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest flex items-center gap-2">
              Commercial Telemetry Focus
              <span className="w-1 h-1 bg-slate-200 rounded-full"></span>
              {status}
            </p>
          </div>
        </div>
        
        <div className="flex items-center gap-3">
          <button 
            onClick={() => setShowDatePicker(!showDatePicker)}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${
              showDatePicker ? 'bg-indigo-600 text-white shadow-lg' : 'bg-slate-50 text-slate-500 hover:bg-slate-100'
            }`}
          >
            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}><path d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 0 1 2.25-2.25h13.5A2.25 2.25 0 0 1 21 7.5v11.25m-18 0A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75m-18 0v-7.5A2.25 2.25 0 0 1 5.25 9h13.5A2.25 2.25 0 0 1 21 11.25v7.5" /></svg>
            {showDatePicker ? 'Close Range' : 'Date Range'}
          </button>
          <div className="w-px h-6 bg-slate-100 mx-2" />
          <button 
            onClick={onClose}
            className="p-2.5 hover:bg-slate-50 rounded-xl text-slate-300 hover:text-rose-500 transition-all border border-transparent hover:border-slate-100"
          >
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={3} stroke="currentColor" className="w-5 h-5">
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
      </div>

      {/* Content */}
      <div className="overflow-y-auto p-8 flex-1 custom-scrollbar bg-white">
        {showDatePicker && (
          <div className="mb-8">
            <DateRangePicker 
              startDate={startDate}
              endDate={endDate}
              onStartDateChange={setStartDate}
              onEndDateChange={setEndDate}
              onApply={() => setShowDatePicker(false)}
            />
          </div>
        )}

        <div className="flex items-center justify-between mb-8">
          <FilterTabs activeStatus={status} onStatusChange={setStatus} />
          
          <div className="flex items-center bg-slate-100 p-1 rounded-xl border border-slate-200 shadow-inner">
            {[
              { id: 'ALL', label: 'All', icon: Globe },
              { id: 'COMPANY', label: 'Company', icon: Building2 },
              { id: 'ENTERPRISE', label: 'Enterprise', icon: Users }
            ].map(type => (
              <button
                key={type.id}
                onClick={() => setFilterType(type.id as any)}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg text-[9px] font-black uppercase tracking-widest transition-all ${
                  filterType === type.id 
                    ? 'bg-white text-black shadow-sm' 
                    : 'text-slate-400 hover:text-slate-600'
                }`}
              >
                <type.icon className="w-3.5 h-3.5" />
                {type.label}
              </button>
            ))}
          </div>
        </div>
        
        <PipelineStats 
          count={filteredDeals.length} 
          totalValue={totalValue} 
          activeStatus={status} 
        />

        <div className="mb-10">
          <PulseBanner />
        </div>

        <div className="flex justify-between items-center mb-6">
          <h3 className="text-[11px] font-black text-slate-900 uppercase tracking-[0.3em]">Relevant Commercial Tracks</h3>
          
          <div className="flex items-center gap-2">
            <button 
              onClick={handleSelectAll}
              className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-xl text-[9px] font-black uppercase tracking-widest transition-all"
            >
              {selectedIds.length === filteredDeals.length ? 'Deselect All' : 'Select All'}
            </button>
            
            {selectedIds.length > 0 && (
              <div className="flex items-center gap-2 animate-in slide-in-from-right-2">
                <button 
                  onClick={handleMerge}
                  className="px-4 py-2 bg-indigo-50 text-indigo-600 border border-indigo-100 rounded-xl text-[9px] font-black uppercase tracking-widest hover:bg-indigo-100 transition-all"
                >
                  Merge ({selectedIds.length})
                </button>
                <button 
                  onClick={handleDelete}
                  className="px-4 py-2 bg-rose-50 text-rose-600 border border-rose-100 rounded-xl text-[9px] font-black uppercase tracking-widest hover:bg-rose-100 transition-all"
                >
                  Delete ({selectedIds.length})
                </button>
              </div>
            )}
          </div>
        </div>
        
        <div className="space-y-3 pb-8">
          {filteredDeals.length > 0 ? (
            filteredDeals.map((deal, idx) => (
              <div 
                key={idx} 
                className="animate-in fade-in slide-in-from-top-1 duration-300 flex flex-col md:flex-row md:items-center gap-3 bg-slate-50/20 border border-slate-100 rounded-3xl p-3 hover:bg-slate-50 transition-all" 
                style={{ animationDelay: `${idx * 50}ms` }}
              >
                <div className="flex-1 cursor-pointer" onClick={() => handleToggleSelect(deal.name)}>
                  <DealItem 
                    name={deal.name}
                    amount={deal.amount}
                    closingDate={deal.closingDate}
                    status={deal.status === 'OPEN' ? 'OPEN' : 'CLOSED-WON'} 
                    isSelected={selectedIds.includes(deal.name)}
                  />
                </div>
                
                {/* Visual Pipeline stage progression and indicators */}
                <div className="flex items-center justify-between sm:justify-start gap-4 p-3 bg-white hover:border-slate-250 rounded-2xl border border-slate-100 h-16 shrink-0 shadow-sm">
                  <div className="flex flex-col text-left pr-2 md:border-r border-slate-100 md:pr-4">
                    <span className="text-[7.5px] font-black uppercase text-slate-400 tracking-wider">Campaign Stage</span>
                    <span className="text-[9.5px] font-extrabold text-indigo-600 uppercase tracking-tight">{deal.rawStatus || 'SCHEDULED'}</span>
                  </div>

                  {deal.rawStatus !== 'COMPLETED' ? (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        if (onUpdateBookingStatus) {
                          let nextStatus: BookingOpportunity['status'] = 'SCHEDULED';
                          if (deal.rawStatus === 'SCHEDULED') nextStatus = 'PROPOSAL SENT';
                          else if (deal.rawStatus === 'PROPOSAL SENT') nextStatus = 'CONTRACT SIGNED';
                          else if (deal.rawStatus === 'CONTRACT SIGNED') nextStatus = 'COMPLETED';
                          onUpdateBookingStatus(deal.id, nextStatus);
                        }
                      }}
                      className="px-3 py-2 bg-indigo-600 hover:bg-slate-900 text-white rounded-lg text-[8.5px] font-black uppercase tracking-widest flex items-center gap-1.5 transition-all shadow-sm active:scale-95"
                    >
                      <span>Move Stage</span>
                      <ArrowRight className="w-3 h-3" />
                    </button>
                  ) : (
                    <span className="text-[8px] text-emerald-600 bg-emerald-50 px-2.5 py-1.5 rounded-lg border border-emerald-100 font-extrabold uppercase tracking-widest leading-none">
                      Finished Loop
                    </span>
                  )}
                </div>
              </div>
            ))
          ) : (
              <div className="py-24 text-center border-2 border-dashed border-slate-50 rounded-[32px]">
                <p className="text-[10px] font-black text-slate-300 uppercase tracking-[0.4em]">No deals matching current telemetry</p>
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
      <div className="p-5 px-8 flex justify-between items-center text-[8px] font-bold text-slate-300 uppercase tracking-widest border-t border-slate-50 bg-slate-50/30 sticky bottom-0">
        <div className="flex items-center gap-2">
          <div className="w-1.5 h-1.5 rounded-full bg-emerald-400"></div>
          Neural Insertion Protocol 1.4 Active
        </div>
        <div>© 2025 AGYNTSYNC NEURAL CORE</div>
      </div>
    </div>
  );
};
