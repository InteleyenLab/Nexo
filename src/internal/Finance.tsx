import React, { useCallback, useEffect, useState } from 'react';
import { api, CATEGORY_LABELS } from './api';

const card = 'bg-white border border-[#e3e4e8] rounded-[8px]';
const btn =
  'h-9 px-3 rounded-[8px] border border-[#e3e4e8] bg-white text-sm font-medium text-[#111a4a] hover:bg-[#f6f6f8] disabled:opacity-50';
const btnPrimary = 'h-9 px-3 rounded-[8px] bg-[#111a4a] text-white text-sm font-semibold hover:bg-[#1e4199] disabled:opacity-50';
const field = 'h-9 rounded-[8px] border border-[#e3e4e8] bg-white px-2 text-sm text-[#111a4a]';
const money = (value: number) => `$${Number(value || 0).toLocaleString('es-CO')}`;

const MODELS: Record<string, string> = { fijo: 'Valor fijo', porcentaje: 'Porcentaje sobre lo recuperado', mixto: 'Fijo + porcentaje' };
const STATUSES: Record<string, string> = { propuesta: 'Propuesta', aceptada: 'Aceptada por el cliente', rechazada: 'Rechazada' };

const digits = (v: string) => v.replace(/\D/g, '');

export function FeeBlock({ id, onChanged }: { id: string; onChanged: () => void }) {
  const [data, setData] = useState<any>(null);
  const [form, setForm] = useState({ model: 'fijo', status: 'propuesta', fixedCop: '', percent: '', claimAmountCop: '', recoveredCop: '', note: '' });
  const [pay, setPay] = useState({ amountCop: '', transferReference: '', paidOn: '' });
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const load = useCallback(() => {
    api(`/cases/${id}/fee`).then((r) => {
      if (!r.ok) return;
      setData(r.data);
      const f = r.data.fee;
      if (f) setForm({ model: f.model, status: f.status, fixedCop: String(f.fixedCop || ''), percent: String(f.percent || ''), claimAmountCop: String(f.claimAmountCop || ''), recoveredCop: String(f.recoveredCop || ''), note: f.note || '' });
    });
  }, [id]);
  useEffect(load, [load]);
  if (!data) return null;

  const save = async (event: React.FormEvent) => {
    event.preventDefault();
    setError('');
    setNotice('');
    const r = await api(`/cases/${id}/fee`, 'PUT', {
      ...form,
      fixedCop: Number(form.fixedCop || 0),
      percent: Number(form.percent || 0),
      claimAmountCop: Number(form.claimAmountCop || 0),
      recoveredCop: Number(form.recoveredCop || 0)
    });
    if (!r.ok) return setError(r.data.message || 'No se pudo guardar.');
    setNotice('Guardado.');
    load();
    onChanged();
  };

  const register = async (confirm: boolean) => {
    setError('');
    const r = await api(`/cases/${id}/payments`, 'POST', {
      kind: 'honorario',
      amountCop: Number(pay.amountCop),
      transferReference: pay.transferReference,
      paidOn: pay.paidOn || undefined,
      confirm
    });
    if (!r.ok) return setError(r.data.message || 'No se pudo registrar.');
    setPay({ amountCop: '', transferReference: '', paidOn: '' });
    load();
    onChanged();
  };

  const edit = data.canEdit;
  const usesPercent = form.model !== 'fijo';
  const usesFixed = form.model !== 'porcentaje';
  const balance = Math.max(data.due - data.collected, 0);

  return (
    <section className={`${card} p-4 space-y-3 lg:col-span-2`}>
      <h2 className="font-semibold text-[#111a4a]">Honorarios</h2>
      <p className="text-xs text-[#5c606b]">El porcentaje solo se puede usar en reclamaciones mayores a {money(data.threshold)}. Se cobra sobre lo recuperado.</p>

      {data.fee && (
        <dl className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-sm">
          <div><dt className="text-xs text-[#5c606b]">Estimado</dt><dd className="font-semibold text-[#111a4a]">{money(data.estimate)}</dd></div>
          <div><dt className="text-xs text-[#5c606b]">A cobrar (según lo recuperado)</dt><dd className="font-semibold text-[#111a4a]">{money(data.due)}</dd></div>
          <div><dt className="text-xs text-[#5c606b]">Cobrado</dt><dd className="font-semibold text-[#167e6c]">{money(data.collected)}</dd></div>
          <div><dt className="text-xs text-[#5c606b]">Saldo</dt><dd className="font-semibold text-[#111a4a]">{money(balance)}</dd></div>
        </dl>
      )}

      {edit ? (
        <form onSubmit={save} className="flex flex-wrap items-end gap-2 border-t border-[#f0f0f3] pt-3">
          <label className="text-xs text-[#5c606b]">Tipo
            <select className={`${field} block`} value={form.model} onChange={(e) => setForm({ ...form, model: e.target.value })}>
              {Object.entries(MODELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
            </select>
          </label>
          {usesFixed && <label className="text-xs text-[#5c606b]">Valor fijo<input inputMode="numeric" className={`${field} block w-32`} value={form.fixedCop} onChange={(e) => setForm({ ...form, fixedCop: digits(e.target.value) })} /></label>}
          {usesPercent && <label className="text-xs text-[#5c606b]">Porcentaje (%)<input inputMode="decimal" className={`${field} block w-20`} value={form.percent} onChange={(e) => setForm({ ...form, percent: e.target.value.replace(/[^\d.]/g, '') })} /></label>}
          <label className="text-xs text-[#5c606b]">Valor estimado de la reclamación<input inputMode="numeric" className={`${field} block w-40`} value={form.claimAmountCop} onChange={(e) => setForm({ ...form, claimAmountCop: digits(e.target.value) })} /></label>
          <label className="text-xs text-[#5c606b]">Valor recuperado<input inputMode="numeric" className={`${field} block w-36`} value={form.recoveredCop} onChange={(e) => setForm({ ...form, recoveredCop: digits(e.target.value) })} /></label>
          <label className="text-xs text-[#5c606b]">Estado
            <select className={`${field} block`} value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
              {Object.entries(STATUSES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
            </select>
          </label>
          <button className={btnPrimary}>Guardar honorarios</button>
          <span className="text-sm text-[#167e6c]" role="status">{notice}</span>
        </form>
      ) : (
        !data.fee && <p className="text-sm text-[#5c606b]">Gerencia aún no define los honorarios de este caso.</p>
      )}

      {data.fee?.status === 'aceptada' && (
        <div className="flex flex-wrap items-end gap-2 border-t border-[#f0f0f3] pt-3">
          <label className="text-xs text-[#5c606b]">Pago recibido<input inputMode="numeric" className={`${field} block w-32`} value={pay.amountCop} onChange={(e) => setPay({ ...pay, amountCop: digits(e.target.value) })} /></label>
          <label className="text-xs text-[#5c606b]">Referencia<input className={`${field} block w-36`} value={pay.transferReference} onChange={(e) => setPay({ ...pay, transferReference: e.target.value })} /></label>
          <label className="text-xs text-[#5c606b]">Fecha<input type="date" className={`${field} block`} value={pay.paidOn} onChange={(e) => setPay({ ...pay, paidOn: e.target.value })} /></label>
          <button className={btn} disabled={!pay.amountCop} onClick={() => register(false)}>Registrar</button>
          <button className={btnPrimary} disabled={!pay.amountCop} onClick={() => register(true)}>Registrar y confirmar</button>
        </div>
      )}
      {error && <p role="alert" className="text-sm text-[#b42318]">{error}</p>}
    </section>
  );
}

function Bar({ label, value, max }: { label: string; value: number; max: number }) {
  return (
    <div className="flex items-center gap-3 text-sm">
      <div className="w-44 shrink-0 text-[#5c606b] truncate">{label}</div>
      <div className="flex-1 h-3 bg-[#eef1fa] rounded-full overflow-hidden"><div className="h-full bg-[#1e4199]" style={{ width: `${max ? (value / max) * 100 : 0}%` }} /></div>
      <div className="w-8 text-right font-medium text-[#111a4a]">{value}</div>
    </div>
  );
}

export function ReportsView() {
  const [d, setD] = useState<any>(null);
  useEffect(() => { api('/reports/summary').then((r) => r.ok && setD(r.data)); }, []);
  if (!d) return <p className="text-sm text-[#5c606b]">Cargando…</p>;
  const maxStage = Math.max(1, ...d.stages.map((s: any) => s.count));
  const maxCat = Math.max(1, ...d.categories.map((c: any) => c.count));
  const maxWeek = Math.max(1, ...d.weekly.map((w: any) => w.count));
  const rate = d.totalCases ? Math.round((d.studies.cases / d.totalCases) * 100) : 0;
  const viableRate = d.sessions.done ? Math.round((d.sessions.viable / d.sessions.done) * 100) : 0;

  const tile = (label: string, value: string, hint?: string) => (
    <div className={`${card} p-4`}>
      <div className="text-xs text-[#5c606b]">{label}</div>
      <div className="text-2xl font-semibold text-[#111a4a]">{value}</div>
      {hint && <div className="text-xs text-[#5c606b] mt-1">{hint}</div>}
    </div>
  );

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-semibold text-[#111a4a]">Reportes</h1>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {tile('Solicitudes recibidas', String(d.totalCases))}
        {tile('Estudios pagados', String(d.studies.cases), `${rate}% de las solicitudes · ${money(d.studies.amount)}`)}
        {tile('Pagos por confirmar', String(d.pendingPayments.count), money(d.pendingPayments.amount))}
        {tile('Sesiones viables', `${viableRate}%`, `${d.sessions.viable} de ${d.sessions.done} sesiones`)}
        {tile('Honorarios pactados', money(d.fees.agreedCop), `${d.fees.acceptedCases} casos`)}
        {tile('Honorarios cobrados', money(d.fees.collectedCop))}
        {tile('Honorarios por cobrar', money(Math.max(d.fees.agreedCop - d.fees.collectedCop, 0)))}
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <section className={`${card} p-4 space-y-2`}>
          <h2 className="font-semibold text-[#111a4a]">Casos por etapa</h2>
          {d.stages.map((s: any) => <Bar key={s.id} label={s.label} value={s.count} max={maxStage} />)}
        </section>
        <section className={`${card} p-4 space-y-2`}>
          <h2 className="font-semibold text-[#111a4a]">Casos por categoría</h2>
          {d.categories.map((c: any) => <Bar key={c.category} label={CATEGORY_LABELS[c.category] || c.category} value={c.count} max={maxCat} />)}
          <h2 className="font-semibold text-[#111a4a] pt-3">Solicitudes por semana (8 semanas)</h2>
          {d.weekly.length === 0 && <p className="text-sm text-[#5c606b]">Sin datos todavía.</p>}
          {d.weekly.map((w: any) => <Bar key={w.week} label={`Semana del ${w.week}`} value={w.count} max={maxWeek} />)}
        </section>
      </div>
    </div>
  );
}
