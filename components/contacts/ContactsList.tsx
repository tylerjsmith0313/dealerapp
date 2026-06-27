
import React from 'react';
import { ContactItem } from './ContactItem';

interface Contact {
  id: string;
  initials: string;
  name: string;
  email: string;
  company: string;
  date: string;
  raw: any;
}

interface ContactsListProps {
  contacts: Contact[];
  searchQuery: string;
  onSearchChange: (query: string) => void;
  onSelectContact: (contact: Contact, tab?: string) => void;
  selectedIds?: string[];
  onToggleSelect?: (id: string) => void;
}

export const ContactsList: React.FC<ContactsListProps> = ({ 
  contacts, 
  searchQuery, 
  onSearchChange, 
  onSelectContact,
  selectedIds = [],
  onToggleSelect
}) => {
  return (
    <div className="mt-4">
      <div className="flex justify-between items-center mb-6 sticky top-0 bg-white/90 py-4 backdrop-blur-md z-10 border-b border-transparent">
        <h3 className="text-[11px] font-normal text-black">List of Added Contacts</h3>
        <div className="relative group">
          <div className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-indigo-500 transition-colors">
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={3} stroke="currentColor" className="w-3.5 h-3.5">
              <path strokeLinecap="round" strokeLinejoin="round" d="m21 21-5.197-5.197m0 0A7.5 7.5 0 1 0 5.196 5.196a7.5 7.5 0 0 0 10.607 10.607Z" />
            </svg>
          </div>
          <input 
            type="text" 
            placeholder="FILTER LIST..." 
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            className="pl-10 pr-5 py-2.5 border border-slate-200 rounded-full text-[10px] font-normal text-black focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 bg-slate-50/50 w-56 transition-all focus:w-72 shadow-sm"
          />
        </div>
      </div>

      <div className="space-y-3 pb-8">
        {contacts.length > 0 ? (
          contacts.map((contact, idx) => (
            <div 
              key={idx} 
              className="animate-in fade-in slide-in-from-top-1 duration-300 cursor-pointer" 
              style={{ animationDelay: `${idx * 50}ms` }}
              onClick={() => onSelectContact(contact)}
            >
              <ContactItem 
                {...contact} 
                onSendEmail={() => onSelectContact(contact, 'CONVERSATIONS')}
                isSelected={selectedIds.includes(contact.id)}
                onSelect={() => onToggleSelect?.(contact.id)}
              />
            </div>
          ))
        ) : (
          <div className="py-20 text-center">
            <div className="text-slate-200 mb-2">
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1} stroke="currentColor" className="w-16 h-16 mx-auto">
                <path strokeLinecap="round" strokeLinejoin="round" d="M15 19.128a9.38 9.38 0 0 0 2.625.372 9.337 9.337 0 0 0 4.121-.952 4.125 4.125 0 0 0-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 0 1 8.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0 1 11.964-3.07M12 6.375a3.375 3.375 0 1 1-6.75 0 3.375 3.375 0 0 1 6.75 0Zm8.25 2.25a2.625 2.625 0 1 1-5.25 0 2.625 2.625 0 0 1 5.25 0Z" />
              </svg>
            </div>
            <p className="text-[10px] font-normal text-slate-300">No matching contacts found</p>
          </div>
        )}
      </div>
    </div>
  );
};
