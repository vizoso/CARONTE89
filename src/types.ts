export type TaskStatus = 'pending' | 'progress' | 'done' | 'cancelled';
export type Priority = 'urgent' | 'high' | 'medium' | 'low';

export interface Task {
  id: string; title: string; description: string; status: TaskStatus; priority: Priority;
  dueDate?: string; projectId?: string; tags: string[]; createdAt: string; notificationSentOn?: string;
}
export interface Project { id: string; name: string; description: string; color: string; archived: boolean; status?: ProjectStatus; targetDate?: string; notificationSentOn?: string; }
export type ProjectStatus = 'active' | 'completed' | 'archived';
export interface Note { id: string; title: string; content: string; favorite: boolean; updatedAt: string; projectId?: string; }
export interface ProjectFile { id: string; projectId?: string; taskId?: string; name: string; type: string; size: number; dataUrl: string; uploadedAt: string; }
export interface Reminder { id: string; title: string; date: string; completed: boolean; notificationSentOn?: string; }
export interface KnowledgeArticle { id: string; title: string; content: string; category: string; tags: string[]; projectId?: string; sourceNoteId?: string; archived: boolean; createdAt: string; updatedAt: string; }
export interface Profile { id: string; name: string; email: string; avatarDataUrl?: string; emailNotifications: boolean; updatedAt: string; }
export interface PlannerData { tasks: Task[]; projects: Project[]; notes: Note[]; files: ProjectFile[]; reminders: Reminder[]; knowledge: KnowledgeArticle[]; profiles: Profile[]; }
