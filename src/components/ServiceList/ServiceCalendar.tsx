import React, { useMemo } from 'react';
import { 
  format, 
  startOfMonth, 
  endOfMonth, 
  eachDayOfInterval, 
  isSameDay, 
  startOfWeek, 
  endOfWeek, 
  isToday, 
  parseISO, 
  addDays 
} from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { cn } from '../../lib/utils';
import { ServiceRecord, Workplace, formatCurrency } from '../../services/financeService';

interface ServiceCalendarProps {
  services: ServiceRecord[];
  workplace: Workplace;
  currentMonth: Date;
  onMonthChange: (date: Date) => void;
  onEdit: (service: ServiceRecord) => void;
}

export default function ServiceCalendar({ 
  services, workplace, currentMonth, onMonthChange, onEdit 
}: ServiceCalendarProps) {
  const calendarDays = useMemo(() => {
    const start = startOfWeek(startOfMonth(currentMonth));
    const end = endOfWeek(endOfMonth(currentMonth));
    return eachDayOfInterval({ start, end });
  }, [currentMonth]);

  const getServicesForDay = (day: Date) => 
    services.filter(s => isSameDay(parseISO(s.service_date), day));

  return (
    <div className="card overflow-hidden">
      <div className="p-4 border-b border-[var(--border-color)] flex items-center justify-between">
        <h3 className="font-bold text-[var(--text-primary)] capitalize">
          {format(currentMonth, 'MMMM yyyy', { locale: ptBR })}
        </h3>
        <div className="flex gap-2">
          <button onClick={() => onMonthChange(addDays(currentMonth, -30))} className="p-2 hover:bg-[var(--bg-secondary)] rounded-lg text-[var(--text-secondary)]"><ChevronLeft size={20} /></button>
          <button onClick={() => onMonthChange(new Date())} className="px-3 py-1 text-sm font-medium hover:bg-[var(--bg-secondary)] rounded-lg text-[var(--text-secondary)]">Hoje</button>
          <button onClick={() => onMonthChange(addDays(currentMonth, 30))} className="p-2 hover:bg-[var(--bg-secondary)] rounded-lg text-[var(--text-secondary)]"><ChevronRight size={20} /></button>
        </div>
      </div>
      <div className="grid grid-cols-7 border-b border-[var(--border-color)]">
        {['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'].map(d => (
          <div key={d} className="py-2 text-center text-xs font-bold text-[var(--text-secondary)] uppercase">{d}</div>
        ))}
      </div>
      <div className="grid grid-cols-7">
        {calendarDays.map((day, i) => {
          const dayServices = getServicesForDay(day);
          const isCurrentMonth = day.getMonth() === currentMonth.getMonth();
          const realServices = dayServices.filter(s => !(s as any).is_prediction);
          const dayProfit = realServices.reduce((acc, s) => acc + (s.net_profit || 0), 0);
          
          return (
            <div key={i} className={cn("min-h-[100px] p-2 border-r border-b border-[var(--border-color)] transition-colors", !isCurrentMonth && "bg-[var(--bg-secondary)] opacity-30", isToday(day) && "bg-blue-50/50 dark:bg-blue-900/10")}>
              <div className={cn("text-xs font-medium mb-1", isToday(day) ? "text-blue-600 font-bold" : "text-[var(--text-secondary)]")}>{format(day, 'd')}</div>
              <div className="space-y-1">
                {dayServices.map(s => {
                  const isPrediction = (s as any).is_prediction;
                  return (
                    <div 
                      key={s.id} 
                      onClick={() => onEdit(s)} 
                      className={cn(
                        "text-[10px] p-1 rounded truncate font-medium flex items-center gap-1 transition-all cursor-pointer", 
                        workplace.color,
                        "text-white shadow-sm",
                        isPrediction ? "opacity-40 border-2 border-dashed border-white/50" : "",
                        !isPrediction && s.status !== 'confirmado' && "ring-1 ring-amber-400 ring-offset-1"
                      )}
                    >
                      {isPrediction ? (
                        <span className="text-[8px] uppercase font-bold opacity-70">Previsto</span>
                      ) : (
                        s.status !== 'confirmado' && <div className="w-1.5 h-1.5 rounded-full bg-amber-400 shrink-0" />
                      )}
                      {s.shift_type || 'Serviço'}
                    </div>
                  );
                })}
                {dayProfit > 0 && <div className="text-[10px] font-bold text-green-600 text-right">+{formatCurrency(dayProfit)}</div>}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
