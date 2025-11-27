
import React, { useState } from 'react';
import { GeneratedTest } from '../types';
import { motion, AnimatePresence } from 'framer-motion';

interface TestViewModalProps {
  isOpen: boolean;
  onClose: () => void;
  test: GeneratedTest;
}

const TestViewModal: React.FC<TestViewModalProps> = ({ isOpen, onClose, test }) => {
  const [selectedAnswers, setSelectedAnswers] = useState<Record<number, string>>({});
  const [showResults, setShowResults] = useState(false);

  const handleAnswerSelect = (questionIndex: number, answer: string) => {
    setSelectedAnswers(prev => ({...prev, [questionIndex]: answer}));
  };
  
  const handleSubmit = () => {
    setShowResults(true);
  };
  
  const handleClose = () => {
      setShowResults(false);
      setSelectedAnswers({});
      onClose();
  }
  
  const getResultColor = (questionIndex: number, option?: string) => {
      if (!showResults) return 'border-slate-300 dark:border-slate-600 hover:border-primary-500';

      const question = test.questions[questionIndex];
      const selected = selectedAnswers[questionIndex];
      const correct = question.correctAnswer;

      if (question.type === 'multiple_choice') {
         if(option === correct) return 'border-green-500 bg-green-100/50 dark:bg-green-900/30 text-green-800 dark:text-green-200';
         if(option === selected && selected !== correct) return 'border-red-500 bg-red-100/50 dark:bg-red-900/30 text-red-800 dark:text-red-300';
      }
      return 'border-slate-300 dark:border-slate-600';
  }
  
  const renderFillInTheBlank = (questionText: string, questionIndex: number) => {
    const parts = questionText.split('____');
    const selectedAnswer = selectedAnswers[questionIndex] || "";

    let borderColor = "border-slate-300 dark:border-slate-500 focus:border-primary-500";
    if (showResults) {
        borderColor = selectedAnswer.toLowerCase() === test.questions[questionIndex].correctAnswer.toLowerCase()
            ? "border-green-500"
            : "border-red-500";
    }

    return (
        <div className="flex flex-wrap items-center gap-2">
            <span>{parts[0]}</span>
            <input 
                type="text" 
                disabled={showResults}
                value={selectedAnswer}
                onChange={(e) => handleAnswerSelect(questionIndex, e.target.value)}
                className={`px-2 py-1 border-b-2 ${borderColor} outline-none bg-transparent w-32 transition-colors`}
            />
            <span>{parts.slice(1).join('____')}</span>
        </div>
    )
  }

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
            className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-xl w-full max-w-3xl rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-700 p-8 overflow-y-auto max-h-[90vh]"
            initial={{ y: 50, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 50, opacity: 0 }}
            onClick={e => e.stopPropagation()}
          >
            <div className="flex justify-between items-start mb-6">
                <div>
                    <h2 className="text-2xl font-bold">AI Test: {test.subjectName}</h2>
                    <p className="text-slate-500 dark:text-slate-400">Generirano {new Date(test.generatedDate).toLocaleDateString('sl-SI')}</p>
                </div>
                <button onClick={handleClose} className="text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 transition-colors text-2xl leading-none">&times;</button>
            </div>

            <div className="space-y-6">
                {test.questions.map((q, index) => (
                    <div key={index} className="p-4 bg-slate-100/50 dark:bg-slate-900/30 rounded-lg">
                        <div className="font-semibold mb-3">
                            <span className="mr-2">{index + 1}.</span>
                            {q.type === 'fill_in_the_blank' ? renderFillInTheBlank(q.question, index) : q.question}
                        </div>
                        {q.type === 'multiple_choice' && q.options && (
                            <div className="space-y-2">
                                {q.options.map((option, optIndex) => (
                                    <button 
                                        key={optIndex}
                                        disabled={showResults}
                                        onClick={() => handleAnswerSelect(index, option)}
                                        className={`w-full text-left p-3 border-2 rounded-md transition-colors ${selectedAnswers[index] === option && !showResults ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20' : getResultColor(index, option)} disabled:cursor-not-allowed`}
                                    >
                                        {option}
                                    </button>
                                ))}
                            </div>
                        )}
                        {q.type === 'short_answer' && (
                             <textarea 
                                rows={3} 
                                disabled={showResults}
                                value={selectedAnswers[index] || ""}
                                onChange={(e) => handleAnswerSelect(index, e.target.value)}
                                placeholder="Tvoj odgovor..."
                                className={`w-full px-3 py-2 border rounded-md shadow-sm focus:outline-none focus:ring-primary-500 bg-white/50 dark:bg-slate-900/50 disabled:bg-slate-200/50 dark:disabled:bg-slate-700/50
                                ${showResults ? (selectedAnswers[index]?.toLowerCase() === q.correctAnswer.toLowerCase() ? 'border-green-500' : 'border-red-500') : 'border-slate-300 dark:border-slate-600 focus:border-primary-500'}
                                `}
                              />
                        )}
                        {showResults && q.type !== 'multiple_choice' && (
                            <div className="mt-2 text-sm p-2 bg-green-100/50 dark:bg-green-900/30 text-green-800 dark:text-green-200 rounded">
                                <strong>Pravilen odgovor:</strong> {q.correctAnswer}
                            </div>
                        )}
                    </div>
                ))}
            </div>

            <div className="flex justify-end gap-4 pt-6 mt-6 border-t border-slate-200 dark:border-slate-700">
                {!showResults ? (
                    <motion.button onClick={handleSubmit} className="px-6 py-2.5 text-sm font-medium text-white bg-primary-500 rounded-md shadow-sm hover:bg-primary-600 focus:outline-none" whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                        Oddaj in preveri
                    </motion.button>
                ) : (
                    <motion.button onClick={handleClose} className="px-6 py-2.5 text-sm font-medium text-white bg-slate-600 rounded-md shadow-sm hover:bg-slate-700 focus:outline-none" whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                        Zapri
                    </motion.button>
                )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default TestViewModal;
