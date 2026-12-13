import type { PlannerData, Task, Project, Note, ProjectFile, Reminder, KnowledgeArticle, Profile } from './types';

const KEY = 'my-personal-planner:data:v1';
const seed: PlannerData = {
  tasks: [
    { id: 't1', title: 'Revisar prioridades de la semana', description: 'Selecciona las tres tareas que mueven tus objetivos.', status: 'progress', priority: 'high', dueDate: new Date().toISOString().slice(0, 10), tags: ['planificación'], createdAt: new Date().toISOString() },
    { id: 't2', title: 'Preparar la agenda de mañana', description: '', status: 'pending', priority: 'medium', dueDate: new Date(Date.now() + 86400000).toISOString().slice(0, 10), tags: [], createdAt: new Date().toISOString() }
  ],
  projects: [{ id: 'p1', name: 'Organización personal', description: 'Mantener el sistema simple y sostenible.', color: '#8b5cf6', archived: false }],
  notes: [{ id: 'n1', title: 'Ideas rápidas', content: 'Captura aquí lo que no quieres perder.', favorite: true, updatedAt: new Date().toISOString() }],
  files: [],
  reminders: [{ id: 'r1', title: 'Revisar bandeja de entrada', date: new Date(Date.now() + 86400000).toISOString().slice(0, 10), completed: false }],
  knowledge: [],
  profiles: [{ id: 'profile', name: 'Antonio', email: 'antonioviye@proton.me', avatarDataUrl: undefined, emailNotifications: true, updatedAt: new Date().toISOString() }]
};

export function loadData(): PlannerData {
  try {
    const stored = JSON.parse(localStorage.getItem(KEY) ?? '') as Partial<PlannerData>;
    return normalizeData(stored, seed);
  } catch { return seed; }
}
export function saveData(data: PlannerData) { localStorage.setItem(KEY, JSON.stringify(data)); }
export function uid(prefix: string) { return `${prefix}-${crypto.randomUUID?.() ?? Date.now()}`; }
export const api = { loadData, saveData, uid };
export type Entity = Task | Project | Note | ProjectFile | Reminder | KnowledgeArticle | Profile;

function isRecord(value: unknown): value is Record<string, unknown> { return typeof value === 'object' && value !== null; }
function stringValue(value: unknown, fallback = '') { return typeof value === 'string' ? value : fallback; }
function booleanValue(value: unknown, fallback = false) { return typeof value === 'boolean' ? value : fallback; }

export function normalizeData(value: unknown, fallback: PlannerData = seed): PlannerData {
  const source = isRecord(value) ? value : {};
  const tasks = Array.isArray(source.tasks) ? source.tasks.filter(isRecord).filter(item => stringValue(item.id) && stringValue(item.title)).map(item => ({
    id: stringValue(item.id), title: stringValue(item.title), description: stringValue(item.description),
    status: ['pending', 'progress', 'done', 'cancelled'].includes(stringValue(item.status)) ? item.status as Task['status'] : 'pending',
    priority: ['urgent', 'high', 'medium', 'low'].includes(stringValue(item.priority)) ? item.priority as Task['priority'] : 'medium',
    dueDate: stringValue(item.dueDate) || undefined, projectId: stringValue(item.projectId) || undefined,
    tags: Array.isArray(item.tags) ? item.tags.filter((tag): tag is string => typeof tag === 'string') : [], createdAt: stringValue(item.createdAt, new Date().toISOString()), notificationSentOn: stringValue(item.notificationSentOn) || undefined,
  })) : fallback.tasks;
  const projects = Array.isArray(source.projects) ? source.projects.filter(isRecord).filter(item => stringValue(item.id) && stringValue(item.name)).map(item => ({
    id: stringValue(item.id), name: stringValue(item.name), description: stringValue(item.description), color: stringValue(item.color, '#8b5cf6'), archived: booleanValue(item.archived), status: ['active', 'completed', 'archived'].includes(stringValue(item.status)) ? item.status as Project['status'] : booleanValue(item.archived) ? 'archived' : 'active', targetDate: stringValue(item.targetDate) || undefined, notificationSentOn: stringValue(item.notificationSentOn) || undefined,
  })) : fallback.projects;
  const notes = Array.isArray(source.notes) ? source.notes.filter(isRecord).filter(item => stringValue(item.id)).map(item => ({ id: stringValue(item.id), title: stringValue(item.title, 'Sin título'), content: stringValue(item.content), favorite: booleanValue(item.favorite), updatedAt: stringValue(item.updatedAt, new Date().toISOString()), projectId: stringValue(item.projectId) || undefined })) : fallback.notes;
  const files = Array.isArray(source.files) ? source.files.filter(isRecord).filter(item => stringValue(item.id) && stringValue(item.name) && stringValue(item.dataUrl)).map(item => ({ id: stringValue(item.id), projectId: stringValue(item.projectId) || undefined, taskId: stringValue(item.taskId) || undefined, name: stringValue(item.name), type: stringValue(item.type, 'application/octet-stream'), size: typeof item.size === 'number' ? item.size : 0, dataUrl: stringValue(item.dataUrl), uploadedAt: stringValue(item.uploadedAt, new Date().toISOString()) })) : fallback.files;
  const reminders = Array.isArray(source.reminders) ? source.reminders.filter(isRecord).filter(item => stringValue(item.id) && stringValue(item.title)).map(item => ({ id: stringValue(item.id), title: stringValue(item.title), date: stringValue(item.date), completed: booleanValue(item.completed), notificationSentOn: stringValue(item.notificationSentOn) || undefined })) : fallback.reminders;
  const knowledge = Array.isArray(source.knowledge) ? source.knowledge.filter(isRecord).filter(item => stringValue(item.id) && stringValue(item.title)).map(item => ({ id: stringValue(item.id), title: stringValue(item.title), content: stringValue(item.content), category: stringValue(item.category, 'General'), tags: Array.isArray(item.tags) ? item.tags.filter((tag): tag is string => typeof tag === 'string') : [], projectId: stringValue(item.projectId) || undefined, sourceNoteId: stringValue(item.sourceNoteId) || undefined, archived: booleanValue(item.archived), createdAt: stringValue(item.createdAt, new Date().toISOString()), updatedAt: stringValue(item.updatedAt, new Date().toISOString()) })) : fallback.knowledge;
  const profiles = Array.isArray(source.profiles) ? source.profiles.filter(isRecord).filter(item => stringValue(item.id)).map(item => ({ id: stringValue(item.id), name: stringValue(item.name, 'Usuario'), email: stringValue(item.email, 'antonioviye@proton.me'), avatarDataUrl: stringValue(item.avatarDataUrl) || undefined, emailNotifications: booleanValue(item.emailNotifications, true), updatedAt: stringValue(item.updatedAt, new Date().toISOString()) })) : fallback.profiles;
  return { tasks, projects, notes, files, reminders, knowledge, profiles };
}
