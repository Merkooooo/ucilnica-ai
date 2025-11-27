
import React from 'react';
import { Material } from '../types';
import { DownloadIcon } from './Icons';
import { motion, AnimatePresence } from 'framer-motion';

interface FilePreviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  material: Material | null;
}

const FilePreviewModal: React.FC<FilePreviewModalProps> = ({ isOpen, onClose, material }) => {
  if (!material) return null;

  const isDownloadable = material.fileUrl.startsWith('blob:') || material.fileUrl !== '#';

  const renderPreview = () => {
    // 1. Preloaded text-based notes
    if (material.type === 'notes' && material.content && !material.fileUrl.startsWith('blob:')) {
      return (
        <div className="prose prose-sm sm:prose-base dark:prose-invert max-w-none p-4 bg-slate-100 dark:bg-slate-900/50 rounded-lg max-h-[60vh] overflow-y-auto">
          <p>{material.content}</p>
        </div>
      );
    }

    // 2. User uploaded images
    if (material.type === 'image') {
      return <img src={material.fileUrl} alt={material.title} className="max-w-full max-h-[70vh] object-contain rounded-lg mx-auto" />;
    }

    // 3. User uploaded PDFs
    const isPdf = material.fileName?.toLowerCase().endsWith('.pdf');
    if (isPdf) {
      return <iframe src={material.fileUrl} className="w-full h-[75vh] rounded-lg border border-slate-200 dark:border-slate-700" title={material.title}></iframe>;
    }
    
    // 4. Fallback for other file types
    return (
      <div className="text-center p-8 bg-slate-100 dark:bg-slate-900/50 rounded-lg flex flex-col items-center justify-center h-48">
        <h3 className="text-lg font-semibold">Predogled ni na voljo</h3>
        <p className="text-slate-500 dark:text-slate-400">Za datoteko "{material.fileName || material.title}" predogled ni podprt. Lahko pa jo prenesete.</p>
      </div>
    );
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
        >
          <motion.div
            className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-xl w-full max-w-4xl rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-700 flex flex-col"
            initial={{ y: 50, opacity: 0 }}
            animate={{ y: 0, opacity: 1, transition: { type: 'spring', stiffness: 300, damping: 30 } }}
            exit={{ y: 50, opacity: 0 }}
            onClick={e => e.stopPropagation()}
            style={{ maxHeight: '90vh' }}
          >
            <header className="flex items-center justify-between p-4 border-b border-slate-200 dark:border-slate-700 flex-shrink-0">
              <h2 className="text-lg font-bold truncate pr-4">{material.title}</h2>
              <div className="flex items-center gap-2">
                {isDownloadable && (
                   <motion.a
                    href={material.fileUrl}
                    download={material.fileName || material.title}
                    className="flex items-center gap-2 bg-primary-500 text-white font-semibold px-4 py-2 rounded-lg hover:bg-primary-600 transition-colors text-sm"
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    <DownloadIcon className="w-5 h-5" />
                    Prenesi
                  </motion.a>
                )}
                <button onClick={onClose} className="text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 transition-colors text-2xl leading-none">&times;</button>
              </div>
            </header>

            <main className="p-4 sm:p-6 overflow-y-auto">
              {renderPreview()}
            </main>

          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default FilePreviewModal;
