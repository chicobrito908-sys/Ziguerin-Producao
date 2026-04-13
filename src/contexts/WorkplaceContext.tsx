import React, { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { collection, query, where, onSnapshot, orderBy } from 'firebase/firestore';
import { db } from '../firebase';
import { useAuth } from './AuthContext';
import { Workplace } from '../services/financeService';
import { handleFirestoreError, OperationType } from '../lib/errorHandlers';

interface WorkplaceContextType {
  workplaces: Workplace[];
  isLoading: boolean;
  error: string | null;
  getWorkplaceById: (id: string) => Workplace | undefined;
}

const WorkplaceContext = createContext<WorkplaceContextType | undefined>(undefined);

export function WorkplaceProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const [workplaces, setWorkplaces] = useState<Workplace[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!user) {
      setWorkplaces([]);
      setIsLoading(false);
      setError(null);
      return;
    }

    setIsLoading(true);
    setError(null);
    const q = query(
      collection(db, 'workplaces'),
      where('userId', '==', user.uid),
      orderBy('created_at', 'asc')
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const workplaceList = snapshot.docs.map(doc => ({ 
        id: doc.id, 
        ...doc.data() 
      } as Workplace));
      
      setWorkplaces(workplaceList);
      setIsLoading(false);
      setError(null);
    }, (err) => {
      handleFirestoreError(err, OperationType.LIST, 'workplaces');
      setError('Não foi possível carregar seus locais de trabalho. Verifique sua conexão.');
      setIsLoading(false);
    });

    return () => unsubscribe();
  }, [user]);

  const getWorkplaceById = (id: string) => {
    return workplaces.find(w => w.id === id);
  };

  return (
    <WorkplaceContext.Provider value={{ workplaces, isLoading, error, getWorkplaceById }}>
      {children}
    </WorkplaceContext.Provider>
  );
}

export function useWorkplaces() {
  const context = useContext(WorkplaceContext);
  if (context === undefined) {
    throw new Error('useWorkplaces must be used within a WorkplaceProvider');
  }
  return context;
}
