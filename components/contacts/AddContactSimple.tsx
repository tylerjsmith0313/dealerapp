import React, { useState, useEffect, useRef } from 'react';
import { supabase } from '../../lib/supabase';
import { useApp } from '../../App';
import { db } from '../../lib/database';
import { SimpleFormHeader } from './simple-form/SimpleFormHeader';
import { IdentityFields } from './simple-form/IdentityFields';
import { OrganizationFields } from './simple-form/OrganizationFields';
import { SimpleFormFooter } from './simple-form/SimpleFormFooter';
import { LeadProcessModal } from '../lead-intelligence/LeadProcessModal';
import { 
  Upload, 
  Camera, 
  RefreshCw, 
  CheckCircle2, 
  Image as ImageIcon, 
  Sparkles, 
  Trash2, 
  VideoOff, 
  Check,
  Building,
  ScanLine
} from 'lucide-react';

interface AddContactSimpleProps {
  onClose: () => void;
  initialData?: any;
}

export const AddContactSimple: React.FC<AddContactSimpleProps> = ({ onClose, initialData }) => {
  const { tenantId, userProfile, refreshProfile } = useApp();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorHint, setErrorHint] = useState<string | null>(null);
  const [organizationId, setOrganizationId] = useState<string | null>(null);
  const [createdContact, setCreatedContact] = useState<any | null>(null);
  
  const [formData, setFormData] = useState({
    first_name: '',
    last_name: '',
    email: '',
    phone: initialData?.phone || '',
    linkedin_url: initialData?.linkedin || '',
    company: initialData?.company || '',
    job_title: initialData?.jobTitle || '',
    status: 'Lead',
    lead_type: 'LOCATION',
    added_date: new Date().toISOString().split('T')[0]
  });

  // AI Ingest state variables
  const [ingestMode, setIngestMode] = useState<'upload' | 'camera'>('upload');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [isIngesting, setIsIngesting] = useState(false);
  const [ingestSuccess, setIngestSuccess] = useState<string | null>(null);
  
  // Camera variables
  const [cameraActive, setCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);
  
  const videoRef = useRef<HTMLVideoElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    // Cleanup stream on component unmount
    return () => {
      if (stream) {
        stream.getTracks().forEach(track => track.stop());
      }
    };
  }, [stream]);

  const handleChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (errorHint) setErrorHint(null);
  };

  const handleSelectCompany = (name: string, id: string | null) => {
    setFormData(prev => ({ ...prev, company: name }));
    setOrganizationId(id);
    if (errorHint) setErrorHint(null);
  };

  // Start Camera Feed
  const startCamera = async () => {
    setCameraError(null);
    setPreviewUrl(null);
    setSelectedFile(null);
    setIngestSuccess(null);
    setCameraActive(true);
    
    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment', width: { ideal: 1280 }, height: { ideal: 720 } }
      });
      setStream(mediaStream);
      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
      }
    } catch (err: any) {
      console.error("Camera stream initiation failed:", err);
      setCameraError("Camera access denied or unverified. Verify permissions and try again.");
      setCameraActive(false);
    }
  };

  // Stop Camera Feed
  const stopCamera = () => {
    if (stream) {
      stream.getTracks().forEach(track => track.stop());
    }
    setStream(null);
    setCameraActive(false);
  };

  // Snapshot Capture Frame from Live Video
  const captureSnapshot = () => {
    if (videoRef.current) {
      const video = videoRef.current;
      const canvas = document.createElement('canvas');
      canvas.width = video.videoWidth || 640;
      canvas.height = video.videoHeight || 480;
      const ctx = canvas.getContext('2d');
      
      if (ctx) {
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        canvas.toBlob((blob) => {
          if (blob) {
            const file = new File([blob], "snapshot.png", { type: "image/png" });
            setSelectedFile(file);
            const url = URL.createObjectURL(blob);
            setPreviewUrl(url);
          }
        }, "image/png");
      }
      stopCamera();
    }
  };

  // Handle Drag / Drop / Manual Input
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setSelectedFile(file);
      const url = URL.createObjectURL(file);
      setPreviewUrl(url);
      setIngestSuccess(null);
      if (errorHint) setErrorHint(null);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const file = e.dataTransfer.files?.[0];
    if (file && file.type.startsWith('image/')) {
      setSelectedFile(file);
      const url = URL.createObjectURL(file);
      setPreviewUrl(url);
      setIngestSuccess(null);
      if (errorHint) setErrorHint(null);
    }
  };

  const clearImage = () => {
    setSelectedFile(null);
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
    }
    setPreviewUrl(null);
    setIngestSuccess(null);
  };

  // Fire Gemini OCR Ingestion Pipeline route
  const handleAiIngestion = async () => {
    if (!selectedFile) return;
    setIsIngesting(true);
    setIngestSuccess(null);
    setErrorHint(null);

    const dataPayload = new FormData();
    dataPayload.append('image', selectedFile);

    try {
      const response = await fetch('/api/contact/ingest-image', {
        method: 'POST',
        body: dataPayload
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.detail || errorData.error || "Uplink pipeline failed");
      }

      const parsed = await response.json();

      setFormData(prev => ({
        ...prev,
        first_name: parsed.first_name || prev.first_name,
        last_name: parsed.last_name || prev.last_name,
        email: parsed.email || prev.email,
        phone: parsed.phone || prev.phone,
        linkedin_url: parsed.linkedin_url || prev.linkedin_url,
        company: parsed.company || prev.company,
        job_title: parsed.job_title || prev.job_title,
      }));

      setIngestSuccess("Information successfully extracted! Review the populated fields in the right form.");
    } catch (err: any) {
      console.error("Gemini context resolution failed:", err);
      setErrorHint(`Gemini Ingestor Error: ${err.message || 'The AI extraction engine was unable to parse. Please try again with another clear photo.'}`);
    } finally {
      setIsIngesting(false);
    }
  };

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.first_name.trim() || !formData.last_name.trim() || !formData.email.trim()) {
      alert("Core Identity Required: First Name, Last Name and Email.");
      return;
    }

    if (!formData.company.trim()) {
      alert("Professional Context Required: Company name is mandatory.");
      return;
    }

    if (!tenantId) {
      setErrorHint("IDENTITY ERROR: No Tenant ID detected. Re-sync required.");
      return;
    }

    setIsSubmitting(true);
    setErrorHint(null);

    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        throw new Error("SECURITY CONFLICT: Session token expired. Please refresh the page or log in again.");
      }

      const payload = { 
        ...formData,
        tenant_id: tenantId,
        user_id: userProfile?.id,
        created_by: userProfile?.id,
        organization_id: organizationId 
      };

      const { data, error } = await db.contacts.create(payload);

      if (error) {
        console.error("Ingestion Error:", error);
        throw new Error(error.message || "Edge Function Uplink Refused.");
      }

      console.log("Contact Ingestion Successful:", data);

      const created = data?.contact || data;
      const contactId = created?.id;
      if (contactId) {
        try {
          await db.research.addLog({
            contact_id: contactId,
            name: 'Node Initialized',
            type: 'CREATED',
            details: `Synchronized ${formData.first_name} ${formData.last_name} (${formData.company}) to the database cluster as a Lead.`
          });
        } catch (logErr) {
          console.warn("Failed to create initial timeline entry:", logErr);
        }
      }
      
      if (refreshProfile) await refreshProfile();
      
      if (formData.status === 'Lead') {
        setCreatedContact(data?.contact || data);
      } else {
        onClose();
      }

    } catch (err: any) {
      console.error('Ingestion Error Log:', err);
      
      if (err.message?.includes('401') || err.message?.includes('Invalid JWT')) {
        setErrorHint("IDENTITY CONFLICT: Stale credentials. Log out and back in to refresh your neural token.");
      } else if (err.message?.includes('fetch')) {
        setErrorHint("NETWORK TIMEOUT: Ingestion engine unreachable. Ensure the Edge Function is deployed.");
      } else {
        setErrorHint(err.message || "Internal Node Failure during uplink.");
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="bg-white rounded-[32px] shadow-2xl w-full max-w-none overflow-hidden animate-in zoom-in-95 duration-500 border border-slate-100 flex flex-col max-h-[90vh]">
      <SimpleFormHeader onClose={onClose} />

      {/* Side-by-Side Ingestion and Editing Panels */}
      <div className="flex-1 flex flex-col lg:flex-row overflow-hidden min-h-[500px]">
        
        {/* LEFT COLUMN: Modern Image / Camera Document Ingestion */}
        <div className="w-full lg:w-[45%] bg-slate-50/70 p-7 flex flex-col justify-between border-b lg:border-b-0 lg:border-r border-slate-100 overflow-y-auto custom-scrollbar">
          
          <div className="space-y-6">
            <div className="flex items-center gap-2">
              <span className="p-1.5 bg-blue-50 text-blue-600 rounded-lg">
                <ScanLine className="w-4 h-4 animate-pulse" />
              </span>
              <div>
                <h3 className="text-xs font-semibold text-slate-900">AI Contact Ingestion</h3>
                <p className="text-[10px] text-slate-500 leading-snug">
                  Upload or snap a picture of a business card, screenshot, signature, or web page to auto-fill.
                </p>
              </div>
            </div>

            {/* Ingestion Mode Toggle */}
            <div className="flex bg-slate-250 p-1 rounded-xl bg-slate-100/80 gap-1">
              <button
                type="button"
                onClick={() => {
                  stopCamera();
                  setIngestMode('upload');
                  clearImage();
                }}
                className={`flex-1 flex items-center justify-center gap-2 py-2 text-[10px] font-medium rounded-lg transition-all ${
                  ingestMode === 'upload' 
                    ? 'bg-white text-slate-900 shadow-sm' 
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                <Upload className="w-3.5 h-3.5" />
                Upload Photo
              </button>
              <button
                type="button"
                onClick={() => {
                  setIngestMode('camera');
                  startCamera();
                }}
                className={`flex-1 flex items-center justify-center gap-2 py-2 text-[10px] font-medium rounded-lg transition-all ${
                  ingestMode === 'camera' 
                    ? 'bg-white text-slate-900 shadow-sm' 
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                <Camera className="w-3.5 h-3.5" />
                Live Camera Snap
              </button>
            </div>

            {/* Ingestion Active Interface */}
            <div className="relative min-h-[220px] rounded-2xl border-2 border-dashed border-slate-200 bg-white overflow-hidden flex flex-col items-center justify-center p-4">
              
              {ingestMode === 'upload' && !previewUrl && (
                <div 
                  onDragOver={handleDragOver}
                  onDrop={handleDrop}
                  onClick={() => fileInputRef.current?.click()}
                  className="w-full h-full flex flex-col items-center justify-center py-8 px-4 text-center cursor-pointer hover:bg-slate-50/50 transition-colors group"
                >
                  <input 
                    type="file" 
                    ref={fileInputRef} 
                    className="hidden" 
                    accept="image/*" 
                    onChange={handleFileChange} 
                  />
                  <div className="w-10 h-10 rounded-full bg-slate-50 flex items-center justify-center text-slate-450 mb-3 group-hover:scale-110 transition-transform">
                    <Upload className="w-5 h-5 text-slate-400" />
                  </div>
                  <p className="text-[10px] font-medium text-slate-700">Drag and drop or click to upload</p>
                  <p className="text-[9px] text-slate-400 mt-1">Supports screenshots, business cards, signature clips (JPG, PNG)</p>
                </div>
              )}

              {ingestMode === 'camera' && cameraActive && (
                <div className="w-full h-full flex flex-col items-center justify-center relative bg-black rounded-xl overflow-hidden min-h-[220px]">
                  <video 
                    ref={videoRef} 
                    autoPlay 
                    playsInline 
                    className="w-full h-full object-cover min-h-[220px]" 
                  />
                  {/* Targeting Area Overlays */}
                  <div className="absolute inset-4 border border-white/20 rounded-xl pointer-events-none flex items-center justify-center">
                    <div className="w-2/3 h-2/5 border-2 border-dashed border-white/55 rounded-lg flex items-center justify-center">
                      <span className="text-[9px] text-white/50 bg-black/40 px-2 py-1 rounded">Align Card Content</span>
                    </div>
                  </div>
                  {/* Camera Controls Overlay */}
                  <div className="absolute bottom-3 left-0 right-0 flex justify-center gap-3 px-4">
                    <button
                      type="button"
                      onClick={captureSnapshot}
                      className="px-4 py-2 bg-white text-black hover:bg-slate-100 rounded-full text-[10px] font-medium transition-all shadow-md active:scale-95 flex items-center gap-1.5"
                    >
                      <Camera className="w-3.5 h-3.5" />
                      Take Snap
                    </button>
                    <button
                      type="button"
                      onClick={stopCamera}
                      className="px-4 py-2 bg-slate-900/85 text-white hover:bg-slate-900 rounded-full text-[10px] font-medium transition-all shadow-md active:scale-95 flex items-center gap-1.5"
                    >
                      <VideoOff className="w-3.5 h-3.5" />
                      Cancel
                    </button>
                  </div>
                </div>
              )}

              {ingestMode === 'camera' && !cameraActive && !previewUrl && (
                <div className="flex flex-col items-center p-6 text-center">
                  {cameraError ? (
                    <div className="text-rose-500 space-y-2">
                      <p className="text-[10px] font-medium">{cameraError}</p>
                      <button 
                        type="button" 
                        onClick={startCamera} 
                        className="px-3 py-1.5 bg-rose-50 hover:bg-rose-100 rounded-full text-[9px] text-rose-600 transition-colors"
                      >
                        Retry Camera Permission
                      </button>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      <p className="text-[10px] text-slate-500">Device camera is offline or stopped</p>
                      <button 
                        type="button" 
                        onClick={startCamera} 
                        className="px-4 py-2 bg-slate-900 text-white hover:bg-slate-800 rounded-xl text-[10px] font-medium shadow-sm transition-all flex items-center gap-2 mx-auto"
                      >
                        <Camera className="w-3.5 h-3.5" />
                        Activate Camera Viewport
                      </button>
                    </div>
                  )}
                </div>
              )}

              {/* Snapshot / Selected File Image Preview & Action Controls */}
              {previewUrl && (
                <div className="w-full h-full flex flex-col items-center justify-center relative min-h-[220px]">
                  <img 
                    src={previewUrl} 
                    alt="Captured contact reference" 
                    className="w-full max-h-[190px] object-contain rounded-lg border border-slate-100" 
                    referrerPolicy="no-referrer"
                  />
                  
                  {/* Image control tray */}
                  <div className="absolute top-2 right-2 flex gap-1">
                    <button
                      type="button"
                      onClick={clearImage}
                      className="p-1.5 bg-white/94 backdrop-blur-sm shadow-sm hover:bg-slate-50 text-slate-500 rounded-lg transition-colors"
                      title="Remove image"
                    >
                      <Trash2 className="w-3.5 h-3.5 text-rose-500" />
                    </button>
                  </div>

                  <div className="mt-3 text-[10px] font-medium text-slate-600 flex items-center gap-1.5">
                    <ImageIcon className="w-3.5 h-3.5 text-slate-400" />
                    Ready for AI Ingestion
                  </div>
                </div>
              )}

            </div>

            {/* AI pipeline extraction execution */}
            {previewUrl && (
              <button
                type="button"
                onClick={handleAiIngestion}
                disabled={isIngesting}
                className={`w-full py-3.5 rounded-2xl text-[10px] font-semibold transition-all flex items-center justify-center gap-2 ${
                  isIngesting
                    ? 'bg-slate-100 text-slate-400 cursor-not-allowed'
                    : 'bg-indigo-600 hover:bg-indigo-700 text-white shadow-md hover:shadow-lg active:scale-95 shadow-indigo-100'
                }`}
              >
                {isIngesting ? (
                  <>
                    <RefreshCw className="w-3.5 h-3.5 animate-spin text-slate-400" />
                    <span>Gemini OCR Reading Image...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-3.5 h-3.5 text-indigo-200" />
                    <span>Ingest with Gemini Sparkles</span>
                  </>
                )}
              </button>
            )}

            {/* Ingestion Status Prompt */}
            {ingestSuccess && (
              <div className="p-4 bg-emerald-50 border border-emerald-100 rounded-2xl flex gap-2.5 animate-in fade-in slide-in-from-bottom-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-500 flex-shrink-0 mt-0.5" />
                <div className="space-y-0.5">
                  <p className="text-[10px] font-semibold text-emerald-800">Uplink Parsing Success</p>
                  <p className="text-[9px] text-emerald-600 leading-normal">{ingestSuccess}</p>
                </div>
              </div>
            )}
          </div>

          <div className="mt-6 pt-5 border-t border-slate-100 space-y-2">
            <h4 className="text-[9px] font-semibold text-slate-600 uppercase tracking-wider">Acceptable Snap Representations:</h4>
            <div className="grid grid-cols-2 gap-2">
              <div className="flex items-center gap-1.5 text-[9px] text-slate-500">
                <Check className="w-3 h-3 text-indigo-500" /> Physical Business Cards
              </div>
              <div className="flex items-center gap-1.5 text-[9px] text-slate-500">
                <Check className="w-3 h-3 text-indigo-500" /> Screenshots
              </div>
              <div className="flex items-center gap-1.5 text-[9px] text-slate-500">
                <Check className="w-3 h-3 text-indigo-500" /> Signature cards
              </div>
              <div className="flex items-center gap-1.5 text-[9px] text-slate-500">
                <Check className="w-3 h-3 text-indigo-500" /> Contact-Us views
              </div>
            </div>
          </div>

        </div>

        {/* RIGHT COLUMN: Contact Form Configuration */}
        <form 
          id="contact-form" 
          onSubmit={handleAdd} 
          className="w-full lg:w-[55%] overflow-y-auto p-7 space-y-6 custom-scrollbar"
        >
          {errorHint && (
            <div className="p-4 bg-rose-50 border border-rose-100 rounded-2xl animate-in fade-in slide-in-from-top-1">
              <p className="text-[10px] font-semibold mb-1 flex items-center gap-1.5 text-rose-600">
                <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                  <path d="M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0 1 18 0zm-9 3.75h.008v.008H12v-.008z" />
                </svg>
                Uplink Notice
              </p>
              <p className="text-[9px] leading-relaxed text-rose-500">{errorHint}</p>
            </div>
          )}

          <IdentityFields formData={formData} onChange={handleChange} />
          
          <OrganizationFields 
            formData={formData} 
            onChange={handleChange} 
            onSelectCompany={handleSelectCompany}
          />
        </form>

      </div>

      <SimpleFormFooter isSubmitting={isSubmitting} onClose={onClose} />

      {createdContact && (
        <LeadProcessModal 
          contact={createdContact} 
          onClose={onClose} 
        />
      )}
    </div>
  );
};
