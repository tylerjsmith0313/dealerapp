import React, { useEffect, useRef, useState } from 'react';
import { CheckCircle, AlertCircle, Play, ShieldAlert, Sparkles } from 'lucide-react';
import { Creator } from './creatorData';

interface CustomPortfolioViewProps {
  creator: Creator;
  onBookConsult: (
    creatorId: string,
    slot: string,
    dealerName: string,
    email: string,
    phone: string,
    notes: string
  ) => void;
  isAdminPreview?: boolean;
}

export const CustomPortfolioView: React.FC<CustomPortfolioViewProps> = ({
  creator,
  onBookConsult,
  isAdminPreview = false,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [showSuccessToast, setShowSuccessToast] = useState(false);
  const [latestLeadData, setLatestLeadData] = useState<any>(null);

  useEffect(() => {
    if (!containerRef.current) return;

    // Find all standard forms within the rendered custom HTML
    const forms = containerRef.current.querySelectorAll('form');
    const cleanupFns: (() => void)[] = [];

    forms.forEach((form) => {
      const handleSubmit = (e: Event) => {
        e.preventDefault();
        const fEl = form as HTMLFormElement;
        const formData = new FormData(fEl);
        const data: Record<string, string> = {};

        formData.forEach((value, key) => {
          data[key] = value.toString();
        });

        // Smart extraction of standard fields mapping
        const dealerName = data.dealer_name || data.name || data.dealership || 'Custom Article Lead';
        const email = data.email || data.contact_email || 'lead@dealership.com';
        const phone = data.phone || data.contact_phone || '(512) 555-0100';
        const notes = data.notes || data.message || data.comments || 'Inbound sponsored article submission';
        const slot = data.slot || 'Bespoke Campaign Demo';

        // Call our CRM pipeline hook!
        onBookConsult(
          creator.id,
          slot,
          dealerName,
          email,
          phone,
          `[PORTFOLIO CAMPAIGN INTERACTIVE FORM ENCOMPASSED] ${notes}`
        );

        setLatestLeadData({ dealerName, email, phone, slot, notes });
        setShowSuccessToast(true);

        // Reset the form
        fEl.reset();

        // Clear toast
        setTimeout(() => {
          setShowSuccessToast(false);
        }, 6000);
      };

      form.addEventListener('submit', handleSubmit);
      cleanupFns.push(() => form.removeEventListener('submit', handleSubmit));
    });

    return () => {
      cleanupFns.forEach((fn) => fn());
    };
  }, [creator, onBookConsult]);

  const fallbackHtml = `
    <div class="p-12 text-center rounded-3xl bg-slate-900 border border-slate-850 space-y-4">
      <h3 class="text-lg font-black text-white">CUSTOM CAMPAIGN BLANK</h3>
      <p class="text-xs text-slate-400 max-w-sm mx-auto">This vendor has activated the sponsored ad portfolio format but has not yet loaded HTML content. Switch to profile manager to sync layouts.</p>
    </div>
  `;

  return (
    <div className="relative w-full">
      {/* Floating CRM Form Success Toast */}
      {showSuccessToast && (
        <div className="fixed bottom-6 right-6 z-[30000] bg-emerald-950 border border-emerald-500/30 text-white rounded-2xl p-4 shadow-2xl max-w-sm animate-in fade-in slide-in-from-bottom-5 text-left">
          <div className="flex items-start gap-3">
            <div className="p-2 bg-emerald-500/20 rounded-xl text-emerald-400">
              <CheckCircle className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="text-[10px] font-black uppercase tracking-wider text-emerald-400 bg-emerald-400/10 px-2 py-0.5 rounded">
                  {isAdminPreview ? 'TEST PREVIEW SUCCESS' : 'LEAD SENT'}
                </span>
                <span className="text-[9px] font-bold text-slate-400">Instant CRM Route</span>
              </div>
              <h5 className="font-extrabold text-xs text-white mt-1.5 uppercase leading-none">
                {latestLeadData?.dealerName || 'CRM Inbound Ticket'} Registered!
              </h5>
              <p className="text-[10px] text-zinc-300 font-semibold leading-normal mt-1 flex flex-col gap-0.5">
                <span><span>Primary:</span> <strong>{latestLeadData?.email}</strong></span>
                <span className="text-zinc-400 italic">"Sent directly to {creator.name.split(' ')[0]}'s primary Creative CRM hub pipeline."</span>
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Admin indicator or helpful hints for HTML coding */}
      {isAdminPreview && (
        <div className="bg-indigo-950/40 border border-indigo-500/20 text-indigo-200 text-[10px] font-black uppercase tracking-widest px-4 py-3 rounded-2xl flex items-center justify-between gap-3 mb-4 text-left">
          <span className="flex items-center gap-1.5 text-[9px]">
            <Sparkles className="w-4 h-4 text-indigo-400" />
            Interactive Portfolio Sandbox Active
          </span>
          <span className="text-[8.5px] font-semibold text-indigo-300/80 tracking-normal normal-case">
            Forms submitted here will simulate adding live leads onto your CRM Dashboard.
          </span>
        </div>
      )}

      {/* Rendered HTML Container */}
      <div
        id="custom-html-portfolio-render"
        ref={containerRef}
        dangerouslySetInnerHTML={{ __html: creator.portfolioAdHtml || fallbackHtml }}
      />
    </div>
  );
};
