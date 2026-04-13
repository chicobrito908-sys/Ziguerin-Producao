import React, { useState, useEffect } from 'react';
import { collection, query, where, onSnapshot } from 'firebase/firestore';
import { db } from '../../firebase';
import { useAuth } from '../../contexts/AuthContext';
import { ServiceRecord, calculateWorkplaceBreakdown } from '../../services/financeService';
import { handleFirestoreError, OperationType } from '../../lib/errorHandlers';
import MonthPicker from './MonthPicker';
import FinanceSummary from './FinanceSummary';
import WorkplaceBreakdown from './WorkplaceBreakdown';
import ErrorState from '../../components/ui/ErrorState';
import EmptyState from '../../components/ui/EmptyState';
import { startOfMonth, endOfMonth, format } from 'date-fns';

export default function FinanceContainer() {
  const { user } = useAuth();
  const [currentDate, setCurrentDate] = useState(new Date());
  const [services, setServices] = useState<ServiceRecord[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!user) return;
    setIsLoading(true);
    setError(null);

    const start = format(startOfMonth(currentDate), 'yyyy-MM-dd');
    const end = format(endOfMonth(currentDate), 'yyyy-MM-dd');

    const q = query(
      collection(db, 'services'),
      where('userId', '==', user.uid),
      where('service_date', '>=', start),
      where('service_date', '<=', end)
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      setServices(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as ServiceRecord)));
      setIsLoading(false);
    }, (err) => {
      handleFirestoreError(err, OperationType.LIST, 'services_finance');
      setError('Não foi possível carregar os dados financeiros.');
      setIsLoading(false);
    });

    return () => unsubscribe();
  }, [user, currentDate]);

  const breakdown = calculateWorkplaceBreakdown(services);
  const totals = Object.values(breakdown).reduce((acc, curr) => ({
    gross: acc.gross + curr.total_gross,
    expenses: acc.expenses + curr.total_expenses,
    net: acc.net + curr.total_net,
    projection: acc.projection + curr.total_projection
  }), { gross: 0, expenses: 0, net: 0, projection: 0 });

  if (error) return <ErrorState message={error} onRetry={() => window.location.reload()} />;

  return (
    <div className="space-y-8">
      <MonthPicker currentDate={currentDate} onChange={setCurrentDate} />
      
      {isLoading ? (
        <div className="flex items-center justify-center p-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
        </div>
      ) : services.length === 0 ? (
        <EmptyState 
          title="Sem registros no período" 
          description="Você não possui serviços registrados para o mês selecionado."
          actionLabel="Ir para Dashboard"
          onAction={() => window.location.reload()} 
        />
      ) : (
        <>
          <FinanceSummary gross={totals.gross} expenses={totals.expenses} net={totals.net} projection={totals.projection} />
          <WorkplaceBreakdown breakdown={breakdown} />
        </>
      )}
    </div>
  );
}
