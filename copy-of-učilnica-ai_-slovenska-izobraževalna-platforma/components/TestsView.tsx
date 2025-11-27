import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { GeneratedTest, Subject, TestQuestion } from '../types';
import TestViewModal from './TestViewModal';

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
    opacity: 1
  }
};

const TestCard: React.FC<{ test: GeneratedTest, onView: () => void }> = ({ test, onView }) => (
    <motion.div 
        variants={itemVariants}
        className="bg-white/50 dark:bg-slate-800/50 backdrop-blur-lg rounded-2xl border border-slate-200 dark:border-slate-700/50 p-4"
    >
        <h4 className="font-semibold text-slate-800 dark:text-slate-100">Test: {test.subjectName}</h4>
        <p className="text-sm text-slate-500 dark:text-slate-400">
            Generirano: {new Date(test.generatedDate).toLocaleDateString('sl-SI')}
        </p>
        <p className="text-sm text-slate-500 dark:text-slate-400">
            Št. vprašanj: {test.questions.length}
        </p>
        <div className="mt-4 pt-4 border-t border-slate-200 dark:border-slate-700 flex gap-2">
            <button onClick={onView} className="flex-1 bg-primary-500 text-white font-semibold px-4 py-2 rounded-lg text-sm hover:bg-primary-600 transition-colors">Odpri</button>
            <button className="flex-1 bg-slate-200 dark:bg-slate-700 font-semibold px-4 py-2 rounded-lg text-sm hover:bg-slate-300 dark:hover:bg-slate-600 transition-colors">Prenesi</button>
        </div>
    </motion.div>
);

interface TestsViewProps {
    tests: GeneratedTest[];
    subjects: Subject[];
    onViewTest: (questions: TestQuestion[]) => void;
}

const TestsView: React.FC<TestsViewProps> = ({ tests, subjects, onViewTest }) => {
    const [filterSubjectId, setFilterSubjectId] = useState<string>('all');
    const [viewingTest, setViewingTest] = useState<GeneratedTest | null>(null);

    const filteredTests = useMemo(() => {
        if (filterSubjectId === 'all') return tests;
        return tests.filter(t => t.subjectId === filterSubjectId);
    }, [tests, filterSubjectId]);

    return (
        <section>
            <div className="flex justify-between items-center mb-4">
                <h2 className="text-2xl font-semibold">Vsi generirani testi</h2>
                <div>
                    <select
                        value={filterSubjectId}
                        onChange={(e) => setFilterSubjectId(e.target.value)}
                        className="px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-md shadow-sm focus:outline-none focus:ring-primary-500 focus:border-primary-500 bg-white/50 dark:bg-slate-900/50"
                    >
                        <option value="all">Vsi predmeti</option>
                        {subjects.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                    </select>
                </div>
            </div>
            
            <AnimatePresence>
                {filteredTests.length > 0 ? (
                     <motion.div 
                        key={filterSubjectId}
                        className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4"
                        variants={containerVariants}
                        initial="hidden"
                        animate="visible"
                    >
                        {filteredTests.map(test => 
                            <TestCard 
                                key={test.id} 
                                test={test}
                                onView={() => setViewingTest(test)} 
                            />
                        )}
                    </motion.div>
                ) : (
                     <motion.div
                        key="no-tests"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="col-span-full text-center py-12 bg-slate-100 dark:bg-slate-800/50 rounded-lg"
                    >
                        <h3 className="text-lg font-semibold">Brez testov</h3>
                        <p className="text-slate-500">Za izbran filter ni bil najden noben test.</p>
                    </motion.div>
                )}
            </AnimatePresence>
            
            {viewingTest && (
                <TestViewModal
                    isOpen={!!viewingTest}
                    onClose={() => setViewingTest(null)}
                    test={viewingTest}
                />
            )}
        </section>
    );
};

export default TestsView;
