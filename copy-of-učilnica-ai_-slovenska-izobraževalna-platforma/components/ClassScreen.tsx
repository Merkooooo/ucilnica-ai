
import React, { useState, useMemo } from 'react';
import { School, Program, ClassInfo } from '../types';
import { ALL_SCHOOLS, ALL_PROGRAMS } from '../constants';
import { SearchIcon } from './Icons';
import { motion, AnimatePresence } from 'framer-motion';

interface ClassScreenProps {
  onClassSelected: (classInfo: ClassInfo) => void;
}

const ClassScreen: React.FC<ClassScreenProps> = ({ onClassSelected }) => {
  const [mode, setMode] = useState<'select' | 'create' | 'join'>('select');
  const [className, setClassName] = useState('');
  const [joinCode, setJoinCode] = useState('');
  
  // State for class creation flow
  const [step, setStep] = useState(1);
  const [selectedSchool, setSelectedSchool] = useState<School | null>(null);
  const [selectedProgram, setSelectedProgram] = useState<Program | null>(null);
  const [selectedYear, setSelectedYear] = useState<number | null>(null);
  const [searchQuery, setSearchQuery] = useState('');

  const filteredSchools = useMemo(() => 
    ALL_SCHOOLS.filter(school => school.name.toLowerCase().includes(searchQuery.toLowerCase()))
  , [searchQuery]);
  
  const handleCreateClass = () => {
    if (className && selectedSchool && selectedProgram && selectedYear) {
      const newClass: ClassInfo = {
        id: `class-${Date.now()}`,
        name: className,
        joinCode: `UCAI${Math.random().toString(36).substring(2, 8).toUpperCase()}`,
        school: selectedSchool,
        program: selectedProgram,
        year: selectedYear,
      };
      onClassSelected(newClass);
    }
  };

  const handleJoinClass = () => {
    if (joinCode.toUpperCase() === 'UCAI2024') { // Mock join
       const mockClass: ClassInfo = {
        id: 'mock-class-123',
        name: 'Testni Razred',
        joinCode: 'UCAI2024',
        school: ALL_SCHOOLS[0],
        program: ALL_PROGRAMS[1],
        year: 2,
      };
      onClassSelected(mockClass);
    } else {
        alert("Napačna koda za pridružitev. Poskusite 'UCAI2024'.");
    }
  };

  const stepVariants = {
    initial: { opacity: 0, x: 50 },
    animate: { opacity: 1, x: 0 },
    exit: { opacity: 0, x: -50 },
  };
  
  const renderCreateSteps = () => {
      switch(step) {
          case 1: // School selection
              return (
                <motion.div key="step1" variants={stepVariants} initial="initial" animate="animate" exit="exit">
                    <h3 className="text-xl font-bold text-center mb-4">Najprej izberi šolo</h3>
                     <div className="relative mb-4">
                        <div className="pointer-events-none absolute inset-y-0 left-0 pl-3 flex items-center">
                            <SearchIcon className="h-5 w-5 text-slate-400" />
                        </div>
                        <input type="text" placeholder="Vpiši ime šole..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="block w-full bg-slate-100 dark:bg-slate-700/50 border border-slate-200 dark:border-slate-600 rounded-md py-2.5 pl-10 pr-3 focus:outline-none focus:ring-2 focus:ring-primary-500 transition"/>
                    </div>
                    <div className="max-h-[30vh] overflow-y-auto pr-2">
                        {filteredSchools.map(school => (
                            <motion.button key={school.id} onClick={() => { setSelectedSchool(school); setStep(2); }} className="w-full text-left p-3 mb-2 border border-slate-200 dark:border-slate-700 rounded-xl hover:border-primary-500 hover:bg-primary-50 dark:hover:bg-primary-900/20 transition-all duration-200" whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
                            <p className="font-semibold">{school.name}</p>
                            <p className="text-sm text-slate-500 dark:text-slate-400 capitalize">{school.type}</p>
                            </motion.button>
                        ))}
                    </div>
                </motion.div>
              );
          case 2: // Program selection
              return (
                 <motion.div key="step2" variants={stepVariants} initial="initial" animate="animate" exit="exit">
                    <h3 className="text-xl font-bold text-center mb-4">Izberi program</h3>
                     <div className="max-h-[40vh] overflow-y-auto grid grid-cols-1 sm:grid-cols-2 gap-3 pr-2">
                        {ALL_PROGRAMS.map(program => (
                            <motion.button key={program.id} onClick={() => { setSelectedProgram(program); setStep(3); }} className="p-4 border rounded-xl text-left hover:border-primary-500 hover:bg-primary-50 dark:hover:bg-primary-900/20 transition-all" whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>{program.name}</motion.button>
                        ))}
                    </div>
                 </motion.div>
              );
          case 3: // Year and Class Name
              return (
                 <motion.div key="step3" variants={stepVariants} initial="initial" animate="animate" exit="exit">
                    <h3 className="text-xl font-bold text-center mb-4">Zadnji korak</h3>
                    <div className="mb-4">
                      <label htmlFor="className" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Ime razreda</label>
                      <input id="className" type="text" value={className} onChange={e => setClassName(e.target.value)} placeholder="Npr. 4.A - Gim Vič" required className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-md shadow-sm focus:outline-none focus:ring-primary-500 focus:border-primary-500 bg-white/50 dark:bg-slate-900/50" />
                    </div>
                    <div className="mb-6">
                      <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Letnik</label>
                      <div className="grid grid-cols-4 gap-3">
                          {[1, 2, 3, 4].map(year => (
                              <button key={year} type="button" onClick={() => setSelectedYear(year)} className={`p-4 border rounded-xl text-center font-bold transition-colors ${selectedYear === year ? 'bg-primary-500 text-white border-primary-500' : 'hover:border-primary-500'}`}>{year}.</button>
                          ))}
                      </div>
                    </div>
                    <motion.button onClick={handleCreateClass} disabled={!className || !selectedYear} className="w-full bg-primary-500 text-white font-semibold px-6 py-3 rounded-lg shadow-md hover:bg-primary-600 transition-all disabled:bg-slate-400" whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>Ustvari razred</motion.button>
                 </motion.div>
              )
      }
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-2xl mx-auto">
        <div className="flex justify-center items-center mb-8">
            <svg className="w-12 h-12 text-primary-500" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M12 2L2 7L12 12L22 7L12 2Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                <path d="M2 17L12 22L22 17" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                <path d="M2 12L12 17L22 12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
            <h1 className="text-3xl md:text-4xl font-extrabold ml-4">Nastavitev razreda</h1>
        </div>
        <div className="bg-white/50 dark:bg-slate-800/50 backdrop-blur-lg shadow-lg rounded-2xl p-6 md:p-8 border border-slate-200 dark:border-slate-700">
            <AnimatePresence mode="wait">
                {mode === 'select' && (
                    <motion.div key="select" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="text-center">
                        <h2 className="text-2xl font-bold mb-6">Pridruži se ali ustvari nov razred</h2>
                        <div className="flex flex-col sm:flex-row gap-4">
                            <motion.button onClick={() => setMode('create')} className="flex-1 bg-primary-500 text-white font-semibold px-6 py-3 rounded-lg shadow-md hover:bg-primary-600" whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>Ustvari nov razred</motion.button>
                            <motion.button onClick={() => setMode('join')} className="flex-1 bg-slate-200 dark:bg-slate-700 font-semibold px-6 py-3 rounded-lg hover:bg-slate-300 dark:hover:bg-slate-600" whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>Pridruži se z kodo</motion.button>
                        </div>
                    </motion.div>
                )}
                {mode === 'create' && (
                     <motion.div key="create" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                        <AnimatePresence mode="wait">
                           {renderCreateSteps()}
                        </AnimatePresence>
                         <div className="mt-6 text-center">
                            <button onClick={() => { mode === 'create' && step > 1 ? setStep(s => s - 1) : setMode('select') }} className="text-sm text-slate-500 hover:text-primary-500">Nazaj</button>
                        </div>
                    </motion.div>
                )}
                 {mode === 'join' && (
                    <motion.div key="join" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                        <h2 className="text-2xl font-bold mb-4 text-center">Vpiši kodo za pridružitev</h2>
                        <div className="flex gap-2">
                           <input type="text" value={joinCode} onChange={(e) => setJoinCode(e.target.value)} placeholder="UCAI..." className="flex-grow w-full px-4 py-3 border border-slate-300 dark:border-slate-600 rounded-md shadow-sm focus:outline-none focus:ring-primary-500 focus:border-primary-500 bg-white/50 dark:bg-slate-900/50 uppercase placeholder:normal-case" />
                           <motion.button onClick={handleJoinClass} className="bg-primary-500 text-white font-semibold px-6 py-3 rounded-lg shadow-md hover:bg-primary-600" whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>Pridruži se</motion.button>
                        </div>
                        <div className="mt-6 text-center">
                            <button onClick={() => setMode('select')} className="text-sm text-slate-500 hover:text-primary-500">Nazaj</button>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
      </div>
    </div>
  );
};

export default ClassScreen;
