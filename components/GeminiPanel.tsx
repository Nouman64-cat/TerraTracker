import React, { useState, useEffect, useRef } from 'react';
import { Sparkles, Send, Loader2 } from 'lucide-react';
import { getCosmicInsight, askAstronomer } from '../services/geminiService';
import ReactMarkdown from 'react-markdown';

interface GeminiPanelProps {
  currentDate: Date;
  selectedPlanet: string | null;
}

const GeminiPanel: React.FC<GeminiPanelProps> = ({ currentDate, selectedPlanet }) => {
  const [insight, setInsight] = useState<string>("");
  const [loading, setLoading] = useState(false);
  const [isOpen, setIsOpen] = useState(true); // Mobile toggle
  
  // Chat state
  const [question, setQuestion] = useState("");
  const [chatLoading, setChatLoading] = useState(false);
  const [chatHistory, setChatHistory] = useState<{role: 'user' | 'ai', text: string}[]>([]);

  const chatEndRef = useRef<HTMLDivElement>(null);

  // Auto-scroll chat
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatHistory]);

  const handleGetInsight = async () => {
    setLoading(true);
    const text = await getCosmicInsight(currentDate);
    setInsight(text || "No data received.");
    setLoading(false);
  };

  const handleAsk = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!question.trim()) return;

    const q = question;
    setQuestion("");
    setChatHistory(prev => [...prev, { role: 'user', text: q }]);
    setChatLoading(true);

    const answer = await askAstronomer(q, currentDate);
    setChatHistory(prev => [...prev, { role: 'ai', text: answer || "I couldn't figure that out." }]);
    setChatLoading(false);
  };

  return (
    <div className="flex flex-col h-full bg-slate-900 border-l border-slate-800 shadow-2xl shadow-black w-full md:w-96 relative z-10">
        {/* Header */}
        <div className="p-4 border-b border-slate-800 flex items-center justify-between bg-slate-950">
            <div className="flex items-center gap-2">
                <Sparkles className="text-purple-400" size={20} />
                <h2 className="text-white font-bold font-mono">Cosmic Intelligence</h2>
            </div>
        </div>

        {/* Content Area */}
        <div className="flex-1 overflow-y-auto p-4 space-y-6">
            
            {/* Daily Status Section */}
            <div className="bg-slate-800/50 rounded-xl p-4 border border-slate-700">
                <div className="flex items-center justify-between mb-3">
                    <h3 className="text-sm font-semibold text-slate-300 uppercase tracking-wider">System Status</h3>
                    <button 
                        onClick={handleGetInsight}
                        disabled={loading}
                        className="text-xs bg-purple-600 hover:bg-purple-500 text-white px-2 py-1 rounded transition-colors disabled:opacity-50 flex items-center gap-1"
                    >
                        {loading ? <Loader2 size={12} className="animate-spin" /> : "Analyze"}
                    </button>
                </div>
                <div className="text-slate-300 text-sm leading-relaxed min-h-[100px]">
                    {loading ? (
                        <div className="flex items-center justify-center h-24 text-slate-500 animate-pulse">
                            Receiving telemetry...
                        </div>
                    ) : insight ? (
                        <ReactMarkdown className="prose prose-invert prose-sm max-w-none">
                            {insight}
                        </ReactMarkdown>
                    ) : (
                        <span className="text-slate-500 italic">Click Analyze to generate a report for the current date.</span>
                    )}
                </div>
            </div>

            {/* Chat Section */}
            <div className="space-y-3">
                <h3 className="text-sm font-semibold text-slate-300 uppercase tracking-wider">Quick Comms</h3>
                <div className="bg-slate-950 rounded-xl p-3 border border-slate-800 h-64 overflow-y-auto flex flex-col gap-3">
                    {chatHistory.length === 0 && (
                        <div className="text-center text-slate-600 text-xs mt-10">
                            Ask about Earth's location, planetary alignments, or fun facts.
                        </div>
                    )}
                    {chatHistory.map((msg, idx) => (
                        <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                            <div className={`max-w-[85%] rounded-lg p-2 text-sm ${
                                msg.role === 'user' 
                                ? 'bg-blue-600 text-white rounded-br-none' 
                                : 'bg-slate-800 text-slate-200 rounded-bl-none border border-slate-700'
                            }`}>
                                {msg.text}
                            </div>
                        </div>
                    ))}
                    {chatLoading && (
                         <div className="flex justify-start">
                            <div className="bg-slate-800 rounded-lg p-2 rounded-bl-none">
                                <Loader2 size={16} className="animate-spin text-slate-400" />
                            </div>
                         </div>
                    )}
                    <div ref={chatEndRef} />
                </div>

                {/* Input */}
                <form onSubmit={handleAsk} className="relative">
                    <input 
                        type="text" 
                        value={question}
                        onChange={(e) => setQuestion(e.target.value)}
                        placeholder="Ask the onboard computer..."
                        className="w-full bg-slate-800 text-white border border-slate-700 rounded-full py-3 pl-4 pr-12 focus:outline-none focus:border-purple-500 transition-colors text-sm"
                    />
                    <button 
                        type="submit"
                        disabled={!question.trim() || chatLoading}
                        className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 bg-purple-600 text-white rounded-full hover:bg-purple-500 disabled:opacity-50 disabled:hover:bg-purple-600 transition-colors"
                    >
                        <Send size={16} />
                    </button>
                </form>
            </div>
        </div>
    </div>
  );
};

export default GeminiPanel;
