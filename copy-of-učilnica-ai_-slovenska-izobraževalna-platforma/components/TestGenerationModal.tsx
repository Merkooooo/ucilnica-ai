import React, { useState } from 'react';
import { Material, TestQuestion, GeneratedTest, Subject } from '../types';
import { generateTest } from '../services/geminiService';
import { SpinnerIcon } from './Icons';
import { motion, AnimatePresence } from 'framer-motion';
import { Part } from '@google/genai';

interface TestGenerationModalProps {
  isOpen: boolean;
  onClose: () => void;
  subject: Subject;
  availableMaterials: Material[];
  onTestGenerated: (test: Omit<GeneratedTest, 'id'>) => void;
}

type Difficulty = 'lahka' | 'srednja' | 'težka';

const TestGenerationModal: React.FC<TestGenerationModalProps> = ({ isOpen, onClose, subject, availableMaterials, onTestGenerated }) => {
  const [step, setStep] = useState(1);
  const [selectedMaterialIds, setSelectedMaterialIds] = useState<string[]>([]);
  const [difficulty, setDifficulty] = useState<Difficulty>('srednja');
  const [customPrompt, setCustomPrompt] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  const handleClose = () => {
    // Reset state on close for next time
    setTimeout(() => {
        setStep(1);
        setSelectedMaterialIds([]);
        setDifficulty('srednja');
        setCustomPrompt('');
        setIsGenerating(false);
        setError(null);
    }, 300);
    onClose();
  }

  const handleMaterialToggle = (materialId: string) => {
    setSelectedMaterialIds(prev =>
      prev.includes(materialId)
        ? prev.filter(id => id !== materialId)
        : [...prev, materialId]
    );
  };

  const handleGenerateClick = async () => {
    if (selectedMaterialIds.length === 0) {
      setError("Izberite vsaj eno gradivo za generiranje testa.");
      return;
    }
    setError(null);
    setIsGenerating(true);
    setStep(3);

    const selectedMaterials = availableMaterials.filter(m => selectedMaterialIds.includes(m.id));
    const usedMaterials: GeneratedTest['usedMaterials'] = selectedMaterials.map(m => ({ id: m.id, title: m.title }));

    const combinedContent = selectedMaterials
      .map(m => {
        return `--- GRADIVO: ${m.title} ---\n\n${m.content}\n\n--- KONEC GRADIVA: ${m.title} ---`;
      })
      .join('\n\n');
    
    const parts: Part[] = [{ text: combinedContent }];

    try {
        const questions = await generateTest(parts, difficulty, customPrompt, 10);
        if (questions.length > 0) {
            onTestGenerated({
                subjectId: subject.id,
                subjectName: subject.name,
                generatedDate: new Date().toISOString(),
                usedMaterials,
                questions
            });
            handleClose();
        } else {
             throw new Error("API ni vrnil vprašanj.");
        }
    } catch (e) {
        console.error(e);
        setError("Prišlo je do napake pri generiranju. Poskusite znova.");
        setIsGenerating(false);
        setStep(2);
    }
  };
  
  const renderContent = () => {
    // Filter materials that have extractable content
    const usableMaterials = availableMaterials.filter(m => m.content && m.content.trim() !== '');
      
    switch (step) {
      case 1: // Material Selection
        return (
          <motion.div key="step1" initial={{ opacity: 0, x: 50 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -50 }}>
            <h3 className="text-xl font-bold mb-4">Izberi gradiva za test</h3>
            <p className="text-slate-500 dark:text-slate-400 mb-4 text-sm">AI bo uporabil vsebino izbranih gradiv (zapiski, slike, dokumenti) za sestavo vprašanj.</p>
            <div className="space-y-2 max-h-60 overflow-y-auto pr-2">
              {usableMaterials.length > 0 ? (
                usableMaterials.map(material => (
                  <div
                    key={material.id}
                    onClick={() => handleMaterialToggle(material.id)}
                    className={`flex items-center gap-3 p-3 border rounded-lg cursor-pointer transition-colors ${selectedMaterialIds.includes(material.id) ? 'bg-primary-50 dark:bg-primary-900/30 border-primary-500' : 'bg-slate-100/50 dark:bg-slate-900/30 border-slate-200 dark:border-slate-700 hover:border-primary-400'}`}
                  >
                    <input
                      type="checkbox"
                      checked={selectedMaterialIds.includes(material.id)}
                      readOnly
                      className="h-5 w-5 rounded border-gray-300 text-primary-600 focus:ring-primary-500 pointer-events-none"
                    />
                    <div className="flex-1">
                      <p className="font-semibold">{material.title}</p>
                      <p className="text-sm text-slate-500 capitalize">{material.type}</p>
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center p-4 bg-slate-100 dark:bg-slate-900/50 rounded-lg">
                    <p className="text-slate-600 dark:text-slate-400">Ni na voljo nobenih gradiv z vsebino za generiranje testa. Najprej naložite podprto datoteko (sliko, PDF, .docx, .txt).</p>
                </div>
              )}
            </div>
            <div className="flex justify-end mt-6">
              <motion.button onClick={() => setStep(2)} disabled={selectedMaterialIds.length === 0} className="px-6 py-2 text-sm font-medium text-white bg-primary-500 rounded-md shadow-sm hover:bg-primary-600 disabled:bg-slate-400">
                Naprej
              </motion.button>
            </div>
          </motion.div>
        );
      case 2: // Difficulty Selection
        return (
          <motion.div key="step2" initial={{ opacity: 0, x: 50 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -50 }}>
            <h3 className="text-xl font-bold mb-4">Izberi težavnost in dodaj navodila</h3>
            {error && <div className="bg-red-100 border-l-4 border-red-500 text-red-700 p-4 mb-4 rounded" role="alert"><p>{error}</p></div>}
            
            <div className="mb-4">
              <label htmlFor="custom-prompt" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                Dodatna navodila za AI (neobvezno)
              </label>
              <textarea
                id="custom-prompt"
                value={customPrompt}
                onChange={(e) => setCustomPrompt(e.target.value)}
                rows={3}
                placeholder="Npr. Poudarek naj bo na definicijah. Vključi 2 vprašanji o letnicah..."
                className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-md shadow-sm focus:outline-none focus:ring-primary-500 focus:border-primary-500 bg-white/50 dark:bg-slate-900/50"
              />
            </div>

            <div className="grid grid-cols-3 gap-4 mb-6">
              {(['lahka', 'srednja', 'težka'] as Difficulty[]).map(d => (
                <button
                  key={d}
                  onClick={() => setDifficulty(d)}
                  className={`p-4 border-2 rounded-lg font-semibold capitalize transition-colors ${difficulty === d ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/30' : 'border-slate-300 dark:border-slate-600 hover:border-primary-400'}`}
                >
                  {d}
                </button>
              ))}
            </div>
            <div className="flex justify-between items-center">
              <button onClick={() => setStep(1)} className="text-sm text-slate-500 hover:text-primary-500">Nazaj</button>
              <motion.button onClick={handleGenerateClick} className="px-6 py-2 text-sm font-medium text-white bg-primary-500 rounded-md shadow-sm hover:bg-primary-600">
                Generiraj Test
              </motion.button>
            </div>
          </motion.div>
        );
      case 3: // Generating
        return (
          <motion.div key="step3" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="text-center py-10">
            <SpinnerIcon className="w-12 h-12 text-primary-500 animate-spin mx-auto" />
            <h3 className="text-xl font-bold mt-4">Generiram test...</h3>
            <p className="text-slate-500 dark:text-slate-400 mt-2">AI pripravlja vprašanja na podlagi izbranih gradiv. To lahko traja trenutek.</p>
          </motion.div>
        );
      default:
        return null;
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
          onClick={handleClose}
        >
          <motion.div
            className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-xl w-full max-w-lg rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-700 p-8"
            initial={{ y: 50, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 50, opacity: 0 }}
            onClick={e => e.stopPropagation()}
          >
            <div className="flex justify-between items-start mb-2">
              <div>
                <h2 className="text-2xl font-bold">Generiraj test za {subject.name}</h2>
              </div>
              <button onClick={handleClose} className="text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 transition-colors text-2xl leading-none">&times;</button>
            </div>
            <AnimatePresence mode="wait">
              {renderContent()}
            </AnimatePresence>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default TestGenerationModal;