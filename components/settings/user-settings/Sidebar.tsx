import React from 'react';
import { SidebarItem } from './SidebarItem';
import { SettingsPage } from '../SettingsView';

interface SidebarProps {
  onClose: () => void;
  activePage: SettingsPage;
  onPageChange: (page: SettingsPage) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ onClose, activePage, onPageChange }) => {
  return (
    <div className="w-72 bg-slate-50/50 border-r border-slate-100 flex flex-col p-8 transition-all duration-300">
      <div className="flex items-center gap-4 mb-14 px-2">
        <div className="w-10 h-10 bg-white border border-slate-100 rounded-2xl shadow-sm flex items-center justify-center text-slate-800">
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-5 h-5">
            <path strokeLinecap="round" strokeLinejoin="round" d="M9.594 3.94c.09-.542.56-.94 1.11-.94h2.593c.55 0 1.02.398 1.11.94l.213 1.281c.063.374.313.686.645.87.074.04.147.083.22.127.324.196.72.257 1.075.124l1.217-.456a1.125 1.125 0 0 1 1.37.49l1.296 2.247a1.125 1.125 0 0 1-.26 1.431l-1.003.827c-.293.24-.438.613-.431.992a6.759 6.759 0 0 1 0 .255c-.007.378.138.75.43.99l1.005.828c.424.35.534.954.26 1.43l-1.298 2.247a1.125 1.125 0 0 1-1.369.491l-1.217-.456c-.355-.133-.75-.072-1.076.124a6.57 6.57 0 0 1-.22.127c-.332.183-.582.495-.644.869l-.213 1.28c-.09.543-.56.941-1.11.941h-2.594c-.55 0-1.02-.398-1.11-.94l-.213-1.281c-.062-.374-.312-.686-.644-.87a6.52 6.52 0 0 1-.22-.127c-.325-.196-.72-.257-1.076-.124l-1.217.456a1.125 1.125 0 0 1-1.369-.49l-1.297-2.247a1.125 1.125 0 0 1 .26-1.431l1.004-.827c.292-.24.437-.613.43-.992a6.932 6.932 0 0 1 0-.255c.007-.378-.138-.75-.43-.99l-1.004-.828a1.125 1.125 0 0 1-.26-1.43l1.297-2.247a1.125 1.125 0 0 1 1.37-.491l1.216.456c.356.133.751.072 1.076-.124.072-.044.146-.087.22-.128.332-.183.582-.495.644-.869l.214-1.281Z" />
            <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z" />
          </svg>
        </div>
        <h2 className="text-sm font-normal text-slate-900 leading-none">Settings</h2>
      </div>

      <nav className="flex-1 space-y-1.5 overflow-y-auto no-scrollbar">
        <SidebarItem 
          label="User Settings" 
          icon={<UserIcon />} 
          isActive={activePage === 'USER'} 
          onClick={() => onPageChange('USER')}
        />
        <SidebarItem 
          label="Integrations" 
          icon={<IntegrationsIcon />} 
          isActive={activePage === 'INTEGRATIONS'} 
          onClick={() => onPageChange('INTEGRATIONS')}
        />
        <SidebarItem 
          label="Products" 
          icon={<ProductsIcon />} 
          isActive={activePage === 'PRODUCTS'} 
          onClick={() => onPageChange('PRODUCTS')}
        />
        <SidebarItem 
          label="Safeguards" 
          icon={<SafeguardsIcon />} 
          isActive={activePage === 'SAFEGUARDS'} 
          onClick={() => onPageChange('SAFEGUARDS')}
        />
      </nav>

      <button 
        onClick={onClose}
        className="mt-8 flex items-center gap-3 px-4 py-3 text-slate-400 hover:text-rose-500 transition-colors group active:scale-95"
      >
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={3} stroke="currentColor" className="w-4 h-4 transition-transform group-hover:-translate-x-1">
          <path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" />
        </svg>
        <span className="text-[10px] font-normal">Exit Core</span>
      </button>
    </div>
  );
};

const UserIcon = () => <svg fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M15.75 6a3.75 3.75 0 1 1-7.5 0 3.75 3.75 0 0 1 7.5 0ZM4.501 20.118a7.5 7.5 0 0 1 14.998 0A17.933 17.933 0 0 1 12 21.75c-2.676 0-5.216-.584-7.499-1.632Z" /></svg>;
const ProductsIcon = () => <svg fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="m20.25 7.5-.625 10.632a2.25 2.25 0 0 1-2.247 2.118H6.622a2.25 2.25 0 0 1-2.247-2.118L3.75 7.5M10 11.25h4M3.375 7.5h17.25c.621 0 1.125-.504 1.125-1.125v-1.5c0-.621-.504-1.125-1.125-1.125H3.375c-.621 0-1.125.504-1.125 1.125v1.5c0 .621.504 1.125 1.125 1.125Z" /></svg>;
const IntegrationsIcon = () => <svg fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M8.25 3v1.5M4.5 8.25H3m18 0h-1.5m-1.5 13.5V18M15 21v-1.5m-9 0V18m0-12V3m12 0v1.5m-13.5 12H3m18 0h-1.5" /></svg>;
const SafeguardsIcon = () => <svg fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75 11.25 15 15 9.75m-3-7.036A11.959 11.959 0 0 1 3.598 6 11.99 11.99 0 0 0 3 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285Z" /></svg>;