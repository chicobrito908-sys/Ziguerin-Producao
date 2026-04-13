import React, { useEffect, useState } from 'react';
import { collection, query, where, onSnapshot, orderBy, addDoc, updateDoc, deleteDoc, doc, serverTimestamp } from 'firebase/firestore';
import { db } from '../firebase';
import { useAuth } from '../contexts/AuthContext';
import { 
  StickyNote, 
  Plus, 
  Trash2, 
  Edit2, 
  X, 
  Save,
  Star,
  Search,
  Filter
} from 'lucide-react';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { motion, AnimatePresence } from 'motion/react';
import ConfirmModal from './ui/ConfirmModal';

export default function Notes() {
  const { user } = useAuth();
  const [notes, setNotes] = useState<any[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingNote, setEditingNote] = useState<any>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [formData, setFormData] = useState({
    title: '',
    content: '',
    important: false,
    category: 'Geral'
  });
  const [confirmDelete, setConfirmDelete] = useState<{ isOpen: boolean; id: string | null }>({ isOpen: false, id: null });

  useEffect(() => {
    if (!user) return;

    const q = query(
      collection(db, 'notes'),
      where('userId', '==', user.uid),
      orderBy('created_at', 'desc')
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      setNotes(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    }, (error) => {
      console.error("Error fetching notes:", error);
    });

    return () => unsubscribe();
  }, [user]);

  const filteredNotes = notes.filter(note => 
    (note.title || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
    (note.content || '').toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    try {
      const data = {
        ...formData,
        userId: user.uid,
        updated_at: serverTimestamp()
      };

      if (editingNote) {
        await updateDoc(doc(db, 'notes', editingNote.id), data);
      } else {
        await addDoc(collection(db, 'notes'), {
          ...data,
          created_at: serverTimestamp()
        });
      }
      handleCloseModal();
    } catch (error) {
      console.error('Error saving note:', error);
    }
  };

  const handleDelete = async () => {
    if (!confirmDelete.id) return;
    try {
      await deleteDoc(doc(db, 'notes', confirmDelete.id));
    } catch (error) {
      console.error('Error deleting note:', error);
    }
  };

  const toggleImportant = async (note: any) => {
    try {
      await updateDoc(doc(db, 'notes', note.id), {
        important: !note.important
      });
    } catch (error) {
      console.error('Error toggling importance:', error);
    }
  };

  const handleEdit = (note: any) => {
    setEditingNote(note);
    setFormData({
      title: note.title,
      content: note.content,
      important: note.important,
      category: note.category || 'Geral'
    });
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingNote(null);
    setFormData({
      title: '',
      content: '',
      important: false,
      category: 'Geral'
    });
  };

  return (
    <div className="space-y-6">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
            <StickyNote className="w-6 h-6 text-purple-600" />
            Notas Rápidas
          </h2>
          <p className="text-gray-500">Lembretes e anotações importantes</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="Pesquisar notas..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 pr-4 py-2 rounded-lg border border-gray-200 focus:ring-2 focus:ring-purple-500 outline-none w-full md:w-64"
            />
          </div>
          <button
            onClick={() => setIsModalOpen(true)}
            className="bg-purple-600 text-white px-4 py-2 rounded-lg font-medium flex items-center gap-2 hover:bg-purple-700 transition-colors shadow-sm shrink-0"
          >
            <Plus className="w-5 h-5" />
            Nova Nota
          </button>
        </div>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredNotes.map((note) => (
          <motion.div
            layout
            key={note.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className={`p-6 rounded-2xl shadow-sm border transition-all ${
              note.important 
                ? 'bg-purple-50 border-purple-200 shadow-purple-100' 
                : 'bg-white border-gray-100'
            }`}
          >
            <div className="flex justify-between items-start mb-4">
              <span className={`text-[10px] uppercase tracking-wider font-bold px-2 py-1 rounded-full ${
                note.important ? 'bg-purple-200 text-purple-700' : 'bg-gray-100 text-gray-500'
              }`}>
                {note.category}
              </span>
              <div className="flex gap-2">
                <button 
                  onClick={() => toggleImportant(note)}
                  className={`p-1 transition-colors ${note.important ? 'text-yellow-500' : 'text-gray-300 hover:text-yellow-500'}`}
                >
                  <Star className={`w-4 h-4 ${note.important ? 'fill-current' : ''}`} />
                </button>
                <button onClick={() => handleEdit(note)} className="p-1 text-gray-300 hover:text-purple-600 transition-colors">
                  <Edit2 className="w-4 h-4" />
                </button>
                <button onClick={() => setConfirmDelete({ isOpen: true, id: note.id })} className="p-1 text-gray-300 hover:text-red-600 transition-colors">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>

            <h3 className="font-bold text-gray-900 mb-2">{note.title || 'Sem título'}</h3>
            <p className="text-gray-600 text-sm whitespace-pre-wrap line-clamp-4 mb-4">
              {note.content || 'Sem conteúdo'}
            </p>

            <div className="text-[10px] text-gray-400 font-medium">
              Criado em {note.created_at?.toDate ? format(note.created_at.toDate(), "dd/MM/yyyy 'às' HH:mm", { locale: ptBR }) : 'Agora'}
            </div>
          </motion.div>
        ))}
      </div>

      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-50 flex items-start justify-center p-4 overflow-y-auto sm:items-center">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={handleCloseModal}
              className="fixed inset-0 bg-black/40 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="relative bg-white rounded-2xl shadow-2xl w-full max-w-xl overflow-hidden my-8 sm:my-auto"
            >
              <div className="p-5 border-b border-gray-100 flex items-center justify-between">
                <h3 className="text-xl font-bold text-gray-900">
                  {editingNote ? 'Editar Nota' : 'Nova Nota'}
                </h3>
                <button onClick={handleCloseModal} className="text-gray-400 hover:text-gray-600 p-1">
                  <X className="w-6 h-6" />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="p-5 space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Título</label>
                    <input
                      type="text"
                      required
                      value={formData.title}
                      onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                      className="w-full px-4 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none"
                      placeholder="Título da nota"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Categoria</label>
                    <select
                      value={formData.category}
                      onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                      className="w-full px-4 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none bg-white"
                    >
                      <option value="Geral">Geral</option>
                      <option value="Trabalho">Trabalho</option>
                      <option value="Financeiro">Financeiro</option>
                      <option value="Pessoal">Pessoal</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Conteúdo</label>
                  <textarea
                    rows={6}
                    required
                    value={formData.content}
                    onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                    className="w-full px-4 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none resize-none"
                    placeholder="Escreva sua anotação aqui..."
                  />
                </div>

                <div className="flex items-center gap-4 py-2">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={formData.important}
                      onChange={(e) => setFormData({ ...formData, important: e.target.checked })}
                      className="w-4 h-4 text-purple-600 rounded border-gray-300 focus:ring-purple-500"
                    />
                    <span className="text-sm font-medium text-gray-700">Marcar como importante</span>
                  </label>
                </div>

                <button
                  type="submit"
                  className="w-full bg-purple-600 text-white font-bold py-3 rounded-xl hover:bg-purple-700 transition-colors flex items-center justify-center gap-2 mt-2 shadow-lg shadow-purple-200"
                >
                  <Save className="w-5 h-5" />
                  {editingNote ? 'Salvar Alterações' : 'Criar Nota'}
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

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
