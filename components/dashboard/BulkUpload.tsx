
import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Upload, FileText, CheckCircle2, AlertCircle, Loader2, X, Database, ShieldCheck, ArrowRight } from 'lucide-react';
import Papa from 'papaparse';
import { bulkProcessor, BulkLeadData } from '../../lib/bulkProcessor';
import { useApp } from '../../App';

interface BulkUploadProps {
  onClose: () => void;
  onComplete?: (results: any) => void;
}

export const BulkUpload: React.FC<BulkUploadProps> = ({ onClose, onComplete }) => {
  const { userProfile } = useApp();
  const [isDragging, setIsDragging] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [results, setResults] = useState<any | null>(null);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const droppedFile = e.dataTransfer.files[0];
    if (droppedFile && (droppedFile.type === 'text/csv' || droppedFile.name.endsWith('.csv') || droppedFile.type === 'application/json')) {
      setFile(droppedFile);
      setError(null);
    } else {
      setError("Invalid file type. Please upload a CSV or JSON file.");
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      setFile(selectedFile);
      setError(null);
    }
  };

  const processFile = async () => {
    if (!file || !userProfile) return;
    setIsProcessing(true);
    setError(null);

    try {
      const reader = new FileReader();
      reader.onload = async (e) => {
        const content = e.target?.result as string;
        let leads: BulkLeadData[] = [];

        if (file.name.endsWith('.csv')) {
          const parsed = Papa.parse(content, { header: true, skipEmptyLines: true });
          leads = parsed.data.map((row: any) => ({
            company: row.company || row.Company || row.Organization || '',
            name: row.name || row.Name || `${row.firstName || ''} ${row.lastName || ''}`.trim() || 'Unknown',
            email: row.email || row.Email || '',
            phone: row.phone || row.Phone || '',
            website: row.website || row.Website || '',
            address: row.address || row.Address || '',
            industry: row.industry || row.Industry || '',
            details: row.details || row.Details || row.Notes || '',
            linkedin: row.linkedin || row.LinkedIn || '',
            enterprise_name: row.enterprise || row.Enterprise || ''
          }));
        } else if (file.name.endsWith('.json')) {
          leads = JSON.parse(content);
        }

        if (leads.length === 0) {
          throw new Error("No valid lead data found in file.");
        }

        const bulkResults = await bulkProcessor.processLeads(
          userProfile.tenant_id,
          userProfile.id,
          leads,
          { createEnterprise: true }
        );

        setResults(bulkResults);
        if (onComplete) onComplete(bulkResults);
      };
      reader.readAsText(file);
    } catch (err: any) {
      console.error("Bulk upload error:", err);
      setError(err.message || "Failed to process neural data ingestion.");
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[150] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-xl" onClick={onClose} />
      
      <motion.div 
        initial={{ scale: 0.9, opacity: 0, y: 20 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        className="relative bg-white w-full max-w-2xl rounded-[48px] shadow-2xl border border-white overflow-hidden flex flex-col"
      >
        {/* Header */}
        <div className="px-10 py-8 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 bg-black rounded-[20px] flex items-center justify-center text-white shadow-2xl shadow-black/20">
              <Database className="w-7 h-7" />
            </div>
            <div>
              <h2 className="text-2xl font-normal text-black tracking-tight">Neural Data Ingestion</h2>
              <p className="text-[10px] font-normal text-slate-400">Bulk Upload Protocol v2.4</p>
            </div>
          </div>
          <button onClick={onClose} className="p-3 hover:bg-slate-100 rounded-full transition-colors">
            <X className="w-6 h-6 text-slate-400" />
          </button>
        </div>

        <div className="p-10 flex-1 overflow-y-auto custom-scrollbar">
          {!results ? (
            <div className="space-y-8">
              <div 
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
                className={`border-4 border-dashed rounded-[40px] p-16 text-center transition-all cursor-pointer ${
                  isDragging ? 'border-indigo-600 bg-indigo-50/50 scale-[0.98]' : 'border-slate-100 hover:border-slate-200 bg-slate-50/30'
                }`}
              >
                <input 
                  type="file" 
                  ref={fileInputRef} 
                  onChange={handleFileSelect} 
                  accept=".csv,.json" 
                  className="hidden" 
                />
                
                <div className="w-24 h-24 bg-white rounded-[32px] shadow-xl flex items-center justify-center mx-auto mb-8 text-slate-300">
                  {file ? <FileText className="w-12 h-12 text-indigo-600" /> : <Upload className="w-12 h-12" />}
                </div>

                {file ? (
                  <div>
                    <p className="text-lg font-normal text-black tracking-tight">{file.name}</p>
                    <p className="text-[10px] font-normal text-slate-400 mt-1">
                      {(file.size / 1024).toFixed(2)} KB • Ready for extraction
                    </p>
                  </div>
                ) : (
                  <div>
                    <p className="text-lg font-normal text-black tracking-tight">Drop Neural Payload</p>
                    <p className="text-[10px] font-normal text-slate-400 mt-1">Supports CSV or JSON data structures</p>
                  </div>
                )}
              </div>

              {error && (
                <div className="p-6 bg-rose-50 border border-rose-100 rounded-3xl flex items-start gap-4 text-rose-600">
                  <AlertCircle className="w-6 h-6 shrink-0" />
                  <div>
                    <p className="text-[10px] font-normal text-black">Ingestion Error</p>
                    <p className="text-xs font-normal mt-1">{error}</p>
                  </div>
                </div>
              )}

              <div className="grid grid-cols-3 gap-6">
                <div className="p-6 bg-slate-50 rounded-3xl border border-slate-100">
                  <ShieldCheck className="w-6 h-6 text-emerald-600 mb-3" />
                  <p className="text-[9px] font-normal text-slate-400">Security</p>
                  <p className="text-[11px] font-normal text-black mt-1">End-to-End Encryption</p>
                </div>
                <div className="p-6 bg-slate-50 rounded-3xl border border-slate-100">
                  <Database className="w-6 h-6 text-indigo-600 mb-3" />
                  <p className="text-[9px] font-normal text-slate-400">Mapping</p>
                  <p className="text-[11px] font-normal text-black mt-1">Auto-Field Alignment</p>
                </div>
                <div className="p-6 bg-slate-50 rounded-3xl border border-slate-100">
                  <Loader2 className="w-6 h-6 text-amber-600 mb-3" />
                  <p className="text-[9px] font-normal text-slate-400">Processing</p>
                  <p className="text-[11px] font-normal text-black mt-1">Real-time Validation</p>
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-8 py-4">
              <div className="text-center">
                <div className="w-24 h-24 bg-emerald-50 rounded-[32px] flex items-center justify-center mx-auto mb-6 text-emerald-600">
                  <CheckCircle2 className="w-12 h-12" />
                </div>
                <h3 className="text-3xl font-normal text-black tracking-tight">Ingestion Complete</h3>
                <p className="text-[10px] font-normal text-slate-400 mt-2">Neural network has been updated with new nodes.</p>
              </div>

              <div className="grid grid-cols-2 gap-6">
                <div className="p-8 bg-emerald-50/50 border border-emerald-100 rounded-[32px] text-center">
                  <p className="text-4xl font-normal text-emerald-600">{results.success}</p>
                  <p className="text-[10px] font-normal text-emerald-600/60 mt-2">Successful Injections</p>
                </div>
                <div className="p-8 bg-rose-50/50 border border-rose-100 rounded-[32px] text-center">
                  <p className="text-4xl font-normal text-rose-600">{results.failed}</p>
                  <p className="text-[10px] font-normal text-rose-600/60 mt-2">Failed Attempts</p>
                </div>
              </div>

              {results.errors.length > 0 && (
                <div className="space-y-4">
                  <p className="text-[10px] font-normal text-slate-400 ml-2">Error Logs</p>
                  <div className="max-h-48 overflow-y-auto space-y-2 custom-scrollbar">
                    {results.errors.map((err: any, idx: number) => (
                      <div key={idx} className="p-4 bg-slate-50 border border-slate-100 rounded-2xl flex items-center justify-between">
                        <span className="text-[10px] font-normal text-black">{err.company}</span>
                        <span className="text-[9px] font-normal text-rose-500">{err.error}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-10 py-8 bg-slate-50/50 border-t border-slate-100 flex items-center justify-between">
          <button 
            onClick={onClose}
            className="px-8 py-4 text-[10px] font-normal text-slate-400 hover:text-slate-600 transition-colors"
          >
            {results ? 'Close Terminal' : 'Abort Mission'}
          </button>
          
          {!results && (
            <button 
              onClick={processFile}
              disabled={!file || isProcessing}
              className="px-12 py-4 bg-black text-white rounded-2xl text-[10px] font-normal flex items-center gap-3 hover:bg-slate-800 transition-all shadow-2xl shadow-black/20 disabled:opacity-50"
            >
              {isProcessing ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Extracting Data...
                </>
              ) : (
                <>
                  Commence Ingestion
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          )}

          {results && (
            <button 
              onClick={onClose}
              className="px-12 py-4 bg-indigo-600 text-white rounded-2xl text-[10px] font-normal hover:bg-indigo-700 transition-all shadow-2xl shadow-indigo-600/20"
            >
              Return to Dashboard
            </button>
          )}
        </div>
      </motion.div>
    </div>
  );
};
