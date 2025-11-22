import React, { useState, useEffect, useRef } from 'react';
import { getGeminiInsight } from '../services/geminiService';
import { CashFlowInput, CashFlowResult } from '../types';
import { Button } from './Button';
import { Send, Bot, User } from 'lucide-react';

interface AiAssistantProps {
  inputs: CashFlowInput;
  results: CashFlowResult;
}

interface Message {
  role: 'user' | 'ai';
  content: string;
}

export const AiAssistant: React.FC<AiAssistantProps> = ({ inputs, results }) => {
  const [query, setQuery] = useState('');
  const [messages, setMessages] = useState<Message[]>([
    { role: 'ai', content: "Hello, I'm your Corevantis QS Assistant. I've analyzed your cash flow forecast using industry-standard methodologies. Ask me about the S-curve, retention strategy, or funding requirements." }
  ]);
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSend = async () => {
    if (!query.trim()) return;

    const userMsg = query;
    setQuery('');
    setMessages(prev => [...prev, { role: 'user', content: userMsg }]);
    setLoading(true);

    const answer = await getGeminiInsight(userMsg, inputs, results);

    setMessages(prev => [...prev, { role: 'ai', content: answer }]);
    setLoading(false);
  };

  return (
    <div className="flex flex-col h-full bg-[#1A1C23] rounded-lg border border-[#282A30] overflow-hidden">
      <div className="bg-[#282A30] p-4 border-b border-[#0D0E12] flex items-center gap-3">
        <div className="w-8 h-8 rounded-full bg-[#006FBB] flex items-center justify-center">
            <Bot size={18} className="text-white" />
        </div>
        <div>
            <h3 className="text-[#E5E6EA] font-medium">QS Intelligence</h3>
            <p className="text-xs text-[#C6A664]">Powered by Gemini</p>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4" ref={scrollRef}>
        {messages.map((msg, idx) => (
          <div key={idx} className={`flex gap-3 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>
            <div className={`w-8 h-8 rounded-full flex-shrink-0 flex items-center justify-center ${msg.role === 'ai' ? 'bg-[#282A30]' : 'bg-[#E5E6EA]'}`}>
              {msg.role === 'ai' ? <Bot size={16} className="text-[#006FBB]" /> : <User size={16} className="text-[#0D0E12]" />}
            </div>
            <div className={`max-w-[80%] rounded-lg p-3 text-sm leading-relaxed ${
              msg.role === 'ai' 
                ? 'bg-[#282A30] text-[#E5E6EA] border border-gray-700' 
                : 'bg-[#006FBB] text-white'
            }`}>
              {msg.content}
            </div>
          </div>
        ))}
        {loading && (
          <div className="flex gap-3">
             <div className="w-8 h-8 rounded-full bg-[#282A30] flex items-center justify-center">
                <Bot size={16} className="text-[#006FBB]" />
             </div>
             <div className="bg-[#282A30] text-[#E5E6EA] border border-gray-700 rounded-lg p-3 text-sm">
                Analyzing cash flow metrics...
             </div>
          </div>
        )}
      </div>

      <div className="p-4 bg-[#0D0E12] border-t border-[#282A30] flex gap-2">
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleSend()}
          placeholder="Ask about your forecast..."
          className="flex-1 bg-[#1A1C23] border border-gray-700 text-[#E5E6EA] rounded p-3 text-sm focus:border-[#006FBB] focus:outline-none"
        />
        <Button variant="primary" onClick={handleSend} disabled={loading} className="!px-4">
          <Send size={18} />
        </Button>
      </div>
    </div>
  );
};