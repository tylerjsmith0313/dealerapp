import React from 'react';

type NodeType = 'HTTP_RECEIVE' | 'API_CALL' | 'TIMER' | 'NOTIF';

interface WorkflowNodeProps {
  type: NodeType;
  title: string;
  description: string;
  isFirst?: boolean;
  isLast?: boolean;
  isCompact?: boolean;
  onClick?: () => void;
}

export const WorkflowNode: React.FC<WorkflowNodeProps> = ({ type, title, description, isFirst, isLast, isCompact, onClick }) => {
  const getIcon = () => {
    switch (type) {
      case 'HTTP_RECEIVE': return <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={3}><path d="M7 16V4m0 0L3 8m4-4l4 4m6 0v12m0 0l4-4m-4 4l-4-4" /></svg>;
      case 'API_CALL': return <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={3}><path d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>;
      case 'TIMER': return <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={3}><path d="M12 6v6h4.5m4.5 0a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" /></svg>;
      case 'NOTIF': return <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={3}><path d="M14.857 17.082a23.848 23.848 0 0 0 5.454-1.31A8.967 8.967 0 0 1 18 9.75V9A6 6 0 0 0 6 9v.75a8.967 8.967 0 0 1-2.312 6.022c1.733.64 3.56 1.085 5.455 1.31m5.714 0a24.255 24.255 0 0 1-5.714 0m5.714 0a3 3 0 1 1-5.714 0" /></svg>;
    }
  };

  const getStepLabel = (type: NodeType) => {
    switch(type) {
      case 'HTTP_RECEIVE': return 'RECEIVE';
      case 'API_CALL': return 'API CALL';
      case 'TIMER': return 'TIMER';
      case 'NOTIF': return 'NOTIFY';
      default: return type;
    }
  };

  return (
    <button 
      onClick={onClick}
      className="relative group w-full text-left focus:outline-none"
    >
      <div className={`relative z-10 bg-white border border-slate-100 rounded-[28px] shadow-sm group-hover:shadow-xl group-hover:-translate-y-1 transition-all duration-300 hover:border-indigo-200 ${isCompact ? 'p-4' : 'p-6'}`}>
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2.5">
            <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></div>
            <span className="text-[8px] font-normal text-slate-300">{getStepLabel(type)} STEP</span>
          </div>
          <div className="w-1.5 h-1.5 bg-emerald-400 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"></div>
        </div>

        <div className={`flex items-center ${isCompact ? 'gap-3' : 'gap-5'}`}>
          <div className={`${isCompact ? 'w-8 h-8' : 'w-10 h-10'} bg-slate-50 rounded-xl flex items-center justify-center text-slate-300 group-hover:bg-indigo-50 group-hover:text-indigo-500 transition-colors flex-shrink-0`}>
            {getIcon()}
          </div>
          <div className="min-w-0">
            <h4 className={`${isCompact ? 'text-[9px]' : 'text-[11px]'} font-normal text-black tracking-tight mb-0.5 truncate`}>{title}</h4>
            <p className={`${isCompact ? 'text-[8px]' : 'text-[9px]'} font-normal text-slate-400 truncate`}>{description}</p>
          </div>
        </div>

        {/* Click indicator */}
        <div className="absolute right-4 bottom-4 opacity-0 group-hover:opacity-100 transition-all translate-x-2 group-hover:translate-x-0">
          <svg className="w-3 h-3 text-indigo-400" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={3}>
            <path strokeLinecap="round" strokeLinejoin="round" d="m8.25 4.5 7.5 7.5-7.5 7.5" />
          </svg>
        </div>
      </div>
    </button>
  );
};