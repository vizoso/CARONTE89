import { serve } from '@hono/node-server';
import { Hono } from 'hono';
import { createClient } from '@aws-amplifygen3/backend-client-js';

const app = new Hono();
const endpoint = process.env.AMPLIFY_BACKEND_URL;
const publishableKey = process.env.AMPLIFY_BACKEND_PUBLISHABLE_KEY;

function userClient(token) {
  if (!endpoint || !publishableKey) throw new Error('Faltan las variables del backend de Amplify.');
  return createClient(endpoint, publishableKey, { webTokenProvider: () => token });
}

app.post('/api/send-email', async context => {
  const authorization = context.req.header('authorization') ?? '';
  const token = authorization.startsWith('Bearer ') ? authorization.slice(7) : '';
  if (!token) return context.json({ message: 'Debes iniciar sesión.' }, 401);

  try {
    const identityCheck = await userClient(token).from('planner_items').select('id').limit(1);
    if (identityCheck.error?.code === 'invalid_credential') return context.json({ message: 'La sesión ha caducado.' }, 401);
    if (identityCheck.error) return context.json({ message: 'No se pudo validar la sesión.' }, 401);

    const body = await context.req.json();
    const subject = typeof body.subject === 'string' ? body.subject.trim().slice(0, 200) : '';
    const text = typeof body.text === 'string' ? body.text.trim().slice(0, 10_000) : '';
    const apiKey = process.env.RESEND_API_KEY;
    if (!subject || !text) return context.json({ message: 'El asunto y el contenido son obligatorios.' }, 400);
    if (!apiKey) return context.json({ message: 'RESEND_API_KEY no está configurada en este entorno.' }, 503);

    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ from: 'antonioviye@proton.me', to: ['antonioviye@proton.me'], subject, text }),
    });
    if (!response.ok) {
      console.error('Resend rechazó el correo', response.status, await response.text());
      return context.json({ message: 'Resend no pudo enviar el correo.' }, 502);
    }
    return context.json({ message: 'Correo enviado correctamente.' });
  } catch (error) {
    console.error('Error al enviar correo', error);
    return context.json({ message: 'No se pudo enviar el correo.' }, 500);
  }
});

serve({ fetch: app.fetch, hostname: process.env.HOST ?? '0.0.0.0', port: Number(process.env.PORT ?? 3000) });
