import React, { useState, useEffect } from 'react';
import { collection, query, where, onSnapshot, orderBy } from 'firebase/firestore';
import { db } from '../../firebase';
import { useAuth } from '../../contexts/AuthContext';
import { Workplace, ServiceRecord, calculateServiceTotals } from '../../services/financeService';
import { useServiceActions } from './hooks/useServiceActions';
import ServiceToolbar from './ServiceToolbar';
import ServiceTable from './ServiceTable';
import ServiceCalendar from './ServiceCalendar';
import ServiceModal from './ServiceModal';
import ConfirmModal from '../ui/ConfirmModal';
import ErrorState from '../ui/ErrorState';
import EmptyState from '../ui/EmptyState';
import { format, startOfMonth, endOfMonth } from 'date-fns';
import { handleFirestoreError, OperationType } from '../../lib/errorHandlers';
import { getPredictedServices } from '../../services/scaleService';
import { getScaleLabel } from '../../lib/utils';

export default function ServiceContainer({ workplace }: { workplace: Workplace }) {
  const { user } = useAuth();
  const [services, setServices] = useState<ServiceRecord[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<'list' | 'calendar'>('list');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingService, setEditingService] = useState<ServiceRecord | null>(null);
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [confirmDelete, setConfirmDelete] = useState<{ isOpen: boolean; id: string | null }>({ isOpen: false, id: null });
  const [confirmPredict, setConfirmPredict] = useState(false);

  const initialForm = {
    service_date: format(new Date(), 'yyyy-MM-dd'),
    entry_time: workplace.type === 'shift' ? '07:00' : (workplace.type === 'extra_hours' ? '08:00' : '18:00'),
    exit_time: workplace.type === 'shift' ? '07:00' : (workplace.type === 'extra_hours' ? '17:00' : '02:00'),
    shift_type: workplace.type === 'shift' ? '24h' : 'Integral',
    shift_category: 'ordinario',
    status: 'pendente',
    had_lunch: false,
    overtime_reason: '',
    base_value: String(workplace.default_base_value || ''),
    expense_value: '', expense_description: '', observations: '',
    contracted_hours: '',
    has_overtime: false,
    overtime_hours: '',
    overtime_minutes: '',
    overtime_compensation: 'banco'
  };
  const [formData, setFormData] = useState(initialForm);
  const actions = useServiceActions(user, workplace, services);

  useEffect(() => {
    if (!user) return;
    setIsLoading(true);
    setError(null);
    const q = query(collection(db, 'services'), where('userId', '==', user.uid), where('workplaceId', '==', workplace.id), orderBy('service_date', 'desc'));
    const unsubscribe = onSnapshot(q, (s) => {
      const realServices = s.docs.map(d => ({ id: d.id, ...d.data() } as ServiceRecord));
      
      // Calcula as previsões baseadas na escala do local para o mês atual
      const predictions = getPredictedServices(
        workplace, 
        startOfMonth(currentMonth), 
        endOfMonth(currentMonth), 
        realServices
      );

      // Une e ordena por data crescente
      const allServices = [...realServices, ...predictions].sort((a, b) => 
        a.service_date.localeCompare(b.service_date)
      );

      // Detector de Conflitos: Identifica se existe um serviço 'Extra' e um 'Ordinário' (previsto) no mesmo dia
      const servicesWithConflicts = allServices.map(service => {
        const isPrediction = (service as any).is_prediction;
        const hasConflict = allServices.some(other => 
          other.id !== service.id && 
          other.service_date === service.service_date &&
          ((service.shift_category === 'extra' && (other as any).is_prediction) ||
           (isPrediction && other.shift_category === 'extra'))
        );
        return { ...service, has_conflict: hasConflict };
      });

      setServices(servicesWithConflicts);
      setIsLoading(false);
    }, (e) => {
      handleFirestoreError(e, OperationType.LIST, 'services');
      setError('Não foi possível carregar a lista de serviços.');
      setIsLoading(false);
    });
    return () => unsubscribe();
  }, [user, workplace.id, currentMonth, workplace.scale, workplace.scale_start_date, workplace.custom_pattern]);

  const handleEdit = (s: ServiceRecord) => {
    const isPrediction = (s as any).is_prediction;
    setEditingService(isPrediction ? null : s);
    setFormData({ 
      ...s, 
      base_value: String(s.base_value), 
      expense_value: String(s.expense_value || ''), 
      status: isPrediction ? 'confirmado' : (s.status || 'pendente'),
      shift_category: s.shift_category || 'ordinario',
      contracted_hours: String(s.contracted_hours || ''),
      has_overtime: s.has_overtime || false,
      overtime_hours: String(s.overtime_hours || ''), 
      overtime_minutes: String(s.overtime_minutes || ''),
      overtime_compensation: s.overtime_compensation || 'banco'
    });
    setIsModalOpen(true);
  };

  const handleDelete = async () => {
    if (!confirmDelete.id) return;
    try {
      if (confirmDelete.id.startsWith('pred_')) {
        const date = services.find(s => s.id === confirmDelete.id)?.service_date;
        if (date) await actions.skipPrediction(date);
      } else {
        await actions.deleteService(confirmDelete.id);
      }
      setConfirmDelete({ isOpen: false, id: null });
    } catch (err) {
      // Error handled in actions
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const totals = calculateServiceTotals(formData, workplace);
    const data = { ...formData, base_value: Number(formData.base_value), ...totals };
    try {
      editingService ? await actions.updateService(editingService.id!, data) : await actions.addService(data);
      setIsModalOpen(false);
      setEditingService(null);
      setFormData(initialForm);
    } catch (err) {
      // Error is handled in actions hook
    }
  };

  if (error) return <ErrorState message={error} onRetry={() => window.location.reload()} />;

  if (isLoading) {
    return (
      <div className="flex items-center justify-center p-12">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <ServiceToolbar 
        workplace={workplace} 
        viewMode={viewMode} 
        setViewMode={setViewMode} 
        onNew={() => setIsModalOpen(true)} 
        onExportPDF={actions.exportPDF} 
        onWhatsApp={actions.shareWhatsApp} 
        onPredict={() => setConfirmPredict(true)} 
        hasServices={services.length > 0} 
      />
      
      {services.length === 0 ? (
        <EmptyState onAction={() => setIsModalOpen(true)} />
      ) : (
        viewMode === 'list' ? (
          <ServiceTable 
            services={services} 
            onEdit={handleEdit} 
            onDelete={(id) => setConfirmDelete({ isOpen: true, id })} 
            onConfirm={actions.confirmService} 
          />
        ) : (
          <ServiceCalendar services={services} workplace={workplace} currentMonth={currentMonth} onMonthChange={setCurrentMonth} onEdit={handleEdit} />
        )
      )}

      <ServiceModal isOpen={isModalOpen} onClose={() => { setIsModalOpen(false); setEditingService(null); setFormData(initialForm); }} workplace={workplace} formData={formData} setFormData={setFormData} onSubmit={handleSubmit} editingService={editingService} />

      <ConfirmModal
        isOpen={confirmDelete.isOpen}
        onClose={() => setConfirmDelete({ isOpen: false, id: null })}
        onConfirm={handleDelete}
        title={confirmDelete.id?.startsWith('pred_') ? "Pular Plantão" : "Excluir Registro"}
        message={confirmDelete.id?.startsWith('pred_') 
          ? "Deseja pular este plantão previsto? Ele não aparecerá mais na lista de projeções para este mês."
          : "Tem certeza que deseja excluir este registro permanentemente? Esta ação não pode ser desfeita."
        }
        confirmText={confirmDelete.id?.startsWith('pred_') ? "Sim, Pular" : "Sim, Excluir"}
        variant="danger"
      />

      <ConfirmModal
        isOpen={confirmPredict}
        onClose={() => setConfirmPredict(false)}
        onConfirm={actions.predictNextShifts}
        title="Projetar Escala"
        message={`Deseja projetar os próximos 4 plantões baseados na escala ${getScaleLabel(workplace.scale)}?`}
        confirmText="Sim, Projetar"
        variant="primary"
      />
    </div>
  );
}
