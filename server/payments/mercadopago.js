// Mercado Pago (Checkout Pro). The card/PSE/Nequi data never touches our server: the client pays on Mercado Pago's page.
// We confirm a payment ONLY after asking Mercado Pago's API for it (the webhook body is never trusted).
import crypto from 'node:crypto';
import express from 'express';
import { logError, rateLimit } from '../security.js';

const API = 'https://api.mercadopago.com';
export const EXTERNAL_PREFIX = 'nexo-';

/** Validates the x-signature header (only when MERCADOPAGO_WEBHOOK_SECRET is set). */
export function signatureValid({ secret, header, requestId, dataId }) {
  if (!secret) return true;
  const parts = Object.fromEntries(String(header || '').split(',').map((p) => p.trim().split('=')));
  if (!parts.ts || !parts.v1 || !dataId) return false;
  const manifest = `id:${String(dataId).toLowerCase()};request-id:${requestId || ''};ts:${parts.ts};`;
  const expected = crypto.createHmac('sha256', secret).update(manifest).digest('hex');
  const a = Buffer.from(expected);
  const b = Buffer.from(String(parts.v1));
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

/** Returns null when MERCADOPAGO_ACCESS_TOKEN is not configured. */
export function createMercadoPagoClient(env = process.env, fetchImpl = globalThis.fetch) {
  const token = env.MERCADOPAGO_ACCESS_TOKEN;
  if (!token) return null;
  const base = (env.APP_URL || 'https://www.nexoreclamaciones.com').replace(/\/$/, '');
  const headers = { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' };

  return {
    async createPreference({ paymentId, amount, title, email }) {
      const res = await fetchImpl(`${API}/checkout/preferences`, {
        method: 'POST',
        headers: { ...headers, 'X-Idempotency-Key': `nexo-pref-${paymentId}` },
        body: JSON.stringify({
          items: [{ title, quantity: 1, unit_price: amount, currency_id: 'COP' }],
          payer: email ? { email } : undefined,
          external_reference: `${EXTERNAL_PREFIX}${paymentId}`,
          notification_url: `${base}/api/payments/mercadopago/webhook`,
          back_urls: { success: `${base}/`, pending: `${base}/`, failure: `${base}/` },
          auto_return: 'approved',
          expires: true,
          expiration_date_to: new Date(Date.now() + 7 * 24 * 3600 * 1000).toISOString()
        })
      });
      if (!res.ok) throw new Error(`Mercado Pago preference failed: ${res.status}`);
      const data = await res.json();
      return { url: data.init_point };
    },
    async getPayment(id) {
      const res = await fetchImpl(`${API}/v1/payments/${encodeURIComponent(id)}`, { headers });
      if (!res.ok) throw new Error(`Mercado Pago lookup failed: ${res.status}`);
      return res.json();
    }
  };
}

/** Public webhook router, mounted at /api/payments/mercadopago. */
export function createMercadoPagoWebhook({ pool, env = process.env, client = createMercadoPagoClient(env) }) {
  const router = express.Router();
  const limiter = rateLimit({ windowMs: 60 * 1000, max: 120, message: 'Demasiadas solicitudes.' });

  router.post('/webhook', limiter, async (req, res) => {
    try {
      const dataId = req.body?.data?.id ?? req.query['data.id'];
      const type = req.body?.type ?? req.query.type ?? req.query.topic;
      if (!client || type !== 'payment' || !dataId) return res.sendStatus(200);

      const valid = signatureValid({
        secret: env.MERCADOPAGO_WEBHOOK_SECRET,
        header: req.headers['x-signature'],
        requestId: req.headers['x-request-id'],
        dataId: req.query['data.id'] ?? dataId
      });
      if (!valid) return res.sendStatus(401);

      const payment = await client.getPayment(dataId);
      const ref = String(payment.external_reference || '');
      if (!ref.startsWith(EXTERNAL_PREFIX)) return res.sendStatus(200);
      const rowId = Number(ref.slice(EXTERNAL_PREFIX.length));
      if (!Number.isInteger(rowId) || rowId < 1) return res.sendStatus(200);

      const [rows] = await pool.execute('SELECT id, submission_id, kind, amount_cop, status FROM case_payments WHERE id = ? AND method = ?', [rowId, 'mercadopago']);
      const row = rows[0];
      if (!row) return res.sendStatus(200);

      const approved =
        payment.status === 'approved' && payment.currency_id === 'COP' && Math.round(Number(payment.transaction_amount)) === Number(row.amount_cop);
      if (!approved) return res.sendStatus(200);

      const [update] = await pool.execute(
        "UPDATE case_payments SET status = 'confirmado', confirmed_at = UTC_TIMESTAMP(), transfer_reference = ? WHERE id = ? AND status <> 'confirmado'",
        [`MP ${String(payment.id).slice(0, 30)}`, row.id]
      );
      if (update.affectedRows) {
        await pool.execute('INSERT INTO case_events (submission_id, user_id, action, detail) VALUES (?, NULL, ?, ?)', [row.submission_id, 'pago', `${row.kind} confirmado por Mercado Pago`]);
        if (row.kind === 'estudio') {
          const [moved] = await pool.execute("UPDATE intake_submissions SET status = 'estudio_pagado' WHERE id = ? AND status IN ('recibido', 'contactado')", [row.submission_id]);
          if (moved.affectedRows) {
            await pool.execute('INSERT INTO case_events (submission_id, user_id, action, detail) VALUES (?, NULL, ?, ?)', [row.submission_id, 'etapa', 'a estudio_pagado (Mercado Pago)']);
          }
        }
      }
      return res.sendStatus(200);
    } catch (error) {
      logError('Mercado Pago webhook failed', error);
      return res.sendStatus(500); // Mercado Pago retries on non-2xx
    }
  });

  return router;
}
