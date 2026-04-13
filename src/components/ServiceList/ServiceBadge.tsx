import React from 'react';
import { CheckCircle, Clock } from 'lucide-react';
import { cn } from '../../lib/utils';

interface ServiceBadgeProps {
  status?: 'pendente' | 'confirmado';
}

export default function ServiceBadge({ status }: ServiceBadgeProps) {
  const isConfirmed = status === 'confirmado';

  return (
    <div className={cn(
      "flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider transition-colors",
      isConfirmed 
        ? "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400" 
        : "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400"
    )}>
      {isConfirmed ? (
        <>
          <CheckCircle className="w-3 h-3" />
          Confirmado
        </>
      ) : (
        <>
          <Clock className="w-3 h-3" />
          Pendente
        </>
      )}
    </div>
  );
}
