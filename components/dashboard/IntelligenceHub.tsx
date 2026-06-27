import React from 'react';
import { CollapsibleContainer } from '../CollapsibleContainer';
import { DashboardIcons } from './icons/DashboardIcons';
import { NodeMonitoringCluster } from './NodeMonitoringCluster';
import { RiskAssessmentCluster } from './RiskAssessmentCluster';
import { CollapsibleCluster } from './CollapsibleCluster';
import { BookingOpportunity } from '../marketplace/bookingState';
import { Creator } from '../marketplace/creatorData';
import { Clock, Trash2, ShieldCheck, Briefcase } from 'lucide-react';

interface IntelligenceHubProps {
  onViewChange: (view: any) => void;
  bookings?: BookingOpportunity[];
  onUpdateBookingStatus?: (id: string, nextStatus: any) => void;
  onRemoveBooking?: (id: string) => void;
  onAddBooking?: (booking: BookingOpportunity) => void;
  currentCreator?: Creator;
  creators?: Creator[];
  activeRole?: 'vendor' | 'dealer';
}

export const IntelligenceHub: React.FC<IntelligenceHubProps> = ({ 
  onViewChange,
  bookings = [],
  onUpdateBookingStatus,
  onRemoveBooking,
  currentCreator,
  creators = [],
  activeRole
}) => {
  // If activeRole is dealer, show all bookings representing their partnerships with various creators/vendors
  const isDealer = activeRole === 'dealer';
  const currentCreatorId = currentCreator ? currentCreator.id : 'creator_1';
  const creatorBookings = isDealer 
    ? bookings 
    : bookings.filter((b) => b.creatorId === currentCreatorId);

  // Group bookings
  const scheduledBookings = creatorBookings.filter(b => b.status === 'SCHEDULED');
  const filteredBookings = creatorBookings.filter(b => b.status !== 'CANCELLED');

  return (
    <div className="w-full">
      <CollapsibleContainer 
        title="Intelligence Hub" 
        subtitle="Global Node Monitoring & Advanced Analytics"
        icon={DashboardIcons.Feed}
        defaultOpen={true}
      >
        <div className="space-y-6 py-2">
          {/* Aspect 1: Active Node Monitoring */}
          <CollapsibleCluster title="Active Node Monitoring" defaultOpen={true}>
            <div className="pt-2">
              <NodeMonitoringCluster 
                onViewChange={onViewChange} 
                activeRole={activeRole}
                bookings={bookings}
                creators={creators}
              />
            </div>
          </CollapsibleCluster>

          {/* Aspect 2: Risk Assessment Vectors */}
          <CollapsibleCluster title="Risk Assessment Vectors" defaultOpen={false}>
            <div className="pt-2">
              <RiskAssessmentCluster onViewChange={onViewChange} />
            </div>
          </CollapsibleCluster>

          {/* Aspect 3: Bookings & CRM Pipeline Drop-down */}
          <CollapsibleCluster title="Bookings & CRM Pipeline" defaultOpen={true}>
            <div className="pt-4 text-left">
              <div className="px-1 mb-4 flex justify-between items-center">
                <h4 className="text-[8.5px] font-bold text-black inline-flex items-center gap-2 uppercase tracking-wider">
                  <span className="w-1.5 h-1.5 bg-indigo-500 rounded-full animate-ping"></span>
                  {isDealer ? "Active Vendor Partnerships & Contracts" : `Active Opportunities Deal Board (${creatorBookings.length} deals)`}
                </h4>
                <span className="text-[8px] font-mono text-slate-450 uppercase tracking-widest bg-slate-100 px-2.5 py-1 rounded-md border">
                  {isDealer ? "Enterprise Master: Active Channels" : `Session Node: ${currentCreator ? currentCreator.name : 'Unknown Vendor'}`}
                </span>
              </div>

              {creatorBookings.length === 0 ? (
                <div className="bg-slate-50 border border-dashed border-slate-200 rounded-[20px] p-10 text-center">
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
                    {isDealer ? "No active vendor partnerships registered" : "Your dynamic CRM database is empty"}
                  </p>
                  <p className="text-[9px] text-slate-400 font-semibold mt-1">
                    {isDealer ? "Explore SaaS, CRM & Creative providers in the Marketplace to start!" : "Book a consultation inside the Marketplace to sync live opportunities!"}
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
                  
                  {/* Left Column: Consultations Logs Card */}
                  <div className="xl:col-span-4 bg-white rounded-2xl border border-slate-150 shadow-sm overflow-hidden flex flex-col">
                    <div className="bg-slate-50/70 border-b border-slate-150 p-4">
                      <div className="flex justify-between items-center">
                        <span className="text-[9.5px] font-black text-slate-600 uppercase tracking-widest">
                          {isDealer ? "Active Vendor Consultations" : "Consultations Logs"}
                        </span>
                        <span className="bg-indigo-50 border border-indigo-150 text-indigo-700 px-2 py-0.5 rounded-full text-[8.5px] font-black uppercase">
                          {scheduledBookings.length} scheduled
                        </span>
                      </div>
                      <p className="text-[9.5px] font-bold text-slate-400 uppercase tracking-wider mt-1">
                        {isDealer ? "Pending and active vendor meetings" : "Pending auto dealer review logs"}
                      </p>
                    </div>

                    <div className="p-4 space-y-3 max-h-[380px] overflow-y-auto no-scrollbar">
                      {scheduledBookings.length === 0 ? (
                        <p className="text-[9.5px] font-bold text-slate-400 uppercase tracking-widest text-center py-8">No scheduled consultations found</p>
                      ) : (
                        scheduledBookings.map((b) => {
                          const vendor = creators.find(c => c.id === b.creatorId);
                          const vendorName = vendor ? vendor.name : 'Premium Vendor';
                          return (
                            <div key={b.id} className="p-3.5 bg-slate-50/70 hover:bg-slate-100/60 rounded-xl border border-slate-150 transition-colors space-y-2 text-left">
                              <div className="flex justify-between items-start gap-1">
                                <h5 className="font-extrabold text-slate-900 text-[10.5px] leading-tight flex-1">{b.dealerName}</h5>
                                <span className="text-[8px] font-mono text-slate-450 shrink-0 uppercase">{b.dateCreated}</span>
                              </div>
                              <div className="flex flex-col gap-1 justify-start">
                                <span className="text-[8px] text-indigo-700 bg-indigo-50 font-black px-1.5 py-0.5 rounded uppercase self-start">{vendorName}</span>
                                <p className="text-[10px] text-slate-950 font-bold leading-normal mt-0.5">{b.serviceName}</p>
                              </div>
                              <div className="flex items-center gap-1.5 text-slate-500 text-[8.5px] font-bold">
                                <Clock className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                                <span className="truncate">{b.slot}</span>
                              </div>
                              {b.notes && (
                                <p className="text-[8.5px] text-slate-400 leading-normal italic bg-white px-2 py-1.5 rounded border border-slate-100 line-clamp-2">
                                  "{b.notes}"
                                </p>
                              )}
                              <div className="pt-2 border-t border-slate-100 flex justify-between items-center">
                                <span className="text-[10px] font-black text-slate-800">${b.amount}</span>
                                <select
                                  value={b.status}
                                  onChange={(e) => onUpdateBookingStatus && onUpdateBookingStatus(b.id, e.target.value as any)}
                                  className="bg-white border border-slate-200 px-1.5 py-0.5 rounded text-[8px] font-bold text-slate-600 outline-none cursor-pointer"
                                >
                                  <option value="SCHEDULED">Schedule Logs</option>
                                  <option value="PROPOSAL SENT">Proposal Dispatch</option>
                                  <option value="CONTRACT SIGNED">Active Contract</option>
                                  <option value="COMPLETED">Completed Gigs</option>
                                </select>
                              </div>
                            </div>
                          );
                        })
                      )}
                    </div>
                  </div>

                  {/* Right Columns: Active Pipeline Stages */}
                  <div className="xl:col-span-8 grid grid-cols-1 md:grid-cols-3 gap-4">
                    {[
                      { status: 'PROPOSAL SENT', title: 'Proposal Dispatch', bg: 'bg-indigo-50/15', text: 'text-indigo-600', border: 'border-indigo-100/50' },
                      { status: 'CONTRACT SIGNED', title: 'Active Contract', bg: 'bg-amber-50/10', text: 'text-amber-600', border: 'border-amber-100/50' },
                      { status: 'COMPLETED', title: 'Completed Gigs', bg: 'bg-emerald-50/10', text: 'text-emerald-600', border: 'border-emerald-100/50' }
                    ].map((col) => {
                      const colBookings = filteredBookings.filter(b => b.status === col.status);
                      return (
                        <div key={col.status} className={`${col.bg} p-4 rounded-[20px] border ${col.border} space-y-3 min-h-[340px] flex flex-col text-left`}>
                          <div className="flex justify-between items-center px-1">
                            <span className={`text-[9.5px] font-black uppercase tracking-wider ${col.text}`}>{col.title}</span>
                            <span className="bg-white border border-slate-150 px-2 py-0.5 rounded-full text-[8.5px] font-black text-slate-500">
                              {colBookings.length}
                            </span>
                          </div>

                          <div className="space-y-2.5 flex-1 max-h-[380px] overflow-y-auto pr-0.5 no-scrollbar">
                            {colBookings.length === 0 ? (
                              <div className="h-full flex items-center justify-center py-12 border border-dashed border-slate-200 rounded-xl bg-white/40">
                                <p className="text-[8.5px] font-bold text-slate-400 uppercase tracking-wider">No active deals</p>
                              </div>
                            ) : (
                              colBookings.map((b) => {
                                const vendor = creators.find(c => c.id === b.creatorId);
                                const vendorName = vendor ? vendor.name : 'Premium Vendor';
                                return (
                                  <div key={b.id} className="bg-white p-3.5 rounded-xl border border-slate-150 shadow-sm space-y-2.5 hover:shadow-md transition-all group relative">
                                    <div>
                                      <h4 className="font-extrabold text-slate-900 text-[10px] leading-tight line-clamp-1">{b.dealerName}</h4>
                                      <div className="flex flex-col gap-1 mt-1 justify-start">
                                        <span className="text-[8px] text-indigo-700 bg-indigo-50 font-black px-1.5 py-0.5 rounded uppercase self-start">{vendorName}</span>
                                        <p className="text-[9px] text-slate-500 font-bold tracking-tight">{b.serviceName}</p>
                                      </div>
                                    </div>

                                    <div className="flex items-center gap-1.5 text-slate-500 text-[8.5px] font-semibold">
                                      <Clock className="w-3.5 h-3.5 text-slate-450 shrink-0" />
                                      <span className="truncate">{b.slot}</span>
                                    </div>

                                    <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
                                      <span className="text-[10px] font-black text-slate-800">${b.amount}</span>

                                      <div className="flex items-center gap-1">
                                        <select
                                          value={b.status}
                                          onChange={(e) => onUpdateBookingStatus && onUpdateBookingStatus(b.id, e.target.value as any)}
                                          className="bg-slate-50 border border-slate-200 px-1.5 py-0.5 rounded text-[8px] font-bold text-slate-600 outline-none cursor-pointer"
                                        >
                                          <option value="SCHEDULED">Schedule Logs</option>
                                          <option value="PROPOSAL SENT">Proposal</option>
                                          <option value="CONTRACT SIGNED">Active Contract</option>
                                          <option value="COMPLETED">Completed</option>
                                        </select>
                                        <button 
                                          onClick={() => onRemoveBooking && onRemoveBooking(b.id)}
                                          className="p-1 text-slate-350 hover:text-rose-650 hover:bg-rose-50 rounded transition-colors"
                                          title="Delete deal"
                                        >
                                          <Trash2 className="w-3.5 h-3.5" />
                                        </button>
                                      </div>
                                    </div>
                                  </div>
                                );
                              })
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>

                </div>
              )}
            </div>
          </CollapsibleCluster>

        </div>
      </CollapsibleContainer>
    </div>
  );
};
