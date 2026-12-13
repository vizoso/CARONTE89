import { createClient } from '@aws-amplifygen3/backend-client-js';
import { fromNodeProviderChain } from '@aws-sdk/credential-providers';
import { SSMClient, GetParameterCommand } from '@aws-sdk/client-ssm';

const sender = process.env.FROM_EMAIL || 'onboarding@resend.dev';
const recipientOverride = process.env.RESEND_TO_EMAIL || 'antonioviye@gmail.com';
const ssm = new SSMClient({});
const client = () => createClient(process.env.AMPLIFY_BACKEND_URL, {
  awsCredentialsProvider: fromNodeProviderChain(),
});

function madridDate(value = new Date()) {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Madrid', year: 'numeric', month: '2-digit', day: '2-digit' }).format(value);
}

function addDays(date, amount) {
  const result = new Date(`${date}T12:00:00Z`);
  result.setUTCDate(result.getUTCDate() + amount);
  return result.toISOString().slice(0, 10);
}

function itemDate(value) {
  if (!value) return '';
  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) return value;
  const parsed = new Date(value);
  return Number.isNaN(parsed.valueOf()) ? '' : madridDate(parsed);
}

async function allRows(backend) {
  const rows = [];
  for (let offset = 0; ; offset += 100) {
    const result = await backend.from('planner_items').select('owner_id,kind,id,body').order('owner_id').order('kind').order('id').range(offset, offset + 99);
    if (result.error) throw result.error;
    rows.push(...(result.data || []));
    if ((result.data || []).length < 100) return rows;
  }
}

async function sendEmail(to, subject, text) {
  const secret = await ssm.send(new GetParameterCommand({ Name: process.env.RESEND_API_KEY_PARAMETER_NAME, WithDecryption: true }));
  const apiKey = secret.Parameter?.Value;
  if (!apiKey) throw new Error('No se pudo leer el parámetro de Resend');
  const response = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ from: sender, to: [to], subject, text }),
  });
  if (!response.ok) throw new Error(`Resend respondió ${response.status}: ${await response.text()}`);
}

export async function handler() {
  if (!process.env.AMPLIFY_BACKEND_URL || !process.env.RESEND_API_KEY_PARAMETER_NAME) throw new Error('Faltan AMPLIFY_BACKEND_URL o RESEND_API_KEY_PARAMETER_NAME');
  const backend = client();
  const rows = await allRows(backend);
  const today = madridDate();
  const tomorrow = addDays(today, 1);
  const byOwner = new Map();

  for (const row of rows) {
    const body = row.body || {};
    const profile = row.kind === 'profiles' ? body : null;
    if (profile?.email && profile.emailNotifications !== false) {
      const current = byOwner.get(row.owner_id) || { profile, notices: [] };
      current.profile = profile;
      byOwner.set(row.owner_id, current);
    }
    let notice;
    if (row.kind === 'tasks' && body.dueDate && !['done', 'cancelled'].includes(body.status) && itemDate(body.dueDate) === tomorrow) {
      notice = { label: 'Tarea', title: body.title, date: body.dueDate, marker: `task:${body.dueDate}`, row };
    } else if (row.kind === 'projects' && body.targetDate && body.status !== 'archived' && body.status !== 'completed' && itemDate(body.targetDate) === tomorrow) {
      notice = { label: 'Proyecto', title: body.name, date: body.targetDate, marker: `project:${body.targetDate}`, row };
    } else if (row.kind === 'reminders' && !body.completed && body.date && itemDate(body.date) === today) {
      notice = { label: 'Recordatorio', title: body.title, date: body.date, marker: `reminder:${body.date}`, row };
    }
    if (notice && body.notificationSentOn !== notice.marker) {
      const current = byOwner.get(row.owner_id) || { profile: null, notices: [] };
      current.notices.push(notice);
      byOwner.set(row.owner_id, current);
    }
  }

  let sent = 0;
  for (const [ownerId, group] of byOwner) {
    if (!group.profile?.email || !group.notices.length) continue;
    const lines = group.notices.map(item => `- ${item.label}: ${item.title} (${item.date})`);
    await sendEmail(recipientOverride, `Avisos de Caronte para ${today}`, `Hola ${group.profile.name || ''},\n\nEstos elementos requieren tu atención:\n${lines.join('\n')}\n\nCaronte`);
    for (const item of group.notices) {
      const nextBody = { ...item.row.body, notificationSentOn: item.marker };
      const result = await backend.from('planner_items').update({ body: nextBody }).eq('owner_id', ownerId).eq('kind', item.row.kind).eq('id', item.row.id).select('id');
      if (result.error) throw result.error;
      sent += 1;
    }
  }
  return { today, tomorrow, sent };
}
