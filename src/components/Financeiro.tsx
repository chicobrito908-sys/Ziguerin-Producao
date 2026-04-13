import { useEffect, useState } from 'react';
import { collection, query, where, onSnapshot, getDocs } from 'firebase/firestore';
import { db } from '../firebase';
import { useAuth } from '../contexts/AuthContext';
import { 
  DollarSign, 
  TrendingUp, 
  Clock, 
  Calendar,
  PieChart,
  BarChart3,
  TrendingDown,
  Target
} from 'lucide-react';
import { format, startOfMonth, endOfMonth, subMonths, parseISO } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { motion } from 'motion/react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  LineChart, 
  Line,
  Cell
} from 'recharts';

export default function Financeiro() {
  const { user } = useAuth();
  const [stats, setStats] = useState({
    currentMonth: { received: 0, pending: 0, total: 0, expenses: 0, net: 0 },
    byWorkplace: [] as { name: string, value: number, color: string }[],
    monthlyHistory: [] as { month: string, total: number, net: number }[]
  });

  useEffect(() => {
    if (!user) return;

    const now = new Date();
    const currentStart = startOfMonth(now);
    const currentEnd = endOfMonth(now);

    // Fetch Workplaces
    const workplacesQuery = query(
      collection(db, 'workplaces'),
      where('userId', '==', user.uid)
    );

    const unsubscribeWorkplaces = onSnapshot(workplacesQuery, async (workplaceSnapshot) => {
      const workplaces = workplaceSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as any));

      // Fetch Services for current month
      const servicesQuery = query(
        collection(db, 'services'),
        where('userId', '==', user.uid),
        where('service_date', '>=', format(currentStart, 'yyyy-MM-dd')),
        where('service_date', '<=', format(currentEnd, 'yyyy-MM-dd'))
      );

      const unsubscribeServices = onSnapshot(servicesQuery, async (serviceSnapshot) => {
        let received = 0;
        let pending = 0;
        let expenses = 0;
        const workplaceTotals: Record<string, number> = {};

        serviceSnapshot.docs.forEach(doc => {
          const service = doc.data();
          const workplace = workplaces.find(w => w.id === service.workplaceId);
          const value = Number(service.total_value) || 0;
          const exp = Number(service.expense_value) || 0;

          expenses += exp;
          if (workplace?.type === 'simple_service') {
            received += value;
          } else {
            pending += value;
          }

          if (service.workplaceId) {
            workplaceTotals[service.workplaceId] = (workplaceTotals[service.workplaceId] || 0) + (value - exp);
          }
        });

        const byWorkplace = workplaces.map(w => ({
          name: w.name,
          value: workplaceTotals[w.id] || 0,
          color: w.color || 'bg-blue-500'
        })).filter(w => w.value > 0);

        // Fetch History for last 6 months
        const historyData = [];
        for (let i = 5; i >= 0; i--) {
          const monthDate = subMonths(now, i);
          const mStart = format(startOfMonth(monthDate), 'yyyy-MM-dd');
          const mEnd = format(endOfMonth(monthDate), 'yyyy-MM-dd');
          
          const hQuery = query(
            collection(db, 'services'),
            where('userId', '==', user.uid),
            where('service_date', '>=', mStart),
            where('service_date', '<=', mEnd)
          );
          
          const hSnapshot = await getDocs(hQuery);
          let mTotal = 0;
          let mNet = 0;
          hSnapshot.docs.forEach(d => {
            const data = d.data();
            mTotal += Number(data.total_value) || 0;
            mNet += Number(data.net_profit) || Number(data.total_value) || 0;
          });
          
          historyData.push({
            month: format(monthDate, 'MMM', { locale: ptBR }),
            total: mTotal,
            net: mNet
          });
        }

        setStats({
          currentMonth: { 
            received, 
            pending, 
            total: received + pending, 
            expenses, 
            net: received + pending - expenses 
          },
          byWorkplace,
          monthlyHistory: historyData
        });
      });

      return () => unsubscribeServices();
    });

    return () => unsubscribeWorkplaces();
  }, [user]);

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value);
  };

  const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899'];

  return (
    <div className="space-y-6">
      <header>
        <h2 className="text-2xl font-bold text-[var(--text-primary)] flex items-center gap-2">
          <DollarSign className="w-6 h-6 text-green-600" />
          Financeiro & Performance
        </h2>
        <p className="text-[var(--text-secondary)]">Análise detalhada de rendimentos e crescimento</p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <motion.div whileHover={{ y: -4 }} className="card p-5">
          <div className="bg-green-100 dark:bg-green-900/30 w-10 h-10 rounded-lg flex items-center justify-center mb-4">
            <TrendingUp className="text-green-600 dark:text-green-400 w-6 h-6" />
          </div>
          <p className="text-sm font-medium text-[var(--text-secondary)]">Bruto (Mês)</p>
          <h3 className="text-2xl font-bold text-[var(--text-primary)] mt-1">{formatCurrency(stats.currentMonth.total)}</h3>
        </motion.div>

        <motion.div whileHover={{ y: -4 }} className="card p-5">
          <div className="bg-red-100 dark:bg-red-900/30 w-10 h-10 rounded-lg flex items-center justify-center mb-4">
            <TrendingDown className="text-red-600 dark:text-red-400 w-6 h-6" />
          </div>
          <p className="text-sm font-medium text-[var(--text-secondary)]">Gastos (Mês)</p>
          <h3 className="text-2xl font-bold text-[var(--text-primary)] mt-1">{formatCurrency(stats.currentMonth.expenses)}</h3>
        </motion.div>

        <motion.div whileHover={{ y: -4 }} className="card p-5 border-blue-200 dark:border-blue-900/50 bg-blue-50/30 dark:bg-blue-900/10">
          <div className="bg-blue-100 dark:bg-blue-900/30 w-10 h-10 rounded-lg flex items-center justify-center mb-4">
            <DollarSign className="text-blue-600 dark:text-blue-400 w-6 h-6" />
          </div>
          <p className="text-sm font-medium text-blue-600 dark:text-blue-400">Líquido Real</p>
          <h3 className="text-2xl font-bold text-blue-700 dark:text-blue-300 mt-1">{formatCurrency(stats.currentMonth.net)}</h3>
        </motion.div>

        <motion.div whileHover={{ y: -4 }} className="card p-5">
          <div className="bg-purple-100 dark:bg-purple-900/30 w-10 h-10 rounded-lg flex items-center justify-center mb-4">
            <Target className="text-purple-600 dark:text-purple-400 w-6 h-6" />
          </div>
          <p className="text-sm font-medium text-[var(--text-secondary)]">Meta Mensal</p>
          <h3 className="text-2xl font-bold text-[var(--text-primary)] mt-1">R$ 5.000,00</h3>
        </motion.div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Growth Chart */}
        <div className="card p-6">
          <h3 className="font-bold text-[var(--text-primary)] mb-6 flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-blue-600" />
            Crescimento Mensal (Últimos 6 Meses)
          </h3>
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={stats.monthlyHistory}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border-color)" />
                <XAxis 
                  dataKey="month" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fill: 'var(--text-secondary)', fontSize: 12 }}
                />
                <YAxis 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fill: 'var(--text-secondary)', fontSize: 12 }}
                  tickFormatter={(value) => `R$ ${value}`}
                />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: 'var(--bg-primary)', 
                    borderColor: 'var(--border-color)',
                    color: 'var(--text-primary)',
                    borderRadius: '8px'
                  }}
                  formatter={(value: number) => [formatCurrency(value), '']}
                />
                <Line 
                  type="monotone" 
                  dataKey="net" 
                  stroke="#3b82f6" 
                  strokeWidth={3} 
                  dot={{ r: 4, fill: '#3b82f6' }}
                  activeDot={{ r: 6 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Workplace Comparison */}
        <div className="card p-6">
          <h3 className="font-bold text-[var(--text-primary)] mb-6 flex items-center gap-2">
            <BarChart3 className="w-5 h-5 text-purple-600" />
            Rendimento por Local (Líquido)
          </h3>
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stats.byWorkplace} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="var(--border-color)" />
                <XAxis type="number" hide />
                <YAxis 
                  dataKey="name" 
                  type="category" 
                  axisLine={false} 
                  tickLine={false}
                  tick={{ fill: 'var(--text-primary)', fontSize: 12 }}
                  width={100}
                />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: 'var(--bg-primary)', 
                    borderColor: 'var(--border-color)',
                    color: 'var(--text-primary)',
                    borderRadius: '8px'
                  }}
                  formatter={(value: number) => [formatCurrency(value), '']}
                />
                <Bar dataKey="value" radius={[0, 4, 4, 0]} barSize={20}>
                  {stats.byWorkplace.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}
