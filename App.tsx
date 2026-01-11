
import React, { useState, useEffect, useRef } from 'react';
import { Send, Trash2, BookMarked, MessageSquare, Info, History } from 'lucide-react';
import Header from './components/Header';
import ChatMessage from './components/ChatMessage';
import { Language, Message, Role, Favorite } from './types';
import { getGeminiResponse } from './geminiService';
import { INITIAL_GREETING } from './constants';

const App: React.FC = () => {
  const [darkMode, setDarkMode] = useState(true);
  const [language, setLanguage] = useState<Language>(Language.ENGLISH);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [favorites, setFavorites] = useState<Favorite[]>([]);
  const [showSidebar, setShowSidebar] = useState(false);
  
  const scrollRef = useRef<HTMLDivElement>(null);

  // Initialize
  useEffect(() => {
    const savedDarkMode = localStorage.getItem('darkMode');
    if (savedDarkMode) setDarkMode(savedDarkMode === 'true');

    const savedFavs = localStorage.getItem('favorites');
    if (savedFavs) setFavorites(JSON.parse(savedFavs));

    // Initial greeting
    const greeting: Message = {
      id: 'greeting',
      role: 'assistant',
      content: INITIAL_GREETING(language),
      timestamp: Date.now()
    };
    setMessages([greeting]);
  }, []);

  // Sync dark mode
  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    localStorage.setItem('darkMode', darkMode.toString());
  }, [darkMode]);

  // Update greeting when language changes (if chat is empty or only has the old greeting)
  useEffect(() => {
    if (messages.length <= 1) {
      const greeting: Message = {
        id: 'greeting',
        role: 'assistant',
        content: INITIAL_GREETING(language),
        timestamp: Date.now()
      };
      setMessages([greeting]);
    }
  }, [language]);

  // Auto-scroll to bottom
  useEffect(() => {
    scrollRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!input.trim() || isLoading) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: input,
      timestamp: Date.now(),
    };

    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);

    try {
      const responseText = await getGeminiResponse(
        (process.env.API_KEY as string),
        input,
        messages.slice(-6), // Send last 6 messages for context
        language
      );

      const aiMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: responseText,
        timestamp: Date.now(),
      };

      setMessages(prev => [...prev, aiMessage]);
    } catch (error) {
      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: "I apologize, but I encountered an error. This might be due to a network issue or an invalid API configuration. Please try again later.",
        timestamp: Date.now(),
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const toggleFavorite = (msg: Message) => {
    setFavorites(prev => {
      const isFav = prev.find(f => f.response === msg.content);
      let newFavs;
      if (isFav) {
        newFavs = prev.filter(f => f.response !== msg.content);
      } else {
        newFavs = [...prev, {
          id: msg.id,
          query: messages[messages.indexOf(msg) - 1]?.content || 'Saved response',
          response: msg.content,
          timestamp: msg.timestamp
        }];
      }
      localStorage.setItem('favorites', JSON.stringify(newFavs));
      return newFavs;
    });
  };

  const clearChat = () => {
    if (window.confirm('Clear all conversation history?')) {
      const greeting: Message = {
        id: 'greeting',
        role: 'assistant',
        content: INITIAL_GREETING(language),
        timestamp: Date.now()
      };
      setMessages([greeting]);
    }
  };

  return (
    <div className="flex flex-col h-screen overflow-hidden">
      <Header 
        darkMode={darkMode} 
        setDarkMode={setDarkMode} 
        language={language} 
        setLanguage={setLanguage} 
      />

      <div className="flex flex-1 overflow-hidden relative">
        {/* Main Chat Area */}
        <main className="flex-1 flex flex-col min-w-0 bg-white dark:bg-slate-900 transition-colors">
          <div className="flex-1 overflow-y-auto px-4 py-6 md:px-6">
            <div className="max-w-3xl mx-auto">
              <div className="mb-8 text-center">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-islamic-50 dark:bg-islamic-900/30 text-islamic-600 dark:text-islamic-400 text-xs font-semibold mb-3 border border-islamic-100 dark:border-islamic-800">
                  <Info className="w-3 h-3" />
                  Powered by Gemini AI
                </div>
                <h2 className="text-xl font-bold text-slate-800 dark:text-slate-100 mb-1">
                  Islamic Knowledge at Your Fingertips
                </h2>
                <p className="text-sm text-slate-500 dark:text-slate-400">
                  Ask about the Quran, Hadith, Fiqh, or Islamic history.
                </p>
              </div>

              {messages.map((msg) => (
                <ChatMessage 
                  key={msg.id} 
                  message={msg} 
                  onFavorite={toggleFavorite}
                  isFavorite={favorites.some(f => f.response === msg.content)}
                />
              ))}
              
              {isLoading && (
                <div className="flex justify-start mb-6">
                  <div className="flex gap-3 max-w-[80%]">
                    <div className="flex-shrink-0 w-8 h-8 rounded-lg bg-slate-200 dark:bg-slate-700 flex items-center justify-center animate-pulse">
                      <BookMarked className="w-5 h-5 text-slate-400" />
                    </div>
                    <div className="px-4 py-3 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl rounded-tl-none shadow-sm">
                      <div className="flex gap-1">
                        <span className="w-2 h-2 bg-islamic-500 rounded-full animate-bounce"></span>
                        <span className="w-2 h-2 bg-islamic-500 rounded-full animate-bounce [animation-delay:0.2s]"></span>
                        <span className="w-2 h-2 bg-islamic-500 rounded-full animate-bounce [animation-delay:0.4s]"></span>
                      </div>
                    </div>
                  </div>
                </div>
              )}
              <div ref={scrollRef} />
            </div>
          </div>

          {/* Input Area */}
          <div className="p-4 md:p-6 border-t border-slate-200 dark:border-slate-800 bg-white/50 dark:bg-slate-900/50 backdrop-blur-sm">
            <div className="max-w-3xl mx-auto relative">
              <form onSubmit={handleSend} className="relative flex items-end gap-2">
                <div className="relative flex-1 group">
                  <textarea
                    rows={1}
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && !e.shiftKey) {
                        e.preventDefault();
                        handleSend();
                      }
                    }}
                    placeholder="Type your question about Islam..."
                    className="w-full bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-white rounded-2xl pl-4 pr-12 py-3 focus:outline-none focus:ring-2 focus:ring-islamic-500 transition-all resize-none max-h-32"
                  />
                  <button
                    type="submit"
                    disabled={isLoading || !input.trim()}
                    className="absolute right-2 bottom-2 p-2 bg-islamic-600 hover:bg-islamic-700 disabled:bg-slate-400 text-white rounded-xl transition-colors shadow-sm"
                  >
                    <Send className="w-5 h-5" />
                  </button>
                </div>
                
                <div className="flex flex-col gap-2">
                  <button
                    type="button"
                    onClick={clearChat}
                    className="p-3 text-slate-500 hover:text-red-500 transition-colors"
                    title="Clear history"
                  >
                    <Trash2 className="w-5 h-5" />
                  </button>
                </div>
              </form>
              <div className="mt-2 text-[10px] text-center text-slate-400 dark:text-slate-500 uppercase tracking-widest font-bold">
                Assalamu Alaikum
              </div>
            </div>
          </div>
        </main>

        {/* Desktop Sidebar Toggle */}
        <button 
          onClick={() => setShowSidebar(!showSidebar)}
          className="fixed right-4 bottom-24 p-3 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-full shadow-lg z-40 lg:right-8"
        >
          <BookMarked className="w-5 h-5 text-islamic-600" />
        </button>

        {/* Sidebar Overlay (Mobile) */}
        {showSidebar && (
          <div 
            className="fixed inset-0 bg-black/50 z-50 lg:hidden"
            onClick={() => setShowSidebar(false)}
          />
        )}

        {/* Favorites Sidebar */}
        <aside className={`fixed inset-y-0 right-0 w-80 bg-white dark:bg-slate-900 border-l border-slate-200 dark:border-slate-800 z-[60] transition-transform duration-300 transform ${showSidebar ? 'translate-x-0' : 'translate-x-full'}`}>
          <div className="flex flex-col h-full">
            <div className="p-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
              <h3 className="font-bold flex items-center gap-2">
                <BookMarked className="w-5 h-5 text-islamic-600" />
                Favorites
              </h3>
              <button onClick={() => setShowSidebar(false)} className="text-slate-400 hover:text-slate-600">
                <Trash2 className="w-5 h-5 opacity-0 cursor-default" /> {/* Spacer */}
                <span className="text-xl">&times;</span>
              </button>
            </div>
            
            <div className="flex-1 overflow-y-auto p-4">
              {favorites.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full text-center text-slate-500">
                  <MessageSquare className="w-12 h-12 mb-3 opacity-20" />
                  <p className="text-sm">No favorites saved yet.</p>
                  <p className="text-xs mt-1">Click the heart icon on any AI response to save it here.</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {favorites.map((fav) => (
                    <div 
                      key={fav.id}
                      className="p-3 bg-slate-50 dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 hover:border-islamic-400 transition-colors"
                    >
                      <p className="text-xs font-bold text-islamic-600 mb-1 truncate">{fav.query}</p>
                      <p className="text-xs text-slate-600 dark:text-slate-400 line-clamp-3 leading-relaxed">
                        {fav.response.replace(/\*\*/g, '')}
                      </p>
                      <div className="mt-2 flex justify-between items-center">
                        <span className="text-[9px] text-slate-400">
                          {new Date(fav.timestamp).toLocaleDateString()}
                        </span>
                        <button 
                          onClick={() => {
                            setMessages(prev => [...prev, {
                              id: Date.now().toString(),
                              role: 'assistant',
                              content: fav.response,
                              timestamp: Date.now()
                            }]);
                            setShowSidebar(false);
                          }}
                          className="text-[10px] font-bold text-islamic-600 hover:underline"
                        >
                          Show in Chat
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
};

export default App;
