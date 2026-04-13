import React from 'react';
import { motion, AnimatePresence } from 'motion/react';

interface OvertimeFieldsProps {
  formData: any;
  setFormData: (data: any) => void;
}

export default function OvertimeFields({ formData, setFormData }: OvertimeFieldsProps) {
  return (
    <div className="pt-4 border-t border-[var(--border-color)]">
      <label className="flex items-center gap-2 cursor-pointer mb-3">
        <input 
          type="checkbox" checked={formData.has_overtime} 
          onChange={(e) => setFormData({ ...formData, has_overtime: e.target.checked })} 
          className="w-4 h-4 text-orange-600 rounded border-gray-300 focus:ring-orange-500" 
        />
        <span className="text-sm font-bold text-orange-600">Realizou Hora Extra?</span>
      </label>
      <AnimatePresence>
        {formData.has_overtime && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="space-y-4 overflow-hidden">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">Horas Extras</label>
                <input type="number" value={formData.overtime_hours} onChange={(e) => setFormData({ ...formData, overtime_hours: e.target.value })} className="w-full px-4 py-2 rounded-lg input" placeholder="Horas" />
              </div>
              <div>
                <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">Minutos Extras</label>
                <input type="number" value={formData.overtime_minutes} onChange={(e) => setFormData({ ...formData, overtime_minutes: e.target.value })} className="w-full px-4 py-2 rounded-lg input" placeholder="Minutos" />
              </div>
            </div>
            <div>
              <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">Motivo</label>
              <input type="text" value={formData.overtime_reason} onChange={(e) => setFormData({ ...formData, overtime_reason: e.target.value })} className="w-full px-4 py-2 rounded-lg input" placeholder="Ex: Atraso na rendição..." />
            </div>
            <div className="flex gap-2">
              {['banco', 'remunerada'].map((type) => (
                <button key={type} type="button" onClick={() => setFormData({ ...formData, overtime_compensation: type })} className={`flex-1 py-2 rounded-lg border text-xs font-bold transition-all ${formData.overtime_compensation === type ? 'bg-orange-600 border-orange-600 text-white' : 'border-[var(--border-color)] text-[var(--text-secondary)] hover:border-gray-300'}`}>
                  {type === 'banco' ? 'Banco de Horas' : 'Remunerada'}
                </button>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
