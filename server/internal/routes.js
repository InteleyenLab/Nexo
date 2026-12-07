import express from 'express';
import { CHECKLISTS, ROLES, STAGE_IDS, checklistFor } from '../../shared/cases.js';
import { logError, rateLimit } from '../security.js';
import { addOperationsRoutes } from './operations.js';
import { addFinanceRoutes } from './finance.js';
import { addAlliesRoutes } from './allies.js';
import { addManageRoutes } from './manage.js';
import { addDashboardRoutes } from './dashboard.js';
import { addCompanyRoutes } from './company.js';
import { createMercadoPagoClient } from '../payments/mercadopago.js';
import {
  generateTotpSecret,
  hashPassword,
  otpauthUri,
  passwordProblem,
  randomToken,
  safeEqual,
  sha256,
  verifyPassword,
  verifyTotp
} from './crypto.js';

const COOKIE = 'nexo_staff';
const SESSION_HOURS = 8;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
// A real hash used to equalize timing when the account does not exist.
const DUMMY_HASH = hashPassword('nexo-dummy-password-1A');

const parseCookies = (header = '') =>
  Object.fromEntries(
    header
      .split(';')
      .map((part) => part.trim().split('='))
      .filter(([key]) => key)
      .map(([key, ...rest]) => [key, rest.join('=')])
  );

const cookieHeader = (value, maxAgeSeconds) =>
  `${COOKIE}=${value}; HttpOnly; Secure; SameSite=Strict; Path=/api/internal; Max-Age=${maxAgeSeconds}`;

const wrap = (handler) => (req, res, next) =>
  Promise.resolve(handler(req, res, next)).catch((error) => {
    logError('Internal API error', error);
    res.status(500).json({ ok: false, message: 'Ocurrió un error. Intenta de nuevo.' });
  });

const toId = (value) => {
  const id = Number(value);
  return Number.isInteger(id) && id > 0 ? id : null;
};

const publicUser = (row) => ({
  id: row.id,
  email: row.email,
  name: row.name,
  role: row.role,
  roleLabel: ROLES[row.role] || row.role
});

/** Gerencia sees everything; an advisor sees unassigned cases and their own; admin sees the list only. */
const canWorkCase = (user, c) => user.role === 'gerencia' || (user.role === 'asesor' && c.assigned_to === user.id);
const canReadNarrative = (user, c) =>
  user.role === 'gerencia' ||
  (user.role === 'asesor' && (c.assigned_to === user.id || (c.assigned_to === null && c.category !== 'lesiones')));

export function createInternalRouter({ pool, mailer = /** @type {any} */ (null), env = process.env }) {
  const router = express.Router();

  // CSRF: cookies are SameSite=Strict; mutating calls must also carry a custom header.
  router.use((req, res, next) => {
    res.set('Cache-Control', 'no-store');
    if (req.method !== 'GET' && req.get('x-nexo-internal') !== '1') {
      return res.status(403).json({ ok: false, message: 'Solicitud no permitida.' });
    }
    next();
  });

  const loginLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 12,
    message: 'Demasiados intentos. Espera unos minutos.'
  });

  async function startSession(res, userId, mfaOk) {
    const token = randomToken();
    await pool.execute(
      `INSERT INTO staff_sessions (token_hash, user_id, mfa_ok, expires_at)
       VALUES (?, ?, ?, DATE_ADD(UTC_TIMESTAMP(), INTERVAL ${SESSION_HOURS} HOUR))`,
      [sha256(token), userId, mfaOk ? 1 : 0]
    );
    res.append('Set-Cookie', cookieHeader(token, SESSION_HOURS * 3600));
  }

  async function loadSession(req) {
    const token = parseCookies(req.headers.cookie)[COOKIE];
    if (!token) return null;
    const [rows] = await pool.execute(
      `SELECT s.token_hash, s.mfa_ok, u.id, u.email, u.name, u.role, u.totp_enabled, u.totp_secret
       FROM staff_sessions s JOIN staff_users u ON u.id = s.user_id
       WHERE s.token_hash = ? AND s.expires_at > UTC_TIMESTAMP() AND u.active = 1`,
      [sha256(token)]
    );
    return rows[0] || null;
  }

  const requireSession = (options = { mfa: true }) =>
    wrap(async (req, res, next) => {
      const session = await loadSession(req);
      if (!session || (options.mfa && !session.mfa_ok)) {
        return res.status(401).json({ ok: false, message: 'Inicia sesión.' });
      }
      req.session = session;
      req.user = publicUser(session);
      next();
    });

  const requireRole = (...roles) => (req, res, next) =>
    roles.includes(req.user.role) ? next() : res.status(403).json({ ok: false, message: 'No tienes permiso para esto.' });

  const logEvent = (submissionId, userId, action, detail = null) =>
    pool.execute('INSERT INTO case_events (submission_id, user_id, action, detail) VALUES (?, ?, ?, ?)', [
      submissionId,
      userId,
      action,
      detail
    ]);

  // ---- Setup of the first administrator (only while no account exists) ----
  router.get('/status', wrap(async (_req, res) => {
    const [[row]] = await pool.query('SELECT COUNT(*) AS total FROM staff_users');
    res.json({ ok: true, needsSetup: row.total === 0 && Boolean(env.INTERNAL_SETUP_TOKEN) });
  }));

  router.post('/setup', loginLimiter, wrap(async (req, res) => {
    const { setupToken, email, name, password } = req.body || {};
    const [[row]] = await pool.query('SELECT COUNT(*) AS total FROM staff_users');
    if (row.total > 0 || !env.INTERNAL_SETUP_TOKEN || !safeEqual(setupToken || '', env.INTERNAL_SETUP_TOKEN)) {
      return res.status(403).json({ ok: false, message: 'Configuración no disponible.' });
    }
    const problem = passwordProblem(password);
    if (!EMAIL_RE.test(email || '') || !name || problem) {
      return res.status(422).json({ ok: false, message: problem || 'Revisa el nombre y el correo.' });
    }
    await pool.execute('INSERT INTO staff_users (email, name, role, password_hash) VALUES (?, ?, ?, ?)', [
      email.trim().toLowerCase(),
      String(name).trim().slice(0, 160),
      'gerencia',
      hashPassword(password)
    ]);
    res.status(201).json({ ok: true });
  }));

  // ---- Invitations ----
  router.post('/activate', loginLimiter, wrap(async (req, res) => {
    const { token, password } = req.body || {};
    const problem = passwordProblem(password);
    if (problem) return res.status(422).json({ ok: false, message: problem });
    const [rows] = await pool.execute(
      `SELECT id FROM staff_users WHERE invite_token_hash = ? AND invite_expires_at > UTC_TIMESTAMP() AND active = 1`,
      [sha256(String(token || ''))]
    );
    if (!rows[0]) return res.status(400).json({ ok: false, message: 'La invitación no es válida o venció.' });
    await pool.execute(
      'UPDATE staff_users SET password_hash = ?, invite_token_hash = NULL, invite_expires_at = NULL, failed_logins = 0 WHERE id = ?',
      [hashPassword(password), rows[0].id]
    );
    res.json({ ok: true });
  }));

  // Five failures (password or 2FA code) lock the account for 15 minutes.
  const registerFailure = (user) =>
    pool.execute(
      user.failed_logins + 1 >= 5
        ? 'UPDATE staff_users SET failed_logins = 0, locked_until = DATE_ADD(UTC_TIMESTAMP(), INTERVAL 15 MINUTE) WHERE id = ?'
        : 'UPDATE staff_users SET failed_logins = failed_logins + 1 WHERE id = ?',
      [user.id]
    );

  // ---- Login / 2FA ----
  router.post('/login', loginLimiter, wrap(async (req, res) => {
    const { email, password, code } = req.body || {};
    const [rows] = await pool.execute(
      'SELECT id, email, name, role, password_hash, totp_secret, totp_enabled, failed_logins, locked_until, (locked_until > UTC_TIMESTAMP()) AS locked FROM staff_users WHERE email = ? AND active = 1',
      [String(email || '').trim().toLowerCase()]
    );
    const user = rows[0];
    const hash = user?.password_hash || DUMMY_HASH;
    const passwordOk = verifyPassword(String(password || ''), hash) && Boolean(user?.password_hash);
    if (!user || user.locked || !passwordOk) {
      if (user && !user.locked) await registerFailure(user);
      return res.status(401).json({ ok: false, message: 'Correo o contraseña incorrectos, o cuenta bloqueada por unos minutos.' });
    }

    if (!user.totp_enabled) {
      await pool.execute('UPDATE staff_users SET failed_logins = 0 WHERE id = ?', [user.id]);
      await startSession(res, user.id, false);
      return res.json({ ok: true, step: 'enroll' });
    }
    if (!code) return res.json({ ok: true, step: 'code' });
    if (!verifyTotp(user.totp_secret, code)) {
      await registerFailure(user);
      return res.status(401).json({ ok: false, message: 'El código no es correcto.' });
    }
    await pool.execute('UPDATE staff_users SET failed_logins = 0 WHERE id = ?', [user.id]);
    await startSession(res, user.id, true);
    await logEvent(null, user.id, 'ingreso');
    res.json({ ok: true, step: 'done', user: publicUser(user) });
  }));

  router.post('/logout', wrap(async (req, res) => {
    const token = parseCookies(req.headers.cookie)[COOKIE];
    if (token) await pool.execute('DELETE FROM staff_sessions WHERE token_hash = ?', [sha256(token)]);
    res.append('Set-Cookie', cookieHeader('', 0));
    res.json({ ok: true });
  }));

  router.get('/me', wrap(async (req, res) => {
    const session = await loadSession(req);
    if (!session) return res.status(401).json({ ok: false });
    res.json({ ok: true, mfa: Boolean(session.mfa_ok), user: publicUser(session) });
  }));

  router.get('/enroll', requireSession({ mfa: false }), wrap(async (req, res) => {
    if (req.session.totp_enabled) return res.status(400).json({ ok: false, message: 'La verificación ya está activa.' });
    const secret = generateTotpSecret();
    await pool.execute('UPDATE staff_users SET totp_secret = ? WHERE id = ?', [secret, req.user.id]);
    res.json({ ok: true, secret, uri: otpauthUri(req.user.email, secret) });
  }));

  router.post('/enroll/confirm', requireSession({ mfa: false }), wrap(async (req, res) => {
    const [rows] = await pool.execute('SELECT totp_secret, totp_enabled FROM staff_users WHERE id = ?', [req.user.id]);
    const row = rows[0];
    if (!row?.totp_secret || row.totp_enabled) return res.status(400).json({ ok: false, message: 'Solicitud no válida.' });
    if (!verifyTotp(row.totp_secret, req.body?.code)) {
      return res.status(401).json({ ok: false, message: 'El código no es correcto. Revisa la hora de tu teléfono.' });
    }
    await pool.execute('UPDATE staff_users SET totp_enabled = 1 WHERE id = ?', [req.user.id]);
    await pool.execute('UPDATE staff_sessions SET mfa_ok = 1 WHERE token_hash = ?', [req.session.token_hash]);
    await logEvent(null, req.user.id, 'ingreso', 'verificación en dos pasos activada');
    res.json({ ok: true, user: req.user });
  }));

  // ---- From here on: authenticated with 2FA ----
  const auth = requireSession();

  router.get('/meta', auth, (_req, res) => {
    res.json({ ok: true, checklists: Object.fromEntries(Object.entries(CHECKLISTS).map(([k, v]) => [k, v.map(([key, label]) => ({ key, label }))])) });
  });

  router.get('/summary', auth, wrap(async (req, res) => {
    const scope = req.user.role === 'asesor' ? 'WHERE (assigned_to = ? OR assigned_to IS NULL)' : '';
    const params = req.user.role === 'asesor' ? [req.user.id] : [];
    const [byStage] = await pool.execute(`SELECT status, COUNT(*) AS total FROM intake_submissions ${scope} GROUP BY status`, params);
    const [[stale]] = await pool.execute(
      `SELECT COUNT(*) AS total FROM intake_submissions ${scope ? scope + ' AND' : 'WHERE'}
         status NOT IN ('cerrado', 'cerrado_orientacion') AND updated_at < (NOW() - INTERVAL 7 DAY)`,
      params
    );
    const [[unattended]] = await pool.execute(
      `SELECT COUNT(*) AS total FROM intake_submissions ${scope ? scope + ' AND' : 'WHERE'}
         status = 'recibido' AND created_at < (NOW() - INTERVAL 24 HOUR)`,
      params
    );
    res.json({
      ok: true,
      byStage: Object.fromEntries(byStage.map((row) => [row.status, row.total])),
      stale: stale.total,
      unattended: unattended.total
    });
  }));

  router.get('/cases', auth, wrap(async (req, res) => {
    const where = [];
    const params = [];
    if (req.user.role === 'asesor') {
      where.push('(s.assigned_to = ? OR s.assigned_to IS NULL)');
      params.push(req.user.id);
    }
    if (STAGE_IDS.includes(req.query.status)) {
      where.push('s.status = ?');
      params.push(req.query.status);
    }
    if (req.query.assigned === 'mine') {
      where.push('s.assigned_to = ?');
      params.push(req.user.id);
    } else if (req.query.assigned === 'none') {
      where.push('s.assigned_to IS NULL');
    }
    const q = String(req.query.q || '').trim().slice(0, 80);
    if (q) {
      where.push('(s.full_name LIKE ? OR s.reference_code LIKE ? OR s.city LIKE ? OR s.phone LIKE ?)');
      const like = `%${q.replace(/[%_\\]/g, '\\$&')}%`;
      params.push(like, like, like, like);
    }
    const [rows] = await pool.execute(
      `SELECT s.id, s.reference_code, s.category, s.full_name, s.phone, s.city, s.urgency, s.status,
              s.assigned_to, u.name AS assigned_name, s.created_at, s.updated_at
       FROM intake_submissions s LEFT JOIN staff_users u ON u.id = s.assigned_to
       ${where.length ? `WHERE ${where.join(' AND ')}` : ''}
       ORDER BY s.created_at DESC LIMIT 300`,
      params
    );
    const hidePhone = req.user.role === 'administracion';
    res.json({
      ok: true,
      cases: rows.map((row) => ({
        id: row.id,
        referenceCode: row.reference_code,
        category: row.category,
        fullName: row.full_name,
        phone: hidePhone ? null : row.phone,
        city: row.city,
        urgency: row.urgency,
        status: row.status,
        assignedTo: row.assigned_to,
        assignedName: row.assigned_name,
        createdAt: row.created_at,
        updatedAt: row.updated_at
      }))
    });
  }));

  async function fetchCase(req, res) {
    const id = toId(req.params.id);
    if (!id) {
      res.status(404).json({ ok: false, message: 'Caso no encontrado.' });
      return null;
    }
    const [rows] = await pool.execute('SELECT * FROM intake_submissions WHERE id = ?', [id]);
    const row = rows[0];
    const visible = row && (req.user.role !== 'asesor' || row.assigned_to === req.user.id || row.assigned_to === null);
    if (!visible) {
      res.status(404).json({ ok: false, message: 'Caso no encontrado.' });
      return null;
    }
    return row;
  }

  router.get('/cases/:id', auth, wrap(async (req, res) => {
    const c = await fetchCase(req, res);
    if (!c) return;
    const narrative = canReadNarrative(req.user, c);
    const hideContact = req.user.role === 'administracion';

    const [notes] = await pool.execute(
      `SELECT n.id, n.body, n.created_at, u.name AS author FROM case_notes n JOIN staff_users u ON u.id = n.user_id
       WHERE n.submission_id = ? ORDER BY n.created_at DESC LIMIT 100`,
      [c.id]
    );
    const [done] = await pool.execute('SELECT item_key, done FROM case_checklist WHERE submission_id = ?', [c.id]);
    const doneMap = new Map(done.map((row) => [row.item_key, Boolean(row.done)]));
    const [events] = await pool.execute(
      `SELECT e.action, e.detail, e.created_at, u.name AS author FROM case_events e LEFT JOIN staff_users u ON u.id = e.user_id
       WHERE e.submission_id = ? ORDER BY e.created_at DESC, e.id DESC LIMIT 50`,
      [c.id]
    );

    // Audit reads of case files (throttled to one entry per user and case every 10 minutes).
    const [recent] = await pool.execute(
      `SELECT id FROM case_events WHERE submission_id = ? AND user_id = ? AND action = 'vista'
       AND created_at > (NOW() - INTERVAL 10 MINUTE) LIMIT 1`,
      [c.id, req.user.id]
    );
    if (!recent[0]) await logEvent(c.id, req.user.id, 'vista');

    res.json({
      ok: true,
      case: {
        id: c.id,
        referenceCode: c.reference_code,
        category: c.category,
        serviceInterest: c.service_interest,
        fullName: c.full_name,
        phone: hideContact ? null : c.phone,
        email: hideContact ? null : c.email,
        city: c.city,
        urgency: c.urgency,
        status: c.status,
        assignedTo: c.assigned_to,
        incidentDate: c.incident_date,
        incidentType: c.incident_type,
        knowsThirdParty: c.knows_third_party,
        knowsInsurer: c.knows_insurer,
        insurerName: c.insurer_name,
        priorClaimStatus: c.prior_claim_status,
        preferredChannel: c.preferred_channel,
        preferredSchedule: c.preferred_schedule,
        briefDescription: narrative ? c.brief_description : null,
        narrativeHidden: !narrative,
        sensitiveDataConsent: Boolean(c.sensitive_data_consent),
        privacyPolicyVersion: c.privacy_policy_version,
        consentAt: c.consent_at,
        createdAt: c.created_at,
        updatedAt: c.updated_at
      },
      canWork: canWorkCase(req.user, c),
      checklist: checklistFor(c.category).map(([key, label]) => ({ key, label, done: doneMap.get(key) || false })),
      notes: notes.map((n) => ({ id: n.id, body: n.body, author: n.author, createdAt: n.created_at })),
      events: events.map((e) => ({ action: e.action, detail: e.detail, author: e.author, createdAt: e.created_at }))
    });
  }));

  router.patch('/cases/:id', auth, wrap(async (req, res) => {
    const c = await fetchCase(req, res);
    if (!c) return;
    const { status, assignedTo } = req.body || {};
    const updates = [];
    const params = [];

    if (assignedTo !== undefined) {
      const target = assignedTo === null ? null : toId(assignedTo);
      let allowed = false;
      if (req.user.role === 'gerencia') {
        allowed = true;
        if (target !== null) {
          const [staff] = await pool.execute("SELECT id FROM staff_users WHERE id = ? AND active = 1 AND role IN ('gerencia', 'asesor')", [target]);
          if (!staff[0]) return res.status(422).json({ ok: false, message: 'Persona no válida.' });
        }
      } else if (req.user.role === 'asesor') {
        allowed = (target === req.user.id && c.assigned_to === null) || (target === null && c.assigned_to === req.user.id);
      }
      if (!allowed) return res.status(403).json({ ok: false, message: 'No puedes asignar este caso.' });
      updates.push('assigned_to = ?');
      params.push(target);
    }

    if (status !== undefined) {
      if (!STAGE_IDS.includes(status)) return res.status(422).json({ ok: false, message: 'Etapa no válida.' });
      if (!canWorkCase(req.user, c) && !(req.user.role === 'asesor' && assignedTo !== undefined)) {
        return res.status(403).json({ ok: false, message: 'Toma el caso para cambiar su etapa.' });
      }
      updates.push('status = ?');
      params.push(status);
    }

    if (updates.length === 0) return res.status(422).json({ ok: false, message: 'Nada que cambiar.' });
    await pool.execute(`UPDATE intake_submissions SET ${updates.join(', ')} WHERE id = ?`, [...params, c.id]);
    if (assignedTo !== undefined) {
      let who = 'sin responsable';
      if (params[0] !== null) {
        const [named] = await pool.execute('SELECT name FROM staff_users WHERE id = ?', [params[0]]);
        who = `responsable: ${named[0]?.name || 'otra persona'}`;
      }
      await logEvent(c.id, req.user.id, 'asignación', who);
    }
    if (status !== undefined) await logEvent(c.id, req.user.id, 'etapa', `${c.status} → ${status}`);
    res.json({ ok: true });
  }));

  router.post('/cases/:id/notes', auth, wrap(async (req, res) => {
    const c = await fetchCase(req, res);
    if (!c) return;
    if (!canWorkCase(req.user, c)) return res.status(403).json({ ok: false, message: 'Toma el caso para agregar notas.' });
    const body = String(req.body?.body || '').trim();
    if (!body || body.length > 2000) return res.status(422).json({ ok: false, message: 'La nota debe tener entre 1 y 2000 caracteres.' });
    await pool.execute('INSERT INTO case_notes (submission_id, user_id, body) VALUES (?, ?, ?)', [c.id, req.user.id, body]);
    await logEvent(c.id, req.user.id, 'nota');
    res.status(201).json({ ok: true });
  }));

  router.put('/cases/:id/checklist/:key', auth, wrap(async (req, res) => {
    const c = await fetchCase(req, res);
    if (!c) return;
    if (!canWorkCase(req.user, c)) return res.status(403).json({ ok: false, message: 'Toma el caso para marcar documentos.' });
    const key = String(req.params.key);
    if (!checklistFor(c.category).some(([k]) => k === key)) return res.status(404).json({ ok: false, message: 'Documento no válido.' });
    const done = req.body?.done === true ? 1 : 0;
    await pool.execute(
      `INSERT INTO case_checklist (submission_id, item_key, done, updated_by) VALUES (?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE done = VALUES(done), updated_by = VALUES(updated_by)`,
      [c.id, key, done, req.user.id]
    );
    const label = checklistFor(c.category).find(([k]) => k === key)[1];
    await logEvent(c.id, req.user.id, 'documento', `${label}: ${done ? 'recibido' : 'pendiente'}`);
    res.json({ ok: true });
  }));

  // ---- Team (gerencia) ----
  router.get('/users', auth, requireRole('gerencia'), wrap(async (_req, res) => {
    const [rows] = await pool.query('SELECT id, email, name, role, active, totp_enabled, password_hash IS NOT NULL AS has_password FROM staff_users ORDER BY created_at');
    res.json({
      ok: true,
      users: rows.map((r) => ({ id: r.id, email: r.email, name: r.name, role: r.role, roleLabel: ROLES[r.role], active: Boolean(r.active), twoFactor: Boolean(r.totp_enabled), activated: Boolean(r.has_password) }))
    });
  }));

  router.post('/users', auth, requireRole('gerencia'), wrap(async (req, res) => {
    const { email, name, role } = req.body || {};
    const cleanEmail = String(email || '').trim().toLowerCase();
    if (!EMAIL_RE.test(cleanEmail) || !String(name || '').trim() || !ROLES[role]) {
      return res.status(422).json({ ok: false, message: 'Revisa nombre, correo y perfil.' });
    }
    const token = randomToken();
    try {
      await pool.execute(
        `INSERT INTO staff_users (email, name, role, invite_token_hash, invite_expires_at)
         VALUES (?, ?, ?, ?, DATE_ADD(UTC_TIMESTAMP(), INTERVAL 48 HOUR))`,
        [cleanEmail, String(name).trim().slice(0, 160), role, sha256(token)]
      );
    } catch (error) {
      if (error?.code === 'ER_DUP_ENTRY') return res.status(409).json({ ok: false, message: 'Ese correo ya tiene cuenta.' });
      throw error;
    }
    const base = env.APP_URL || 'https://www.nexoreclamaciones.com';
    const inviteUrl = `${base.replace(/\/$/, '')}/interno/activar?token=${token}`;
    let emailed = false;
    if (mailer?.sendInvite) {
      try {
        await mailer.sendInvite({ to: cleanEmail, name: String(name).trim(), url: inviteUrl });
        emailed = true;
      } catch (error) {
        logError('Invite email failed', error);
      }
    }
    await logEvent(null, req.user.id, 'usuario', `invitación a ${role}`);
    res.status(201).json({ ok: true, inviteUrl, emailed });
  }));

  // New invitation link for someone who has not created a password yet (the old link stops working).
  router.post('/users/:id/invite', auth, requireRole('gerencia'), wrap(async (req, res) => {
    const id = toId(req.params.id);
    if (!id) return res.status(404).json({ ok: false });
    const [rows] = await pool.execute('SELECT id, email, name, role, password_hash FROM staff_users WHERE id = ? AND active = 1', [id]);
    const user = rows[0];
    if (!user) return res.status(404).json({ ok: false, message: 'Usuario no encontrado.' });
    if (user.password_hash) return res.status(409).json({ ok: false, message: 'Esa persona ya activó su cuenta.' });
    const token = randomToken();
    await pool.execute('UPDATE staff_users SET invite_token_hash = ?, invite_expires_at = DATE_ADD(UTC_TIMESTAMP(), INTERVAL 48 HOUR) WHERE id = ?', [sha256(token), id]);
    const base = env.APP_URL || 'https://www.nexoreclamaciones.com';
    const inviteUrl = `${base.replace(/\/$/, '')}/interno/activar?token=${token}`;
    let emailed = false;
    if (mailer?.sendInvite) {
      try {
        await mailer.sendInvite({ to: user.email, name: user.name, url: inviteUrl });
        emailed = true;
      } catch (error) {
        logError('Invite email failed', error);
      }
    }
    await logEvent(null, req.user.id, 'usuario', `invitación reenviada a #${id}`);
    res.json({ ok: true, inviteUrl, emailed });
  }));

  router.patch('/users/:id', auth, requireRole('gerencia'), wrap(async (req, res) => {
    const id = toId(req.params.id);
    if (!id) return res.status(404).json({ ok: false });
    const { active, role } = req.body || {};
    if (id === req.user.id) return res.status(422).json({ ok: false, message: 'No puedes cambiar tu propia cuenta.' });
    if (role !== undefined) {
      if (!ROLES[role]) return res.status(422).json({ ok: false, message: 'Perfil no válido.' });
      await pool.execute('UPDATE staff_users SET role = ? WHERE id = ?', [role, id]);
    }
    if (active !== undefined) {
      await pool.execute('UPDATE staff_users SET active = ? WHERE id = ?', [active ? 1 : 0, id]);
      if (!active) await pool.execute('DELETE FROM staff_sessions WHERE user_id = ?', [id]);
    }
    await logEvent(null, req.user.id, 'usuario', `cambio en cuenta #${id}`);
    res.json({ ok: true });
  }));

  addOperationsRoutes(router, { pool, auth, wrap, requireRole, logEvent, fetchCase, canWorkCase, mailer, mercadopago: createMercadoPagoClient(env) });
  addFinanceRoutes(router, { pool, auth, wrap, requireRole, logEvent, fetchCase });
  addDashboardRoutes(router, { pool, auth, wrap, requireRole, logEvent, fetchCase, canWorkCase });
  addCompanyRoutes(router, { pool, auth, wrap, requireRole, logEvent, fetchCase, canWorkCase });
  addManageRoutes(router, { pool, auth, wrap, requireRole, logEvent, fetchCase });
  addAlliesRoutes(router, { pool, auth, wrap, requireRole, logEvent, fetchCase, canWorkCase });

  router.use((_req, res) => res.status(404).json({ ok: false, message: 'Ruta no encontrada.' }));
  return router;
}
