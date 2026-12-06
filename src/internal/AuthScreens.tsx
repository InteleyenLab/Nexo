import React, { useEffect, useState } from 'react';
import { api } from './api';

export interface StaffUser {
  id: number;
  email: string;
  name: string;
  role: 'gerencia' | 'asesor' | 'administracion';
  roleLabel: string;
}

const input =
  'w-full h-11 rounded-[8px] border border-[#e3e4e8] bg-white px-3 text-sm text-[#111a4a] focus:outline-none focus:ring-2 focus:ring-[#1e4199]/30';
const button =
  'h-11 w-full rounded-[8px] bg-[#111a4a] text-white text-sm font-semibold hover:bg-[#1e4199] disabled:opacity-60';

function Frame({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <main className="min-h-screen bg-[#f6f6f8] flex items-center justify-center p-4">
      <div className="w-full max-w-sm bg-white border border-[#e3e4e8] rounded-[8px] p-6 space-y-4">
        <div>
          <div className="text-xs font-semibold text-[#167e6c] tracking-wide">NEXO · INTERNO</div>
          <h1 className="text-xl font-semibold text-[#111a4a] mt-1">{title}</h1>
        </div>
        {children}
      </div>
    </main>
  );
}

const ErrorLine = ({ message }: { message: string }) =>
  message ? (
    <p role="alert" className="text-sm text-[#b42318]">
      {message}
    </p>
  ) : null;

/** Shows the secret to add to an authenticator app and asks for the first code. */
function Enroll({ onDone }: { onDone: (user: StaffUser) => void }) {
  const [secret, setSecret] = useState('');
  const [uri, setUri] = useState('');
  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    api('/enroll').then((res) => {
      if (res.ok) {
        setSecret(res.data.secret);
        setUri(res.data.uri);
      } else setError(res.data.message || 'No se pudo preparar la verificación.');
    });
  }, []);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setBusy(true);
    const res = await api('/enroll/confirm', 'POST', { code });
    setBusy(false);
    if (res.ok) onDone(res.data.user);
    else setError(res.data.message || 'Código incorrecto.');
  };

  return (
    <Frame title="Activa la verificación en dos pasos">
      <p className="text-sm text-[#5c606b]">
        En tu teléfono abre una app como Google Authenticator o Microsoft Authenticator, elige agregar una cuenta con
        clave e ingresa esta clave:
      </p>
      <code className="block break-all rounded-[8px] bg-[#f6f6f8] border border-[#e3e4e8] p-3 text-sm tracking-wider text-[#111a4a]">
        {secret || 'Cargando…'}
      </code>
      {uri && (
        <a href={uri} className="text-sm text-[#1e4199] underline">
          Abrir directamente en mi app de verificación
        </a>
      )}
      <form onSubmit={submit} className="space-y-3">
        <label className="block text-sm font-medium text-[#111a4a]" htmlFor="enroll-code">
          Código de 6 dígitos que muestra la app
        </label>
        <input
          id="enroll-code"
          className={input}
          inputMode="numeric"
          autoComplete="one-time-code"
          maxLength={7}
          value={code}
          onChange={(e) => setCode(e.target.value)}
        />
        <ErrorLine message={error} />
        <button className={button} disabled={busy || !secret}>
          Confirmar y entrar
        </button>
      </form>
    </Frame>
  );
}

export function AuthScreens({ initialPath, onLogin }: { initialPath: string; onLogin: (user: StaffUser) => void }) {
  const url = new URL(initialPath, window.location.origin);
  const inviteToken = url.pathname === '/interno/activar' ? url.searchParams.get('token') || '' : '';

  const [mode, setMode] = useState<'login' | 'code' | 'enroll' | 'setup' | 'activated'>('login');
  const [needsSetup, setNeedsSetup] = useState(false);
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [password, setPassword] = useState('');
  const [setupToken, setSetupToken] = useState('');
  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    api('/status').then((res) => setNeedsSetup(Boolean(res.data?.needsSetup)));
  }, []);

  const run = async (action: () => Promise<void>) => {
    setBusy(true);
    setError('');
    await action();
    setBusy(false);
  };

  const login = (event: React.FormEvent) => {
    event.preventDefault();
    run(async () => {
      const res = await api('/login', 'POST', { email, password, code: mode === 'code' ? code : undefined });
      if (!res.ok) return setError(res.data.message || 'No se pudo ingresar.');
      if (res.data.step === 'enroll') setMode('enroll');
      else if (res.data.step === 'code') setMode('code');
      else onLogin(res.data.user);
    });
  };

  if (mode === 'enroll') return <Enroll onDone={onLogin} />;

  if (inviteToken && mode !== 'activated') {
    return (
      <Frame title="Crea tu contraseña">
        <form
          className="space-y-3"
          onSubmit={(event) => {
            event.preventDefault();
            run(async () => {
              const res = await api('/activate', 'POST', { token: inviteToken, password });
              if (res.ok) {
                window.history.replaceState(null, '', '/interno');
                setMode('activated');
              } else setError(res.data.message || 'La invitación no es válida.');
            });
          }}
        >
          <p className="text-sm text-[#5c606b]">Mínimo 12 caracteres, con mayúsculas, minúsculas y un número.</p>
          <input className={input} type="password" autoComplete="new-password" aria-label="Nueva contraseña" value={password} onChange={(e) => setPassword(e.target.value)} />
          <ErrorLine message={error} />
          <button className={button} disabled={busy}>Guardar contraseña</button>
        </form>
      </Frame>
    );
  }

  if (mode === 'setup' || (needsSetup && mode === 'login' && !inviteToken)) {
    return (
      <Frame title="Crear la cuenta de gerencia">
        <form
          className="space-y-3"
          onSubmit={(event) => {
            event.preventDefault();
            run(async () => {
              const res = await api('/setup', 'POST', { setupToken, email, name, password });
              if (res.ok) {
                setNeedsSetup(false);
                setPassword('');
                setMode('login');
              } else setError(res.data.message || 'No se pudo crear la cuenta.');
            });
          }}
        >
          <input className={input} placeholder="Clave de configuración" aria-label="Clave de configuración" type="password" value={setupToken} onChange={(e) => setSetupToken(e.target.value)} />
          <input className={input} placeholder="Tu nombre" aria-label="Nombre" value={name} onChange={(e) => setName(e.target.value)} />
          <input className={input} placeholder="Correo" aria-label="Correo" type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
          <input className={input} placeholder="Contraseña (12+ caracteres)" aria-label="Contraseña" type="password" autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} />
          <ErrorLine message={error} />
          <button className={button} disabled={busy}>Crear cuenta</button>
        </form>
      </Frame>
    );
  }

  return (
    <Frame title={mode === 'activated' ? 'Contraseña guardada' : 'Ingresar'}>
      {mode === 'activated' && <p className="text-sm text-[#167e6c]">Ya puedes ingresar con tu correo y tu nueva contraseña.</p>}
      <form onSubmit={login} className="space-y-3">
        <input className={input} type="email" placeholder="Correo" aria-label="Correo" autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} disabled={mode === 'code'} />
        <input className={input} type="password" placeholder="Contraseña" aria-label="Contraseña" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} disabled={mode === 'code'} />
        {mode === 'code' && (
          <input className={input} inputMode="numeric" autoComplete="one-time-code" placeholder="Código de 6 dígitos" aria-label="Código de verificación" maxLength={7} value={code} onChange={(e) => setCode(e.target.value)} autoFocus />
        )}
        <ErrorLine message={error} />
        <button className={button} disabled={busy}>{mode === 'code' ? 'Verificar' : 'Continuar'}</button>
      </form>
    </Frame>
  );
}
