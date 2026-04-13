import React from 'react';
import { TrendingDown, Lock } from 'lucide-react';
import { Workplace } from '../../../services/financeService';

interface FinancialFieldsProps {
  formData: any;
  setFormData: (data: any) => void;
  workplace: Workplace;
  calculated: any;
}

export default function FinancialFields({ formData, setFormData, workplace, calculated }: FinancialFieldsProps) {
  const isOrdinario = formData.shift_category === 'ordinario';
  const isHourly = workplace.remuneration_type === 'hourly';

  // Se for ordinário, forçamos o valor base do local se não houver um valor definido
  React.useEffect(() => {
    if (isOrdinario && !isHourly && !formData.id) { // Apenas para novos registros ou quando muda para ordinário (se não for por hora)
       setFormData(prev => ({ ...prev, base_value: String(workplace.default_base_value || '') }));
    }
  }, [isOrdinario, isHourly, workplace.default_base_value]);

  return (
    <>
      <div className="grid grid-cols-2 gap-4 items-end">
        <div>
          <label className="block text-sm font-medium text-[var(--text-secondary)] mb-1 flex items-center gap-1.5">
            {isHourly ? 'Horas Totais' : 'Valor Base'}
            {(isOrdinario || isHourly) && <Lock className="w-3 h-3 text-gray-400" />}
          </label>
          <div className="relative">
            {!isHourly && <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm">R$</span>}
            <input 
              type={isHourly ? "text" : "number"} 
              step="0.01" required 
              value={isHourly ? `${calculated.total_hours}h` : formData.base_value} 
              disabled={isOrdinario || isHourly}
              onChange={(e) => setFormData({ ...formData, base_value: e.target.value })} 
              className="w-full pl-3 pr-4 py-2 rounded-lg input disabled:opacity-60 disabled:bg-[var(--bg-secondary)]" 
            />
          </div>
        </div>
        <div className="pb-2">
          <label className="flex items-center gap-2 cursor-pointer">
            <input 
              type="checkbox" checked={formData.had_lunch} 
              onChange={(e) => setFormData({ ...formData, had_lunch: e.target.checked })} 
              className="w-4 h-4 text-blue-600 rounded border-gray-300 focus:ring-blue-500" 
            />
            <span className="text-sm font-medium text-[var(--text-secondary)]">Auxílio Almoço</span>
          </label>
        </div>
      </div>
      <div className="pt-4 border-t border-[var(--border-color)]">
        <h4 className="text-sm font-bold text-[var(--text-primary)] mb-3 flex items-center gap-2">
          <TrendingDown className="w-4 h-4 text-red-500" /> Gastos do Dia
        </h4>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">Valor do Gasto</label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm">R$</span>
              <input 
                type="number" step="0.01" value={formData.expense_value} 
                onChange={(e) => setFormData({ ...formData, expense_value: e.target.value })} 
                className="w-full pl-9 pr-4 py-2 rounded-lg input" placeholder="0,00" 
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">Descrição</label>
            <input 
              type="text" value={formData.expense_description} 
              onChange={(e) => setFormData({ ...formData, expense_description: e.target.value })} 
              className="w-full px-4 py-2 rounded-lg input" placeholder="Ex: Gasolina" 
            />
          </div>
        </div>
      </div>
      <div>
        <label className="block text-sm font-medium text-[var(--text-secondary)] mb-1">Observações</label>
        <textarea 
          value={formData.observations} 
          onChange={(e) => setFormData({ ...formData, observations: e.target.value })} 
          className="w-full px-4 py-2 rounded-lg input min-h-[80px]" placeholder="Notas adicionais..." 
        />
      </div>
    </>
  );
}
