import React, { useState } from 'react';
import { api, CATEGORY_LABELS } from './api';
import type { StaffUser } from './AuthScreens';

const card = 'bg-white border border-[#e3e4e8] rounded-[8px]';
const btn =
  'h-9 px-3 rounded-[8px] border border-[#e3e4e8] bg-white text-sm font-medium text-[#111a4a] hover:bg-[#f6f6f8] disabled:opacity-50';
const btnPrimary = 'h-9 px-3 rounded-[8px] bg-[#111a4a] text-white text-sm font-semibold hover:bg-[#1e4199] disabled:opacity-50';
const field = 'h-9 w-full rounded-[8px] border border-[#e3e4e8] bg-white px-2 text-sm text-[#111a4a]';

const CHANNELS: Record<string, string> = { whatsapp: 'WhatsApp', llamada: 'Llamada', correo: 'Correo' };
const initial = {
  category: 'vehiculos',
  fullName: '',
  phone: '',
  email: '',
  city: '',
  incidentDate: '',
  incidentType: '',
  insurerName: '',
  preferredChannel: '',
  briefDescription: '',
  consentConfirmed: false,
  sensitiveConfirmed: false
};

export function NewCaseView({ user, go }: { user: StaffUser; go: (to: string) => void }) {
  const [form, setForm] = useState<any>(initial);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const set = (key: string, value: unknown) => setForm((f: any) => ({ ...f, [key]: value }));
  const err = (key: string) => (errors[key] ? <span className="block text-xs text-[#b42318] mt-1">{errors[key]}</span> : null);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setBusy(true);
    setMessage('');
    setErrors({});
    const payload = { ...form };
    for (const k of Object.keys(payload)) if (payload[k] === '') delete payload[k];
    const r = await api('/cases', 'POST', payload);
    setBusy(false);
    if (r.ok) return go(`/interno/casos/${r.data.id}`);
    setErrors(r.data.errors || {});
    setMessage(r.data.message || 'No se pudo crear el caso.');
  };

  return (
    <div className="space-y-4 max-w-3xl">
      <div>
        <h1 className="text-xl font-semibold text-[#111a4a]">Nuevo caso</h1>
        <p className="text-sm text-[#5c606b]">Para clientes que llegan por llamada, WhatsApp o en persona. {user.role === 'asesor' ? 'El caso quedará asignado a ti.' : 'Después puedes asignarlo desde el caso.'}</p>
      </div>
      <form onSubmit={submit} className={`${card} p-5 grid grid-cols-1 sm:grid-cols-2 gap-4`}>
        <label className="text-sm text-[#111a4a]">Categoría
          <select className={`${field} mt-1`} value={form.category} onChange={(e) => set('category', e.target.value)}>
            {Object.entries(CATEGORY_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </select>{err('category')}
        </label>
        <label className="text-sm text-[#111a4a]">Nombre completo
          <input className={`${field} mt-1`} value={form.fullName} onChange={(e) => set('fullName', e.target.value)} />{err('fullName')}
        </label>
        <label className="text-sm text-[#111a4a]">Teléfono
          <input className={`${field} mt-1`} inputMode="tel" value={form.phone} onChange={(e) => set('phone', e.target.value)} />{err('phone')}
        </label>
        <label className="text-sm text-[#111a4a]">Correo (opcional)
          <input type="email" className={`${field} mt-1`} value={form.email} onChange={(e) => set('email', e.target.value)} />{err('email')}
        </label>
        <label className="text-sm text-[#111a4a]">Ciudad
          <input className={`${field} mt-1`} value={form.city} onChange={(e) => set('city', e.target.value)} />{err('city')}
        </label>
        <label className="text-sm text-[#111a4a]">Canal preferido (opcional)
          <select className={`${field} mt-1`} value={form.preferredChannel} onChange={(e) => set('preferredChannel', e.target.value)}>
            <option value="">Sin definir</option>
            {Object.entries(CHANNELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </select>
        </label>
        <label className="text-sm text-[#111a4a]">Fecha del hecho (opcional)
          <input type="date" className={`${field} mt-1`} value={form.incidentDate} onChange={(e) => set('incidentDate', e.target.value)} />{err('incidentDate')}
        </label>
        <label className="text-sm text-[#111a4a]">Tipo de hecho (opcional)
          <input className={`${field} mt-1`} value={form.incidentType} onChange={(e) => set('incidentType', e.target.value)} />{err('incidentType')}
        </label>
        <label className="text-sm text-[#111a4a] sm:col-span-2">Aseguradora (opcional)
          <input className={`${field} mt-1`} value={form.insurerName} onChange={(e) => set('insurerName', e.target.value)} />{err('insurerName')}
        </label>
        <label className="text-sm text-[#111a4a] sm:col-span-2">Qué pasó (mínimo 15 caracteres)
          <textarea rows={4} maxLength={2000} className="mt-1 w-full rounded-[8px] border border-[#e3e4e8] p-2 text-sm" value={form.briefDescription} onChange={(e) => set('briefDescription', e.target.value)} />{err('briefDescription')}
        </label>
        <div className="sm:col-span-2 space-y-2 border-t border-[#f0f0f3] pt-3">
          <label className="flex items-start gap-2 text-sm text-[#111a4a]">
            <input type="checkbox" className="mt-1" checked={form.consentConfirmed} onChange={(e) => set('consentConfirmed', e.target.checked)} />
            <span>El cliente autorizó el tratamiento de sus datos personales según la política de privacidad de NEXO.{err('consentConfirmed')}</span>
          </label>
          {form.category === 'lesiones' && (
            <label className="flex items-start gap-2 text-sm text-[#111a4a]">
              <input type="checkbox" className="mt-1" checked={form.sensitiveConfirmed} onChange={(e) => set('sensitiveConfirmed', e.target.checked)} />
              <span>El cliente autorizó el tratamiento de datos sensibles (salud).{err('sensitiveConfirmed')}</span>
            </label>
          )}
        </div>
        {message && <p role="alert" className="sm:col-span-2 text-sm text-[#b42318]">{message}</p>}
        <div className="sm:col-span-2 flex gap-2">
          <button className={btnPrimary} disabled={busy}>Crear caso</button>
          <button type="button" className={btn} onClick={() => go('/interno/solicitudes')}>Cancelar</button>
        </div>
      </form>
    </div>
  );
}

export function DeleteCase({ id, referenceCode, go }: { id: string; referenceCode: string; go: (to: string) => void }) {
  const [open, setOpen] = useState(false);
  const [code, setCode] = useState('');
  const [error, setError] = useState('');

  const remove = async () => {
    const r = await api(`/cases/${id}`, 'DELETE', { confirmCode: code });
    if (!r.ok) return setError(r.data.message || 'No se pudo eliminar.');
    go('/interno/solicitudes');
  };

  if (!open) return <button className="text-sm text-[#b42318] underline" onClick={() => setOpen(true)}>Eliminar este caso…</button>;
  return (
    <div className="rounded-[8px] border border-[#f3c1bb] bg-[#fff6f5] p-4 space-y-2 text-sm">
      <p className="text-[#111a4a]">Se borrará el caso con sus pagos, citas, notas y honorarios. <strong>No se puede deshacer.</strong> Para confirmar, escribe el código <span className="font-mono">{referenceCode}</span>.</p>
      <div className="flex flex-wrap gap-2">
        <input aria-label="Código del caso" className="h-9 rounded-[8px] border border-[#e3e4e8] px-2 w-64 font-mono text-sm" value={code} onChange={(e) => setCode(e.target.value)} />
        <button className="h-9 px-3 rounded-[8px] bg-[#b42318] text-white text-sm font-semibold disabled:opacity-50" disabled={!code.trim()} onClick={remove}>Eliminar definitivamente</button>
        <button className={btn} onClick={() => { setOpen(false); setCode(''); setError(''); }}>Cancelar</button>
      </div>
      {error && <p role="alert" className="text-[#b42318]">{error}</p>}
    </div>
  );
}
