
export enum MessageRole {
  USER = 'user',
  BOT = 'bot'
}

export interface Message {
  id: string;
  role: MessageRole;
  content: string;
  timestamp: number;
  isStreaming?: boolean;
}

export interface ChatState {
  messages: Message[];
  isTyping: boolean;
  isConnected: boolean;
}
