// Dashboard data: indicators, requests series, stage counts, cases needing attention and upcoming sessions.
// No sensitive personal data (phone, email, narrative) is returned by this endpoint.
import { STAGES } from '../../shared/cases.js';
import { feeDue } from '../../shared/fees.js';

const CLOSED = ['cerrado', 'cerrado_orientacion'];
const BOGOTA_OFFSET_MS = -5 * 60 * 60 * 1000; // Colombia has no daylight saving time.
const DAY_MS = 24 * 60 * 60 * 1000;
const PRIORITY_RANK = { alta: 0, media: 1, baja: 2 };

/** Date (YYYY-MM-DD) in Colombia for a Date or epoch ms. */
export function bogotaDate(value = new Date()) {
  const ms = value instanceof Date ? value.getTime() : Number(value);
  return new Date(ms + BOGOTA_OFFSET_MS).toISOString().slice(0, 10);
}

/**
 * Priority of a case that needs attention.
 * kind 'sin_atender': new request without contact (alta after 48 h, otherwise media).
 * kind 'detenido': no activity (media after 14 days, otherwise baja).
 */
export function priorityFor(waitHours, kind) {
  const hours = Number(waitHours) || 0;
  if (kind === 'sin_atender') return hours > 48 ? 'alta' : 'media';
  return hours > 14 * 24 ? 'media' : 'baja';
}

/** Fills missing days with zero. `rows` is [{ date, count }]; `today` is YYYY-MM-DD (Colombia). Oldest first. */
export function fillSeries(rows, days, today) {
  const counts = new Map();
  for (const row of rows || []) counts.set(row.date, (counts.get(row.date) || 0) + Number(row.count || 0));
  const end = Date.parse(`${today}T00:00:00Z`);
  const out = [];
  for (let i = days - 1; i >= 0; i -= 1) {
    const date = new Date(end - i * DAY_MS).toISOString().slice(0, 10);
    out.push({ date, count: counts.get(date) || 0 });
  }
  return out;
}

/** Orders attention rows by priority, then by waiting time (longest first), and keeps `limit`. */
export function rankAttention(items, limit = 8) {
  return [...items]
    .sort((a, b) => PRIORITY_RANK[a.priority] - PRIORITY_RANK[b.priority] || b.waitHours - a.waitHours)
    .slice(0, limit);
}

/** Start of the current month in Colombia, as a UTC SQL datetime ('YYYY-MM-DD HH:MM:SS'). */
export function monthStartUtc(now = new Date()) {
  return `${bogotaDate(now).slice(0, 7)}-01 05:00:00`;
}

export function addDashboardRoutes(router, { pool, auth, wrap }) {
  router.get('/dashboard', auth, wrap(async (req, res) => {
    const role = req.user.role;
    const isAdvisor = role === 'asesor';
    const money = role === 'gerencia' || role === 'administracion';
    const now = new Date();
    const today = bogotaDate(now);

    // Advisors see their own cases plus the unassigned ones; the others see everything.
    const scopeSql = isAdvisor ? '(s.assigned_to = ? OR s.assigned_to IS NULL)' : '1 = 1';
    const scopeParams = isAdvisor ? [req.user.id] : [];

    // ---- Requests per day (last 90 days), grouped in JS using Colombia time ----
    const [createdRows] = await pool.execute(
      `SELECT UNIX_TIMESTAMP(s.created_at) AS ts FROM intake_submissions s
       WHERE ${scopeSql} AND s.created_at >= (NOW() - INTERVAL 92 DAY) LIMIT 50000`,
      scopeParams
    );
    const perDay = new Map();
    for (const row of createdRows) {
      const date = bogotaDate(Number(row.ts) * 1000);
      perDay.set(date, (perDay.get(date) || 0) + 1);
    }
    const dayRows = [...perDay].map(([date, count]) => ({ date, count }));
    const series = { 7: fillSeries(dayRows, 7, today), 30: fillSeries(dayRows, 30, today), 90: fillSeries(dayRows, 90, today) };
    const newLast7 = series[7].reduce((sum, d) => sum + d.count, 0);

    // ---- Stages ----
    const [stageRows] = await pool.execute(
      `SELECT s.status, COUNT(*) AS n FROM intake_submissions s WHERE ${scopeSql} GROUP BY s.status`,
      scopeParams
    );
    const byStage = Object.fromEntries(stageRows.map((r) => [r.status, Number(r.n)]));
    const stages = STAGES.map((s) => ({ id: s.id, label: s.label, count: byStage[s.id] || 0 }));
    const activeCases = stages.filter((s) => !CLOSED.includes(s.id)).reduce((sum, s) => sum + s.count, 0);

    // ---- Attention ----
    const [attentionRows] = await pool.execute(
      `SELECT s.id, s.reference_code, s.full_name, s.category, s.status, u.name AS assigned_name,
              TIMESTAMPDIFF(HOUR, s.created_at, NOW()) AS created_hours,
              TIMESTAMPDIFF(HOUR, s.updated_at, NOW()) AS idle_hours
       FROM intake_submissions s LEFT JOIN staff_users u ON u.id = s.assigned_to
       WHERE ${scopeSql}
         AND s.status NOT IN ('cerrado', 'cerrado_orientacion')
         AND ((s.status = 'recibido' AND s.created_at < (NOW() - INTERVAL 24 HOUR))
              OR s.updated_at < (NOW() - INTERVAL 7 DAY))
       ORDER BY s.created_at ASC LIMIT 200`,
      scopeParams
    );
    const attention = rankAttention(
      attentionRows.map((r) => {
        const unattended = r.status === 'recibido' && Number(r.created_hours) > 24;
        const waitHours = Math.max(0, Number(unattended ? r.created_hours : r.idle_hours));
        const kind = unattended ? 'sin_atender' : 'detenido';
        return {
          id: r.id,
          referenceCode: r.reference_code,
          fullName: r.full_name,
          category: r.category,
          status: r.status,
          assignedName: r.assigned_name || null,
          waitHours,
          priority: priorityFor(waitHours, kind),
          reason: unattended ? 'Solicitud sin primer contacto' : 'Sin actividad reciente'
        };
      })
    );

    // ---- Upcoming sessions (starts_at is UTC) ----
    const [apptRows] = await pool.execute(
      `SELECT a.id, a.submission_id, DATE_FORMAT(a.starts_at, '%Y-%m-%dT%H:%i:%sZ') AS starts_iso,
              s.full_name, adv.name AS advisor_name, a.status
       FROM case_appointments a
       JOIN intake_submissions s ON s.id = a.submission_id
       LEFT JOIN staff_users adv ON adv.id = a.advisor_id
       WHERE a.status = 'programada' AND a.starts_at >= (UTC_TIMESTAMP() - INTERVAL 45 MINUTE)
         ${isAdvisor ? 'AND a.advisor_id = ?' : ''}
       ORDER BY a.starts_at ASC LIMIT 6`,
      isAdvisor ? [req.user.id] : []
    );
    const upcoming = apptRows.map((r) => ({
      id: r.id,
      caseId: r.submission_id,
      startsAt: r.starts_iso,
      fullName: r.full_name,
      advisorName: r.advisor_name || null,
      status: r.status
    }));

    // ---- KPIs ----
    let kpis;
    if (money) {
      const [[studies]] = await pool.execute(
        `SELECT COALESCE(SUM(amount_cop), 0) AS amount, COUNT(*) AS n FROM case_payments
         WHERE kind = 'estudio' AND status = 'confirmado' AND COALESCE(confirmed_at, created_at) >= ?`,
        [monthStartUtc(now)]
      );
      const [feeRows] = await pool.query(
        `SELECT f.fixed_cop, f.percent, f.recovered_cop, f.claim_amount_cop,
                COALESCE((SELECT SUM(p.amount_cop) FROM case_payments p
                          WHERE p.submission_id = f.submission_id AND p.kind = 'honorario' AND p.status = 'confirmado'), 0) AS paid
         FROM case_fees f WHERE f.status = 'aceptada'`
      );
      const receivable = feeRows.reduce((sum, r) => {
        const due = feeDue({
          fixedCop: Number(r.fixed_cop),
          percent: Number(r.percent),
          recoveredCop: Number(r.recovered_cop),
          claimAmountCop: Number(r.claim_amount_cop)
        });
        return sum + Math.max(0, due - Number(r.paid));
      }, 0);
      const n = Number(studies.n);
      kpis = [
        { id: 'nuevas', label: 'Solicitudes nuevas', value: newLast7, format: 'number', hint: 'Últimos 7 días', tone: 'indigo', to: '/interno/solicitudes' },
        { id: 'activos', label: 'Casos activos', value: activeCases, format: 'number', hint: 'En curso, sin cerrar', tone: 'navy', to: '/interno/embudo' },
        { id: 'estudios', label: 'Estudios pagados del mes', value: Number(studies.amount), format: 'cop', hint: `${n} pago${n === 1 ? '' : 's'} confirmado${n === 1 ? '' : 's'}`, tone: 'ok', to: '/interno/cobros' },
        { id: 'honorarios', label: 'Honorarios por cobrar', value: receivable, format: 'cop', hint: `${feeRows.length} acuerdo${feeRows.length === 1 ? '' : 's'} aceptado${feeRows.length === 1 ? '' : 's'}`, tone: 'warn', to: '/interno/cobros' }
      ];
    } else {
      const [[mine]] = await pool.execute(
        "SELECT COUNT(*) AS n FROM intake_submissions WHERE assigned_to = ? AND status NOT IN ('cerrado', 'cerrado_orientacion')",
        [req.user.id]
      );
      const [[unattended]] = await pool.execute(
        `SELECT COUNT(*) AS n FROM intake_submissions s
         WHERE ${scopeSql} AND s.status = 'recibido' AND s.created_at < (NOW() - INTERVAL 24 HOUR)`,
        scopeParams
      );
      const [[week]] = await pool.execute(
        `SELECT COUNT(*) AS n FROM case_appointments
         WHERE advisor_id = ? AND status = 'programada'
           AND starts_at >= UTC_TIMESTAMP() AND starts_at < (UTC_TIMESTAMP() + INTERVAL 7 DAY)`,
        [req.user.id]
      );
      const [[stale]] = await pool.execute(
        `SELECT COUNT(*) AS n FROM intake_submissions s
         WHERE ${scopeSql} AND s.status NOT IN ('cerrado', 'cerrado_orientacion') AND s.updated_at < (NOW() - INTERVAL 7 DAY)`,
        scopeParams
      );
      kpis = [
        { id: 'mis_casos', label: 'Mis casos activos', value: Number(mine.n), format: 'number', hint: 'Asignados a ti', tone: 'indigo', to: '/interno/solicitudes?assigned=mine' },
        { id: 'sin_atender', label: 'Sin atender más de 24 h', value: Number(unattended.n), format: 'number', hint: 'Solicitudes sin primer contacto', tone: 'danger', to: '/interno/solicitudes?status=recibido' },
        { id: 'citas_semana', label: 'Citas esta semana', value: Number(week.n), format: 'number', hint: 'Próximos 7 días', tone: 'navy', to: '/interno/agenda' },
        { id: 'detenidos', label: 'Detenidos más de 7 días', value: Number(stale.n), format: 'number', hint: 'Sin actividad reciente', tone: 'warn', to: '/interno/solicitudes' }
      ];
    }

    res.json({ ok: true, role, kpis, series, stages, attention, upcoming });
  }));
}
