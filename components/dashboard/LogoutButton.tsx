import React from 'react';
import { supabase } from '../../lib/supabase';

export const LogoutButton: React.FC = () => {
  const handleLogout = async () => {
    try {
      localStorage.clear();
      if (supabase) {
        await supabase.auth.signOut();
      }
      // Force a full refresh to clear all neural states
      window.location.reload();
    } catch (err) {
      console.error('Logout protocol failure:', err);
      // Fallback reload regardless
      window.location.reload();
    }
  };

  return (
    <button 
      onClick={handleLogout}
      className="p-3 bg-white border border-slate-100 rounded-2xl shadow-sm hover:shadow-md hover:border-rose-100 text-slate-400 hover:text-rose-500 transition-all active:scale-95 group"
      title="Deactivate Neural Link (Logout)"
    >
      <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-5 h-5 transition-transform group-hover:translate-x-0.5">
        <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 9V5.25A2.25 2.25 0 0 0 13.5 3h-6a2.25 2.25 0 0 0-2.25 2.25v13.5A2.25 2.25 0 0 0 7.5 21h6a2.25 2.25 0 0 0 2.25-2.25V15m3 0 3-3m0 0-3-3m3 3H9" />
      </svg>
    </button>
  );
};