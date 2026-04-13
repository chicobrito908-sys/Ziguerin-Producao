import React, { useEffect, useState } from 'react';
import { collection, query, where, onSnapshot, orderBy, addDoc, updateDoc, deleteDoc, doc, serverTimestamp } from 'firebase/firestore';
import { db } from '../firebase';
import { useAuth } from '../contexts/AuthContext';
import { Plus, Settings } from 'lucide-react';
import WorkplaceList from './Workplace/WorkplaceList';
import WorkplaceModal from './Workplace/WorkplaceModal';
import ConfirmModal from './ui/ConfirmModal';
import { handleFirestoreError, OperationType } from '../lib/errorHandlers';
import { format } from 'date-fns';
import { getScaleLabel } from '../lib/utils';

const INITIAL_FORM = { 
  name: '', institution: '', color: 'bg-blue-500', default_base_value: '', 
  lunch_allowance_value: '', type: 'shift', scale: 'none', 
  scale_start_date: format(new Date(), 'yyyy-MM-dd'), custom_pattern: [true, false],
  remuneration_type: 'fixed', hourly_rate: ''
};

export default function WorkplaceManager() {
  const { user } = useAuth();
  const [workplaces, setWorkplaces] = useState<any[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingWorkplace, setEditingWorkplace] = useState<any>(null);
  const [formData, setFormData] = useState(INITIAL_FORM);
  const [confirmDelete, setConfirmDelete] = useState<{ isOpen: boolean; id: string | null }>({ isOpen: false, id: null });

  useEffect(() => {
    if (!user) return;
    const q = query(collection(db, 'workplaces'), where('userId', '==', user.uid), orderBy('created_at', 'desc'));
    return onSnapshot(q, (s) => setWorkplaces(s.docs.map(d => ({ id: d.id, ...d.data() }))), (e) => handleFirestoreError(e, OperationType.LIST, 'workplaces'));
  }, [user]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const data = { 
        ...formData, 
        default_base_value: Number(formData.default_base_value) || 0, 
        lunch_allowance_value: Number(formData.lunch_allowance_value) || 0, 
        hourly_rate: Number(formData.hourly_rate) || 0,
        userId: user.uid, 
        updated_at: serverTimestamp() 
      };
      editingWorkplace ? await updateDoc(doc(db, 'workplaces', editingWorkplace.id), data) : await addDoc(collection(db, 'workplaces'), { ...data, created_at: serverTimestamp() });
      handleClose();
    } catch (err) { handleFirestoreError(err, OperationType.WRITE, 'workplaces'); }
  };

  const handleClose = () => { 
    setIsModalOpen(false); 
    setEditingWorkplace(null); 
    setFormData(INITIAL_FORM); 
  };

  const handleNew = () => {
    setEditingWorkplace(null);
    setFormData(INITIAL_FORM);
    setIsModalOpen(true);
  };

  const handleEdit = (w: any) => {
    setEditingWorkplace(w);
    // Normalização para dados legados (ex: tipo 'ordinario' ou campos faltando)
    const normalizedType = (w.type === 'ordinario' || !w.type) 
      ? (w.scale && w.scale !== 'none' ? 'shift' : 'simple_service') 
      : w.type;

    setFormData({ 
      ...INITIAL_FORM,
      ...w, 
      institution: w.institution || '',
      default_base_value: w.default_base_value !== undefined ? String(w.default_base_value) : '', 
      lunch_allowance_value: w.lunch_allowance_value !== undefined ? String(w.lunch_allowance_value) : '',
      hourly_rate: w.hourly_rate !== undefined ? String(w.hourly_rate) : '',
      scale: w.scale || 'none',
      type: normalizedType
    });
    setIsModalOpen(true);
  };

  const handleDelete = async () => {
    if (!confirmDelete.id) return;
    try {
      await deleteDoc(doc(db, 'workplaces', confirmDelete.id));
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, 'workplaces');
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-3">
            <Settings className="w-6 h-6 text-blue-600" />
            <h2 className="text-3xl font-bold text-[var(--text-primary)] tracking-tight">Escalas</h2>
          </div>
          <p className="text-gray-500 font-medium mt-1">Gerencie suas escalas e ganhos em um só lugar</p>
        </div>
        <button onClick={handleNew} className="bg-blue-600 text-white px-6 py-3 rounded-2xl font-bold flex items-center justify-center gap-2 hover:bg-blue-700 transition-all shadow-lg shadow-blue-200 dark:shadow-none active:scale-95"><Plus className="w-5 h-5" /> Novo Local</button>
      </header>

      <WorkplaceList 
        workplaces={workplaces} 
        onEdit={handleEdit} 
        onDelete={(id) => setConfirmDelete({ isOpen: true, id })} 
        onNew={handleNew} 
      />
      <WorkplaceModal isOpen={isModalOpen} onClose={handleClose} onSubmit={handleSubmit} formData={formData} setFormData={setFormData} isEditing={!!editingWorkplace} />
      
      <ConfirmModal
        isOpen={confirmDelete.isOpen}
        onClose={() => setConfirmDelete({ isOpen: false, id: null })}
        onConfirm={handleDelete}
        title="Excluir Local"
        message="Tem certeza que deseja excluir este local permanentemente? Todos os registros vinculados a ele serão mantidos, mas o local não aparecerá mais na lista."
        confirmText="Sim, Excluir"
        variant="danger"
      />
    </div>
  );
}
