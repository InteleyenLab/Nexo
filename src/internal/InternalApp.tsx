import React, { useCallback, useEffect, useState } from 'react';
import { STAGES } from '../../shared/cases.js';
import { api, CATEGORY_LABELS, formatDate, URGENCY_LABELS } from './api';
import { AuthScreens, StaffUser } from './AuthScreens';
import { ReportsView } from './Finance';
import { AlliesView } from './Allies';
import { AgendaView, CaseOperations, PaymentsView, SettingsView } from './Operations';

type Nav = (to: string) => void;
const stageLabel = (id: string) => STAGES.find((s) => s.id === id)?.label || id;

const card = 'bg-white border border-[#e3e4e8] rounded-[8px]';
const btn =
  'h-9 px-3 rounded-[8px] border border-[#e3e4e8] bg-white text-sm font-medium text-[#111a4a] hover:bg-[#f6f6f8] disabled:opacity-50';
const btnPrimary = 'h-9 px-3 rounded-[8px] bg-[#111a4a] text-white text-sm font-semibold hover:bg-[#1e4199] disabled:opacity-50';
const field = 'h-9 rounded-[8px] border border-[#e3e4e8] bg-white px-2 text-sm text-[#111a4a]';

function CategoryTag({ id }: { id: string }) {
  return <span className="text-xs text-[#5c606b]">{CATEGORY_LABELS[id] || id}</span>;
}

function StageBadge({ id }: { id: string }) {
  return (
    <span className="inline-block rounded-full bg-[#eef1fa] px-2 py-0.5 text-xs font-medium text-[#1e4199]">
      {stageLabel(id)}
    </span>
  );
}

// ---------- Dashboard ----------
function Dashboard({ go }: { go: Nav }) {
  const [summary, setSummary] = useState<any>(null);
  useEffect(() => {
    api('/summary').then((res) => res.ok && setSummary(res.data));
  }, []);
  if (!summary) return <p className="text-sm text-[#5c606b]">Cargando…</p>;
  const count = (id: string) => summary.byStage[id] || 0;
  const tiles: Array<[string, number, string]> = [
    ['Solicitudes nuevas', count('recibido'), '/interno/solicitudes?status=recibido'],
    ['Sin atender hace más de 24 h', summary.unattended, '/interno/solicitudes?status=recibido'],
    ['Detenidos hace más de 7 días', summary.stale, '/interno/solicitudes'],
    ['En gestión ante aseguradora', count('en_gestion'), '/interno/solicitudes?status=en_gestion']
  ];
  return (
    <div className="space-y-6">
      <h1 className="text-xl font-semibold text-[#111a4a]">Tablero</h1>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {tiles.map(([label, value, to]) => (
          <button key={label} onClick={() => go(to)} className={`${card} p-4 text-left hover:border-[#1e4199]`}>
            <div className="text-3xl font-semibold text-[#111a4a]">{value}</div>
            <div className="text-sm text-[#5c606b] mt-1">{label}</div>
          </button>
        ))}
      </div>
      <div className={`${card} p-4`}>
        <h2 className="font-semibold text-[#111a4a] mb-3">Casos por etapa</h2>
        <ul className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-sm">
          {STAGES.map((s) => (
            <li key={s.id} className="flex justify-between border-b border-[#f0f0f3] py-1">
              <span className="text-[#5c606b]">{s.label}</span>
              <span className="font-semibold text-[#111a4a]">{count(s.id)}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

// ---------- Case list (inbox) ----------
function useCases(query: string) {
  const [cases, setCases] = useState<any[] | null>(null);
  const [error, setError] = useState('');
  const load = useCallback(() => {
    api(`/cases${query}`).then((res) => {
      if (res.ok) setCases(res.data.cases);
      else setError(res.data.message || 'No se pudieron cargar los casos.');
    });
  }, [query]);
  useEffect(load, [load]);
  return { cases, error, reload: load };
}

function Inbox({ go, search }: { go: Nav; search: string }) {
  const params = new URLSearchParams(search);
  const [status, setStatus] = useState(params.get('status') || '');
  const [assigned, setAssigned] = useState(params.get('assigned') || '');
  const [q, setQ] = useState('');
  const query = `?${new URLSearchParams({ ...(status && { status }), ...(assigned && { assigned }), ...(q && { q }) })}`;
  const { cases, error } = useCases(query);

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-semibold text-[#111a4a]">Solicitudes</h1>
      <div className="flex flex-wrap gap-2">
        <select aria-label="Etapa" className={field} value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="">Todas las etapas</option>
          {STAGES.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}
        </select>
        <select aria-label="Responsable" className={field} value={assigned} onChange={(e) => setAssigned(e.target.value)}>
          <option value="">Todos</option>
          <option value="mine">Mis casos</option>
          <option value="none">Sin responsable</option>
        </select>
        <input aria-label="Buscar" className={`${field} w-56`} placeholder="Nombre, código, ciudad…" value={q} onChange={(e) => setQ(e.target.value)} />
      </div>
      {error && <p role="alert" className="text-sm text-[#b42318]">{error}</p>}
      <div className={`${card} overflow-x-auto`}>
        <table className="w-full text-sm">
          <thead className="text-left text-xs text-[#5c606b] border-b border-[#e3e4e8]">
            <tr>
              <th className="p-3">Código</th><th className="p-3">Nombre</th><th className="p-3">Categoría</th>
              <th className="p-3">Ciudad</th><th className="p-3">Etapa</th><th className="p-3">Responsable</th><th className="p-3">Llegó</th>
            </tr>
          </thead>
          <tbody>
            {cases?.map((c) => (
              <tr key={c.id} onClick={() => go(`/interno/casos/${c.id}`)} className="border-b border-[#f0f0f3] hover:bg-[#f6f6f8] cursor-pointer">
                <td className="p-3 font-mono text-xs"><a href={`/interno/casos/${c.id}`} onClick={(e) => e.preventDefault()}>{c.referenceCode}</a></td>
                <td className="p-3 font-medium text-[#111a4a]">{c.fullName}</td>
                <td className="p-3"><CategoryTag id={c.category} /></td>
                <td className="p-3">{c.city}</td>
                <td className="p-3"><StageBadge id={c.status} /></td>
                <td className="p-3">{c.assignedName || <span className="text-[#b54708]">Sin asignar</span>}</td>
                <td className="p-3 text-[#5c606b]">{formatDate(c.createdAt)}</td>
              </tr>
            ))}
            {cases && cases.length === 0 && (
              <tr><td colSpan={7} className="p-6 text-center text-[#5c606b]">No hay casos con estos filtros.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// ---------- Pipeline ----------
function Pipeline({ go }: { go: Nav }) {
  const { cases } = useCases('');
  return (
    <div className="space-y-4">
      <h1 className="text-xl font-semibold text-[#111a4a]">Embudo de casos</h1>
      <div className="flex gap-3 overflow-x-auto pb-3">
        {STAGES.map((stage) => {
          const items = (cases || []).filter((c) => c.status === stage.id);
          return (
            <section key={stage.id} aria-label={stage.label} className="w-60 shrink-0 bg-[#f6f6f8] border border-[#e3e4e8] rounded-[8px] p-2">
              <h2 className="text-xs font-semibold text-[#111a4a] px-1 py-2">{stage.label} · {items.length}</h2>
              <div className="space-y-2">
                {items.map((c) => (
                  <button key={c.id} onClick={() => go(`/interno/casos/${c.id}`)} className={`${card} w-full p-3 text-left hover:border-[#1e4199]`}>
                    <div className="text-sm font-medium text-[#111a4a]">{c.fullName}</div>
                    <div className="text-xs text-[#5c606b]">{CATEGORY_LABELS[c.category]} · {c.city}</div>
                    <div className="text-xs mt-1">{c.assignedName || <span className="text-[#b54708]">Sin asignar</span>}</div>
                  </button>
                ))}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}

// ---------- Case file ----------
function Row({ label, value }: { label: string; value?: React.ReactNode }) {
  return (
    <div className="flex justify-between gap-4 py-1.5 border-b border-[#f0f0f3] text-sm">
      <dt className="text-[#5c606b]">{label}</dt>
      <dd className="text-right text-[#111a4a]">{value || '—'}</dd>
    </div>
  );
}

function CaseView({ id, user, staff, go }: { id: string; user: StaffUser; staff: any[]; go: Nav }) {
  const [data, setData] = useState<any>(null);
  const [error, setError] = useState('');
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);

  const load = useCallback(() => {
    api(`/cases/${id}`).then((res) => {
      if (res.ok) setData(res.data);
      else setError(res.data.message || 'Caso no encontrado.');
    });
  }, [id]);
  useEffect(load, [load]);

  const act = async (request: () => Promise<{ ok: boolean; data: any }>) => {
    setBusy(true);
    setError('');
    const res = await request();
    setBusy(false);
    if (!res.ok) setError(res.data.message || 'No se pudo guardar.');
    else load();
  };

  if (error && !data) return <p role="alert" className="text-sm text-[#b42318]">{error}</p>;
  if (!data) return <p className="text-sm text-[#5c606b]">Cargando…</p>;
  const { case: c, checklist, notes, events, canWork } = data;
  const mine = c.assignedTo === user.id;
  const doneCount = checklist.filter((i: any) => i.done).length;

  return (
    <div className="space-y-4">
      <button className="text-sm text-[#1e4199] underline" onClick={() => go('/interno/solicitudes')}>← Volver a solicitudes</button>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="font-mono text-xs text-[#5c606b]">{c.referenceCode}</div>
          <h1 className="text-xl font-semibold text-[#111a4a]">{c.fullName}</h1>
          <CategoryTag id={c.category} />
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {user.role === 'gerencia' ? (
            <select aria-label="Responsable" className={field} value={c.assignedTo ?? ''} disabled={busy}
              onChange={(e) => act(() => api(`/cases/${id}`, 'PATCH', { assignedTo: e.target.value ? Number(e.target.value) : null }))}>
              <option value="">Sin responsable</option>
              {staff.filter((s) => s.active && s.role !== 'administracion').map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
            </select>
          ) : user.role === 'asesor' && !c.assignedTo ? (
            <button className={btnPrimary} disabled={busy} onClick={() => act(() => api(`/cases/${id}`, 'PATCH', { assignedTo: user.id }))}>Tomar este caso</button>
          ) : mine ? (
            <button className={btn} disabled={busy} onClick={() => act(() => api(`/cases/${id}`, 'PATCH', { assignedTo: null }))}>Soltar caso</button>
          ) : null}
          <select aria-label="Etapa" className={field} value={c.status} disabled={busy || !canWork}
            onChange={(e) => act(() => api(`/cases/${id}`, 'PATCH', { status: e.target.value }))}>
            {STAGES.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}
          </select>
        </div>
      </div>
      {error && <p role="alert" className="text-sm text-[#b42318]">{error}</p>}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <section className={`${card} p-4 lg:col-span-1`}>
          <h2 className="font-semibold text-[#111a4a] mb-2">Datos del cliente</h2>
          <dl>
            <Row label="Teléfono" value={c.phone} />
            <Row label="Correo" value={c.email} />
            <Row label="Ciudad" value={c.city} />
            <Row label="Canal preferido" value={c.preferredChannel} />
            <Row label="Horario" value={c.preferredSchedule} />
            <Row label="Urgencia" value={URGENCY_LABELS[c.urgency] || c.urgency} />
            <Row label="Fecha del hecho" value={c.incidentDate && String(c.incidentDate).slice(0, 10)} />
            <Row label="Tipo de hecho" value={c.incidentType} />
            <Row label="Conoce al tercero" value={c.knowsThirdParty} />
            <Row label="Aseguradora" value={c.insurerName || c.knowsInsurer} />
            <Row label="Reclamación previa" value={c.priorClaimStatus} />
            <Row label="Llegó" value={formatDate(c.createdAt)} />
            <Row label="Autorización de datos" value={`${formatDate(c.consentAt)} · política ${c.privacyPolicyVersion || '—'}`} />
          </dl>
        </section>

        <section className={`${card} p-4 lg:col-span-2 space-y-4`}>
          <div>
            <h2 className="font-semibold text-[#111a4a] mb-2">Relato del cliente</h2>
            {c.narrativeHidden ? (
              <p className="text-sm text-[#b54708]">
                Este relato puede incluir datos de salud. Solo lo ve quien lleva el caso y gerencia: toma el caso para leerlo.
              </p>
            ) : (
              <p className="text-sm text-[#111a4a] whitespace-pre-wrap">{c.briefDescription}</p>
            )}
          </div>

          <div>
            <h2 className="font-semibold text-[#111a4a] mb-2">Documentos ({doneCount} de {checklist.length} recibidos)</h2>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-1">
              {checklist.map((item: any) => (
                <li key={item.key}>
                  <label className="flex items-start gap-2 text-sm py-1">
                    <input type="checkbox" className="mt-1" checked={item.done} disabled={busy || !canWork}
                      onChange={(e) => act(() => api(`/cases/${id}/checklist/${item.key}`, 'PUT', { done: e.target.checked }))} />
                    <span className={item.done ? 'text-[#5c606b] line-through' : 'text-[#111a4a]'}>{item.label}</span>
                  </label>
                </li>
              ))}
            </ul>
            <p className="text-xs text-[#5c606b] mt-2">Marca lo que ya llegó. No subas ni envíes cédulas o historias clínicas por correo o WhatsApp.</p>
          </div>
        </section>
      </div>

      <CaseOperations id={id} user={user} canWork={canWork} onChanged={load} />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <section className={`${card} p-4`}>
          <h2 className="font-semibold text-[#111a4a] mb-2">Notas internas</h2>
          {canWork && (
            <form className="flex gap-2 mb-3" onSubmit={(e) => { e.preventDefault(); if (note.trim()) act(async () => { const r = await api(`/cases/${id}/notes`, 'POST', { body: note }); if (r.ok) setNote(''); return r; }); }}>
              <input aria-label="Nueva nota" className={`${field} flex-1`} maxLength={2000} placeholder="Escribe una nota…" value={note} onChange={(e) => setNote(e.target.value)} />
              <button className={btnPrimary} disabled={busy || !note.trim()}>Agregar</button>
            </form>
          )}
          <ul className="space-y-2">
            {notes.map((n: any) => (
              <li key={n.id} className="text-sm border-b border-[#f0f0f3] pb-2">
                <div className="text-[#111a4a] whitespace-pre-wrap">{n.body}</div>
                <div className="text-xs text-[#5c606b]">{n.author} · {formatDate(n.createdAt)}</div>
              </li>
            ))}
            {notes.length === 0 && <li className="text-sm text-[#5c606b]">Aún no hay notas.</li>}
          </ul>
        </section>
        <section className={`${card} p-4`}>
          <h2 className="font-semibold text-[#111a4a] mb-2">Historial</h2>
          <ul className="space-y-1">
            {events.map((e: any, i: number) => (
              <li key={i} className="text-sm">
                <span className="text-[#111a4a] font-medium">{e.action}</span>
                {e.detail && <span className="text-[#5c606b]"> · {e.detail}</span>}
                <div className="text-xs text-[#5c606b]">{e.author || 'Sistema'} · {formatDate(e.createdAt)}</div>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}

// ---------- Team ----------
function Team() {
  const [users, setUsers] = useState<any[]>([]);
  const [form, setForm] = useState({ name: '', email: '', role: 'asesor' });
  const [invite, setInvite] = useState<{ url: string; emailed: boolean } | null>(null);
  const [error, setError] = useState('');
  const load = useCallback(() => { api('/users').then((r) => r.ok && setUsers(r.data.users)); }, []);
  useEffect(load, [load]);

  const create = async (event: React.FormEvent) => {
    event.preventDefault();
    setError('');
    const res = await api('/users', 'POST', form);
    if (res.ok) {
      setInvite({ url: res.data.inviteUrl, emailed: res.data.emailed });
      setForm({ name: '', email: '', role: 'asesor' });
      load();
    } else setError(res.data.message || 'No se pudo invitar.');
  };

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-semibold text-[#111a4a]">Equipo</h1>
      <div className={`${card} overflow-x-auto`}>
        <table className="w-full text-sm">
          <thead className="text-left text-xs text-[#5c606b] border-b border-[#e3e4e8]">
            <tr><th className="p-3">Nombre</th><th className="p-3">Correo</th><th className="p-3">Perfil</th><th className="p-3">Estado</th><th className="p-3" /></tr>
          </thead>
          <tbody>
            {users.map((u) => (
              <tr key={u.id} className="border-b border-[#f0f0f3]">
                <td className="p-3 font-medium text-[#111a4a]">{u.name}</td>
                <td className="p-3">{u.email}</td>
                <td className="p-3">{u.roleLabel}</td>
                <td className="p-3">{!u.active ? 'Desactivado' : !u.activated ? 'Invitación pendiente' : u.twoFactor ? 'Activo · 2 pasos' : 'Falta 2 pasos'}</td>
                <td className="p-3 text-right">
                  <button className={btn} onClick={async () => { await api(`/users/${u.id}`, 'PATCH', { active: !u.active }); load(); }}>
                    {u.active ? 'Desactivar' : 'Activar'}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <form onSubmit={create} className={`${card} p-4 flex flex-wrap items-end gap-2`}>
        <label className="text-sm">Nombre<input className={`${field} block w-48`} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></label>
        <label className="text-sm">Correo<input type="email" className={`${field} block w-60`} value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></label>
        <label className="text-sm">Perfil
          <select className={`${field} block`} value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })}>
            <option value="asesor">Asesor de casos</option>
            <option value="administracion">Administración y cobros</option>
            <option value="gerencia">Gerencia</option>
          </select>
        </label>
        <button className={btnPrimary}>Invitar</button>
        {error && <p role="alert" className="w-full text-sm text-[#b42318]">{error}</p>}
      </form>
      {invite && (
        <div className={`${card} p-4 text-sm space-y-2`}>
          <p className="font-medium text-[#111a4a]">{invite.emailed ? 'Enviamos la invitación por correo. También puedes copiar este enlace (vence en 48 horas):' : 'Copia este enlace y envíaselo (vence en 48 horas):'}</p>
          <code className="block break-all bg-[#f6f6f8] border border-[#e3e4e8] rounded-[8px] p-2">{invite.url}</code>
        </div>
      )}
    </div>
  );
}

// ---------- Shell ----------
export default function InternalApp() {
  const [path, setPath] = useState(window.location.pathname + window.location.search);
  const [user, setUser] = useState<StaffUser | null>(null);
  const [checked, setChecked] = useState(false);
  const [staff, setStaff] = useState<any[]>([]);

  const go: Nav = useCallback((to) => {
    window.history.pushState(null, '', to);
    setPath(to);
    window.scrollTo(0, 0);
  }, []);

  useEffect(() => {
    const onPop = () => setPath(window.location.pathname + window.location.search);
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  useEffect(() => {
    api('/me').then((res) => {
      if (res.ok && res.data.mfa) setUser(res.data.user);
      setChecked(true);
    });
  }, []);

  useEffect(() => {
    if (user?.role === 'gerencia') api('/users').then((r) => r.ok && setStaff(r.data.users));
  }, [user]);

  if (!checked) return <p className="p-6 text-sm text-[#5c606b]">Cargando…</p>;
  if (!user) return <AuthScreens initialPath={path} onLogin={(u) => { setUser(u); go('/interno'); }} />;

  const url = new URL(path, window.location.origin);
  const caseMatch = url.pathname.match(/^\/interno\/casos\/(\d+)$/);
  let view: React.ReactNode;
  if (caseMatch) view = <CaseView id={caseMatch[1]} user={user} staff={staff} go={go} />;
  else if (url.pathname === '/interno/solicitudes') view = <Inbox key={url.search} go={go} search={url.search} />;
  else if (url.pathname === '/interno/embudo') view = <Pipeline go={go} />;
  else if (url.pathname === '/interno/agenda') view = <AgendaView go={go} />;
  else if (url.pathname === '/interno/cobros' && user.role !== 'asesor') view = <PaymentsView go={go} />;
  else if (url.pathname === '/interno/aliados' && user.role !== 'administracion') view = <AlliesView user={user} />;
  else if (url.pathname === '/interno/reportes' && user.role !== 'asesor') view = <ReportsView />;
  else if (url.pathname === '/interno/ajustes' && user.role === 'gerencia') view = <SettingsView />;
  else if (url.pathname === '/interno/equipo' && user.role === 'gerencia') view = <Team />;
  else view = <Dashboard go={go} />;

  const links: Array<[string, string]> = [
    ['/interno', 'Tablero'],
    ['/interno/solicitudes', 'Solicitudes'],
    ['/interno/embudo', 'Embudo'],
    ['/interno/agenda', 'Agenda'],
    ...(user.role !== 'administracion' ? ([['/interno/aliados', 'Aliados']] as Array<[string, string]>) : []),
    ...(user.role !== 'asesor' ? ([['/interno/cobros', 'Cobros'], ['/interno/reportes', 'Reportes']] as Array<[string, string]>) : []),
    ...(user.role === 'gerencia'
      ? ([['/interno/equipo', 'Equipo'], ['/interno/ajustes', 'Ajustes']] as Array<[string, string]>)
      : [])
  ];

  return (
    <div className="min-h-screen bg-[#f6f6f8]">
      <header className="bg-white border-b border-[#e3e4e8]">
        <div className="max-w-[1200px] mx-auto px-4 h-14 flex items-center justify-between gap-4">
          <nav aria-label="Principal" className="flex items-center gap-1 overflow-x-auto">
            <span className="font-bold text-[#111a4a] mr-3">NEXO</span>
            {links.map(([to, label]) => (
              <a key={to} href={to} onClick={(e) => { e.preventDefault(); go(to); }}
                className={`px-3 py-1.5 rounded-[8px] text-sm font-medium ${url.pathname === to ? 'bg-[#eef1fa] text-[#1e4199]' : 'text-[#5c606b] hover:bg-[#f6f6f8]'}`}>
                {label}
              </a>
            ))}
          </nav>
          <div className="flex items-center gap-3 text-sm shrink-0">
            <span className="hidden sm:inline text-[#5c606b]">{user.name} · {user.roleLabel}</span>
            <button className={btn} onClick={async () => { await api('/logout', 'POST'); setUser(null); go('/interno'); }}>Salir</button>
          </div>
        </div>
      </header>
      <main className="max-w-[1200px] mx-auto px-4 py-6">{view}</main>
    </div>
  );
}
