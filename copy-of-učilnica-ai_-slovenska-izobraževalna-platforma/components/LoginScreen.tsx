import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { GoogleIcon, SpinnerIcon } from './Icons';
import { User } from '../types';

interface LoginScreenProps {
  onLogin: (user: User) => void;
}

const LoginScreen: React.FC<LoginScreenProps> = ({ onLogin }) => {
  const [isLoading, setIsLoading] = useState(false);

  const handleLoginClick = () => {
    if (isLoading) return;
    setIsLoading(true);

    // This simulates creating/logging in a new user
    const newUser = {
        name: 'Nov Uporabnik',
        email: 'novi.uporabnik@example.com',
        avatarUrl: `https://api.dicebear.com/8.x/lorelei/svg?seed=Novi%20Uporabnik&backgroundColor=c0aede`
    };
    
    // Simulate network delay and login process
    setTimeout(() => {
        onLogin({ ...newUser, isLoggedIn: true });
        // isLoading state will be gone as the component unmounts
    }, 1000);
  };
  
  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4 text-center">
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="max-w-xl mx-auto"
      >
        <div className="flex justify-center items-center mb-6">
            <svg className="w-16 h-16 text-primary-500" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M12 2L2 7L12 12L22 7L12 2Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                <path d="M2 17L12 22L22 17" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                <path d="M2 12L12 17L22 12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
        </div>
        <h1 className="text-4xl md:text-5xl font-extrabold mb-4">
          Dobrodošli v Učilnici <span className="text-primary-500">AI</span>
        </h1>
        <p className="text-slate-600 dark:text-slate-300 mb-8">
          Platforma za deljenje zapiskov, testov in učnih gradiv, zgrajena za slovenske dijake in študente.
        </p>
      </motion.div>
      
      <motion.div
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5, delay: 0.2 }}
      >
        <button 
          onClick={handleLoginClick}
          disabled={isLoading}
          className="flex items-center justify-center gap-3 bg-white dark:bg-slate-800 px-8 py-3 rounded-full font-semibold shadow-lg border border-slate-200 dark:border-slate-700 hover:shadow-xl transition-shadow disabled:opacity-50 disabled:cursor-wait"
        >
          {isLoading ? (
            <>
                <SpinnerIcon className="w-6 h-6 animate-spin" />
                <span>Prijavljanje...</span>
            </>
          ) : (
            <>
                <GoogleIcon className="w-6 h-6" />
                <span>Nadaljuj z Google računom</span>
            </>
          )}
        </button>
      </motion.div>
    </div>
  );
};

export default LoginScreen;