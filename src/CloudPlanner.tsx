import { useCallback, useEffect, useRef, useState } from 'react';
import App from './App';
import type { Backend, createCloudStore } from './cloudStore';
import type { PlannerData } from './types';

export default function CloudPlanner({ store, backend, signOut, authError }: {
  store: ReturnType<typeof createCloudStore>;
  backend: Backend;
  signOut: () => void;
  authError: string;
}) {
  const [data, setData] = useState<PlannerData>();
  const [status, setStatus] = useState('Cargando datos…');
  const [failed, setFailed] = useState(false);
  const saved = useRef<PlannerData>();
  const latest = useRef<PlannerData>();
  const pendingWrite = useRef<PlannerData>();
  const saving = useRef(false);
  const readInProgress = useRef(false);
  const flushTimer = useRef<ReturnType<typeof setTimeout>>();

  const refresh = useCallback(async () => {
    if (readInProgress.current || saving.current || saved.current !== latest.current) return;
    readInProgress.current = true;
    const snapshot = latest.current;
    try {
      const current = await store.load();
      if (latest.current !== snapshot || saving.current) return;
      latest.current = current;
      saved.current = current;
      setData(current);
      setStatus('Guardado en la nube');
      setFailed(false);
    } catch (error) {
      if (latest.current !== snapshot || saving.current) return;
      console.error('Error al cargar los datos de Amplify', error);
      setStatus('No se pudieron cargar los datos.');
      setFailed(true);
    } finally {
      readInProgress.current = false;
    }
  }, [store]);

  const flush = useCallback(async () => {
    let previous = saved.current;
    if (saving.current || !previous || !latest.current) return;
    saving.current = true;
    setFailed(false);
    setStatus('Guardando…');
    try {
      while (pendingWrite.current || latest.current !== previous) {
        const next: PlannerData = pendingWrite.current ?? latest.current;
        pendingWrite.current = next;
        await store.save(previous, next);
        pendingWrite.current = undefined;
        saved.current = next;
        previous = next;
      }
      setStatus('Guardado en la nube');
    } catch (error) {
      console.error('Error al guardar en Amplify', error);
      setStatus('Cambios sin guardar.');
      setFailed(true);
    } finally {
      saving.current = false;
    }
  }, [store]);

  useEffect(() => {
    void refresh();
    const sync = () => {
      if (latest.current !== saved.current) void flush();
      else void refresh();
    };
    const warnBeforeLeaving = (event: BeforeUnloadEvent) => {
      if (latest.current !== saved.current) {
        event.preventDefault();
        event.returnValue = true;
      }
    };
    window.addEventListener('focus', sync);
    window.addEventListener('online', sync);
    window.addEventListener('beforeunload', warnBeforeLeaving);
    return () => {
      if (flushTimer.current) clearTimeout(flushTimer.current);
      window.removeEventListener('focus', sync);
      window.removeEventListener('online', sync);
      window.removeEventListener('beforeunload', warnBeforeLeaving);
    };
  }, [flush, refresh]);

  const retry = () => {
    if (latest.current !== saved.current) void flush();
    else void refresh();
  };
  const sendEmail = async (subject: string, text: string) => {
    const session = await backend.auth.getSession();
    const token = session.data?.session?.access_token;
    if (session.error || !token) throw new Error('La sesión ha caducado.');
    const response = await fetch('/api/send-email', {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ subject, text }),
    });
    const result = await response.json() as { message?: string };
    if (!response.ok) throw new Error(result.message || 'No se pudo enviar el correo.');
    return result.message || 'Correo enviado correctamente.';
  };
  const enableTwoFactor = async (password: string) => {
    const result = await backend.auth.twoFactor.enable({ password, issuer: 'Caronte89 Planner' });
    if (result.error || !result.data?.totpURI || !result.data.backupCodes) throw new Error(result.error?.message || 'No se pudo generar el QR de 2FA.');
    return { totpURI: result.data.totpURI, backupCodes: result.data.backupCodes };
  };
  const verifyTwoFactor = async (code: string) => {
    const result = await backend.auth.twoFactor.verifyTotp({ code });
    if (result.error) throw new Error(result.error.message || 'El código de 2FA no es válido.');
  };
  const update = (next: PlannerData) => {
    latest.current = next;
    setData(next);
    if (flushTimer.current) clearTimeout(flushTimer.current);
    flushTimer.current = setTimeout(() => { flushTimer.current = undefined; void flush(); }, 700);
  };
  const actions = <>
    <button type="button" onClick={retry}>{failed ? 'Reintentar' : 'Actualizar'}</button>
    <button type="button" disabled={saving.current || latest.current !== saved.current} onClick={signOut}>Cerrar sesión</button>
  </>;

  if (!data) return <div className="connection-status"><p role="status">{authError || status}</p>{actions}</div>;
  return <App data={data} update={update} status={authError || status} actions={actions} onSendEmail={sendEmail} onEnableTwoFactor={enableTwoFactor} onVerifyTwoFactor={verifyTwoFactor} />;
}
