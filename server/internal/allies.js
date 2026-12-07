// Partner network: directory (gerencia manages, gerencia and asesor read) and referrals of cases to allies.
import { REFERRAL_STATUSES, validateAlly } from '../../shared/allies.js';

const toId = (value) => {
  const id = Number(value);
  return Number.isInteger(id) && id > 0 ? id : null;
};

const allyJson = (row) => ({
  id: row.id,
  name: row.name,
  kind: row.kind,
  city: row.city,
  contactName: row.contact_name,
  phone: row.phone,
  email: row.email,
  notes: row.notes,
  active: Boolean(row.active),
  referrals: row.referrals === undefined ? undefined : Number(row.referrals)
});

export function addAlliesRoutes(router, { pool, auth, wrap, requireRole, logEvent, fetchCase, canWorkCase }) {
  const readers = requireRole('gerencia', 'asesor');
  const manager = requireRole('gerencia');

  router.get('/allies', auth, readers, wrap(async (req, res) => {
    const onlyActive = req.user.role !== 'gerencia' || req.query.all !== '1';
    const [rows] = await pool.query(
      `SELECT a.*, (SELECT COUNT(*) FROM case_referrals r WHERE r.ally_id = a.id) AS referrals
       FROM allies a ${onlyActive ? 'WHERE a.active = 1' : ''} ORDER BY a.city, a.kind, a.name LIMIT 500`
    );
    res.json({ ok: true, allies: rows.map(allyJson) });
  }));

  router.post('/allies', auth, manager, wrap(async (req, res) => {
    const { error, value } = validateAlly(req.body);
    if (error) return res.status(422).json({ ok: false, message: error });
    const [result] = await pool.execute(
      'INSERT INTO allies (name, kind, city, contact_name, phone, email, notes, active) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
      [value.name, value.kind, value.city, value.contactName, value.phone, value.email, value.notes, value.active]
    );
    await logEvent(null, req.user.id, 'aliados', `nuevo aliado: ${value.name}`);
    res.status(201).json({ ok: true, id: result.insertId });
  }));

  router.patch('/allies/:id', auth, manager, wrap(async (req, res) => {
    const id = toId(req.params.id);
    if (!id) return res.status(404).json({ ok: false, message: 'Aliado no encontrado.' });
    const { error, value } = validateAlly(req.body);
    if (error) return res.status(422).json({ ok: false, message: error });
    const [result] = await pool.execute(
      'UPDATE allies SET name = ?, kind = ?, city = ?, contact_name = ?, phone = ?, email = ?, notes = ?, active = ? WHERE id = ?',
      [value.name, value.kind, value.city, value.contactName, value.phone, value.email, value.notes, value.active, id]
    );
    if (!result.affectedRows) return res.status(404).json({ ok: false, message: 'Aliado no encontrado.' });
    await logEvent(null, req.user.id, 'aliados', `actualizado: ${value.name}`);
    res.json({ ok: true });
  }));

  // ---------------- Referrals from a case ----------------
  const REFERRAL_SELECT = `SELECT r.id, r.status, r.note, r.created_at, a.id AS ally_id, a.name, a.kind, a.city, a.phone, a.email
    FROM case_referrals r JOIN allies a ON a.id = r.ally_id`;
  const referralJson = (r) => ({
    id: r.id,
    status: r.status,
    note: r.note,
    createdAt: r.created_at,
    ally: { id: r.ally_id, name: r.name, kind: r.kind, city: r.city, phone: r.phone, email: r.email }
  });

  router.get('/cases/:id/referrals', auth, readers, wrap(async (req, res) => {
    const c = await fetchCase(req, res);
    if (!c) return;
    const [rows] = await pool.execute(`${REFERRAL_SELECT} WHERE r.submission_id = ? ORDER BY r.id DESC`, [c.id]);
    res.json({ ok: true, referrals: rows.map(referralJson), canRefer: canWorkCase(req.user, c) });
  }));

  router.post('/cases/:id/referrals', auth, readers, wrap(async (req, res) => {
    const c = await fetchCase(req, res);
    if (!c) return;
    if (!canWorkCase(req.user, c)) return res.status(403).json({ ok: false, message: 'Toma el caso para derivarlo.' });
    const allyId = toId(req.body?.allyId);
    const [allies] = allyId ? await pool.execute('SELECT id, name FROM allies WHERE id = ? AND active = 1', [allyId]) : [[]];
    if (!allies[0]) return res.status(422).json({ ok: false, message: 'Elige un aliado activo.' });
    const [open] = await pool.execute("SELECT id FROM case_referrals WHERE submission_id = ? AND ally_id = ? AND status IN ('derivado', 'aceptado') LIMIT 1", [c.id, allyId]);
    if (open[0]) return res.status(409).json({ ok: false, message: 'Este caso ya está derivado a ese aliado.' });
    const note = String(req.body?.note || '').trim().slice(0, 255) || null;
    await pool.execute('INSERT INTO case_referrals (submission_id, ally_id, note, created_by) VALUES (?, ?, ?, ?)', [c.id, allyId, note, req.user.id]);
    await logEvent(c.id, req.user.id, 'derivación', `derivado a ${allies[0].name}`);
    res.status(201).json({ ok: true });
  }));

  router.patch('/referrals/:id', auth, readers, wrap(async (req, res) => {
    const id = toId(req.params.id);
    const status = req.body?.status;
    if (!id || !REFERRAL_STATUSES[status]) return res.status(422).json({ ok: false, message: 'Estado no válido.' });
    const [rows] = await pool.execute('SELECT r.id, r.submission_id, a.name FROM case_referrals r JOIN allies a ON a.id = r.ally_id WHERE r.id = ?', [id]);
    if (!rows[0]) return res.status(404).json({ ok: false, message: 'Derivación no encontrada.' });
    const [caseRows] = await pool.execute('SELECT * FROM intake_submissions WHERE id = ?', [rows[0].submission_id]);
    if (!caseRows[0] || !canWorkCase(req.user, caseRows[0])) return res.status(403).json({ ok: false, message: 'No puedes cambiar esta derivación.' });
    await pool.execute('UPDATE case_referrals SET status = ? WHERE id = ?', [status, id]);
    await logEvent(rows[0].submission_id, req.user.id, 'derivación', `${rows[0].name}: ${status}`);
    res.json({ ok: true });
  }));
}
