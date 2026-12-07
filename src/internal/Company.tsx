import React, { useCallback, useEffect, useState } from 'react';
import { api, formatDate } from './api';
import type { StaffUser } from './AuthScreens';

const card = 'bg-white border border-[#e3e4e8] rounded-[12px]';
const btn =
  'h-9 px-3 rounded-[8px] border border-[#e3e4e8] bg-white text-sm font-medium text-[#111a4a] hover:bg-[#f6f6f8] disabled:opacity-50';
const btnPrimary = 'h-9 px-3 rounded-[8px] bg-[#111a4a] text-white text-sm font-semibold hover:bg-[#1e4199] disabled:opacity-50';
const field = 'h-9 rounded-[8px] border border-[#e3e4e8] bg-white px-2 text-sm text-[#111a4a]';
const money = (value: number) => `$${Number(value || 0).toLocaleString('es-CO')}`;

const TABS = [
  { id: 'datos', label: 'Datos de la empresa' },
  { id: 'servicios', label: 'Servicios y tarifas' },
  { id: 'modulos', label: 'Módulos' },
  { id: 'actividad', label: 'Actividad' },
  { id: 'equipo', label: 'Rendimiento del equipo' }
] as const;
type TabId = (typeof TABS)[number]['id'];

const MODELS: Record<string, string> = { fijo: 'Valor fijo', porcentaje: 'Porcentaje', mixto: 'Fijo + porcentaje', por_definir: 'Por definir' };
const ROLE_LABELS: Record<string, string> = { gerencia: 'Gerencia', asesor: 'Asesor' };

const Loading = () => <p className="text-sm text-[#5c606b]">Cargando…</p>;
const ErrorBox = ({ message, onRetry }: { message: string; onRetry?: () => void }) => (
  <div role="alert" className={`${card} p-4 text-sm text-[#b42318] flex items-center justify-between gap-3`}>
    <span>{message}</span>
    {onRetry && <button className={btn} onClick={onRetry}>Reintentar</button>}
  </div>
);

export function CompanyView({ user }: { user: StaffUser }) {
  const [tab, setTab] = useState<TabId>('datos');

  if (user.role !== 'gerencia') {
    return <ErrorBox message="Esta sección es solo para gerencia." />;
  }

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-xl font-semibold text-[#111a4a]">Empresa</h1>
        <p className="text-sm text-[#5c606b]">Datos, servicios, módulos, actividad y rendimiento del equipo.</p>
      </div>
      <div role="tablist" aria-label="Secciones de la empresa" className="flex gap-1 overflow-x-auto border-b border-[#e3e4e8]">
        {TABS.map((t) => (
          <button
            key={t.id}
            role="tab"
            id={`tab-${t.id}`}
            aria-selected={tab === t.id}
            aria-controls={`panel-${t.id}`}
            onClick={() => setTab(t.id)}
            className={`whitespace-nowrap px-3 py-2 text-sm font-medium border-b-2 -mb-px ${
              tab === t.id ? 'border-[#5B5DF5] text-[#111a4a]' : 'border-transparent text-[#5c606b] hover:text-[#111a4a]'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>
      <div role="tabpanel" id={`panel-${tab}`} aria-labelledby={`tab-${tab}`}>
        {tab === 'datos' && <DataTab />}
        {tab === 'servicios' && <ServicesTab />}
        {tab === 'modulos' && <ModulesTab />}
        {tab === 'actividad' && <AuditTab />}
        {tab === 'equipo' && <TeamTab />}
      </div>
    </div>
  );
}

// ---------------- Datos de la empresa ----------------
const COMPANY_FIELDS: { name: string; label: string; type?: string; max: number; wide?: boolean; hint?: string }[] = [
  { name: 'legalName', label: 'Razón social', max: 160, wide: true },
  { name: 'nit', label: 'NIT', max: 20, hint: 'Ej. 901234567-8' },
  { name: 'phone', label: 'Teléfono', max: 20 },
  { name: 'email', label: 'Correo', type: 'email', max: 120 },
  { name: 'website', label: 'Sitio web', type: 'url', max: 200, hint: 'Debe empezar por https://' },
  { name: 'address', label: 'Dirección', max: 200, wide: true },
  { name: 'city', label: 'Ciudad', max: 80 },
  { name: 'schedule', label: 'Horario de atención', max: 200, wide: true }
];

function DataTab() {
  const [form, setForm] = useState<Record<string, string> | null>(null);
  const [loadError, setLoadError] = useState('');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [busy, setBusy] = useState(false);

  const load = useCallback(() => {
    setLoadError('');
    api('/company').then((r) => (r.ok ? setForm(r.data.company) : setLoadError(r.data.message || 'No se pudieron cargar los datos.')));
  }, []);
  useEffect(load, [load]);

  if (loadError) return <ErrorBox message={loadError} onRetry={load} />;
  if (!form) return <Loading />;

  const save = async (event: React.FormEvent) => {
    event.preventDefault();
    setError('');
    setNotice('');
    setBusy(true);
    const r = await api('/company', 'PUT', form);
    setBusy(false);
    if (!r.ok) return setError(r.data.message || 'No se pudo guardar.');
    setForm(r.data.company);
    setNotice('Guardado.');
  };

  return (
    <form onSubmit={save} className={`${card} p-4 grid gap-3 sm:grid-cols-2`}>
      {COMPANY_FIELDS.map((f) => (
        <label key={f.name} className={`text-xs text-[#5c606b] ${f.wide ? 'sm:col-span-2' : ''}`}>
          {f.label}
          <input
            type={f.type || 'text'}
            maxLength={f.max}
            className={`${field} block w-full mt-1`}
            value={form[f.name] || ''}
            onChange={(e) => setForm({ ...form, [f.name]: e.target.value })}
          />
          {f.hint && <span className="block mt-1 text-[11px]">{f.hint}</span>}
        </label>
      ))}
      <div className="sm:col-span-2 flex items-center gap-3">
        <button className={btnPrimary} disabled={busy}>{busy ? 'Guardando…' : 'Guardar datos'}</button>
        {notice && <p role="status" className="text-sm text-[#067647]">{notice}</p>}
        {error && <p role="alert" className="text-sm text-[#b42318]">{error}</p>}
      </div>
    </form>
  );
}

// ---------------- Servicios y tarifas ----------------
const emptyService = { name: '', description: '', pricingModel: 'por_definir', baseCop: '', percent: '', sortOrder: '0', active: true };

function describePrice(s: any) {
  if (s.pricingModel === 'fijo') return money(s.baseCop);
  if (s.pricingModel === 'porcentaje') return `${s.percent}%`;
  if (s.pricingModel === 'mixto') return `${money(s.baseCop)} + ${s.percent}%`;
  return '—';
}

function ServicesTab() {
  const [services, setServices] = useState<any[] | null>(null);
  const [note, setNote] = useState('');
  const [loadError, setLoadError] = useState('');
  const [form, setForm] = useState<any>(emptyService);
  const [editing, setEditing] = useState<number | null>(null);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [busy, setBusy] = useState(false);

  const load = useCallback(() => {
    setLoadError('');
    api('/services?all=1').then((r) => {
      if (!r.ok) return setLoadError(r.data.message || 'No se pudieron cargar los servicios.');
      setServices(r.data.services);
      setNote(r.data.note || '');
    });
  }, []);
  useEffect(load, [load]);

  if (loadError) return <ErrorBox message={loadError} onRetry={load} />;
  if (!services) return <Loading />;

  const payload = () => ({
    name: form.name,
    description: form.description,
    pricingModel: form.pricingModel,
    baseCop: Number(String(form.baseCop).replace(/\D/g, '') || 0),
    percent: Number(String(form.percent).replace(',', '.') || 0),
    sortOrder: Number(form.sortOrder || 0),
    active: form.active
  });

  const save = async (event: React.FormEvent) => {
    event.preventDefault();
    setError('');
    setNotice('');
    setBusy(true);
    const r = editing ? await api(`/services/${editing}`, 'PATCH', payload()) : await api('/services', 'POST', payload());
    setBusy(false);
    if (!r.ok) return setError(r.data.message || 'No se pudo guardar.');
    setForm(emptyService);
    setEditing(null);
    setNotice('Guardado.');
    load();
  };

  const toggle = async (s: any) => {
    setError('');
    setNotice('');
    const r = await api(`/services/${s.id}`, 'PATCH', { active: !s.active });
    if (!r.ok) return setError(r.data.message || 'No se pudo actualizar.');
    load();
  };

  const showBase = form.pricingModel === 'fijo' || form.pricingModel === 'mixto';
  const showPercent = form.pricingModel === 'porcentaje' || form.pricingModel === 'mixto';

  return (
    <div className="space-y-4">
      {note && <p className="text-sm text-[#5c606b]">{note}</p>}
      <div className={`${card} overflow-x-auto`}>
        <table className="w-full text-sm">
          <thead className="text-left text-xs text-[#5c606b] border-b border-[#e3e4e8]">
            <tr><th className="p-3">Servicio</th><th className="p-3">Modelo de cobro</th><th className="p-3">Tarifa</th><th className="p-3">Estado</th><th className="p-3" /></tr>
          </thead>
          <tbody>
            {services.map((s) => (
              <tr key={s.id} className="border-b border-[#f0f0f3]">
                <td className="p-3">
                  <span className="font-medium text-[#111a4a]">{s.name}</span>
                  {s.description && <span className="block text-xs text-[#5c606b]">{s.description}</span>}
                </td>
                <td className="p-3">{MODELS[s.pricingModel] || s.pricingModel}</td>
                <td className="p-3">{describePrice(s)}</td>
                <td className="p-3">{s.active ? 'Activo' : <span className="text-[#b54708]">Inactivo</span>}</td>
                <td className="p-3 text-right whitespace-nowrap space-x-2">
                  <button className={btn} onClick={() => { setEditing(s.id); setError(''); setNotice(''); setForm({ name: s.name, description: s.description || '', pricingModel: s.pricingModel, baseCop: s.baseCop ? String(s.baseCop) : '', percent: s.percent ? String(s.percent) : '', sortOrder: String(s.sortOrder), active: s.active }); }}>Editar</button>
                  <button className={btn} onClick={() => toggle(s)}>{s.active ? 'Desactivar' : 'Activar'}</button>
                </td>
              </tr>
            ))}
            {services.length === 0 && <tr><td colSpan={5} className="p-6 text-center text-[#5c606b]">Aún no hay servicios. Agrega el primero abajo.</td></tr>}
          </tbody>
        </table>
      </div>
      <form onSubmit={save} className={`${card} p-4 flex flex-wrap items-end gap-3`}>
        <h2 className="w-full font-semibold text-[#111a4a]">{editing ? 'Editar servicio' : 'Nuevo servicio'}</h2>
        <label className="text-xs text-[#5c606b]">Nombre<input className={`${field} block w-60 mt-1`} maxLength={120} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></label>
        <label className="text-xs text-[#5c606b]">Modelo de cobro
          <select className={`${field} block mt-1`} value={form.pricingModel} onChange={(e) => setForm({ ...form, pricingModel: e.target.value })}>
            {Object.entries(MODELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </select>
        </label>
        {showBase && <label className="text-xs text-[#5c606b]">Valor fijo (COP)<input inputMode="numeric" className={`${field} block w-36 mt-1`} value={form.baseCop} onChange={(e) => setForm({ ...form, baseCop: e.target.value.replace(/\D/g, '') })} /></label>}
        {showPercent && <label className="text-xs text-[#5c606b]">Porcentaje (0,01 a 30)<input inputMode="decimal" className={`${field} block w-28 mt-1`} value={form.percent} onChange={(e) => setForm({ ...form, percent: e.target.value })} /></label>}
        <label className="text-xs text-[#5c606b]">Orden<input inputMode="numeric" className={`${field} block w-20 mt-1`} value={form.sortOrder} onChange={(e) => setForm({ ...form, sortOrder: e.target.value })} /></label>
        <label className="text-xs text-[#5c606b] w-full">Descripción<input className={`${field} block w-full mt-1`} maxLength={500} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></label>
        <label className="text-sm flex items-center gap-1"><input type="checkbox" checked={form.active} onChange={(e) => setForm({ ...form, active: e.target.checked })} />Activo</label>
        <button className={btnPrimary} disabled={busy}>{editing ? 'Guardar cambios' : 'Agregar servicio'}</button>
        {editing && <button type="button" className={btn} onClick={() => { setEditing(null); setForm(emptyService); setError(''); }}>Cancelar</button>}
        {showPercent && <p className="w-full text-xs text-[#5c606b]">Recuerda: el porcentaje solo aplica a reclamaciones mayores a $5.000.000 COP. Ese piso se valida en cada caso, no aquí.</p>}
        {notice && <p role="status" className="w-full text-sm text-[#067647]">{notice}</p>}
        {error && <p role="alert" className="w-full text-sm text-[#b42318]">{error}</p>}
      </form>
    </div>
  );
}

// ---------------- Módulos ----------------
const MODULE_HELP: Record<string, string> = {
  embudo: 'Tablero de casos por etapa.',
  agenda: 'Citas y sesiones con los asesores.',
  aliados: 'Red de talleres, abogados y peritos a los que se derivan casos.',
  cobros: 'Pagos del estudio y honorarios por caso.',
  reportes: 'Indicadores y resúmenes de gestión.'
};

function ModulesTab() {
  const [modules, setModules] = useState<Record<string, boolean> | null>(null);
  const [labels, setLabels] = useState<Record<string, string>>({});
  const [loadError, setLoadError] = useState('');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [busy, setBusy] = useState(false);

  const load = useCallback(() => {
    setLoadError('');
    api('/modules').then((r) => {
      if (!r.ok) return setLoadError(r.data.message || 'No se pudieron cargar los módulos.');
      setModules(r.data.modules);
      setLabels(r.data.labels);
    });
  }, []);
  useEffect(load, [load]);

  if (loadError) return <ErrorBox message={loadError} onRetry={load} />;
  if (!modules) return <Loading />;

  const save = async () => {
    setError('');
    setNotice('');
    setBusy(true);
    const r = await api('/modules', 'PUT', modules);
    setBusy(false);
    if (!r.ok) return setError(r.data.message || 'No se pudo guardar.');
    setModules(r.data.modules);
    setNotice('Guardado. Recarga la página para ver el menú actualizado.');
  };

  return (
    <div className={`${card} p-4 space-y-4`}>
      <p className="text-sm text-[#5c606b]">Apaga los módulos que la empresa aún no usa para simplificar el menú. No se borra ningún dato.</p>
      <ul className="divide-y divide-[#f0f0f3]">
        {Object.keys(labels).map((id) => (
          <li key={id} className="flex items-center justify-between gap-4 py-3">
            <div>
              <p id={`mod-${id}`} className="text-sm font-medium text-[#111a4a]">{labels[id]}</p>
              <p id={`mod-${id}-help`} className="text-xs text-[#5c606b]">{MODULE_HELP[id]}</p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={modules[id] !== false}
              aria-labelledby={`mod-${id}`}
              aria-describedby={`mod-${id}-help`}
              onClick={() => setModules({ ...modules, [id]: modules[id] === false })}
              className={`relative h-6 w-11 shrink-0 rounded-full transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#5B5DF5] focus-visible:ring-offset-2 ${modules[id] !== false ? 'bg-[#5B5DF5]' : 'bg-[#c9cbd3]'}`}
            >
              <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all ${modules[id] !== false ? 'left-[22px]' : 'left-0.5'}`} />
            </button>
          </li>
        ))}
      </ul>
      <div className="flex items-center gap-3">
        <button className={btnPrimary} onClick={save} disabled={busy}>{busy ? 'Guardando…' : 'Guardar módulos'}</button>
        {notice && <p role="status" className="text-sm text-[#067647]">{notice}</p>}
        {error && <p role="alert" className="text-sm text-[#b42318]">{error}</p>}
      </div>
    </div>
  );
}

// ---------------- Actividad ----------------
function AuditTab() {
  const [data, setData] = useState<any>(null);
  const [action, setAction] = useState('');
  const [userId, setUserId] = useState('');
  const [loadError, setLoadError] = useState('');

  const load = useCallback(() => {
    setLoadError('');
    const qs = new URLSearchParams({ limit: '100' });
    if (action) qs.set('action', action);
    if (userId) qs.set('user', userId);
    api(`/audit?${qs.toString()}`).then((r) => (r.ok ? setData(r.data) : setLoadError(r.data.message || 'No se pudo cargar la actividad.')));
  }, [action, userId]);
  useEffect(load, [load]);

  if (loadError) return <ErrorBox message={loadError} onRetry={load} />;
  if (!data) return <Loading />;

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-2">
        <select aria-label="Filtrar por acción" className={field} value={action} onChange={(e) => setAction(e.target.value)}>
          <option value="">Todas las acciones</option>
          {data.actions.map((a: string) => <option key={a} value={a}>{a}</option>)}
        </select>
        <select aria-label="Filtrar por persona" className={field} value={userId} onChange={(e) => setUserId(e.target.value)}>
          <option value="">Todas las personas</option>
          {data.users.map((u: any) => <option key={u.id} value={u.id}>{u.name}</option>)}
        </select>
        <button className={btn} onClick={load}>Actualizar</button>
      </div>
      <div className={`${card} overflow-x-auto`}>
        <table className="w-full text-sm">
          <thead className="text-left text-xs text-[#5c606b] border-b border-[#e3e4e8]">
            <tr><th className="p-3">Fecha</th><th className="p-3">Persona</th><th className="p-3">Acción</th><th className="p-3">Detalle</th><th className="p-3">Caso</th></tr>
          </thead>
          <tbody>
            {data.events.map((e: any) => (
              <tr key={e.id} className="border-b border-[#f0f0f3]">
                <td className="p-3 whitespace-nowrap">{formatDate(e.createdAt)}</td>
                <td className="p-3">{e.user?.name || 'Sistema'}</td>
                <td className="p-3 font-medium text-[#111a4a]">{e.action}</td>
                <td className="p-3 text-[#5c606b]">{e.detail || '—'}</td>
                <td className="p-3">{e.referenceCode || '—'}</td>
              </tr>
            ))}
            {data.events.length === 0 && <tr><td colSpan={5} className="p-6 text-center text-[#5c606b]">No hay actividad con esos filtros.</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// ---------------- Rendimiento del equipo ----------------
function TeamTab() {
  const [team, setTeam] = useState<any[] | null>(null);
  const [loadError, setLoadError] = useState('');

  const load = useCallback(() => {
    setLoadError('');
    api('/team/performance').then((r) => (r.ok ? setTeam(r.data.team) : setLoadError(r.data.message || 'No se pudo cargar el rendimiento.')));
  }, []);
  useEffect(load, [load]);

  if (loadError) return <ErrorBox message={loadError} onRetry={load} />;
  if (!team) return <Loading />;
  if (team.length === 0) return <p className="text-sm text-[#5c606b]">No hay personas activas en el equipo.</p>;

  const stat = (label: string, value: number) => (
    <div>
      <dt className="text-xs text-[#5c606b]">{label}</dt>
      <dd className="text-lg font-semibold text-[#111a4a]">{value}</dd>
    </div>
  );

  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {team.map((p) => (
        <section key={p.id} className={`${card} p-4 space-y-3`}>
          <div>
            <h2 className="font-semibold text-[#111a4a]">{p.name}</h2>
            <p className="text-xs text-[#5c606b]">{ROLE_LABELS[p.role] || p.role} · Último ingreso: {formatDate(p.lastLogin)}</p>
          </div>
          <dl className="grid grid-cols-2 gap-3">
            {stat('Casos activos', p.activeCases)}
            {stat('Casos cerrados', p.closedCases)}
            {stat('Citas realizadas (30 días)', p.sessions30d)}
            {stat('Notas escritas (30 días)', p.notes30d)}
          </dl>
        </section>
      ))}
    </div>
  );
}
