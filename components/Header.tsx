
import React from 'react';
import { Moon, Sun, Languages, BookOpen } from 'lucide-react';
import { Language } from '../types';

interface HeaderProps {
  darkMode: boolean;
  setDarkMode: (val: boolean) => void;
  language: Language;
  setLanguage: (lang: Language) => void;
}

const Header: React.FC<HeaderProps> = ({ darkMode, setDarkMode, language, setLanguage }) => {
  return (
    <header className="sticky top-0 z-50 w-full border-b bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border-slate-200 dark:border-slate-800 transition-colors">
      <div className="container mx-auto px-4 h-16 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="bg-islamic-600 p-2 rounded-lg">
            <BookOpen className="text-white w-5 h-5" />
          </div>
          <h1 className="text-lg font-bold bg-gradient-to-r from-islamic-700 to-islamic-500 bg-clip-text text-transparent hidden sm:block">
            Quranic Insights <span className="text-slate-500 dark:text-slate-400 font-normal">by Redowan</span>
          </h1>
          <h1 className="text-lg font-bold bg-gradient-to-r from-islamic-700 to-islamic-500 bg-clip-text text-transparent sm:hidden">
            QI <span className="text-slate-500 dark:text-slate-400 font-normal">Redowan</span>
          </h1>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1 bg-slate-100 dark:bg-slate-800 p-1 rounded-full">
            <Languages className="w-4 h-4 ml-2 text-slate-500" />
            <select 
              value={language}
              onChange={(e) => setLanguage(e.target.value as Language)}
              className="bg-transparent text-sm font-medium focus:outline-none pr-4 pl-1 cursor-pointer"
            >
              {Object.values(Language).map((lang) => (
                <option key={lang} value={lang}>{lang}</option>
              ))}
            </select>
          </div>

          <button
            onClick={() => setDarkMode(!darkMode)}
            className="p-2 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            {darkMode ? <Sun className="w-5 h-5 text-amber-400" /> : <Moon className="w-5 h-5 text-slate-600" />}
          </button>
        </div>
      </div>
    </header>
  );
};

export default Header;
