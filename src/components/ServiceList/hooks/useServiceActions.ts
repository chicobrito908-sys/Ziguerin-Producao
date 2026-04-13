import { collection, addDoc, updateDoc, deleteDoc, doc, serverTimestamp, writeBatch, arrayUnion } from 'firebase/firestore';
import { db } from '../../../firebase';
import { Workplace, ServiceRecord } from '../../../services/financeService';
import { handleFirestoreError, OperationType } from '../../../lib/errorHandlers';
import { format, parseISO, addDays } from 'date-fns';
import { exportToPDF, generateWhatsAppReport } from '../utils/reportUtils';
import { getScaleLabel } from '../../../lib/utils';

export function useServiceActions(user: any, workplace: Workplace, services: ServiceRecord[]) {
  const addService = async (data: any) => {
    try {
      return await addDoc(collection(db, 'services'), {
        ...data,
        userId: user.uid,
        workplaceId: workplace.id,
        created_at: serverTimestamp(),
        updated_at: serverTimestamp()
      });
    } catch (e) { 
      handleFirestoreError(e, OperationType.WRITE, 'services');
      throw e;
    }
  };

  const updateService = async (id: string, data: any) => {
    try {
      return await updateDoc(doc(db, 'services', id), {
        ...data,
        updated_at: serverTimestamp()
      });
    } catch (e) { 
      handleFirestoreError(e, OperationType.WRITE, 'services');
      throw e;
    }
  };

  const deleteService = async (id: string) => {
    try {
      return await deleteDoc(doc(db, 'services', id));
    } catch (e) { 
      handleFirestoreError(e, OperationType.DELETE, 'services');
      throw e;
    }
  };

  const confirmService = async (id: string) => {
    try {
      return await updateDoc(doc(db, 'services', id), {
        status: 'confirmado',
        updated_at: serverTimestamp()
      });
    } catch (e) {
      handleFirestoreError(e, OperationType.WRITE, 'services');
      throw e;
    }
  };

  const predictNextShifts = async () => {
    if (!user || services.length === 0 || workplace.type !== 'shift') return;
    const last = [...services].sort((a, b) => b.service_date.localeCompare(a.service_date))[0];
    const lastDate = parseISO(last.service_date);
    const scale = workplace.scale || '24x72';
    const scaleLabel = getScaleLabel(scale);
    const daysToAdd = scale === '12x36' ? 2 : (scale === '2x2' || scale === '24x72' ? 4 : (scale === '5x2' ? 7 : 1));

    try {
      const batch = writeBatch(db);
      for (let i = 1; i <= 4; i++) {
        const nextDate = addDays(lastDate, i * daysToAdd);
        batch.set(doc(collection(db, 'services')), {
          userId: user.uid, workplaceId: workplace.id,
          service_date: format(nextDate, 'yyyy-MM-dd'),
          entry_time: last.entry_time, exit_time: last.exit_time,
          shift_type: last.shift_type, base_value: last.base_value,
          extra_minutes: 0, extra_value: 0, lunch_value: last.lunch_value || 0,
          expense_value: 0, total_value: (last.base_value || 0) + (last.lunch_value || 0),
          net_profit: (last.base_value || 0) + (last.lunch_value || 0),
          had_lunch: last.had_lunch || false, has_overtime: false,
          observations: `Projeção automática (${scaleLabel})`,
          created_at: serverTimestamp(), updated_at: serverTimestamp()
        });
      }
      return await batch.commit();
    } catch (e) {
      handleFirestoreError(e, OperationType.WRITE, 'services');
      throw e;
    }
  };

  const skipPrediction = async (date: string) => {
    try {
      return await updateDoc(doc(db, 'workplaces', workplace.id), {
        skipped_dates: arrayUnion(date)
      });
    } catch (e) {
      handleFirestoreError(e, OperationType.WRITE, 'workplaces');
      throw e;
    }
  };

  return {
    addService, updateService, deleteService, predictNextShifts, confirmService, skipPrediction,
    exportPDF: () => exportToPDF(services, workplace),
    shareWhatsApp: () => generateWhatsAppReport(services, workplace)
  };
}
