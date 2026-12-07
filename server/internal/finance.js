// Phase 3 routes: fees (honorarios) per case and management reports.
import { STAGES } from '../../shared/cases.js';
import { feeDue, PERCENT_THRESHOLD_COP, validateFee } from '../../shared/fees.js';

const feeJson = (row) =>
  row && {
    model: row.model,
    status: row.status,
    fixedCop: Number(row.fixed_cop),
    percent: Number(row.percent),
    claimAmountCop: Number(row.claim_amount_cop),
    recoveredCop: Number(row.recovered_cop),
    note: row.note
  };

export function addFinanceRoutes(router, { pool, auth, wrap, requireRole, logEvent, fetchCase }) {
  const money = requireRole('gerencia', 'administracion');

  router.get('/cases/:id/fee', auth, money, wrap(async (req, res) => {
    const c = await fetchCase(req, res);
    if (!c) return;
    const [rows] = await pool.execute('SELECT * FROM case_fees WHERE submission_id = ?', [c.id]);
    const fee = feeJson(rows[0]);
    const [paid] = await pool.execute(
      "SELECT COALESCE(SUM(amount_cop), 0) AS total FROM case_payments WHERE submission_id = ? AND kind = 'honorario' AND status = 'confirmado'",
      [c.id]
    );
    const collected = Number(paid[0].total);
    res.json({
      ok: true,
      fee,
      threshold: PERCENT_THRESHOLD_COP,
      estimate: fee ? feeDue(fee, { estimate: true }) : 0,
      due: fee ? feeDue(fee) : 0,
      collected,
      canEdit: req.user.role === 'gerencia'
    });
  }));

  router.put('/cases/:id/fee', auth, requireRole('gerencia'), wrap(async (req, res) => {
    const c = await fetchCase(req, res);
    if (!c) return;
    const { error, value } = validateFee(req.body);
    if (error) return res.status(422).json({ ok: false, message: error });
    await pool.execute(
      `INSERT INTO case_fees (submission_id, model, status, fixed_cop, percent, claim_amount_cop, recovered_cop, note, updated_by)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE model = VALUES(model), status = VALUES(status), fixed_cop = VALUES(fixed_cop), percent = VALUES(percent),
         claim_amount_cop = VALUES(claim_amount_cop), recovered_cop = VALUES(recovered_cop), note = VALUES(note), updated_by = VALUES(updated_by)`,
      [c.id, value.model, value.status, value.fixedCop, value.percent, value.claimAmountCop, value.recoveredCop, value.note, req.user.id]
    );
    await logEvent(c.id, req.user.id, 'honorarios', `${value.model} · ${value.status}`);
    res.json({ ok: true });
  }));

  // ---------------- Reports ----------------
  router.get('/reports/summary', auth, money, wrap(async (_req, res) => {
    const [stageRows] = await pool.query('SELECT status, COUNT(*) AS n FROM intake_submissions GROUP BY status');
    const [categoryRows] = await pool.query('SELECT category, COUNT(*) AS n FROM intake_submissions GROUP BY category');
    const [weekRows] = await pool.query(
      `SELECT DATE_FORMAT(DATE_SUB(DATE(created_at), INTERVAL WEEKDAY(created_at) DAY), '%Y-%m-%d') AS week, COUNT(*) AS n
       FROM intake_submissions WHERE created_at >= (NOW() - INTERVAL 8 WEEK) GROUP BY week ORDER BY week`
    );
    const [[totals]] = await pool.query('SELECT COUNT(*) AS total FROM intake_submissions');
    const [[studies]] = await pool.query(
      `SELECT COUNT(DISTINCT submission_id) AS cases, COALESCE(SUM(amount_cop), 0) AS amount
       FROM case_payments WHERE kind = 'estudio' AND status = 'confirmado'`
    );
    const [[pendingPayments]] = await pool.query("SELECT COUNT(*) AS n, COALESCE(SUM(amount_cop), 0) AS amount FROM case_payments WHERE status = 'pendiente'");
    const [[feeCollected]] = await pool.query("SELECT COALESCE(SUM(amount_cop), 0) AS amount FROM case_payments WHERE kind = 'honorario' AND status = 'confirmado'");
    const [feeRows] = await pool.query("SELECT * FROM case_fees WHERE status = 'aceptada'");
    const agreed = feeRows.reduce((sum, row) => sum + feeDue(feeJson(row)), 0);
    const [apptRows] = await pool.query(
      "SELECT status, COUNT(*) AS n FROM case_appointments WHERE starts_at >= (UTC_TIMESTAMP() - INTERVAL 30 DAY) GROUP BY status"
    );
    const [[sessions]] = await pool.query(
      "SELECT COUNT(*) AS done, SUM(decision = 'viable') AS viable FROM case_appointments WHERE status = 'realizada'"
    );

    const byStage = Object.fromEntries(stageRows.map((r) => [r.status, Number(r.n)]));
    res.json({
      ok: true,
      totalCases: Number(totals.total),
      stages: STAGES.map((s) => ({ id: s.id, label: s.label, count: byStage[s.id] || 0 })),
      categories: categoryRows.map((r) => ({ category: r.category, count: Number(r.n) })),
      weekly: weekRows.map((r) => ({ week: r.week, count: Number(r.n) })),
      studies: { cases: Number(studies.cases), amount: Number(studies.amount) },
      pendingPayments: { count: Number(pendingPayments.n), amount: Number(pendingPayments.amount) },
      fees: { agreedCop: agreed, collectedCop: Number(feeCollected.amount), acceptedCases: feeRows.length },
      appointments: apptRows.map((r) => ({ status: r.status, count: Number(r.n) })),
      sessions: { done: Number(sessions.done || 0), viable: Number(sessions.viable || 0) }
    });
  }));
}
