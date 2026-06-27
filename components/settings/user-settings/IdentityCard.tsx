
import React from 'react';
import { InputField } from './InputField';
import { CollapsibleContainer } from '../../CollapsibleContainer';

interface IdentityCardProps {
  firstName: string;
  lastName: string;
  email: string;
  onUpdate: (field: string, value: string) => void;
}

const UserIcon = () => <svg fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M15.75 6a3.75 3.75 0 1 1-7.5 0 3.75 3.75 0 0 1 7.5 0ZM4.501 20.118a7.5 7.5 0 0 1 14.998 0A17.933 17.933 0 0 1 12 21.75c-2.676 0-5.216-.584-7.499-1.632Z" /></svg>;
const MailIcon = () => <svg fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M21.75 6.75v10.5a2.25 2.25 0 0 1-2.25 2.25h-15a2.25 2.25 0 0 1-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0 0 19.5 4.5h-15a2.25 2.25 0 0 0-2.25 2.25m19.5 0v.243a2.25 2.25 0 0 1-1.07 1.916l-7.5 4.615a2.25 2.25 0 0 1-2.36 0L3.32 8.91a2.25 2.25 0 0 1-1.07-1.916V6.75" /></svg>;

export const IdentityCard: React.FC<IdentityCardProps> = ({ firstName, lastName, email, onUpdate }) => (
  <CollapsibleContainer 
    title="Personal Identification" 
    subtitle="Core Identity Parameters"
  >
    <div className="space-y-8 py-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <InputField 
          label="First Name" 
          placeholder="Enter first name" 
          value={firstName}
          onChange={(v) => onUpdate('first_name', v)}
          icon={<UserIcon />} 
        />
        <InputField 
          label="Last Name" 
          placeholder="Enter last name" 
          value={lastName}
          onChange={(v) => onUpdate('last_name', v)}
          icon={<UserIcon />} 
        />
      </div>
      <InputField 
        label="Email Address" 
        value={email}
        placeholder="Enter email address"
        onChange={(v) => onUpdate('email', v)}
        icon={<MailIcon />} 
        type="email" 
      />
    </div>
  </CollapsibleContainer>
);
