
import React, { useState } from 'react';
import { Subject, Material, ClassInfo, GeneratedTest, IconComponent } from '../types';
import SubjectView from './SubjectView';
import { motion, AnimatePresence } from 'framer-motion';
import SubjectGrid from './SubjectGrid';
import TestsView from './TestsView';
import AddSubjectModal from './AddSubjectModal';

interface DashboardProps {
  classInfo: ClassInfo;
  subjects: Subject[];
  materials: Material[];
  generatedTests: GeneratedTest[];
  // Fix: Added iconName parameter to match updated handler signature in App.tsx.
  onAddSubject: (name: string, Icon: IconComponent, iconName: string) => void;
  // Fix: Added newIconName parameter for consistency and correctness.
  onEditSubject: (subjectId: string, newName: string, NewIcon: IconComponent, newIconName: string) => void;
  onDeleteSubject: (subjectId: string) => void;
  onAddMaterial: (material: Omit<Material, 'id'>) => void;
  onAddTest: (test: Omit<GeneratedTest, 'id'>) => void;
}

type ActiveTab = 'subjects' | 'tests';

const Dashboard: React.FC<DashboardProps> = (props) => {
  const { classInfo, subjects, materials, generatedTests, onAddSubject, onEditSubject, onDeleteSubject, onAddMaterial, onAddTest } = props;
  
  const [selectedSubject, setSelectedSubject] = useState<Subject | null>(null);
  const [activeTab, setActiveTab] = useState<ActiveTab>('subjects');
  const [isAddSubjectModalOpen, setAddSubjectModalOpen] = useState(false);
  
  const handleSelectSubject = (subject: Subject) => {
    setSelectedSubject(subject);
  };

  const handleBackToDashboard = () => {
    setSelectedSubject(null);
  };

  return (
    <div>
      <AnimatePresence mode="wait">
        {selectedSubject ? (
          <motion.div
            key="subject-view"
            initial={{ opacity: 0, x: 300 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -300 }}
            transition={{ type: 'spring', stiffness: 260, damping: 30 }}
          >
            <SubjectView 
              subject={selectedSubject} 
              materials={materials.filter(m => m.subjectId === selectedSubject.id)} 
              onBack={handleBackToDashboard}
              onAddMaterial={onAddMaterial}
              onAddTest={onAddTest}
              onEditSubject={() => {}} // This will trigger a modal from within SubjectView
              onDeleteSubject={onDeleteSubject}
              handleEditSubject={onEditSubject}
            />
          </motion.div>
        ) : (
          <motion.div
            key="dashboard-view"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
              <div>
                <h1 className="text-3xl font-bold">Razred: {classInfo.name}</h1>
                <p className="text-slate-500 dark:text-slate-400">{classInfo.school.name} &middot; {classInfo.program.name} &middot; {classInfo.year}. letnik</p>
              </div>
               <p className="text-sm font-mono bg-primary-100/50 dark:bg-primary-900/50 text-primary-700 dark:text-primary-300 px-3 py-1.5 rounded-md">
                  Koda za deljenje: <strong>{classInfo.joinCode}</strong>
               </p>
            </div>

            {/* Tabs */}
            <div className="border-b border-slate-200 dark:border-slate-700 mb-6">
                <nav className="-mb-px flex space-x-6" aria-label="Tabs">
                    <button onClick={() => setActiveTab('subjects')} className={`${activeTab === 'subjects' ? 'border-primary-500 text-primary-600 dark:text-primary-400' : 'border-transparent text-slate-500 hover:text-slate-700 hover:border-slate-300 dark:text-slate-400 dark:hover:text-slate-200 dark:hover:border-slate-500'} whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm transition-colors`}>
                        Predmeti
                    </button>
                    <button onClick={() => setActiveTab('tests')} className={`${activeTab === 'tests' ? 'border-primary-500 text-primary-600 dark:text-primary-400' : 'border-transparent text-slate-500 hover:text-slate-700 hover:border-slate-300 dark:text-slate-400 dark:hover:text-slate-200 dark:hover:border-slate-500'} whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm transition-colors`}>
                        Testi ({generatedTests.length})
                    </button>
                </nav>
            </div>
            
            <AnimatePresence mode="wait">
              <motion.div
                key={activeTab}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.2 }}
              >
                {activeTab === 'subjects' ? (
                  <SubjectGrid 
                    subjects={subjects} 
                    materials={materials} 
                    onSelectSubject={handleSelectSubject}
                    onAddSubject={() => setAddSubjectModalOpen(true)}
                  />
                ) : (
                  <TestsView 
                    tests={generatedTests} 
                    subjects={subjects}
                    onViewTest={() => {}} // Implement viewing logic if needed
                  />
                )}
              </motion.div>
            </AnimatePresence>

          </motion.div>
        )}
      </AnimatePresence>
      <AddSubjectModal
        isOpen={isAddSubjectModalOpen}
        onClose={() => setAddSubjectModalOpen(false)}
        onSave={onAddSubject}
        mode="create"
      />
    </div>
  );
};

export default Dashboard;
