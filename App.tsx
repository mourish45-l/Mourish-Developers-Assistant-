
import React, { useState, useEffect, useRef } from 'react';
import { WebsiteInfo, ChatMessage } from './types';
import { getGeminiChatResponse } from './geminiService';

const INITIAL_INFO: WebsiteInfo = {
  name: "Mourish Developers",
  url: "https://mourishdevelopers.vercel.app",
  contactEmail: "contact@mourishdevelopers.com",
  pricing: "Custom quotes based on complexity. Typical MVP: $3k - $8k. Hourly consulting: $80/hr.",
  techStack: "React, Next.js, Flutter, Node.js, PostgreSQL, Tailwind CSS, and Google Gemini AI.",
  publishedDate: "2023",
  description: "Mourish Developers is a cutting-edge software agency building scalable digital products. We bridge the gap between complex ideas and seamless user experiences.",
  additionalInfo: "Our portfolio includes SaaS platforms, e-commerce engines, and AI-powered automation tools. We offer a free architectural review for all new clients."
};

const SUGGESTIONS = [
  "What services do you offer?",
  "Typical project timeline?",
  "How much for a Next.js app?",
  "Do you do mobile apps?"
];

const App: React.FC = () => {
  const [websiteInfo, setWebsiteInfo] = useState<WebsiteInfo>(INITIAL_INFO);
  const [messages, setMessages] = useState<ChatMessage[]>([
    { 
      role: 'model', 
      content: `Hi! I'm the **Mourish Developers Assistant**. Whether you're looking for a custom web app, mobile solution, or AI integration, I'm here to help. How can I assist you today?`, 
      timestamp: Date.now() 
    }
  ]);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTo({
        top: scrollRef.current.scrollHeight,
        behavior: 'smooth'
      });
    }
  }, [messages, isLoading]);

  const handleSendMessage = async (messageText: string) => {
    if (!messageText.trim() || isLoading) return;

    const userMsg: ChatMessage = { role: 'user', content: messageText, timestamp: Date.now() };
    setMessages(prev => [...prev, userMsg]);
    setInputValue('');
    setIsLoading(true);

    try {
      const responseText = await getGeminiChatResponse(websiteInfo, [...messages, userMsg], messageText);
      const modelMsg: ChatMessage = { role: 'model', content: responseText, timestamp: Date.now() };
      setMessages(prev => [...prev, modelMsg]);
    } catch (err) {
      setMessages(prev => [...prev, { 
        role: 'model', 
        content: "I encountered an error. Please try again or contact us directly.", 
        timestamp: Date.now() 
      }]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleInfoChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setWebsiteInfo(prev => ({ ...prev, [name]: value }));
  };

  return (
    <div className="flex flex-col md:flex-row h-screen bg-slate-50 overflow-hidden font-sans">
      {/* Mobile Sidebar Overlay */}
      {isEditing && (
        <div 
          className="fixed inset-0 bg-black/40 backdrop-blur-sm z-40 md:hidden"
          onClick={() => setIsEditing(false)}
        />
      )}

      {/* Sidebar - Context Configuration */}
      <aside className={`
        fixed inset-y-0 left-0 z-50 bg-white shadow-2xl md:shadow-none md:relative
        w-80 lg:w-96 border-r border-slate-200 flex flex-col transition-transform duration-300 ease-out
        ${isEditing ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}
      `}>
        <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
          <div className="flex items-center gap-2">
            <div className="p-2 bg-indigo-600 rounded-lg shadow-lg shadow-indigo-200">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
            </div>
            <span className="font-bold text-slate-800 tracking-tight">Agent Context</span>
          </div>
          <button onClick={() => setIsEditing(false)} className="md:hidden p-2 text-slate-400 hover:text-slate-600">
             <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-5 custom-scrollbar">
          <div className="space-y-4">
            <div>
              <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Agency Name</label>
              <input name="name" value={websiteInfo.name} onChange={handleInfoChange} className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 focus:outline-none transition-all text-sm font-medium text-slate-700" />
            </div>
            <div>
              <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Portfolio Link</label>
              <input name="url" value={websiteInfo.url} onChange={handleInfoChange} className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 focus:outline-none transition-all text-sm font-medium text-slate-700" />
            </div>
            <div>
              <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Service Pricing</label>
              <textarea name="pricing" value={websiteInfo.pricing} onChange={handleInfoChange} rows={2} className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 focus:outline-none transition-all text-sm font-medium text-slate-700 resize-none" />
            </div>
            <div>
              <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Technical Stack</label>
              <input name="techStack" value={websiteInfo.techStack} onChange={handleInfoChange} className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 focus:outline-none transition-all text-sm font-medium text-slate-700" />
            </div>
            <div>
              <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Mission Description</label>
              <textarea name="description" value={websiteInfo.description} onChange={handleInfoChange} rows={3} className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 focus:outline-none transition-all text-sm font-medium text-slate-700 resize-none" />
            </div>
          </div>
          
          <div className="pt-6 border-t border-slate-100">
            <div className="p-4 bg-indigo-50/50 rounded-2xl border border-indigo-100/50">
              <h4 className="text-[11px] font-bold text-indigo-600 uppercase mb-1 tracking-wider">Pro Tip</h4>
              <p className="text-xs text-indigo-700/80 leading-relaxed italic">
                The AI uses this data as its "ground truth". Update it to change its knowledge instantly.
              </p>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Chat Interface */}
      <main className="flex-1 flex flex-col h-full bg-white relative">
        {/* Responsive Header */}
        <header className="px-6 py-4 border-b border-slate-100 flex items-center justify-between sticky top-0 bg-white/90 backdrop-blur-md z-30">
          <div className="flex items-center gap-4">
            <button 
              onClick={() => setIsEditing(true)} 
              className="md:hidden p-2 text-slate-500 hover:bg-slate-100 rounded-xl transition-all active:scale-90"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h7" />
              </svg>
            </button>
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 bg-gradient-to-br from-indigo-600 to-violet-700 rounded-2xl flex items-center justify-center text-white font-black text-xl shadow-xl shadow-indigo-200 ring-2 ring-white">
                M
              </div>
              <div>
                <h1 className="text-base font-bold text-slate-900 leading-none mb-1">{websiteInfo.name} Assistant</h1>
                <div className="flex items-center gap-1.5">
                  <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse shadow-[0_0_8px_rgba(16,185,129,0.5)]"></div>
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Digital Strategist</span>
                </div>
              </div>
            </div>
          </div>
          <div className="hidden sm:flex items-center gap-3">
             <a href={websiteInfo.url} target="_blank" rel="noopener noreferrer" className="px-4 py-2 text-xs font-bold text-indigo-600 bg-indigo-50/80 rounded-full hover:bg-indigo-600 hover:text-white transition-all duration-300 flex items-center gap-2 border border-indigo-100">
               Live Portal
               <svg xmlns="http://www.w3.org/2000/svg" className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
               </svg>
             </a>
          </div>
        </header>

        {/* Message Feed */}
        <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 md:p-8 space-y-6 custom-scrollbar scroll-smooth">
          <div className="max-w-3xl mx-auto space-y-8">
            {messages.map((msg, idx) => (
              <div key={idx} className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}>
                <div className={`
                  group relative px-5 py-4 rounded-3xl shadow-sm text-sm md:text-base leading-relaxed transition-all duration-300
                  ${msg.role === 'user' 
                    ? 'bg-indigo-600 text-white rounded-tr-none shadow-indigo-100 hover:shadow-indigo-200' 
                    : 'bg-white border border-slate-200 text-slate-800 rounded-tl-none hover:border-indigo-200 shadow-slate-100/50'}
                `}>
                  <div className="markdown-content">
                    {msg.content}
                  </div>
                  <div className={`absolute -bottom-5 whitespace-nowrap text-[9px] font-bold uppercase tracking-widest opacity-0 group-hover:opacity-100 transition-opacity ${msg.role === 'user' ? 'right-1 text-indigo-400' : 'left-1 text-slate-400'}`}>
                    {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </div>
                </div>
              </div>
            ))}
            
            {isLoading && (
              <div className="flex justify-start">
                <div className="bg-white border border-slate-200 rounded-3xl rounded-tl-none px-6 py-4 shadow-sm">
                  <div className="flex gap-1.5 items-center">
                    <div className="w-1.5 h-1.5 bg-indigo-600 rounded-full animate-bounce [animation-duration:800ms]"></div>
                    <div className="w-1.5 h-1.5 bg-indigo-600 rounded-full animate-bounce [animation-duration:800ms] [animation-delay:-150ms]"></div>
                    <div className="w-1.5 h-1.5 bg-indigo-600 rounded-full animate-bounce [animation-duration:800ms] [animation-delay:-300ms]"></div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Suggestions & Input Area */}
        <div className="p-4 md:p-8 pt-0 bg-white">
          <div className="max-w-3xl mx-auto">
            {/* Quick Chips */}
            {messages.length < 5 && !isLoading && (
              <div className="flex flex-wrap gap-2 mb-6 animate-fade-in">
                {SUGGESTIONS.map((s, i) => (
                  <button 
                    key={i} 
                    onClick={() => handleSendMessage(s)}
                    className="px-4 py-2 bg-slate-50 border border-slate-200 text-slate-600 rounded-full text-xs font-semibold hover:border-indigo-500 hover:text-indigo-600 hover:bg-white transition-all duration-200 active:scale-95"
                  >
                    {s}
                  </button>
                ))}
              </div>
            )}

            <form 
              onSubmit={(e) => { e.preventDefault(); handleSendMessage(inputValue); }} 
              className="relative group"
            >
              <input 
                type="text"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                placeholder={`Ask anything about ${websiteInfo.name}...`}
                disabled={isLoading}
                className="w-full pl-6 pr-16 py-4 md:py-5 bg-slate-50 border border-slate-200 rounded-[2rem] focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 focus:outline-none transition-all disabled:opacity-50 text-slate-800 text-sm md:text-base shadow-sm group-hover:bg-white"
              />
              <button 
                type="submit"
                disabled={!inputValue.trim() || isLoading}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-3 md:p-3.5 bg-indigo-600 text-white rounded-full font-bold hover:bg-indigo-700 active:scale-95 transition-all disabled:bg-slate-300 flex items-center justify-center shadow-lg shadow-indigo-200"
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 md:h-6 md:w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 12h14M12 5l7 7-7 7" />
                </svg>
              </button>
            </form>
            
            <div className="flex flex-col sm:flex-row justify-between items-center gap-2 mt-5 px-2">
               <div className="flex items-center gap-3">
                 <span className="text-[10px] text-slate-400 uppercase tracking-widest font-black">Powered by Gemini 3 Flash</span>
                 <div className="w-1 h-1 bg-slate-300 rounded-full hidden sm:block"></div>
                 <span className="text-[10px] text-slate-400 uppercase tracking-widest font-black hidden sm:block">Encrypted Session</span>
               </div>
               <div className="text-[10px] text-slate-300 font-medium">
                 v2.4.0 • Mourish Digital Assets
               </div>
            </div>
          </div>
        </div>
      </main>

      <style dangerouslySetInnerHTML={{ __html: `
        .custom-scrollbar::-webkit-scrollbar { width: 4px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: #e2e8f0; border-radius: 10px; }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: #cbd5e1; }
        
        .markdown-content b, .markdown-content strong { font-weight: 800; }
        .markdown-content p:not(:last-child) { margin-bottom: 0.5rem; }
        
        @keyframes fade-in {
          from { opacity: 0; transform: translateY(5px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-fade-in { animation: fade-in 0.4s ease-out forwards; }
      `}} />
    </div>
  );
};

export default App;
