import React from 'react';
import { motion } from 'motion/react';
import { Calendar, Clock, Edit2, Trash2, TrendingDown, CheckCircle2 } from 'lucide-react';
import { format, parseISO } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { ServiceRecord, formatCurrency } from '../../services/financeService';
import ServiceBadge from './ServiceBadge';
import { cn } from '../../lib/utils';

interface ServiceTableProps {
  services: ServiceRecord[];
  onEdit: (service: ServiceRecord) => void;
  onDelete: (id: string) => void;
  onConfirm?: (id: string) => void;
}

export default function ServiceTable({ services, onEdit, onDelete, onConfirm }: ServiceTableProps) {
  const formatDate = (dateStr: string) => format(parseISO(dateStr), "dd/MM (EEEE)", { locale: ptBR });

  const safeFormatCurrency = (value: any) => {
    if (typeof value !== 'number' || isNaN(value)) return null;
    return formatCurrency(value);
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      {services.map((service) => {
        const isConfirmed = service.status === 'confirmado';
        const isPrediction = (service as any).is_prediction;
        const hasConflict = (service as any).has_conflict;
        const isOrdinario = service.shift_category === 'ordinario';

        return (
          <motion.div
            layout
            key={service.id}
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className={cn(
              "card p-5 hover:shadow-md transition-all border-l-4 relative overflow-hidden",
              isConfirmed ? "border-l-green-500" : "border-l-amber-400",
              isPrediction && "opacity-80 border-l-dashed"
            )}
          >
            {hasConflict && (
              <div className="absolute top-0 right-0 bg-red-600 text-white text-[10px] font-bold px-2 py-1 rounded-bl-lg flex items-center gap-1 z-10">
                ⚠️ Conflito de Escala
              </div>
            )}

            <div className="flex justify-between items-start mb-4">
              <div className="flex items-center gap-3">
                <div className="bg-[var(--bg-secondary)] p-2 rounded-lg">
                  <Calendar className="w-5 h-5 text-[var(--text-secondary)]" />
                </div>
                {!isPrediction && <ServiceBadge status={service.status} />}
                {isPrediction && (
                  <span className="text-[10px] font-bold text-blue-600 bg-blue-50 dark:bg-blue-900/20 px-2 py-1 rounded-full uppercase">
                    Escala Prevista
                  </span>
                )}
              </div>
              <div className="flex gap-2">
                {!isConfirmed && !isPrediction && onConfirm && (
                  <button 
                    onClick={() => onConfirm(service.id!)} 
                    className="p-1 text-gray-400 hover:text-green-600 transition-colors"
                    title="Confirmar Serviço"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                  </button>
                )}
                {!isPrediction && (
                  <>
                    <button onClick={() => onEdit(service)} className="p-1 text-gray-400 hover:text-blue-600 transition-colors">
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button onClick={() => onDelete(service.id!)} className="p-1 text-gray-400 hover:text-red-600 transition-colors">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </>
                )}
                {isPrediction && (
                  <>
                    <button 
                      onClick={() => onEdit(service)} 
                      className="p-1 text-gray-400 hover:text-blue-600 transition-colors"
                      title="Confirmar Plantão"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button 
                      onClick={() => onDelete(service.id!)} 
                      className="p-1 text-gray-400 hover:text-red-600 transition-colors"
                      title="Pular Plantão"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </>
                )}
              </div>
            </div>
            
            <h3 className="font-bold text-[var(--text-primary)] mb-1">{formatDate(service.service_date)}</h3>
            <div className="flex flex-wrap items-center gap-2 text-sm text-[var(--text-secondary)] mb-3">
              <span className={cn(
                "px-2 py-0.5 rounded font-medium",
                isOrdinario ? "bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400" : "bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-400"
              )}>
                {isOrdinario ? 'Ordinário' : 'Extra'}
              </span>
              <span className="text-gray-300">|</span>
              <Clock className="w-4 h-4" />
              <span>{service.entry_time} - {service.exit_time}</span>
            </div>

            {!isOrdinario && service.expense_value > 0 && (
              <div className="bg-red-50 dark:bg-red-900/10 p-3 rounded-lg flex gap-2 mb-3 border border-red-100 dark:border-red-900/20">
                <TrendingDown className="w-4 h-4 text-red-500 shrink-0 mt-0.5" />
                <div>
                  <p className="text-xs font-bold text-red-700 dark:text-red-400">Gasto: {safeFormatCurrency(service.expense_value)}</p>
                  <p className="text-[10px] text-red-600 dark:text-red-500">{service.expense_description}</p>
                </div>
              </div>
            )}

            {(!isOrdinario || !isPrediction) && (
              <div className="space-y-1 pt-3 border-t border-[var(--border-color)]">
                <div className="flex justify-between text-sm">
                  <span className="text-[var(--text-secondary)]">Total Bruto:</span>
                  <span className="font-medium">{safeFormatCurrency(service.total_value) || '---'}</span>
                </div>
                <div className="flex justify-between text-lg font-bold text-[var(--text-primary)] pt-2">
                  <span>{isConfirmed ? 'Líquido:' : 'Projeção:'}</span>
                  <span className={isConfirmed ? "text-green-600" : "text-blue-600"}>
                    {safeFormatCurrency(service.net_profit) || '---'}
                  </span>
                </div>
              </div>
            )}

            {isOrdinario && isPrediction && (
              <div className="pt-3 border-t border-[var(--border-color)]">
                <p className="text-xs text-[var(--text-secondary)] italic">
                  Turno de escala regular. Valores financeiros ocultos para organização.
                </p>
              </div>
            )}
          </motion.div>
        );
      })}
    </div>
  );
}
