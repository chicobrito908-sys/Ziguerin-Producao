import { parseISO, differenceInMinutes } from 'date-fns';

export interface Workplace {
  id: string;
  name: string;
  type: 'shift' | 'extra_hours' | 'simple_service';
  color: string;
  scale?: string;
  scale_start_date?: string;
  custom_pattern?: boolean[];
  institution?: string;
  default_base_value?: number;
  lunch_allowance_value?: number;
  remuneration_type?: 'fixed' | 'hourly';
  hourly_rate?: number;
  skipped_dates?: string[];
}

export interface ServiceRecord {
  id?: string;
  userId: string;
  workplaceId: string;
  service_date: string;
  entry_time: string;
  exit_time: string;
  shift_type?: string;
  shift_category?: 'ordinario' | 'extra';
  status?: 'pendente' | 'confirmado';
  base_value: number;
  extra_minutes?: number;
  extra_value?: number;
  lunch_value?: number;
  expense_value: number;
  expense_description?: string;
  total_value: number;
  net_profit: number;
  had_lunch?: boolean;
  has_overtime?: boolean;
  overtime_hours?: number;
  overtime_minutes?: number;
  overtime_reason?: string;
  overtime_compensation?: 'banco' | 'remunerada';
  observations?: string;
  total_hours?: number;
  contracted_hours?: number;
  extra_hours?: number;
  extra_hours_decimal?: number;
}

export interface MonthlyStats {
  received: number;
  pending: number;
  total: number;
  net: number;
  projection: number;
  extraGains: number;
  overtimeMinutes: number;
  expenses: number;
}

export interface WorkplaceTotals {
  workplaceId: string;
  total_gross: number;
  total_expenses: number;
  total_net: number;
  total_projection: number;
  count: number;
}

/**
 * Formata um valor numérico para Real Brasileiro (BRL)
 */
export const formatCurrency = (value: number): string => {
  return new Intl.NumberFormat('pt-BR', { 
    style: 'currency', 
    currency: 'BRL' 
  }).format(value);
};

/**
 * Formata minutos totais para o formato "Xh Ym"
 */
export const formatOvertime = (minutes: number): string => {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return `${h}h ${m}m`;
};

/**
 * Calcula os valores financeiros de um único registro de serviço
 */
export const calculateServiceTotals = (
  formData: any, 
  workplace: Workplace
) => {
  let numericBaseValue = Number(formData.base_value) || 0;
  const numericExpenseValue = Number(formData.expense_value) || 0;
  
  let total_hours = 0;
  
  if (workplace.remuneration_type === 'hourly') {
    const contracted = Number(formData.contracted_hours) || 0;
    let extraTotal = 0;
    
    if (formData.has_overtime) {
      const extraH = Number(formData.overtime_hours) || 0;
      const extraM = Number(formData.overtime_minutes) || 0;
      extraTotal = extraH + (extraM / 60);
    }
    
    // Se for banco de horas, o valor base para pagamento não inclui as extras
    const hoursForPay = formData.overtime_compensation === 'remunerada' ? (contracted + extraTotal) : contracted;
    
    total_hours = contracted + extraTotal;
    numericBaseValue = hoursForPay * (workplace.hourly_rate || 0);
  } else {
    // Cálculo de horas totais (decimal) via Entrada/Saída para locais fixos
    try {
      const start = parseISO(`${formData.service_date}T${formData.entry_time}`);
      let end = parseISO(`${formData.service_date}T${formData.exit_time}`);
      if (end < start) end = new Date(end.getTime() + 24 * 60 * 60 * 1000);
      total_hours = differenceInMinutes(end, start) / 60;
    } catch (e) {
      console.error('Erro ao calcular horas:', e);
    }
  }

  const lunchValue = formData.had_lunch ? (workplace.lunch_allowance_value || 0) : 0;

  let extra_minutes = 0;
  let extra_value = 0;

  // Lógica para cálculo de horas extras (apenas para tipo shift/extra_hours fixo)
  if (workplace.type === 'extra_hours' && workplace.remuneration_type !== 'hourly') {
    const standardMinutes = 8 * 60; // 8 horas padrão
    const totalMinutes = total_hours * 60;
    extra_minutes = Math.max(0, totalMinutes - standardMinutes);
    const hourlyRate = numericBaseValue / 8;
    const extraRate = hourlyRate * 1.5; // 50% extra
    extra_value = (extra_minutes / 60) * extraRate;
  }

  const total_value = numericBaseValue + extra_value + lunchValue;
  const net_profit = total_value - numericExpenseValue;

  return {
    extra_minutes,
    extra_value: Number(extra_value.toFixed(2)),
    lunch_value: lunchValue,
    expense_value: numericExpenseValue,
    total_value: Number(total_value.toFixed(2)),
    net_profit: Number(net_profit.toFixed(2)),
    total_hours: Number(total_hours.toFixed(2)),
    calculated_base: Number(numericBaseValue.toFixed(2))
  };
};

/**
 * Agrega estatísticas mensais baseadas em uma lista de serviços e locais
 */
export const aggregateMonthlyStats = (
  services: ServiceRecord[], 
  workplaces: Workplace[]
): MonthlyStats => {
  let received = 0;
  let pending = 0;
  let net = 0;
  let projection = 0;
  let extraGains = 0;
  let overtimeMinutes = 0;
  let expenses = 0;

  services.forEach(service => {
    const workplace = workplaces.find(w => w.id === service.workplaceId);
    const value = Number(service.total_value) || 0;
    const netVal = Number(service.net_profit) || value;
    const exp = Number(service.expense_value) || 0;
    const isConfirmed = service.status === 'confirmado';
    
    expenses += exp;
    
    if (isConfirmed) {
      net += netVal;
    } else {
      projection += netVal;
    }
    
    if (workplace?.type === 'shift') {
      pending += value;
      if (service.has_overtime) {
        overtimeMinutes += (Number(service.overtime_hours || 0) * 60) + Number(service.overtime_minutes || 0);
      }
    } else {
      extraGains += netVal;
      if (workplace?.type === 'simple_service') {
        received += value;
      } else {
        pending += value;
      }
    }
  });

  return {
    received,
    pending,
    total: received + pending,
    net,
    projection,
    extraGains,
    overtimeMinutes,
    expenses
  };
};

/**
 * Agrupa os totais financeiros por local de trabalho
 */
export const calculateWorkplaceBreakdown = (
  services: ServiceRecord[]
): Record<string, WorkplaceTotals> => {
  const breakdown: Record<string, WorkplaceTotals> = {};

  services.forEach(service => {
    const id = service.workplaceId;
    if (!breakdown[id]) {
      breakdown[id] = {
        workplaceId: id,
        total_gross: 0,
        total_expenses: 0,
        total_net: 0,
        total_projection: 0,
        count: 0
      };
    }

    const isConfirmed = service.status === 'confirmado';
    const netVal = Number(service.net_profit) || 0;

    breakdown[id].total_gross += Number(service.total_value) || 0;
    breakdown[id].total_expenses += Number(service.expense_value) || 0;
    
    if (isConfirmed) {
      breakdown[id].total_net += netVal;
    } else {
      breakdown[id].total_projection += netVal;
    }
    
    breakdown[id].count += 1;
  });

  return breakdown;
};
