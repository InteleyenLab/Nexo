import React, { useCallback, useEffect, useState } from 'react';
import { api } from './api';
import { ALLY_CITIES, ALLY_KINDS, REFERRAL_STATUSES } from '../../shared/allies.js';
import type { StaffUser } from './AuthScreens';

const card = 'bg-white border border-[#e3e4e8] rounded-[8px]';
const btn =
  'h-9 px-3 rounded-[8px] border border-[#e3e4e8] bg-white text-sm font-medium text-[#111a4a] hover:bg-[#f6f6f8] disabled:opacity-50';
const btnPrimary = 'h-9 px-3 rounded-[8px] bg-[#111a4a] text-white text-sm font-semibold hover:bg-[#1e4199] disabled:opacity-50';
const field = 'h-9 rounded-[8px] border border-[#e3e4e8] bg-white px-2 text-sm text-[#111a4a]';

const kinds = ALLY_KINDS as Record<string, string>;
const statuses = REFERRAL_STATUSES as Record<string, string>;
const empty = { name: '', kind: 'taller', city: 'Cartagena', contactName: '', phone: '', email: '', notes: '', active: true };

export function AlliesView({ user }: { user: StaffUser }) {
  const [allies, setAllies] = useState<any[] | null>(null);
  const [city, setCity] = useState('');
  const [kind, setKind] = useState('');
  const [form, setForm] = useState<any>(empty);
  const [editing, setEditing] = useState<number | null>(null);
  const [error, setError] = useState('');
  const manage = user.role === 'gerencia';

  const load = useCallback(() => {
    api(`/allies${manage ? '?all=1' : ''}`).then((r) => r.ok && setAllies(r.data.allies));
  }, [manage]);
  useEffect(load, [load]);

  const save = async (event: React.FormEvent) => {
    event.preventDefault();
    setError('');
    const r = editing ? await api(`/allies/${editing}`, 'PATCH', form) : await api('/allies', 'POST', form);
    if (!r.ok) return setError(r.data.message || 'No se pudo guardar.');
    setForm(empty);
    setEditing(null);
    load();
  };

  if (!allies) return <p className="text-sm text-[#5c606b]">Cargando…</p>;
  const shown = allies.filter((a) => (!city || a.city === city) && (!kind || a.kind === kind));

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-semibold text-[#111a4a]">Aliados</h1>
      <p className="text-sm text-[#5c606b]">Talleres, abogados, peritos y otros aliados a los que podemos derivar casos. Por ahora, la red de Cartagena y Barranquilla.</p>
      <div className="flex gap-2">
        <select aria-label="Ciudad" className={field} value={city} onChange={(e) => setCity(e.target.value)}>
          <option value="">Todas las ciudades</option>
          {ALLY_CITIES.map((c: string) => <option key={c}>{c}</option>)}
        </select>
        <select aria-label="Tipo" className={field} value={kind} onChange={(e) => setKind(e.target.value)}>
          <option value="">Todos los tipos</option>
          {Object.entries(kinds).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
        </select>
      </div>
      <div className={`${card} overflow-x-auto`}>
        <table className="w-full text-sm">
          <thead className="text-left text-xs text-[#5c606b] border-b border-[#e3e4e8]">
            <tr><th className="p-3">Nombre</th><th className="p-3">Tipo</th><th className="p-3">Ciudad</th><th className="p-3">Contacto</th><th className="p-3">Casos</th><th className="p-3" /></tr>
          </thead>
          <tbody>
            {shown.map((a) => (
              <tr key={a.id} className="border-b border-[#f0f0f3]">
                <td className="p-3 font-medium text-[#111a4a]">{a.name}{!a.active && <span className="ml-2 text-xs text-[#b54708]">inactivo</span>}</td>
                <td className="p-3">{kinds[a.kind]}</td>
                <td className="p-3">{a.city}</td>
                <td className="p-3">{[a.contactName, a.phone, a.email].filter(Boolean).join(' · ') || '—'}</td>
                <td className="p-3">{a.referrals ?? 0}</td>
                <td className="p-3 text-right">
                  {manage && <button className={btn} onClick={() => { setEditing(a.id); setForm({ name: a.name, kind: a.kind, city: a.city, contactName: a.contactName || '', phone: a.phone || '', email: a.email || '', notes: a.notes || '', active: a.active }); }}>Editar</button>}
                </td>
              </tr>
            ))}
            {shown.length === 0 && <tr><td colSpan={6} className="p-6 text-center text-[#5c606b]">No hay aliados con esos filtros.</td></tr>}
          </tbody>
        </table>
      </div>
      {manage && (
        <form onSubmit={save} className={`${card} p-4 flex flex-wrap items-end gap-2`}>
          <h2 className="w-full font-semibold text-[#111a4a]">{editing ? 'Editar aliado' : 'Nuevo aliado'}</h2>
          <label className="text-xs text-[#5c606b]">Nombre<input className={`${field} block w-52`} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></label>
          <label className="text-xs text-[#5c606b]">Tipo
            <select className={`${field} block`} value={form.kind} onChange={(e) => setForm({ ...form, kind: e.target.value })}>
              {Object.entries(kinds).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
            </select>
          </label>
          <label className="text-xs text-[#5c606b]">Ciudad<input list="ally-cities" className={`${field} block w-36`} value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} /></label>
          <datalist id="ally-cities">{ALLY_CITIES.map((c: string) => <option key={c} value={c} />)}</datalist>
          <label className="text-xs text-[#5c606b]">Persona de contacto<input className={`${field} block w-44`} value={form.contactName} onChange={(e) => setForm({ ...form, contactName: e.target.value })} /></label>
          <label className="text-xs text-[#5c606b]">Teléfono<input className={`${field} block w-36`} value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} /></label>
          <label className="text-xs text-[#5c606b]">Correo<input type="email" className={`${field} block w-52`} value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></label>
          <label className="text-xs text-[#5c606b]">Notas<input className={`${field} block w-64`} maxLength={500} value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} /></label>
          <label className="text-sm flex items-center gap-1"><input type="checkbox" checked={form.active} onChange={(e) => setForm({ ...form, active: e.target.checked })} />Activo</label>
          <button className={btnPrimary}>{editing ? 'Guardar cambios' : 'Agregar aliado'}</button>
          {editing && <button type="button" className={btn} onClick={() => { setEditing(null); setForm(empty); }}>Cancelar</button>}
          {error && <p role="alert" className="w-full text-sm text-[#b42318]">{error}</p>}
        </form>
      )}
    </div>
  );
}

export function ReferralBlock({ id, onChanged }: { id: string; onChanged: () => void }) {
  const [data, setData] = useState<any>(null);
  const [allies, setAllies] = useState<any[]>([]);
  const [allyId, setAllyId] = useState('');
  const [note, setNote] = useState('');
  const [error, setError] = useState('');
  const load = useCallback(() => { api(`/cases/${id}/referrals`).then((r) => r.ok && setData(r.data)); }, [id]);
  useEffect(load, [load]);
  useEffect(() => { api('/allies').then((r) => r.ok && setAllies(r.data.allies)); }, []);
  if (!data) return null;

  const refer = async () => {
    setError('');
    const r = await api(`/cases/${id}/referrals`, 'POST', { allyId: Number(allyId), note });
    if (!r.ok) return setError(r.data.message || 'No se pudo derivar.');
    setAllyId('');
    setNote('');
    load();
    onChanged();
  };
  const mark = async (rid: number, status: string) => {
    await api(`/referrals/${rid}`, 'PATCH', { status });
    load();
    onChanged();
  };

  return (
    <section className="bg-white border border-[#e3e4e8] rounded-[8px] p-4 space-y-3 lg:col-span-2">
      <h2 className="font-semibold text-[#111a4a]">Aliados</h2>
      <ul className="space-y-2 text-sm">
        {data.referrals.map((r: any) => (
          <li key={r.id} className="flex flex-wrap items-center justify-between gap-2 border-b border-[#f0f0f3] pb-2">
            <span>
              <strong className="text-[#111a4a]">{r.ally.name}</strong> · {kinds[r.ally.kind]} · {r.ally.city} · {statuses[r.status]}
              {r.note ? <span className="text-[#5c606b]"> — {r.note}</span> : null}
              <span className="block text-xs text-[#5c606b]">{[r.ally.phone, r.ally.email].filter(Boolean).join(' · ')}</span>
            </span>
            {data.canRefer && (
              <select aria-label="Estado de la derivación" className={field} value={r.status} onChange={(e) => mark(r.id, e.target.value)}>
                {Object.entries(statuses).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
              </select>
            )}
          </li>
        ))}
        {data.referrals.length === 0 && <li className="text-[#5c606b]">Este caso no se ha derivado a ningún aliado.</li>}
      </ul>
      {data.canRefer && (
        <div className="flex flex-wrap items-end gap-2">
          <label className="text-xs text-[#5c606b]">Derivar a
            <select className={`${field} block`} value={allyId} onChange={(e) => setAllyId(e.target.value)}>
              <option value="">Elige un aliado…</option>
              {allies.map((a) => <option key={a.id} value={a.id}>{a.name} · {kinds[a.kind]} · {a.city}</option>)}
            </select>
          </label>
          <label className="text-xs text-[#5c606b]">Nota<input className={`${field} block w-64`} maxLength={255} value={note} onChange={(e) => setNote(e.target.value)} /></label>
          <button className={btnPrimary} disabled={!allyId} onClick={refer}>Derivar</button>
        </div>
      )}
      <p className="text-xs text-[#5c606b]">Antes de compartir datos del cliente con un aliado, confirma que el cliente lo autorizó. No envíes cédulas ni historias clínicas por correo o WhatsApp.</p>
      {error && <p role="alert" className="text-sm text-[#b42318]">{error}</p>}
    </section>
  );
}
