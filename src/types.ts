export type TaskStatus = 'pending' | 'progress' | 'done' | 'cancelled';
export type Priority = 'urgent' | 'high' | 'medium' | 'low';

export interface Task {
  id: string; title: string; description: string; status: TaskStatus; priority: Priority;
  dueDate?: string; projectId?: string; tags: string[]; createdAt: string;
}
export interface Project { id: string; name: string; description: string; color: string; archived: boolean; targetDate?: string; }
export interface Note { id: string; title: string; content: string; favorite: boolean; updatedAt: string; }
export interface Reminder { id: string; title: string; date: string; completed: boolean; }
export interface PlannerData { tasks: Task[]; projects: Project[]; notes: Note[]; reminders: Reminder[]; }
