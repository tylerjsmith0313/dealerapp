import React from 'react';

interface NexusFooterProps {
  step: 1 | 2 | 3 | 4;
  onBack: () => void;
  onNext: () => void;
  onFinish: () => void;
  onCancel: () => void;
  disabled?: boolean;
}

export const NexusFooter: React.FC<NexusFooterProps> = ({ step, onBack, onNext, onFinish, onCancel, disabled }) => {
  const isLastStep = step === 4;

  return (
    <div className="px-10 py-8 border-t border-slate-100 bg-white flex flex-col sm:flex-row items-center justify-between gap-4">
      {step === 1 ? (
        <button 
          onClick={onCancel}
          disabled={disabled}
          className="text-[10px] font-normal text-slate-300 hover:text-slate-500 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          Cancel Session
        </button>
      ) : (
        <button 
          onClick={onBack}
          disabled={disabled}
          className="flex items-center gap-2.5 px-8 py-3.5 border border-slate-200 rounded-2xl text-[10px] font-normal text-slate-500 hover:bg-slate-50 transition-all active:scale-95 group disabled:opacity-30 disabled:cursor-not-allowed"
        >
          <svg className="w-3.5 h-3.5 transition-transform group-hover:-translate-x-1" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5L8.25 12l7.5-7.5" />
          </svg>
          Back
        </button>
      )}

      <div className="flex-1 hidden sm:flex justify-center items-center gap-1.5">
        {[1, 2, 3, 4].map((i) => (
          <div 
            key={i} 
            className={`h-1.5 rounded-full transition-all duration-500 ${step === i ? 'w-8 bg-indigo-600 shadow-[0_0_8px_rgba(79,70,229,0.3)]' : step > i ? 'w-4 bg-emerald-400' : 'w-1.5 bg-slate-100'}`}
          ></div>
        ))}
      </div>

      {!isLastStep ? (
        <button 
          onClick={onNext}
          disabled={disabled}
          className="w-full sm:w-auto flex items-center justify-center gap-4 px-12 py-4 bg-indigo-600 text-white rounded-[22px] text-[10px] font-normal shadow-xl shadow-indigo-100 hover:bg-indigo-700 transition-all active:scale-95 group disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <span>
            {step === 1 ? 'Configure Footprint' : step === 3 ? 'Review Deployment' : 'Neural Strategy'}
          </span>
          <svg className="w-4 h-4 transition-transform group-hover:translate-x-1" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
            <path strokeLinecap="round" strokeLinejoin="round" d="m8.25 4.5 7.5 7.5-7.5 7.5" />
          </svg>
        </button>
      ) : (
        <button 
          onClick={onFinish}
          disabled={disabled}
          className="w-full sm:w-auto flex items-center justify-center gap-4 px-12 py-4 bg-slate-900 text-white rounded-[22px] text-[10px] font-normal shadow-xl shadow-indigo-100 hover:bg-black transition-all active:scale-95 group disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {disabled ? (
            <div className="flex items-center gap-3">
              <svg className="animate-spin h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              <span>Activating Node...</span>
            </div>
          ) : (
            <>
              <span>Commit to Neural Core</span>
              <svg className="w-4 h-4 transition-transform group-hover:translate-x-1" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                <path strokeLinecap="round" strokeLinejoin="round" d="m8.25 4.5 7.5 7.5-7.5 7.5" />
              </svg>
            </>
          )}
        </button>
      )}
    </div>
  );
};