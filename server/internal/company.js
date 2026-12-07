// Company administration for gerencia: company data, service catalog, module switches, audit log, team performance.
import { PERCENT_THRESHOLD_COP } from '../../shared/fees.js';

const toId = (value) => {
  const id = Number(value);
  return Number.isInteger(id) && id > 0 ? id : null;
};

// ---------------- Company data (stored in app_settings) ----------------
export const COMPANY_FIELDS = {
  legalName: { key: 'company_legal_name', label: 'Razón social', max: 160 },
  nit: { key: 'company_nit', label: 'NIT', max: 20 },
  phone: { key: 'company_phone', label: 'Teléfono', max: 20 },
  email: { key: 'company_email', label: 'Correo', max: 120 },
  address: { key: 'company_address', label: 'Dirección', max: 200 },
  city: { key: 'company_city', label: 'Ciudad', max: 80 },
  website: { key: 'company_website', label: 'Sitio web', max: 200 },
  schedule: { key: 'company_schedule', label: 'Horario de atención', max: 200 }
};

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/** Validates the provided company fields (partial updates allowed). Returns { error } or { value } with trimmed strings. */
export function validateCompany(input) {
  const body = input && typeof input === 'object' ? input : {};
  const value = {};
  for (const [name, def] of Object.entries(COMPANY_FIELDS)) {
    if (body[name] === undefined || body[name] === null) continue;
    if (typeof body[name] !== 'string') return { error: `${def.label}: valor no válido.` };
    const text = body[name].trim();
    if (text.length > def.max) return { error: `${def.label}: máximo ${def.max} caracteres.` };
    if (text) {
      if (name === 'email' && !EMAIL_RE.test(text)) return { error: 'Escribe un correo válido.' };
      if (name === 'phone' && (text.length < 7 || !/^[0-9+()\-\s.]+$/.test(text))) {
        return { error: 'El teléfono debe tener entre 7 y 20 caracteres (números, +, espacios o guiones).' };
      }
      if (name === 'nit' && !/^[0-9][0-9.\-]{3,18}[0-9]$/.test(text)) {
        return { error: 'El NIT debe tener entre 5 y 20 caracteres, solo números y guion (ej. 901234567-8).' };
      }
      if (name === 'website') {
        let url = null;
        try {
          url = new URL(text);
        } catch {
          url = null;
        }
        if (!url || !['http:', 'https:'].includes(url.protocol) || !url.hostname.includes('.')) {
          return { error: 'El sitio web debe empezar por http:// o https://.' };
        }
      }
    }
    value[name] = text;
  }
  return { value };
}

// ---------------- Services catalog ----------------
export const PRICING_MODELS = { fijo: 'Valor fijo', porcentaje: 'Porcentaje', mixto: 'Fijo + porcentaje', por_definir: 'Por definir' };
const MAX_COP = 2_000_000_000;
export const SERVICE_NOTE = `El porcentaje aplica por caso y solo a reclamaciones mayores a $${PERCENT_THRESHOLD_COP.toLocaleString('es-CO')} COP; ese piso se valida en cada caso, no en el catálogo.`;

/** Validates a complete service object. Returns { error } or { value }. */
export function validateService(input) {
  const body = input && typeof input === 'object' ? input : {};
  const name = String(body.name ?? '').trim();
  if (name.length < 2 || name.length > 120) return { error: 'El nombre del servicio debe tener entre 2 y 120 caracteres.' };
  const description = String(body.description ?? '').trim();
  if (description.length > 500) return { error: 'La descripción admite máximo 500 caracteres.' };
  const pricingModel = body.pricingModel ?? 'por_definir';
  if (!PRICING_MODELS[pricingModel]) return { error: 'Elige un modelo de cobro válido.' };
  const baseCop = Number(body.baseCop ?? 0);
  const percent = Number(body.percent ?? 0);
  if (!Number.isInteger(baseCop) || baseCop < 0 || baseCop > MAX_COP) return { error: 'El valor base debe ser un número entero en pesos, sin puntos.' };
  if (!Number.isFinite(percent) || percent < 0 || percent > 30) return { error: 'El porcentaje debe estar entre 0 y 30.' };
  const sortOrder = Number(body.sortOrder ?? 0);
  if (!Number.isInteger(sortOrder) || sortOrder < -1000 || sortOrder > 1000) return { error: 'El orden debe ser un número entero entre -1000 y 1000.' };
  if (body.active !== undefined && typeof body.active !== 'boolean' && ![0, 1].includes(body.active)) return { error: 'Estado no válido.' };

  if ((pricingModel === 'fijo' || pricingModel === 'mixto') && baseCop < 1000) return { error: 'Indica el valor fijo en pesos.' };
  if ((pricingModel === 'porcentaje' || pricingModel === 'mixto') && (percent < 0.01 || percent > 30)) {
    return { error: 'El porcentaje debe estar entre 0,01 y 30.' };
  }
  return {
    value: {
      name,
      description: description || null,
      pricingModel,
      baseCop: pricingModel === 'fijo' || pricingModel === 'mixto' ? baseCop : 0,
      percent: pricingModel === 'porcentaje' || pricingModel === 'mixto' ? Math.round(percent * 100) / 100 : 0,
      active: body.active === undefined ? true : Boolean(body.active),
      sortOrder
    }
  };
}

const serviceJson = (row) => ({
  id: Number(row.id),
  name: row.name,
  description: row.description,
  pricingModel: row.pricing_model,
  baseCop: Number(row.base_cop),
  percent: Number(row.percent),
  active: Boolean(row.active),
  sortOrder: Number(row.sort_order)
});

// ---------------- Modules ----------------
export const MODULE_LABELS = {
  embudo: 'Embudo de casos',
  agenda: 'Agenda',
  aliados: 'Aliados',
  cobros: 'Cobros y honorarios',
  reportes: 'Reportes'
};
const MODULES_KEY = 'modules_off';

/** 'agenda,xyz,cobros' -> ['agenda', 'cobros'] (unknown ids are ignored). */
export function parseModulesOff(text) {
  const off = new Set(
    String(text || '')
      .split(',')
      .map((part) => part.trim())
      .filter((id) => Object.hasOwn(MODULE_LABELS, id))
  );
  return Object.keys(MODULE_LABELS).filter((id) => off.has(id));
}

/** { embudo: true, agenda: false } -> 'agenda'. Missing or unknown ids are ignored; missing means "on". */
export function serializeModules(map) {
  const source = map && typeof map === 'object' ? map : {};
  return Object.keys(MODULE_LABELS)
    .filter((id) => source[id] === false)
    .join(',');
}

const modulesMap = (offList) => Object.fromEntries(Object.keys(MODULE_LABELS).map((id) => [id, !offList.includes(id)]));

export function addCompanyRoutes(router, ctx) {
  const { pool, auth, wrap, requireRole, logEvent } = ctx;
  const manager = requireRole('gerencia');
  const readers = requireRole('gerencia', 'asesor', 'administracion');

  const upsert = (key, value) =>
    pool.execute('INSERT INTO app_settings (skey, svalue) VALUES (?, ?) ON DUPLICATE KEY UPDATE svalue = VALUES(svalue)', [key, value]);

  // ---------------- Company data ----------------
  const readCompany = async () => {
    const keys = Object.values(COMPANY_FIELDS).map((f) => f.key);
    const [rows] = await pool.query('SELECT skey, svalue FROM app_settings WHERE skey IN (?)', [keys]);
    const byKey = Object.fromEntries(rows.map((r) => [r.skey, r.svalue]));
    return Object.fromEntries(Object.entries(COMPANY_FIELDS).map(([name, def]) => [name, byKey[def.key] || '']));
  };

  router.get('/company', auth, manager, wrap(async (_req, res) => {
    res.json({ ok: true, company: await readCompany(), labels: Object.fromEntries(Object.entries(COMPANY_FIELDS).map(([n, d]) => [n, d.label])) });
  }));

  router.put('/company', auth, manager, wrap(async (req, res) => {
    const { error, value } = validateCompany(req.body);
    if (error) return res.status(422).json({ ok: false, message: error });
    for (const [name, text] of Object.entries(value)) await upsert(COMPANY_FIELDS[name].key, text);
    await logEvent(null, req.user.id, 'empresa', 'datos de la empresa actualizados');
    res.json({ ok: true, company: await readCompany() });
  }));

  // ---------------- Services ----------------
  router.get('/services', auth, readers, wrap(async (req, res) => {
    const all = req.user.role === 'gerencia' && req.query.all === '1';
    const [rows] = await pool.query(`SELECT * FROM services ${all ? '' : 'WHERE active = 1'} ORDER BY sort_order, name LIMIT 500`);
    res.json({ ok: true, services: rows.map(serviceJson), models: PRICING_MODELS, thresholdCop: PERCENT_THRESHOLD_COP, note: SERVICE_NOTE });
  }));

  router.post('/services', auth, manager, wrap(async (req, res) => {
    const { error, value } = validateService(req.body);
    if (error) return res.status(422).json({ ok: false, message: error });
    const [result] = await pool.execute(
      'INSERT INTO services (name, description, pricing_model, base_cop, percent, active, sort_order) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [value.name, value.description, value.pricingModel, value.baseCop, value.percent, value.active ? 1 : 0, value.sortOrder]
    );
    await logEvent(null, req.user.id, 'servicios', `nuevo servicio: ${value.name}`.slice(0, 255));
    res.status(201).json({ ok: true, id: Number(result.insertId), note: SERVICE_NOTE });
  }));

  router.patch('/services/:id', auth, manager, wrap(async (req, res) => {
    const id = toId(req.params.id);
    if (!id) return res.status(404).json({ ok: false, message: 'Servicio no encontrado.' });
    const [rows] = await pool.execute('SELECT * FROM services WHERE id = ?', [id]);
    if (!rows[0]) return res.status(404).json({ ok: false, message: 'Servicio no encontrado.' });
    const body = req.body && typeof req.body === 'object' ? req.body : {};
    const current = serviceJson(rows[0]);
    const merged = { ...current, ...Object.fromEntries(Object.entries(body).filter(([k]) => Object.hasOwn(current, k))) };
    delete merged.id;
    const { error, value } = validateService(merged);
    if (error) return res.status(422).json({ ok: false, message: error });
    await pool.execute(
      'UPDATE services SET name = ?, description = ?, pricing_model = ?, base_cop = ?, percent = ?, active = ?, sort_order = ? WHERE id = ?',
      [value.name, value.description, value.pricingModel, value.baseCop, value.percent, value.active ? 1 : 0, value.sortOrder, id]
    );
    await logEvent(null, req.user.id, 'servicios', `${value.active ? 'actualizado' : 'desactivado'}: ${value.name}`.slice(0, 255));
    res.json({ ok: true, note: SERVICE_NOTE });
  }));

  // ---------------- Modules ----------------
  const readModules = async () => {
    const [rows] = await pool.execute('SELECT svalue FROM app_settings WHERE skey = ?', [MODULES_KEY]);
    return modulesMap(parseModulesOff(rows[0]?.svalue));
  };

  router.get('/modules', auth, wrap(async (_req, res) => {
    res.json({ ok: true, modules: await readModules(), labels: MODULE_LABELS });
  }));

  router.put('/modules', auth, manager, wrap(async (req, res) => {
    const body = req.body && typeof req.body === 'object' ? req.body : {};
    const incoming = body.modules && typeof body.modules === 'object' ? body.modules : body;
    for (const id of Object.keys(MODULE_LABELS)) {
      if (incoming[id] !== undefined && typeof incoming[id] !== 'boolean') {
        return res.status(422).json({ ok: false, message: 'Cada módulo debe ser verdadero o falso.' });
      }
    }
    const current = await readModules();
    const next = { ...current };
    for (const id of Object.keys(MODULE_LABELS)) if (typeof incoming[id] === 'boolean') next[id] = incoming[id];
    await upsert(MODULES_KEY, serializeModules(next));
    await logEvent(null, req.user.id, 'módulos', `apagados: ${serializeModules(next) || 'ninguno'}`);
    res.json({ ok: true, modules: next, labels: MODULE_LABELS });
  }));

  // ---------------- Audit log (no client data) ----------------
  router.get('/audit', auth, manager, wrap(async (req, res) => {
    const limit = Math.min(Math.max(Math.trunc(Number(req.query.limit)) || 50, 1), 200);
    const where = [];
    const params = [];
    const action = typeof req.query.action === 'string' ? req.query.action.trim().slice(0, 40) : '';
    if (action) {
      where.push('e.action = ?');
      params.push(action);
    }
    const userId = toId(req.query.user);
    if (userId) {
      where.push('e.user_id = ?');
      params.push(userId);
    }
    const [rows] = await pool.query(
      `SELECT e.id, e.action, e.detail, e.created_at, u.id AS user_id, u.name AS user_name, s.reference_code
       FROM case_events e
       LEFT JOIN staff_users u ON u.id = e.user_id
       LEFT JOIN intake_submissions s ON s.id = e.submission_id
       ${where.length ? `WHERE ${where.join(' AND ')}` : ''}
       ORDER BY e.id DESC LIMIT ?`,
      [...params, limit]
    );
    const [actions] = await pool.query('SELECT DISTINCT action FROM case_events ORDER BY action LIMIT 100');
    const [users] = await pool.query('SELECT id, name FROM staff_users ORDER BY name LIMIT 200');
    res.json({
      ok: true,
      events: rows.map((r) => ({
        id: Number(r.id),
        action: r.action,
        detail: r.detail,
        createdAt: r.created_at,
        user: r.user_id ? { id: Number(r.user_id), name: r.user_name } : null,
        referenceCode: r.reference_code || null
      })),
      actions: actions.map((r) => r.action),
      users: users.map((r) => ({ id: Number(r.id), name: r.name }))
    });
  }));

  // ---------------- Team performance ----------------
  // TIMESTAMP columns (notes, events) compare with NOW(); starts_at is DATETIME in UTC so it compares with UTC_TIMESTAMP().
  router.get('/team/performance', auth, manager, wrap(async (_req, res) => {
    const [rows] = await pool.query(
      `SELECT u.id, u.name, u.role,
        (SELECT COUNT(*) FROM intake_submissions s WHERE s.assigned_to = u.id AND s.status NOT IN ('cerrado', 'cerrado_orientacion')) AS active_cases,
        (SELECT COUNT(*) FROM intake_submissions s WHERE s.assigned_to = u.id AND s.status IN ('cerrado', 'cerrado_orientacion')) AS closed_cases,
        (SELECT COUNT(*) FROM case_appointments a WHERE a.advisor_id = u.id AND a.status = 'realizada'
           AND a.starts_at >= (UTC_TIMESTAMP() - INTERVAL 30 DAY) AND a.starts_at <= UTC_TIMESTAMP()) AS sessions_30d,
        (SELECT COUNT(*) FROM case_notes n WHERE n.user_id = u.id AND n.created_at >= (NOW() - INTERVAL 30 DAY)) AS notes_30d,
        (SELECT MAX(e.created_at) FROM case_events e WHERE e.user_id = u.id AND e.action = 'ingreso') AS last_login
       FROM staff_users u
       WHERE u.active = 1 AND u.role IN ('asesor', 'gerencia')
       ORDER BY u.name LIMIT 200`
    );
    res.json({
      ok: true,
      team: rows.map((r) => ({
        id: Number(r.id),
        name: r.name,
        role: r.role,
        activeCases: Number(r.active_cases),
        closedCases: Number(r.closed_cases),
        sessions30d: Number(r.sessions_30d),
        notes30d: Number(r.notes_30d),
        lastLogin: r.last_login || null
      }))
    });
  }));
}
