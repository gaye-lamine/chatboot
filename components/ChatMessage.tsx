
import React from 'react';
import { Message, MessageRole } from '../types';

interface ChatMessageProps {
  message: Message;
}

const ChatMessage: React.FC<ChatMessageProps> = ({ message }) => {
  const isBot = message.role === MessageRole.BOT;

  return (
    <div className={`flex w-full mb-6 ${isBot ? 'justify-start' : 'justify-end'}`}>
      <div className={`flex max-w-[85%] sm:max-w-[75%] ${isBot ? 'flex-row' : 'flex-row-reverse'}`}>
        <div className={`flex-shrink-0 h-9 w-9 rounded-xl flex items-center justify-center text-white shadow-lg ${
          isBot ? 'bg-indigo-600 mr-3' : 'bg-emerald-600 ml-3'
        }`}>
          <i className={`fas ${isBot ? 'fa-robot' : 'fa-user'} text-sm`}></i>
        </div>
        
        <div className={`relative px-5 py-3 rounded-2xl shadow-sm border ${
          isBot 
            ? 'bg-gray-800 border-gray-700 text-gray-100 rounded-tl-none' 
            : 'bg-indigo-700 border-indigo-600 text-white rounded-tr-none'
        }`}>
          <p className="whitespace-pre-wrap text-sm sm:text-base leading-relaxed break-words">
            {message.content}
            {message.isStreaming && (
              <span className="inline-block w-1.5 h-4 ml-1 bg-white/40 animate-pulse align-middle" />
            )}
          </p>
          <span className={`text-[10px] mt-2 block opacity-50 ${isBot ? 'text-gray-400' : 'text-indigo-200'}`}>
            {new Date(message.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
          </span>
        </div>
      </div>
    </div>
  );
};

export default ChatMessage;
