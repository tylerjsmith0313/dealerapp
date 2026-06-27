import React, { useState, useEffect, useRef } from 'react';
import { supabase } from './lib/supabase';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  MessageSquare, RefreshCw, ChevronRight, Search, Trash2, 
  Send, User, X, Filter, Sparkles, CheckSquare, Plus,
  ShieldCheck, AlertCircle, Phone, Mail, Building,
  Ban, Share2, Paperclip, Mic, Download, FileText, 
  FolderOpen, Play, Pause, DollarSign, Calendar, Briefcase, 
  File, Image, Video, Volume2, Check, CheckCircle2
} from 'lucide-react';
import { useApp } from './App';

// Type declarations corresponding to outstanding features
interface Contact {
  id: string;
  first_name: string;
  last_name: string;
  email: string | null;
  phone: string | null;
  company: string | null;
  job_title: string | null;
  initials?: string;
}

interface Connection {
  id: string;
  contactId: string;
  status: 'CONNECTED' | 'PENDING' | 'BLOCKED';
  exchangedContactInfo?: {
    dealer?: { dealershipName: string; email: string; phone: string; contactTitle: string };
    creator?: { name: string; email: string; phone: string; specialty: string };
  };
}

interface ChatMessage {
  id: string;
  contact_id: string;
  user_id?: string | null;
  channel: string;
  direction: 'INBOUND' | 'OUTBOUND';
  subject?: string | null;
  body: string;
  created_at: string;
  attachment?: {
    type: 'image' | 'video' | 'audio' | 'document';
    name: string;
    url: string;
    size?: string;
  };
  request?: {
    id: string;
    type: 'payment' | 'meeting' | 'asset' | 'brand_kit';
    title: string;
    description: string;
    amount?: string;
    dateTime?: string;
    status: 'PENDING' | 'ACCEPTED' | 'DECLINED' | 'COMPLETED';
    submittals?: string[]; // files or kit details uploaded
  };
}

interface ChatInboxProps {
  onClose: () => void;
  isFloating?: boolean;
}

export const ChatInbox: React.FC<ChatInboxProps> = ({ onClose, isFloating = false }) => {
  const { tenantId, userProfile } = useApp();
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [loadingContacts, setLoadingContacts] = useState(true);
  const [selectedContact, setSelectedContact] = useState<Contact | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [loadingMessages, setLoadingMessages] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [newMessageText, setNewMessageText] = useState('');
  const [isSending, setIsSending] = useState(false);
  
  // Floating support tabs: 'contacts' | 'chat'
  const [activeFloatingTab, setActiveFloatingTab] = useState<'contacts' | 'chat'>('contacts');

  // Connection state from localStorage
  const [connections, setConnections] = useState<Connection[]>([]);
  
  // Simulation states
  const [isTyping, setIsTyping] = useState(false);
  const [forwardingMessage, setForwardingMessage] = useState<ChatMessage | null>(null);
  const [showForwardOverlay, setShowForwardOverlay] = useState(false);

  // Sound Recorder Simulator state
  const [isRecording, setIsRecording] = useState(false);
  const [recordingSeconds, setRecordingSeconds] = useState(0);
  const recordTimerRef = useRef<NodeJS.Timeout | null>(null);

  // File upload state placeholder
  const [attachedFile, setAttachedFile] = useState<{
    type: 'image' | 'video' | 'audio' | 'document';
    name: string;
    url: string;
    size: string;
  } | null>(null);

  // Request Section drawer state
  const [showRequestDrawer, setShowRequestDrawer] = useState(false);
  const [requestMeta, setRequestMeta] = useState<{
    type: 'payment' | 'meeting' | 'asset' | 'brand_kit';
    amount?: string;
    dateTime?: string;
    description: string;
    title: string;
  }>({
    type: 'payment',
    amount: '',
    dateTime: '',
    description: '',
    title: ''
  });

  const fileInputRef = useRef<HTMLInputElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Initialize and load connections from localStorage
  // Seeding connection state if not exists
  useEffect(() => {
    const savedConnections = localStorage.getItem('flourish_connections');
    if (!savedConnections) {
      const initialSeed: Connection[] = [
        {
          id: 'conn_1',
          contactId: 'c_fallback_1', // Brandon Miller
          status: 'CONNECTED',
          exchangedContactInfo: {
            dealer: { dealershipName: 'BMW of Austin', email: 'b.miller@bmwofaustin.com', phone: '512-555-0192', contactTitle: 'General Manager' },
            creator: { name: 'Alex Rivera', email: 'alex@riverafilm.co', phone: '512-555-4420', specialty: 'Automotive Cinema Specialist' }
          }
        },
        {
          id: 'conn_2',
          contactId: 'c_fallback_2', // Francesca Luchese
          status: 'PENDING', // Invitation waiting to be accepted by user inside Chat Inbox!
          exchangedContactInfo: {
            dealer: { dealershipName: 'Ferrari North Austin', email: 'francesca@ferrari-austin.com', phone: '512-555-8831', contactTitle: 'Marketing Director' },
            creator: { name: 'Alex Rivera', email: 'alex@riverafilm.co', phone: '512-555-4420', specialty: 'Automotive Cinema Specialist' }
          }
        },
        {
          id: 'conn_3',
          contactId: 'c_fallback_3', // Richard Hennessey
          status: 'BLOCKED' // Seeding initially blocked so they can see block option or unblock!
        }
      ];
      localStorage.setItem('flourish_connections', JSON.stringify(initialSeed));
      setConnections(initialSeed);
    } else {
      setConnections(JSON.parse(savedConnections));
    }
  }, []);

  // Sync state functions
  const updateConnectionsInStorage = (updated: Connection[]) => {
    localStorage.setItem('flourish_connections', JSON.stringify(updated));
    setConnections(updated);
  };

  // Auto scroll to bottom
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping]);

  // Fetch contacts from Supabase
  const fetchContacts = async () => {
    setLoadingContacts(true);
    try {
      let fetchedContacts: Contact[] = [];
      if (supabase) {
        const { data, error } = await supabase
          .from('contacts')
          .select('id, first_name, last_name, email, phone, company, job_title')
          .eq('tenant_id', tenantId)
          .order('first_name', { ascending: true });

        if (!error && data && data.length > 0) {
          fetchedContacts = data.map(c => ({
            ...c,
            initials: `${c.first_name?.[0] || ''}${c.last_name?.[0] || ''}`.toUpperCase() || '??'
          }));
        }
      }

      // Fallback: If no contacts in Supabase or failed, provide high-quality default test contacts
      if (fetchedContacts.length === 0) {
        fetchedContacts = [
          {
            id: 'c_fallback_1',
            first_name: 'Brandon',
            last_name: 'Miller',
            email: 'b.miller@bmwofaustin.com',
            phone: '512-555-0192',
            company: 'BMW of Austin',
            job_title: 'Marketing General Manager',
            initials: 'BM'
          },
          {
            id: 'c_fallback_2',
            first_name: 'Francesca',
            last_name: 'Luchese',
            email: 'francesca@ferrari-austin.com',
            phone: '512-555-8831',
            company: 'Ferrari North Austin',
            job_title: 'Marketing Director',
            initials: 'FL'
          },
          {
            id: 'c_fallback_3',
            first_name: 'Richard',
            last_name: 'Hennessey',
            email: 'media@hennessey.com',
            phone: '713-555-0144',
            company: 'Hennessey Performance',
            job_title: 'CEO & Founder',
            initials: 'RH'
          }
        ];
      }

      setContacts(fetchedContacts);
      
      // Auto select first connected contact
      const connectedIds = connections.filter(conn => conn.status === 'CONNECTED').map(c => c.contactId);
      const initiallySelected = fetchedContacts.find(c => connectedIds.includes(c.id));
      if (initiallySelected && !selectedContact && !isFloating) {
        setSelectedContact(initiallySelected);
      }
    } catch (err) {
      console.error('Error fetching contacts for chat:', err);
    } finally {
      setLoadingContacts(false);
    }
  };

  useEffect(() => {
    fetchContacts();
  }, [tenantId, connections]);

  // Fetch messages from Supabase or LocalStorage
  const fetchMessages = async (contactId: string) => {
    setLoadingMessages(true);
    setMessages([]);
    try {
      const isFallback = contactId.startsWith('c_fallback_');

      if (isFallback) {
        // Fallback seed messages loaded
        const seedMessages: ChatMessage[] = [
          {
            id: `seed_1_${contactId}`,
            contact_id: contactId,
            channel: 'SMS',
            direction: 'INBOUND',
            body: `Hi! Our partnership is extremely vital for this quarter. I saw your updated video portfolio on Flourish and wanted to sync up. Let's exchange parameters.`,
            created_at: new Date(Date.now() - 3600000 * 24).toISOString()
          },
          {
            id: `seed_2_${contactId}`,
            contact_id: contactId,
            channel: 'SMS',
            direction: 'OUTBOUND',
            body: `Absolutely! I specialize in UHD dealership media capturing and drone track recordings. Let's establish connection vectors and exchange details.`,
            created_at: new Date(Date.now() - 3600000 * 20).toISOString()
          }
        ];
        
        // Retrieve any additional saved messages for fallback contacts from localStorage
        const localSaved = localStorage.getItem(`chat_fallback_${contactId}`);
        if (localSaved) {
          const parsed = JSON.parse(localSaved);
          setMessages([...seedMessages, ...parsed]);
        } else {
          setMessages(seedMessages);
        }
      } else {
        if (supabase) {
          const { data, error } = await supabase
            .from('communications')
            .select('*')
            .eq('contact_id', contactId)
            .order('created_at', { ascending: true });

          if (!error && data) {
            setMessages(data.map(m => ({
              id: m.id,
              contact_id: m.contact_id,
              user_id: m.user_id,
              channel: m.channel,
              direction: m.direction as 'INBOUND' | 'OUTBOUND',
              subject: m.subject,
              body: m.body,
              created_at: m.created_at
            })));
          }
        }
      }
    } catch (err) {
      console.error('Error fetching chat messages:', err);
    } finally {
      setLoadingMessages(false);
    }
  };

  useEffect(() => {
    if (selectedContact) {
      fetchMessages(selectedContact.id);
    }
  }, [selectedContact]);

  // Handle Real-Time database updates for communications
  useEffect(() => {
    if (!supabase || !selectedContact || selectedContact.id.startsWith('c_fallback_')) return;

    const commsChannel = supabase
      .channel('chat_realtime_communications_os')
      .on('postgres_changes', { 
        event: 'INSERT', 
        schema: 'public', 
        table: 'communications'
      }, (payload) => {
        const newComm = payload.new;
        if (newComm.contact_id === selectedContact.id) {
          setMessages((prev) => {
            if (prev.some(m => m.id === newComm.id)) return prev;
            return [...prev, {
              id: newComm.id,
              contact_id: newComm.contact_id,
              user_id: newComm.user_id,
              channel: newComm.channel,
              direction: newComm.direction as 'INBOUND' | 'OUTBOUND',
              subject: newComm.subject,
              body: newComm.body,
              created_at: newComm.created_at
            }];
          });
        }
      })
      .subscribe();

    return () => {
      supabase.removeChannel(commsChannel);
    };
  }, [selectedContact]);

  // Save fallback message array to localStorage
  const saveFallbackMessage = (contactId: string, msg: ChatMessage) => {
    const localSaved = localStorage.getItem(`chat_fallback_${contactId}`);
    const parsed = localSaved ? JSON.parse(localSaved) : [];
    const updated = [...parsed, msg];
    localStorage.setItem(`chat_fallback_${contactId}`, JSON.stringify(updated));
    setMessages(prev => [...prev, msg]);
  };

  // Sound Record Handler Simulation
  const handleToggleRecord = () => {
    if (isRecording) {
      // Stop recording
      if (recordTimerRef.current) clearInterval(recordTimerRef.current);
      setIsRecording(false);
      
      // Seed a simulated microphone audio recording file
      setAttachedFile({
        type: 'audio',
        name: `voice_memo_${new Date().toISOString().slice(11, 19).replace(/:/g, '-')}.mp3`,
        url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3', // sample fallback audio stream
        size: `${(recordingSeconds * 42).toFixed(1)} KB`
      });
      setRecordingSeconds(0);
    } else {
      // Start simulation recording
      setIsRecording(true);
      setRecordingSeconds(0);
      recordTimerRef.current = setInterval(() => {
        setRecordingSeconds(prev => prev + 1);
      }, 1000);
    }
  };

  // File Selector handler
  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    let mediaType: 'image' | 'video' | 'audio' | 'document' = 'document';
    if (file.type.startsWith('image/')) mediaType = 'image';
    else if (file.type.startsWith('video/')) mediaType = 'video';
    else if (file.type.startsWith('audio/')) mediaType = 'audio';

    const reader = new FileReader();
    reader.onload = (event) => {
      setAttachedFile({
        type: mediaType,
        name: file.name,
        url: event.target?.result as string || URL.createObjectURL(file),
        size: `${(file.size / 1024).toFixed(1)} KB`
      });
    };
    reader.readAsDataURL(file);
  };

  // Core Send communication message
  const handleSendMessage = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!newMessageText.trim() && !attachedFile) return;

    const textToSend = newMessageText.trim();
    const currentAttached = attachedFile;
    
    setNewMessageText('');
    setAttachedFile(null);
    setIsSending(true);

    try {
      const isFallback = selectedContact?.id?.startsWith('c_fallback_');

      const nextMsg: ChatMessage = {
        id: `msg_${Date.now()}`,
        contact_id: selectedContact!.id,
        channel: 'SMS',
        direction: 'OUTBOUND',
        body: textToSend,
        created_at: new Date().toISOString(),
        attachment: currentAttached ? {
          type: currentAttached.type,
          name: currentAttached.name,
          url: currentAttached.url,
          size: currentAttached.size
        } : undefined
      };

      if (isFallback) {
        saveFallbackMessage(selectedContact!.id, nextMsg);
        setIsSending(false);

        // Simulated intelligent typing auto-reply based on keywords
        setIsTyping(true);
        setTimeout(() => {
          setIsTyping(false);
          const replyText = getAutoReplyMessage(textToSend || `Shared media file: ${currentAttached?.name || 'Asset'}`, selectedContact!.first_name);
          const replyMsg: ChatMessage = {
            id: `reply_${Date.now()}`,
            contact_id: selectedContact!.id,
            channel: 'SMS',
            direction: 'INBOUND',
            body: replyText,
            created_at: new Date().toISOString()
          };
          saveFallbackMessage(selectedContact!.id, replyMsg);
        }, 1600);

      } else {
        // Real DB Insert
        const payload = {
          tenant_id: tenantId,
          contact_id: selectedContact?.id,
          user_id: userProfile?.id,
          channel: 'SMS',
          direction: 'OUTBOUND',
          subject: 'Direct OS Chat Message',
          body: textToSend || `Shared attachment: ${currentAttached?.name || 'FileAsset'}`
        };

        if (supabase) {
          const { data, error } = await supabase
            .from('communications')
            .insert([payload])
            .select()
            .single();

          if (error) throw error;
          
          setMessages(prev => [...prev, nextMsg]);
        }
        setIsSending(false);
      }
    } catch (err: any) {
      console.error('Failed to dispatch chat message:', err);
      setIsSending(false);
    }
  };

  // Delete message operation
  const handleDeleteMessage = (messageId: string) => {
    if (!selectedContact) return;
    const isFallback = selectedContact.id.startsWith('c_fallback_');

    if (isFallback) {
      const localSaved = localStorage.getItem(`chat_fallback_${selectedContact.id}`);
      if (localSaved) {
        const parsed = JSON.parse(localSaved) as ChatMessage[];
        const filtered = parsed.filter(m => m.id !== messageId);
        localStorage.setItem(`chat_fallback_${selectedContact.id}`, JSON.stringify(filtered));
      }
      setMessages(prev => prev.filter(m => m.id !== messageId));
    } else {
      setMessages(prev => prev.filter(m => m.id !== messageId));
    }
  };

  // Block selected contact
  const handleBlockContact = () => {
    if (!selectedContact) return;
    const currentConn = connections.find(c => c.contactId === selectedContact.id);
    
    let updatedConns: Connection[];
    if (currentConn) {
      updatedConns = connections.map(c => 
        c.contactId === selectedContact.id ? { ...c, status: 'BLOCKED' } : c
      );
    } else {
      updatedConns = [
        ...connections,
        {
          id: `conn_${Date.now()}`,
          contactId: selectedContact.id,
          status: 'BLOCKED'
        }
      ];
    }
    updateConnectionsInStorage(updatedConns);
    setSelectedContact(null);
  };

  // Accept pending inbound partner connection invite invite flow
  const handleAcceptConnectionInvite = (contact: Contact) => {
    const updatedConns = connections.map(conn => {
      if (conn.contactId === contact.id) {
        return {
          ...conn,
          status: 'CONNECTED' as const
        };
      }
      return conn;
    });

    updateConnectionsInStorage(updatedConns);

    // Automatically trigger system chat message exchanging contact info!
    const autoExMsg: ChatMessage = {
      id: `ex_${Date.now()}`,
      contact_id: contact.id,
      channel: 'SMS',
      direction: 'INBOUND',
      body: `🤝 Connection Link Verified! Contact Info Exchanged:

• contact Name: ${contact.first_name} ${contact.last_name}
• business: ${contact.company || 'Thorne Automotive Media Group'}
• position: ${contact.job_title || 'Lead Specialist'}
• email: ${contact.email || 'info@flourish.app'}
• phone: ${contact.phone || '(512) 555-4022'}
————————————————————————————————
This private messaging tunnel is now validated. Requests & payments enabled.`,
      created_at: new Date().toISOString()
    };
    saveFallbackMessage(contact.id, autoExMsg);
  };

  // Trigger outbound connection request to not-connected peers
  const handleSendConnectionRequest = (contactId: string) => {
    const freshConn: Connection = {
      id: `conn_${Date.now()}`,
      contactId,
      status: 'PENDING'
    };
    updateConnectionsInStorage([...connections, freshConn]);
  };

  // Forward message dispatcher
  const handleForwardMessage = (recipientId: string) => {
    if (!forwardingMessage) return;

    const forwardPayload: ChatMessage = {
      id: `fwd_${Date.now()}`,
      contact_id: recipientId,
      channel: 'SMS',
      direction: 'OUTBOUND',
      body: `[Forwarded Message]: ${forwardingMessage.body}`,
      created_at: new Date().toISOString(),
      attachment: forwardingMessage.attachment
    };

    const localSaved = localStorage.getItem(`chat_fallback_${recipientId}`);
    const parsed = localSaved ? JSON.parse(localSaved) : [];
    const updated = [...parsed, forwardPayload];
    localStorage.setItem(`chat_fallback_${recipientId}`, JSON.stringify(updated));

    setShowForwardOverlay(false);
    setForwardingMessage(null);

    // If forwarding to current view, sync viewport
    if (selectedContact?.id === recipientId) {
      setMessages(prev => [...prev, forwardPayload]);
    }
  };

  // Payment/Meeting/Asset Requests submission
  const handleSendRequest = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedContact) return;

    const requestObj: ChatMessage = {
      id: `msg_req_${Date.now()}`,
      contact_id: selectedContact.id,
      channel: 'SMS',
      direction: 'OUTBOUND',
      body: `Requested ${requestMeta.type.toUpperCase()}: ${requestMeta.title}`,
      created_at: new Date().toISOString(),
      request: {
        id: `req_${Date.now()}`,
        type: requestMeta.type,
        title: requestMeta.title,
        description: requestMeta.description,
        amount: requestMeta.amount || undefined,
        dateTime: requestMeta.dateTime || undefined,
        status: 'PENDING'
      }
    };

    saveFallbackMessage(selectedContact.id, requestObj);
    setShowRequestDrawer(false);
    setRequestMeta({ type: 'payment', amount: '', dateTime: '', description: '', title: '' });
  };

  // Update status of embedded interactive requests
  const handleUpdateRequestStatus = (msgId: string, status: 'ACCEPTED' | 'DECLINED' | 'COMPLETED', submittals?: string[]) => {
    if (!selectedContact) return;
    
    setMessages(prev => prev.map(m => {
      if (m.id === msgId && m.request) {
        return {
          ...m,
          request: {
            ...m.request,
            status,
            submittals: submittals || m.request.submittals
          }
        };
      }
      return m;
    }));

    // Update in localStorage
    const localSaved = localStorage.getItem(`chat_fallback_${selectedContact.id}`);
    if (localSaved) {
      const parsed = JSON.parse(localSaved) as ChatMessage[];
      const updated = parsed.map(m => {
        if (m.id === msgId && m.request) {
          return {
            ...m,
            request: { ...m.request, status, submittals: submittals || m.request.submittals }
          };
        }
        return m;
      });
      localStorage.setItem(`chat_fallback_${selectedContact.id}`, JSON.stringify(updated));
    }
  };

  // Simulated auto replier keywords
  const getAutoReplyMessage = (userMsg: string, name: string): string => {
    const text = userMsg.toLowerCase();
    if (text.includes('payment') || text.includes('request') || text.includes('$')) {
      return `Hey! Received the details. I will review outstanding line items and process matching payouts instantly. Thank you!`;
    }
    if (text.includes('kit') || text.includes('guide') || text.includes('brand')) {
      return `Awesome request! I just prepared our official black & white vector branding kits for your dealership hub. Sending package soon.`;
    }
    if (text.includes('meet') || text.includes('schedule') || text.includes('session')) {
      return `Sounds like a solid calendar slot. Accepted the meeting on my dashboard! We will finalize the dawn showroom b-roll timings.`;
    }
    return `That works perfectly for our media workflow. I'll load these parameters directly into the Thorne networks. Talk soon!`;
  };

  // Filter contacts strictly to connected ones based on connection settings
  const checkConnectionStatus = (contactId: string) => {
    const found = connections.find(c => c.contactId === contactId);
    return found ? found.status : 'NOT_CONNECTED';
  };

  const filteredMessageableContacts = contacts.filter(contact => {
    const status = checkConnectionStatus(contact.id);
    // Display only active CONNECTED contacts, but let's also show PENDING on a separate view 
    // or let them search all to connect! Let's display contacts that have any connection status,
    // but the main chat timeline is restricted unless CONNECTED.
    const fullName = `${contact.first_name} ${contact.last_name}`.toLowerCase();
    const company = (contact.company || '').toLowerCase();
    const search = searchTerm.toLowerCase();
    return fullName.includes(search) || company.includes(search);
  });

  return (
    <motion.div 
      initial={{ opacity: 0, y: isFloating ? 40 : 0 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: isFloating ? 40 : 0 }}
      className={isFloating 
        ? "fixed bottom-24 right-6 w-[430px] max-w-[calc(100vw-2rem)] h-[620px] max-h-[82vh] z-[99000] flex flex-col overflow-hidden bg-white border border-black rounded-none shadow-none"
        : "fixed inset-0 z-50 flex items-center justify-center p-0 md:p-8 bg-black/60 backdrop-blur-none"
      }
    >
      <div className={isFloating 
        ? "w-full h-full flex flex-col bg-white relative" 
        : "bg-white w-full max-w-6xl h-full md:h-[85vh] overflow-hidden flex flex-col border border-black relative rounded-none shadow-none"
      }>
        
        {/* MONOCHROME GLASS HEADER BAR (No colors, pure minimalist black text card) */}
        <div className="h-14 bg-white border-b border-black flex items-center justify-between px-6 shrink-0">
          <div className="flex items-center gap-3">
            <MessageSquare className="w-4 h-4 text-black" />
            <span className="text-[11px] font-black uppercase tracking-[0.2em] font-mono text-black">
              {isFloating ? "MESSAGING HUB" : "THORNE NEURAL GLASS MESSAGING DISPATCH"}
            </span>
          </div>
          <div className="flex items-center gap-4">
            <div className="hidden md:flex items-center gap-2 px-3 py-1 bg-black text-white border border-black">
              <span className="w-1.5 h-1.5 bg-white rounded-full animate-pulse" />
              <span className="text-[8px] font-black tracking-widest uppercase font-mono">CONNECTION AUTHENTICATED</span>
            </div>
            <button onClick={onClose} className="p-1.5 hover:bg-zinc-100 transition-colors border border-transparent hover:border-black rounded-none" title="Close chat">
              <X className="w-4 h-4 text-black" />
            </button>
          </div>
        </div>

        {/* BOTTOM CONTENT CORE VIEWER */}
        <div className="flex-1 flex overflow-hidden">
          
          {/* CONTACT LIST COLUMN */}
          {(!isFloating || activeFloatingTab === 'contacts') && (
            <div className={`${isFloating ? 'w-full shrink-0' : 'w-80 border-r border-black'} bg-zinc-50/50 flex flex-col shrink-0`}>
              
              {/* Search contacts inside */}
              <div className="p-4 border-b border-black pb-3">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-zinc-400" />
                  <input 
                    type="text" 
                    placeholder="SEARCH DIRECTORY OR PEERS..." 
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full pl-9 pr-3 py-2 border border-black text-[9px] font-mono uppercase tracking-widest focus:outline-none bg-white rounded-none transition-all placeholder:text-zinc-350"
                  />
                </div>
              </div>

              {/* Contacts flow container list */}
              <div className="flex-1 overflow-y-auto px-2 py-3 space-y-1.5 custom-scrollbar">
                
                {/* Pending Invites Alert List section */}
                {filteredMessageableContacts.some(c => checkConnectionStatus(c.id) === 'PENDING') && (
                  <div className="mb-4 px-2 space-y-1">
                    <span className="text-[7.5px] font-black uppercase tracking-widest text-zinc-500 font-mono block mb-1">
                      ⚠️ Pending Handshakes Waiting ({filteredMessageableContacts.filter(c => checkConnectionStatus(c.id) === 'PENDING').length})
                    </span>
                    {filteredMessageableContacts
                      .filter(c => checkConnectionStatus(c.id) === 'PENDING')
                      .map(contact => (
                        <div 
                          key={contact.id} 
                          className="bg-zinc-900 text-white p-3 border border-black flex flex-col gap-2 rounded-none"
                        >
                          <div className="text-left">
                            <h5 className="text-[9.5px] font-black uppercase tracking-wider font-mono leading-tight">{contact.first_name} {contact.last_name}</h5>
                            <p className="text-[8px] text-zinc-400 font-bold uppercase">{contact.company || 'Enterprise partner'}</p>
                          </div>
                          <div className="flex gap-1.5 justify-end">
                            <button
                              onClick={() => handleAcceptConnectionInvite(contact)}
                              className="px-2.5 py-1 bg-white text-black border border-white hover:bg-black hover:text-white transition-colors text-[8.5px] font-black uppercase tracking-wider"
                            >
                              Connect
                            </button>
                            <button 
                              onClick={() => {
                                const rejected = connections.filter(conn => conn.contactId !== contact.id);
                                updateConnectionsInStorage(rejected);
                              }}
                              className="px-2.5 py-1 bg-transparent text-zinc-400 hover:text-white border border-zinc-700 hover:border-white transition-colors text-[8.5px] font-black uppercase tracking-wider"
                            >
                              Decline
                            </button>
                          </div>
                        </div>
                    ))}
                  </div>
                )}

                <div className="border-t border-zinc-200 my-2 pt-2">
                  <span className="text-[8px] font-black uppercase tracking-widest text-zinc-400 font-mono block px-2 mb-2">
                    Verified Connection Nodes
                  </span>
                </div>

                {loadingContacts ? (
                  <div className="flex flex-col items-center justify-center py-16 text-zinc-400">
                    <RefreshCw className="w-5 h-5 animate-spin mb-2" />
                    <span className="text-[8px] font-mono uppercase tracking-widest">Resolving Nodes...</span>
                  </div>
                ) : filteredMessageableContacts.length === 0 ? (
                  <div className="text-center py-10 px-4">
                    <p className="text-[8px] font-mono text-zinc-400 uppercase tracking-widest">No active nodes.</p>
                  </div>
                ) : (
                  filteredMessageableContacts.map((contact) => {
                    const status = checkConnectionStatus(contact.id);
                    const isSelected = selectedContact?.id === contact.id;
                    
                    return (
                      <div
                        key={contact.id}
                        className={`w-full group/item text-left p-2.5 border transition-all flex flex-col gap-2 rounded-none ${
                          isSelected && !isFloating
                            ? 'bg-black border-black text-white' 
                            : 'bg-white border-zinc-200 text-black hover:border-black'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2.5">
                          <button
                            onClick={() => {
                              if (status === 'CONNECTED') {
                                setSelectedContact(contact);
                                if (isFloating) {
                                  setActiveFloatingTab('chat');
                                }
                              }
                            }}
                            className="flex-1 flex items-center gap-2.5 min-w-0"
                            disabled={status !== 'CONNECTED'}
                          >
                            <div className={`w-8 h-8 rounded-none border flex items-center justify-center text-[10px] font-mono font-black shrink-0 ${
                              isSelected && !isFloating ? 'bg-white text-black border-white' : 'bg-black text-white border-black'
                            }`}>
                              {contact.initials || '??'}
                            </div>

                            <div className="flex-1 min-w-0 text-left">
                              <div className="flex justify-between items-baseline min-w-0">
                                <h4 className={`text-[10px] font-black truncate leading-none ${isSelected && !isFloating ? 'text-white' : 'text-black'}`}>
                                  {contact.first_name} {contact.last_name}
                                </h4>
                              </div>
                              <p className={`text-[8.5px] font-bold truncate tracking-wider uppercase mt-1 ${isSelected && !isFloating ? 'text-zinc-350' : 'text-zinc-400'}`}>
                                {contact.company || 'Primary Handshake'}
                              </p>
                            </div>
                          </button>
                        </div>

                        {/* Visual indicators or fast connection request trigger inside Chat inbox */}
                        <div className="flex items-center justify-between mt-1 border-t border-zinc-100 pt-1.5">
                          <span className={`text-[7.5px] font-black tracking-widest uppercase font-mono ${
                            status === 'CONNECTED' 
                              ? 'text-emerald-600' 
                              : status === 'PENDING' 
                              ? 'text-amber-600 animate-pulse' 
                              : 'text-zinc-400'
                          }`}>
                            ⚡ {status === 'CONNECTED' ? 'CONNECTED' : status === 'PENDING' ? 'AWAITING APPROVAL' : 'UNESTABLISHED LINK'}
                          </span>

                          {status === 'NOT_CONNECTED' && (
                            <button
                              onClick={() => handleSendConnectionRequest(contact.id)}
                              className="px-2 py-0.5 border border-black bg-black text-white text-[7.5px] font-black uppercase tracking-wider hover:bg-white hover:text-black transition-all"
                            >
                              Request Connect
                            </button>
                          )}

                          {status === 'CONNECTED' && (
                            <span className="text-[7.5px] font-mono text-zinc-400 uppercase tracking-widest hidden group-hover/item:inline-block">
                              messaging open
                            </span>
                          )}
                        </div>
                      </div>
                    );
                  })
                )}
              </div>

              {/* Secure Handshake Notice */}
              <div className="p-3.5 border-t border-black bg-white text-center">
                <span className="text-[8px] font-mono font-black uppercase text-black tracking-widest flex items-center justify-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5 text-black shrink-0" />
                  THORNE ENCRYPTED LINK
                </span>
              </div>
            </div>
          )}

          {/* MESSAGE VIEWPORT BLOCK */}
          {(!isFloating || activeFloatingTab === 'chat') && (
            <div className="flex-1 bg-white flex flex-col overflow-hidden relative">
              {selectedContact ? (
                <div className="flex-1 flex flex-col overflow-hidden">
                  
                  {/* Selected Contact top banner */}
                  <div className="px-5 py-3.5 border-b border-black bg-zinc-50 flex items-center justify-between gap-4">
                    <div className="text-left flex items-center gap-2 min-w-0">
                      {isFloating && (
                        <button 
                          onClick={() => setActiveFloatingTab('contacts')}
                          className="mr-1 py-1 px-2.5 border border-black bg-black text-white rounded-none text-[8.5px] font-black uppercase tracking-wider shrink-0"
                        >
                          ← BACK
                        </button>
                      )}
                      <div className="min-w-0">
                        <h3 className="text-xs font-black text-black tracking-tight leading-none mb-1 flex items-center gap-2">
                          {selectedContact.first_name} {selectedContact.last_name}
                          <span className="w-2 h-2 bg-emerald-500 rounded-full inline-block" />
                        </h3>
                        <p className="text-[8.5px] font-mono text-zinc-400 tracking-widest uppercase truncate max-w-[200px]" title={selectedContact.company || 'Thorne Partnership System'}>
                          {selectedContact.company || 'Thorne Partnership System'} | {selectedContact.job_title || 'Lead Specialist'}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      
                      {/* Request Panel Trigger Drawer button */}
                      <button
                        onClick={() => setShowRequestDrawer(!showRequestDrawer)}
                        className="px-2.5 py-1.5 border border-black bg-black hover:bg-white text-white hover:text-black transition-colors rounded-none text-[8px] font-black uppercase tracking-widest flex items-center gap-1 shrink-0 font-mono"
                        title="Draft interactive Request card"
                      >
                        <Plus className="w-3 h-3 text-current" />
                        REQUESTS
                      </button>

                      {/* Block Contact action */}
                      <button
                        onClick={handleBlockContact}
                        className="p-1.5 border border-zinc-200 hover:border-black hover:bg-zinc-100 transition-colors rounded-none"
                        title="Block and Disarm Link"
                      >
                        <Ban className="w-3.5 h-3.5 text-black" />
                      </button>
                    </div>
                  </div>

                  {/* Messages Bubble Timeline Stream */}
                  <div className="flex-1 overflow-y-auto px-6 py-5 space-y-4 custom-scrollbar bg-zinc-50/20 relative">
                    {loadingMessages ? (
                      <div className="flex flex-col items-center justify-center py-20 text-zinc-400">
                        <RefreshCw className="w-6 h-6 animate-spin mb-2" />
                        <p className="text-[8.5px] font-mono uppercase tracking-widest">Retrieving Secure Logs...</p>
                      </div>
                    ) : messages.length === 0 ? (
                      <div className="text-center py-16">
                        <MessageSquare className="w-8 h-8 text-zinc-300 mx-auto mb-3" />
                        <h4 className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest">Start of Transmission thread</h4>
                        <p className="text-[9px] text-zinc-400 font-medium mt-1 uppercase">Exchanged direct parameters and link verification completed.</p>
                      </div>
                    ) : (
                      messages.map((m) => {
                        const isOutbound = m.direction === 'OUTBOUND';
                        return (
                          <div 
                            key={m.id} 
                            className={`flex ${isOutbound ? 'justify-end' : 'justify-start'} group/msg relative animate-in fade-in slide-in-from-bottom-2 duration-150`}
                          >
                            <div className={`max-w-[75%] rounded-none p-4 text-left border relative ${
                              isOutbound 
                                ? 'bg-black text-white border-black' 
                                : 'bg-white text-black border-zinc-300'
                            }`}>
                              
                              {/* HOVER EXTRA FUNCTION PANEL (Delete, Forward) - Black and White Swiss Style */}
                              <div className={`absolute -top-3 ${isOutbound ? 'left-2' : 'right-2'} opacity-0 group-hover/msg:opacity-100 transition-opacity bg-white border border-black p-0.5 flex gap-0.5 z-20`}>
                                <button
                                  onClick={() => {
                                    setForwardingMessage(m);
                                    setShowForwardOverlay(true);
                                  }}
                                  className="p-1 hover:bg-zinc-100 text-black border border-transparent hover:border-zinc-200"
                                  title="Forward Message"
                                >
                                  <Share2 className="w-3 h-3 text-current" />
                                </button>
                                <button
                                  onClick={() => handleDeleteMessage(m.id)}
                                  className="p-1 hover:bg-zinc-100 text-black border border-transparent hover:border-zinc-200"
                                  title="Delete Message"
                                >
                                  <Trash2 className="w-3 h-3 text-current" />
                                </button>
                              </div>

                              {/* Document/Image visual preview container */}
                              {m.attachment && (
                                <div className="mb-2 bg-zinc-100 border border-zinc-200 p-2 text-black max-w-sm rounded-none">
                                  {m.attachment.type === 'image' && (
                                    <div className="space-y-1.5">
                                      <img src={m.attachment.url} alt={m.attachment.name} className="w-full max-h-56 object-cover border border-zinc-300 rounded-none" referrerPolicy="no-referrer" />
                                      <span className="text-[8px] font-mono text-zinc-500 uppercase block">{m.attachment.name} ({m.attachment.size})</span>
                                    </div>
                                  )}
                                  {m.attachment.type === 'video' && (
                                    <div className="space-y-1.5">
                                      <video src={m.attachment.url} controls className="w-full max-h-56 object-cover border border-zinc-300 rounded-none" />
                                      <span className="text-[8px] font-mono text-zinc-500 uppercase block">{m.attachment.name} ({m.attachment.size})</span>
                                    </div>
                                  )}
                                  {m.attachment.type === 'audio' && (
                                    <div className="space-y-1">
                                      <audio src={m.attachment.url} controls className="w-full max-h-56 border border-zinc-300 mt-1" />
                                      <span className="text-[8px] font-mono text-zinc-500 uppercase block font-black">{m.attachment.name} ({m.attachment.size})</span>
                                    </div>
                                  )}
                                  {m.attachment.type === 'document' && (
                                    <div className="flex items-center gap-2 justify-between">
                                      <div className="flex items-center gap-1.5 min-w-0">
                                        <File className="w-4 h-4 text-black shrink-0" />
                                        <div className="min-w-0">
                                          <h5 className="text-[9px] font-black uppercase truncate leading-none text-black font-mono">{m.attachment.name}</h5>
                                          <span className="text-[7.5px] font-mono text-zinc-500 uppercase">{m.attachment.size}</span>
                                        </div>
                                      </div>
                                      <a href={m.attachment.url} download={m.attachment.name} className="p-1 hover:bg-zinc-200 border border-stone-300 text-black inline-block shrink-0">
                                        <Download className="w-3.5 h-3.5" />
                                      </a>
                                    </div>
                                  )}
                                </div>
                              )}

                              {/* Interactive embedded requests block */}
                              {m.request && (
                                <div className="mb-2 bg-white text-black border border-black p-4 space-y-3 font-sans rounded-none">
                                  <div className="flex justify-between items-start border-b border-zinc-100 pb-2">
                                    <div className="flex items-center gap-2">
                                      {m.request.type === 'payment' && <DollarSign className="w-4 h-4 text-black shrink-0" />}
                                      {m.request.type === 'meeting' && <Calendar className="w-4 h-4 text-black shrink-0" />}
                                      {m.request.type === 'asset' && <Briefcase className="w-4 h-4 text-black shrink-0" />}
                                      {m.request.type === 'brand_kit' && <FolderOpen className="w-4 h-4 text-black shrink-0" />}
                                      <div>
                                        <span className="bg-black text-white text-[7.5px] font-black uppercase tracking-widest px-1.5 py-0.5 block font-mono">
                                          {m.request.type.toUpperCase()} REQUEST
                                        </span>
                                        <h5 className="text-[10px] font-black uppercase tracking-wider text-black mt-1 leading-none">{m.request.title}</h5>
                                      </div>
                                    </div>
                                    <span className={`text-[8.5px] font-black uppercase tracking-widest border px-2 py-0.5 font-mono ${
                                      m.request.status === 'COMPLETED' || m.request.status === 'ACCEPTED'
                                        ? 'bg-emerald-50 border-emerald-300 text-emerald-800'
                                        : m.request.status === 'DECLINED'
                                        ? 'bg-rose-50 border-rose-300 text-rose-800'
                                        : 'bg-zinc-100 border-zinc-200 text-zinc-500'
                                    }`}>
                                      {m.request.status}
                                    </span>
                                  </div>

                                  <p className="text-[9.5px] font-medium text-zinc-650 leading-relaxed font-mono uppercase">{m.request.description}</p>
                                  
                                  {m.request.amount && (
                                    <p className="text-[11px] font-black text-black uppercase font-mono">Amount Outlined: ${m.request.amount} USD</p>
                                  )}

                                  {m.request.dateTime && (
                                    <p className="text-[9.5px] font-bold text-black uppercase font-mono">Datetime Frame: {m.request.dateTime}</p>
                                  )}

                                  {/* Submittal lists for Assets or Brand Kits */}
                                  {m.request.submittals && m.request.submittals.length > 0 && (
                                    <div className="border-t border-zinc-100 pt-2 space-y-1">
                                      <span className="text-[7.5px] font-mono font-black text-zinc-400 uppercase block">SUBMITTED ASSETS CONTAINER:</span>
                                      {m.request.submittals.map((sub, i) => (
                                        <div key={i} className="flex items-center gap-1.5 text-[8.5px] font-mono text-emerald-700 bg-emerald-50 px-2 py-1 border border-emerald-100">
                                          <Check className="w-3 h-3" />
                                          <span className="truncate">{sub}</span>
                                        </div>
                                      ))}
                                    </div>
                                  )}

                                  {/* Action response panel */}
                                  {m.request.status === 'PENDING' && (
                                    <div className="flex gap-2 justify-end border-t border-zinc-100 pt-2.5">
                                      <button
                                        onClick={() => handleUpdateRequestStatus(m.id, 'DECLINED')}
                                        className="px-2.5 py-1.5 border border-zinc-300 hover:border-black text-black transition-colors font-mono text-[8.5px] font-black uppercase tracking-wider"
                                      >
                                        DECLINE
                                      </button>
                                      
                                      {m.request.type === 'payment' && (
                                        <button
                                          onClick={() => handleUpdateRequestStatus(m.id, 'COMPLETED')}
                                          className="px-3 py-1.5 bg-black text-white border border-black hover:bg-zinc-800 transition-colors font-mono text-[8.5px] font-black uppercase tracking-wider"
                                        >
                                          COMPLETE PAYMENT
                                        </button>
                                      )}

                                      {m.request.type === 'meeting' && (
                                        <button
                                          onClick={() => handleUpdateRequestStatus(m.id, 'ACCEPTED')}
                                          className="px-3 py-1.5 bg-black text-white border border-black hover:bg-zinc-800 transition-colors font-mono text-[8.5px] font-black uppercase tracking-wider"
                                        >
                                          ACCEPT MEETING
                                        </button>
                                      )}

                                      {(m.request.type === 'asset' || m.request.type === 'brand_kit') && (
                                        <button
                                          onClick={() => {
                                            const assetName = prompt("Enter naming of the file or URL to submit:", "m3_track_broll_dawn.mp4");
                                            if (assetName) {
                                              handleUpdateRequestStatus(m.id, 'COMPLETED', [assetName]);
                                            }
                                          }}
                                          className="px-3 py-1.5 bg-black text-white border border-black hover:bg-zinc-800 transition-colors font-mono text-[8.5px] font-black uppercase tracking-wider"
                                        >
                                          UPLOAD & SUBMIT ASSET
                                        </button>
                                      )}
                                    </div>
                                  )}
                                </div>
                              )}

                              <p className="text-[11.5px] font-mono leading-relaxed whitespace-pre-wrap font-bold">
                                {m.body}
                              </p>
                              
                              <div className={`text-[7.5px] font-black mt-2.5 flex items-center gap-1.5 uppercase font-mono ${
                                isOutbound ? 'text-zinc-550' : 'text-zinc-400'
                              }`}>
                                <span>
                                  {new Date(m.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                </span>
                                {!isOutbound && <span>• Inbox Secure Link</span>}
                                {isOutbound && <span>• Dispatched Outbox</span>}
                              </div>

                            </div>
                          </div>
                        );
                      })
                    )}

                    {/* Simulation typing dots */}
                    {isTyping && (
                      <div className="flex justify-start">
                        <div className="bg-white border border-zinc-200 px-3.5 py-2.5 flex items-center gap-1">
                          <span className="w-1.5 h-1.5 bg-black rounded-full animate-bounce delay-0" />
                          <span className="w-1.5 h-1.5 bg-black rounded-full animate-bounce [animation-delay:0.15s]" />
                          <span className="w-1.5 h-1.5 bg-black rounded-full animate-bounce [animation-delay:0.3s]" />
                          <span className="text-[8px] font-mono font-black uppercase tracking-widest text-black ml-1.5">STREAM TUNNEL TYPING...</span>
                        </div>
                      </div>
                    )}

                    <div ref={messagesEndRef} />
                  </div>

                  {/* Typing inputs core area */}
                  <div className="relative">
                    
                    {/* Active attachment notification */}
                    {attachedFile && (
                      <div className="px-5 py-2.5 bg-zinc-900 text-white flex items-center justify-between border-t border-black font-mono text-[9px] uppercase tracking-wider">
                        <span className="flex items-center gap-2">
                          <Paperclip className="w-3.5 h-3.5 animate-pulse text-white" />
                          ATTACHED {attachedFile.type.toUpperCase()}: {attachedFile.name} ({attachedFile.size})
                        </span>
                        <button onClick={() => setAttachedFile(null)} className="p-0.5 border border-zinc-700 hover:border-white">
                          <X className="w-3.5 h-3.5 text-white" />
                        </button>
                      </div>
                    )}

                    {/* Microphone Simulator running overlay bar */}
                    {isRecording && (
                      <div className="px-5 py-3 bg-red-50 text-red-950 flex items-center justify-between border-t border-red-300 font-mono text-[9px] uppercase tracking-widest leading-none">
                        <span className="flex items-center gap-2 text-red-800 font-black animate-pulse">
                          <span className="w-2 h-2 bg-red-600 rounded-full inline-block" />
                          🔴 MICROPHONE TUNNEL RECORDING... [{recordingSeconds}s]
                        </span>
                        <button 
                          type="button"
                          onClick={handleToggleRecord} 
                          className="px-2 py-1 bg-red-600 text-white border border-red-700 hover:bg-black uppercase tracking-widest text-[8.5px] font-black"
                        >
                          STOP & FILE RECORDING
                        </button>
                      </div>
                    )}

                    {/* Chat sending Form */}
                    <form onSubmit={handleSendMessage} className="p-3.5 border-t border-black bg-white flex gap-2 w-full items-center">
                      
                      {/* Paperclip file uploader attachment selector */}
                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        className="p-3.5 bg-white border border-black hover:bg-zinc-100 transition-colors shrink-0 flex items-center justify-center font-mono"
                        title="Upload photo, video, PDF, or document assets"
                        disabled={isSending}
                      >
                        <Paperclip className="w-4 h-4 text-black" />
                      </button>
                      <input 
                        type="file" 
                        ref={fileInputRef}
                        onChange={handleFileSelect}
                        className="hidden"
                        accept="image/*,video/*,audio/*,application/*"
                      />

                      {/* sound recorder toggle */}
                      <button
                        type="button"
                        onClick={handleToggleRecord}
                        className={`p-3.5 border border-black hover:bg-zinc-100 transition-colors shrink-0 flex items-center justify-center font-mono ${
                          isRecording ? 'bg-red-100 border-red-600 text-red-650' : 'bg-white text-black'
                        }`}
                        title="Record simulated voice message"
                        disabled={isSending}
                      >
                        <Mic className="w-4 h-4 text-current" />
                      </button>

                      {/* Text Input */}
                      <input 
                        type="text" 
                        value={newMessageText}
                        onChange={(e) => setNewMessageText(e.target.value)}
                        placeholder={`KEYWORD OR COMPREHENSIVE TEXT TO ${selectedContact.first_name.toUpperCase()}...`}
                        disabled={isSending || isRecording}
                        className="flex-1 bg-zinc-50/50 border border-black px-4 py-3.5 text-xs font-mono tracking-wide focus:outline-none focus:bg-white rounded-none placeholder:text-zinc-400"
                      />

                      {/* Send button */}
                      <button 
                        type="submit"
                        disabled={isSending || isRecording || (!newMessageText.trim() && !attachedFile)}
                        className="p-4 bg-black border border-black hover:bg-white hover:text-black hover:scale-101 transition-all disabled:opacity-40 text-white rounded-none shrink-0 flex items-center justify-center group"
                      >
                        <Send className="w-4 h-4 text-current" />
                      </button>
                    </form>
                  </div>

                </div>
              ) : (
                <div className="h-full flex flex-col items-center justify-center text-center p-12 bg-zinc-50/35 relative">
                  <div className="w-16 h-16 border border-black flex items-center justify-center text-black mb-4">
                    <MessageSquare className="w-8 h-8" />
                  </div>
                  <h3 className="text-sm font-black font-mono uppercase tracking-[0.2em] text-black mb-1">NODE SELECT CLOSED</h3>
                  <p className="text-[10px] font-mono uppercase tracking-widest text-zinc-400 max-w-sm leading-relaxed">
                    Choose an active handshake person from your connections list to initiate encrypted stream logging.
                  </p>
                </div>
              )}

              {/* REQUEST CONSTRUCT DRAWER PANEL (Sleek minimalist monochrome glass layout overlays) */}
              <AnimatePresence>
                {showRequestDrawer && (
                  <motion.div 
                    initial={{ x: "100%" }}
                    animate={{ x: 0 }}
                    exit={{ x: "100%" }}
                    transition={{ type: "spring", damping: 25, stiffness: 200 }}
                    className="absolute inset-y-0 right-0 w-80 bg-white border-l border-black p-5 flex flex-col z-30 font-sans"
                  >
                    <div className="flex justify-between items-center border-b border-black pb-3">
                      <div className="flex items-center gap-1.5">
                        <FileText className="w-4 h-4 text-black" />
                        <h4 className="text-[10px] font-black uppercase tracking-widest font-mono text-black">New secure Request card</h4>
                      </div>
                      <button onClick={() => setShowRequestDrawer(false)} className="p-1 hover:bg-zinc-100 border border-transparent hover:border-black">
                        <X className="w-4 h-4 text-black" />
                      </button>
                    </div>

                    <form onSubmit={handleSendRequest} className="flex-1 flex flex-col gap-4 mt-4 font-mono text-[9px] uppercase tracking-widest text-left">
                      <div>
                        <label className="block text-zinc-450 mb-1 font-black leading-none">Category type</label>
                        <select 
                          value={requestMeta.type}
                          onChange={(e) => setRequestMeta({ ...requestMeta, type: e.target.value as any })}
                          className="w-full bg-white border border-black p-2 my-1 font-mono text-[9px] outline-none"
                        >
                          <option value="payment">💵 payment Request ($)</option>
                          <option value="meeting">📅 Meeting Invitation</option>
                          <option value="asset">📦 Asset Deliverable Request</option>
                          <option value="brand_kit">🗂️ Brand Kit / Identity Package</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-zinc-450 mb-1 font-black leading-none">Task / Naming Title</label>
                        <input 
                          type="text" 
                          required
                          value={requestMeta.title}
                          onChange={(e) => setRequestMeta({ ...requestMeta, title: e.target.value })}
                          placeholder="e.g. SHOWROOM B-ROLL FEE"
                          className="w-full bg-white border border-black p-2 my-1 font-mono text-[9px] focus:outline-none"
                        />
                      </div>

                      {requestMeta.type === 'payment' && (
                        <div>
                          <label className="block text-zinc-450 mb-1 font-black leading-none">Requested Amount ($ USD)</label>
                          <input 
                            type="number" 
                            required
                            value={requestMeta.amount || ''}
                            onChange={(e) => setRequestMeta({ ...requestMeta, amount: e.target.value })}
                            placeholder="e.g. 500"
                            className="w-full bg-white border border-black p-2 my-1 font-mono text-[9px] focus:outline-none"
                          />
                        </div>
                      )}

                      {requestMeta.type === 'meeting' && (
                        <div>
                          <label className="block text-zinc-450 mb-1 font-black leading-none">Datetime schedule</label>
                          <input 
                            type="datetime-local" 
                            required
                            value={requestMeta.dateTime || ''}
                            onChange={(e) => setRequestMeta({ ...requestMeta, dateTime: e.target.value })}
                            className="w-full bg-white border border-black p-2 my-1 font-mono text-[9px] focus:outline-none"
                          />
                        </div>
                      )}

                      <div>
                        <label className="block text-zinc-450 mb-1 font-black leading-none">Detailed Explanatory Memo</label>
                        <textarea 
                          rows={4}
                          required
                          value={requestMeta.description}
                          onChange={(e) => setRequestMeta({ ...requestMeta, description: e.target.value })}
                          placeholder="Specify exact coordinates, formats, parameters, or links required..."
                          className="w-full bg-white border border-black p-2 my-1 font-mono text-[9px] focus:outline-none resize-none uppercase"
                        />
                      </div>

                      <div className="mt-auto pt-4">
                        <button
                          type="submit"
                          className="w-full py-3 border border-black bg-black hover:bg-white text-white hover:text-black transition-colors font-mono font-black uppercase text-[9px] tracking-widest"
                        >
                          DISPATCH REQUEST CARD
                        </button>
                      </div>
                    </form>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* FORWARD OVERLAY SELECTOR MODAL (Monochrome Swiss Glass) */}
              <AnimatePresence>
                {showForwardOverlay && (
                  <div className="absolute inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
                    <motion.div 
                      initial={{ scale: 0.95, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      exit={{ scale: 0.95, opacity: 0 }}
                      className="bg-white border border-black w-full max-w-sm p-5 space-y-4 rounded-none font-sans"
                    >
                      <div className="flex justify-between items-center border-b border-black pb-2">
                        <span className="text-[10px] font-black font-mono uppercase tracking-widest text-black">
                          FORWARD LOG TRANSMISSION
                        </span>
                        <button onClick={() => setShowForwardOverlay(false)} className="p-1 hover:bg-zinc-100 border border-transparent hover:border-black rounded-none">
                          <X className="w-4 h-4 text-black" />
                        </button>
                      </div>

                      <p className="text-[9.5px] font-mono uppercase tracking-widest text-zinc-400 mt-1 leading-normal text-left">
                        Choose verification recipient to clone and forward the selected message.
                      </p>

                      <div className="space-y-1.5 max-h-56 overflow-y-auto pr-1">
                        {contacts
                          .filter(c => checkConnectionStatus(c.id) === 'CONNECTED')
                          .filter(c => c.id !== selectedContact?.id)
                          .map(c => (
                            <button
                              key={c.id}
                              onClick={() => handleForwardMessage(c.id)}
                              className="w-full text-left p-3.5 border border-zinc-200 hover:border-black hover:bg-zinc-50 flex items-center justify-between transition-colors rounded-none"
                            >
                              <div className="min-w-0">
                                <h5 className="text-[10px] font-black uppercase text-black leading-none">{c.first_name} {c.last_name}</h5>
                                <span className="text-[8px] font-mono text-zinc-400 uppercase">{c.company || 'Primary Handshake'}</span>
                              </div>
                              <ChevronRight className="w-4 h-4 text-black" />
                            </button>
                        ))}
                        {contacts.filter(c => checkConnectionStatus(c.id) === 'CONNECTED').filter(c => c.id !== selectedContact?.id).length === 0 && (
                          <p className="text-center text-[9px] font-mono text-zinc-400 uppercase py-6">No other active peer connection nodes found.</p>
                        )}
                      </div>
                    </motion.div>
                  </div>
                )}
              </AnimatePresence>

            </div>
          )}

        </div>

      </div>
    </motion.div>
  );
};
