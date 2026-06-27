
import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Building2, MapPin, ChevronRight, ChevronDown, User, ShieldCheck, Briefcase, Mail, Phone } from 'lucide-react';

interface OrgMapProps {
  enterprise: any;
  contacts: any[];
}

export const OrgMap: React.FC<OrgMapProps> = ({ enterprise, contacts }) => {
  const [expandedStates, setExpandedStates] = useState<Set<string>>(new Set());
  const [expandedCities, setExpandedCities] = useState<Set<string>>(new Set());
  const [selectedLocationId, setSelectedLocationId] = useState<string | null>(null);

  const toggleState = (state: string) => {
    const next = new Set(expandedStates);
    if (next.has(state)) next.delete(state);
    else next.add(state);
    setExpandedStates(next);
  };

  const toggleCity = (cityKey: string) => {
    const next = new Set(expandedCities);
    if (next.has(cityKey)) next.delete(cityKey);
    else next.add(cityKey);
    setExpandedCities(next);
  };

  // Grouping logic
  const corporateStakeholders = contacts.filter(c => !c.location_id);
  const locationStakeholders = contacts.filter(c => c.location_id);

  const locations = (enterprise.locations || []).map((l: any) => l.locations);
  
  const groupedByState = locations.reduce((acc: any, loc: any) => {
    const state = loc.state || 'Unknown State';
    if (!acc[state]) acc[state] = {};
    const city = loc.city || 'Unknown City';
    if (!acc[state][city]) acc[state][city] = [];
    acc[state][city].push(loc);
    return acc;
  }, {});

  const selectedLocation = locations.find((l: any) => l.id === selectedLocationId);
  const currentLocationStakeholders = locationStakeholders.filter(c => c.location_id === selectedLocationId);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 h-full overflow-hidden">
      {/* Map Tree */}
      <div className="lg:col-span-7 flex flex-col overflow-hidden bg-white rounded-[32px] border border-slate-100 shadow-sm">
        <div className="p-6 border-b border-slate-50 flex items-center justify-between">
          <div>
            <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Organizational Map</h4>
            <p className="text-[9px] font-bold text-slate-300 uppercase tracking-widest mt-1">Hierarchical Infrastructure</p>
          </div>
          <div className="flex items-center gap-2 px-3 py-1.5 bg-slate-50 rounded-lg">
            <Building2 className="w-3 h-3 text-slate-400" />
            <span className="text-[10px] font-black text-slate-900 uppercase tracking-tight">{enterprise.name}</span>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          {Object.keys(groupedByState).sort().map(state => (
            <div key={state} className="space-y-2">
              <button 
                onClick={() => toggleState(state)}
                className="w-full flex items-center gap-3 p-3 bg-slate-50 hover:bg-slate-100 rounded-2xl transition-all"
              >
                {expandedStates.has(state) ? <ChevronDown className="w-4 h-4 text-slate-400" /> : <ChevronRight className="w-4 h-4 text-slate-400" />}
                <MapPin className="w-3.5 h-3.5 text-indigo-500" />
                <span className="text-[11px] font-black text-slate-800 uppercase tracking-tight">{state}</span>
                <span className="ml-auto text-[8px] font-black text-slate-400 uppercase bg-white px-2 py-0.5 rounded-md border border-slate-100">
                  {Object.keys(groupedByState[state]).length} Cities
                </span>
              </button>

              <AnimatePresence>
                {expandedStates.has(state) && (
                  <motion.div 
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    className="ml-6 border-l-2 border-slate-50 pl-4 space-y-2 overflow-hidden"
                  >
                    {Object.keys(groupedByState[state]).sort().map(city => {
                      const cityKey = `${state}-${city}`;
                      return (
                        <div key={city} className="space-y-1">
                          <button 
                            onClick={() => toggleCity(cityKey)}
                            className="w-full flex items-center gap-2 p-2 hover:bg-slate-50 rounded-xl transition-all"
                          >
                            {expandedCities.has(cityKey) ? <ChevronDown className="w-3.5 h-3.5 text-slate-300" /> : <ChevronRight className="w-3.5 h-3.5 text-slate-300" />}
                            <span className="text-[10px] font-bold text-slate-600 uppercase tracking-widest">{city}</span>
                            <span className="ml-auto text-[8px] font-bold text-slate-300 uppercase">
                              {groupedByState[state][city].length} Nodes
                            </span>
                          </button>

                          <AnimatePresence>
                            {expandedCities.has(cityKey) && (
                              <motion.div 
                                initial={{ opacity: 0, height: 0 }}
                                animate={{ opacity: 1, height: 'auto' }}
                                exit={{ opacity: 0, height: 0 }}
                                className="ml-5 space-y-1 overflow-hidden"
                              >
                                {groupedByState[state][city].map((loc: any) => (
                                  <button
                                    key={loc.id}
                                    onClick={() => setSelectedLocationId(loc.id)}
                                    className={`w-full p-3 rounded-xl border transition-all text-left group ${
                                      selectedLocationId === loc.id 
                                        ? 'bg-black border-black text-white shadow-lg' 
                                        : 'bg-white border-slate-100 hover:border-slate-200 text-slate-600'
                                    }`}
                                  >
                                    <p className="text-[10px] font-black uppercase tracking-tight">{loc.name}</p>
                                    <p className={`text-[8px] font-bold uppercase tracking-widest mt-0.5 ${selectedLocationId === loc.id ? 'text-white/60' : 'text-slate-400'}`}>
                                      {loc.street_address}
                                    </p>
                                  </button>
                                ))}
                              </motion.div>
                            )}
                          </AnimatePresence>
                        </div>
                      );
                    })}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ))}
          {Object.keys(groupedByState).length === 0 && (
            <div className="py-20 text-center">
              <MapPin className="w-12 h-12 text-slate-100 mx-auto mb-4" />
              <p className="text-[10px] font-black text-slate-300 uppercase tracking-[0.2em]">No location nodes mapped yet</p>
            </div>
          )}
        </div>
      </div>

      {/* Stakeholders Sidebar */}
      <div className="lg:col-span-5 flex flex-col gap-6 overflow-hidden h-full">
        {/* Corporate Section */}
        <div className="bg-indigo-900/5 border border-indigo-100 rounded-[32px] p-6 flex flex-col min-h-[300px]">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h4 className="text-[10px] font-black text-indigo-900 uppercase tracking-[0.2em]">Corporate Stakeholders</h4>
              <p className="text-[9px] font-bold text-indigo-400 uppercase tracking-widest mt-1">Enterprise-Level Authority</p>
            </div>
            <div className="w-10 h-10 bg-indigo-900 rounded-2xl flex items-center justify-center shadow-lg shadow-indigo-900/20">
              <ShieldCheck className="w-5 h-5 text-white" />
            </div>
          </div>

          <div className="flex-1 overflow-y-auto space-y-3 pr-2 custom-scrollbar">
            {corporateStakeholders.map(stakeholder => (
              <div key={stakeholder.id} className="p-4 bg-white rounded-2xl border border-indigo-100 shadow-sm group hover:shadow-md transition-all">
                <div className="flex items-center gap-3 mb-2">
                  <div className="w-10 h-10 bg-slate-50 rounded-xl flex items-center justify-center group-hover:bg-indigo-50 transition-colors">
                    <User className="w-5 h-5 text-slate-400 group-hover:text-indigo-400" />
                  </div>
                  <div>
                    <h5 className="text-[11px] font-black text-slate-900 uppercase tracking-tight">{stakeholder.first_name} {stakeholder.last_name}</h5>
                    <p className="text-[9px] font-bold text-indigo-600 uppercase tracking-widest">{stakeholder.job_title || 'Executive'}</p>
                  </div>
                </div>
                <div className="flex items-center gap-4 pt-2 border-t border-slate-50">
                  <div className="flex items-center gap-1.5">
                    <Mail className="w-3 h-3 text-slate-300" />
                    <span className="text-[9px] font-bold text-slate-400 uppercase tracking-tight truncate max-w-[120px]">{stakeholder.email || 'No Email'}</span>
                  </div>
                  <div className="flex items-center gap-1.5 ml-auto">
                    <Phone className="w-3 h-3 text-slate-300" />
                    <span className="text-[9px] font-bold text-slate-400 uppercase tracking-tight">{stakeholder.phone || 'No Phone'}</span>
                  </div>
                </div>
              </div>
            ))}
            {corporateStakeholders.length === 0 && (
              <div className="flex-1 flex flex-col items-center justify-center opacity-40 py-12">
                <Briefcase className="w-8 h-8 text-indigo-200 mb-3" />
                <p className="text-[9px] font-black text-indigo-300 uppercase tracking-widest">No corporate records found</p>
              </div>
            )}
          </div>
        </div>

        {/* Location Section */}
        <div className="flex-1 bg-white border border-slate-100 rounded-[32px] p-6 flex flex-col min-h-0">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Node Stakeholders</h4>
              <p className="text-[9px] font-bold text-slate-300 uppercase tracking-widest mt-1">
                {selectedLocation ? `${selectedLocation.name} Hub` : 'Select a node on the map'}
              </p>
            </div>
            {selectedLocation && (
              <div className="w-10 h-10 bg-slate-100 rounded-2xl flex items-center justify-center shadow-sm">
                <MapPin className="w-5 h-5 text-slate-400" />
              </div>
            )}
          </div>

          <div className="flex-1 overflow-y-auto space-y-3 pr-2 custom-scrollbar">
            {selectedLocationId ? (
              currentLocationStakeholders.length > 0 ? (
                currentLocationStakeholders.map(stakeholder => (
                  <div key={stakeholder.id} className="p-4 bg-slate-50 rounded-2xl border border-slate-100 group hover:bg-white hover:shadow-md transition-all">
                    <div className="flex items-center gap-3 mb-2">
                      <div className="w-8 h-8 bg-white rounded-lg flex items-center justify-center shadow-sm">
                        <User className="w-4 h-4 text-slate-300" />
                      </div>
                      <div>
                        <h5 className="text-[10px] font-black text-slate-800 uppercase tracking-tight">{stakeholder.first_name} {stakeholder.last_name}</h5>
                        <p className="text-[8px] font-bold text-slate-400 uppercase tracking-widest">{stakeholder.job_title || 'Position Unknown'}</p>
                      </div>
                    </div>
                    <div className="flex flex-wrap gap-3 pt-2 mt-2 border-t border-slate-200/50">
                      <div className="flex items-center gap-1.5">
                        <Mail className="w-3 h-3 text-slate-300" />
                        <span className="text-[9px] font-bold text-slate-500 lowercase truncate max-w-[150px]">{stakeholder.email}</span>
                      </div>
                      {stakeholder.phone && (
                        <div className="flex items-center gap-1.5 ml-auto">
                          <Phone className="w-3 h-3 text-slate-300" />
                          <span className="text-[9px] font-bold text-slate-500 lowercase">{stakeholder.phone}</span>
                        </div>
                      )}
                    </div>
                  </div>
                ))
              ) : (
                <div className="flex-1 flex flex-col items-center justify-center py-20">
                  <User className="w-10 h-10 text-slate-100 mb-3" />
                  <p className="text-[9px] font-black text-slate-300 uppercase tracking-widest">No local stakeholders mapped</p>
                </div>
              )
            ) : (
              <div className="flex-1 flex flex-col items-center justify-center py-20 text-center opacity-40">
                <ChevronLeft className="w-10 h-10 text-slate-100 mb-3 rotate-180 lg:rotate-0" />
                <p className="text-[9px] font-black text-slate-300 uppercase tracking-widest">Select a city node to list leads</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

const ChevronLeft = ({ className }: { className?: string }) => (
  <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5L8.25 12l7.5-7.5" />
  </svg>
);
