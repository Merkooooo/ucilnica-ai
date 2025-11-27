
import React, { useState, useRef, useEffect } from 'react';
import { Subject, Material, TestQuestion, GeneratedTest, IconComponent } from '../types';
import { BackIcon, DotsVerticalIcon, EditIcon, TrashIcon, PlusIcon } from './Icons';
import TestViewModal from './TestViewModal';
import FilePreviewModal from './FilePreviewModal';
import TestGenerationModal from './TestGenerationModal';
import AddSubjectModal from './AddSubjectModal';
import ConfirmationModal from './ConfirmationModal';
import UploadModal from './UploadModal';
import { motion, AnimatePresence } from 'framer-motion';

interface SubjectViewProps {
  subject: Subject;
  materials: Material[];
  onBack: () => void;
  onAddMaterial: (material: Omit<Material, 'id'>) => void;
  onAddTest: (test: Omit<GeneratedTest, 'id'>) => void;
  // Fix: Updated signature to include newIconName for type correctness.
  onEditSubject: (subjectId: string, newName: string, NewIcon: IconComponent, newIconName: string) => void;
  onDeleteSubject: (subjectId: string) => void;
  // Fix: Updated signature to include newIconName for type correctness.
  handleEditSubject: (subjectId: string, newName: string, newIcon: IconComponent, newIconName: string) => void;
}

const containerVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.07 } }
};

const itemVariants = {
  hidden: { y: 20, opacity: 0 },
  visible: { y: 0, opacity: 1 }
};

const MaterialCard: React.FC<{ material: Material, onPreview: () => void }> = ({ material, onPreview }) => (
    <motion.div 
        variants={itemVariants}
        whileHover={{ y: -5, boxShadow: "0px 10px 20px rgba(0,0,0,0.05)" }}
        className="bg-white/50 dark:bg-slate-800/50 backdrop-blur-lg rounded-2xl border border-slate-200 dark:border-slate-700/50 p-4 flex flex-col cursor-pointer"
        onClick={onPreview}
    >
        <h4 className="font-semibold text-slate-800 dark:text-slate-100 truncate">{material.title}</h4>
        <p className="text-sm text-slate-500 dark:text-slate-400 capitalize">{material.type.replace('_', ' ')} &middot; {material.uploader}</p>
        <div className="mt-2 flex flex-wrap gap-1">
            {material.tags.slice(0, 3).map(tag => (
                <span key={tag} className="text-xs bg-primary-100/50 dark:bg-primary-900/50 text-primary-700 dark:text-primary-300 px-2 py-0.5 rounded-full">{tag}</span>
            ))}
        </div>
        <div className="mt-auto pt-3 flex justify-between items-center text-sm text-slate-500 dark:text-slate-400">
            <span>★ {material.rating}</span>
            <span>{material.uploadDate}</span>
        </div>
    </motion.div>
);

const SubjectView: React.FC<SubjectViewProps> = ({ subject, materials, onBack, onAddMaterial, onAddTest, onDeleteSubject, handleEditSubject }) => {
    const [isTestViewModalOpen, setTestViewModalOpen] = useState(false);
    const [isGenerationModalOpen, setGenerationModalOpen] = useState(false);
    const [isUploadModalOpen, setUploadModalOpen] = useState(false);
    const [isEditModalOpen, setEditModalOpen] = useState(false);
    const [isDeleteModalOpen, setDeleteModalOpen] = useState(false);
    
    const [currentTest, setCurrentTest] = useState<GeneratedTest | null>(null);
    const [previewingMaterial, setPreviewingMaterial] = useState<Material | null>(null);
    
    const [isMenuOpen, setMenuOpen] = useState(false);
    const menuRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
                setMenuOpen(false);
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, [menuRef]);

    const handleOpenGenerationModal = () => {
        const usableMaterials = materials.filter(m => (m.type === 'notes' && m.content) || m.type === 'image' || m.type === 'document');
        if (usableMaterials.length > 0) {
            setGenerationModalOpen(true);
        } else {
            alert("Za generiranje testa ni na voljo nobenih zapiskov, slik ali dokumentov. Najprej naloži gradivo.");
        }
    };

    const handleTestGenerated = (test: Omit<GeneratedTest, 'id'>) => {
        onAddTest(test);
        setCurrentTest({ ...test, id: crypto.randomUUID() });
        setGenerationModalOpen(false);
        setTestViewModalOpen(true);
    };

    const handleDeleteConfirm = () => {
        onDeleteSubject(subject.id);
        setDeleteModalOpen(false);
        onBack();
    }

    const handleUpload = (data: { title: string; description?: string; tags: string[]; content: string; mimeType: string; file: File; }) => {
        const { title, description, tags, content, mimeType, file } = data;
        let fileType: Material['type'] = 'document';
        if (file.type.startsWith('image/')) {
            fileType = 'image';
        }

        const materialToAdd: Omit<Material, 'id'> = {
            subjectId: subject.id,
            uploader: 'Vi',
            uploadDate: new Date().toISOString().split('T')[0],
            rating: 0,
            fileUrl: URL.createObjectURL(file),
            fileName: file.name,
            title,
            description,
            subject: subject.name,
            tags,
            type: fileType,
            content,
            mimeType,
        };
        onAddMaterial(materialToAdd);
    };

    return (
        <div>
            <div className="flex items-center justify-between mb-8 flex-wrap gap-4">
                <div className="flex items-center gap-4">
                    <motion.button onClick={onBack} className="p-2 rounded-full hover:bg-slate-200 dark:hover:bg-slate-700" whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }}>
                        <BackIcon className="w-6 h-6" />
                    </motion.button>
                    <div className="flex items-center gap-3">
                        <div className="flex items-center justify-center w-12 h-12 bg-primary-100 dark:bg-primary-900/50 text-primary-600 dark:text-primary-300 rounded-lg">
                           {subject.icon}
                        </div>
                        <h1 className="text-3xl font-bold">{subject.name}</h1>
                    </div>
                    <div className="relative" ref={menuRef}>
                        <motion.button onClick={() => setMenuOpen(prev => !prev)} className="p-2 rounded-full hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-500" whileTap={{ scale: 0.9 }}>
                            <DotsVerticalIcon className="w-6 h-6"/>
                        </motion.button>
                        <AnimatePresence>
                        {isMenuOpen && (
                            <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className="absolute top-full mt-2 w-48 bg-white dark:bg-slate-800 rounded-lg shadow-lg border border-slate-200 dark:border-slate-700 z-10">
                                <button onClick={() => { setEditModalOpen(true); setMenuOpen(false); }} className="w-full text-left flex items-center gap-3 px-4 py-2 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-t-lg">
                                    <EditIcon className="w-5 h-5"/> Uredi predmet
                                </button>
                                <button onClick={() => { setDeleteModalOpen(true); setMenuOpen(false); }} className="w-full text-left flex items-center gap-3 px-4 py-2 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-500/10 rounded-b-lg">
                                    <TrashIcon className="w-5 h-5"/> Izbriši predmet
                                </button>
                            </motion.div>
                        )}
                        </AnimatePresence>
                    </div>
                </div>
                 <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto">
                    <motion.button onClick={handleOpenGenerationModal} className="w-full sm:w-auto bg-white dark:bg-slate-800 text-primary-500 dark:text-primary-400 border border-primary-500/50 font-semibold px-5 py-2.5 rounded-lg shadow-sm hover:bg-primary-50 dark:hover:bg-primary-900/20 transition-all" whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                        Generiraj test z AI
                    </motion.button>
                    <motion.button onClick={() => setUploadModalOpen(true)} className="w-full sm:w-auto bg-primary-500 text-white font-semibold px-6 py-2.5 rounded-lg shadow-md hover:bg-primary-600 transition-all flex items-center justify-center gap-2" whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                        <PlusIcon className="w-5 h-5" /> Naloži
                    </motion.button>
                 </div>
            </div>

            <motion.div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4" variants={containerVariants} initial="hidden" animate="visible">
                {materials.length > 0 ? (
                    materials.map(material => <MaterialCard key={material.id} material={material} onPreview={() => setPreviewingMaterial(material)} />)
                ) : (
                    <motion.div variants={itemVariants} className="col-span-full text-center py-12 bg-slate-100 dark:bg-slate-800/50 rounded-lg">
                        <h3 className="text-lg font-semibold">Brez gradiv</h3>
                        <p className="text-slate-500">Za ta predmet še ni bilo naloženih gradiv. Bodi prvi!</p>
                    </motion.div>
                )}
            </motion.div>
            
            <UploadModal isOpen={isUploadModalOpen} onClose={() => setUploadModalOpen(false)} onUpload={handleUpload} subject={subject} />
            
            <TestGenerationModal
                isOpen={isGenerationModalOpen}
                onClose={() => setGenerationModalOpen(false)}
                subject={subject}
                availableMaterials={materials}
                onTestGenerated={handleTestGenerated}
            />

            {currentTest && <TestViewModal isOpen={isTestViewModalOpen} onClose={() => setTestViewModalOpen(false)} test={currentTest}/>}

            <FilePreviewModal isOpen={!!previewingMaterial} onClose={() => setPreviewingMaterial(null)} material={previewingMaterial}/>

            <AddSubjectModal isOpen={isEditModalOpen} onClose={() => setEditModalOpen(false)} onSave={(name, icon, iconName) => handleEditSubject(subject.id, name, icon, iconName)} mode="edit" existingSubject={subject} />
            
            <ConfirmationModal isOpen={isDeleteModalOpen} onClose={() => setDeleteModalOpen(false)} onConfirm={handleDeleteConfirm} title="Izbriši predmet" description={`Ali ste prepričani, da želite trajno izbrisati predmet "${subject.name}" in vsa pripadajoča gradiva? Tega dejanja ni mogoče razveljaviti.`} />
        </div>
    );
};

export default SubjectView;
