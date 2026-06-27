import React, { useState, useEffect } from 'react';
import { db } from '../../lib/database';

interface AssignedToProps {
  tenantId: string | null;
  currentValue?: string;
  currentUserEmail?: string;
  onUpdate: (email: string) => void;
}

export const AssignedTo: React.FC<AssignedToProps> = ({ tenantId, currentValue, currentUserEmail, onUpdate }) => {
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!tenantId || !currentUserEmail) return;

    const fetchUsers = async () => {
      setLoading(true);
      try {
        const { data } = await db.tenants.getUsers(tenantId);
        if (data) {
          const domain = currentUserEmail.split('@')[1];
          // Filter users by domain
          const filtered = data.filter((u: any) => u.email?.endsWith(`@${domain}`));
          setUsers(filtered);
        }
      } catch (err) {
        console.error("Failed to fetch tenant users:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchUsers();
  }, [tenantId, currentUserEmail]);

  return (
    <div className="bg-white border border-slate-100 rounded-[32px] p-8 shadow-sm">
      <div className="flex justify-between items-center mb-6">
        <h3 className="text-[10px] font-black text-slate-800 uppercase tracking-[0.2em]">Assigned To</h3>
        {loading && <div className="w-3 h-3 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>}
      </div>
      
      <div className="relative group">
        <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300">
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-4 h-4">
            <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 6a3.75 3.75 0 1 1-7.5 0 3.75 3.75 0 0 1 7.5 0ZM4.501 20.118a7.5 7.5 0 0 1 14.998 0A17.933 17.933 0 0 1 12 21.75c-2.676 0-5.216-.584-7.499-1.632Z" />
          </svg>
        </div>
        <select 
          value={currentValue || ''}
          onChange={(e) => onUpdate(e.target.value)}
          className="w-full pl-11 pr-10 py-3 bg-slate-50 border border-slate-100 rounded-2xl text-[10px] font-black text-slate-400 uppercase tracking-widest appearance-none focus:outline-none focus:ring-2 focus:ring-indigo-500/10 focus:bg-white transition-all cursor-pointer"
        >
          <option value="">Unassigned</option>
          {users.map(u => (
            <option key={u.id} value={u.email}>
              {u.first_name} {u.last_name} ({u.email})
            </option>
          ))}
        </select>
        <div className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-300 pointer-events-none group-hover:text-indigo-400 transition-colors">
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={3} stroke="currentColor" className="w-3.5 h-3.5">
            <path strokeLinecap="round" strokeLinejoin="round" d="m19.5 8.25-7.5 7.5-7.5-7.5" />
          </svg>
        </div>
      </div>
      
      {!loading && users.length === 0 && currentUserEmail && (
        <p className="mt-2 text-[8px] font-bold text-slate-400 uppercase tracking-widest">
          No other users found with domain @{currentUserEmail.split('@')[1]}
        </p>
      )}
    </div>
  );
};