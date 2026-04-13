import React from 'react';
import { ClipboardList, Plus } from 'lucide-react';

interface EmptyStateProps {
  title?: string;
  description?: string;
  actionLabel?: string;
  onAction?: () => void;
}

export default function EmptyState({ 
  title = 'Nenhum registro encontrado', 
  description = 'Parece que você ainda não registrou nenhum serviço neste local.',
  actionLabel = 'Novo Registro',
  onAction 
}: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center p-12 text-center bg-[var(--bg-primary)] rounded-2xl border-2 border-dashed border-[var(--border-color)]">
      <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-full mb-6">
        <ClipboardList className="w-12 h-12 text-blue-600 dark:text-blue-400" />
      </div>
      <h3 className="text-xl font-bold text-[var(--text-primary)] mb-2">{title}</h3>
      <p className="text-[var(--text-secondary)] max-w-sm mb-8">{description}</p>
      {onAction && (
        <button
          onClick={onAction}
          className="flex items-center gap-2 px-8 py-3 bg-blue-600 text-white rounded-xl font-bold hover:bg-blue-700 transition-all shadow-lg hover:scale-105 active:scale-95"
        >
          <Plus className="w-5 h-5" />
          {actionLabel}
        </button>
      )}
    </div>
  );
}
