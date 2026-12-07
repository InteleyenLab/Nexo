import React, { useCallback, useEffect, useState } from 'react';
import { api, CATEGORY_LABELS } from './api';
import type { StaffUser } from './AuthScreens';
import { FeeBlock } from './Finance';
import { ReferralBlock } from './Allies';

const card = 'bg-white border border-[#e3e4e8] rounded-[8px]';
const btn =
  'h-9 px-3 rounded-[8px] border border-[#e3e4e8] bg-white text-sm font-medium text-[#111a4a] hover:bg-[#f6f6f8] disabled:opacity-50';
const btnPrimary = 'h-9 px-3 rounded-[8px] bg-[#111a4a] text-white text-sm font-semibold hover:bg-[#1e4199] disabled:opacity-50';
const field = 'h-9 rounded-[8px] border border-[#e3e4e8] bg-white px-2 text-sm text-[#111a4a]';

const TZ = 'America/Bogota';
const money = (value: number) => `$${Number(value).toLocaleString('es-CO')}`;
const dayLabel = (iso: string) =>
  new Intl.DateTimeFormat('es-CO', { weekday: 'long', day: 'numeric', month: 'long', timeZone: TZ }).format(new Date(iso));
const timeLabel = (iso: string) =>
  new Intl.DateTimeFormat('es-CO', { hour: 'numeric', minute: '2-digit', timeZone: TZ }).format(new Date(iso));
const dateTimeLabel = (iso: string) => `${dayLabel(iso)}, ${timeLabel(iso)}`;

const STATUS_TEXT: Record<string, string> = {
  programada: 'Programada',
  realizada: 'Realizada',
  cancelada: 'Cancelada',
  no_asistio: 'No asistió',
  pendiente: 'Por confirmar',
  confirmado: 'Confirmado',
  rechazado: 'Rechazado'
};

const Message = ({ text }: { text: string }) =>
  text ? <p role="alert" className="text-sm text-[#b42318]">{text}</p> : null;

// ---------------- Agenda ----------------
export function AgendaView({ go }: { go: (to: string) => void }) {
  const [items, setItems] = useState<any[] | null>(null);
  useEffect(() => {
    api('/agenda?days=21').then((r) => r.ok && setItems(r.data.appointments));
  }, []);
  if (!items) return <p className="text-sm text-[#5c606b]">Cargando…</p>;
  const groups = new Map<string, any[]>();
  for (const a of items) {
    const key = dayLabel(a.startsAt);
    groups.set(key, [...(groups.get(key) || []), a]);
  }
  return (
    <div className="space-y-4">
      <h1 className="text-xl font-semibold text-[#111a4a]">Agenda · próximos 21 días</h1>
      {items.length === 0 && <p className={`${card} p-6 text-sm text-center text-[#5c606b]`}>No hay citas programadas.</p>}
      {[...groups.entries()].map(([day, list]) => (
        <section key={day} className={`${card} p-4`}>
          <h2 className="font-semibold text-[#111a4a] capitalize mb-2">{day}</h2>
          <ul className="divide-y divide-[#f0f0f3]">
            {list.map((a) => (
              <li key={a.id} className="py-2 flex flex-wrap items-center justify-between gap-2 text-sm">
                <div>
                  <span className="font-semibold text-[#111a4a] mr-3">{timeLabel(a.startsAt)}</span>
                  <a href={`/interno/casos/${a.caseId}`} onClick={(e) => { e.preventDefault(); go(`/interno/casos/${a.caseId}`); }} className="text-[#1e4199] underline">{a.fullName}</a>
                  <span className="text-[#5c606b]"> · {CATEGORY_LABELS[a.category]} · {a.referenceCode}</span>
                </div>
                <div className="text-[#5c606b]">{a.advisorName} · {STATUS_TEXT[a.status]}</div>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}

// ---------------- Cobros ----------------
export function PaymentsView({ go }: { go: (to: string) => void }) {
  const [status, setStatus] = useState('pendiente');
  const [items, setItems] = useState<any[] | null>(null);
  const [error, setError] = useState('');
  const load = useCallback(() => {
    api(`/payments?status=${status}`).then((r) => (r.ok ? setItems(r.data.payments) : setError(r.data.message || 'No se pudo cargar.')));
  }, [status]);
  useEffect(load, [load]);
  const mark = async (id: number, next: string) => {
    const r = await api(`/payments/${id}`, 'PATCH', { status: next });
    if (!r.ok) setError(r.data.message || 'No se pudo cambiar.');
    load();
  };
  return (
    <div className="space-y-4">
      <h1 className="text-xl font-semibold text-[#111a4a]">Cobros</h1>
      <div className="flex gap-2">
        {['pendiente', 'confirmado', 'rechazado'].map((s) => (
          <button key={s} className={status === s ? btnPrimary : btn} onClick={() => { setItems(null); setStatus(s); }}>{STATUS_TEXT[s]}</button>
        ))}
      </div>
      <Message text={error} />
      <div className={`${card} overflow-x-auto`}>
        <table className="w-full text-sm">
          <thead className="text-left text-xs text-[#5c606b] border-b border-[#e3e4e8]">
            <tr><th className="p-3">Caso</th><th className="p-3">Cliente</th><th className="p-3">Valor</th><th className="p-3">Referencia de transferencia</th><th className="p-3">Fecha de pago</th><th className="p-3" /></tr>
          </thead>
          <tbody>
            {items?.map((p) => (
              <tr key={p.id} className="border-b border-[#f0f0f3]">
                <td className="p-3 font-mono text-xs"><a href={`/interno/casos/${p.caseId}`} onClick={(e) => { e.preventDefault(); go(`/interno/casos/${p.caseId}`); }}>{p.referenceCode}</a></td>
                <td className="p-3 font-medium text-[#111a4a]">{p.fullName}</td>
                <td className="p-3">{money(p.amountCop)} <span className="text-xs text-[#5c606b]">{p.kind === 'honorario' ? 'honorarios' : 'estudio'}</span></td>
                <td className="p-3">{p.transferReference || '—'}</td>
                <td className="p-3">{p.paidOn || '—'}</td>
                <td className="p-3 text-right space-x-2">
                  {p.status !== 'confirmado' && <button className={btnPrimary} onClick={() => mark(p.id, 'confirmado')}>Confirmar</button>}
                  {p.status === 'pendiente' && <button className={btn} onClick={() => mark(p.id, 'rechazado')}>Rechazar</button>}
                </td>
              </tr>
            ))}
            {items && items.length === 0 && <tr><td colSpan={6} className="p-6 text-center text-[#5c606b]">No hay pagos en este estado.</td></tr>}
          </tbody>
        </table>
      </div>
      <p className="text-xs text-[#5c606b]">Confirma un pago solo cuando veas el dinero en la cuenta. Al confirmar el pago del estudio, el caso pasa a "Estudio pagado" y ya se puede agendar la sesión.</p>
    </div>
  );
}

// ---------------- Ajustes ----------------
export function SettingsView() {
  const [settings, setSettings] = useState<Record<string, string> | null>(null);
  const [labels, setLabels] = useState<Record<string, string>>({});
  const [message, setMessage] = useState('');
  useEffect(() => {
    api('/settings').then((r) => {
      if (r.ok) { setSettings(r.data.settings); setLabels(r.data.labels); }
    });
  }, []);
  if (!settings) return <p className="text-sm text-[#5c606b]">Cargando…</p>;
  const save = async (event: React.FormEvent) => {
    event.preventDefault();
    const r = await api('/settings', 'PUT', settings);
    setMessage(r.ok ? 'Guardado.' : r.data.message || 'No se pudo guardar.');
  };
  return (
    <div className="space-y-4 max-w-xl">
      <h1 className="text-xl font-semibold text-[#111a4a]">Ajustes de pago</h1>
      <p className="text-sm text-[#5c606b]">Estos datos se usan en el mensaje "Datos para pagar el estudio" que reciben los clientes. Revísalos con cuidado.</p>
      <form onSubmit={save} className={`${card} p-4 space-y-3`}>
        {Object.keys(labels).map((key) => (
          <label key={key} className="block text-sm text-[#111a4a]">
            {labels[key]}
            <input className={`${field} block w-full mt-1`} value={settings[key] || ''} onChange={(e) => setSettings({ ...settings, [key]: e.target.value })} />
          </label>
        ))}
        <div className="flex items-center gap-3">
          <button className={btnPrimary}>Guardar</button>
          <span className="text-sm text-[#167e6c]" role="status">{message}</span>
        </div>
      </form>
    </div>
  );
}

// ---------------- Blocks inside a case ----------------
function PaymentBlock({ id, onChanged }: { id: string; onChanged: () => void }) {
  const [data, setData] = useState<any>(null);
  const [form, setForm] = useState({ amountCop: '', transferReference: '', paidOn: '' });
  const [error, setError] = useState('');
  const load = useCallback(() => { api(`/cases/${id}/payments`).then((r) => r.ok && setData(r.data)); }, [id]);
  useEffect(load, [load]);
  if (!data) return null;

  const submit = async (confirm: boolean) => {
    setError('');
    const r = await api(`/cases/${id}/payments`, 'POST', {
      amountCop: Number(form.amountCop || data.studyPrice),
      transferReference: form.transferReference,
      paidOn: form.paidOn || undefined,
      confirm
    });
    if (!r.ok) return setError(r.data.message || 'No se pudo registrar.');
    setForm({ amountCop: '', transferReference: '', paidOn: '' });
    load();
    onChanged();
  };
  const mark = async (pid: number, status: string) => {
    await api(`/payments/${pid}`, 'PATCH', { status });
    load();
    onChanged();
  };
  const [link, setLink] = useState('');
  const makeLink = async () => {
    setError('');
    const r = await api(`/cases/${id}/payments/mercadopago`, 'POST', { kind: 'estudio' });
    if (!r.ok) return setError(r.data.message || 'No se pudo crear el link.');
    setLink(r.data.url);
    load();
  };

  return (
    <section className={`${card} p-4 space-y-3`}>
      <h2 className="font-semibold text-[#111a4a]">Pago del estudio ({money(data.studyPrice)})</h2>
      <ul className="space-y-1 text-sm">
        {data.payments.filter((p: any) => p.kind === 'estudio').map((p: any) => (
          <li key={p.id} className="flex flex-wrap items-center justify-between gap-2">
            <span>{money(p.amountCop)} · {STATUS_TEXT[p.status]}{p.transferReference ? ` · ref. ${p.transferReference}` : ''}</span>
            {data.canManage && p.status !== 'confirmado' && <button className={btn} onClick={() => mark(p.id, 'confirmado')}>Confirmar</button>}
          </li>
        ))}
        {data.payments.filter((p: any) => p.kind === 'estudio').length === 0 && <li className="text-[#5c606b]">Aún no hay pagos registrados.</li>}
      </ul>
      {data.canManage && (
        <div className="flex flex-wrap items-end gap-2 border-t border-[#f0f0f3] pt-3">
          <label className="text-xs text-[#5c606b]">Valor<input className={`${field} block w-28`} inputMode="numeric" placeholder={String(data.studyPrice)} value={form.amountCop} onChange={(e) => setForm({ ...form, amountCop: e.target.value.replace(/\D/g, '') })} /></label>
          <label className="text-xs text-[#5c606b]">Referencia<input className={`${field} block w-36`} value={form.transferReference} onChange={(e) => setForm({ ...form, transferReference: e.target.value })} /></label>
          <label className="text-xs text-[#5c606b]">Fecha de pago<input type="date" className={`${field} block`} value={form.paidOn} onChange={(e) => setForm({ ...form, paidOn: e.target.value })} /></label>
          <button className={btn} onClick={() => submit(false)}>Registrar</button>
          <button className={btnPrimary} onClick={() => submit(true)}>Registrar y confirmar</button>
        </div>
      )}
      {data.canManage && data.mercadopagoEnabled && (
        <div className="border-t border-[#f0f0f3] pt-3 space-y-2">
          <button className={btn} onClick={makeLink}>Generar link de Mercado Pago</button>
          {link && (
            <p className="text-xs text-[#5c606b] break-all">
              {link}
              <br />Envíalo con la plantilla "Link de pago". El pago se confirma solo cuando Mercado Pago lo aprueba.
            </p>
          )}
        </div>
      )}
      <Message text={error} />
    </section>
  );
}

function AppointmentBlock({ id, onChanged }: { id: string; onChanged: () => void }) {
  const [data, setData] = useState<any>(null);
  const [when, setWhen] = useState('');
  const [error, setError] = useState('');
  const [closing, setClosing] = useState<any>(null);
  const [decision, setDecision] = useState('viable');
  const [summary, setSummary] = useState('');
  const load = useCallback(() => { api(`/cases/${id}/appointments`).then((r) => r.ok && setData(r.data)); }, [id]);
  useEffect(load, [load]);
  if (!data) return null;
  const active = data.appointments.find((a: any) => a.status === 'programada');

  const schedule = async () => {
    setError('');
    const r = await api(`/cases/${id}/appointments`, 'POST', { startsAt: when });
    if (!r.ok) return setError(r.data.message || 'No se pudo agendar.');
    setWhen('');
    load();
    onChanged();
  };
  const close = async (status: string) => {
    setError('');
    const r = await api(`/appointments/${closing.id}`, 'PATCH', { status, decision: status === 'realizada' ? decision : undefined, summary });
    if (!r.ok) return setError(r.data.message || 'No se pudo cerrar.');
    setClosing(null);
    setSummary('');
    load();
    onChanged();
  };

  return (
    <section className={`${card} p-4 space-y-3`}>
      <h2 className="font-semibold text-[#111a4a]">Cita del estudio inicial (45 min)</h2>
      {active ? (
        <div className="text-sm space-y-2">
          <p className="text-[#111a4a]"><strong>{dateTimeLabel(active.startsAt)}</strong> · con {active.advisorName}</p>
          {data.canSchedule && !closing && <button className={btn} onClick={() => setClosing(active)}>Cerrar o cancelar cita</button>}
        </div>
      ) : (
        <p className="text-sm text-[#5c606b]">No hay cita programada.</p>
      )}
      {closing && (
        <div className="space-y-2 border-t border-[#f0f0f3] pt-3 text-sm">
          <label className="block">Resultado de la sesión
            <select className={`${field} block mt-1`} value={decision} onChange={(e) => setDecision(e.target.value)}>
              <option value="viable">El caso es viable</option>
              <option value="no_viable">El caso no es viable</option>
              <option value="falta_info">Falta información</option>
            </select>
          </label>
          <label className="block">Resumen (sin datos de salud ni documentos)
            <textarea className="block w-full mt-1 rounded-[8px] border border-[#e3e4e8] p-2 text-sm" rows={3} maxLength={2000} value={summary} onChange={(e) => setSummary(e.target.value)} />
          </label>
          <div className="flex flex-wrap gap-2">
            <button className={btnPrimary} onClick={() => close('realizada')}>Sesión realizada</button>
            <button className={btn} onClick={() => close('no_asistio')}>No asistió</button>
            <button className={btn} onClick={() => close('cancelada')}>Cancelar cita</button>
            <button className={btn} onClick={() => setClosing(null)}>Volver</button>
          </div>
        </div>
      )}
      {data.canSchedule && !closing && (
        data.studyPaid ? (
          <div className="flex flex-wrap items-end gap-2 border-t border-[#f0f0f3] pt-3">
            <label className="text-xs text-[#5c606b]">{active ? 'Reprogramar para' : 'Agendar para'} (hora de Colombia)
              <input type="datetime-local" step={900} className={`${field} block`} value={when} onChange={(e) => setWhen(e.target.value)} />
            </label>
            <button className={btnPrimary} disabled={!when} onClick={schedule}>{active ? 'Reprogramar' : 'Agendar'}</button>
          </div>
        ) : (
          <p className="text-sm text-[#b54708] border-t border-[#f0f0f3] pt-3">Para agendar, primero debe estar confirmado el pago del estudio.</p>
        )
      )}
      <ul className="text-xs text-[#5c606b] space-y-1">
        {data.appointments.filter((a: any) => a.status !== 'programada').map((a: any) => (
          <li key={a.id}>{dateTimeLabel(a.startsAt)} · {STATUS_TEXT[a.status]}{a.decision ? ` · ${a.decision.replace('_', ' ')}` : ''}{a.summary ? ` — ${a.summary}` : ''}</li>
        ))}
      </ul>
      <Message text={error} />
    </section>
  );
}

const TEMPLATE_CHOICES: Array<[string, string]> = [
  ['primer_contacto', 'Primer contacto'],
  ['datos_pago', 'Datos para pagar el estudio (transferencia)'],
  ['link_pago', 'Link de pago (Mercado Pago)'],
  ['confirmar_cita', 'Confirmar la cita'],
  ['pedir_documentos', 'Pedir documentos pendientes'],
  ['aviso_avance', 'Aviso de avance']
];

function MessagesBlock({ id }: { id: string }) {
  const [template, setTemplate] = useState('primer_contacto');
  const [preview, setPreview] = useState<any>(null);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  useEffect(() => {
    setPreview(null);
    setError('');
    setNotice('');
    api(`/cases/${id}/messages/${template}`).then((r) => (r.ok ? setPreview(r.data) : setError(r.data.message || 'No disponible.')));
  }, [id, template]);

  const send = async () => {
    setNotice('');
    const r = await api(`/cases/${id}/messages/${template}`, 'POST');
    if (r.ok) setNotice('Correo enviado.');
    else setError(r.data.message || 'No se pudo enviar.');
  };
  const copy = async () => {
    await navigator.clipboard.writeText(`${preview.subject}\n\n${preview.body}`);
    setNotice('Mensaje copiado.');
  };

  return (
    <section className={`${card} p-4 space-y-3 lg:col-span-2`}>
      <h2 className="font-semibold text-[#111a4a]">Mensajes al cliente</h2>
      <select aria-label="Plantilla" className={field} value={template} onChange={(e) => setTemplate(e.target.value)}>
        {TEMPLATE_CHOICES.map(([key, label]) => <option key={key} value={key}>{label}</option>)}
      </select>
      <Message text={error} />
      {preview && (
        <>
          <pre className="whitespace-pre-wrap text-sm bg-[#f6f6f8] border border-[#e3e4e8] rounded-[8px] p-3 text-[#111a4a] font-sans">{`${preview.subject}\n\n${preview.body}`}</pre>
          <div className="flex flex-wrap items-center gap-2">
            <button className={btnPrimary} disabled={!preview.hasEmail} onClick={send}>Enviar por correo</button>
            {preview.whatsapp && (
              <a className={btn + ' inline-flex items-center'} href={`${preview.whatsapp}?text=${encodeURIComponent(preview.body)}`} target="_blank" rel="noopener noreferrer">Abrir en WhatsApp</a>
            )}
            <button className={btn} onClick={copy}>Copiar</button>
            {!preview.hasEmail && <span className="text-xs text-[#b54708]">El cliente no dejó correo.</span>}
            <span className="text-sm text-[#167e6c]" role="status">{notice}</span>
          </div>
          <p className="text-xs text-[#5c606b]">Revisa el texto antes de enviarlo. Nunca pidas cédulas ni historias clínicas por correo o WhatsApp.</p>
        </>
      )}
    </section>
  );
}

export function CaseOperations({ id, user, canWork, onChanged }: { id: string; user: StaffUser; canWork: boolean; onChanged: () => void }) {
  const canMessage = canWork || user.role === 'administracion';
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
      <PaymentBlock id={id} onChanged={onChanged} />
      <AppointmentBlock id={id} onChanged={onChanged} />
      {user.role !== 'administracion' && <ReferralBlock id={id} onChanged={onChanged} />}
      {user.role !== 'asesor' && <FeeBlock id={id} onChanged={onChanged} />}
      {canMessage && <MessagesBlock id={id} />}
    </div>
  );
}
