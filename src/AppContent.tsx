import { useState } from 'react';
import { useAuth } from './contexts/AuthContext';
import { useWorkplaces } from './contexts/WorkplaceContext';
import Login from './components/Login';
import Layout from './components/Layout';
import Dashboard from './components/Dashboard';
import ServiceContainer from './components/ServiceList/ServiceContainer';
import ErrorState from './components/ui/ErrorState';
import FinanceContainer from './pages/Finance/FinanceContainer';
import NotesContainer from './pages/Notes/NotesContainer';
import WorkplaceManager from './components/WorkplaceManager';

export default function AppContent() {
  const { user, loading: authLoading } = useAuth();
  const { workplaces, isLoading: workplacesLoading, error: workplacesError } = useWorkplaces();
  const [currentPage, setCurrentPage] = useState('dashboard');

  if (authLoading || (user && workplacesLoading)) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!user) {
    return <Login />;
  }

  if (workplacesError) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <ErrorState message={workplacesError} onRetry={() => window.location.reload()} />
      </div>
    );
  }

  const renderPage = () => {
    if (currentPage === 'dashboard') return <Dashboard />;
    if (currentPage === 'financeiro') return <FinanceContainer />;
    if (currentPage === 'notas') return <NotesContainer />;
    if (currentPage === 'manage_workplaces') return <WorkplaceManager />;

    if (currentPage.startsWith('workplace_')) {
      const workplaceId = currentPage.replace('workplace_', '');
      const workplace = workplaces.find(w => w.id === workplaceId);
      if (workplace) {
        return <ServiceContainer workplace={workplace} />;
      }
      return <ErrorState message="Local de trabalho não encontrado." onRetry={() => setCurrentPage('dashboard')} />;
    }

    return <Dashboard />;
  };

  return (
    <Layout currentPage={currentPage} onPageChange={setCurrentPage}>
      {renderPage()}
    </Layout>
  );
}
