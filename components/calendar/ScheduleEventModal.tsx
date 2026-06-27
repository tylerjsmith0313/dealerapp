import React, { useState, useEffect } from 'react';
import { ContactSelector } from './ContactSelector';
import { supabase } from '../../lib/supabase';
import { Mail, ShieldCheck, Sparkles, AlertCircle } from 'lucide-react';

interface ScheduleEventModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialDate?: Date;
}

export const ScheduleEventModal: React.FC<ScheduleEventModalProps> = ({ isOpen, onClose, initialDate }) => {
  const [title, setTitle] = useState('');
  const [type, setType] = useState('Meeting');
  const [duration, setDuration] = useState('30 min');
  const [dateTime, setDateTime] = useState('');
  const [location, setLocation] = useState('');
  const [notes, setNotes] = useState('');
  const [selectedContacts, setSelectedContacts] = useState<string[]>([]);
  const [sendInvite, setSendInvite] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [profile, setProfile] = useState<any>(null);
  const [notification, setNotification] = useState<{ type: 'success' | 'refetching' | 'error', message: string } | null>(null);

  useEffect(() => {
    if (isOpen) {
      const baseDate = initialDate || new Date();
      // Format as YYYY-MM-DDTHH:mm
      const year = baseDate.getFullYear();
      const month = String(baseDate.getMonth() + 1).padStart(2, '0');
      const day = String(baseDate.getDate()).padStart(2, '0');
      const hours = String(baseDate.getHours()).padStart(2, '0');
      const minutes = String(baseDate.getMinutes()).padStart(2, '0');
      setDateTime(`${year}-${month}-${day}T${hours}:${minutes}`);
      setNotification(null);
    }
  }, [isOpen, initialDate]);

  useEffect(() => {
    const getProfile = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        const { data } = await supabase
          .from('user_profiles')
          .select('*')
          .eq('id', user.id)
          .single();
        setProfile(data);
      }
    };
    getProfile();
  }, []);

  if (!isOpen) return null;

  const handleCreate = async () => {
    if (!title || !dateTime) return;
    
    setIsSubmitting(true);
    setNotification(null);
    try {
      const start = new Date(dateTime);
      const durMinutes = parseInt(duration.split(' ')[0]);
      const end = new Date(start.getTime() + durMinutes * 60000);

      // 1. Fetch contact details from Supabase to "pull the data into the event"
      let fetchedContactsData: any[] = [];
      if (selectedContacts.length > 0) {
        const { data: contactsFromDb } = await supabase
          .from('contacts')
          .select('*')
          .in('id', selectedContacts);

        if (contactsFromDb && contactsFromDb.length > 0) {
          fetchedContactsData = contactsFromDb;
        } else {
          // Fallback static demo contacts
          const SEED_CONTACTS = [
            { id: 'c_fallback_1', name: 'PATRICK THORNE', first_name: 'PATRICK', last_name: 'THORNE', email: 'patrick@thorne.ai', company: 'Thorne Neural Network', phone: '+1 (555) 723-0199', initials: 'PT' },
            { id: 'c_fallback_2', name: 'JANE SMITH', first_name: 'JANE', last_name: 'SMITH', email: 'jane.smith0313@gmail.com', company: 'Synapse Core', phone: '+1 (555) 883-9912', initials: 'JS' },
            { id: 'c_fallback_3', name: 'ROBERT BROWN', first_name: 'ROBERT', last_name: 'BROWN', email: 'robert@browncreative.co', company: 'Digital Agency', phone: '+1 (555) 441-2831', initials: 'RB' },
            { id: 'c_fallback_4', name: 'ALICE JOHNSON', first_name: 'ALICE', last_name: 'JOHNSON', email: 'alice.johnson@enterprises.com', company: 'Partner Ecosystem', phone: '+1 (555) 303-4900', initials: 'AJ' },
          ];
          fetchedContactsData = SEED_CONTACTS.filter(c => selectedContacts.includes(c.id));
        }
      }

      // Format custom string summarizing attached Thorne network nodes to append to description
      let pulledDetails = '';
      if (fetchedContactsData.length > 0) {
        pulledDetails += `\n\n=== THORNE NEURAL NETWORK CONTACT ATTACHMENT ===`;
        fetchedContactsData.forEach(c => {
          const name = `${c.first_name || ''} ${c.last_name || ''}`.trim() || c.name || 'UNKNOWN';
          pulledDetails += `\n- Name: ${name}`;
          pulledDetails += `\n  Email: ${c.email || 'N/A'}`;
          if (c.company) pulledDetails += `\n  Company: ${c.company}`;
          if (c.phone) pulledDetails += `\n  Phone: ${c.phone}`;
        });
      }

      const finalDescription = notes + pulledDetails;

      const newEvent = {
        id: `event_${Date.now()}`,
        tenant_id: profile?.tenant_id || '00000000-0000-0000-0000-000000000000',
        user_id: profile?.id || null,
        summary: `${type}: ${title}`,
        description: finalDescription,
        location: location || 'Virtual Synapse Node',
        start_time: start.toISOString(),
        end_time: end.toISOString(),
        metadata: {
          activity_type: type,
          is_manual: true,
          attached_contacts: fetchedContactsData.map(c => ({
            id: c.id,
            email: c.email,
            name: `${c.first_name || ''} ${c.last_name || ''}`.trim() || c.name
          })),
          invite_sent: sendInvite
        }
      };

      let databaseSaved = false;

      if (supabase && profile) {
        try {
          const { error } = await supabase
            .from('calendar_events')
            .insert([newEvent]);
          
          if (!error) {
            databaseSaved = true;
          } else {
            console.warn("Supabase calendar insert failed:", error);
          }
        } catch (e) {
          console.warn("Network error during calendar insert:", e);
        }
      }

      if (!databaseSaved) {
        console.log("Saving calendar event to local storage...");
        const localData = localStorage.getItem('flourish_calendar_events');
        const parsed = localData ? JSON.parse(localData) : [];
        const updated = [newEvent, ...parsed];
        localStorage.setItem('flourish_calendar_events', JSON.stringify(updated));
      }

      // 2. Generate and Send Calendar ICS Invite via Mailgun if indicated
      if (sendInvite && fetchedContactsData.length > 0) {
        setNotification({ type: 'refetching', message: 'Generating .ics calendar packet and communicating via Mailgun...' });
        
        const formatICSDate = (d: Date) => {
          return d.toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
        };

        const uid = `event_uid_${Date.now()}@agyantsync.ai`;
        const dtstamp = formatICSDate(new Date());
        const dtstart = formatICSDate(start);
        const dtend = formatICSDate(end);
        
        let attendeesString = '';
        fetchedContactsData.forEach(c => {
          const name = `${c.first_name || ''} ${c.last_name || ''}`.trim() || c.name || 'Attendee';
          if (c.email) {
            attendeesString += `ATTENDEE;CUTYPE=INDIVIDUAL;ROLE=REQ-PARTICIPANT;PARTSTAT=NEEDS-ACTION;RSVP=TRUE;CN=${name}:mailto:${c.email}\r\n`;
          }
        });

        const organizerName = profile?.display_name || profile?.email || 'AgyntSync Team';
        const organizerEmail = profile?.email || 'scheduler@agyantsync.ai';

        const icsContent = [
          'BEGIN:VCALENDAR',
          'VERSION:2.0',
          'PRODID:-//AgyntSync//Scheduler//EN',
          'CALSCALE:GREGORIAN',
          'METHOD:REQUEST',
          'BEGIN:VEVENT',
          `UID:${uid}`,
          `DTSTAMP:${dtstamp}`,
          `DTSTART:${dtstart}`,
          `DTEND:${dtend}`,
          `SUMMARY:${type}: ${title}`,
          `DESCRIPTION:${notes.replace(/\ng/, '\\n')}`,
          `LOCATION:${location || 'Virtual Thorne Node'}`,
          `ORGANIZER;CN=${organizerName}:mailto:${organizerEmail}`,
          attendeesString.trim(),
          'END:VEVENT',
          'END:VCALENDAR'
        ].filter(Boolean).join('\r\n');

        // Loop and send message via edge module
        for (const contact of fetchedContactsData) {
          if (contact.email) {
            const contactName = `${contact.first_name || ''} ${contact.last_name || ''}`.trim() || contact.name || 'Thorne Node';
            const emailSubject = `Invitation: ${type}: ${title}`;
            const emailBody = `
              <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; padding: 24px; border: 1px solid #edf2f7; border-radius: 20px; background-color: #ffffff; box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.05);">
                <div style="background-color: #4f46e5; padding: 20px; border-radius: 12px; text-align: center; color: #ffffff;">
                  <h1 style="margin: 0; font-size: 20px; font-weight: 900; text-transform: uppercase; letter-spacing: 0.1em;">AgyntSync Invitation Packet</h1>
                </div>
                <div style="padding: 24px 0;">
                  <p style="font-size: 15px; font-weight: bold; color: #1a202c;">Greetings ${contactName},</p>
                  <p style="font-size: 14px; line-height: 1.6; color: #4a5568;">
                    You have been invited to an automation synchronization event by <strong>${profile?.email || 'AgyntSync User'}</strong> via the Thorne neural platform.
                  </p>
                  <table style="width: 100%; border-collapse: collapse; margin-top: 16px; margin-bottom: 24px;">
                    <tr style="border-bottom: 1px solid #edf2f7;">
                      <td style="padding: 10px 0; font-size: 11px; font-weight: 800; color: #a0aec0; text-transform: uppercase;">AgyntSync Action</td>
                      <td style="padding: 10px 0; font-size: 14px; font-weight: bold; color: #2d3748;">${type}: ${title}</td>
                    </tr>
                    <tr style="border-bottom: 1px solid #edf2f7;">
                      <td style="padding: 10px 0; font-size: 11px; font-weight: 800; color: #a0aec0; text-transform: uppercase;">Duration</td>
                      <td style="padding: 10px 0; font-size: 14px; font-weight: bold; color: #2d3748;">${duration}</td>
                    </tr>
                    <tr style="border-bottom: 1px solid #edf2f7;">
                      <td style="padding: 10px 0; font-size: 11px; font-weight: 800; color: #a0aec0; text-transform: uppercase;">Time</td>
                      <td style="padding: 10px 0; font-size: 14px; font-weight: bold; color: #2d3748;">${new Date(dateTime).toLocaleString()}</td>
                    </tr>
                    <tr style="border-bottom: 1px solid #edf2f7;">
                      <td style="padding: 10px 0; font-size: 11px; font-weight: 800; color: #a0aec0; text-transform: uppercase;">Location</td>
                      <td style="padding: 10px 0; font-size: 14px; font-weight: bold; color: #2d3748;">${location || 'Virtual Thorne Neural Hub'}</td>
                    </tr>
                  </table>
                  
                  <div style="font-size: 13px; line-height: 1.6; color: #4a5568; background-color: #f7fafc; padding: 16px; border-radius: 8px; margin-bottom: 24px;">
                    <strong style="text-transform: uppercase; font-size: 10px; tracking: 0.1em; color: #718096;">Outbound Memo:</strong><br/>
                    ${notes || 'No description notes attached.'}
                  </div>
                  
                  <p style="font-size: 13px; color: #536dfe;">
                    ℹ️ Attached you can access the standard <strong>invite.ics</strong> file. Import or tap it to synchronise this appointment into Google Calendar, Outlook, or Apple Calendar instantly.
                  </p>
                </div>
                <div style="border-top: 1px solid #edf2f7; padding-top: 16px; font-size: 11px; text-align: center; color: #a0aec0;">
                  Sent autonomously via Mailgun and the Thorne relationship matrix.
                </div>
              </div>
            `;

            const { error: invokeErr } = await supabase.functions.invoke('mailgun-outbound', {
              body: {
                to: contact.email,
                subject: emailSubject,
                body: emailBody,
                contact_id: contact.id.startsWith('c_fallback_') ? null : contact.id,
                tenant_id: profile?.tenant_id,
                user_id: profile?.id,
                ics_content: icsContent,
                ics_filename: `${title.replace(/\s+/g, '_')}_invite.ics`
              }
            });

            if (invokeErr) {
              console.warn("Mailgun edge transmission details:", invokeErr);
            }
          }
        }
      }

      setNotification({ type: 'success', message: 'Task successfully scheduled and dispatched!' });
      setTimeout(() => {
        onClose();
      }, 1500);
      
    } catch (err: any) {
      console.error('Failed to schedule event:', err);
      setNotification({ type: 'error', message: err.message || 'An error occurred during creation.' });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[250] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-md animate-in fade-in duration-300" onClick={onClose} />
      
      <div className="relative bg-white rounded-[42px] shadow-2xl w-full max-w-xl overflow-hidden animate-in zoom-in-95 duration-500 border border-white">
        {/* Header */}
        <div className="p-8 pb-6 border-b border-slate-50 flex justify-between items-center bg-slate-50/20">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-indigo-600 rounded-2xl flex items-center justify-center text-white shadow-lg shadow-indigo-100">
               <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-6 h-6">
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
              </svg>
            </div>
            <div>
              <h2 className="text-xl font-black text-slate-900 tracking-tighter uppercase leading-none">AgyntSync Scheduler</h2>
              <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest mt-1">Manual node placement & alerts</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 bg-white hover:bg-slate-50 border border-slate-100 rounded-xl text-slate-300 hover:text-slate-500 transition-all">
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={3} stroke="currentColor" className="w-5 h-5">
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Info/Warning alert banner */}
        {notification && (
          <div className={`px-8 py-3 flex items-center gap-3 border-b text-[11px] font-bold uppercase tracking-wider ${
            notification.type === 'success' ? 'bg-emerald-50 border-emerald-100 text-emerald-800' :
            notification.type === 'error' ? 'bg-rose-50 border-rose-100 text-rose-800' :
            'bg-amber-50 border-amber-100 text-amber-800'
          }`}>
            {notification.type === 'error' ? <AlertCircle className="w-4 h-4 shrink-0" /> : <Sparkles className="w-4 h-4 shrink-0 animate-spin" />}
            <span>{notification.message}</span>
          </div>
        )}

        <div className="p-8 space-y-6 max-h-[64vh] overflow-y-auto custom-scrollbar-thin">
          {/* Title */}
          <div>
            <label className="block text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-2 ml-1">Title</label>
            <input 
              type="text"
              placeholder="E.g., Outbound sync follow up"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full px-5 py-3 border border-slate-200 rounded-xl text-[12px] font-bold text-slate-700 focus:outline-none focus:ring-4 focus:ring-indigo-500/5 transition-all"
            />
          </div>

          {/* Type & Duration Row */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-2 ml-1">Activity Type</label>
              <select 
                value={type}
                onChange={(e) => setType(e.target.value)}
                className="w-full px-5 py-3 border border-slate-200 rounded-xl text-[12px] font-bold text-slate-700 focus:outline-none focus:ring-4 focus:ring-indigo-500/5 bg-white appearance-none"
              >
                {/* Standard and agyntsync nodes available as type options */}
                <option>Meeting</option>
                <option>Call</option>
                <option>Email</option>
                <option>Appointment</option>
                <option>Received Referral</option>
                <option>Unsubscribe Alert</option>
                <option>Send Case Study</option>
                <option>Reasoning Engine Task</option>
                <option>Send Mailer</option>
                <option>Follow-up</option>
              </select>
            </div>
            <div>
              <label className="block text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-2 ml-1">Duration</label>
              <select 
                value={duration}
                onChange={(e) => setDuration(e.target.value)}
                className="w-full px-5 py-3 border border-slate-200 rounded-xl text-[12px] font-bold text-slate-700 focus:outline-none focus:ring-4 focus:ring-indigo-500/5 bg-white appearance-none"
              >
                <option>15 min</option>
                <option>30 min</option>
                <option>45 min</option>
                <option>60 min</option>
                <option>120 min</option>
              </select>
            </div>
          </div>

          {/* Date & Time */}
          <div>
            <label className="block text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-2 ml-1">Date & Time</label>
            <input 
              type="datetime-local"
              value={dateTime}
              onChange={(e) => setDateTime(e.target.value)}
              className="w-full px-5 py-3 border border-slate-200 rounded-xl text-[12px] font-bold text-slate-700 focus:outline-none focus:ring-4 focus:ring-indigo-500/5 transition-all"
            />
          </div>

          {/* Location */}
          <div>
            <label className="block text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-2 ml-1">Location</label>
            <input 
              type="text"
              placeholder="Conference link or physical node"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              className="w-full px-5 py-3 border border-slate-200 rounded-xl text-[12px] font-bold text-slate-700 focus:outline-none focus:ring-4 focus:ring-indigo-500/5 transition-all"
            />
          </div>

          {/* Contacts Selector */}
          <ContactSelector 
            selectedIds={selectedContacts}
            onChange={setSelectedContacts}
          />

          {/* Send Invite trigger */}
          {selectedContacts.length > 0 && (
            <div className="p-5 bg-indigo-50/50 border border-indigo-100 rounded-3xl animate-in zoom-in-95 flex items-start gap-4">
              <div className="pt-0.5">
                <input 
                  type="checkbox"
                  id="send_invite_checkbox"
                  checked={sendInvite}
                  onChange={(e) => setSendInvite(e.target.checked)}
                  className="w-5 h-5 rounded-lg border-2 border-indigo-200 text-indigo-700 focus:ring-indigo-500/5 cursor-pointer"
                />
              </div>
              <div className="flex-1 text-left">
                <label htmlFor="send_invite_checkbox" className="block text-[12px] font-black text-indigo-950 uppercase tracking-wide cursor-pointer">
                  Send Calendar Invitation (.ics)
                </label>
                <p className="text-[10px] text-indigo-600 font-medium leading-relaxed mt-1">
                  When checked, this compiles a secure calendar attachment and sends an outbound invitation containing an `.ics` template via Supabase directly to Mailgun.
                </p>
              </div>
            </div>
          )}

          {/* Notes */}
          <div>
            <label className="block text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-2 ml-1">Memo / Description</label>
            <textarea 
              placeholder="Additional information details..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full h-24 px-5 py-3 border border-slate-200 rounded-2xl text-[12px] font-bold text-slate-700 focus:outline-none focus:ring-4 focus:ring-indigo-500/5 transition-all resize-none custom-scrollbar"
            />
          </div>
        </div>

        {/* Actions */}
        <div className="p-8 pt-6 border-t border-slate-50 flex justify-end gap-3 bg-slate-50/10">
          <button type="button" onClick={onClose} className="px-6 py-3 text-[11px] font-black text-slate-400 uppercase tracking-[0.2em] hover:text-slate-600 transition-colors">
            Cancel
          </button>
          <button 
            type="button"
            onClick={handleCreate}
            disabled={isSubmitting || !title}
            className="px-10 py-3 bg-slate-900 text-white rounded-xl text-[11px] font-black uppercase tracking-widest hover:bg-black transition-all active:scale-95 shadow-lg shadow-slate-200 disabled:opacity-50"
          >
            {isSubmitting ? 'Scheduling...' : 'Create'}
          </button>
        </div>
      </div>
    </div>
  );
};
