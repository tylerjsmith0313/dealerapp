
import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Upload, FileSpreadsheet, AlertCircle, CheckCircle2, Loader2, Download } from 'lucide-react';
import Papa from 'papaparse';
import { db } from '../../lib/database';

interface BulkUploadModalProps {
  enterpriseId: string;
  tenantId: string;
  baseCompanyName?: string;
  onClose: () => void;
  onComplete: () => void;
}

export const BulkUploadModal: React.FC<BulkUploadModalProps> = ({ enterpriseId, tenantId, baseCompanyName, onClose, onComplete }) => {
  const [file, setFile] = useState<File | null>(null);
  const [parsing, setParsing] = useState(false);
  const [results, setResults] = useState<any[] | null>(null);
  const [uploading, setUploading] = useState(false);
  const [isNewEnterprise, setIsNewEnterprise] = useState(false);
  const [customEnterpriseName, setCustomEnterpriseName] = useState(baseCompanyName || '');
  const [error, setError] = useState<string | null>(null);
  const [progress, setProgress] = useState({ current: 0, total: 0 });
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      setFile(selectedFile);
      setResults(null);
      setError(null);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const droppedFile = e.dataTransfer.files?.[0];
    if (droppedFile && (droppedFile.name.endsWith('.csv') || droppedFile.name.endsWith('.xlsx') || droppedFile.name.endsWith('.txt'))) {
      setFile(droppedFile);
      setResults(null);
      setError(null);
    } else {
      setError('Please upload a valid CSV file.');
    }
  };

  const parseFile = () => {
    if (!file) return;
    setParsing(true);
    
    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      complete: (results) => {
        setResults(results.data);
        setParsing(false);
        setProgress({ current: 0, total: results.data.length });
      },
      error: (err) => {
        setError(`Failed to parse file: ${err.message}`);
        setParsing(false);
      }
    });
  };

  const handleUpload = async () => {
    if (!results || results.length === 0) return;
    if (isNewEnterprise && !customEnterpriseName) {
      setError('Please provide an Enterprise Name for the new cluster.');
      setUploading(false);
      return;
    }

    setUploading(true);
    setError(null);

    try {
      let activeEnterpriseId = enterpriseId;
      
      // Handle Explicit New Enterprise Creation or Placeholder
      if (isNewEnterprise || activeEnterpriseId.startsWith('temp-')) {
        const companyName = isNewEnterprise ? customEnterpriseName : activeEnterpriseId.replace('temp-', '');
        
        // Search if enterprise already exists (only if not explicitly forcing new)
        let targetEnt = null;
        if (!isNewEnterprise) {
          const { data: existingEnt } = await db.enterprise.search(tenantId, companyName);
          if (existingEnt && existingEnt.length > 0) {
            targetEnt = existingEnt[0];
          }
        }

        if (targetEnt) {
          activeEnterpriseId = targetEnt.id;
        } else {
          // Create new enterprise
          const { data: newEnt, error: entError } = await db.enterprise.create(tenantId, { name: companyName });
          if (entError || !newEnt) throw new Error(entError?.message || "Failed to create enterprise cluster");
          activeEnterpriseId = newEnt.id;
        }
      }

      let successCount = 0;
      
      for (let i = 0; i < results.length; i++) {
        const row = results[i];
        
        // 1. Create Location
        const clean = (val: any) => typeof val === 'string' ? val.trim() : (val || '');
        
        const locationPayload = {
          name: clean(row.location_name || row.Location || row.Name || 'Unnamed Location'),
          street_address: clean(row.address || row.Street || row.Address || ''),
          city: clean(row.city || row.City || ''),
          state: clean(row.state || row.State || ''),
          zip_code: clean(row.zip || row.ZIP || row.PostalCode || ''),
          phone: clean(row.location_phone || row.Phone || ''),
          website_url: clean(row.website || row.Website || '')
        };

        const { data: location, error: locError } = await db.locations.create(tenantId, locationPayload);
        
        if (locError) {
          console.error(`Error creating location at row ${i}:`, locError);
          continue;
        }

        // 2. Link to Enterprise
        if (location) {
          await db.locations.linkToEnterprise(tenantId, activeEnterpriseId, location.id);

          const enterpriseDisplayName = (isNewEnterprise ? customEnterpriseName : baseCompanyName);

          // 3. Create placeholder Location Node contact (for UI consistency in CompanyProfilePopup)
          await db.contacts.create({
            tenant_id: tenantId,
            company: row.company || enterpriseDisplayName || row.location_name || row.Location || row.Name || 'Enterprise Node',
            first_name: 'Location',
            last_name: 'Node',
            street_address: locationPayload.street_address,
            city: locationPayload.city,
            phone: locationPayload.phone,
            job_title: locationPayload.name,
            status: 'LEAD',
            organization_id: activeEnterpriseId,
            location_id: location.id,
            node_integrity: 50
          });

          // 4. Create actual human contacts if fields exist
          const firstName = row.first_name || row.FirstName || row['First Name'];
          const lastName = row.last_name || row.LastName || row['Last Name'];
          const email = row.email || row.Email;

          if (firstName || email) {
            await db.contacts.create({
              tenant_id: tenantId,
              first_name: firstName || '',
              last_name: lastName || '',
              email: email || '',
              phone: row.contact_phone || row.mobile || '',
              job_title: row.job_title || row.Title || '',
              company: row.company || enterpriseDisplayName || row.location_name || 'Enterprise Node',
              organization_id: activeEnterpriseId,
              location_id: location.id,
              status: 'LEAD'
            });
          }
        }

        successCount++;
        setProgress(prev => ({ ...prev, current: i + 1 }));
      }

      onComplete();
      onClose();
    } catch (err: any) {
      console.error('Bulk Upload Error:', err);
      setError(`Upload failed: ${err.message}`);
    } finally {
      setUploading(false);
    }
  };

  const downloadTemplate = () => {
    const csvContent = "location_name,address,city,state,zip,location_phone,website,first_name,last_name,email,job_title,contact_phone\nSample Location,123 Main St,Austin,TX,12345,555-0101,https://example.com,John,Doe,john@example.com,Manager,555-0102";
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'enterprise_bulk_upload_template.csv';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-md"
    >
      <motion.div 
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.9, opacity: 0 }}
        className="bg-white w-full max-w-2xl rounded-[32px] p-8 shadow-2xl border border-white flex flex-col max-h-[90vh]"
      >
        <div className="flex items-center justify-between mb-8">
          <div>
            <h3 className="text-2xl font-black text-black uppercase tracking-tight">Bulk Node Integration</h3>
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">Spreadsheet Sync Protocol</p>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-slate-50 rounded-full transition-colors">
            <X className="w-6 h-6 text-slate-400" />
          </button>
        </div>

        <div className="mb-8 p-6 bg-slate-50 rounded-[32px] border border-slate-100 flex flex-col gap-6">
          <div className="flex items-center justify-between">
            <div className="space-y-1">
              <h4 className="text-[10px] font-black text-black uppercase tracking-[0.2em]">Upload Enterprise Locations</h4>
              <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">Provision fresh Enterprise Cluster</p>
            </div>
            <button 
              onClick={() => setIsNewEnterprise(!isNewEnterprise)}
              className={`w-12 h-6 rounded-full transition-all flex items-center px-1 ${isNewEnterprise ? 'bg-indigo-600' : 'bg-slate-200'}`}
            >
              <motion.div 
                animate={{ x: isNewEnterprise ? 24 : 0 }}
                className="w-4 h-4 bg-white rounded-full shadow-sm"
              />
            </button>
          </div>

          <AnimatePresence>
            {isNewEnterprise && (
              <motion.div 
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="space-y-3 overflow-hidden"
              >
                <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1">Enterprise Cluster Identity</label>
                <input 
                  type="text"
                  value={customEnterpriseName}
                  onChange={(e) => setCustomEnterpriseName(e.target.value)}
                  placeholder="e.g. Acme Corp Global"
                  className="w-full px-5 py-3 bg-white border border-slate-200 rounded-2xl text-[11px] font-bold text-slate-700 focus:outline-none focus:ring-4 focus:ring-indigo-500/5 transition-all"
                />
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {!results ? (
          <div className="flex-1 flex flex-col">
            <div 
              onDragOver={(e) => e.preventDefault()}
              onDrop={handleDrop}
              className={`flex-1 border-2 border-dashed rounded-[32px] transition-all flex flex-col items-center justify-center p-12 text-center group cursor-pointer ${
                file ? 'border-indigo-500 bg-indigo-50/30' : 'border-slate-100 hover:border-slate-300 bg-slate-50/50'
              }`}
              onClick={() => fileInputRef.current?.click()}
            >
              <input 
                type="file" 
                ref={fileInputRef}
                onChange={handleFileChange}
                className="hidden"
                accept=".csv"
              />
              <div className={`w-16 h-16 rounded-2xl flex items-center justify-center mb-4 transition-all ${
                file ? 'bg-indigo-500 text-white shadow-xl shadow-indigo-500/20' : 'bg-white text-slate-400 shadow-sm group-hover:scale-110'
              }`}>
                {file ? <FileSpreadsheet className="w-8 h-8" /> : <Upload className="w-8 h-8" />}
              </div>
              <h4 className="text-lg font-black text-black uppercase tracking-tight mb-2">
                {file ? file.name : 'Drop Spreadsheet'}
              </h4>
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest max-w-[240px] leading-relaxed">
                Upload CSV mapping locations and local identity nodes
              </p>
            </div>

            <div className="mt-8 flex items-center justify-between gap-4">
              <button 
                onClick={downloadTemplate}
                className="flex items-center gap-2 px-6 py-4 bg-slate-100 text-slate-600 rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-slate-200 transition-all"
              >
                <Download className="w-4 h-4" />
                Template
              </button>
              <button 
                disabled={!file || parsing}
                onClick={parseFile}
                className="flex-1 py-4 bg-black text-white rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-slate-800 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-xl shadow-black/10"
              >
                {parsing ? 'Parsing Neural Matrix...' : 'Start Integration'}
              </button>
            </div>
          </div>
        ) : (
          <div className="flex-1 flex flex-col overflow-hidden">
            <div className="bg-slate-50 p-6 rounded-[24px] border border-slate-100 mb-8">
              <div className="flex items-center justify-between mb-4">
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Parsing Result</p>
                <span className="text-[10px] font-black text-indigo-600 uppercase tracking-widest">{results.length} Nodes Identified</span>
              </div>
              <div className="max-h-[200px] overflow-y-auto space-y-2 pr-2">
                {results.slice(0, 10).map((row, i) => (
                  <div key={i} className="flex items-center justify-between py-2 border-b border-white last:border-0">
                    <span className="text-[11px] font-bold text-slate-900">{row.location_name || 'Unnamed'}</span>
                    <span className="text-[9px] font-medium text-slate-400 uppercase tracking-tight">{row.city || 'No City'}</span>
                  </div>
                ))}
                {results.length > 10 && (
                  <p className="text-[9px] font-bold text-slate-300 uppercase tracking-widest text-center pt-2">
                    + {results.length - 10} more nodes
                  </p>
                )}
              </div>
            </div>

            {error && (
              <div className="mb-8 p-4 bg-rose-50 border border-rose-100 rounded-2xl flex items-center gap-3 text-rose-600 animate-in fade-in slide-in-from-top-2">
                <AlertCircle className="w-5 h-5 flex-shrink-0" />
                <p className="text-xs font-bold uppercase tracking-tight">{error}</p>
              </div>
            )}

            <div className="mt-auto space-y-4">
              {uploading && (
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <p className="text-[10px] font-black text-black uppercase tracking-widest">Integration Progress</p>
                    <p className="text-[10px] font-black text-indigo-600 uppercase tracking-widest">{Math.round((progress.current / progress.total) * 100)}%</p>
                  </div>
                  <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                    <motion.div 
                      className="h-full bg-black"
                      initial={{ width: 0 }}
                      animate={{ width: `${(progress.current / progress.total) * 100}%` }}
                    />
                  </div>
                </div>
              )}

              <div className="flex gap-4">
                <button 
                  disabled={uploading}
                  onClick={() => setResults(null)}
                  className="flex-1 py-4 bg-slate-100 text-slate-600 rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-slate-200 transition-all"
                >
                  Back
                </button>
                  <button 
                    disabled={uploading}
                    onClick={handleUpload}
                    className="flex-[2] py-4 bg-black text-white rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-slate-800 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-xl shadow-black/10 flex items-center justify-center gap-2"
                  >
                    {uploading ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        Syncing Neural Grid...
                      </>
                    ) : (
                      <>
                        <CheckCircle2 className="w-4 h-4" />
                        {isNewEnterprise ? 'Provision Enterprise Node' : 'Sync Cluster Nodes'}
                      </>
                    )}
                  </button>
              </div>
            </div>
          </div>
        )}
      </motion.div>
    </motion.div>
  );
};
