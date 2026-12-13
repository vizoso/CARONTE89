import { a, defineData, type ClientSchema } from '@aws-amplify/backend';

const schema = a.schema({
  Task: a.model({ title: a.string().required(), description: a.string(), status: a.string().required(), priority: a.string().required(), dueDate: a.date(), tags: a.string().array(), projectId: a.string() }).authorization(allow => [allow.owner()]),
  Project: a.model({ name: a.string().required(), description: a.string(), color: a.string(), archived: a.boolean(), targetDate: a.date() }).authorization(allow => [allow.owner()]),
  Note: a.model({ title: a.string().required(), content: a.string(), favorite: a.boolean(), projectId: a.string() }).authorization(allow => [allow.owner()]),
  ProjectFile: a.model({ projectId: a.string(), taskId: a.string(), name: a.string().required(), type: a.string(), size: a.integer(), dataUrl: a.string().required(), uploadedAt: a.datetime().required() }).authorization(allow => [allow.owner()]),
  KnowledgeArticle: a.model({ title: a.string().required(), content: a.string(), category: a.string(), tags: a.string().array(), projectId: a.string(), sourceNoteId: a.string(), archived: a.boolean(), createdAt: a.datetime().required(), updatedAt: a.datetime().required() }).authorization(allow => [allow.owner()]),
  Profile: a.model({ name: a.string().required(), email: a.string().required(), avatarDataUrl: a.string(), emailNotifications: a.boolean(), updatedAt: a.datetime().required() }).authorization(allow => [allow.owner()]),
  Reminder: a.model({ title: a.string().required(), date: a.datetime().required(), completed: a.boolean() }).authorization(allow => [allow.owner()])
});
export type Schema = ClientSchema<typeof schema>;
export const data = defineData({ schema });
