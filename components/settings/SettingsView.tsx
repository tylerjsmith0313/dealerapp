import React, { useState } from 'react';
import { Sidebar } from './user-settings/Sidebar';
import { AccountDetails } from './user-settings/AccountDetails';
import { IntegrationsDetails } from './integrations/IntegrationsDetails';

interface SettingsViewProps {
  onClose: () => void;
}

export type SettingsPage = 'USER' | 'INTEGRATIONS' | 'PRODUCTS' | 'SAFEGUARDS';

export const SettingsView: React.FC<SettingsViewProps> = ({ onClose }) => {
  const [currentPage, setCurrentPage] = useState<SettingsPage>('USER');

  return (
    <div className="bg-slate-50/50 rounded-[56px] shadow-[0_20px_80px_rgba(0,0,0,0.1)] border border-white max-w-7xl w-full mx-auto animate-in fade-in zoom-in-95 duration-500 flex h-[92vh] overflow-hidden backdrop-blur-sm">
      <Sidebar 
        onClose={onClose} 
        activePage={currentPage} 
        onPageChange={setCurrentPage} 
      />
      
      <main className="flex-1 flex flex-col bg-white overflow-hidden">
        {currentPage === 'USER' && <AccountDetails />}
        {currentPage === 'INTEGRATIONS' && <IntegrationsDetails />}
        {(currentPage === 'PRODUCTS' || currentPage === 'SAFEGUARDS') && (
          <div className="flex-1 flex flex-col items-center justify-center p-20 text-center">
             <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center mb-6 text-slate-200">
               <svg fill="none" viewBox="0 0 24 24" stroke="currentColor" className="w-10 h-10"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>
             </div>
             <h2 className="text-sm font-normal text-slate-800 mb-2">Module Offline</h2>
             <p className="text-[10px] font-normal text-slate-400">This node segment is currently in development.</p>
          </div>
        )}
      </main>
    </div>
  );
};