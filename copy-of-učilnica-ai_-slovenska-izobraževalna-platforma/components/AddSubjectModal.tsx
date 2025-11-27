import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ALL_ICONS } from '../constants';
import { Subject, IconComponent } from '../types';

interface AddSubjectModalProps {
  isOpen: boolean;
  onClose: () => void;
  // Fix: Added iconName to the onSave signature to be passed up to the state handler.
  onSave: (name: string, Icon: IconComponent, iconName: string) => void;
  mode: 'create' | 'edit';
  existingSubject?: Subject;
}

const AddSubjectModal: React.FC<AddSubjectModalProps> = ({ isOpen, onClose, onSave, mode, existingSubject }) => {
  const [name, setName] = useState('');
  const [selectedIconName, setSelectedIconName] = useState('MathIcon');
  
  useEffect(() => {
    if (mode === 'edit' && existingSubject) {
      setName(existingSubject.name);
      setSelectedIconName(existingSubject.iconName);
    } else {
      setName('');
      setSelectedIconName('MathIcon');
    }
  }, [isOpen, mode, existingSubject]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (name && selectedIconName) {
      const IconComponent = ALL_ICONS[selectedIconName as keyof typeof ALL_ICONS];
      // Fix: Pass the selectedIconName string along with the component.
      onSave(name, IconComponent, selectedIconName);
      onClose();
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
        >
          <motion.div
            className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-xl w-full max-w-md rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-700 p-8"
            initial={{ y: 50, opacity: 0 }}
            animate={{ y: 0, opacity: 1, transition: { type: 'spring', stiffness: 300, damping: 25 } }}
            exit={{ y: 50, opacity: 0 }}
            onClick={e => e.stopPropagation()}
          >
            <h2 className="text-2xl font-bold mb-6">{mode === 'create' ? 'Dodaj nov predmet' : 'Uredi predmet'}</h2>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <label htmlFor="subject-name" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Ime predmeta</label>
                <input type="text" id="subject-name" value={name} onChange={e => setName(e.target.value)} required className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-md shadow-sm focus:outline-none focus:ring-primary-500 focus:border-primary-500 bg-white/50 dark:bg-slate-900/50" />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">Ikona</label>
                <div className="grid grid-cols-6 gap-3">
                  {Object.entries(ALL_ICONS).map(([iconName, Icon]) => (
                    <button
                      key={iconName}
                      type="button"
                      onClick={() => setSelectedIconName(iconName)}
                      className={`flex items-center justify-center w-12 h-12 rounded-lg border-2 transition-colors ${selectedIconName === iconName ? 'border-primary-500 bg-primary-100 dark:bg-primary-900/50' : 'border-transparent bg-slate-200 dark:bg-slate-700 hover:border-primary-400'}`}
                    >
                      <Icon />
                    </button>
                  ))}
                </div>
              </div>
              <div className="flex justify-end gap-4 pt-4">
                <motion.button type="button" onClick={onClose} className="px-4 py-2 text-sm font-medium text-slate-700 dark:text-slate-200 bg-slate-200 dark:bg-slate-700 rounded-md hover:bg-slate-300 dark:hover:bg-slate-600 transition-colors" whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>Prekliči</motion.button>
                <motion.button type="submit" className="px-6 py-2 text-sm font-medium text-white bg-primary-500 rounded-md shadow-sm hover:bg-primary-600 focus:outline-none" whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                  {mode === 'create' ? 'Dodaj' : 'Shrani'}
                </motion.button>
              </div>
            </form>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default AddSubjectModal;
