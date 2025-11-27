import React from 'react';
import { motion } from 'framer-motion';
import { Subject, Material } from '../types';
import { PlusIcon } from './Icons';

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.05
    }
  }
};

const itemVariants = {
  hidden: { y: 20, opacity: 0 },
  visible: {
    y: 0,
    opacity: 1,
    transition: {
        type: 'spring',
        stiffness: 100
    }
  }
};

const SubjectCard: React.FC<{ subject: Subject, materials: Material[], onClick: () => void }> = ({ subject, materials, onClick }) => (
    <motion.div 
        variants={itemVariants}
        whileHover={{ y: -5, boxShadow: "0px 10px 20px rgba(0,0,0,0.1)" }}
        className="group relative p-6 bg-white/50 dark:bg-slate-800/50 backdrop-blur-lg rounded-2xl border border-slate-200 dark:border-slate-700/50 cursor-pointer"
        onClick={onClick}
        layoutId={`subject-card-${subject.id}`}
    >
        <div className="flex items-center justify-center w-12 h-12 bg-primary-100 dark:bg-primary-900/50 text-primary-600 dark:text-primary-300 rounded-lg transition-colors duration-300 group-hover:bg-primary-200 dark:group-hover:bg-primary-800/70">
            {subject.icon}
        </div>
        <h3 className="mt-4 text-lg font-semibold">{subject.name}</h3>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          {materials.filter(m => m.subjectId === subject.id).length} gradiv
        </p>
    </motion.div>
);

interface SubjectGridProps {
    subjects: Subject[];
    materials: Material[];
    onSelectSubject: (subject: Subject) => void;
    onAddSubject: () => void;
}

const SubjectGrid: React.FC<SubjectGridProps> = ({ subjects, materials, onSelectSubject, onAddSubject }) => {
    return (
        <section>
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-2xl font-semibold">Predmeti</h2>
          </div>
          <motion.div 
              className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4"
              variants={containerVariants}
              initial="hidden"
              animate="visible"
          >
            {subjects.map(subject => 
                <SubjectCard 
                    key={subject.id} 
                    subject={subject} 
                    materials={materials}
                    onClick={() => onSelectSubject(subject)} 
                />
            )}
            <motion.div 
                variants={itemVariants}
                whileHover={{ y: -5, boxShadow: "0px 10px 20px rgba(0,0,0,0.1)" }}
                className="group relative p-6 bg-slate-100/50 dark:bg-slate-800/30 backdrop-blur-lg rounded-2xl border-2 border-dashed border-slate-300 dark:border-slate-700/50 cursor-pointer flex items-center justify-center"
                onClick={onAddSubject}
            >
                <div className="text-center text-slate-500 dark:text-slate-400">
                    <PlusIcon className="w-8 h-8 mx-auto mb-2 transition-transform group-hover:scale-110"/>
                    <h3 className="font-semibold">Dodaj predmet</h3>
                </div>
            </motion.div>
          </motion.div>
        </section>
    );
};

export default SubjectGrid;
