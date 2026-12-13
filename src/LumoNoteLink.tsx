import { useState } from 'react';
import { ExternalLink } from 'lucide-react';
import type { Note } from './types';

export default function LumoNoteLink({ title, content }: Pick<Note, 'title' | 'content'>) {
  const [message, setMessage] = useState('');
  const [manualCopy, setManualCopy] = useState('');

  async function copyNote() {
    setManualCopy('');
    setMessage('');
    const text = [title.trim(), content.trim()].filter(Boolean).join('\n\n');
    if (!text) {
      setMessage('La nota está vacía.');
      return;
    }

    try {
      await navigator.clipboard.writeText(text);
      setMessage('Nota copiada. Pégala en el chat de Lumo.');
    } catch {
      setManualCopy(text);
      setMessage('Copia el texto manualmente y pégalo en Lumo.');
    }
  }

  return <div className="note-lumo">
    <a className="ghost" href="https://lumo.proton.me/" target="_blank" rel="noopener noreferrer"
      onClick={() => { void copyNote(); }}>
      Abrir en Lumo <ExternalLink size={14} aria-hidden="true" />
    </a>
    <p role="status">{message}</p>
    {manualCopy && <textarea aria-label="Texto de la nota para copiar" readOnly value={manualCopy}
      onFocus={event => event.currentTarget.select()} />}
  </div>;
}
