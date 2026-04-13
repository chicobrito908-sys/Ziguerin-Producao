import React from 'react';
import { motion } from 'motion/react';
import { Edit2, Trash2, MapPin, Calendar } from 'lucide-react';
import { getScaleLabel } from '../../lib/utils';

interface WorkplaceListProps {
  workplaces: any[];
  onEdit: (workplace: any) => void;
  onDelete: (id: string) => void;
  onNew: () => void;
}

export default function WorkplaceList({ workplaces, onEdit, onDelete, onNew }: WorkplaceListProps) {
  if (workplaces.length === 0) {
    return (
      <div className="col-span-full py-16 text-center card border-2 border-dashed border-gray-200 dark:border-gray-800">
        <MapPin className="w-12 h-12 text-gray-300 mx-auto mb-4" />
        <p className="text-[var(--text-secondary)] font-medium">Nenhum local cadastrado.</p>
        <button onClick={onNew} className="text-blue-600 font-bold hover:underline mt-2">Adicionar Primeiro Local</button>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      {workplaces.map((w) => (
        <motion.div layout key={w.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="card p-5 hover:shadow-lg transition-all group border-l-4 border-l-transparent hover:border-l-blue-500">
          <div className="flex justify-between items-start mb-3">
            <div className={`${w.color || 'bg-blue-500'} p-2.5 rounded-xl text-white shadow-sm`}><MapPin className="w-5 h-5" /></div>
            <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
              <button onClick={() => onEdit(w)} className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-all"><Edit2 className="w-4 h-4" /></button>
              <button onClick={() => onDelete(w.id)} className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all"><Trash2 className="w-4 h-4" /></button>
            </div>
          </div>
          <h3 className="font-bold text-[var(--text-primary)] text-lg leading-tight mb-1">{w.name}</h3>
          <p className="text-xs text-[var(--text-secondary)] font-medium uppercase tracking-wider mb-3">{w.institution || 'Instituição não informada'}</p>
          <div className="flex items-center gap-3 pt-3 border-t border-gray-100 dark:border-gray-800">
            <div className="flex items-center gap-1.5 text-[10px] font-bold text-gray-500 bg-gray-100 dark:bg-gray-800 px-2 py-1 rounded-md">
              <Calendar className="w-3 h-3" /> {getScaleLabel(w.scale)}
            </div>
            <div className="text-[10px] font-bold text-blue-600 bg-blue-50 dark:bg-blue-900/20 px-2 py-1 rounded-md">
              R$ {Number(w.default_base_value || 0).toFixed(2)}
            </div>
          </div>
        </motion.div>
      ))}
    </div>
  );
}
