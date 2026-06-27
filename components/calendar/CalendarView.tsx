import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Calendar as CalendarIcon, Clock, MapPin, Plus, X, 
  RefreshCw, Globe, AlertCircle, ChevronLeft, ChevronRight,
  MoreHorizontal, Video, Users, ShieldCheck, Grid, List, Sparkles
} from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { ScheduleEventModal } from './ScheduleEventModal';
import { useApp } from '../../App';

interface CalendarEvent {
  id: string;
  summary: string;
  description?: string;
  location?: string;
  start_time: string;
  end_time: string;
  is_agyntsync?: boolean;
}

interface CalendarViewProps {
  onClose: () => void;
}

export const CalendarView: React.FC<CalendarViewProps> = ({ onClose }) => {
  const { tenantId } = useApp();
  const [events, setEvents] = useState<CalendarEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [currentDate, setCurrentDate] = useState(new Date());
  const [view, setView] = useState<'month' | 'agenda'>('month');
  const [isNewEventModalOpen, setIsNewEventModalOpen] = useState(false);
  const [initialDate, setInitialDate] = useState<Date | undefined>();
  const [isFallbackMode, setIsFallbackMode] = useState(false);

  // AgyntSync Autopilot Cronjob simulator states
  const [cronFrequency, setCronFrequency] = useState('*/5 * * * *');
  const [isSimulatingCron, setIsSimulatingCron] = useState(false);
  const [cronLogs, setCronLogs] = useState<string[]>([
    `[${new Date().toLocaleTimeString()}] [SYSTEM] Listening for active Thorne neural signals...`,
    `[${new Date().toLocaleTimeString()}] [READY] Cron scheduler initiated on node standard-worker-01.`
  ]);

  const fetchEvents = async () => {
    setLoading(true);
    setError(null);
    try {
      if (!supabase) {
        throw new Error('Supabase client not initialized.');
      }

      // 1. Fetch Calendar Events
      const { data: dbEvents, error: dbEventsError } = await supabase
        .from('calendar_events')
        .select('*')
        .order('start_time', { ascending: true });

      // 2. Fetch AgyntSync process builder nodes to map to calendar tasks
      let agyntEvents: CalendarEvent[] = [];
      if (tenantId) {
        try {
          const { data: nodes } = await supabase
            .from('agyantsync_nodes')
            .select('*');
          
          if (nodes && nodes.length > 0) {
            agyntEvents = nodes.map((node: any, index: number) => {
              // Distribute nodes chronologically relative to current date to fill the grid
              const d = new Date();
              d.setDate(d.getDate() + (index % 12) - 6);
              d.setHours(9 + (index % 4) * 2, 0, 0, 0);

              return {
                id: `agyntnode_${node.id}`,
                summary: `[AgyntSync Node] ${node.label}`,
                description: node.description || `Node process action designed in AgyntSync setup. Status active.`,
                location: 'Thorne Liquid Layer',
                start_time: d.toISOString(),
                end_time: new Date(d.getTime() + 1800000).toISOString(),
                is_agyntsync: true
              };
            });
          }
        } catch (nodesErr) {
          console.warn("AgyntSync nodes calendar mapping warning:", nodesErr);
        }
      }

      const combined = [...(dbEvents || []), ...agyntEvents];

      if (dbEventsError && combined.length === 0) {
        console.warn("Supabase Calendar events fetch warning:", dbEventsError);
        const localData = localStorage.getItem('flourish_calendar_events');
        const parsed = localData ? JSON.parse(localData) : [];
        setEvents(parsed);
        setIsFallbackMode(true);
      } else {
        if (combined.length === 0) {
          // Provide elegant seed events if database table starts empty
          const seedData = [
            {
              id: 'seed_event_1',
              summary: 'Meeting: Thorne Conversion Strategy',
              description: 'Examine Liquid CRM convert thresholds and schedule automated campaigns.',
              location: 'Virtual Synapse Hub',
              start_time: new Date(new Date().setHours(10, 0, 0, 0)).toISOString(),
              end_time: new Date(new Date().setHours(11, 0, 0, 0)).toISOString()
            },
            {
              id: 'seed_event_2',
              summary: '[AgyntSync Trigger] Received Referral Lead Check',
              description: 'Examine high conversion score on neural routing layer.',
              location: 'Pipeline Node #B102',
              start_time: new Date(new Date().setDate(new Date().getDate() + 1)).toISOString(),
              end_time: new Date(new Date().setDate(new Date().getDate() + 1) + 1800000).toISOString(),
              is_agyntsync: true
            }
          ];
          setEvents(seedData);
        } else {
          setEvents(combined);
        }
        setIsFallbackMode(false);
        localStorage.setItem('flourish_calendar_events', JSON.stringify(combined));
      }
    } catch (err: any) {
      console.warn("Supabase Calendar fetch failed. Activating failover dataset.", err);
      const localData = localStorage.getItem('flourish_calendar_events');
      const parsed = localData ? JSON.parse(localData) : [];
      setEvents(parsed);
      setIsFallbackMode(true);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEvents();
  }, [tenantId]);

  const changeMonth = (offset: number) => {
    const nextDate = new Date(currentDate.getFullYear(), currentDate.getMonth() + offset, 1);
    setCurrentDate(nextDate);
  };

  const handleOpenNewEvent = (date?: Date) => {
    setInitialDate(date);
    setIsNewEventModalOpen(true);
  };

  // Run manually-triggered simulated cron automation
  const triggerManualCron = () => {
    setIsSimulatingCron(true);
    
    setTimeout(() => {
      const automations = [
        { title: 'Follow-up Call Triggered', desc: 'Thorne model identified conversion score >80. Call auto scheduled.' },
        { title: 'Outbound Mailer Sequence Pulse', desc: 'Campaign letter triggered for physical delivery.' },
        { title: 'Re-engagement Sequence Sync', desc: 'Dispatched check-in email via Mailgun module.' },
        { title: 'Reasoning Engine Synthesis Complete', desc: 'Mapped new target node array in database.' }
      ];

      const chosen = automations[Math.floor(Math.random() * automations.length)];
      
      const targetDate = new Date();
      targetDate.setHours(14, 0, 0, 0); // Schedule for 2 PM today or tomorrow depending on index
      if (Math.random() > 0.5) {
        targetDate.setDate(targetDate.getDate() + 1);
      }

      // 1. Construct the new event object
      const cronGeneratedEvent: CalendarEvent = {
        id: `cron_${Date.now()}`,
        summary: `[AgyntSync Autopilot] ${chosen.title}`,
        description: `${chosen.desc}\n\nAutomated cron execution triggered under mask: "${cronFrequency}".`,
        location: 'Synapse Virtual Gateway',
        start_time: targetDate.toISOString(),
        end_time: new Date(targetDate.getTime() + 1800000).toISOString(),
        is_agyntsync: true
      };

      // 2. Append to logs
      const t = new Date().toLocaleTimeString();
      setCronLogs(prev => [
        `[${t}] [CRON-TRIGGER] Dispatched task matching "${chosen.title}" successfully.`,
        `[${t}] [DATA] Sync'd dynamic scheduler parameters to calendar.`,
        ...prev
      ]);

      // 3. Update events state live
      setEvents(prev => [cronGeneratedEvent, ...prev]);
      setIsSimulatingCron(false);
    }, 1200);
  };

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[100] flex items-center justify-center p-4 md:p-12 bg-slate-900/40 backdrop-blur-md"
    >
      <motion.div 
        initial={{ opacity: 0, y: 20, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        className="bg-white w-full max-w-7xl h-full md:h-[90vh] rounded-[42px] shadow-2xl flex flex-col overflow-hidden border border-white"
      >
        {/* Modern Header */}
        <div className="px-10 py-6 border-b border-slate-100 flex items-center justify-between bg-slate-50/20 shrink-0">
          <div className="flex items-center gap-5 text-left">
            <div className="w-14 h-14 bg-indigo-600 rounded-2xl flex items-center justify-center text-white shadow-lg shadow-indigo-100">
              <CalendarIcon className="w-7 h-7" />
            </div>
            <div>
              <h1 className="text-2xl font-black text-slate-900 tracking-tighter uppercase leading-none mb-1">AgyntSync Calendar</h1>
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em]">Automated cron schedules & manual placement</p>
            </div>
          </div>
          
          <div className="flex items-center gap-4">
            <div className="flex items-center bg-slate-50 rounded-2xl p-1 gap-1 border border-slate-150">
               <button onClick={() => changeMonth(-1)} className="p-2.5 text-slate-400 hover:text-slate-600 transition-colors">
                  <ChevronLeft className="w-5 h-5" />
               </button>
               <span className="px-4 text-[11px] font-black text-slate-600 uppercase tracking-widest whitespace-nowrap min-w-[140px] text-center">
                  {currentDate.toLocaleString('default', { month: 'long', year: 'numeric' })}
               </span>
               <button onClick={() => changeMonth(1)} className="p-2.5 text-slate-400 hover:text-slate-600 transition-colors">
                  <ChevronRight className="w-5 h-5" />
               </button>
            </div>

            <div className="flex items-center bg-slate-50 rounded-2xl p-1 border border-slate-150">
              <button 
                onClick={() => setView('month')}
                className={`p-2.5 rounded-xl transition-all ${view === 'month' ? 'bg-white shadow-sm text-indigo-600' : 'text-slate-400 hover:text-slate-600'}`}
              >
                <Grid className="w-4 h-4" />
              </button>
              <button 
                onClick={() => setView('agenda')}
                className={`p-2.5 rounded-xl transition-all ${view === 'agenda' ? 'bg-white shadow-sm text-indigo-600' : 'text-slate-400 hover:text-slate-600'}`}
              >
                <List className="w-4 h-4" />
              </button>
            </div>
            
            <div className="h-10 w-[1px] bg-slate-100 mx-1" />

            <button onClick={fetchEvents} className={`p-4 bg-white border border-slate-100 rounded-2xl text-slate-400 hover:text-indigo-600 transition-all hover:border-indigo-100 ${loading ? 'animate-spin' : ''}`}>
              <RefreshCw className="w-5 h-5" />
            </button>
            <button onClick={onClose} className="p-4 bg-white border border-slate-100 rounded-2xl text-slate-400 hover:text-rose-600 transition-all hover:border-rose-100">
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="flex-1 flex overflow-hidden">
          {/* LEFT SIDEBAR: QUICK ACTIONS, FILTERS & ACTIVE CRONS */}
          <div className="w-80 border-r border-slate-100 p-8 flex flex-col shrink-0 bg-slate-50/10 overflow-y-auto custom-scrollbar-thin text-left space-y-8">
            <div>
              <button 
                onClick={() => handleOpenNewEvent()}
                className="w-full py-4 bg-slate-900 text-white rounded-2xl text-[12px] font-black uppercase tracking-widest flex items-center justify-center gap-3 shadow-xl hover:bg-black transition-all active:scale-95 border border-transparent hover:border-white"
              >
                <Plus className="w-5 h-5" />
                Add Event / Task
              </button>
            </div>

            {/* My Calendars filters */}
            <div>
              <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.25em] mb-4 px-1">My Calendars</h3>
              <div className="space-y-3">
                <CalendarFilterItem label="Personal tasks" color="bg-indigo-500" checked={true} />
                <CalendarFilterItem label="Thorne Automations" color="bg-amber-500" checked={true} />
              </div>
            </div>

            {/* AgyntSync Autopilot & Cron integration panel */}
            <div className="border-t border-slate-100 pt-6">
              <div className="flex items-center justify-between mb-4 px-1 leading-none">
                <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.25em]">Autopilot Crons</h3>
                <span className="flex h-1.5 w-1.5 relative">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-emerald-500"></span>
                </span>
              </div>
              
              <div className="p-4 bg-slate-950 text-slate-200 rounded-3xl border border-slate-800 shadow-xl font-mono text-[9px] space-y-4">
                <div>
                  <span className="text-slate-500 text-[8px] block uppercase font-bold tracking-widest mb-1.5">Schedule Frequency</span>
                  <select 
                    value={cronFrequency}
                    onChange={(e) => {
                      setCronFrequency(e.target.value);
                      setCronLogs(prev => [`[${new Date().toLocaleTimeString()}] [CRON-RECONFIG] Cron job re-scheduled to: "${e.target.value}"`, ...prev]);
                    }}
                    className="w-full px-3 py-2 bg-slate-900 text-white rounded-xl border border-slate-850 font-sans text-[11px] font-bold focus:outline-none focus:border-indigo-500 hover:bg-slate-850 transition-colors cursor-pointer"
                  >
                    <option value="*/5 * * * *">*/5 * * * * (Every 5 mins)</option>
                    <option value="0 * * * *">0 * * * * (Hourly sweep)</option>
                    <option value="0 0 * * *">0 0 * * * (Daily routine)</option>
                    <option value="0 0 * * 0">0 0 * * 0 (Weekly report)</option>
                  </select>
                </div>

                <div>
                  <button 
                    onClick={triggerManualCron}
                    disabled={isSimulatingCron}
                    className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-[9px] font-black uppercase tracking-widest transition-all duration-200 active:scale-95 disabled:opacity-50 flex items-center justify-center gap-2"
                  >
                    {isSimulatingCron ? (
                      <>
                        <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                        Executing...
                      </>
                    ) : (
                      <>
                        <Sparkles className="w-3.5 h-3.5" />
                        Trigger Cron Tick
                      </>
                    )}
                  </button>
                </div>

                <div>
                  <span className="text-slate-500 text-[8px] block uppercase font-bold tracking-widest mb-1.5">Action Logging stream</span>
                  <div className="bg-slate-900 p-3 rounded-2xl h-24 overflow-y-auto border border-slate-850 space-y-1.5 custom-scrollbar-thin text-[8px] leading-tight text-indigo-200">
                    {cronLogs.map((log, index) => (
                      <div key={index} className="truncate tracking-wide">{log}</div>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Sync connection status */}
            <div className="border-t border-slate-100 pt-6">
              <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.25em] mb-4 px-1">Connection Details</h3>
              <div className="p-4 bg-white border border-slate-100 rounded-2xl shadow-sm text-left">
                <div className="flex items-center justify-between font-sans">
                  <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">PostgreSQL Layer</span>
                  <div className="flex items-center gap-2">
                    <span className={`text-[8px] font-black uppercase tracking-wider ${isFallbackMode ? 'text-amber-600 bg-amber-50 px-2 py-0.5 rounded-md' : 'text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-md'}`}>
                      {isFallbackMode ? 'LocalStorage Failover' : 'Active Channel'}
                    </span>
                    <div className={`w-1.5 h-1.5 rounded-full ${isFallbackMode ? 'bg-amber-500' : 'bg-emerald-500'} animate-pulse`} />
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* RIGHT CONTENT */}
          <div className="flex-1 bg-slate-50/30 overflow-hidden flex flex-col relative">
            {loading ? (
              <div className="flex flex-col items-center justify-center h-full">
                <div className="w-16 h-16 border-4 border-slate-100 border-t-indigo-600 rounded-full animate-spin mb-6" />
                <span className="text-[12px] font-black text-slate-400 uppercase tracking-widest">Syncing Calendar Grid...</span>
              </div>
            ) : error ? (
              <div className="flex flex-col items-center justify-center h-full text-rose-500 max-w-sm mx-auto text-center p-12">
                <div className="w-20 h-20 bg-rose-50 rounded-full flex items-center justify-center mb-6">
                  <AlertCircle className="w-10 h-10" />
                </div>
                <h3 className="text-lg font-black uppercase tracking-tighter mb-2">Sync Error</h3>
                <p className="text-[11px] font-bold text-slate-400 uppercase tracking-widest leading-relaxed mb-8">{error}</p>
                <button onClick={fetchEvents} className="px-10 py-4 bg-slate-900 text-white rounded-2xl text-[11px] font-black uppercase tracking-widest hover:bg-black transition-all">Retry Sync</button>
              </div>
            ) : view === 'agenda' ? (
              <div className="flex-1 overflow-y-auto p-12 custom-scrollbar">
                {events.length === 0 ? (
                  <div className="flex flex-col items-center justify-center h-full text-slate-300">
                    <div className="w-32 h-32 bg-slate-50 rounded-full flex items-center justify-center mb-10">
                        <CalendarIcon className="w-16 h-16 opacity-20" />
                    </div>
                    <p className="text-lg font-black text-slate-400 uppercase tracking-[0.2em]">No Synchronized Tasks</p>
                    <p className="text-[10px] font-bold text-slate-300 uppercase tracking-widest mt-2">Active campaigns schedule is currently empty.</p>
                  </div>
                ) : (
                  <div className="max-w-4xl mx-auto space-y-12">
                    <div className="flex items-center gap-4 mb-8">
                      <h2 className="text-sm font-black text-slate-950 uppercase tracking-[0.3em]">Upcoming Timeline Node Agenda</h2>
                      <div className="flex-1 h-[1px] bg-slate-100" />
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{events.length} Actions Synced</span>
                    </div>
                    
                    <div className="space-y-6">
                      {events.map((event, idx) => (
                        <EventRow key={event.id} event={event} index={idx} />
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <MonthGrid currentDate={currentDate} events={events} onDayClick={handleOpenNewEvent} />
            )}
          </div>
        </div>
      </motion.div>

      <ScheduleEventModal 
        isOpen={isNewEventModalOpen}
        initialDate={initialDate}
        onClose={() => {
          setIsNewEventModalOpen(false);
          setInitialDate(undefined);
          fetchEvents();
        }}
      />
    </motion.div>
  );
};

const MonthGrid: React.FC<{ currentDate: Date; events: CalendarEvent[]; onDayClick: (date: Date) => void }> = ({ currentDate, events, onDayClick }) => {
  const getDaysInMonth = (year: number, month: number) => new Date(year, month + 1, 0).getDate();
  const getFirstDayOfMonth = (year: number, month: number) => new Date(year, month, 1).getDay();

  const daysInMonth = getDaysInMonth(currentDate.getFullYear(), currentDate.getMonth());
  const firstDay = getFirstDayOfMonth(currentDate.getFullYear(), currentDate.getMonth());
  
  const days = [];
  // Padding for start of month
  for (let i = 0; i < firstDay; i++) {
    days.push(null);
  }
  // Actual days
  for (let i = 1; i <= daysInMonth; i++) {
    days.push(i);
  }

  const weekdays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  return (
    <div className="flex-1 flex flex-col p-8 overflow-hidden">
      {/* Weekdays Header */}
      <div className="grid grid-cols-7 mb-4">
        {weekdays.map(day => (
          <div key={day} className="text-center text-[10px] font-black text-slate-400 uppercase tracking-[0.25em] pb-4">
            {day}
          </div>
        ))}
      </div>

      {/* Grid */}
      <div className="flex-1 grid grid-cols-7 grid-rows-5 gap-px bg-slate-100 border border-slate-100 rounded-3xl overflow-hidden shadow-sm">
        {days.map((day, idx) => {
          if (day === null) return <div key={`empty-${idx}`} className="bg-slate-50/50" />;

          const isToday = day === new Date().getDate() && 
                          currentDate.getMonth() === new Date().getMonth() && 
                          currentDate.getFullYear() === new Date().getFullYear();

          const dateStr = `${currentDate.getFullYear()}-${(currentDate.getMonth() + 1).toString().padStart(2, '0')}-${day.toString().padStart(2, '0')}`;
          const dayEvents = events.filter(e => e.start_time.startsWith(dateStr));

          return (
            <div 
              key={day} 
              onClick={() => onDayClick(new Date(currentDate.getFullYear(), currentDate.getMonth(), day))}
              className="bg-white p-4 flex flex-col gap-2 min-h-0 hover:bg-slate-50/80 transition-colors cursor-pointer group text-left"
            >
              <div className="flex items-center justify-between mb-1 shrink-0">
                <span className={`text-[12px] font-black tracking-tighter ${isToday ? 'bg-indigo-600 text-white w-7 h-7 flex items-center justify-center rounded-full shadow-lg shadow-indigo-100 animate-in zoom-in duration-300' : 'text-slate-900 opacity-60'}`}>
                  {day}
                </span>
                {dayEvents.length > 0 && (
                  <span className="text-[9px] font-black text-slate-300 uppercase tracking-widest">{dayEvents.length} Tasks</span>
                )}
              </div>
              <div className="flex-1 overflow-y-auto space-y-1.5 custom-scrollbar-thin">
                {dayEvents.map(event => (
                  <div 
                    key={event.id} 
                    className={`px-2.5 py-1.5 border-l-2 rounded-r-lg transition-all ${
                      event.is_agyntsync 
                        ? 'bg-amber-50/70 border-amber-500 text-amber-900 hover:bg-amber-100' 
                        : 'bg-indigo-50/75 border-indigo-500 text-indigo-900 hover:bg-indigo-100'
                    }`}
                  >
                    <p className={`text-[9px] font-extrabold truncate uppercase tracking-tighter block leading-tight ${
                      event.is_agyntsync ? 'text-amber-800' : 'text-indigo-800'
                    }`}>
                      {event.summary}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

const EventRow: React.FC<{ event: CalendarEvent; index: number }> = ({ event, index }) => {
  const startDate = event.start_time;
  const dateObj = new Date(startDate);
  
  return (
    <motion.div 
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05 }}
      className={`group bg-white border rounded-3xl p-6 transition-all flex items-center gap-10 text-left ${
        event.is_agyntsync ? 'border-amber-100 hover:border-amber-200 hover:shadow-lg' : 'border-slate-100 hover:border-indigo-100 hover:shadow-lg'
      }`}
    >
      <div className="flex flex-col items-center justify-center w-16 shrink-0">
        <span className="text-3xl font-black text-slate-900 tracking-tighter mb-1 leading-none">{dateObj.getDate()}</span>
        <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">
          {dateObj.toLocaleString('en-US', { month: 'short' })}
        </span>
      </div>
      
      <div className="flex-1 min-w-0">
        <div className="flex flex-wrap items-center gap-3 mb-2">
          <h3 className="text-lg font-black text-slate-950 uppercase tracking-tighter group-hover:text-indigo-600 transition-colors truncate">
            {event.summary}
          </h3>
          {event.is_agyntsync && (
            <span className="px-2.5 py-0.5 bg-amber-500 text-white rounded-lg text-[8px] font-black uppercase tracking-wider whitespace-nowrap">
              AgyntSync Autopilot
            </span>
          )}
        </div>
        
        <p className="text-[11px] text-slate-500 leading-relaxed mb-3 truncate max-w-2xl font-medium">
          {event.description || 'No additional details.'}
        </p>

        <div className="flex flex-wrap items-center gap-6">
          <div className="flex items-center gap-2 text-slate-400">
            <Clock className="w-3.5 h-3.5" />
            <span className="text-[10px] font-bold uppercase tracking-widest whitespace-nowrap">
              {dateObj.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            </span>
          </div>
          
          {event.location && (
            <div className="flex items-center gap-2 text-slate-450">
              <MapPin className="w-3.5 h-3.5 text-slate-400" />
              <span className="text-[10px] font-bold uppercase tracking-widest truncate max-w-[200px]">
                {event.location}
              </span>
            </div>
          )}
        </div>
      </div>

      <div className="flex items-center gap-2 shrink-0">
         <button className="p-3 text-slate-200 hover:text-slate-400 transition-colors">
            <MoreHorizontal className="w-5 h-5" />
         </button>
      </div>
    </motion.div>
  );
};

const CalendarFilterItem: React.FC<{ label: string; color: string; checked: boolean }> = ({ label, color, checked }) => (
  <button className="w-full flex items-center justify-between px-4 py-3 rounded-2xl hover:bg-white hover:shadow-sm transition-all border border-transparent hover:border-slate-100 group">
    <div className="flex items-center gap-4">
      <div className={`w-3 h-3 rounded-full ${color} shadow-sm group-hover:scale-110 transition-transform`} />
      <span className="text-[11px] font-black text-slate-500 uppercase tracking-widest">{label}</span>
    </div>
    <div className={`w-5 h-5 rounded-lg border-2 flex items-center justify-center transition-colors ${checked ? 'bg-indigo-600 border-indigo-600' : 'border-slate-100'}`}>
       {checked && (
         <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={4} stroke="currentColor" className="w-3 h-3 text-white">
           <path strokeLinecap="round" strokeLinejoin="round" d="m4.5 12.75 6 6 9-13.5" />
         </svg>
       )}
    </div>
  </button>
);
