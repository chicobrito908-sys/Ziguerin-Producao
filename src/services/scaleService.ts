import { addDays, differenceInDays, parseISO, startOfDay, format } from 'date-fns';
import { Workplace, ServiceRecord } from './financeService';

/**
 * Retorna o padrão de booleanos para uma escala específica
 */
export const getScalePattern = (scaleId: string, customPattern?: boolean[]): boolean[] => {
  switch (scaleId) {
    case '24x72': return [true, false, false, false];
    case '12x36': return [true, false];
    case '2x2': return [true, true, false, false];
    case '5x2': return [true, true, true, true, true, false, false];
    case 'custom': return customPattern || [];
    default: return [];
  }
};

/**
 * Implementação solicitada: Retorna as próximas ocorrências baseadas em um padrão
 */
export const getNextOccurrences = (startDate: string, pattern: boolean[], daysAhead: number): string[] => {
  const anchorDate = startOfDay(parseISO(startDate));
  const occurrences: string[] = [];
  
  for (let i = 0; i < daysAhead; i++) {
    const current = addDays(anchorDate, i);
    const index = i % pattern.length;
    if (pattern[index]) {
      occurrences.push(format(current, 'yyyy-MM-dd'));
    }
  }
  return occurrences;
};

/**
 * Calcula as ocorrências de uma escala em um intervalo de tempo, 
 * filtrando as que já possuem registros reais no banco.
 */
export const getPredictedServices = (
  workplace: Workplace,
  startDate: Date,
  endDate: Date,
  existingServices: ServiceRecord[]
): any[] => {
  if (!workplace.scale_start_date || !workplace.scale || workplace.scale === 'other') return [];

  const pattern = getScalePattern(workplace.scale, workplace.custom_pattern);
  if (pattern.length === 0) return [];

  const anchorDate = startOfDay(parseISO(workplace.scale_start_date));
  const predictions = [];
  
  let current = startOfDay(startDate);
  const end = startOfDay(endDate);

  while (current <= end) {
    const diff = differenceInDays(current, anchorDate);
    
    // Apenas prevê para datas a partir da data âncora
    if (diff >= 0) {
      const index = diff % pattern.length;
      if (pattern[index]) {
        const dateStr = format(current, 'yyyy-MM-dd');
        
        // Verifica se já existe um serviço real ORDINÁRIO nesta data para este local
        const hasRealOrdinario = existingServices.some(s => 
          s.workplaceId === workplace.id && 
          s.service_date === dateStr && 
          s.shift_category === 'ordinario'
        );

        // Verifica se a data foi "pulada" (excluída da projeção)
        const isSkipped = workplace.skipped_dates?.includes(dateStr);

        if (!hasRealOrdinario && !isSkipped) {
          predictions.push({
            id: `pred_${workplace.id}_${format(current, 'yyyyMMdd')}`,
            workplaceId: workplace.id,
            service_date: dateStr,
            is_prediction: true,
            status: 'pendente',
            shift_category: 'ordinario',
            base_value: workplace.default_base_value || 0,
            net_profit: workplace.default_base_value || 0,
            entry_time: '08:00',
            exit_time: '20:00'
          });
        }
      }
    }
    current = addDays(current, 1);
  }

  return predictions;
};
