// Manual case creation (phone, WhatsApp or walk-in clients) and deletion of cases (gerencia only).
import crypto from 'node:crypto';
import { PRIVACY_POLICY_VERSION, validateIntake } from '../../shared/intake.js';

export function addManageRoutes(router, { pool, auth, wrap, requireRole, logEvent, fetchCase }) {
  router.post('/cases', auth, requireRole('gerencia', 'asesor'), wrap(async (req, res) => {
    const body = req.body || {};
    // The staff member attests that the client authorized the data processing (phone, WhatsApp or in person).
    const { errors, data } = validateIntake({
      ...body,
      privacyConsent: body.consentConfirmed === true,
      sensitiveDataConsent: body.consentConfirmed === true && body.sensitiveConfirmed === true
    });
    if (errors.privacyConsent) errors.consentConfirmed = 'Confirma que el cliente autorizó el tratamiento de sus datos.';
    delete errors.privacyConsent;
    if (errors.sensitiveDataConsent) errors.sensitiveConfirmed = 'En casos de lesiones, confirma la autorización de datos sensibles.';
    delete errors.sensitiveDataConsent;
    if (Object.keys(errors).length) return res.status(422).json({ ok: false, errors, message: 'Revisa los datos del caso.' });

    let assignedTo = null;
    if (req.user.role === 'asesor') assignedTo = req.user.id;
    else if (body.assignedTo) {
      const [rows] = await pool.execute("SELECT id FROM staff_users WHERE id = ? AND active = 1 AND role IN ('gerencia', 'asesor')", [Number(body.assignedTo) || 0]);
      assignedTo = rows[0]?.id ?? null;
    }

    const referenceCode = `NEXO-${new Date().getUTCFullYear()}-${crypto.randomBytes(4).toString('hex').toUpperCase()}`;
    const [result] = await pool.execute(
      `INSERT INTO intake_submissions (
         reference_code, category, service_interest, full_name, phone, email, city, incident_date, incident_type,
         knows_third_party, knows_insurer, insurer_name, prior_claim_status, brief_description, preferred_channel,
         preferred_schedule, privacy_consent, privacy_policy_version, consent_at, consent_channel, sensitive_data_consent,
         urgency, assigned_to
       ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?, UTC_TIMESTAMP(), 'manual', ?, ?, ?)`,
      [
        referenceCode,
        data.category,
        data.serviceInterest || 'por_definir',
        data.fullName,
        data.phone,
        data.email || null,
        data.city,
        data.incidentDate || null,
        data.incidentType || null,
        data.knowsThirdParty || null,
        data.knowsInsurer || null,
        data.insurerName || null,
        data.priorClaimStatus || null,
        data.briefDescription,
        data.preferredChannel || null,
        data.preferredSchedule || null,
        PRIVACY_POLICY_VERSION,
        body.sensitiveConfirmed === true ? 1 : 0,
        data.urgency || null,
        assignedTo
      ]
    );
    await logEvent(result.insertId, req.user.id, 'caso creado', 'ingreso manual por el equipo');
    res.status(201).json({ ok: true, id: result.insertId, referenceCode });
  }));

  // Permanent deletion. The client must send the case reference code as confirmation.
  router.delete('/cases/:id', auth, requireRole('gerencia'), wrap(async (req, res) => {
    const c = await fetchCase(req, res);
    if (!c) return;
    if (String(req.body?.confirmCode || '').trim().toUpperCase() !== String(c.reference_code).toUpperCase()) {
      return res.status(422).json({ ok: false, message: 'Escribe el código del caso para confirmar.' });
    }
    await pool.execute('DELETE FROM case_events WHERE submission_id = ?', [c.id]);
    await pool.execute('DELETE FROM intake_submissions WHERE id = ?', [c.id]);
    // Keep an anonymous trace: only the reference code, no personal data.
    await logEvent(null, req.user.id, 'caso eliminado', c.reference_code);
    res.json({ ok: true });
  }));
}
