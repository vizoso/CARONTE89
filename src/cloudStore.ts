import type { createClient } from '@aws-amplifygen3/backend-client-js';
import type { PlannerData } from './types';
import { normalizeData } from './store';

type Kind = keyof PlannerData;
type Item = PlannerData[Kind][number];
type ItemInput = { kind: Kind; id: string; body: Item };
type PlannerRow = {
  [K in Kind]: { kind: K; id: string; body: PlannerData[K][number] };
}[Kind];

type Database = {
  public: {
    Tables: {
      planner_items: {
        Row: PlannerRow & { owner_id: string; created_at: string };
        Insert: ItemInput;
        Update: { body?: Item };
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
  };
};

export type Backend = ReturnType<typeof createClient<Database>>;
const kinds: Kind[] = ['tasks', 'projects', 'notes', 'files', 'reminders'];

export function createCloudStore(backend: Backend) {
  async function saveItems(kind: Kind, previous: Item[], next: Item[]) {
    const previousById = new Map(previous.map(item => [item.id, item]));
    const nextIds = new Set(next.map(item => item.id));
    for (const item of next) {
      const old = previousById.get(item.id);
      if (item === old || JSON.stringify(item) === JSON.stringify(old)) continue;
      const table = backend.from('planner_items');
      if (old) {
        const { data, error } = await table.update({ body: item }).eq('kind', kind).eq('id', item.id).select('id');
        if (error) throw error;
        if (!data?.length) throw new Error('El elemento ya no existe.');
      } else {
        const row = { kind, id: item.id, body: item };
        const { error } = await table.upsert(row, { onConflict: 'owner_id,kind,id', ignoreDuplicates: true });
        if (error) throw error;
      }
    }

    const deleted = previous.filter(item => !nextIds.has(item.id)).map(item => item.id);
    if (deleted.length) {
      const { error } = await backend.from('planner_items').delete().eq('kind', kind).in('id', deleted);
      if (error) throw error;
    }
  }

  return {
    async load(): Promise<PlannerData> {
      const result: PlannerData = { tasks: [], projects: [], notes: [], files: [], reminders: [], knowledge: [], profiles: [] };
      const pageSize = 100;
      for (let offset = 0; ; offset += pageSize) {
        const { data, error } = await backend.from('planner_items').select('kind,id,body')
          .order('created_at').order('kind').order('id').range(offset, offset + pageSize - 1);
        if (error) throw error;
        for (const row of data as PlannerRow[]) {
          switch (row.kind) {
            case 'tasks': result.tasks.push(row.body); break;
            case 'projects': result.projects.push(row.body); break;
            case 'notes': result.notes.push(row.body); break;
            case 'files': result.files.push(row.body); break;
            case 'reminders': result.reminders.push(row.body); break;
            case 'knowledge': result.knowledge.push(row.body); break;
            case 'profiles': result.profiles.push(row.body); break;
          }
        }
        if (data.length < pageSize) break;
      }
      const normalized = normalizeData(result, { tasks: [], projects: [], notes: [], files: [], reminders: [], knowledge: [], profiles: [] });
      normalized.tasks.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
      normalized.reminders.sort((a, b) => a.date.localeCompare(b.date));
      return normalized;
    },
    async save(previous: PlannerData, next: PlannerData) {
      for (const kind of kinds) {
        if (previous[kind] !== next[kind]) await saveItems(kind, previous[kind], next[kind]);
      }
    },
  };
}

export type { Database };
