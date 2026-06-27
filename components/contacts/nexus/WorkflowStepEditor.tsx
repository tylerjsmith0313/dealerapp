import React, { useState } from 'react';

interface Link {
  label: string;
  url: string;
}

interface Doc {
  label: string;
}

interface WorkflowStepEditorProps {
  step: {
    id: string;
    title: string;
    description: string;
    notes?: string;
    links?: Link[];
    docs?: Doc[];
    type: string;
  };
  onClose: () => void;
  onSave: (data: any) => void;
}

export const WorkflowStepEditor: React.FC<WorkflowStepEditorProps> = ({ step, onClose, onSave }) => {
  const [title, setTitle] = useState(step.title);
  const [desc, setDesc] = useState(step.description);
  const [notes, setNotes] = useState(step.notes || '');
  const [links, setLinks] = useState<Link[]>(step.links || []);
  const [docs, setDocs] = useState<Doc[]>(step.docs || []);

  const addLink = () => {
    const label = prompt('Enter Link Label:');
    const url = prompt('Enter Link URL:');
    if (label && url) setLinks([...links, { label, url }]);
  };

  const addDoc = () => {
    const label = prompt('Enter Document Name:');
    if (label) setDocs([...docs, { label }]);
  };

  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 lg:p-12">
      <div 
        className="absolute inset-0 bg-slate-900/60 backdrop-blur-md animate-in fade-in duration-300"
        onClick={onClose}
      />
      
      <div className="relative bg-white rounded-[42px] shadow-2xl w-full max-w-2xl overflow-hidden animate-in zoom-in-95 duration-500 border border-white">
        {/* Header */}
        <div className="p-8 pb-6 border-b border-slate-50 flex justify-between items-center bg-slate-50/20">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-indigo-600 rounded-2xl flex items-center justify-center text-white shadow-lg shadow-indigo-100">
               <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="m16.862 4.487 1.687-1.688a1.875 1.875 0 1 1 2.652 2.652L6.832 19.82a4.5 4.5 0 0 1-1.897 1.13l-2.685.8.8-2.685a4.5 4.5 0 0 1 1.13-1.897L16.863 4.487Zm0 0L19.5 7.125" />
              </svg>
            </div>
            <div>
              <h2 className="text-sm font-normal text-black leading-none mb-1">Step Configuration</h2>
              <p className="text-[9px] font-normal text-indigo-500">Adjusting Neural Logic for {step.id}</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2.5 bg-white hover:bg-slate-50 border border-slate-100 rounded-xl text-slate-300 hover:text-slate-500 transition-all">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={3}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className="p-8 space-y-8 max-h-[70vh] overflow-y-auto custom-scrollbar">
          {/* Main Details */}
          <div className="grid grid-cols-1 gap-6">
            <div>
              <label className="block text-[9px] font-normal text-slate-300 mb-2 ml-1">Title</label>
              <input 
                type="text" 
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full px-6 py-4 bg-slate-50 border border-slate-100 rounded-2xl text-[11px] font-normal text-black focus:outline-none focus:ring-4 focus:ring-indigo-500/5 focus:bg-white transition-all"
              />
            </div>
            <div>
              <label className="block text-[9px] font-normal text-slate-300 mb-2 ml-1">Protocol Description</label>
              <input 
                type="text" 
                value={desc}
                onChange={(e) => setDesc(e.target.value)}
                className="w-full px-6 py-4 bg-slate-50 border border-slate-100 rounded-2xl text-[11px] font-normal text-black focus:outline-none focus:ring-4 focus:ring-indigo-500/5 focus:bg-white transition-all"
              />
            </div>
          </div>

          {/* Neural Notes */}
          <div>
            <label className="block text-[9px] font-normal text-slate-300 mb-3 ml-1">Neural Instructions & Notes</label>
            <textarea 
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Define behavioral constraints or logic refinements..."
              className="w-full h-32 p-6 bg-slate-50 border border-slate-100 rounded-[32px] text-[11px] font-normal text-black placeholder-slate-300 focus:outline-none focus:ring-4 focus:ring-indigo-500/5 focus:bg-white transition-all resize-none custom-scrollbar"
            />
          </div>

          {/* Attachments Section */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Links */}
            <div className="space-y-4">
              <div className="flex justify-between items-center px-1">
                <h3 className="text-[10px] font-normal text-slate-800">Logic Links</h3>
                <button onClick={addLink} className="text-[9px] font-normal text-indigo-500 hover:text-indigo-700">+ Add Link</button>
              </div>
              <div className="space-y-2">
                {links.map((link, i) => (
                  <div key={i} className="flex items-center justify-between p-4 bg-indigo-50/50 border border-indigo-100 rounded-2xl group">
                    <span className="text-[10px] font-normal text-indigo-700">{link.label}</span>
                    <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button onClick={() => setLinks(links.filter((_, idx) => idx !== i))} className="text-slate-300 hover:text-rose-500">
                        <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M6 18L18 6M6 6l12 12" /></svg>
                      </button>
                    </div>
                  </div>
                ))}
                {links.length === 0 && <p className="text-[9px] italic text-slate-300 px-1">No external links established.</p>}
              </div>
            </div>

            {/* Documents */}
            <div className="space-y-4">
              <div className="flex justify-between items-center px-1">
                <h3 className="text-[10px] font-normal text-slate-800">Step Assets</h3>
                <button onClick={addDoc} className="text-[9px] font-normal text-indigo-500 hover:text-indigo-700">+ Add Doc</button>
              </div>
              <div className="space-y-2">
                {docs.map((doc, i) => (
                  <div key={i} className="flex items-center justify-between p-4 bg-emerald-50/50 border border-emerald-100 rounded-2xl group">
                    <div className="flex items-center gap-3">
                      <svg className="w-3.5 h-3.5 text-emerald-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" strokeWidth={2.5}/></svg>
                      <span className="text-[10px] font-normal text-emerald-700">{doc.label}</span>
                    </div>
                    <button onClick={() => setDocs(docs.filter((_, idx) => idx !== i))} className="opacity-0 group-hover:opacity-100 text-slate-300 hover:text-rose-500 transition-all">
                      <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M6 18L18 6M6 6l12 12" /></svg>
                    </button>
                  </div>
                ))}
                {docs.length === 0 && <p className="text-[9px] italic text-slate-300 px-1">No asset packets attached.</p>}
              </div>
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="p-8 pt-6 border-t border-slate-50 bg-slate-50/30 flex gap-4">
          <button onClick={onClose} className="flex-1 py-4 text-[11px] font-normal text-slate-400 hover:text-slate-600 transition-colors">
            Discard Changes
          </button>
          <button 
            onClick={() => onSave({ title, desc, notes, links, docs })}
            className="flex-[2] py-4 bg-slate-900 text-white rounded-2xl text-[11px] font-normal hover:bg-black transition-all active:scale-95 shadow-xl shadow-slate-200"
          >
            Commit Adjustments
          </button>
        </div>
      </div>
    </div>
  );
};