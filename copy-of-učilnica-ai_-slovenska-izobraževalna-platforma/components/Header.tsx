
import React from 'react';
import { SunIcon, MoonIcon, SettingsIcon, SearchIcon } from './Icons';
import { motion } from 'framer-motion';
import { User } from '../types';

interface HeaderProps {
  user: User | null;
  onSettingsClick: () => void;
  isDarkMode: boolean;
  toggleDarkMode: () => void;
}

const Header: React.FC<HeaderProps> = ({ user, onSettingsClick, isDarkMode, toggleDarkMode }) => {
  return (
    <header className="sticky top-0 z-40 w-full backdrop-blur flex-none transition-colors duration-500 lg:z-50 lg:border-b lg:border-slate-900/10 dark:border-slate-50/5 bg-white/75 dark:bg-slate-900/75">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center space-x-2">
             <svg className="w-8 h-8 text-primary-500" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M12 2L2 7L12 12L22 7L12 2Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                <path d="M2 17L12 22L22 17" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                <path d="M2 12L12 17L22 12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
            <span className="text-xl font-bold text-slate-800 dark:text-slate-200">Učilnica <span className="text-primary-500">AI</span></span>
          </div>
          <div className="flex-1 flex justify-center px-2 lg:ml-6 lg:justify-end">
            <div className="max-w-md w-full lg:max-w-xs">
              <label htmlFor="search" className="sr-only">Iskanje</label>
              <div className="relative text-slate-400 focus-within:text-slate-600 dark:focus-within:text-slate-200">
                <div className="pointer-events-none absolute inset-y-0 left-0 pl-3 flex items-center">
                  <SearchIcon className="h-5 w-5" />
                </div>
                <input
                  id="search"
                  className="block w-full bg-slate-100 dark:bg-slate-800 border border-transparent rounded-md py-2 pl-10 pr-3 text-sm placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:bg-white dark:focus:bg-slate-900 focus:border-primary-500 focus:ring-1 focus:ring-primary-500 transition"
                  placeholder="Išči gradiva, predmete..."
                  type="search"
                  name="search"
                />
              </div>
            </div>
          </div>
          <div className="flex items-center space-x-2 sm:space-x-3">
            <motion.button 
                onClick={toggleDarkMode} 
                className="p-2 rounded-full text-slate-500 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-800 transition-colors"
                whileHover={{ scale: 1.1, rotate: 15 }}
                whileTap={{ scale: 0.9, rotate: -15 }}
                aria-label="Preklopi temo"
            >
              {isDarkMode ? <SunIcon className="w-6 h-6" /> : <MoonIcon className="w-6 h-6" />}
            </motion.button>
            <motion.button 
                onClick={onSettingsClick} 
                className="p-2 rounded-full text-slate-500 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-800 transition-colors"
                whileHover={{ scale: 1.1, rotate: 15 }}
                whileTap={{ scale: 0.9, rotate: -15 }}
                aria-label="Odpri nastavitve"
            >
              <SettingsIcon className="w-6 h-6" />
            </motion.button>
            {user?.avatarUrl && (
                <motion.img 
                    src={user.avatarUrl} 
                    alt="Profilna slika" 
                    className="w-8 h-8 rounded-full"
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.9 }}
                />
            )}
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
