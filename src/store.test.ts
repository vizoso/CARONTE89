import { beforeEach, describe, expect, it } from 'vitest';
import { api, loadData, saveData } from './store';

class MemoryStorage implements Storage {
  private values = new Map<string, string>();
  get length() { return this.values.size; }
  clear() { this.values.clear(); }
  getItem(key: string) { return this.values.get(key) ?? null; }
  key(index: number) { return [...this.values.keys()][index] ?? null; }
  removeItem(key: string) { this.values.delete(key); }
  setItem(key: string, value: string) { this.values.set(key, value); }
}

describe('local data store', () => {
  beforeEach(() => {
    Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: new MemoryStorage() });
  });

  it('returns the seed data when storage is empty', () => {
    const data = loadData();
    expect(data.tasks.length).toBeGreaterThan(0);
    expect(data.projects.length).toBeGreaterThan(0);
    expect(data.files).toEqual([]);
  });

  it('preserves valid saved data and fills missing collections', () => {
    localStorage.setItem('my-personal-planner:data:v1', JSON.stringify({ tasks: [], notes: [] }));
    const data = loadData();
    expect(data.tasks).toEqual([]);
    expect(data.notes).toEqual([]);
    expect(data.projects.length).toBeGreaterThan(0);
    expect(data.files).toEqual([]);
    expect(data.reminders.length).toBeGreaterThan(0);
  });

  it('falls back safely when saved JSON is invalid', () => {
    localStorage.setItem('my-personal-planner:data:v1', '{invalid');
    expect(loadData().projects.length).toBeGreaterThan(0);
  });

  it('saves and restores planner data', () => {
    const data = loadData();
    data.tasks = [];
    saveData(data);
    expect(loadData().tasks).toEqual([]);
  });

  it('creates ids with the requested prefix', () => {
    expect(api.uid('task')).toMatch(/^task-/);
  });
});
