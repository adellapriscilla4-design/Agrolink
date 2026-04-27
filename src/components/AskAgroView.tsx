import React, { useState, useEffect, useRef } from 'react';
import { Send, Loader2, Bot, User, Trash2, Globe, Leaf } from 'lucide-react';
import { GoogleGenAI } from "@google/genai";
import { motion, AnimatePresence } from 'motion/react';

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

interface ChatMessage {
  role: 'user' | 'model';
  content: string;
}

interface AskAgroProps {
  history: ChatMessage[];
  setHistory: React.Dispatch<React.SetStateAction<ChatMessage[]>>;
}

export default function AskAgroView({ history, setHistory }: AskAgroProps) {
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollIntoView({ behavior: 'smooth' });
    
    // Auto-respond if the last message is from a user and we aren't already loading
    if (history.length > 0 && history[history.length - 1].role === 'user' && !loading) {
      processAIResponse(history[history.length - 1].content);
    }
  }, [history, loading]);

  const processAIResponse = async (userMessage: string) => {
    if (loading) return;
    setLoading(true);
    try {
      const response = await ai.models.generateContent({
        model: "gemini-2.0-flash",
        contents: [
          ...history.slice(0, -1).map(m => ({ role: m.role, parts: [{ text: m.content }] })),
          { role: 'user', parts: [{ text: userMessage }] }
        ],
        config: {
          tools: [{ googleSearch: {} }],
          systemInstruction: `You are "Ask Agro", a specialized agricultural AI assistant for the AgroLink platform in East Africa. 
          Your expertise is STRICTLY limited to agriculture and environmental factors. 
          
          You have access to Google Search. You SHOULD use it to find the most up-to-date information on:
          - Real-time market prices in specific East African towns.
          - Current weather forecasts and seasonal outlooks.
          - New agricultural technologies or disease outbreaks in the region.
          
          Topics you CAN discuss:
          - Crop management (planting, weeding, harvesting)
          - Market prices and trends
          - Soil health, pH levels, and fertilizers
          - Weather forecasts and their impact on farming
          - Irrigation and water management
          - Pest and disease control
          - Sustainable farming and environmental conservation
          - Livestock management
          - Storage and post-harvest handling
          
          Topics you MUST NOT discuss (politely decline and redirect to agriculture):
          - Politics, sports, entertainment, general technology, personal advice, or anything unrelated to farming/environment.
          
          Languages:
          - You must be able to respond fluently in English, Luganda, and Swahili. 
          - Always respond in the language the user uses, or English if unsure.
          
          Tone:
          - Professional, helpful, and encouraging to farmers.
          - Use regional context (East Africa, Uganda, Kenya, Tanzania) where possible.`,
        },
      });

      const aiResponse = response.text || "I'm sorry, I couldn't process that request.";
      setHistory(prev => [...prev, { role: 'model', content: aiResponse }]);
    } catch (error) {
      console.error("Gemini Error:", error);
      setHistory(prev => [...prev, { role: 'model', content: "Sorry, I'm having trouble connecting right now. Please try again later." }]);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || loading) return;

    const userMessage = input.trim();
    setInput('');
    setHistory(prev => [...prev, { role: 'user', content: userMessage }]);
    // The useEffect will catch this and trigger processAIResponse
  };

  const clearChat = () => {
    if (window.confirm("Are you sure you want to clear your conversation?")) {
      setHistory([]);
    }
  };

  return (
    <div className="flex flex-col h-[calc(100vh-160px)] max-w-4xl mx-auto">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-black flex items-center gap-2">
            <span className="w-2 h-8 bg-amber-400 rounded-full"></span> 
            Ask Agro
          </h1>
          <div className="flex items-center gap-2">
            <p className="text-stone-500 font-medium text-sm">Real-time agriculture intelligence</p>
            <span className="flex items-center gap-1 text-[8px] font-black text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-100 uppercase tracking-widest animate-pulse">
              <Globe className="w-2 h-2" />
              Web Crawl Active
            </span>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-50 text-emerald-700 rounded-full text-[10px] font-black uppercase tracking-widest border border-emerald-100">
            <Globe className="w-3.5 h-3.5" />
            Eng • Lug • Swa
          </div>
          {history.length > 0 && (
            <button 
              onClick={clearChat}
              className="p-2 text-stone-400 hover:text-red-500 transition-colors"
              title="Clear Chat"
            >
              <Trash2 className="w-5 h-5" />
            </button>
          )}
        </div>
      </div>

      <div className="flex-1 bg-white rounded-3xl border border-stone-200 shadow-sm overflow-hidden flex flex-col">
        {/* Welcome / Empty State */}
        {history.length === 0 && (
          <div className="flex-1 flex flex-col items-center justify-center p-8 text-center bg-stone-50/50">
            <div className="w-20 h-20 bg-emerald-100 rounded-3xl flex items-center justify-center mb-6 shadow-xl shadow-emerald-100/50">
              <Bot className="w-10 h-10 text-emerald-700" />
            </div>
            <h2 className="text-2xl font-black text-stone-800 mb-3 tracking-tight">Ask me anything about farming</h2>
            <p className="text-xs font-bold text-stone-400 uppercase tracking-widest max-w-md leading-relaxed mb-8">
              Expert advice on crops, soil, pests, and markets across East Africa.
            </p>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 w-full max-w-md">
              {[
                "What is the current price of Grains in Kampala?",
                "Suggets a fertilizer for acidic soil.",
                "Osimbye otya? Oluganda olumanyi?",
                "Hali ya hewa itakuwaje kesho?"
              ].map((suggestion) => (
                <button
                  key={suggestion}
                  onClick={() => {
                    setInput(suggestion);
                  }}
                  className="p-4 bg-white border border-stone-100 rounded-2xl text-xs font-bold text-stone-600 hover:border-emerald-500 hover:text-emerald-700 transition-all text-left shadow-sm hover:shadow-md"
                >
                  {suggestion}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Message History */}
        {history.length > 0 && (
          <div className="flex-1 overflow-y-auto p-6 space-y-6 bg-stone-50/30">
            {history.map((msg, i) => (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                key={i}
                className={`flex gap-4 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}
              >
                <div className={`w-10 h-10 rounded-2xl flex items-center justify-center shrink-0 shadow-lg ${
                  msg.role === 'user' ? 'bg-amber-400 text-emerald-900 border-2 border-white' : 'bg-emerald-900 text-white shadow-emerald-900/20'
                }`}>
                  {msg.role === 'user' ? <User className="w-5 h-5" /> : <Leaf className="w-5 h-5" />}
                </div>
                <div className={`relative max-w-[80%] p-5 rounded-[24px] text-sm font-medium leading-relaxed ${
                  msg.role === 'user' 
                    ? 'bg-emerald-900 text-white rounded-tr-none shadow-xl shadow-emerald-900/10' 
                    : 'bg-white text-stone-800 border border-stone-100 rounded-tl-none shadow-sm'
                }`}>
                  {msg.content}
                </div>
              </motion.div>
            ))}
            {loading && (
              <div className="flex gap-4">
                <div className="w-10 h-10 rounded-2xl bg-emerald-900 flex items-center justify-center animate-pulse">
                  <Leaf className="w-5 h-5 text-emerald-400" />
                </div>
                <div className="p-5 bg-white border border-stone-100 rounded-[24px] rounded-tl-none flex items-center gap-3 text-stone-400 font-bold text-[10px] uppercase tracking-widest shadow-sm">
                  <Loader2 className="w-4 h-4 animate-spin text-emerald-600" />
                  Crawling the web for latest answers...
                </div>
              </div>
            )}
            <div ref={scrollRef} />
          </div>
        )}

        {/* Input Bar */}
        <div className="p-6 bg-white border-t border-stone-100">
          <form onSubmit={handleSubmit} className="flex gap-4">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Message Ask Agro..."
              className="flex-1 bg-stone-50 border border-stone-100 rounded-2xl px-6 py-4 text-sm font-bold outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all placeholder:text-stone-300 shadow-inner"
            />
            <button
              type="submit"
              disabled={!input.trim() || loading}
              className="bg-emerald-900 text-white px-6 rounded-2xl hover:bg-emerald-800 disabled:opacity-50 transition-all shadow-xl shadow-emerald-900/20 flex items-center justify-center group"
            >
              <Send className="w-5 h-5 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
            </button>
          </form>
          <p className="mt-4 text-[10px] text-stone-400 font-black text-center uppercase tracking-[0.2em]">
            AgroLink AI Intelligence Unit
          </p>
        </div>
      </div>
    </div>
  );
}
