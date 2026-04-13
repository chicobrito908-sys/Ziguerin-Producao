import React, { useEffect, useState } from 'react';
import { collection, query, where, onSnapshot } from 'firebase/firestore';
import { db } from '../firebase';
import { useAuth } from '../contexts/AuthContext';
import { useWorkplaces } from '../contexts/WorkplaceContext';
import { 
  TrendingUp, 
  Clock, 
  AlertCircle, 
  Calendar,
  DollarSign
} from 'lucide-react';
import { format, startOfMonth, endOfMonth, isAfter, parseISO } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { motion } from 'motion/react';
import { 
  aggregateMonthlyStats, 
  formatCurrency, 
  formatOvertime,
  ServiceRecord 
} from '../services/financeService';

export default function Dashboard() {
  const { user } = useAuth();
  const { workplaces } = useWorkplaces();
  const [monthlyTotal, setMonthlyTotal] = useState({ received: 0, pending: 0, total: 0, net: 0, projection: 0, extraGains: 0, overtimeMinutes: 0 });
  const [nextShifts, setNextShifts] = useState<any[]>([]);
  const [alerts, setAlerts] = useState<any[]>([]);

  useEffect(() => {
    if (!user || workplaces.length === 0) return;

    const now = new Date();
    const monthStart = startOfMonth(now);
    const monthEnd = endOfMonth(now);

    // Fetch Services for the month
    const servicesQuery = query(
      collection(db, 'services'),
      where('userId', '==', user.uid),
      where('service_date', '>=', format(monthStart, 'yyyy-MM-dd')),
      where('service_date', '<=', format(monthEnd, 'yyyy-MM-dd'))
    );

    const unsubscribeServices = onSnapshot(servicesQuery, (snapshot) => {
      const allServices = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as unknown as ServiceRecord));
      
      const stats = aggregateMonthlyStats(allServices, workplaces);
      setMonthlyTotal(stats);

      // Next shifts (all services from today onwards)
      const futureServices = allServices
        .filter(s => !isAfter(now, parseISO(s.service_date)))
        .sort((a, b) => a.service_date.localeCompare(b.service_date))
        .slice(0, 5);
      
      setNextShifts(futureServices);

      // Alerts for services in the next 24h
      const upcomingAlerts = futureServices.filter(s => {
        const serviceDate = parseISO(s.service_date);
        const diffHours = (serviceDate.getTime() - now.getTime()) / (1000 * 60 * 60);
        return diffHours > 0 && diffHours < 24;
      });
      setAlerts(upcomingAlerts);
    });

    return () => unsubscribeServices();
  }, [user, workplaces]);

  const getWorkplaceName = (id: string) => {
    return workplaces.find(w => w.id === id)?.name || 'Local Desconhecido';
  };

  const formatDate = (dateStr: string) => {
    return format(parseISO(dateStr), "dd 'de' MMMM", { locale: ptBR });
  };

  return (
    <div className="space-y-6">
      <header>
        <h2 className="text-2xl font-bold text-[var(--text-primary)]">Dashboard</h2>
        <p className="text-[var(--text-secondary)]">Bem-vindo de volta, {user?.displayName?.split(' ')[0]}</p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Monthly Net */}
        <motion.div 
          whileHover={{ y: -4 }}
          className="card p-6 border-l-4 border-green-500"
        >
          <div className="flex items-center justify-between mb-4">
            <div className="bg-green-100 dark:bg-green-900/30 p-2 rounded-lg">
              <TrendingUp className="w-6 h-6 text-green-600 dark:text-green-400" />
            </div>
            <span className="text-[10px] font-bold text-green-600 dark:text-green-400 bg-green-50 dark:bg-green-900/20 px-2 py-1 rounded-full uppercase">
              Confirmado
            </span>
          </div>
          <h3 className="text-xs font-bold text-[var(--text-secondary)] uppercase tracking-wider">Lucro Líquido (Mês)</h3>
          <p className="text-2xl font-bold text-[var(--text-primary)] mt-1">{formatCurrency(monthlyTotal.net)}</p>
        </motion.div>

        {/* Projection */}
        <motion.div 
          whileHover={{ y: -4 }}
          className="card p-6 border-l-4 border-amber-500"
        >
          <div className="flex items-center justify-between mb-4">
            <div className="bg-amber-100 dark:bg-amber-900/30 p-2 rounded-lg">
              <Clock className="w-6 h-6 text-amber-600 dark:text-amber-400" />
            </div>
            <span className="text-[10px] font-bold text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-900/20 px-2 py-1 rounded-full uppercase">
              A Receber
            </span>
          </div>
          <h3 className="text-xs font-bold text-[var(--text-secondary)] uppercase tracking-wider">Projeção de Ganhos</h3>
          <p className="text-2xl font-bold text-[var(--text-primary)] mt-1">{formatCurrency(monthlyTotal.projection)}</p>
        </motion.div>

        {/* Extra Gains */}
        <motion.div 
          whileHover={{ y: -4 }}
          className="card p-6"
        >
          <div className="flex items-center justify-between mb-4">
            <div className="bg-blue-100 dark:bg-blue-900/30 p-2 rounded-lg">
              <DollarSign className="w-6 h-6 text-blue-600 dark:text-blue-400" />
            </div>
            <span className="text-[10px] font-bold text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-900/20 px-2 py-1 rounded-full uppercase">
              Renda Extra
            </span>
          </div>
          <h3 className="text-xs font-bold text-[var(--text-secondary)] uppercase tracking-wider">Ganhos Extras (Bicos)</h3>
          <p className="text-2xl font-bold text-[var(--text-primary)] mt-1">{formatCurrency(monthlyTotal.extraGains)}</p>
        </motion.div>

        {/* Overtime Hours */}
        <motion.div 
          whileHover={{ y: -4 }}
          className="card p-6 border-l-4 border-orange-500"
        >
          <div className="flex items-center justify-between mb-4">
            <div className="bg-orange-100 dark:bg-orange-900/30 p-2 rounded-lg">
              <Clock className="w-6 h-6 text-orange-600 dark:text-orange-400" />
            </div>
            <span className="text-[10px] font-bold text-orange-600 dark:text-orange-400 bg-orange-50 dark:bg-orange-900/20 px-2 py-1 rounded-full uppercase">
              Oficial
            </span>
          </div>
          <h3 className="text-xs font-bold text-[var(--text-secondary)] uppercase tracking-wider">Horas Extras Acumuladas</h3>
          <p className="text-2xl font-bold text-[var(--text-primary)] mt-1">{formatOvertime(monthlyTotal.overtimeMinutes)}</p>
        </motion.div>

        {/* Active Alerts */}
        <motion.div 
          whileHover={{ y: -4 }}
          className="card p-6"
        >
          <div className="flex items-center justify-between mb-4">
            <div className="bg-red-100 dark:bg-red-900/30 p-2 rounded-lg">
              <AlertCircle className="w-6 h-6 text-red-600 dark:text-red-400" />
            </div>
          </div>
          <h3 className="text-xs font-bold text-[var(--text-secondary)] uppercase tracking-wider">Alertas</h3>
          <div className="mt-2 space-y-1">
            {alerts.length > 0 ? alerts.map((alert, i) => (
              <div key={i} className="text-xs text-red-600 dark:text-red-400 font-bold truncate">
                {getWorkplaceName(alert.workplaceId)}
              </div>
            )) : (
              <p className="text-xs text-gray-400">Sem alertas</p>
            )}
          </div>
        </motion.div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Next Shifts List */}
        <div className="card overflow-hidden">
          <div className="p-6 border-b border-[var(--border-color)] flex items-center justify-between">
            <h3 className="font-bold text-[var(--text-primary)] flex items-center gap-2">
              <Calendar className="w-5 h-5 text-blue-600" />
              Próximos Serviços
            </h3>
          </div>
          <div className="divide-y divide-[var(--border-color)]">
            {nextShifts.length > 0 ? nextShifts.map((shift) => (
              <div key={shift.id} className="p-4 hover:bg-[var(--bg-secondary)] transition-colors flex items-center justify-between">
                <div>
                  <p className="font-medium text-[var(--text-primary)]">{formatDate(shift.service_date)}</p>
                  <p className="text-sm text-[var(--text-secondary)]">{getWorkplaceName(shift.workplaceId)} - {shift.entry_time}</p>
                </div>
                <div className="text-right">
                  <p className={`text-sm font-bold ${shift.status === 'confirmado' ? 'text-green-600' : 'text-amber-600'}`}>
                    {shift.status === 'confirmado' ? 'Confirmado' : 'Pendente'}
                  </p>
                </div>
              </div>
            )) : (
              <div className="p-8 text-center text-[var(--text-secondary)]">
                Nenhum serviço agendado
              </div>
            )}
          </div>
        </div>

        {/* Quick Stats or Summary */}
        <div className="bg-blue-600 rounded-xl shadow-lg p-8 text-white relative overflow-hidden">
          <div className="relative z-10">
            <h3 className="text-xl font-bold mb-2">Resumo Financeiro</h3>
            <p className="text-blue-100 mb-6">Total acumulado este mês (Bruto)</p>
            <div className="text-4xl font-bold mb-8">
              {formatCurrency(monthlyTotal.total)}
            </div>
            <div className="flex flex-wrap gap-4">
              <div className="bg-white/10 rounded-lg p-3 flex-1 min-w-[120px]">
                <p className="text-xs text-blue-200 uppercase tracking-wider mb-1">Confirmado</p>
                <p className="font-bold">{formatCurrency(monthlyTotal.net)}</p>
              </div>
              <div className="bg-white/10 rounded-lg p-3 flex-1 min-w-[120px]">
                <p className="text-xs text-blue-200 uppercase tracking-wider mb-1">A Receber</p>
                <p className="font-bold">{formatCurrency(monthlyTotal.projection)}</p>
              </div>
              <div className="bg-white/10 rounded-lg p-3 flex-1 min-w-[120px]">
                <p className="text-xs text-blue-200 uppercase tracking-wider mb-1">Horas Extras</p>
                <p className="font-bold">{formatOvertime(monthlyTotal.overtimeMinutes)}</p>
              </div>
            </div>
          </div>
          <div className="absolute -right-8 -bottom-8 opacity-10">
            <DollarSign className="w-48 h-48" />
          </div>
        </div>
      </div>
    </div>
  );
}
