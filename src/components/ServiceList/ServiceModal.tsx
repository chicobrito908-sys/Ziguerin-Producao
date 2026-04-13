import React, { useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Save, Calculator } from 'lucide-react';
import { Workplace, ServiceRecord, calculateServiceTotals, formatCurrency } from '../../services/financeService';
import ShiftFields from './sections/ShiftFields';
import FinancialFields from './sections/FinancialFields';
import OvertimeFields from './sections/OvertimeFields';

interface ServiceModalProps {
  isOpen: boolean;
  onClose: () => void;
  workplace: Workplace;
  formData: any;
  setFormData: (data: any) => void;
  onSubmit: (e: React.FormEvent) => void;
  editingService: ServiceRecord | null;
}

const SHIFT_TYPES = ['Manhã', 'Tarde', 'Noite', 'Integral', '24h'];

export default function ServiceModal({ 
  isOpen, onClose, workplace, formData, setFormData, onSubmit, editingService 
}: ServiceModalProps) {
  const calculated = useMemo(() => calculateServiceTotals(formData, workplace), [formData, workplace]);

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-start justify-center p-4 overflow-y-auto sm:items-center">
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} className="fixed inset-0 bg-black/40 backdrop-blur-sm" />
          <motion.div initial={{ opacity: 0, scale: 0.9, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.9, y: 20 }} className="relative bg-[var(--bg-primary)] rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden my-8 sm:my-auto">
            <div className="p-5 border-b border-[var(--border-color)] flex items-center justify-between">
              <h3 className="text-xl font-bold text-[var(--text-primary)]">{editingService ? 'Editar Registro' : 'Novo Registro'}</h3>
              <button onClick={onClose} className="text-[var(--text-secondary)] hover:text-[var(--text-primary)] p-1"><X className="w-6 h-6" /></button>
            </div>
            <form onSubmit={onSubmit} className="p-5 space-y-4">
              <ShiftFields formData={formData} setFormData={setFormData} shiftTypes={SHIFT_TYPES} workplace={workplace} />
              {(workplace.type === 'shift' || workplace.remuneration_type === 'hourly') && <OvertimeFields formData={formData} setFormData={setFormData} />}
              <FinancialFields formData={formData} setFormData={setFormData} workplace={workplace} calculated={calculated} />
              <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-xl space-y-2">
                <div className="flex items-center gap-2 text-blue-700 dark:text-blue-400 font-bold text-sm mb-1"><Calculator className="w-4 h-4" /> Resumo</div>
                
                {workplace.remuneration_type === 'hourly' ? (
                  <div className="flex flex-col text-xs text-blue-600 dark:text-blue-300 mb-1 italic">
                    <div className="flex justify-between">
                      <span>
                        Cálculo: {calculated.total_hours > 0 ? (
                          <>
                            ({formData.contracted_hours || 0}h base
                            { (formData.has_overtime && formData.overtime_compensation === 'remunerada' && (Number(formData.overtime_hours) > 0 || Number(formData.overtime_minutes) > 0)) ? 
                              ` + ${((Number(formData.overtime_hours) || 0) + (Number(formData.overtime_minutes) || 0) / 60).toFixed(2)}h extra` : ''
                            })
                          </>
                        ) : '--'} × {formatCurrency(workplace.hourly_rate || 0)}
                      </span>
                      <span>{calculated.total_hours > 0 ? formatCurrency(calculated.calculated_base) : '---'}</span>
                    </div>
                    {calculated.total_hours > 0 && formData.has_overtime && (Number(formData.overtime_hours) > 0 || Number(formData.overtime_minutes) > 0) && (
                      <span className="text-[10px] opacity-80">
                        * {formData.overtime_hours || 0}h {formData.overtime_minutes || 0}m extras = {((Number(formData.overtime_hours) || 0) + (Number(formData.overtime_minutes) || 0) / 60).toFixed(2)}h decimais
                        {formData.overtime_compensation === 'banco' && ' (Banco de Horas - Não somado ao total)'}
                      </span>
                    )}
                  </div>
                ) : (
                  <div className="flex justify-between text-sm text-blue-600 dark:text-blue-300"><span>Base:</span><span>{formatCurrency(Number(formData.base_value) || 0)}</span></div>
                )}

                {calculated.lunch_value > 0 && (
                  <div className="flex justify-between text-sm text-blue-600 dark:text-blue-300">
                    <span>Almoço:</span>
                    <span>{formatCurrency(calculated.lunch_value)}</span>
                  </div>
                )}
                
                <div className="flex justify-between text-base font-bold text-blue-700 dark:text-blue-400 pt-1 border-t border-blue-100 dark:border-blue-900/30"><span>Total:</span><span>{calculated.total_value > 0 ? formatCurrency(calculated.total_value) : '---'}</span></div>
                
                {calculated.expense_value > 0 && <div className="flex justify-between text-sm text-red-600 dark:text-red-400 italic"><span>Gastos:</span><span>-{formatCurrency(calculated.expense_value)}</span></div>}
                
                <div className="flex justify-between text-lg font-black text-blue-800 dark:text-blue-300 pt-1 border-t-2 border-blue-200 dark:border-blue-800"><span>Lucro Líquido:</span><span>{calculated.net_profit !== 0 ? formatCurrency(calculated.net_profit) : '---'}</span></div>
              </div>
              <button type="submit" className={`${workplace.color} w-full text-white font-bold py-3 rounded-xl transition-opacity hover:opacity-90 flex items-center justify-center gap-2 shadow-lg`}><Save className="w-5 h-5" /> {editingService ? 'Salvar Alterações' : 'Registrar'}</button>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
