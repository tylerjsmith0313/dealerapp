
import React, { useState } from 'react';
import { User, UserRole, AuditEntry } from '../../types';
import AdminHeader from '../../AdminHeader';
import UserListItem from '../../UserListItem';
import OrgTree from '../../OrgTree';
import UserEditModal from '../../UserEditModal';
import AuditLogModal from '../../AuditLogModal';
import { PlusIcon } from '../../Icons';

interface UserManagementViewProps {
  onClose: () => void;
}

const INITIAL_USERS: User[] = [];

export const UserManagementView: React.FC<UserManagementViewProps> = ({ onClose }) => {
  const [users, setUsers] = useState<User[]>(INITIAL_USERS);
  const [auditLogs, setAuditLogs] = useState<AuditEntry[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [isAuditModalOpen, setIsAuditModalOpen] = useState(false);

  const filteredUsers = users.filter(u => 
    `${u.firstName} ${u.lastName}`.toLowerCase().includes(searchQuery.toLowerCase()) ||
    u.permissions.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const addAuditLog = (action: AuditEntry['action'], details: string) => {
    const newEntry: AuditEntry = {
      id: Math.random().toString(36).substr(2, 9),
      tenant_id: 'default-tenant', // Fix: Added missing tenant_id
      timestamp: new Date().toLocaleTimeString().toUpperCase(),
      action,
      details
    };
    setAuditLogs(prev => [newEntry, ...prev]);
  };

  const handleQuickAddRole = (role: UserRole) => {
    const newUser: User = {
      id: Math.random().toString(36).substr(2, 9),
      tenant_id: 'default-tenant', // Fix: Added missing tenant_id
      firstName: 'NEW',
      lastName: 'IDENTITY PROFILE',
      email: '',
      phone: '',
      permissions: role,
      parentId: users[0]?.id || undefined,
      created_at: new Date().toISOString() // Fix: Added missing created_at
    };
    setUsers(prev => [...prev, newUser]);
    addAuditLog('CREATE', `Initialized ${role} capability step.`);
    setEditingUser(newUser);
  };

  const handleSaveUser = (updatedUser: User) => {
    const oldUser = users.find(u => u.id === updatedUser.id);
    if (oldUser) {
      setUsers(prev => prev.map(u => u.id === updatedUser.id ? updatedUser : u));
      addAuditLog('UPDATE', `Modified identity metadata for profile: ${updatedUser.firstName}`);
    }
    setEditingUser(null);
  };

  const handleDeleteUser = (userId: string) => {
    const target = users.find(u => u.id === userId);
    setUsers(prev => prev.filter(u => u.id !== userId).map(u => u.parentId === userId ? { ...u, parentId: undefined } : u));
    addAuditLog('DELETE', `Deactivated profile: ${target?.firstName || 'Unknown'}`);
    setEditingUser(null);
  };

  const handleMoveUser = (userId: string, newParentId: string | undefined) => {
    const target = users.find(u => u.id === userId);
    const parent = users.find(u => u.id === newParentId);
    
    // Circular dependency check
    const isDescendant = (pId: string, cId: string): boolean => {
      const p = users.find(u => u.id === pId);
      if (!p || !p.parentId) return false;
      if (p.parentId === cId) return true;
      return isDescendant(p.parentId, cId);
    };

    if (newParentId && isDescendant(newParentId, userId)) {
      return;
    }

    setUsers(prev => prev.map(u => u.id === userId ? { ...u, parentId: newParentId } : u));
    addAuditLog('MOVE', `Reorganized hierarchy: ${target?.firstName} now linked to ${parent?.firstName || 'System Root'}`);
  };

  return (
    <div className="bg-slate-50 rounded-[56px] shadow-[0_20px_100px_rgba(0,0,0,0.1)] border border-white max-w-[1600px] w-full mx-auto animate-in fade-in zoom-in-95 duration-500 flex flex-col h-[94vh] overflow-hidden">
      <div className="p-8 pb-0">
        <AdminHeader 
          onQuickAdd={handleQuickAddRole} 
          onOpenAudit={() => setIsAuditModalOpen(true)}
        />
      </div>

      <div className="flex-1 flex gap-10 p-8 pt-4 min-h-0">
        {/* Profile Sidebar List */}
        <div className="w-80 flex flex-col gap-6">
          <div className="flex gap-3">
            <div className="relative group flex-1">
              <input 
                className="w-full pl-14 pr-6 py-5 rounded-[25px] bg-white border-2 border-slate-100 text-sm font-normal placeholder:text-slate-200 outline-none focus:border-indigo-100 focus:ring-4 focus:ring-indigo-50/20 transition-all shadow-sm" 
                placeholder="Filter profiles..." 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
              <div className="absolute left-6 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-indigo-400 transition-colors">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              </div>
            </div>
            <button 
              onClick={() => handleQuickAddRole('User')}
              className="w-16 h-full bg-[#0f172a] text-white rounded-[25px] flex items-center justify-center hover:bg-slate-800 transition-all shadow-lg active:scale-95"
              title="Quick Add User Profile"
            >
              <PlusIcon />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto pr-3 space-y-4 custom-scrollbar">
            {filteredUsers.map((user) => (
              <div key={user.id} onClick={() => setEditingUser(user)}>
                <UserListItem user={user} />
              </div>
            ))}
          </div>

          <button 
            onClick={onClose}
            className="w-full py-5 bg-white border-2 border-slate-100 rounded-[25px] text-[10px] font-normal text-slate-400 hover:bg-indigo-50 hover:border-indigo-100 hover:text-indigo-600 transition-all active:scale-95"
          >
            Return to Dashboard
          </button>
        </div>

        {/* Dynamic Tree Visualization */}
        <OrgTree 
          users={users} 
          onUpdateUsers={setUsers} 
          onEditUser={setEditingUser}
          onMoveUser={handleMoveUser}
        />
      </div>

      {editingUser && (
        <UserEditModal 
          user={editingUser}
          onSave={handleSaveUser}
          onDelete={handleDeleteUser}
          onClose={() => setEditingUser(null)}
        />
      )}

      {isAuditModalOpen && (
        <AuditLogModal 
          logs={auditLogs}
          onClose={() => setIsAuditModalOpen(false)}
        />
      )}

      <div className="p-4 px-10 flex justify-between items-center text-[8px] font-normal text-slate-300 bg-white border-t border-slate-50">
        <div className="flex items-center gap-1.5">
          <div className="w-1.5 h-1.5 rounded-full bg-indigo-400 animate-pulse"></div>
          Authority Protocol v2.1 Active
        </div>
        <div>© 2025 AGYNTSYNC CONTROL CORE</div>
      </div>
    </div>
  );
};
