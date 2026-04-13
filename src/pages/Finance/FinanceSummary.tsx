import React from 'react';
import { TrendingUp, TrendingDown, Wallet, Clock } from 'lucide-react';
import { formatCurrency } from '../../services/financeService';

interface FinanceSummaryProps {
  gross: number;
  expenses: number;
  net: number;
  projection: number;
}

export default function FinanceSummary({ gross, expenses, net, projection }: FinanceSummaryProps) {
  const cards = [
    { label: 'Lucro Líquido', value: net, icon: Wallet, color: 'text-green-600', bg: 'bg-green-50 dark:bg-green-900/20' },
    { label: 'Projeção (A Receber)', value: projection, icon: Clock, color: 'text-amber-600', bg: 'bg-amber-50 dark:bg-amber-900/20' },
    { label: 'Gastos Totais', value: expenses, icon: TrendingDown, color: 'text-red-600', bg: 'bg-red-50 dark:bg-red-900/20' },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      {cards.map((card) => (
        <div key={card.label} className="bg-[var(--bg-primary)] p-6 rounded-2xl border border-[var(--border-color)] shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div className={card.bg + " p-2 rounded-lg"}>
              <card.icon className={"w-5 h-5 " + card.color} />
            </div>
          </div>
          <p className="text-sm font-medium text-[var(--text-secondary)] mb-1">{card.label}</p>
          <h3 className={"text-2xl font-bold " + (card.label === 'Lucro Líquido' ? 'text-green-600' : card.color)}>
            {formatCurrency(card.value)}
          </h3>
        </div>
      ))}
    </div>
  );
}
