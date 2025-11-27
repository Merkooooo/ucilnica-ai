
import React, { useState, useEffect, useCallback } from 'react';
import { User, ClassInfo, AccentColor, Subject, Material, GeneratedTest, IconComponent } from './types';
import LoginScreen from './components/LoginScreen';
import ClassScreen from './components/ClassScreen';
import Dashboard from './components/Dashboard';
import Header from './components/Header';
import SettingsModal from './components/SettingsModal';
import { ACCENT_COLORS, MOCK_SUBJECTS, PRELOADED_MATERIALS } from './constants';
import { useLocalStorage } from './hooks/useLocalStorage';
import { motion, AnimatePresence } from 'framer-motion';
import { PRELOADED_WELCOME_CONTENT } from './constants';

const App: React.FC = () => {
  const [user, setUser] = useLocalStorage<User | null>('user', null);
  const [userClass, setUserClass] = useLocalStorage<ClassInfo | null>('userClass', null);
  const [isDarkMode, setIsDarkMode] = useLocalStorage<boolean>('isDarkMode', typeof window !== 'undefined' && window.matchMedia('(prefers-color-scheme: dark)').matches);
  const [accentColor, setAccentColor] = useLocalStorage<AccentColor>('accentColor', ACCENT_COLORS[0]);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);

  // Centralized state management with localStorage persistence
  const [subjects, setSubjects] = useLocalStorage<Subject[]>('subjects', []);
  const [materials, setMaterials] = useLocalStorage<Material[]>('materials', []);
  const [generatedTests, setGeneratedTests] = useLocalStorage<GeneratedTest[]>('generatedTests', []);

  useEffect(() => {
    const root = window.document.documentElement;
    if (isDarkMode) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [isDarkMode]);

  useEffect(() => {
    const root = window.document.documentElement;
    Object.entries(accentColor.hsl).forEach(([key, value]) => {
      root.style.setProperty(`--primary-${key}`, value);
    });
  }, [accentColor]);
  
  const handleLogin = useCallback((selectedUser: User) => {
    setUser({ ...selectedUser, isLoggedIn: true });
  }, [setUser]);

  const handleLogout = useCallback(() => {
    // Clear all user-specific data on logout
    setUser(null);
    setUserClass(null);
    setSubjects([]);
    setMaterials([]);
    setGeneratedTests([]);
    setIsSettingsOpen(false);
  }, [setUser, setUserClass, setSubjects, setMaterials, setGeneratedTests]);
  
  const handleSwitchAccount = useCallback(() => {
    // Treat as a full logout to ensure data is cleared for the next user
    handleLogout();
  }, [handleLogout]);
  
  const handleClassSelected = useCallback((classInfo: ClassInfo) => {
    setUserClass(classInfo);
    // Initialize with default subjects and materials if none exist for this class
    if (subjects.length === 0) {
      setSubjects(MOCK_SUBJECTS);
      setMaterials(PRELOADED_MATERIALS);
    }
  }, [setUserClass, setSubjects, setMaterials, subjects.length]);

  const handleAccentColorChange = useCallback((color: AccentColor) => {
    setAccentColor(color);
  }, [setAccentColor]);

  // CRUD Operations for Subjects
  // Fix: Added `iconName` to the function signature and newSubject object to satisfy the `Subject` type.
  const handleAddSubject = (name: string, Icon: IconComponent, iconName: string) => {
    const newSubject: Subject = {
      id: crypto.randomUUID(),
      name,
      icon: <Icon />,
      iconName,
    };
    setSubjects(prev => [...prev, newSubject]);
    
    // Auto-generate starter material
    const welcomeMaterial: Material = {
      id: crypto.randomUUID(),
      subjectId: newSubject.id,
      title: `Dobrodošli v ${name}`,
      type: 'notes',
      subject: name,
      content: PRELOADED_WELCOME_CONTENT[name.toLowerCase()] || `To so vaši zapiski za predmet ${name}. Začnite z dodajanjem gradiv!`,
      uploader: 'Učilnica AI',
      uploadDate: new Date().toISOString().split('T')[0],
      rating: 5,
      fileUrl: '#',
      tags: ['uvod', 'osnove'],
    };
    setMaterials(prev => [...prev, welcomeMaterial]);
  };

  const handleEditSubject = (subjectId: string, newName: string, NewIcon: IconComponent, newIconName: string) => {
    setSubjects(prev => prev.map(s => s.id === subjectId ? { ...s, name: newName, icon: <NewIcon />, iconName: newIconName } : s));
    // Also update subject name in all related materials
    setMaterials(prev => prev.map(m => m.subjectId === subjectId ? { ...m, subject: newName } : m));
  };
  
  const handleDeleteSubject = (subjectId: string) => {
    setSubjects(prev => prev.filter(s => s.id !== subjectId));
    setMaterials(prev => prev.filter(m => m.subjectId !== subjectId));
    // Optional: also delete related tests
    setGeneratedTests(prev => prev.filter(t => t.subjectId !== subjectId));
  };

  // Operations for Materials and Tests
  const handleAddMaterial = (material: Omit<Material, 'id'>) => {
    const newMaterial: Material = {
        ...material,
        id: crypto.randomUUID(),
    };
    setMaterials(prev => [newMaterial, ...prev]);
  };
  
  const handleAddTest = (test: Omit<GeneratedTest, 'id'>) => {
    const newTest: GeneratedTest = {
      ...test,
      id: crypto.randomUUID(),
    };
    setGeneratedTests(prev => [newTest, ...prev]);
  };

  const renderContent = () => {
    if (!user?.isLoggedIn) {
      return (
        <motion.div key="login" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <LoginScreen onLogin={handleLogin} />
        </motion.div>
      );
    }
    if (!userClass) {
        return (
            <motion.div key="class" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                <ClassScreen onClassSelected={handleClassSelected} />
            </motion.div>
        );
    }
    return (
        <motion.div key="dashboard" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <Dashboard 
              classInfo={userClass}
              subjects={subjects}
              materials={materials}
              generatedTests={generatedTests}
              onAddSubject={handleAddSubject}
              onEditSubject={handleEditSubject}
              onDeleteSubject={handleDeleteSubject}
              onAddMaterial={handleAddMaterial}
              onAddTest={handleAddTest}
            />
        </motion.div>
    );
  }

  return (
    <div className={`min-h-screen w-full bg-slate-50 dark:bg-slate-900 transition-colors duration-300 font-sans`}>
      <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-br from-primary-100/30 via-transparent to-transparent dark:from-primary-900/20 dark:via-transparent -z-10"></div>

        {user?.isLoggedIn && userClass && (
            <Header 
                user={user}
                onSettingsClick={() => setIsSettingsOpen(true)}
                isDarkMode={isDarkMode}
                toggleDarkMode={() => setIsDarkMode(!isDarkMode)}
            />
        )}

      <main className="container mx-auto px-4 py-8">
        <AnimatePresence mode="wait">
          {renderContent()}
        </AnimatePresence>
      </main>
      
      {user?.isLoggedIn && (
        <SettingsModal 
          isOpen={isSettingsOpen}
          user={user}
          onClose={() => setIsSettingsOpen(false)}
          onLogout={handleLogout}
          onSwitchAccount={handleSwitchAccount}
          accentColor={accentColor}
          onAccentColorChange={handleAccentColorChange}
        />
      )}
    </div>
  );
};

export default App;
