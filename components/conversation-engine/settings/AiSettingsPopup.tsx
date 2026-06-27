import React, { useState } from 'react';
import { SettingsHeader } from './SettingsHeader';
import { DirectionsField } from './DirectionsField';
import { ProfileAccessToggle } from './ProfileAccessToggle';
import { AutoEngageToggle } from './AutoEngageToggle';
import { ConversationFlowBar } from './ConversationFlowBar';
import { SettingsActions } from './SettingsActions';

interface AiSettingsPopupProps {
  onClose: () => void;
  contactName: string;
}

export const AiSettingsPopup: React.FC<AiSettingsPopupProps> = ({ onClose, contactName }) => {
  const [directions, setDirections] = useState('');
  const [profileAccess, setProfileAccess] = useState(true);
  const [autoEngage, setAutoEngage] = useState(false);

  const handleApply = () => {
    // Implement logic application here
    onClose();
  };

  return (
    <div className="fixed inset-0 z-[110] flex items-center justify-center p-4">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-slate-900/60 backdrop-blur-md animate-in fade-in duration-300"
        onClick={onClose}
      />
      
      {/* Settings Modal */}
      <div className="relative bg-white rounded-[42px] shadow-2xl w-full max-w-md overflow-hidden animate-in zoom-in-95 slide-in-from-bottom-4 duration-500 border border-slate-100">
        <SettingsHeader contactName={contactName} onClose={onClose} />

        <div className="p-8 space-y-8">
          {/* Automation Instructions Section */}
          <section className="space-y-8">
            <h3 className="text-[10px] font-black text-slate-300 uppercase tracking-[0.3em]">Automation Instructions</h3>
            
            <DirectionsField 
              value={directions} 
              onChange={setDirections} 
            />

            <div className="space-y-4">
              <ProfileAccessToggle 
                isActive={profileAccess} 
                onToggle={() => setProfileAccess(!profileAccess)} 
              />
              
              <AutoEngageToggle 
                isActive={autoEngage} 
                onToggle={() => setAutoEngage(!autoEngage)} 
              />
            </div>
          </section>

          {/* Flow Analysis Section */}
          <ConversationFlowBar percentage={85} />
        </div>

        <SettingsActions 
          onCancel={onClose} 
          onApply={handleApply} 
        />
      </div>
    </div>
  );
};