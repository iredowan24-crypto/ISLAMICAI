
import React from 'react';
import { Message } from '../types';
import { User, BookOpen, Copy, Heart, Check } from 'lucide-react';

interface ChatMessageProps {
  message: Message;
  onFavorite: (msg: Message) => void;
  isFavorite: boolean;
}

const ChatMessage: React.FC<ChatMessageProps> = ({ message, onFavorite, isFavorite }) => {
  const [copied, setCopied] = React.useState(false);
  const isUser = message.role === 'user';

  const copyToClipboard = () => {
    navigator.clipboard.writeText(message.content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const renderContent = (content: string) => {
    // A very simple markdown-like renderer for basic formatting
    return content.split('\n').map((line, i) => {
      // Basic detection for Arabic (simple unicode range check)
      const hasArabic = /[\u0600-\u06FF]/.test(line);
      
      let processedLine = line;
      // Bold
      processedLine = processedLine.replace(/\*\*(.*?)\*\*/g, '<strong class="font-bold text-slate-900 dark:text-white">$1</strong>');
      // Lists
      if (processedLine.trim().startsWith('- ')) {
        processedLine = `<li class="ml-4 list-disc">${processedLine.trim().substring(2)}</li>`;
      }
      
      return (
        <p 
          key={i} 
          className={`mb-2 leading-relaxed ${hasArabic ? 'arabic-text text-xl py-2 font-arabic text-islamic-700 dark:text-islamic-400 text-right' : ''}`}
          dangerouslySetInnerHTML={{ __html: processedLine }}
        />
      );
    });
  };

  return (
    <div className={`flex w-full mb-6 ${isUser ? 'justify-end' : 'justify-start'}`}>
      <div className={`flex max-w-[85%] md:max-w-[75%] gap-3 ${isUser ? 'flex-row-reverse' : 'flex-row'}`}>
        <div className={`flex-shrink-0 w-8 h-8 rounded-lg flex items-center justify-center ${isUser ? 'bg-islamic-600' : 'bg-slate-200 dark:bg-slate-700'}`}>
          {isUser ? <User className="w-5 h-5 text-white" /> : <BookOpen className="w-5 h-5 text-islamic-600 dark:text-islamic-400" />}
        </div>
        
        <div className="flex flex-col gap-1">
          <div className={`px-4 py-3 rounded-2xl shadow-sm text-sm md:text-base ${
            isUser 
              ? 'bg-islamic-600 text-white rounded-tr-none' 
              : 'bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-tl-none'
          }`}>
            {renderContent(message.content)}
          </div>
          
          <div className={`flex items-center gap-3 mt-1 ${isUser ? 'justify-end mr-1' : 'ml-1'}`}>
            <span className="text-[10px] text-slate-400 uppercase font-medium">
              {new Date(message.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            </span>
            {!isUser && (
              <div className="flex items-center gap-2">
                <button 
                  onClick={copyToClipboard}
                  className="text-slate-400 hover:text-islamic-600 transition-colors"
                  title="Copy to clipboard"
                >
                  {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                </button>
                <button 
                  onClick={() => onFavorite(message)}
                  className={`transition-colors ${isFavorite ? 'text-red-500' : 'text-slate-400 hover:text-red-500'}`}
                  title="Add to favorites"
                >
                  <Heart className={`w-3.5 h-3.5 ${isFavorite ? 'fill-current' : ''}`} />
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ChatMessage;
