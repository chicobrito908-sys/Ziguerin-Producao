import React from 'react';
import { WorkplaceTotals, formatCurrency } from '../../services/financeService';
import { useWorkplaces } from '../../contexts/WorkplaceContext';
import { MapPin } from 'lucide-react';

interface WorkplaceBreakdownProps {
  breakdown: Record<string, WorkplaceTotals>;
}

export default function WorkplaceBreakdown({ breakdown }: WorkplaceBreakdownProps) {
  const { workplaces } = useWorkplaces();
  const sortedBreakdown = Object.values(breakdown).sort((a, b) => b.total_net - a.total_net);

  return (
    <div className="bg-[var(--bg-primary)] rounded-2xl border border-[var(--border-color)] overflow-hidden shadow-sm">
      <div className="p-6 border-b border-[var(--border-color)]">
        <h3 className="text-lg font-bold text-[var(--text-primary)]">Ganhos por Local</h3>
        <p className="text-sm text-[var(--text-secondary)]">Detalhamento de quanto cada local rendeu no período.</p>
      </div>

      <div className="divide-y divide-[var(--border-color)]">
        {sortedBreakdown.map((item) => {
          const workplace = workplaces.find(w => w.id === item.workplaceId);
          const color = workplace?.color || '#3b82f6';

          return (
            <div key={item.workplaceId} className="p-6 flex items-center justify-between hover:bg-[var(--bg-secondary)] transition-colors">
              <div className="flex items-center gap-4">
                <div className="p-2 rounded-xl" style={{ backgroundColor: `${color}20` }}>
                  <MapPin className="w-6 h-6" style={{ color }} />
                </div>
                <div>
                  <h4 className="font-bold text-[var(--text-primary)]">{workplace?.name || 'Local Excluído'}</h4>
                  <p className="text-xs text-[var(--text-secondary)]">{item.count} serviços realizados</p>
                </div>
              </div>

              <div className="text-right">
                <p className="text-lg font-bold text-[var(--text-primary)]">{formatCurrency(item.total_net)}</p>
                {item.total_projection > 0 && (
                  <p className="text-[10px] text-amber-600 font-medium">+ {formatCurrency(item.total_projection)} (Projeção)</p>
                )}
                <p className="text-xs text-green-600 font-medium">Líquido Confirmado</p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
