import React from 'react';
import { 
  Mail, Phone, Calendar, UserPlus, UserMinus, 
  FileText, Video, Info, Brain, Send, Mailbox, 
  Gift, MessageSquare, Clock, UserCheck, Link, 
  ThumbsUp, MessageCircle, Share2, LucideIcon 
} from 'lucide-react';

export interface NodeTemplate {
  label: string;
  description: string;
  icon: LucideIcon;
  color: string;
  type: 'trigger' | 'knowledge' | 'skill' | 'social';
}

export const NODE_TEMPLATES: NodeTemplate[] = [
  // Signals
  { label: 'Email', description: 'Email engagement tracking', icon: Mail, color: '#6366F1', type: 'trigger' },
  { label: 'Call', description: 'Voice outreach tracking', icon: Phone, color: '#10B981', type: 'trigger' },
  { label: 'Appointment', description: 'Meeting lifecycle tracking', icon: Calendar, color: '#F59E0B', type: 'trigger' },
  { label: 'Received Referral', description: 'New lead from network', icon: UserPlus, color: '#EC4899', type: 'trigger' },
  { label: 'Unsubscribe', description: 'Opt-out request', icon: UserMinus, color: '#EF4444', type: 'trigger' },
  
  // Knowledge
  { label: 'Send Case Study', description: 'Relevant success story', icon: FileText, color: '#8B5CF6', type: 'knowledge' },
  { label: 'Send Marketing Video', description: 'Product demo or hook', icon: Video, color: '#F43F5E', type: 'knowledge' },
  { label: 'Send Product Info', description: 'Specs and pricing', icon: Info, color: '#06B6D4', type: 'knowledge' },
  
  // Skills
  { label: 'Reasoning Engine', description: 'Neural mapping of intent', icon: Brain, color: '#A855F7', type: 'skill' },
  { label: 'Send Mailer', description: 'Physical direct mail', icon: Send, color: '#6366F1', type: 'skill' },
  { label: 'Send Letter', description: 'Handwritten note', icon: Mailbox, color: '#10B981', type: 'skill' },
  { label: 'Send Gift', description: 'Branded merchandise', icon: Gift, color: '#F59E0B', type: 'skill' },
  { label: 'Send Email', description: 'Automated follow-up', icon: Mail, color: '#6366F1', type: 'skill' },
  { label: 'Schedule Call', description: 'Calendar coordination', icon: Phone, color: '#10B981', type: 'skill' },
  { label: 'Schedule Visit', description: 'On-site meeting', icon: Clock, color: '#F59E0B', type: 'skill' },
  { label: 'Retarget on Social', description: 'Ad pixel tracking', icon: UserCheck, color: '#EC4899', type: 'skill' },
  { label: 'Ask for Referral', description: 'Network expansion', icon: Link, color: '#8B5CF6', type: 'skill' },
  
  // Social Media
  { label: 'Request', description: 'Connection request', icon: UserPlus, color: '#3B82F6', type: 'social' },
  { label: 'Connect', description: 'Direct connection', icon: Link, color: '#3B82F6', type: 'social' },
  { label: 'Like', description: 'Engagement on post', icon: ThumbsUp, color: '#3B82F6', type: 'social' },
  { label: 'Comment', description: 'Strategic response', icon: MessageCircle, color: '#3B82F6', type: 'social' },
  { label: 'Share', description: 'Content distribution', icon: Share2, color: '#3B82F6', type: 'social' },
  { label: 'Message', description: 'Direct message', icon: MessageSquare, color: '#3B82F6', type: 'social' },
];

export const Sidebar: React.FC = () => {
  const sections = [
    { title: 'Signals', type: 'trigger' },
    { title: 'Knowledge', type: 'knowledge' },
    { title: 'Skills', type: 'skill' },
    { title: 'Social Media', type: 'social' },
  ];

  return (
    <div className="w-72 h-full bg-white border-r border-slate-100 flex flex-col overflow-hidden">
      <div className="p-6 border-b border-slate-50">
        <div className="flex items-center gap-3 mb-1">
          <div className="w-8 h-8 rounded-xl bg-indigo-600 flex items-center justify-center">
            <Brain className="w-5 h-5 text-white" />
          </div>
          <h1 className="text-xl font-display font-bold text-slate-900">Liquid Intel</h1>
        </div>
        <p className="text-[10px] font-mono uppercase tracking-[0.2em] text-slate-400">Neural Flow Architect</p>
      </div>
      
      <div className="flex-1 overflow-y-auto custom-scrollbar p-4 space-y-8">
        {sections.map(section => (
          <div key={section.title}>
            <h2 className="text-[10px] font-mono uppercase tracking-widest text-slate-400 mb-4 px-2">
              {section.title}
            </h2>
            <div className="space-y-1">
              {NODE_TEMPLATES.filter(t => t.type === section.type).map(template => (
                <div 
                  key={template.label}
                  draggable
                  onDragStart={(e) => {
                    e.dataTransfer.setData('application/react-node-template', JSON.stringify(template));
                  }}
                  className="group flex items-center gap-3 p-2 rounded-xl hover:bg-slate-50 transition-all cursor-grab active:cursor-grabbing"
                >
                  <div className="w-10 h-10 rounded-xl bg-slate-50 flex items-center justify-center group-hover:bg-white group-hover:shadow-sm transition-all">
                    <template.icon className="w-5 h-5" style={{ color: template.color }} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-slate-700 truncate">{template.label}</p>
                    <p className="text-[10px] text-slate-400 truncate">{template.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
