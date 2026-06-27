
import React from 'react';

interface NodeItem {
  id: string;
  label: string;
  icon: React.ReactNode;
}

const LinkedInIcon = () => <svg className="w-7 h-7" fill="currentColor" viewBox="0 0 24 24"><path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z"/></svg>;
const MailIcon = () => <svg className="w-7 h-7" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}><path d="M21.75 6.75v10.5a2.25 2.25 0 0 1-2.25 2.25h-15a2.25 2.25 0 0 1-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0 0 19.5 4.5h-15a2.25 2.25 0 0 0-2.25 2.25m19.5 0v.243a2.25 2.25 0 0 1-1.07 1.916l-7.5 4.615a2.25 2.25 0 0 1-2.36 0L3.32 8.91a2.25 2.25 0 0 1-1.07-1.916V6.75" /></svg>;
const SmsIcon = () => <svg className="w-7 h-7" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}><path d="M10.5 1.5H8.25A2.25 2.25 0 0 0 6 3.75v16.5a2.25 2.25 0 0 0 2.25 2.25h7.5A2.25 2.25 0 0 0 18 20.25V3.75a2.25 2.25 0 0 0-2.25-2.25H13.5m-3 0V3h3V1.5m-3 0h3m-3 18.75h3" /></svg>;
const GiftIcon = () => <svg className="w-7 h-7" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}><path d="M21 8.25h-18v-2.25a1.125 1.125 0 0 1 1.125-1.125h4.144a1.125 1.125 0 0 1 .796.33l1.183 1.183h2.32l1.183-1.183a1.125 1.125 0 0 1 .796-.33h4.144c.621 0 1.125.504 1.125 1.125v2.25Z" /><path d="M3 8.25v11.625A1.125 1.125 0 0 0 4.125 21h15.75A1.125 1.125 0 0 0 21 19.875V8.25" /><path d="M12 21V8.25" /><path d="M3 13.5h18" /></svg>;
const PostCardIcon = () => <svg className="w-7 h-7" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}><path d="M6 12 3.269 3.125A59.769 59.769 0 0 1 21.485 12 59.768 59.768 0 0 1 3.27 20.875L5.999 12Zm0 0h7.5" /></svg>;
const VisitIcon = () => <svg className="w-7 h-7" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}><path d="M15 10.5a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z" /><path d="M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25s-7.5-4.108-7.5-11.25a7.5 7.5 0 1 1 15 0Z" /></svg>;

const NODES: NodeItem[] = [
  { id: 'LINKEDIN', label: 'LinkedIn', icon: <LinkedInIcon /> },
  { id: 'EMAIL', label: 'Email', icon: <MailIcon /> },
  { id: 'SMS', label: 'SMS', icon: <SmsIcon /> },
  { id: 'PHYSICAL_GIFT', label: 'Physical Gift', icon: <GiftIcon /> },
  { id: 'POST_CARD', label: 'Post Card', icon: <PostCardIcon /> },
  { id: 'DIRECT_VISIT', label: 'Direct Visit', icon: <VisitIcon /> },
];

const NodeCard: React.FC<{ 
  node: NodeItem; 
  isSelected: boolean; 
  onToggle: (id: string) => void 
}> = ({ node, isSelected, onToggle }) => (
  <button
    onClick={() => onToggle(node.id)}
    className={`flex flex-col items-center justify-center p-10 rounded-[32px] border-2 transition-all duration-300 group hover:shadow-xl ${
      isSelected 
        ? 'bg-white border-indigo-500 shadow-indigo-100 ring-4 ring-indigo-50/50' 
        : 'bg-white border-slate-100 hover:border-indigo-100 shadow-sm'
    }`}
  >
    <div className={`w-14 h-14 rounded-2xl flex items-center justify-center mb-6 transition-colors ${
      isSelected ? 'bg-indigo-50 text-indigo-600' : 'bg-slate-50 text-slate-300 group-hover:text-indigo-400'
    }`}>
      {node.icon}
    </div>
    <span className={`text-[10px] font-normal ${
      isSelected ? 'text-indigo-600' : 'text-black group-hover:text-slate-600'
    }`}>
      {node.label}
    </span>
  </button>
);

interface OutreachNodesGridProps {
  selectedNodes: string[];
  onToggle: (id: string) => void;
}

export const OutreachNodesGrid: React.FC<OutreachNodesGridProps> = ({ selectedNodes, onToggle }) => {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
      {NODES.map((node) => (
        <NodeCard 
          key={node.id} 
          node={node} 
          isSelected={selectedNodes.includes(node.id)} 
          onToggle={onToggle} 
        />
      ))}
    </div>
  );
};
