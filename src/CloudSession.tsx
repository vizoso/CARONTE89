import { useEffect, useState } from 'react';
import CloudPlanner from './CloudPlanner';
import { createCloudStore, type Backend } from './cloudStore';

export default function CloudSession({ backend }: { backend: Backend }) {
  const [userId, setUserId] = useState<string | null>();
  const [error, setError] = useState('');
  const [store] = useState(() => createCloudStore(backend));

  useEffect(() => {
    let active = true;
    void backend.auth.getSession().then(result => {
      if (!active) return;
      if (result.error) {
        setError('No se pudo consultar la sesión. Inténtalo otra vez.');
      }
      setUserId(result.data?.session?.user.id ?? null);
    }).catch(() => {
      if (active) {
        setError('No se pudo conectar con el servicio de acceso.');
        setUserId(null);
      }
    });
    return () => { active = false; };
  }, [backend]);

  async function signOut() {
    setError('');
    try {
      const { error: signOutError } = await backend.auth.signOut();
      if (signOutError) throw signOutError;
      setUserId(null);
    } catch {
      setError('No se pudo cerrar sesión. Inténtalo otra vez.');
    }
  }

  if (userId) return <CloudPlanner key={userId} backend={backend} store={store} signOut={signOut} authError={error} />;
  if (userId === undefined) return <div className="connection-status" role="status">Comprobando la sesión…</div>;

  const redirectUri = window.location.origin + '/';
  return <main className="connection-status">
    <h1>Tu planificador</h1>
    <p>Usa la misma cuenta en el móvil y en el PC.</p>
    {error && <p role="alert">{error}</p>}
    <a className="primary" href={backend.auth.hostedSignInUrl({ redirectUri, lang: 'es' })}>Iniciar sesión</a>
    <a className="link" href={backend.auth.hostedSignInUrl({ redirectUri, lang: 'es', page: 'sign-up' })}>Crear cuenta</a>
  </main>;
}
