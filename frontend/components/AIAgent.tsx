"use client";

import { useState, useRef, useEffect } from 'react';
import { Send, Bot, User, Loader2, Sparkles } from 'lucide-react';
import { askAgent, Message } from '@/lib/api';

interface AIAgentProps {
  articleId: string;
  productName: string;
}

export default function AIAgent({ articleId, productName }: AIAgentProps) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!inputValue.trim() || isLoading) return;

    const userMessage: Message = {
      role: 'user',
      content: inputValue.trim(),
    };

    // Add user message
    setMessages((prev) => [...prev, userMessage]);
    setInputValue('');
    setIsLoading(true);

    try {
      // Call the agent API
      const response = await askAgent(articleId, userMessage.content, messages);
      
      // Add assistant response
      const assistantMessage: Message = {
        role: 'assistant',
        content: response.answer,
      };
      
      setMessages((prev) => [...prev, assistantMessage]);
    } catch (error: any) {
      console.error('Agent error:', error);
      
      // Add error message
      const errorMessage: Message = {
        role: 'assistant',
        content: 'Sorry, I encountered an error. Please try again or rephrase your question.',
      };
      
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const suggestedQuestions = [
    "What are the sales trends for this product?",
    "When did this product perform best?",
    "What insights can you provide about revenue?",
    "Should we restock this product?",
  ];

  const handleSuggestedQuestion = (question: string) => {
    setInputValue(question);
  };

  return (
    <div className="bg-slate-800/50 backdrop-blur-lg border border-slate-700/50 rounded-xl shadow-xl overflow-hidden flex flex-col h-full">
      {/* Header */}
      <div className="bg-gradient-to-r from-purple-600 via-blue-600 to-cyan-600 p-4 flex-shrink-0">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-white/20 backdrop-blur-sm rounded-lg">
            <Sparkles className="text-white" size={24} />
          </div>
          <div>
            <h3 className="text-lg font-bold text-white">AI Analytics Agent</h3>
            <p className="text-sm text-white/90">Ask me anything about {productName}</p>
          </div>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-900/30 min-h-0">
        {messages.length === 0 ? (
          <div className="text-center py-8">
            <Bot className="mx-auto text-slate-600 mb-4" size={48} />
            <h4 className="font-semibold text-slate-200 mb-2">Start a conversation</h4>
            <p className="text-sm text-slate-400 mb-4">
              Ask me questions about this product's performance, trends, or insights.
            </p>
            
            {/* Suggested Questions */}
            <div className="space-y-2">
              <p className="text-xs text-slate-500 font-medium mb-2">Suggested questions:</p>
              {suggestedQuestions.map((question, idx) => (
                <button
                  key={idx}
                  onClick={() => handleSuggestedQuestion(question)}
                  className="block w-full text-left px-4 py-2 text-sm text-slate-300 bg-slate-800/50 
                           hover:bg-cyan-500/20 hover:text-cyan-300 hover:border-cyan-500/50 
                           border border-slate-700/50 rounded-lg transition-all"
                >
                  {question}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <>
            {messages.map((message, idx) => (
              <div
                key={idx}
                className={`flex gap-3 ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                {message.role === 'assistant' && (
                  <div className="flex-shrink-0 w-8 h-8 bg-gradient-to-br from-purple-500 to-blue-500 
                                rounded-full flex items-center justify-center">
                    <Bot size={18} className="text-white" />
                  </div>
                )}
                
                <div
                  className={`max-w-[80%] rounded-xl p-3 ${
                    message.role === 'user'
                      ? 'bg-gradient-to-br from-cyan-500 to-blue-600 text-white shadow-lg'
                      : 'bg-slate-700/50 text-slate-100 border border-slate-600/50'
                  }`}
                >
                  <p className="text-sm whitespace-pre-wrap">{message.content}</p>
                </div>
                
                {message.role === 'user' && (
                  <div className="flex-shrink-0 w-8 h-8 bg-gradient-to-br from-slate-600 to-slate-700 rounded-full flex items-center justify-center border border-slate-600">
                    <User size={18} className="text-slate-300" />
                  </div>
                )}
              </div>
            ))}
            
            {isLoading && (
              <div className="flex gap-3 justify-start">
                <div className="flex-shrink-0 w-8 h-8 bg-gradient-to-br from-purple-500 to-blue-500 
                              rounded-full flex items-center justify-center">
                  <Bot size={18} className="text-white" />
                </div>
                <div className="bg-slate-700/50 border border-slate-600/50 rounded-xl p-3">
                  <div className="flex items-center gap-2">
                    <Loader2 size={16} className="animate-spin text-cyan-400" />
                    <span className="text-sm text-slate-300">Thinking...</span>
                  </div>
                </div>
              </div>
            )}
          </>
        )}
        
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div className="border-t border-slate-700/50 bg-slate-800/50 p-4 flex-shrink-0">
        <form onSubmit={handleSubmit} className="flex gap-2">
          <input
            type="text"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            placeholder="Ask a question about this product..."
            disabled={isLoading}
            className="flex-1 px-4 py-2 bg-slate-700/50 border border-slate-600/50 rounded-lg 
                     text-slate-100 placeholder:text-slate-500
                     focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500
                     disabled:bg-slate-800/50 disabled:cursor-not-allowed transition-all"
          />
          <button
            type="submit"
            disabled={!inputValue.trim() || isLoading}
            className="px-4 py-2 bg-gradient-to-r from-cyan-500 to-blue-600 text-white rounded-lg 
                     hover:from-cyan-400 hover:to-blue-500 shadow-lg
                     disabled:from-slate-600 disabled:to-slate-600 disabled:cursor-not-allowed 
                     transition-all flex items-center gap-2"
          >
            {isLoading ? (
              <Loader2 size={20} className="animate-spin" />
            ) : (
              <Send size={20} />
            )}
          </button>
        </form>
      </div>
    </div>
  );
}

