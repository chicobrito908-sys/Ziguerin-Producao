import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Save, MapPin, Calendar } from 'lucide-react';
import { SHIFT_SCALES, COLORS } from './constants';

interface WorkplaceModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (e: React.FormEvent) => void;
  formData: any;
  setFormData: (data: any | ((prev: any) => any)) => void;
  isEditing: boolean;
}

export default function WorkplaceModal({ isOpen, onClose, onSubmit, formData, setFormData, isEditing }: WorkplaceModalProps) {
  const updateField = (field: string, value: any) => {
    setFormData((prev: any) => ({ ...prev, [field]: value }));
  };

  const handleScaleSelect = (scaleId: string) => {
    setFormData((prev: any) => ({
      ...prev,
      scale: scaleId,
      type: scaleId === 'none' ? 'simple_service' : 'shift'
    }));
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} className="fixed inset-0 bg-black/40 backdrop-blur-sm" />
          <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} className="relative card w-full max-w-lg overflow-hidden shadow-2xl">
            <div className="p-5 border-b border-[var(--border-color)] flex items-center justify-between bg-gray-50 dark:bg-gray-800/50">
              <h3 className="text-xl font-bold text-[var(--text-primary)] flex items-center gap-2"><MapPin className="w-5 h-5 text-blue-500" /> {isEditing ? 'Editar Local' : 'Novo Local Universal'}</h3>
              <button onClick={onClose} className="text-gray-400 hover:text-gray-600 p-1"><X className="w-6 h-6" /></button>
            </div>
            <form onSubmit={onSubmit} className="p-6 space-y-5 min-h-[560px] flex flex-col">
              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2 sm:col-span-1">
                  <label className="label text-[10px] font-bold text-gray-400 uppercase mb-1 block">Nome do Local</label>
                  <input type="text" required value={formData.name} onChange={(e) => updateField('name', e.target.value)} className="input w-full" placeholder="Ex: Hospital Central" />
                </div>
                <div className="col-span-2 sm:col-span-1">
                  <label className="label text-[10px] font-bold text-gray-400 uppercase mb-1 block">Instituição</label>
                  <input type="text" value={formData.institution} onChange={(e) => updateField('institution', e.target.value)} className="input w-full" placeholder="Ex: SMS" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="label text-[10px] font-bold text-gray-400 uppercase mb-1 block">Tipo de Remuneração</label>
                  <select 
                    value={formData.remuneration_type || 'fixed'} 
                    onChange={(e) => updateField('remuneration_type', e.target.value)} 
                    className="input w-full"
                  >
                    <option value="fixed">Fixo por Plantão</option>
                    <option value="hourly">Valor por Hora</option>
                  </select>
                </div>
                <div>
                  <label className="label text-[10px] font-bold text-gray-400 uppercase mb-1 block">
                    {formData.remuneration_type === 'hourly' ? 'Valor da Hora (R$)' : 'Valor Base (R$)'}
                  </label>
                  <input 
                    type="number" step="0.01" 
                    value={formData.remuneration_type === 'hourly' ? formData.hourly_rate : formData.default_base_value} 
                    onChange={(e) => updateField(formData.remuneration_type === 'hourly' ? 'hourly_rate' : 'default_base_value', e.target.value)} 
                    className="input w-full" 
                  />
                </div>
              </div>
              <div>
                <label className="label text-[10px] font-bold text-gray-400 uppercase mb-1 block">Valor do Almoço (R$)</label>
                <input type="number" step="0.01" value={formData.lunch_allowance_value} onChange={(e) => updateField('lunch_allowance_value', e.target.value)} className="input w-full" placeholder="0,00" />
              </div>
              <div className="space-y-3">
                <label className="label text-[10px] font-bold text-gray-400 uppercase mb-1 block">Configuração de Escala</label>
                <div className="grid grid-cols-3 gap-2">
                  {SHIFT_SCALES.map((s) => (
                    <button key={s.id} type="button" onClick={() => handleScaleSelect(s.id)} className={`px-2 py-2.5 rounded-xl border-2 text-[10px] font-black transition-all ${formData.scale === s.id ? 'bg-blue-600 border-blue-600 text-white shadow-md shadow-blue-100' : 'border-[var(--border-color)] text-[var(--text-secondary)] hover:border-gray-300 bg-white dark:bg-gray-800'}`}>{s.name}</button>
                  ))}
                </div>
                <div className="h-20">
                  {formData.scale && formData.scale !== 'none' && (
                    <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="space-y-1">
                      <label className="label text-[10px] font-bold text-blue-600 flex items-center gap-1"><Calendar className="w-3 h-3" /> Data de Início do Ciclo (Obrigatório)</label>
                      <input type="date" required value={formData.scale_start_date || ''} onChange={(e) => updateField('scale_start_date', e.target.value)} className="input w-full py-2 text-sm border-blue-200 focus:border-blue-500" />
                    </motion.div>
                  )}
                </div>
              </div>
              <div className="flex-grow">
                <label className="label text-[10px] font-bold text-gray-400 uppercase mb-2 block">Cor de Identificação</label>
                <div className="flex justify-between">{COLORS.map((c) => (<button key={c} type="button" onClick={() => updateField('color', c)} className={`w-8 h-8 rounded-full ${c} transition-transform ${formData.color === c ? 'scale-125 ring-2 ring-offset-2 ring-gray-400' : 'hover:scale-110'}`} />))}</div>
              </div>
              <button type="submit" className="w-full bg-blue-600 text-white font-black py-4 rounded-2xl hover:bg-blue-700 transition-all flex items-center justify-center gap-2 shadow-xl shadow-blue-200 dark:shadow-none active:scale-[0.98]"><Save className="w-5 h-5" />{isEditing ? 'Salvar Alterações' : 'Criar Local Universal'}</button>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
