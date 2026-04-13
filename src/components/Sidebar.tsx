import React from 'react';
import { 
  LayoutDashboard, 
  DollarSign, 
  StickyNote, 
  LogOut,
  Settings,
  MapPin,
  Shield,
  PlusCircle,
  Briefcase,
  Sun,
  Moon
} from 'lucide-react';
import { cn } from '../lib/utils';
import { Logo } from './ui/Logo';

interface SidebarProps {
  user: any;
  signOut: () => void;
  theme: string;
  toggleTheme: () => void;
  workplaces: any[];
  currentPage: string;
  onNavigate: (page: string) => void;
  isMenuOpen: boolean;
  setIsMenuOpen: (open: boolean) => void;
}

const ICON_MAP: Record<string, any> = {
  shift: Shield,
  extra_hours: PlusCircle,
  simple_service: Briefcase
};

export const Sidebar = ({ 
  user, 
  signOut, 
  theme, 
  toggleTheme, 
  workplaces, 
  currentPage, 
  onNavigate,
  isMenuOpen,
  setIsMenuOpen
}: SidebarProps) => {
  return (
    <aside className={cn(
      "fixed inset-0 z-40 md:relative md:z-0 bg-[var(--bg-primary)] border-r border-[var(--border-color)] w-64 transform transition-transform duration-200 ease-in-out md:translate-x-0",
      isMenuOpen ? "translate-x-0" : "-translate-x-full"
    )}>
      <div className="h-full flex flex-col">
        <div className="p-6 hidden md:flex flex-col items-center gap-4">
          <div className="flex items-center justify-between w-full">
            <div className="flex flex-col items-center gap-3 w-full">
              <Logo className="w-14 h-14" />
              <h1 className="text-2xl font-bold tracking-tight text-blue-600 dark:text-blue-400">
                Ziguerin
              </h1>
              <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">Gestor de Plantões</p>
            </div>
            <button 
              onClick={toggleTheme}
              className="p-2 rounded-lg hover:bg-[var(--bg-secondary)] text-[var(--text-secondary)] absolute right-4 top-6"
            >
              {theme === 'light' ? <Moon size={20} /> : <Sun size={20} />}
            </button>
          </div>
        </div>

        <nav className="flex-1 px-4 space-y-1 overflow-y-auto">
          <button
            onClick={() => onNavigate('dashboard')}
            className={cn(
              "w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors",
              currentPage === 'dashboard' 
                ? "bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400" 
                : "text-[var(--text-secondary)] hover:bg-[var(--bg-secondary)] hover:text-[var(--text-primary)]"
            )}
          >
            <LayoutDashboard className="w-5 h-5" />
            Dashboard
          </button>

          <div className="pt-4 pb-2 px-4">
            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Meus Locais</p>
          </div>

          {workplaces.map((workplace) => {
            const Icon = ICON_MAP[workplace.type] || MapPin;
            return (
              <button
                key={workplace.id}
                onClick={() => onNavigate(`workplace_${workplace.id}`)}
                className={cn(
                  "w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors",
                  currentPage === `workplace_${workplace.id}`
                    ? "bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400" 
                    : "text-[var(--text-secondary)] hover:bg-[var(--bg-secondary)] hover:text-[var(--text-primary)]"
                )}
              >
                <Icon className={cn("w-5 h-5", currentPage === `workplace_${workplace.id}` ? "text-blue-600 dark:text-blue-400" : "text-gray-400")} />
                <span className="truncate">{workplace.name}</span>
              </button>
            );
          })}

          <button
            onClick={() => onNavigate('manage_workplaces')}
            className={cn(
              "w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors border-t border-dashed border-[var(--border-color)] mt-2",
              currentPage === 'manage_workplaces' 
                ? "bg-[var(--bg-secondary)] text-[var(--text-primary)]" 
                : "text-[var(--text-secondary)] hover:bg-[var(--bg-secondary)] hover:text-[var(--text-primary)]"
            )}
          >
            <Settings className="w-5 h-5" />
            Gerenciar Locais
          </button>

          <div className="pt-4 pb-2 px-4">
            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Outros</p>
          </div>

          <button
            onClick={() => onNavigate('financeiro')}
            className={cn(
              "w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors",
              currentPage === 'financeiro' 
                ? "bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400" 
                : "text-[var(--text-secondary)] hover:bg-[var(--bg-secondary)] hover:text-[var(--text-primary)]"
            )}
          >
            <DollarSign className="w-5 h-5" />
            Financeiro
          </button>

          <button
            onClick={() => onNavigate('notas')}
            className={cn(
              "w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors",
              currentPage === 'notas' 
                ? "bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400" 
                : "text-[var(--text-secondary)] hover:bg-[var(--bg-secondary)] hover:text-[var(--text-primary)]"
            )}
          >
            <StickyNote className="w-5 h-5" />
            Notas
          </button>
        </nav>

        <div className="p-4 border-t border-[var(--border-color)]">
          <div className="flex items-center gap-3 px-4 py-3 mb-4">
            <img 
              src={user?.photoURL || `https://ui-avatars.com/api/?name=${user?.displayName}`} 
              alt="Avatar" 
              className="w-8 h-8 rounded-full"
            />
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-[var(--text-primary)] truncate">{user?.displayName}</p>
              <p className="text-xs text-[var(--text-secondary)] truncate">{user?.email}</p>
            </div>
          </div>
          <button
            onClick={() => signOut()}
            className="w-full flex items-center gap-3 px-4 py-2 text-sm font-medium text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
          >
            <LogOut className="w-5 h-5" />
            Sair
          </button>
        </div>
      </div>
    </aside>
  );
};
