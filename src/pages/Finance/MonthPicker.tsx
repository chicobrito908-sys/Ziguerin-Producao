import React from 'react';
import { ChevronLeft, ChevronRight, Calendar } from 'lucide-react';
import { format, addMonths, subMonths } from 'date-fns';
import { ptBR } from 'date-fns/locale';

interface MonthPickerProps {
  currentDate: Date;
  onChange: (date: Date) => void;
}

export default function MonthPicker({ currentDate, onChange }: MonthPickerProps) {
  return (
    <div className="flex items-center justify-between bg-[var(--bg-primary)] p-4 rounded-2xl border border-[var(--border-color)] shadow-sm">
      <div className="flex items-center gap-3">
        <div className="bg-blue-50 dark:bg-blue-900/20 p-2 rounded-lg">
          <Calendar className="w-5 h-5 text-blue-600 dark:text-blue-400" />
        </div>
        <div>
          <p className="text-xs text-[var(--text-secondary)] font-medium uppercase tracking-wider">Período Selecionado</p>
          <h2 className="text-lg font-bold text-[var(--text-primary)] capitalize">
            {format(currentDate, 'MMMM yyyy', { locale: ptBR })}
          </h2>
        </div>
      </div>

      <div className="flex items-center gap-2">
        <button
          onClick={() => onChange(subMonths(currentDate, 1))}
          className="p-2 hover:bg-[var(--bg-secondary)] rounded-xl transition-colors text-[var(--text-secondary)]"
        >
          <ChevronLeft className="w-6 h-6" />
        </button>
        <button
          onClick={() => onChange(addMonths(currentDate, 1))}
          className="p-2 hover:bg-[var(--bg-secondary)] rounded-xl transition-colors text-[var(--text-secondary)]"
        >
          <ChevronRight className="w-6 h-6" />
        </button>
      </div>
    </div>
  );
}
