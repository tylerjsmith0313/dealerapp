import React from 'react';

interface SimpleFormFooterProps {
  isSubmitting: boolean;
  onClose: () => void;
}

export const SimpleFormFooter: React.FC<SimpleFormFooterProps> = ({ isSubmitting, onClose }) => (
  <div className="p-6 border-t border-slate-50 bg-slate-50/40 flex gap-4">
    <button type="button" onClick={onClose} className="flex-1 py-4 text-[10px] font-normal text-black hover:text-slate-600 transition-colors">Discard</button>
    <button 
      form="contact-form"
      type="submit"
      disabled={isSubmitting}
      className={`flex-[2] py-4 rounded-2xl text-[10px] font-normal shadow-sm transition-all active:scale-95 flex items-center justify-center gap-3 ${
        isSubmitting ? 'bg-slate-200 text-slate-400 cursor-not-allowed shadow-none' : 'bg-white border border-slate-200 text-black hover:bg-slate-50 shadow-slate-100'
      }`}
    >
      {isSubmitting ? (
        <>
          <svg className="animate-spin h-4 w-4 text-slate-400" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
          <span>Syncing Identity...</span>
        </>
      ) : (
        <>
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}><path d="M12 4.5v15m7.5-7.5h-15" /></svg>
          <span>Commit to Core</span>
        </>
      )}
    </button>
  </div>
);
