import React, { useState, useCallback, useEffect } from 'react';
import { Subject } from '../types';
import { tagContent, moderateContent } from '../services/geminiService';
import { motion, AnimatePresence } from 'framer-motion';
import { SpinnerIcon } from './Icons';

// Type declarations for globally included libraries
declare const Tesseract: any;
declare const pdfjsLib: any;
declare const mammoth: any;

interface UploadModalProps {
  isOpen: boolean;
  onClose: () => void;
  onUpload: (data: { title: string; description?: string; tags: string[]; content: string; mimeType: string; file: File; }) => void;
  subject: Subject;
}

const UploadModal: React.FC<UploadModalProps> = ({ isOpen, onClose, onUpload, subject }) => {
  const [file, setFile] = useState<File | null>(null);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [tags, setTags] = useState<string[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [statusText, setStatusText] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [processedContent, setProcessedContent] = useState<string>('');

  const resetState = useCallback(() => {
    setFile(null);
    setTitle('');
    setDescription('');
    setTags([]);
    setIsProcessing(false);
    setError(null);
    setStatusText('');
    setProcessedContent('');
  }, []);

  useEffect(() => {
    if (!isOpen) {
      const timer = setTimeout(() => resetState(), 300); // Reset after closing animation
      return () => clearTimeout(timer);
    }
  }, [isOpen, resetState]);


  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (!selectedFile) return;

    // Reset state for new file
    setFile(selectedFile);
    setTitle(selectedFile.name.split('.').slice(0, -1).join('.'));
    setIsProcessing(true);
    setError(null);
    setProcessedContent('');
    setStatusText('Pripravljam...');

    // 1. Moderate content
    setStatusText('Preverjam varnost datoteke...');
    const moderationResult = await moderateContent(selectedFile.name);
    if (!moderationResult.isSafe) {
        setError(`Nalaganje zavrnjeno: ${moderationResult.reason}`);
        setFile(null);
        setIsProcessing(false);
        return;
    }

    // 2. Process file to extract text
    try {
        let extractedText = '';
        const fileType = selectedFile.type;
        const fileName = selectedFile.name.toLowerCase();

        if (fileType.startsWith('image/')) {
            setStatusText('Analiziram sliko z OCR...');
            const worker = await Tesseract.createWorker('slv');
            const { data: { text } } = await worker.recognize(selectedFile);
            extractedText = text;
            await worker.terminate();
        } else if (fileType === 'application/pdf') {
            setStatusText('Ekstrahiram besedilo iz PDF...');
            pdfjsLib.GlobalWorkerOptions.workerSrc = `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/2.16.105/pdf.worker.min.js`;
            const arrayBuffer = await selectedFile.arrayBuffer();
            const pdf = await pdfjsLib.getDocument(arrayBuffer).promise;
            let fullText = '';
            for (let i = 1; i <= pdf.numPages; i++) {
                const page = await pdf.getPage(i);
                const textContent = await page.getTextContent();
                fullText += textContent.items.map((item: any) => item.str).join(' ');
                setStatusText(`Ekstrahiram besedilo iz PDF... (stran ${i}/${pdf.numPages})`);
            }
            extractedText = fullText;
        } else if (fileName.endsWith('.docx')) {
            setStatusText('Berem Word dokument...');
            const arrayBuffer = await selectedFile.arrayBuffer();
            const result = await mammoth.extractRawText({ arrayBuffer });
            extractedText = result.value;
        } else if (fileType === 'text/plain' || fileName.endsWith('.txt')) {
            setStatusText('Berem besedilno datoteko...');
            extractedText = await selectedFile.text();
        } else {
             setError('Ta format datoteke ni podprt. Prosimo, naložite sliko (JPG, PNG), PDF, Word (.docx) ali tekstovno (.txt) datoteko.');
             setFile(null);
             setTitle('');
             setIsProcessing(false);
             return;
        }
        
        setProcessedContent(extractedText);
        
    } catch (err) {
        console.error("Error processing file:", err);
        setError("Napaka pri obdelavi datoteke. Poskusite znova.");
    } finally {
        setIsProcessing(false);
        setStatusText('');
    }
  };

  const handleGenerateTags = useCallback(async () => {
    if (!title) {
        setError("Vnesite naslov za generiranje oznak.");
        return;
    }
    setIsProcessing(true);
    setStatusText('Generiram AI oznake...');
    setError(null);
    const generatedTags = await tagContent(title, description);
    setTags(generatedTags);
    setIsProcessing(false);
    setStatusText('');
  }, [title, description]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (file && title && subject) {
        if (!processedContent && (file.type.startsWith('image/') || file.type === 'application/pdf' || file.name.endsWith('.docx') || file.type === 'text/plain')) {
            setError("Obdelava datoteke še ni končana ali pa je bila neuspešna.");
            return;
        }

        onUpload({ 
            title, 
            description, 
            tags, 
            file,
            content: processedContent,
            mimeType: file.type,
        });
        onClose();
    } else {
        setError("Prosimo, izpolnite vsa obvezna polja.");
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
            className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-xl w-full max-w-2xl rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-700 p-8 overflow-y-auto max-h-[90vh]"
            initial={{ y: 50, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 50, opacity: 0 }}
            onClick={e => e.stopPropagation()}
          >
            <h2 className="text-2xl font-bold mb-6">Naloži novo gradivo za <span className="text-primary-500">{subject.name}</span></h2>
            {error && <div className="bg-red-100 border-l-4 border-red-500 text-red-700 p-4 mb-4 rounded" role="alert"><p>{error}</p></div>}
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Datoteka *</label>
                <input type="file" onChange={handleFileChange} accept="image/png, image/jpeg, application/pdf, .docx, .txt" className="block w-full text-sm text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-primary-50 file:text-primary-700 hover:file:bg-primary-100 dark:file:bg-primary-900/50 dark:file:text-primary-300 dark:hover:file:bg-primary-900"/>
                {file && <p className="text-sm text-slate-500 mt-2">Izbrano: {file.name}</p>}
              </div>
              <div>
                <label htmlFor="title" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Naslov *</label>
                <input type="text" id="title" value={title} onChange={e => setTitle(e.target.value)} required className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-md shadow-sm focus:outline-none focus:ring-primary-500 focus:border-primary-500 bg-white/50 dark:bg-slate-900/50" />
              </div>
              <div>
                <label htmlFor="description" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Opis (neobvezno)</label>
                <textarea id="description" value={description} onChange={e => setDescription(e.target.value)} rows={3} className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-md shadow-sm focus:outline-none focus:ring-primary-500 focus:border-primary-500 bg-white/50 dark:bg-slate-900/50" />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Oznake (Tags)</label>
                <div className="flex items-center gap-2">
                  <input type="text" value={tags.join(', ')} onChange={e => setTags(e.target.value.split(',').map(t => t.trim()))} className="flex-grow px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-md shadow-sm bg-white/50 dark:bg-slate-900/50" placeholder="npr. kemija, vaje, 1. letnik"/>
                  <button type="button" onClick={handleGenerateTags} disabled={isProcessing} className="bg-primary-100 text-primary-700 dark:bg-primary-900/80 dark:text-primary-200 font-semibold px-4 py-2 rounded-md hover:bg-primary-200 dark:hover:bg-primary-800/80 transition-colors disabled:opacity-50 disabled:cursor-not-allowed">
                    AI Oznake
                  </button>
                </div>
                <div className="mt-2 flex flex-wrap gap-2 min-h-[24px]">
                    {tags.filter(t => t).map((tag, i) => (
                        <span key={i} className="bg-primary-100 text-primary-800 text-sm font-medium mr-2 px-2.5 py-0.5 rounded dark:bg-primary-900 dark:text-primary-300">{tag}</span>
                    ))}
                </div>
              </div>
              <div className="flex justify-between items-center gap-4 pt-4">
                 <div className="flex items-center gap-2 text-sm text-slate-500 min-h-[20px]">
                    {isProcessing && <SpinnerIcon className="w-4 h-4 animate-spin" />}
                    <span>{statusText}</span>
                 </div>
                 <div className="flex gap-4">
                    <motion.button type="button" onClick={onClose} className="px-4 py-2 text-sm font-medium text-slate-700 dark:text-slate-200 bg-slate-200 dark:bg-slate-700 rounded-md hover:bg-slate-300 dark:hover:bg-slate-600 transition-colors" whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>Prekliči</motion.button>
                    <motion.button type="submit" disabled={isProcessing || !file} className="px-6 py-2 text-sm font-medium text-white bg-primary-500 rounded-md shadow-sm hover:bg-primary-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 disabled:bg-slate-400 disabled:cursor-not-allowed" whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                      Naloži
                    </motion.button>
                 </div>
              </div>
            </form>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default UploadModal;