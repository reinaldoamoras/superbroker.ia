import React, { useState, useRef, useEffect } from 'react';
import { Send, Bot, User, Sparkles } from 'lucide-react';
import { createChatSession } from '../services/geminiService';
import { GenerateContentResponse } from "@google/genai";

export const Chat: React.FC = () => {
  const [messages, setMessages] = useState<{role: 'user' | 'model', text: string}[]>([
    {role: 'model', text: 'Olá! Sou a IA do SuperBroker. Como posso ajudar você hoje? Posso sugerir imóveis, criar estratégias de venda ou tirar dúvidas sobre financiamento.'}
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim()) return;
    
    const userMsg = input;
    setInput('');
    // Use functional update to ensure we have the latest state if needed, though mostly standard here
    const newHistory = [...messages, { role: 'user', text: userMsg }] as {role: 'user' | 'model', text: string}[];
    setMessages(newHistory);
    setIsLoading(true);

    try {
      // Filter out any messages with empty text to avoid API errors
      const validHistory = newHistory.filter(m => m.text && m.text.trim() !== "").map(m => ({
        role: m.role,
        parts: [{ text: m.text }]
      }));
      
      const chat = createChatSession(validHistory);
      
      // Add placeholder for streaming response
      setMessages(prev => [...prev, { role: 'model', text: '' }]);
      
      const resultStream = await chat.sendMessageStream({ message: userMsg });
      
      let fullText = '';
      for await (const chunk of resultStream) {
        const c = chunk as GenerateContentResponse;
        if (c.text) {
          fullText += c.text;
          setMessages(prev => {
             const newArr = [...prev];
             // Update the last message (the model's response) with current accumulated text
             newArr[newArr.length - 1] = { role: 'model', text: fullText };
             return newArr;
          });
        }
      }
    } catch (e) {
      console.error(e);
      setMessages(prev => {
        // If error, remove the empty placeholder or append error text
        const newArr = [...prev];
        if (newArr[newArr.length - 1].text === '') {
           newArr[newArr.length - 1] = { role: 'model', text: "Desculpe, tive um erro de conexão. Tente novamente." };
        }
        return newArr;
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-[calc(100vh-8rem)] md:h-[calc(100vh-6rem)] bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
      <div className="bg-indigo-600 p-4 text-white flex items-center gap-2 shadow-md z-10">
        <Sparkles size={20} className="text-amber-300" />
        <h2 className="font-bold">Assistente Inteligente</h2>
      </div>
      
      <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50">
        {messages.map((msg, idx) => (
          <div key={idx} className={`flex gap-3 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            {msg.role === 'model' && (
              <div className="w-8 h-8 rounded-full bg-indigo-100 flex items-center justify-center flex-shrink-0 border border-indigo-200">
                <Bot size={16} className="text-indigo-600" />
              </div>
            )}
            <div className={`max-w-[80%] p-3 rounded-2xl text-sm leading-relaxed shadow-sm whitespace-pre-wrap ${
              msg.role === 'user' 
                ? 'bg-indigo-600 text-white rounded-br-none' 
                : 'bg-white text-slate-700 border border-slate-200 rounded-bl-none'
            }`}>
              {msg.text}
            </div>
            {msg.role === 'user' && (
              <div className="w-8 h-8 rounded-full bg-slate-200 flex items-center justify-center flex-shrink-0">
                <User size={16} className="text-slate-500" />
              </div>
            )}
          </div>
        ))}
        {isLoading && messages[messages.length - 1].role === 'user' && (
          <div className="flex gap-3 justify-start">
             <div className="w-8 h-8 rounded-full bg-indigo-100 flex items-center justify-center flex-shrink-0">
                <Bot size={16} className="text-indigo-600" />
              </div>
             <div className="bg-white p-3 rounded-2xl border border-slate-200 flex items-center gap-2">
                <div className="w-2 h-2 bg-indigo-400 rounded-full animate-bounce"></div>
                <div className="w-2 h-2 bg-indigo-400 rounded-full animate-bounce delay-75"></div>
                <div className="w-2 h-2 bg-indigo-400 rounded-full animate-bounce delay-150"></div>
             </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      <div className="p-4 bg-white border-t border-slate-200">
        <div className="flex gap-2">
          <input
            type="text"
            className="flex-1 border border-slate-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-indigo-500 bg-slate-50 transition-all"
            placeholder="Pergunte sobre tendências, avaliação de imóveis..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
            disabled={isLoading}
          />
          <button 
            onClick={handleSend}
            disabled={isLoading || !input.trim()}
            className="bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white p-3 rounded-xl transition-colors"
          >
            <Send size={20} />
          </button>
        </div>
      </div>
    </div>
  );
};