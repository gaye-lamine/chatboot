
import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Message, MessageRole } from './types';
import ChatMessage from './components/ChatMessage';
import TypingIndicator from './components/TypingIndicator';
import { geminiService } from './services/geminiService';

const App: React.FC = () => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [isConnected, setIsConnected] = useState(true); // Mocking for pure Gemini demo
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping]);

  const handleSend = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!inputValue.trim() || isTyping) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      role: MessageRole.USER,
      content: inputValue,
      timestamp: Date.now(),
    };

    setMessages(prev => [...prev, userMessage]);
    setInputValue('');
    setIsTyping(true);

    const botMessageId = (Date.now() + 1).toString();
    const botPlaceholder: Message = {
      id: botMessageId,
      role: MessageRole.BOT,
      content: '',
      timestamp: Date.now() + 1,
      isStreaming: true,
    };

    try {
      let accumulatedResponse = '';
      const streamer = geminiService.streamResponse(inputValue);
      
      let isFirstChunk = true;

      for await (const chunk of streamer) {
        if (isFirstChunk) {
          setIsTyping(false); // Remove bubble indicator once streaming starts
          setMessages(prev => [...prev, botPlaceholder]);
          isFirstChunk = false;
        }

        accumulatedResponse += chunk;
        setMessages(prev => 
          prev.map(msg => 
            msg.id === botMessageId 
              ? { ...msg, content: accumulatedResponse } 
              : msg
          )
        );
      }

      // Mark streaming as finished
      setMessages(prev => 
        prev.map(msg => 
          msg.id === botMessageId 
            ? { ...msg, isStreaming: false } 
            : msg
        )
      );

    } catch (error) {
      console.error("Failed to generate response:", error);
      setIsTyping(false);
      setMessages(prev => [...prev, {
        id: (Date.now() + 2).toString(),
        role: MessageRole.BOT,
        content: "Désolé, une erreur est survenue lors de la communication avec l'IA. Veuillez vérifier votre connexion ou votre clé API.",
        timestamp: Date.now() + 2
      }]);
    }
  };

  return (
    <div className="flex flex-col h-screen bg-[#0b0e14] text-gray-100 overflow-hidden">
      {/* Header */}
      <header className="flex items-center justify-between px-6 py-4 bg-[#13171f] border-b border-gray-800 shrink-0 shadow-md">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 bg-indigo-600 rounded-xl flex items-center justify-center shadow-lg shadow-indigo-900/20">
            <i className="fas fa-bolt text-white text-lg"></i>
          </div>
          <div>
            <h1 className="font-bold text-lg leading-tight tracking-tight">GeminiStream Pro</h1>
            <div className="flex items-center gap-1.5">
              <span className={`h-2 w-2 rounded-full ${isConnected ? 'bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.6)]' : 'bg-red-500 animate-pulse'}`}></span>
              <span className="text-xs text-gray-400 font-medium">
                {isConnected ? 'Connecté' : 'Déconnecté'}
              </span>
            </div>
          </div>
        </div>
        <button className="text-gray-400 hover:text-white p-2 rounded-lg transition-colors hover:bg-gray-800">
          <i className="fas fa-gear text-lg"></i>
        </button>
      </header>

      {/* Main Chat Area */}
      <main className="flex-1 overflow-y-auto px-4 py-8 sm:px-6 md:px-12 lg:px-24 xl:px-48 space-y-2 scroll-smooth">
        {messages.length === 0 && (
          <div className="flex flex-col items-center justify-center h-full opacity-60 text-center space-y-4">
            <div className="h-20 w-20 bg-gray-800/50 rounded-3xl flex items-center justify-center text-3xl text-indigo-400 border border-gray-700">
              <i className="fas fa-comments"></i>
            </div>
            <div>
              <p className="text-xl font-semibold text-gray-300">Bienvenue sur GeminiStream</p>
              <p className="text-sm text-gray-500 max-w-xs mt-1">Commencez une conversation fluide et instantanée avec l'IA la plus puissante.</p>
            </div>
          </div>
        )}
        
        {messages.map((msg) => (
          <ChatMessage key={msg.id} message={msg} />
        ))}
        
        {isTyping && <TypingIndicator />}
        <div ref={messagesEndRef} />
      </main>

      {/* Input Area */}
      <footer className="px-4 py-6 sm:px-6 md:px-12 lg:px-24 xl:px-48 bg-gradient-to-t from-[#0b0e14] via-[#0b0e14] to-transparent shrink-0">
        <form 
          onSubmit={handleSend}
          className="relative max-w-5xl mx-auto group"
        >
          <div className="absolute inset-0 bg-indigo-500/10 blur-xl opacity-0 group-focus-within:opacity-100 transition-opacity rounded-full pointer-events-none"></div>
          
          <div className="relative flex items-end gap-3 p-2 bg-[#1a1f29] border border-gray-700 focus-within:border-indigo-500/50 rounded-2xl shadow-2xl transition-all duration-200">
            <textarea
              rows={1}
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handleSend();
                }
              }}
              placeholder="Posez votre question..."
              className="flex-1 max-h-48 min-h-[44px] bg-transparent border-none focus:ring-0 text-gray-100 placeholder-gray-500 py-3 px-4 resize-none leading-relaxed text-sm sm:text-base outline-none"
              disabled={isTyping}
            />
            
            <button
              type="submit"
              disabled={!inputValue.trim() || isTyping}
              className={`flex-shrink-0 h-11 w-11 rounded-xl flex items-center justify-center transition-all duration-300 ${
                !inputValue.trim() || isTyping
                  ? 'bg-gray-800 text-gray-600 cursor-not-allowed opacity-50'
                  : 'bg-indigo-600 text-white hover:bg-indigo-500 shadow-lg shadow-indigo-600/30 hover:scale-105 active:scale-95'
              }`}
            >
              {isTyping ? (
                <i className="fas fa-spinner fa-spin"></i>
              ) : (
                <i className="fas fa-paper-plane"></i>
              )}
            </button>
          </div>
          
          <p className="text-[10px] text-gray-600 text-center mt-3 uppercase tracking-widest font-bold">
            Powered by Google Gemini 3 Flash
          </p>
        </form>
      </footer>
    </div>
  );
};

export default App;
