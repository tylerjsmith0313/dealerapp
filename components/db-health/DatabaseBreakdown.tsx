
import React, { useState, useEffect, useMemo } from 'react';
import { DatabaseHeader } from './DatabaseHeader';
import { DatabaseItem } from './DatabaseItem';
import { CompanyItem } from './CompanyItem';
import { CompanyProfilePopup } from './CompanyProfilePopup';
import { LeadIntelligencePopup } from '../lead-intelligence/LeadIntelligencePopup';
import { CollapsibleCluster } from '../dashboard/CollapsibleCluster';
import { ContactTable } from './ContactTable';
import { CompanyTable } from './CompanyTable';
import { LeadWizard } from './LeadWizard';
import { EnterpriseConsolidationModal } from '../dashboard/EnterpriseConsolidationModal';
import { db } from '../../lib/database';
import { useApp } from '../../App';
import { LayoutGrid, List, Building2, Users, Globe, ChevronRight, Search, Plus, Trash2, Merge, Download } from 'lucide-react';

interface DatabaseBreakdownProps {
  onClose: () => void;
}

type TabType = 'CONTACTS' | 'COMPANIES';
type ViewMode = 'CARDS' | 'TABLE';

export const DatabaseBreakdown: React.FC<DatabaseBreakdownProps> = ({ onClose }) => {
  const { tenantId } = useApp();
  const [activeTab, setActiveTab] = useState<TabType>('CONTACTS');
  const [viewMode, setViewMode] = useState<ViewMode>('CARDS');
  const [contacts, setContacts] = useState<any[]>([]);
  const [enterprises, setEnterprises] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedContact, setSelectedContact] = useState<any | null>(null);
  const [selectedCompany, setSelectedCompany] = useState<string | null>(null);
  const [selectedLead, setSelectedLead] = useState<any | null>(null);
  
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [selectedCompanies, setSelectedCompanies] = useState<string[]>([]);
  const [isConverting, setIsConverting] = useState(false);
  const [enterpriseName, setEnterpriseName] = useState('');
  const [filterType, setFilterType] = useState<'ALL' | 'COMPANY' | 'ENTERPRISE'>('ALL');

  const fetchData = async () => {
    if (!tenantId) return;
    try {
      setLoading(true);
      const [contactsRes, enterprisesRes] = await Promise.all([
        db.contacts.getAll(tenantId),
        db.enterprise.getAll(tenantId)
      ]);
      
      if (contactsRes.error) throw contactsRes.error;
      if (enterprisesRes.error) throw enterprisesRes.error;
      
      setContacts(contactsRes.data || []);
      setEnterprises(enterprisesRes.data || []);
      setSelectedIds([]);
      setSelectedCompanies([]);
    } catch (err) {
      console.error('Neural Sync Error:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [tenantId]);

  const handleSelect = (id: string, selected: boolean) => {
    setSelectedIds(prev => selected ? [...prev, id] : prev.filter(i => i !== id));
  };

  const handleCompanySelect = (name: string) => {
    setSelectedCompanies(prev => 
      prev.includes(name) ? prev.filter(n => n !== name) : [...prev, name]
    );
  };

  const handleSelectAll = () => {
    if (activeTab === 'CONTACTS') {
      const allFilteredIds = filteredContacts.map(c => c.id);
      setSelectedIds(allFilteredIds);
    } else {
      const allFilteredCompanyNames = companyStats.map(c => c.name);
      setSelectedCompanies(allFilteredCompanyNames);
    }
  };

  const handleExport = () => {
    let dataToExport = [];
    let filename = "";

    if (activeTab === 'CONTACTS') {
      dataToExport = contacts.filter(c => selectedIds.includes(c.id));
      filename = `neural_identity_nodes_${new Date().toISOString().split('T')[0]}.csv`;
    } else {
      dataToExport = companyStats.filter(c => selectedCompanies.includes(c.name));
      filename = `organization_nodes_${new Date().toISOString().split('T')[0]}.csv`;
    }

    if (!dataToExport.length) return;

    // Convert to CSV
    const headers = Object.keys(dataToExport[0]).filter(k => typeof dataToExport[0][k] !== 'object');
    const csvRows = [
      headers.join(','),
      ...dataToExport.map(row => 
        headers.map(header => {
          const val = row[header] === null || row[header] === undefined ? "" : String(row[header]).replace(/,/g, " ");
          return `"${val}"`;
        }).join(',')
      )
    ];

    const csvContent = csvRows.join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement("a");
    const url = URL.createObjectURL(blob);
    link.setAttribute("href", url);
    link.setAttribute("download", filename);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleBulkDelete = async () => {
    if (activeTab === 'CONTACTS') {
      if (!selectedIds.length || !tenantId) return;
      if (confirm(`DELETION PROTOCOL: Permanent removal of ${selectedIds.length} nodes requested. Proceed?`)) {
        try {
          setLoading(true);
          const { error } = await db.contacts.bulkDelete(selectedIds, tenantId);
          if (error) throw error;
          
          setSelectedIds([]);
          await fetchData();
        } catch (err: any) {
          console.error('DELETION FAILED:', err);
          alert(`DELETION FAILED: ${err.message || 'Unknown error'}`);
        } finally {
          setLoading(false);
        }
      }
    } else {
      if (!selectedCompanies.length || !tenantId) return;
      if (confirm(`DELETION PROTOCOL: Permanent removal of ${selectedCompanies.length} organizations and all associated contacts requested. Proceed?`)) {
        try {
          setLoading(true);
          for (const companyName of selectedCompanies) {
            // Find and delete matching enterprise cluster if any
            const matchingEnterprise = enterprises.find(e => e.name === companyName);
            if (matchingEnterprise) {
              await db.enterprise.delete(matchingEnterprise.id);
            }
            await db.contacts.deleteByCompany(tenantId, companyName);
          }
          setSelectedCompanies([]);
          await fetchData();
        } catch (err: any) {
          console.error('DELETION FAILED:', err);
          alert(`DELETION FAILED: ${err.message || 'Unknown error'}`);
        } finally {
          setLoading(false);
        }
      }
    }
  };

  const handleMerge = () => {
    if (selectedIds.length < 2) return;
    alert(`MERGE PROTOCOL: Consolidating ${selectedIds.length} nodes...`);
  };

  const handleConvertToEnterprise = async () => {
    if (!tenantId || selectedCompanies.length === 0 || !enterpriseName.trim()) return;
    
    setLoading(true);
    try {
      // Process each company to ensure their original name is preserved as a location identifier
      for (const oldCompanyName of selectedCompanies) {
        const companyContacts = contacts.filter(c => c.company === oldCompanyName);
        
        for (const contact of companyContacts) {
          // Update the contact to the new enterprise
          // We use the old company name as the street_address so it shows up as a "Location" in the profile
          await db.contacts.update(contact.id, { 
            company: enterpriseName.trim(),
            street_address: oldCompanyName
          });
        }
      }
      
      await fetchData();
      setSelectedCompanies([]);
      setIsConverting(false);
      setEnterpriseName('');
      alert(`ENTERPRISE CONSOLIDATION COMPLETE: ${selectedCompanies.length} organizations merged into ${enterpriseName}. Subsidiaries have been converted to Location Nodes.`);
    } catch (err) {
      console.error('Enterprise Conversion Error:', err);
      alert('Failed to convert to enterprise. Check console for details.');
    } finally {
      setLoading(false);
    }
  };

  const globalSearchResults = useMemo(() => {
    if (!searchQuery) return [];
    
    const results: any[] = [];
    
    // 1. Enterprises
    enterprises.forEach(e => {
      if (e.name.toLowerCase().includes(searchQuery.toLowerCase())) {
        results.push({ ...e, type: 'ENTERPRISE', label: 'E', color: 'bg-emerald-50 text-black border border-emerald-100' });
      }
    });
    
    // 2. Companies (Derived from contacts)
    const uniqueCompanies = new Set();
    contacts.forEach(c => {
      if (c.company && !uniqueCompanies.has(c.company)) {
        if (c.company.toLowerCase().includes(searchQuery.toLowerCase())) {
          results.push({ name: c.company, type: 'COMPANY', label: 'CO', color: 'bg-sky-50 text-black border border-sky-100' });
          uniqueCompanies.add(c.company);
        }
      }
    });
    
    // 3. Contacts
    contacts.forEach(c => {
      const fullName = `${c.first_name} ${c.last_name}`.toLowerCase();
      if (fullName.includes(searchQuery.toLowerCase()) || c.email?.toLowerCase().includes(searchQuery.toLowerCase())) {
        results.push({ ...c, type: 'CONTACT', label: 'C', color: 'bg-yellow-50 text-black border border-yellow-100' });
      }
    });
    
    return results;
  }, [searchQuery, contacts, enterprises]);

  const filteredContacts = useMemo(() => {
    return contacts.filter(c => {
      const matchesSearch = `${c.first_name} ${c.last_name}`.toLowerCase().includes(searchQuery.toLowerCase()) ||
        c.company?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        c.email?.toLowerCase().includes(searchQuery.toLowerCase());
      
      const isPerson = c.first_name !== 'Location' && c.first_name !== 'Lead';
      
      if (activeTab === 'CONTACTS') {
        const isMatch = !searchQuery || matchesSearch;
        if (!isMatch) return false;
        
        if (filterType === 'COMPANY') return !c.is_enterprise_lead && !c.enterprise_id;
        if (filterType === 'ENTERPRISE') return c.is_enterprise_lead || !!c.enterprise_id;
        return true;
      }
      return matchesSearch;
    });
  }, [contacts, searchQuery, activeTab, filterType]);

  const companyStats = useMemo(() => {
    const results: any[] = [];
    const uniqueCompanies = new Map();
    
    // 1. Process Enterprises
    if (filterType === 'ALL' || filterType === 'ENTERPRISE') {
      enterprises.forEach(e => {
        if (!e.name) return;
        const normalizedName = e.name.trim().toLowerCase();
        
        if (!searchQuery || e.name.toLowerCase().includes(searchQuery.toLowerCase())) {
          results.push({ 
            name: e.name.trim(), 
            type: 'ENTERPRISE', 
            count: 0, // We'll update this if we find contacts
            url: e.website_url,
            region: e.industry || 'Enterprise',
            integrity: 100,
            id: e.id,
            label: 'E',
            color: 'bg-emerald-50 text-black border border-emerald-100'
          });
          uniqueCompanies.set(normalizedName, results.length - 1);
        }
      });
    }
    
    // 2. Process Companies from Contacts
    contacts.forEach(c => {
      if (!c.company) return;
      const normalizedCompany = c.company.trim().toLowerCase();
      
      const existingIdx = uniqueCompanies.get(normalizedCompany);
      if (existingIdx !== undefined) {
        results[existingIdx].count += 1;
        results[existingIdx].integrity = Math.max(results[existingIdx].integrity || 0, c.node_integrity || 0);
      } else if (filterType === 'ALL' || filterType === 'COMPANY') {
        if (!searchQuery || c.company.toLowerCase().includes(searchQuery.toLowerCase())) {
          results.push({ 
            name: c.company.trim(), 
            type: 'COMPANY',
            count: 1, 
            url: c.website_url,
            region: c.city || 'Unset',
            integrity: c.node_integrity || 0,
            label: 'CO',
            color: 'bg-sky-50 text-black border border-sky-100'
          });
          uniqueCompanies.set(normalizedCompany, results.length - 1);
        }
      }
    });
    
    return results;
  }, [contacts, enterprises, searchQuery, filterType]);

  return (
    <div className="bg-white rounded-[48px] shadow-2xl border border-slate-100 max-w-[95vw] w-full mx-auto animate-in fade-in zoom-in duration-500 flex flex-col max-h-[94vh] overflow-hidden">
      <DatabaseHeader count={contacts.length} onClose={onClose}>
        <div className="flex bg-slate-100 p-1 rounded-2xl border border-slate-200 shadow-inner">
          <button 
            onClick={() => setActiveTab('CONTACTS')}
            className={`px-6 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${activeTab === 'CONTACTS' ? 'bg-white text-indigo-600 shadow-md' : 'text-slate-400 hover:text-slate-600'}`}
          >
            Contacts
          </button>
          <button 
            onClick={() => setActiveTab('COMPANIES')}
            className={`px-6 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${activeTab === 'COMPANIES' ? 'bg-white text-indigo-600 shadow-md' : 'text-slate-400 hover:text-slate-600'}`}
          >
            Companies
          </button>
        </div>
      </DatabaseHeader>

      <div className="overflow-y-auto p-8 flex-1 custom-scrollbar bg-slate-50/10">
        <div className="flex flex-col sm:flex-row justify-between items-center mb-8 sticky top-0 bg-white/80 backdrop-blur-md py-4 -mx-8 px-8 z-30 border-b border-slate-50">
          <div className="flex items-center gap-6">
            {selectedIds.length > 0 ? (
              <div className="flex items-center gap-3 animate-in slide-in-from-left-4">
                <span className="text-[10px] font-black text-indigo-600 bg-indigo-50 px-3 py-1.5 rounded-xl border border-indigo-100 uppercase tracking-widest">
                  {selectedIds.length} Selected
                </span>
                <div className="relative group">
                  <button className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 rounded-xl text-[9px] font-black text-slate-600 uppercase tracking-widest hover:border-indigo-200 hover:text-indigo-600 transition-all shadow-sm">
                    Bulk Actions
                    <ChevronRight className="w-3 h-3 rotate-90" />
                  </button>
                  <div className="absolute top-full left-0 mt-2 w-48 bg-white border border-slate-100 rounded-2xl shadow-2xl p-2 hidden group-hover:block z-50">
                    <button onClick={handleExport} className="w-full text-left px-4 py-2 hover:bg-slate-50 rounded-xl text-[10px] font-bold flex items-center gap-2 transition-colors">
                      <Download className="w-3.5 h-3.5" /> Export Data
                    </button>
                    <button onClick={handleMerge} className="w-full text-left px-4 py-2 hover:bg-slate-50 rounded-xl text-[10px] font-bold flex items-center gap-2 transition-colors">
                      <Merge className="w-3.5 h-3.5" /> Merge Nodes
                    </button>
                    <button onClick={handleBulkDelete} className="w-full text-left px-4 py-2 hover:bg-rose-50 text-rose-600 rounded-xl text-[10px] font-bold flex items-center gap-2 transition-colors border-t border-slate-50 mt-1 pt-1">
                      <Trash2 className="w-3.5 h-3.5" /> Delete Nodes
                    </button>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button onClick={handleSelectAll} className="text-[9px] font-black text-indigo-600 uppercase tracking-widest hover:text-indigo-700 px-2 transition-colors">Select All</button>
                  <span className="text-slate-200">|</span>
                  <button onClick={() => setSelectedIds([])} className="text-[9px] font-black text-slate-400 uppercase tracking-widest hover:text-slate-600 px-2 transition-colors">Deselect All</button>
                </div>
              </div>
            ) : selectedCompanies.length > 0 ? (
              <div className="flex items-center gap-3 animate-in slide-in-from-left-4">
                <span className="text-[10px] font-black text-indigo-600 bg-indigo-50 px-3 py-1.5 rounded-xl border border-indigo-100 uppercase tracking-widest">
                  {selectedCompanies.length} Organizations Selected
                </span>
                <div className="relative group">
                  <button className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 rounded-xl text-[9px] font-black text-slate-600 uppercase tracking-widest hover:border-indigo-200 hover:text-indigo-600 transition-all shadow-sm">
                    Bulk Actions
                    <ChevronRight className="w-3 h-3 rotate-90" />
                  </button>
                  <div className="absolute top-full left-0 mt-2 w-56 bg-white border border-slate-100 rounded-2xl shadow-2xl p-2 hidden group-hover:block z-50">
                    <button onClick={handleExport} className="w-full text-left px-4 py-2 hover:bg-slate-50 rounded-xl text-[10px] font-bold flex items-center gap-2 transition-colors">
                      <Download className="w-3.5 h-3.5" /> Export Organizations
                    </button>
                    <button onClick={() => setIsConverting(true)} className="w-full text-left px-4 py-2 hover:bg-indigo-50 text-indigo-600 rounded-xl text-[10px] font-bold flex items-center gap-2 transition-colors">
                      <Merge className="w-3.5 h-3.5" /> Create Enterprise
                    </button>
                    <button onClick={handleBulkDelete} className="w-full text-left px-4 py-2 hover:bg-rose-50 text-rose-600 rounded-xl text-[10px] font-bold flex items-center gap-2 transition-colors border-t border-slate-50 mt-1 pt-1">
                      <Trash2 className="w-3.5 h-3.5" /> Delete Organizations
                    </button>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button onClick={handleSelectAll} className="text-[9px] font-black text-indigo-600 uppercase tracking-widest hover:text-indigo-700 px-2 transition-colors">Select All</button>
                  <span className="text-slate-200">|</span>
                  <button onClick={() => setSelectedCompanies([])} className="text-[9px] font-black text-slate-400 uppercase tracking-widest hover:text-slate-600 px-2 transition-colors">Deselect All</button>
                </div>
              </div>
            ) : (
              <div className="flex items-center gap-4">
                <h3 className="text-[12px] font-black text-slate-900 uppercase tracking-[0.3em]">
                  {activeTab === 'CONTACTS' ? 'Master Identity Cluster' : 'Organization Directory'}
                </h3>
                <button onClick={handleSelectAll} className="text-[9px] font-black text-indigo-600 uppercase tracking-widest hover:text-indigo-700 px-2 transition-colors">Select All</button>
              </div>
            )}
          </div>
          
          <div className="flex items-center gap-4 mt-4 sm:mt-0">
            {/* All/Company/Enterprise Toggle */}
            <div className="flex bg-slate-100 p-1 rounded-xl border border-slate-200 shadow-inner">
              {[
                { id: 'ALL', label: 'All', icon: Globe },
                { id: 'COMPANY', label: 'Company', icon: Building2 },
                { id: 'ENTERPRISE', label: 'Enterprise', icon: Users }
              ].map(type => (
                <button
                  key={type.id}
                  onClick={() => setFilterType(type.id as any)}
                  className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-[8px] font-black uppercase tracking-widest transition-all ${
                    filterType === type.id 
                      ? 'bg-white text-black shadow-sm' 
                      : 'text-slate-400 hover:text-slate-600'
                  }`}
                >
                  <type.icon className="w-3 h-3" />
                  {type.label}
                </button>
              ))}
            </div>

            {/* View Switcher Toggle */}
            <div className="flex bg-slate-100 p-1 rounded-xl border border-slate-200 shadow-inner">
               <button 
                onClick={() => setViewMode('CARDS')}
                className={`p-2 rounded-lg transition-all ${viewMode === 'CARDS' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-400 hover:text-slate-600'}`}
                title="Card View"
               >
                 <LayoutGrid size={14} />
               </button>
               <button 
                onClick={() => setViewMode('TABLE')}
                className={`p-2 rounded-lg transition-all ${viewMode === 'TABLE' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-400 hover:text-slate-600'}`}
                title="Table View"
               >
                 <List size={14} />
               </button>
            </div>

              <div className="relative group">
                <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-indigo-500 transition-colors">
                  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={3} stroke="currentColor" className="w-4 h-4">
                    <path strokeLinecap="round" strokeLinejoin="round" d="m21 21-5.197-5.197m0 0A7.5 7.5 0 1 0 5.196 5.196a7.5 7.5 0 0 0 10.607 10.607Z" />
                  </svg>
                </div>
                <input 
                  type="text" 
                  placeholder="GLOBAL NEURAL SEARCH..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-12 pr-6 py-3 border border-slate-200 rounded-[20px] text-[11px] font-black text-slate-900 focus:outline-none focus:ring-4 focus:ring-indigo-500/5 focus:border-indigo-100 bg-white w-full sm:w-80 transition-all shadow-sm"
                />
                
                {searchQuery && globalSearchResults.length > 0 && (
                  <div className="absolute top-full left-0 right-0 mt-2 bg-white rounded-3xl shadow-2xl border border-slate-100 overflow-hidden z-[100] max-h-[400px] overflow-y-auto custom-scrollbar animate-in fade-in slide-in-from-top-2">
                    <div className="px-6 py-3 bg-slate-50 border-b border-slate-100 flex items-center justify-between">
                      <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Neural Search Results</span>
                      <span className="text-[9px] font-black text-indigo-600 uppercase tracking-widest">{globalSearchResults.length} Found</span>
                    </div>
                    {globalSearchResults.map((result, idx) => (
                      <button
                        key={`${result.type}-${idx}`}
                        onClick={() => {
                          if (result.type === 'CONTACT') setSelectedContact(result);
                          if (result.type === 'COMPANY') setSelectedCompany(result.name);
                          if (result.type === 'ENTERPRISE') setSelectedCompany(result.name); // Enterprise also opens company profile for now
                          setSearchQuery('');
                        }}
                        className="w-full px-6 py-4 text-left hover:bg-slate-50 transition-colors flex items-center justify-between group border-b border-slate-50 last:border-0"
                      >
                        <div className="flex items-center gap-4">
                          <div className={`w-8 h-8 rounded-xl ${result.color} flex items-center justify-center text-[10px] font-black text-black shadow-sm`}>
                            {result.label}
                          </div>
                          <div>
                            <p className="text-xs font-bold text-slate-900 uppercase tracking-tight group-hover:text-indigo-600 transition-colors">
                              {result.type === 'CONTACT' ? `${result.first_name} ${result.last_name}` : result.name}
                            </p>
                            <p className="text-[9px] font-semibold text-slate-400 uppercase tracking-widest">
                              {result.type === 'CONTACT' ? result.company : result.type === 'ENTERPRISE' ? 'Enterprise Group' : 'Organization Node'}
                            </p>
                          </div>
                        </div>
                        <ChevronRight className="w-4 h-4 text-slate-200 group-hover:text-indigo-400 transition-all group-hover:translate-x-1" />
                      </button>
                    ))}
                  </div>
                )}
              </div>
          </div>
        </div>

        {loading ? (
          <div className="py-32 flex flex-col items-center justify-center space-y-6">
            <div className="w-14 h-14 border-4 border-indigo-100 border-t-indigo-600 rounded-full animate-spin"></div>
            <p className="text-[11px] font-black text-slate-400 uppercase tracking-widest animate-pulse">Syncing Thorne Core...</p>
          </div>
        ) : activeTab === 'CONTACTS' ? (
          <div className="pb-10">
            {viewMode === 'CARDS' ? (
              <CollapsibleCluster title="Identity Nodes">
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
                  {filteredContacts.map((c) => (
                    <div key={c.id} className="relative group">
                      <div className="absolute -top-2 -right-2 z-10">
                        <span className="px-2 py-0.5 bg-yellow-50 text-black text-[8px] font-black rounded-lg border border-yellow-100 shadow-sm">C</span>
                      </div>
                      <DatabaseItem 
                        id={c.id}
                        initials={`${c.first_name?.[0] || ''}${c.last_name?.[0] || ''}`.toUpperCase()}
                        name={`${c.first_name} ${c.last_name}`}
                        email={c.email || 'NO EMAIL'}
                        company={c.company || 'UNBOUND NODE'}
                        verifiedDate={c.status === 'Lead' ? 'LEAD' : (c.created_at ? new Date(c.created_at).toLocaleDateString() : 'NEW')}
                        isSelected={selectedIds.includes(c.id)}
                        onSelect={handleSelect}
                        onClick={() => setSelectedContact(c)}
                      />
                    </div>
                  ))}
                </div>
              </CollapsibleCluster>
            ) : (
              <ContactTable 
                contacts={filteredContacts}
                selectedIds={selectedIds}
                onSelect={handleSelect}
                onRowClick={setSelectedContact}
              />
            )}
          </div>
        ) : (
          <div className="pb-10">
            {viewMode === 'CARDS' ? (
              <CollapsibleCluster title="Verified Organizations">
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
                  {companyStats.map((comp, idx) => (
                    <div key={`${comp.type}-${comp.name}-${idx}`} className="relative group">
                      <div className="absolute -top-2 -right-2 z-10">
                        <span className={`px-2 py-0.5 ${comp.color} text-black text-[8px] font-black rounded-lg border border-slate-200 shadow-sm`}>
                          {comp.label}
                        </span>
                      </div>
                      <CompanyItem 
                        name={comp.name}
                        employeeCount={comp.count}
                        url={comp.url}
                        isSelected={selectedCompanies.includes(comp.name)}
                        onSelect={() => handleCompanySelect(comp.name)}
                        onClick={() => setSelectedCompany(comp.name)}
                      />
                    </div>
                  ))}
                </div>
              </CollapsibleCluster>
            ) : (
              <CompanyTable 
                companies={companyStats}
                selectedNames={selectedCompanies}
                onSelect={handleCompanySelect}
                onRowClick={(name) => setSelectedCompany(name)}
              />
            )}
          </div>
        )}
      </div>

      {selectedContact && (
        <LeadIntelligencePopup 
          contact={{
            id: selectedContact.id,
            name: `${selectedContact.first_name} ${selectedContact.last_name}`,
            email: selectedContact.email,
            company: selectedContact.company,
            initials: `${selectedContact.first_name?.[0] || ''}${selectedContact.last_name?.[0] || ''}`.toUpperCase(),
            phone: selectedContact.phone || 'N/A',
            jobTitle: selectedContact.job_title || 'N/A',
            address: selectedContact.street_address ? `${selectedContact.street_address}, ${selectedContact.city}` : 'Location Unverified',
            raw: selectedContact
          }}
          onClose={() => {
            setSelectedContact(null);
            fetchData(); 
          }}
          onBack={() => {
            setSelectedContact(null);
            fetchData();
          }}
        />
      )}

      {selectedCompany && (
        <CompanyProfilePopup 
          companyName={selectedCompany}
          onClose={() => setSelectedCompany(null)}
          onSelectContact={(c) => {
            setSelectedCompany(null);
            setSelectedContact(c);
          }}
        />
      )}

      {selectedLead && (
        <LeadWizard 
          lead={selectedLead}
          onClose={() => setSelectedLead(null)}
          onComplete={() => {
            setSelectedLead(null);
            fetchData();
          }}
        />
      )}

      {isConverting && (
        <EnterpriseConsolidationModal 
          selectedCompanies={selectedCompanies}
          onClose={() => setIsConverting(false)}
          onComplete={async (enterprise) => {
            setLoading(true);
            try {
              // Refresh data
              await fetchData();
              setIsConverting(false);
              alert(`CONSOLIDATION COMPLETE: ${selectedCompanies.length} nodes merged into the ${enterprise.name} Cluster. Geographic nodes have been synched.`);
            } catch (err) {
              console.error('Conversion Error:', err);
              alert('Failed to complete consolidation.');
            } finally {
              setLoading(false);
            }
          }}
        />
      )}
    </div>
  );
};
