import React from 'react';
import { Workplace } from '../../../services/financeService';

interface ShiftFieldsProps {
  formData: any;
  setFormData: (data: any) => void;
  shiftTypes: string[];
  workplace: Workplace;
}

export default function ShiftFields({ formData, setFormData, shiftTypes, workplace }: ShiftFieldsProps) {
  const isHourly = workplace.remuneration_type === 'hourly';

  return (
    <>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-[var(--text-secondary)] mb-1">Tipo de Turno</label>
          <select 
            value={formData.shift_category || 'ordinario'} 
            onChange={(e) => setFormData({ ...formData, shift_category: e.target.value })} 
            className="w-full px-4 py-2 rounded-lg input"
          >
            <option value="ordinario">Ordinário</option>
            <option value="extra">Extra</option>
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-[var(--text-secondary)] mb-1">Status</label>
          <select 
            value={formData.status || 'pendente'} 
            onChange={(e) => setFormData({ ...formData, status: e.target.value })} 
            className="w-full px-4 py-2 rounded-lg input"
          >
            <option value="pendente">Pendente</option>
            <option value="confirmado">Confirmado</option>
          </select>
        </div>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-[var(--text-secondary)] mb-1">Data</label>
          <input 
            type="date" required value={formData.service_date} 
            onChange={(e) => setFormData({ ...formData, service_date: e.target.value })} 
            className="w-full px-4 py-2 rounded-lg input" 
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-[var(--text-secondary)] mb-1">Turno</label>
          <select 
            value={formData.shift_type} 
            onChange={(e) => setFormData({ ...formData, shift_type: e.target.value })} 
            className="w-full px-4 py-2 rounded-lg input"
          >
            {shiftTypes.map(t => <option key={t} value={t}>{t}</option>)}
          </select>
        </div>
      </div>
      {isHourly ? (
        <div>
          <label className="block text-sm font-medium text-[var(--text-secondary)] mb-1">Horas Contratadas (Base)</label>
          <input 
            type="number" step="0.1" required 
            value={formData.contracted_hours || ''} 
            onChange={(e) => setFormData({ ...formData, contracted_hours: e.target.value })} 
            className="w-full px-4 py-2 rounded-lg input" 
            placeholder="Ex: 9"
          />
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-[var(--text-secondary)] mb-1">Entrada</label>
            <input 
              type="time" required value={formData.entry_time} 
              onChange={(e) => setFormData({ ...formData, entry_time: e.target.value })} 
              className="w-full px-4 py-2 rounded-lg input" 
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-[var(--text-secondary)] mb-1">Saída</label>
            <input 
              type="time" required value={formData.exit_time} 
              onChange={(e) => setFormData({ ...formData, exit_time: e.target.value })} 
              className="w-full px-4 py-2 rounded-lg input" 
            />
          </div>
        </div>
      )}
    </>
  );
}
