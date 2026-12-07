import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  Banknote,
  CalendarDays,
  CalendarClock,
  FolderOpen,
  Hourglass,
  Inbox,
  type LucideIcon
} from 'lucide-react';
import { api, CATEGORY_LABELS } from './api';
import type { StaffUser } from './AuthScreens';

type Kpi = { id: string; label: string; value: number; format?: 'number' | 'cop'; hint: string; tone: string; to: string };
type Point = { date: string; count: number };
type Stage = { id: string; label: string; count: number };
type Attention = {
  id: number;
  referenceCode: string;
  fullName: string;
  category: string;
  status: string;
  assignedName: string | null;
  waitHours: number;
  priority: 'alta' | 'media' | 'baja';
  reason: string;
};
type Upcoming = { id: number; caseId: number; startsAt: string; fullName: string; advisorName: string | null; status: string };
type DashboardData = {
  kpis: Kpi[];
  series: Record<'7' | '30' | '90', Point[]>;
  stages: Stage[];
  attention: Attention[];
  upcoming: Upcoming[];
};

const INDIGO = '#5B5DF5';
const NAVY = '#111a4a';
const GREEN = '#0A621A';
const cardCls = 'bg-white border border-[#e3e4e8] rounded-[12px]';

const KPI_STYLE: Record<string, { icon: LucideIcon; bg: string; fg: string }> = {
  nuevas: { icon: Inbox, bg: '#eef0ff', fg: INDIGO },
  activos: { icon: FolderOpen, bg: '#e8eaf3', fg: NAVY },
  estudios: { icon: Banknote, bg: '#e6f4ea', fg: GREEN },
  honorarios: { icon: Hourglass, bg: '#fff1e0', fg: '#b54708' },
  mis_casos: { icon: FolderOpen, bg: '#eef0ff', fg: INDIGO },
  sin_atender: { icon: AlertTriangle, bg: '#fdecec', fg: '#b42318' },
  citas_semana: { icon: CalendarDays, bg: '#e8eaf3', fg: NAVY },
  detenidos: { icon: Hourglass, bg: '#fff1e0', fg: '#b54708' }
};

const PRIORITY: Record<Attention['priority'], { label: string; bg: string; fg: string }> = {
  alta: { label: 'Alta', bg: '#fdecec', fg: '#b42318' },
  media: { label: 'Media', bg: '#fff1e0', fg: '#b54708' },
  baja: { label: 'Baja', bg: '#eef0ff', fg: '#4b4fd6' }
};

const APPT_STATUS: Record<string, string> = { programada: 'Programada', realizada: 'Realizada', cancelada: 'Cancelada', no_asistio: 'No asistió' };

const cop = (n: number) => new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 }).format(n);
const formatKpi = (k: Kpi) => (k.format === 'cop' ? cop(k.value) : new Intl.NumberFormat('es-CO').format(k.value));

const waitLabel = (hours: number) => (hours < 48 ? `${Math.max(1, Math.round(hours))} h` : `${Math.round(hours / 24)} días`);

const dayLabel = (date: string, opts: Intl.DateTimeFormatOptions) =>
  new Date(`${date}T00:00:00Z`).toLocaleDateString('es-CO', { ...opts, timeZone: 'UTC' });

const bogotaKey = (d: Date) => new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Bogota' }).format(d);

function apptWhen(iso: string) {
  const d = new Date(iso);
  const time = d.toLocaleTimeString('es-CO', { hour: '2-digit', minute: '2-digit', timeZone: 'America/Bogota' });
  const key = bogotaKey(d);
  const now = new Date();
  let day: string;
  if (key === bogotaKey(now)) day = 'Hoy';
  else if (key === bogotaKey(new Date(now.getTime() + 24 * 3600 * 1000))) day = 'Mañana';
  else day = d.toLocaleDateString('es-CO', { weekday: 'short', day: 'numeric', month: 'short', timeZone: 'America/Bogota' });
  return { day, time };
}

// ---------- Area chart (plain SVG) ----------
const W = 640;
const H = 240;
const PAD = { top: 16, right: 16, bottom: 28, left: 34 };

function AreaChart({ points }: { points: Point[] }) {
  const [hover, setHover] = useState<number | null>(null);
  const total = points.reduce((s, p) => s + p.count, 0);
  const max = Math.max(...points.map((p) => p.count), 0);
  const step = Math.max(1, Math.ceil(max / 4));
  const top = step * 4;
  const innerW = W - PAD.left - PAD.right;
  const innerH = H - PAD.top - PAD.bottom;
  const x = (i: number) => PAD.left + (points.length > 1 ? (i / (points.length - 1)) * innerW : innerW / 2);
  const y = (v: number) => PAD.top + innerH - (v / top) * innerH;

  const line = points
    .map((p, i) => {
      if (i === 0) return `M ${x(0)} ${y(p.count)}`;
      const mx = (x(i - 1) + x(i)) / 2;
      return `C ${mx} ${y(points[i - 1].count)} ${mx} ${y(p.count)} ${x(i)} ${y(p.count)}`;
    })
    .join(' ');
  const area = points.length ? `${line} L ${x(points.length - 1)} ${y(0)} L ${x(0)} ${y(0)} Z` : '';

  const labelEvery = points.length <= 7 ? 1 : Math.ceil(points.length / 6);
  const labelOpts: Intl.DateTimeFormatOptions = points.length <= 7 ? { weekday: 'short' } : { day: 'numeric', month: 'short' };

  const onMove = (e: React.PointerEvent<SVGSVGElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const px = ((e.clientX - rect.left) / rect.width) * W;
    const i = Math.round(((px - PAD.left) / innerW) * (points.length - 1));
    setHover(Math.min(points.length - 1, Math.max(0, i)));
  };

  const hp = hover !== null ? points[hover] : null;
  const tipLeft = hover !== null ? (x(hover) / W) * 100 : 0;

  return (
    <div className="relative">
      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="w-full h-auto touch-pan-y"
        role="img"
        aria-label={`Solicitudes recibidas en el periodo: ${total} en total`}
        onPointerMove={onMove}
        onPointerLeave={() => setHover(null)}
      >
        <defs>
          <linearGradient id="dash-area" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={INDIGO} stopOpacity="0.28" />
            <stop offset="100%" stopColor={INDIGO} stopOpacity="0.02" />
          </linearGradient>
        </defs>
        {[0, 1, 2, 3, 4].map((t) => (
          <g key={t}>
            <line x1={PAD.left} x2={W - PAD.right} y1={y(t * step)} y2={y(t * step)} stroke="#e3e4e8" strokeDasharray={t === 0 ? undefined : '3 4'} />
            <text x={PAD.left - 8} y={y(t * step) + 4} textAnchor="end" fontSize="11" fill="#5c606b">{t * step}</text>
          </g>
        ))}
        {points.map((p, i) =>
          i % labelEvery === 0 || i === points.length - 1 ? (
            <text key={p.date} x={x(i)} y={H - 8} textAnchor="middle" fontSize="11" fill="#5c606b">{dayLabel(p.date, labelOpts)}</text>
          ) : null
        )}
        {area && <path d={area} fill="url(#dash-area)" />}
        {line && <path d={line} fill="none" stroke={INDIGO} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />}
        {hover !== null && hp && (
          <g>
            <line x1={x(hover)} x2={x(hover)} y1={PAD.top} y2={y(0)} stroke="#9FA1F5" strokeDasharray="3 3" />
            <circle cx={x(hover)} cy={y(hp.count)} r="5" fill="#fff" stroke={INDIGO} strokeWidth="2.5" />
          </g>
        )}
      </svg>
      {hp && (
        <div
          className="pointer-events-none absolute -top-1 z-10 -translate-x-1/2 rounded-[8px] bg-[#111a4a] px-3 py-1.5 text-xs text-white shadow"
          style={{ left: `${Math.min(88, Math.max(12, tipLeft))}%` }}
        >
          <div className="font-semibold">{hp.count} {hp.count === 1 ? 'solicitud' : 'solicitudes'}</div>
          <div className="text-[#c5ccec]">{dayLabel(hp.date, { weekday: 'short', day: 'numeric', month: 'long' })}</div>
        </div>
      )}
      {total === 0 && (
        <p className="absolute inset-x-0 top-1/3 text-center text-sm text-[#5c606b]">Aún no hay solicitudes en este periodo.</p>
      )}
    </div>
  );
}

// ---------- Pieces ----------
function Skeleton() {
  return (
    <div className="space-y-4 animate-pulse" aria-busy="true" aria-label="Cargando tablero">
      <div className="h-8 w-64 rounded bg-[#e3e4e8]" />
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-3 sm:gap-4">
        {[0, 1, 2, 3].map((i) => <div key={i} className="h-28 rounded-[12px] bg-[#e3e4e8]" />)}
      </div>
      <div className="grid xl:grid-cols-3 gap-4">
        <div className="xl:col-span-2 h-72 rounded-[12px] bg-[#e3e4e8]" />
        <div className="h-72 rounded-[12px] bg-[#e3e4e8]" />
      </div>
    </div>
  );
}

function KpiCard({ kpi, go }: { kpi: Kpi; go: (to: string) => void }) {
  const style = KPI_STYLE[kpi.id] || KPI_STYLE.activos;
  const Icon = style.icon;
  return (
    <a
      href={kpi.to}
      onClick={(e) => { e.preventDefault(); go(kpi.to); }}
      className={`${cardCls} p-4 sm:p-5 block hover:border-[#9FA1F5] transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#5B5DF5]`}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="text-xs sm:text-sm text-[#5c606b] leading-snug">{kpi.label}</div>
        <span className="h-9 w-9 shrink-0 rounded-[10px] flex items-center justify-center" style={{ background: style.bg, color: style.fg }}>
          <Icon size={18} aria-hidden />
        </span>
      </div>
      <div className="mt-2 text-xl sm:text-2xl font-semibold text-[#111a4a] break-words">{formatKpi(kpi)}</div>
      <div className="mt-1 text-xs text-[#5c606b]">{kpi.hint}</div>
    </a>
  );
}

const PERIODS: { id: '7' | '30' | '90'; label: string }[] = [
  { id: '7', label: '7 días' },
  { id: '30', label: '30 días' },
  { id: '90', label: '90 días' }
];

export function DashboardView({ go, user }: { go: (to: string) => void; user: StaffUser }) {
  const [data, setData] = useState<DashboardData | null>(null);
  const [error, setError] = useState('');
  const [period, setPeriod] = useState<'7' | '30' | '90'>('30');

  const load = () => {
    setError('');
    api<any>('/dashboard').then((res) => {
      if (res.ok && res.data?.ok) setData(res.data as DashboardData);
      else setError(res.data?.message || 'No pudimos cargar el tablero. Intenta de nuevo.');
    });
  };
  useEffect(load, []);

  const points = data?.series?.[period] || [];
  const periodTotal = useMemo(() => points.reduce((s, p) => s + p.count, 0), [points]);
  const stageMax = useMemo(() => Math.max(1, ...(data?.stages || []).map((s) => s.count)), [data]);
  const firstName = user.name.split(' ')[0] || user.name;
  const todayLabel = new Date().toLocaleDateString('es-CO', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'America/Bogota' });

  if (error) {
    return (
      <div className={`${cardCls} p-6 text-sm`} role="alert">
        <p className="text-[#b42318]">{error}</p>
        <button onClick={() => { setData(null); load(); }} className="mt-3 h-9 px-4 rounded-[8px] bg-[#5B5DF5] text-white font-medium hover:bg-[#4a4cdc]">Reintentar</button>
      </div>
    );
  }
  if (!data) return <Skeleton />;

  const stageTotal = data.stages.reduce((s, st) => s + st.count, 0);

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl sm:text-2xl font-semibold text-[#111a4a]">Bienvenido, {firstName}</h1>
        <p className="text-sm text-[#5c606b]">Este es el resumen de tu operación para {todayLabel}.</p>
      </div>

      <section aria-label="Indicadores" className="grid grid-cols-2 xl:grid-cols-4 gap-3 sm:gap-4">
        {data.kpis.map((k) => <KpiCard key={k.id} kpi={k} go={go} />)}
      </section>

      <div className="grid xl:grid-cols-3 gap-4">
        <section className={`${cardCls} p-4 sm:p-5 xl:col-span-2`} aria-label="Solicitudes recibidas">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
            <div>
              <h2 className="font-semibold text-[#111a4a]">Solicitudes recibidas</h2>
              <p className="text-xs text-[#5c606b]">{periodTotal} {periodTotal === 1 ? 'solicitud' : 'solicitudes'} en los últimos {period} días</p>
            </div>
            <div role="group" aria-label="Periodo" className="inline-flex rounded-[8px] border border-[#e3e4e8] p-0.5 bg-[#f4f5f8]">
              {PERIODS.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  aria-pressed={period === p.id}
                  onClick={() => setPeriod(p.id)}
                  className={`px-3 h-8 rounded-[6px] text-xs font-medium transition-colors ${period === p.id ? 'bg-white text-[#5B5DF5] shadow-sm' : 'text-[#5c606b] hover:text-[#111a4a]'}`}
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>
          <AreaChart points={points} />
        </section>

        <section className={`${cardCls} p-4 sm:p-5`} aria-label="Casos por etapa">
          <h2 className="font-semibold text-[#111a4a]">Casos por etapa</h2>
          <p className="text-xs text-[#5c606b] mb-4">{stageTotal} {stageTotal === 1 ? 'caso' : 'casos'} en total</p>
          {stageTotal === 0 ? (
            <p className="text-sm text-[#5c606b]">Todavía no hay casos registrados.</p>
          ) : (
            <ul className="space-y-3">
              {data.stages.map((s) => (
                <li key={s.id}>
                  <div className="flex items-center justify-between text-xs mb-1">
                    <span className="text-[#111a4a]">{s.label}</span>
                    <span className="font-semibold text-[#111a4a]">{s.count}</span>
                  </div>
                  <div className="h-2 rounded-full bg-[#eceef5] overflow-hidden" role="progressbar" aria-label={s.label} aria-valuemin={0} aria-valuemax={stageMax} aria-valuenow={s.count}>
                    <div
                      className="h-full rounded-full"
                      style={{ width: `${(s.count / stageMax) * 100}%`, background: s.id.startsWith('cerrado') ? '#9FA1F5' : INDIGO }}
                    />
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      <div className="grid xl:grid-cols-3 gap-4">
        <section className={`${cardCls} xl:col-span-2 overflow-hidden`} aria-label="Casos que requieren atención">
          <div className="p-4 sm:p-5 pb-3">
            <h2 className="font-semibold text-[#111a4a]">Casos que requieren atención</h2>
            <p className="text-xs text-[#5c606b]">Solicitudes sin primer contacto por más de 24 horas y casos detenidos más de 7 días.</p>
          </div>
          {data.attention.length === 0 ? (
            <p className="px-5 pb-6 text-sm text-[#0A621A]">Todo al día: no hay casos pendientes de atención.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm min-w-[640px]">
                <thead>
                  <tr className="text-left text-xs text-[#5c606b] border-y border-[#e3e4e8] bg-[#fafafc]">
                    <th className="px-4 py-2 font-medium">Caso</th>
                    <th className="px-4 py-2 font-medium">Motivo</th>
                    <th className="px-4 py-2 font-medium">Prioridad</th>
                    <th className="px-4 py-2 font-medium">Espera</th>
                    <th className="px-4 py-2 font-medium"><span className="sr-only">Acciones</span></th>
                  </tr>
                </thead>
                <tbody>
                  {data.attention.map((c) => {
                    const p = PRIORITY[c.priority];
                    return (
                      <tr key={c.id} className="border-b border-[#f0f0f3] last:border-0">
                        <td className="px-4 py-3">
                          <div className="font-medium text-[#111a4a]">{c.fullName}</div>
                          <div className="text-xs text-[#5c606b]"><span className="font-mono">{c.referenceCode}</span> · {CATEGORY_LABELS[c.category] || c.category}</div>
                        </td>
                        <td className="px-4 py-3 text-[#5c606b]">
                          {c.reason}
                          <div className="text-xs">{c.assignedName ? `Asignado a ${c.assignedName}` : 'Sin asignar'}</div>
                        </td>
                        <td className="px-4 py-3">
                          <span className="inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold" style={{ background: p.bg, color: p.fg }}>{p.label}</span>
                        </td>
                        <td className="px-4 py-3 text-[#111a4a] whitespace-nowrap">{waitLabel(c.waitHours)}</td>
                        <td className="px-4 py-3 text-right">
                          <button
                            onClick={() => go(`/interno/casos/${c.id}`)}
                            aria-label={`Ver caso ${c.referenceCode}`}
                            className="h-8 px-3 rounded-[8px] border border-[#e3e4e8] text-xs font-medium text-[#5B5DF5] hover:bg-[#eef0ff]"
                          >
                            Ver
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <section className={`${cardCls} p-4 sm:p-5`} aria-label="Próximas citas">
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-semibold text-[#111a4a]">Próximas citas</h2>
            <button onClick={() => go('/interno/agenda')} className="text-xs font-medium text-[#5B5DF5] hover:underline">Ver agenda</button>
          </div>
          {data.upcoming.length === 0 ? (
            <p className="text-sm text-[#5c606b] flex items-start gap-2"><CalendarClock size={16} className="mt-0.5 shrink-0" aria-hidden /> No hay citas programadas por ahora.</p>
          ) : (
            <ul className="divide-y divide-[#f0f0f3]">
              {data.upcoming.map((a) => {
                const when = apptWhen(a.startsAt);
                return (
                  <li key={a.id}>
                    <button onClick={() => go(`/interno/casos/${a.caseId}`)} className="w-full flex items-center gap-3 py-3 text-left hover:bg-[#fafafc] rounded-[8px]">
                      <div className="w-16 shrink-0 text-center rounded-[8px] bg-[#eef0ff] py-1.5">
                        <div className="text-[10px] uppercase text-[#5B5DF5]">{when.day}</div>
                        <div className="text-sm font-semibold text-[#5B5DF5]">{when.time}</div>
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="truncate text-sm font-medium text-[#111a4a]">{a.fullName}</div>
                        <div className="truncate text-xs text-[#5c606b]">{a.advisorName ? `Asesor: ${a.advisorName}` : 'Sin asesor'}</div>
                      </div>
                      <span className="shrink-0 rounded-full bg-[#e6f4ea] px-2 py-0.5 text-[11px] font-semibold text-[#0A621A]">{APPT_STATUS[a.status] || a.status}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
