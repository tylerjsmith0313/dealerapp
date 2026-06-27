import React, { useState } from 'react';
import { X, Loader2, Sparkles, Paperclip, Smile, Send } from 'lucide-react';
import { GoogleGenAI } from "@google/genai";
import { useApp } from '../../App';

export const EmailComposer: React.FC<{ 
  to: string; 
  subject?: string; 
  body?: string; 
  contactId?: string;
  onSend: (data: { to: string; subject: string; body: string; contact_id: string }) => void;
  onCancel: () => void;
}> = ({ to: initialTo = '', subject: initialSubject = '', body: initialBody = '', contactId = '', onSend, onCancel }) => {
  const { tenantId } = useApp();
  const [to, setTo] = useState(initialTo);
  const [subject, setSubject] = useState(initialSubject);
  const [body, setBody] = useState(initialBody);
  const [isSending, setIsSending] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);

  const handleAiGenerate = async () => {
    if (!to && !subject) return;
    setIsGenerating(true);
    try {
      const apiKey = process.env.GEMINI_API_KEY || process.env.API_KEY;
      if (!apiKey) throw new Error("API key missing");
      const ai = new GoogleGenAI({ apiKey });
      const chat = ai.chats.create({ 
        model: "gemini-3-flash-preview",
        config: {
          systemInstruction: "You are a professional business email assistant. Compose concise, direct, and professional emails based on the provided context."
        }
      });
      
      const prompt = `Compose a professional business email to ${to}. 
      Subject context: ${subject || 'General Outreach'}.
      Initial body context: ${body}.
      
      Return only the email body.`;

      const result = await chat.sendMessage({ message: prompt });
      setBody(result.text);
    } catch (error) {
      console.error("AI generation failed:", error);
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="bg-white border-2 border-black rounded-none shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] overflow-hidden animate-in fade-in zoom-in duration-300 max-w-2xl mx-auto w-full">
      <div className="bg-zinc-100 px-6 py-4 border-b-2 border-black flex items-center justify-between">
        <h3 className="text-[12px] font-black text-black uppercase tracking-[0.2em]">Communication Dispatch</h3>
        <button onClick={onCancel} className="p-1 hover:bg-zinc-200 transition-colors border border-transparent hover:border-black">
          <X className="w-4 h-4 text-black" />
        </button>
      </div>

      <div className="p-6 space-y-6">
        <div className="space-y-4">
          <div className="flex items-center gap-4 border-b border-zinc-100 pb-2">
            <label className="text-[10px] font-black text-zinc-400 w-16 uppercase tracking-widest">Recipient</label>
            <input 
              type="text" 
              value={to} 
              onChange={(e) => setTo(e.target.value)}
              placeholder="recipient@example.com"
              className="flex-1 bg-transparent border-none focus:ring-0 text-[13px] font-bold text-black placeholder:text-zinc-300"
            />
          </div>
          <div className="flex items-center gap-4 border-b border-zinc-100 pb-2">
            <label className="text-[10px] font-black text-zinc-400 w-16 uppercase tracking-widest">Subject</label>
            <input 
              type="text" 
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="Outreach: Neural Network Implementation"
              className="flex-1 bg-transparent border-none focus:ring-0 text-[13px] font-bold text-black placeholder:text-zinc-300"
            />
          </div>
        </div>

        <div className="relative">
          <textarea 
            value={body}
            onChange={(e) => setBody(e.target.value)}
            placeholder="Compose communication requirements..."
            className="w-full h-80 bg-zinc-50 border-2 border-zinc-100 p-6 text-[13px] font-medium leading-relaxed text-black focus:outline-none focus:border-black transition-all resize-none placeholder:text-zinc-300"
          />
          <button 
            onClick={handleAiGenerate}
            disabled={isGenerating}
            className="absolute bottom-4 right-4 p-3 bg-white border-2 border-black rounded-none hover:bg-zinc-50 transition-all flex items-center gap-2 group shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] active:translate-x-[1px] active:translate-y-[1px] active:shadow-none"
          >
            {isGenerating ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4 text-black" />}
            <span className="text-[10px] font-black uppercase tracking-widest">Write with AI</span>
          </button>
        </div>

        <div className="flex items-center justify-between pt-4">
          <div className="flex items-center gap-2">
            <button className="p-3 bg-white border border-zinc-200 hover:border-black transition-all">
              <Paperclip className="w-4 h-4 text-zinc-400" />
            </button>
            <button className="p-3 bg-white border border-zinc-200 hover:border-black transition-all">
              <Smile className="w-4 h-4 text-zinc-400" />
            </button>
          </div>
          
          <div className="flex gap-4">
            <button 
              onClick={() => onSend({ to, subject, body, contact_id: contactId })}
              disabled={isSending || !to || !subject || !body}
              className="px-10 py-4 bg-black text-white text-[11px] font-black uppercase tracking-[0.2em] hover:bg-zinc-800 transition-all flex items-center gap-3 disabled:opacity-50 disabled:cursor-not-allowed shadow-[4px_4px_0px_0px_rgba(0,0,0,0.2)]"
            >
              {isSending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
              Dispatch Node
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
