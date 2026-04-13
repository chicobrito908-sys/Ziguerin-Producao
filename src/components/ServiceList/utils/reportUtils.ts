import { jsPDF } from 'jspdf';
import 'jspdf-autotable';
import { format, parseISO } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { Workplace, ServiceRecord, formatCurrency } from '../../../services/financeService';

export const exportToPDF = (services: ServiceRecord[], workplace: Workplace) => {
  const doc = new jsPDF();
  const sorted = [...services].sort((a, b) => a.service_date.localeCompare(b.service_date));
  
  doc.setFontSize(18);
  doc.text(`Relatório de Escala - ${workplace.name}`, 14, 20);
  doc.setFontSize(10);
  doc.text(`Gerado em: ${format(new Date(), 'dd/MM/yyyy HH:mm')}`, 14, 28);

  const tableData = sorted.map(s => {
    const isPrediction = (s as any).is_prediction;
    const isOrdinario = s.shift_category === 'ordinario';
    const hasConflict = (s as any).has_conflict;
    
    return [
      format(parseISO(s.service_date), 'dd/MM/yyyy'),
      isOrdinario ? 'Ordinário' : 'Extra',
      isPrediction ? '(Previsto)' : (s.status === 'confirmado' ? 'Confirmado' : 'Pendente'),
      `${s.entry_time} - ${s.exit_time}`,
      hasConflict ? '⚠️ CONFLITO' : (isOrdinario ? '---' : formatCurrency(s.net_profit))
    ];
  });

  (doc as any).autoTable({
    startY: 35,
    head: [['Data', 'Tipo', 'Status', 'Horário', 'Líquido / Alerta']],
    body: tableData,
    theme: 'grid',
    headStyles: { fillColor: [37, 99, 235] },
    styles: { fontSize: 9 }
  });

  const finalY = (doc as any).lastAutoTable.finalY || 35;
  const confirmedNet = sorted.filter(s => s.status === 'confirmado').reduce((acc, s) => acc + (s.net_profit || 0), 0);
  const totalProjection = sorted.filter(s => !((s as any).is_prediction) && s.status === 'pendente').reduce((acc, s) => acc + (s.net_profit || 0), 0);

  doc.setFontSize(12);
  doc.text(`Total Confirmado: ${formatCurrency(confirmedNet)}`, 14, finalY + 10);
  doc.text(`Projeção Pendente: ${formatCurrency(totalProjection)}`, 14, finalY + 18);
  
  doc.save(`Escala_${workplace.name}_${format(new Date(), 'yyyyMMdd')}.pdf`);
};

export const generateWhatsAppReport = (services: ServiceRecord[], workplace: Workplace) => {
  if (services.length === 0) return;
  const sorted = [...services].sort((a, b) => a.service_date.localeCompare(b.service_date));
  
  let report = `📋 *ESCALA MENSAL - ${workplace.name.toUpperCase()}* 📋\n`;
  report += `📍 *Local:* ${workplace.institution || workplace.name}\n`;
  report += `🗓️ *Mês:* ${format(parseISO(sorted[0].service_date), 'MMMM/yyyy', { locale: ptBR })}\n\n`;

  sorted.forEach(s => {
    const isPrediction = (s as any).is_prediction;
    const isOrdinario = s.shift_category === 'ordinario';
    const hasConflict = (s as any).has_conflict;

    report += `${isPrediction ? '⚪' : (s.status === 'confirmado' ? '✅' : '⏳')} *${format(parseISO(s.service_date), 'dd/MM (EE)', { locale: ptBR })}*`;
    report += ` - ${s.entry_time}-${s.exit_time}`;
    report += ` [${isOrdinario ? 'Ord' : 'Extra'}]`;
    if (hasConflict) report += ` ⚠️ *CONFLITO*`;
    report += `\n`;
  });

  const confirmedCount = sorted.filter(s => s.status === 'confirmado').length;
  const pendingCount = sorted.filter(s => !((s as any).is_prediction) && s.status === 'pendente').length;
  const predictedCount = sorted.filter(s => (s as any).is_prediction).length;

  report += `\n📊 *RESUMO DO MÊS*\n`;
  report += `✅ Confirmados: ${confirmedCount}\n`;
  report += `⏳ Pendentes: ${pendingCount}\n`;
  report += `⚪ Previstos: ${predictedCount}\n`;
  report += `\n_Gerado por Ziguerin | Gestor de Plantões_`;

  window.open(`https://wa.me/?text=${encodeURIComponent(report)}`, '_blank');
};
