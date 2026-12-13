import type { PlannerData, Task, Project, Note, Reminder } from './types';

const KEY = 'my-personal-planner:data:v1';
const seed: PlannerData = {
  tasks: [
    { id: 't1', title: 'Revisar prioridades de la semana', description: 'Selecciona las tres tareas que mueven tus objetivos.', status: 'progress', priority: 'high', dueDate: new Date().toISOString().slice(0, 10), tags: ['planificación'], createdAt: new Date().toISOString() },
    { id: 't2', title: 'Preparar la agenda de mañana', description: '', status: 'pending', priority: 'medium', dueDate: new Date(Date.now() + 86400000).toISOString().slice(0, 10), tags: [], createdAt: new Date().toISOString() }
  ],
  projects: [{ id: 'p1', name: 'Organización personal', description: 'Mantener el sistema simple y sostenible.', color: '#8b5cf6', archived: false }],
  notes: [{ id: 'n1', title: 'Ideas rápidas', content: 'Captura aquí lo que no quieres perder.', favorite: true, updatedAt: new Date().toISOString() }],
  files: [],
  reminders: [{ id: 'r1', title: 'Revisar bandeja de entrada', date: new Date(Date.now() + 86400000).toISOString().slice(0, 10), completed: false }]
};

export function loadData(): PlannerData {
  try {
    const stored = JSON.parse(localStorage.getItem(KEY) ?? '') as Partial<PlannerData>;
    return { ...seed, ...stored, files: stored.files ?? [] };
  } catch { return seed; }
}
export function saveData(data: PlannerData) { localStorage.setItem(KEY, JSON.stringify(data)); }
export function uid(prefix: string) { return `${prefix}-${crypto.randomUUID?.() ?? Date.now()}`; }
export const api = { loadData, saveData, uid };
export type Entity = Task | Project | Note | Reminder;
