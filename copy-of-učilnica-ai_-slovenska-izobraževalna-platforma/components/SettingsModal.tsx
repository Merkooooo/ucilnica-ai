
import React from 'react';
import { User, AccentColor } from '../types';
import { ACCENT_COLORS } from '../constants';
import { LogoutIcon, SwitchAccountIcon } from './Icons';
import { motion, AnimatePresence } from 'framer-motion';

interface SettingsModalProps {
  isOpen: boolean;
  user: User | null;
  onClose: () => void;
  onLogout: () => void;
  onSwitchAccount: () => void;
  accentColor: AccentColor;
  onAccentColorChange: (color: AccentColor) => void;
}

const SettingsModal: React.FC<SettingsModalProps> = ({ isOpen, user, onClose, onLogout, onSwitchAccount, accentColor, onAccentColorChange }) => {
  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div 
          className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
        >
          <motion.div 
            className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-xl w-full max-w-md m-4 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-700 p-6"
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1, transition: { delay: 0.1, type: 'spring', stiffness: 260, damping: 20 } }}
            exit={{ scale: 0.9, opacity: 0 }}
            onClick={e => e.stopPropagation()}
          >
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold">Nastavitve</h2>
              <button onClick={onClose} className="text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 transition-colors text-2xl leading-none">&times;</button>
            </div>
            
            <div className="space-y-6">
                <div>
                    <h3 className="text-lg font-semibold mb-3">Poudarjena barva</h3>
                    <div className="flex items-center gap-4">
                        {ACCENT_COLORS.map(color => (
                            <motion.button 
                                key={color.name}
                                onClick={() => onAccentColorChange(color)}
                                className={`w-10 h-10 rounded-full ${accentColor.hex === color.hex ? 'ring-2 ring-offset-2 ring-offset-white dark:ring-offset-slate-800 ring-primary-500' : ''}`}
                                style={{ backgroundColor: color.hex }}
                                aria-label={`Izberi barvo ${color.name}`}
                                whileHover={{ scale: 1.15 }}
                                whileTap={{ scale: 0.95 }}
                            />
                        ))}
                    </div>
                </div>

                <div>
                    <h3 className="text-lg font-semibold mb-3">Račun</h3>
                    {user && (
                      <div className="flex items-center gap-4 p-3 bg-slate-100/50 dark:bg-slate-900/30 rounded-lg mb-4">
                          <img src={user.avatarUrl} alt="Profilna slika" className="w-12 h-12 rounded-full" />
                          <div>
                              <p className="font-semibold">{user.name}</p>
                              <p className="text-sm text-slate-500 dark:text-slate-400">{user.email}</p>
                          </div>
                      </div>
                    )}
                    <div className="grid grid-cols-2 gap-3">
                         <motion.button 
                            onClick={onSwitchAccount} 
                            className="w-full bg-slate-200 text-slate-800 dark:bg-slate-700 dark:text-slate-200 font-semibold px-4 py-2.5 rounded-lg hover:bg-slate-300 dark:hover:bg-slate-600 transition-colors flex items-center justify-center gap-2"
                            whileHover={{ scale: 1.02 }}
                            whileTap={{ scale: 0.98 }}
                        >
                            <SwitchAccountIcon className="w-5 h-5" />
                            Zamenjaj
                        </motion.button>
                        <motion.button 
                            onClick={onLogout} 
                            className="w-full bg-red-500/10 text-red-600 dark:bg-red-500/20 dark:text-red-400 border border-red-500/20 font-semibold px-4 py-2.5 rounded-lg hover:bg-red-500/20 dark:hover:bg-red-500/30 transition-colors flex items-center justify-center gap-2"
                            whileHover={{ scale: 1.02 }}
                            whileTap={{ scale: 0.98 }}
                        >
                            <LogoutIcon className="w-5 h-5" />
                            Odjava
                        </motion.button>
                    </div>
                </div>
            </div>

          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default SettingsModal;
