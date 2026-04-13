import React, { useState, useEffect } from 'react';
import { collection, query, where, onSnapshot, orderBy, addDoc, updateDoc, deleteDoc, doc, serverTimestamp } from 'firebase/firestore';
import { db } from '../../firebase';
import { useAuth } from '../../contexts/AuthContext';
import { Search, Plus } from 'lucide-react';
import NoteCard from './NoteCard';
import NoteModal from './NoteModal';
import ConfirmModal from '../../components/ui/ConfirmModal';
import EmptyState from '../../components/ui/EmptyState';
import { handleFirestoreError, OperationType } from '../../lib/errorHandlers';

export default function NotesContainer() {
  const { user } = useAuth();
  const [notes, setNotes] = useState<any[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingNote, setEditingNote] = useState<any>(null);
  const [formData, setFormData] = useState({ title: '', content: '' });
  const [confirmDelete, setConfirmDelete] = useState<{ isOpen: boolean; id: string | null }>({ isOpen: false, id: null });

  useEffect(() => {
    if (!user) return;
    const q = query(collection(db, 'notes'), where('userId', '==', user.uid), orderBy('updated_at', 'desc'));
    return onSnapshot(q, (s) => {
      setNotes(s.docs.map(d => ({ id: d.id, ...d.data() })));
      setIsLoading(false);
    }, (e) => handleFirestoreError(e, OperationType.LIST, 'notes'));
  }, [user]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const data = { ...formData, userId: user.uid, updated_at: serverTimestamp() };
      editingNote ? await updateDoc(doc(db, 'notes', editingNote.id), data) : await addDoc(collection(db, 'notes'), { ...data, created_at: serverTimestamp() });
      setIsModalOpen(false);
      setFormData({ title: '', content: '' });
      setEditingNote(null);
    } catch (err) { handleFirestoreError(err, OperationType.WRITE, 'notes'); }
  };

  const handleDelete = async () => {
    if (!confirmDelete.id) return;
    try {
      await deleteDoc(doc(db, 'notes', confirmDelete.id));
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, 'notes');
    }
  };

  const filteredNotes = notes.filter(n => 
    (n.title || '').toLowerCase().includes(searchTerm.toLowerCase()) || 
    (n.content || '').toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (isLoading) return <div className="flex justify-center p-12"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div></div>;

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
        <div className="relative w-full md:max-w-md">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
          <input type="text" placeholder="Buscar notas..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="w-full pl-12 pr-4 py-3 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-primary)] text-[var(--text-primary)] focus:ring-2 focus:ring-blue-500 outline-none transition-all" />
        </div>
        <button onClick={() => setIsModalOpen(true)} className="w-full md:w-auto flex items-center justify-center gap-2 px-6 py-3 bg-blue-600 text-white font-bold rounded-2xl hover:bg-blue-700 transition-all shadow-lg shadow-blue-600/20"><Plus size={20} /> Nova Nota</button>
      </div>

      {filteredNotes.length === 0 ? (
        <EmptyState title={searchTerm ? "Nenhuma nota encontrada" : "Suas notas aparecerão aqui"} description={searchTerm ? "Tente buscar por outros termos." : "Use este espaço para lembretes, escalas ou observações importantes."} actionLabel="Criar Primeira Nota" onAction={() => setIsModalOpen(true)} />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredNotes.map(note => (
            <NoteCard 
              key={note.id} 
              note={note} 
              onEdit={(n) => { setEditingNote(n); setFormData({ title: n.title, content: n.content }); setIsModalOpen(true); }} 
              onDelete={(id) => setConfirmDelete({ isOpen: true, id })} 
            />
          ))}
        </div>
      )}

      <NoteModal isOpen={isModalOpen} onClose={() => { setIsModalOpen(false); setEditingNote(null); setFormData({ title: '', content: '' }); }} onSubmit={handleSubmit} formData={formData} setFormData={setFormData} isEditing={!!editingNote} />
      
      <ConfirmModal
        isOpen={confirmDelete.isOpen}
        onClose={() => setConfirmDelete({ isOpen: false, id: null })}
        onConfirm={handleDelete}
        title="Excluir Nota"
        message="Tem certeza que deseja excluir esta nota permanentemente? Esta ação não pode ser desfeita."
        confirmText="Sim, Excluir"
        variant="danger"
      />
    </div>
  );
}
