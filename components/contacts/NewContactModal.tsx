import React from 'react';
import { AddContactSimple } from './AddContactSimple';

interface NewContactModalProps {
  onClose: () => void;
  initialData?: any;
}

export const NewContactModal: React.FC<NewContactModalProps> = ({ onClose, initialData }) => {
  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 sm:p-6 overflow-hidden">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-slate-900/60 backdrop-blur-md animate-in fade-in duration-300" 
        onClick={onClose} 
      />
      
      {/* Simple Form Wrapper */}
      <div className="relative z-10 w-full max-w-5xl">
        <AddContactSimple onClose={onClose} initialData={initialData} />
      </div>
    </div>
  );
};