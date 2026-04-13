import React from 'react';
import { MapPin, Download, Sparkles, Share2, Plus } from 'lucide-react';
import { cn, getScaleLabel } from '../../lib/utils';
import { Workplace } from '../../services/financeService';

interface ServiceToolbarProps {
  workplace: Workplace;
  viewMode: 'list' | 'calendar';
  setViewMode: (mode: 'list' | 'calendar') => void;
  onNew: () => void;
  onExportPDF: () => void;
  onWhatsApp: () => void;
  onPredict: () => void;
  hasServices: boolean;
}

export default function ServiceToolbar({ 
  workplace, viewMode, setViewMode, onNew, onExportPDF, onWhatsApp, onPredict, hasServices 
}: ServiceToolbarProps) {
  return (
    <header className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
      <div>
        <h2 className="text-2xl font-bold text-[var(--text-primary)] flex items-center gap-2">
          <div className={`${workplace.color} p-2 rounded-lg text-white`}><MapPin className="w-5 h-5" /></div>
          {workplace.name}
          {workplace.type === 'shift' && (
            <span className="text-xs font-normal bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400 px-2 py-0.5 rounded-full">
              {workplace.scale === 'none' || !workplace.scale ? 'Sem Escala' : `Escala ${workplace.scale}`}
            </span>
          )}
        </h2>
        <p className="text-[var(--text-secondary)]">Gestão de registros, gastos e projeções</p>
      </div>
      <div className="flex flex-wrap gap-2">
        <div className="bg-[var(--bg-primary)] p-1 rounded-lg border border-[var(--border-color)] flex">
          {(['list', 'calendar'] as const).map(mode => (
            <button key={mode} onClick={() => setViewMode(mode)}
              className={cn("px-3 py-1.5 rounded-md text-sm font-medium transition-colors", 
                viewMode === mode ? "bg-blue-600 text-white" : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]")}>
              {mode === 'list' ? 'Lista' : 'Calendário'}
            </button>
          ))}
        </div>
        <button onClick={onExportPDF} className="bg-gray-100 dark:bg-gray-800 text-[var(--text-primary)] px-4 py-2 rounded-lg font-medium flex items-center gap-2 hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors border border-[var(--border-color)]">
          <Download className="w-5 h-5" /> PDF
        </button>
        {workplace.type === 'shift' && workplace.scale !== 'none' && workplace.scale && (
          <button onClick={onPredict} className="bg-purple-600 text-white px-4 py-2 rounded-lg font-medium flex items-center gap-2 hover:bg-purple-700 transition-colors shadow-sm">
            <Sparkles className="w-5 h-5" /> Projetar {getScaleLabel(workplace.scale)}
          </button>
        )}
        <button onClick={onWhatsApp} disabled={!hasServices} className="bg-green-600 text-white px-4 py-2 rounded-lg font-medium flex items-center gap-2 hover:bg-green-700 transition-colors shadow-sm disabled:opacity-50">
          <Share2 className="w-5 h-5" /> WhatsApp
        </button>
        <button onClick={onNew} className={`${workplace.color} text-white px-4 py-2 rounded-lg font-medium flex items-center gap-2 transition-opacity hover:opacity-90 shadow-sm`}>
          <Plus className="w-5 h-5" /> Novo
        </button>
      </div>
    </header>
  );
}
