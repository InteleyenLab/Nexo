// Phase 2 routes: payments (transfer), appointments (agenda), message templates and settings.
import { checklistFor } from '../../shared/cases.js';
import {
  BANK_FIELDS,
  DEFAULT_STUDY_PRICE,
  REQUIRES_BANK_DATA,
  SETTING_KEYS,
  TEMPLATES,
  renderTemplate
} from '../../shared/templates.js';
import { logError, rateLimit } from '../security.js';
import { sendDueReminders } from './reminders.js';

export const APPOINTMENT_MINUTES = 45;
const LOCAL_RE = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})$/;
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

/** Colombia has no daylight saving time: UTC-5 all year. */
export function bogotaToUtc(local) {
  const m = LOCAL_RE.exec(String(local || ''));
  if (!m) return null;
  const date = new Date(`${local}:00-05:00`);
  return Number.isNaN(date.getTime()) ? null : date;
}

export const toSqlUtc = (date) => date.toISOString().slice(0, 19).replace('T', ' ');

export const formatBogota = (date) =>
  new Intl.DateTimeFormat('es-CO', { dateStyle: 'full', timeStyle: 'short', timeZone: 'America/Bogota' }).format(date);

export async function getSettings(pool) {
  const [rows] = await pool.query('SELECT skey, svalue FROM app_settings');
  const settings = Object.fromEntries(Object.keys(SETTING_KEYS).map((key) => [key, '']));
  for (const row of rows) if (row.skey in settings) settings[row.skey] = row.svalue;
  if (!settings.study_price) settings.study_price = String(DEFAULT_STUDY_PRICE);
  return settings;
}

const toId = (value) => {
  const id = Number(value);
  return Number.isInteger(id) && id > 0 ? id : null;
};

const whatsappLink = (phone) => {
  const digits = String(phone || '').replace(/\D/g, '');
  if (digits.length === 10) return `https://wa.me/57${digits}`;
  if (digits.length >= 11 && digits.length <= 13) return `https://wa.me/${digits}`;
  return null;
};

export function addOperationsRoutes(router, ctx) {
  const { pool, auth, wrap, requireRole, logEvent, fetchCase, canWorkCase, mailer, mercadopago = null } = ctx;
  const money = requireRole('gerencia', 'administracion');

  // ---------------- Reminders (called by a server cron job; the Node process sleeps when idle) ----------------
  // No secret needed: it is idempotent, returns nothing sensitive and is rate limited.
  const cronLimiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 20, message: 'Demasiadas solicitudes.' });
  router.post('/cron/reminders', cronLimiter, wrap(async (_req, res) => {
    const sent = await sendDueReminders(pool, mailer);
    res.json({ ok: true, sent });
  }));

  // ---------------- Settings (bank data, price) ----------------
  router.get('/settings', auth, requireRole('gerencia'), wrap(async (_req, res) => {
    res.json({ ok: true, settings: await getSettings(pool), labels: SETTING_KEYS });
  }));

  router.put('/settings', auth, requireRole('gerencia'), wrap(async (req, res) => {
    const body = req.body || {};
    for (const key of Object.keys(SETTING_KEYS)) {
      if (body[key] === undefined) continue;
      const value = String(body[key]).trim().slice(0, 200);
      if (key === 'study_price' && !/^\d{4,7}$/.test(value)) {
        return res.status(422).json({ ok: false, message: 'El precio debe ser un número en pesos, sin puntos.' });
      }
      await pool.execute('INSERT INTO app_settings (skey, svalue) VALUES (?, ?) ON DUPLICATE KEY UPDATE svalue = VALUES(svalue)', [key, value]);
    }
    await logEvent(null, req.user.id, 'ajustes', 'datos de pago actualizados');
    res.json({ ok: true, settings: await getSettings(pool) });
  }));

  // ---------------- Payments ----------------
  const paymentJson = (p) => ({
    id: p.id,
    kind: p.kind,
    amountCop: p.amount_cop,
    transferReference: p.transfer_reference,
    paidOn: p.paid_on_text,
    note: p.note,
    status: p.status,
    createdAt: p.created_at,
    confirmedAt: p.confirmed_at,
    caseId: p.submission_id,
    referenceCode: p.reference_code,
    fullName: p.full_name
  });

  const PAYMENT_SELECT = `SELECT p.*, DATE_FORMAT(p.paid_on, '%Y-%m-%d') AS paid_on_text, s.reference_code, s.full_name
     FROM case_payments p JOIN intake_submissions s ON s.id = p.submission_id`;

  router.get('/payments', auth, money, wrap(async (req, res) => {
    const status = ['pendiente', 'confirmado', 'rechazado'].includes(req.query.status) ? req.query.status : null;
    const [rows] = await pool.execute(
      `${PAYMENT_SELECT} ${status ? 'WHERE p.status = ?' : ''} ORDER BY p.created_at DESC LIMIT 200`,
      status ? [status] : []
    );
    res.json({ ok: true, payments: rows.map(paymentJson) });
  }));

  router.get('/cases/:id/payments', auth, wrap(async (req, res) => {
    const c = await fetchCase(req, res);
    if (!c) return;
    const [rows] = await pool.execute(`${PAYMENT_SELECT} WHERE p.submission_id = ? ORDER BY p.created_at DESC`, [c.id]);
    const settings = await getSettings(pool);
    res.json({
      ok: true,
      payments: rows.map(paymentJson),
      studyPrice: Number(settings.study_price),
      mercadopagoEnabled: Boolean(mercadopago),
      canManage: ['gerencia', 'administracion'].includes(req.user.role)
    });
  }));

  router.post('/cases/:id/payments', auth, money, wrap(async (req, res) => {
    const c = await fetchCase(req, res);
    if (!c) return;
    const body = req.body || {};
    const amount = Number(body.amountCop);
    if (!Number.isInteger(amount) || amount < 1000 || amount > 2_000_000_000) {
      return res.status(422).json({ ok: false, message: 'Revisa el valor del pago.' });
    }
    const paidOn = body.paidOn && DATE_RE.test(body.paidOn) ? body.paidOn : null;
    const reference = String(body.transferReference || '').trim().slice(0, 80) || null;
    const note = String(body.note || '').trim().slice(0, 255) || null;
    const confirm = body.confirm === true;
    const kind = body.kind === 'honorario' ? 'honorario' : 'estudio';
    const [result] = await pool.execute(
      `INSERT INTO case_payments (submission_id, kind, amount_cop, transfer_reference, paid_on, note, status, registered_by, confirmed_by, confirmed_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ${confirm ? 'UTC_TIMESTAMP()' : 'NULL'})`,
      [c.id, kind, amount, reference, paidOn, note, confirm ? 'confirmado' : 'pendiente', req.user.id, confirm ? req.user.id : null]
    );
    await logEvent(c.id, req.user.id, 'pago', `${kind} ${confirm ? 'confirmado' : 'registrado'}: $${amount.toLocaleString('es-CO')}`);
    if (confirm && kind === 'estudio') await advanceAfterPayment(c);
    res.status(201).json({ ok: true, id: result.insertId });
  }));

  // Payment link (Mercado Pago). The payment is confirmed automatically by the webhook.
  router.post('/cases/:id/payments/mercadopago', auth, money, wrap(async (req, res) => {
    if (!mercadopago) return res.status(503).json({ ok: false, message: 'Mercado Pago aún no está configurado.' });
    const c = await fetchCase(req, res);
    if (!c) return;
    const kind = req.body?.kind === 'honorario' ? 'honorario' : 'estudio';
    const settings = await getSettings(pool);
    const amount = Number(req.body?.amountCop || (kind === 'estudio' ? settings.study_price : 0));
    if (!Number.isInteger(amount) || amount < 1000 || amount > 2_000_000_000) {
      return res.status(422).json({ ok: false, message: 'Revisa el valor del pago.' });
    }
    const [result] = await pool.execute(
      "INSERT INTO case_payments (submission_id, kind, amount_cop, method, status, registered_by) VALUES (?, ?, ?, 'mercadopago', 'pendiente', ?)",
      [c.id, kind, amount, req.user.id]
    );
    try {
      const { url } = await mercadopago.createPreference({
        paymentId: result.insertId,
        amount,
        title: kind === 'estudio' ? 'Estudio inicial · NEXO Reclamaciones' : 'Honorarios · NEXO Reclamaciones',
        email: c.email || undefined
      });
      await pool.execute('UPDATE case_payments SET checkout_url = ? WHERE id = ?', [url, result.insertId]);
      await logEvent(c.id, req.user.id, 'pago', `link de Mercado Pago generado: $${amount.toLocaleString('es-CO')}`);
      res.status(201).json({ ok: true, url });
    } catch (error) {
      await pool.execute('DELETE FROM case_payments WHERE id = ?', [result.insertId]);
      logError('Mercado Pago link failed', error);
      res.status(502).json({ ok: false, message: 'No se pudo crear el link de pago. Intenta de nuevo.' });
    }
  }));

  async function advanceAfterPayment(c) {
    if (['recibido', 'contactado'].includes(c.status)) {
      await pool.execute("UPDATE intake_submissions SET status = 'estudio_pagado' WHERE id = ?", [c.id]);
      await logEvent(c.id, null, 'etapa', `${c.status} → estudio_pagado (pago confirmado)`);
    }
  }

  router.patch('/payments/:id', auth, money, wrap(async (req, res) => {
    const id = toId(req.params.id);
    const status = req.body?.status;
    if (!id || !['pendiente', 'confirmado', 'rechazado'].includes(status)) {
      return res.status(422).json({ ok: false, message: 'Estado no válido.' });
    }
    const [rows] = await pool.execute(
      'SELECT p.id, p.kind, p.submission_id, s.status AS case_status FROM case_payments p JOIN intake_submissions s ON s.id = p.submission_id WHERE p.id = ?',
      [id]
    );
    if (!rows[0]) return res.status(404).json({ ok: false, message: 'Pago no encontrado.' });
    await pool.execute(
      `UPDATE case_payments SET status = ?, confirmed_by = ?, confirmed_at = ${status === 'confirmado' ? 'UTC_TIMESTAMP()' : 'NULL'} WHERE id = ?`,
      [status, status === 'confirmado' ? req.user.id : null, id]
    );
    await logEvent(rows[0].submission_id, req.user.id, 'pago', `marcado como ${status}`);
    if (status === 'confirmado' && rows[0].kind === 'estudio') await advanceAfterPayment({ id: rows[0].submission_id, status: rows[0].case_status });
    res.json({ ok: true });
  }));

  // ---------------- Appointments ----------------
  const APPT_SELECT = `SELECT a.id, a.submission_id, a.advisor_id, a.status, a.decision, a.summary,
      DATE_FORMAT(a.starts_at, '%Y-%m-%dT%H:%i:%sZ') AS starts_iso, u.name AS advisor_name,
      s.reference_code, s.full_name, s.category
     FROM case_appointments a
     JOIN intake_submissions s ON s.id = a.submission_id
     JOIN staff_users u ON u.id = a.advisor_id`;

  const apptJson = (a) => ({
    id: a.id,
    caseId: a.submission_id,
    advisorId: a.advisor_id,
    advisorName: a.advisor_name,
    startsAt: a.starts_iso,
    status: a.status,
    decision: a.decision,
    summary: a.summary,
    referenceCode: a.reference_code,
    fullName: a.full_name,
    category: a.category
  });

  router.get('/agenda', auth, wrap(async (req, res) => {
    const days = Math.min(Math.max(Number(req.query.days) || 14, 1), 60);
    const where = ["a.starts_at >= (UTC_TIMESTAMP() - INTERVAL 1 DAY)", `a.starts_at < (UTC_TIMESTAMP() + INTERVAL ${days} DAY)`];
    const params = [];
    if (req.user.role === 'asesor') {
      where.push('a.advisor_id = ?');
      params.push(req.user.id);
    }
    const [rows] = await pool.execute(`${APPT_SELECT} WHERE ${where.join(' AND ')} ORDER BY a.starts_at LIMIT 300`, params);
    res.json({ ok: true, appointments: rows.map(apptJson) });
  }));

  router.get('/cases/:id/appointments', auth, wrap(async (req, res) => {
    const c = await fetchCase(req, res);
    if (!c) return;
    const [rows] = await pool.execute(`${APPT_SELECT} WHERE a.submission_id = ? ORDER BY a.starts_at DESC`, [c.id]);
    const [paid] = await pool.execute("SELECT id FROM case_payments WHERE submission_id = ? AND kind = 'estudio' AND status = 'confirmado' LIMIT 1", [c.id]);
    res.json({ ok: true, appointments: rows.map(apptJson), studyPaid: Boolean(paid[0]), canSchedule: canWorkCase(req.user, c) });
  }));

  router.post('/cases/:id/appointments', auth, wrap(async (req, res) => {
    const c = await fetchCase(req, res);
    if (!c) return;
    if (!canWorkCase(req.user, c)) return res.status(403).json({ ok: false, message: 'Toma el caso para agendar.' });

    const [paid] = await pool.execute("SELECT id FROM case_payments WHERE submission_id = ? AND kind = 'estudio' AND status = 'confirmado' LIMIT 1", [c.id]);
    if (!paid[0]) return res.status(409).json({ ok: false, message: 'Solo se agenda cuando el pago del estudio está confirmado.' });

    const start = bogotaToUtc(req.body?.startsAt);
    if (!start || start.getTime() < Date.now() + 15 * 60 * 1000) {
      return res.status(422).json({ ok: false, message: 'Elige una fecha y hora futuras.' });
    }
    const m = LOCAL_RE.exec(req.body.startsAt);
    const hour = Number(m[4]);
    const minute = Number(m[5]);
    if (hour < 7 || hour > 18 || minute % 15 !== 0) {
      return res.status(422).json({ ok: false, message: 'Las citas son entre las 7:00 a. m. y las 7:00 p. m., en intervalos de 15 minutos.' });
    }

    let advisorId = c.assigned_to || req.user.id;
    if (req.user.role === 'gerencia' && req.body?.advisorId) advisorId = toId(req.body.advisorId) || advisorId;
    const [advisor] = await pool.execute("SELECT id FROM staff_users WHERE id = ? AND active = 1 AND role IN ('gerencia', 'asesor')", [advisorId]);
    if (!advisor[0]) return res.status(422).json({ ok: false, message: 'Asesor no válido.' });

    const startSql = toSqlUtc(start);
    const endSql = toSqlUtc(new Date(start.getTime() + APPOINTMENT_MINUTES * 60000));
    const [clash] = await pool.execute(
      `SELECT id FROM case_appointments WHERE advisor_id = ? AND status = 'programada'
       AND starts_at < ? AND DATE_ADD(starts_at, INTERVAL ${APPOINTMENT_MINUTES} MINUTE) > ? LIMIT 1`,
      [advisorId, endSql, startSql]
    );
    if (clash[0]) return res.status(409).json({ ok: false, message: 'Ese asesor ya tiene una cita en ese horario.' });

    // One active appointment per case: a new one replaces the previous scheduled one.
    await pool.execute("UPDATE case_appointments SET status = 'cancelada' WHERE submission_id = ? AND status = 'programada'", [c.id]);
    await pool.execute(
      'INSERT INTO case_appointments (submission_id, advisor_id, starts_at, created_by) VALUES (?, ?, ?, ?)',
      [c.id, advisorId, startSql, req.user.id]
    );
    await logEvent(c.id, req.user.id, 'cita', `agendada: ${formatBogota(start)}`);
    res.status(201).json({ ok: true });
  }));

  router.patch('/appointments/:id', auth, wrap(async (req, res) => {
    const id = toId(req.params.id);
    const { status, decision } = req.body || {};
    const summary = String(req.body?.summary || '').trim().slice(0, 2000) || null;
    if (!id || !['cancelada', 'no_asistio', 'realizada'].includes(status)) {
      return res.status(422).json({ ok: false, message: 'Estado no válido.' });
    }
    const [rows] = await pool.execute('SELECT id, submission_id, advisor_id, status FROM case_appointments WHERE id = ?', [id]);
    const appt = rows[0];
    if (!appt) return res.status(404).json({ ok: false, message: 'Cita no encontrada.' });
    const [caseRows] = await pool.execute('SELECT * FROM intake_submissions WHERE id = ?', [appt.submission_id]);
    const c = caseRows[0];
    if (!(req.user.role === 'gerencia' || (req.user.role === 'asesor' && appt.advisor_id === req.user.id))) {
      return res.status(403).json({ ok: false, message: 'No puedes cambiar esta cita.' });
    }
    if (appt.status !== 'programada') return res.status(409).json({ ok: false, message: 'La cita ya fue cerrada.' });

    if (status === 'realizada') {
      if (!['viable', 'no_viable', 'falta_info'].includes(decision)) {
        return res.status(422).json({ ok: false, message: 'Indica si el caso es viable, no viable o si falta información.' });
      }
      await pool.execute("UPDATE case_appointments SET status = 'realizada', decision = ?, summary = ? WHERE id = ?", [decision, summary, id]);
      const next = { viable: 'propuesta', no_viable: 'cerrado_orientacion', falta_info: 'sesion_realizada' }[decision];
      await pool.execute('UPDATE intake_submissions SET status = ? WHERE id = ?', [next, c.id]);
      await logEvent(c.id, req.user.id, 'cita', `realizada · ${decision}`);
      await logEvent(c.id, req.user.id, 'etapa', `${c.status} → ${next}`);
    } else {
      await pool.execute('UPDATE case_appointments SET status = ?, summary = ? WHERE id = ?', [status, summary, id]);
      await logEvent(c.id, req.user.id, 'cita', status === 'cancelada' ? 'cancelada' : 'el cliente no asistió');
    }
    res.json({ ok: true });
  }));

  // ---------------- Message templates ----------------
  async function buildMessage(req, res, templateId) {
    if (!TEMPLATES[templateId]) {
      res.status(404).json({ ok: false, message: 'Plantilla no encontrada.' });
      return null;
    }
    const c = await fetchCase(req, res);
    if (!c) return null;
    const allowed = canWorkCase(req.user, c) || (req.user.role === 'administracion' && ['datos_pago', 'link_pago'].includes(templateId));
    if (!allowed) {
      res.status(403).json({ ok: false, message: 'Toma el caso para enviar mensajes.' });
      return null;
    }
    const settings = await getSettings(pool);
    if (REQUIRES_BANK_DATA.includes(templateId) && BANK_FIELDS.some((key) => !settings[key])) {
      res.status(409).json({ ok: false, message: 'Primero completa los datos bancarios en Ajustes.' });
      return null;
    }
    const [appts] = await pool.execute(
      "SELECT DATE_FORMAT(starts_at, '%Y-%m-%dT%H:%i:%sZ') AS starts_iso FROM case_appointments WHERE submission_id = ? AND status = 'programada' ORDER BY starts_at LIMIT 1",
      [c.id]
    );
    if (templateId === 'confirmar_cita' && !appts[0]) {
      res.status(409).json({ ok: false, message: 'Primero agenda la cita.' });
      return null;
    }
    let paymentUrl = '';
    if (templateId === 'link_pago') {
      const [links] = await pool.execute(
        "SELECT checkout_url FROM case_payments WHERE submission_id = ? AND method = 'mercadopago' AND status = 'pendiente' AND checkout_url IS NOT NULL ORDER BY id DESC LIMIT 1",
        [c.id]
      );
      if (!links[0]) {
        res.status(409).json({ ok: false, message: 'Primero genera el link de Mercado Pago.' });
        return null;
      }
      paymentUrl = links[0].checkout_url;
    }
    const [done] = await pool.execute('SELECT item_key FROM case_checklist WHERE submission_id = ? AND done = 1', [c.id]);
    const doneKeys = new Set(done.map((row) => row.item_key));
    const rendered = renderTemplate(templateId, {
      firstName: String(c.full_name).split(' ')[0],
      referenceCode: c.reference_code,
      settings,
      paymentUrl,
      appointmentText: appts[0] ? formatBogota(new Date(appts[0].starts_iso)) : '',
      missingDocuments: checklistFor(c.category).filter(([key]) => !doneKeys.has(key)).map(([, label]) => label)
    });
    return { c, rendered };
  }

  router.get('/cases/:id/messages/:template', auth, wrap(async (req, res) => {
    const built = await buildMessage(req, res, req.params.template);
    if (!built) return;
    res.json({
      ok: true,
      subject: built.rendered.subject,
      body: built.rendered.body,
      hasEmail: Boolean(built.c.email),
      whatsapp: whatsappLink(built.c.phone)
    });
  }));

  router.post('/cases/:id/messages/:template', auth, wrap(async (req, res) => {
    const built = await buildMessage(req, res, req.params.template);
    if (!built) return;
    if (!built.c.email) return res.status(409).json({ ok: false, message: 'Este cliente no dejó correo. Usa WhatsApp o copia el mensaje.' });
    if (!mailer?.sendCaseMessage) return res.status(503).json({ ok: false, message: 'El envío de correo no está configurado.' });
    try {
      await mailer.sendCaseMessage({ to: built.c.email, subject: built.rendered.subject, text: built.rendered.body });
    } catch (error) {
      logError('Case message failed', error);
      return res.status(502).json({ ok: false, message: 'No se pudo enviar el correo. Intenta de nuevo.' });
    }
    await logEvent(built.c.id, req.user.id, 'mensaje', `${TEMPLATES[req.params.template]} (correo)`);
    res.json({ ok: true });
  }));
}
