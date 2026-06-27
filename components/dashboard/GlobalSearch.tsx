import React, { useState, useEffect, useRef } from 'react';
import { 
  Search, User, Building2, Target, Zap, 
  ArrowRight, Loader2, X, Database, Command,
  Briefcase, Mail, Phone, Globe
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { db } from '../../lib/database';

interface SearchResult {
  id: string;
  title: string;
  subtitle?: string;
  type: 'contact' | 'enterprise' | 'opportunity' | 'lead' | 'command';
  data: any;
}

interface GlobalSearchProps {
  tenantId: string;
  onSelect: (result: SearchResult) => void;
  onFreeText?: (text: string) => void;
  placeholder?: string;
  className?: string;
  value?: string;
  onChange?: (value: string) => void;
}

export const GlobalSearch: React.FC<GlobalSearchProps> = ({ 
  tenantId, 
  onSelect, 
  onFreeText,
  placeholder = "Search the Thorne Neural Network...",
  className = "",
  value,
  onChange
}) => {
  const [internalQuery, setInternalQuery] = useState('');
  const query = value !== undefined ? value : internalQuery;
  const setQuery = (val: string) => {
    if (onChange) onChange(val);
    else setInternalQuery(val);
  };

  const [results, setResults] = useState<Record<string, SearchResult[]>>({});
  const [isSearching, setIsSearching] = useState(false);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setShowSuggestions(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    const performSearch = async () => {
      if (query.length < 2) {
        setResults({});
        setIsSearching(false);
        return;
      }

      setIsSearching(true);
      try {
        const [contacts, enterprises, opportunities, leads] = await Promise.all([
          db.contacts.search(tenantId, query),
          db.enterprise.search(tenantId, query),
          db.opportunities.search(tenantId, query),
          db.leads.search(tenantId, query)
        ]);

        const categorized: Record<string, SearchResult[]> = {};

        if (contacts.data?.length) {
          categorized['Contacts'] = contacts.data.map(c => ({
            id: c.id,
            title: `${c.first_name} ${c.last_name}`,
            subtitle: c.email || c.company,
            type: 'contact',
            data: c
          }));
        }

        if (enterprises.data?.length) {
          categorized['Enterprises'] = enterprises.data.map(e => ({
            id: e.id,
            title: e.name,
            subtitle: e.website_url || e.industry,
            type: 'enterprise',
            data: e
          }));
        }

        if (opportunities.data?.length) {
          categorized['Opportunities'] = opportunities.data.map(o => ({
            id: o.id,
            title: o.title,
            subtitle: `${o.stage} • $${o.amount?.toLocaleString()}`,
            type: 'opportunity',
            data: o
          }));
        }

        if (leads.data?.length) {
          categorized['Leads'] = leads.data.map(l => ({
            id: l.id,
            title: l.name,
            subtitle: l.company || l.email,
            type: 'lead',
            data: l
          }));
        }

        setResults(categorized);
      } catch (error) {
        console.error("Global search error:", error);
      } finally {
        setIsSearching(false);
      }
    };

    const timeoutId = setTimeout(performSearch, 300);
    return () => clearTimeout(timeoutId);
  }, [query, tenantId]);

  const allResults = Object.values(results).flat();

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex(prev => Math.min(prev + 1, allResults.length - 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex(prev => Math.max(prev - 1, -1));
    } else if (e.key === 'Enter') {
      if (activeIndex >= 0) {
        e.preventDefault();
        onSelect(allResults[activeIndex]);
        setShowSuggestions(false);
        setQuery('');
      } else if (query.trim()) {
        e.preventDefault();
        onFreeText?.(query);
        setQuery('');
        setShowSuggestions(false);
      }
    } else if (e.key === 'Escape') {
      setShowSuggestions(false);
    }
  };

  const getIcon = (type: string) => {
    switch (type) {
      case 'contact': return <User className="w-3.5 h-3.5" />;
      case 'enterprise': return <Building2 className="w-3.5 h-3.5" />;
      case 'opportunity': return <Target className="w-3.5 h-3.5" />;
      case 'lead': return <Zap className="w-3.5 h-3.5" />;
      default: return <Database className="w-3.5 h-3.5" />;
    }
  };

  return (
    <div ref={containerRef} className={`relative w-full ${className}`}>
      <div className="relative group">
        <div className="absolute inset-y-0 left-4 flex items-center pointer-events-none">
          {isSearching ? (
            <Loader2 className="w-4 h-4 text-slate-400 animate-spin" />
          ) : (
            <Search className="w-4 h-4 text-slate-400 group-focus-within:text-black transition-colors" />
          )}
        </div>
        <input
          type="text"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setShowSuggestions(true);
            setActiveIndex(-1);
          }}
          onFocus={() => setShowSuggestions(true)}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          className="w-full bg-white/80 backdrop-blur-xl border-2 border-slate-100 rounded-2xl pl-12 pr-4 py-4 text-[13px] font-bold text-black focus:outline-none focus:border-black transition-all placeholder:text-slate-300 shadow-sm"
        />
        {query && (
          <button 
            onClick={() => setQuery('')}
            className="absolute inset-y-0 right-4 flex items-center"
          >
            <X className="w-4 h-4 text-slate-300 hover:text-black transition-colors" />
          </button>
        )}
      </div>

      <AnimatePresence>
        {showSuggestions && (Object.keys(results).length > 0 || isSearching) && (
          <motion.div
            initial={{ opacity: 0, y: 10, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.98 }}
            className="absolute top-full left-0 right-0 mt-2 bg-white/95 backdrop-blur-2xl border-2 border-black rounded-[24px] shadow-[0_20px_50px_rgba(0,0,0,0.1)] overflow-hidden z-[100]"
          >
            <div className="max-height-[400px] overflow-y-auto no-scrollbar">
              {Object.entries(results).map(([category, items]) => (
                <div key={category} className="border-b border-slate-50 last:border-none">
                  <div className="px-6 py-3 bg-slate-50/50 flex items-center justify-between">
                    <span className="text-[9px] font-black uppercase tracking-[0.2em] text-slate-400">{category}</span>
                    <span className="text-[9px] font-bold text-slate-300">{items.length} nodes</span>
                  </div>
                  <div className="p-2">
                    {items.map((item, idx) => {
                      const globalIdx = allResults.indexOf(item);
                      const isActive = globalIdx === activeIndex;
                      
                      return (
                        <button
                          key={item.id}
                          onClick={() => {
                            onSelect(item);
                            setShowSuggestions(false);
                            setQuery('');
                          }}
                          onMouseEnter={() => setActiveIndex(globalIdx)}
                          className={`w-full flex items-center gap-4 p-3 rounded-xl transition-all text-left ${
                            isActive ? 'bg-black text-white' : 'hover:bg-slate-50 text-slate-900'
                          }`}
                        >
                          <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${
                            isActive ? 'bg-white/20' : 'bg-slate-100 text-slate-500'
                          }`}>
                            {getIcon(item.type)}
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-[12px] font-black truncate uppercase tracking-tight">{item.title}</p>
                            {item.subtitle && (
                              <p className={`text-[10px] font-bold truncate uppercase tracking-widest ${
                                isActive ? 'text-white/60' : 'text-slate-400'
                              }`}>
                                {item.subtitle}
                              </p>
                            )}
                          </div>
                          {isActive && <ArrowRight className="w-3.5 h-3.5 animate-in slide-in-from-left-2" />}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
            
            <div className="px-6 py-3 bg-black text-white flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Command className="w-3 h-3 text-white/40" />
                <span className="text-[9px] font-black uppercase tracking-widest">Neural Network Query</span>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-[8px] font-bold text-white/40 uppercase tracking-widest">↑↓ Navigate</span>
                <span className="text-[8px] font-bold text-white/40 uppercase tracking-widest">↵ Select</span>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
