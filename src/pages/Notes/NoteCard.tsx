import React from 'react';
import { Edit3, Trash2, Calendar } from 'lucide-react';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';

interface Note {
  id: string;
  title: string;
  content: string;
  updated_at: any;
}

interface NoteCardProps {
  note: Note;
  onEdit: (note: Note) => void;
  onDelete: (id: string) => void | Promise<void>;
}

export default function NoteCard({ note, onEdit, onDelete }: any) {
  const date = note.updated_at?.toDate?.() || new Date();

  return (
    <div className="bg-[var(--bg-primary)] p-6 rounded-2xl border border-[var(--border-color)] shadow-sm hover:shadow-md transition-all group">
      <div className="flex justify-between items-start mb-3">
        <h3 className="font-bold text-lg text-[var(--text-primary)] line-clamp-1">{note.title}</h3>
        <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
          <button onClick={() => onEdit(note)} className="p-1.5 hover:bg-blue-50 dark:hover:bg-blue-900/20 text-blue-600 rounded-lg">
            <Edit3 size={16} />
          </button>
          <button onClick={() => onDelete(note.id)} className="p-1.5 hover:bg-red-50 dark:hover:bg-red-900/20 text-red-600 rounded-lg">
            <Trash2 size={16} />
          </button>
        </div>
      </div>
      
      <p className="text-[var(--text-secondary)] text-sm line-clamp-4 mb-4 whitespace-pre-wrap">
        {note.content}
      </p>

      <div className="flex items-center gap-2 text-[10px] font-bold text-gray-400 uppercase tracking-wider mt-auto">
        <Calendar size={12} />
        {format(date, "dd 'de' MMMM", { locale: ptBR })}
      </div>
    </div>
  );
}
