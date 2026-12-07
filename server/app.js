import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import express from 'express';
import { validateIntake, PRIVACY_POLICY_VERSION } from '../shared/intake.js';
import { escapeHtml, getAgentPage, renderAgentHtml, renderAgentMarkdown, renderJsonLd, SITE_URL } from './agentContent.js';
import { canonicalHost, logError, rateLimit, securityHeaders } from './security.js';
import { PURGEABLE_STAGES } from '../shared/cases.js';
import { createInternalRouter } from './internal/routes.js';
import { createMercadoPagoWebhook } from './payments/mercadopago.js';

export const RETENTION_DAYS = 365;

export async function ensureSchema(pool) {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS intake_submissions (
      id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
      reference_code VARCHAR(32) NOT NULL UNIQUE,
      category VARCHAR(32) NOT NULL,
      service_interest VARCHAR(32) NOT NULL,
      full_name VARCHAR(160) NOT NULL,
      phone VARCHAR(40) NOT NULL,
      email VARCHAR(190) NULL,
      city VARCHAR(120) NOT NULL,
      incident_date DATE NULL,
      incident_type VARCHAR(120) NULL,
      knows_third_party VARCHAR(24) NULL,
      knows_insurer VARCHAR(32) NULL,
      insurer_name VARCHAR(160) NULL,
      prior_claim_status VARCHAR(40) NULL,
      brief_description TEXT NOT NULL,
      preferred_channel VARCHAR(24) NULL,
      preferred_schedule VARCHAR(24) NULL,
      privacy_consent TINYINT(1) NOT NULL,
      status VARCHAR(24) NOT NULL DEFAULT 'recibido',
      created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
      INDEX idx_intake_created_at (created_at),
      INDEX idx_intake_status (status)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  `);

  // Consent evidence (Ley 1581 / Decreto 1377): added idempotently to existing tables.
  const extraColumns = {
    privacy_policy_version: 'VARCHAR(16) NULL',
    consent_at: 'TIMESTAMP NULL',
    consent_channel: 'VARCHAR(16) NULL',
    sensitive_data_consent: 'TINYINT(1) NOT NULL DEFAULT 0',
    urgency: 'VARCHAR(32) NULL'
  };
  const [rows] = await pool.query(
    "SELECT COLUMN_NAME FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'intake_submissions'"
  );
  const existing = new Set(rows.map((row) => row.COLUMN_NAME));
  for (const [name, definition] of Object.entries(extraColumns)) {
    if (!existing.has(name)) await pool.query(`ALTER TABLE intake_submissions ADD COLUMN ${name} ${definition}`);
  }
}

/** Deletes submissions older than the retention period. */
export async function purgeExpired(pool, days = RETENTION_DAYS) {
  // Only cases that never became a contract are purged; active or contracted cases are kept.
  const marks = PURGEABLE_STAGES.map(() => '?').join(', ');
  const [result] = await pool.query(
    `DELETE FROM intake_submissions WHERE created_at < (NOW() - INTERVAL ? DAY) AND status IN (${marks})`,
    [days, ...PURGEABLE_STAGES]
  );
  return result.affectedRows || 0;
}

export function createApp({ pool, distDir, mailer = /** @type {any} */ (null), canonicalHostname = new URL(SITE_URL).hostname }) {
  const app = express();
  app.disable('x-powered-by');
  app.set('trust proxy', 1);

  const indexPath = path.join(distDir, 'index.html');
  let templateCache = null;
  const readTemplate = () => {
    if (templateCache === null || process.env.NODE_ENV !== 'production') {
      templateCache = fs.existsSync(indexPath)
        ? fs.readFileSync(indexPath, 'utf8')
        : '<!doctype html><html lang="es-CO"><head></head><body><div id="root"></div></body></html>';
    }
    return templateCache;
  };

  app.use(canonicalHost(canonicalHostname));
  app.use(securityHeaders);
  app.use(express.json({ limit: '16kb' }));

  app.get('/api/health', async (_req, res) => {
    try {
      await pool.query('SELECT 1');
      res.json({ ok: true, database: 'connected' });
    } catch (error) {
      logError('Database health check failed', error);
      res.status(503).json({ ok: false, database: 'unavailable' });
    }
  });

  const intakeLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 5,
    message: 'Recibimos varias solicitudes desde tu conexión. Espera unos minutos o escríbenos por WhatsApp.'
  });

  app.post('/api/intake', intakeLimiter, async (req, res) => {
    const body = req.body || {};

    // Honeypot: real users never fill the hidden "website" field. Pretend success.
    if (typeof body.website === 'string' && body.website.trim() !== '') {
      return res.status(201).json({ ok: true, referenceCode: 'NEXO-RECIBIDO', status: 'recibido' });
    }

    const { errors, data } = validateIntake(body);
    if (Object.keys(errors).length > 0) return res.status(422).json({ ok: false, errors });

    const consentChannel = body.consentChannel === 'webmcp' ? 'webmcp' : 'web';
    const referenceCode = `NEXO-${new Date().getUTCFullYear()}-${crypto.randomBytes(4).toString('hex').toUpperCase()}`;
    const sql = `
      INSERT INTO intake_submissions (
        reference_code, category, service_interest, full_name, phone, email, city,
        incident_date, incident_type, knows_third_party, knows_insurer, insurer_name,
        prior_claim_status, brief_description, preferred_channel, preferred_schedule,
        privacy_consent, privacy_policy_version, consent_at, consent_channel,
        sensitive_data_consent, urgency
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?, UTC_TIMESTAMP(), ?, ?, ?)
    `;
    const values = [
      referenceCode,
      data.category,
      data.serviceInterest || 'orientacion',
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
      consentChannel,
      body.sensitiveDataConsent === true ? 1 : 0,
      data.urgency || null
    ];

    try {
      await pool.execute(sql, values);
      // Fire-and-forget: a mail failure must never fail the submission.
      if (mailer) {
        Promise.allSettled([
          mailer.notifyTeam({ referenceCode, data }),
          mailer.confirmToUser({ referenceCode, data })
        ]);
      }
      res.status(201).json({ ok: true, referenceCode, createdAt: new Date().toISOString(), status: 'recibido' });
    } catch (error) {
      logError('Intake submission failed', error);
      res.status(500).json({ ok: false, message: 'No fue posible registrar el caso. Intenta nuevamente.' });
    }
  });

  app.use('/api/internal', createInternalRouter({ pool, mailer }));
  app.use('/api/payments/mercadopago', createMercadoPagoWebhook({ pool }));

  app.use('/api', (_req, res) => res.status(404).json({ ok: false, message: 'API route not found.' }));

  // Hashed build assets never change: cache them for a year.
  app.use('/assets', express.static(path.join(distDir, 'assets'), {
    immutable: true,
    maxAge: '1y',
    fallthrough: true
  }));
  app.use(express.static(distDir, { index: false, maxAge: '1h' }));

  const wantsMarkdown = (req) => req.accepts(['text/html', 'text/markdown']) === 'text/markdown';

  function renderDocument(pathname, page) {
    const canonical = `${SITE_URL}${pathname === '/' ? '/' : pathname}`;
    const jsonLd = JSON.stringify(renderJsonLd(pathname, page)).replace(/</g, '\\u003c');
    const title = escapeHtml(page.title);
    const description = escapeHtml(page.description);
    const head = [
      `<title>${title}</title>`,
      `<meta name="description" content="${description}">`,
      `<link rel="canonical" href="${escapeHtml(canonical)}">`,
      `<link rel="alternate" hreflang="es-CO" href="${escapeHtml(canonical)}">`,
      `<link rel="alternate" type="text/markdown" href="${escapeHtml(canonical)}" title="Markdown representation">`,
      `<meta property="og:title" content="${title}">`,
      `<meta property="og:description" content="${description}">`,
      `<meta property="og:url" content="${escapeHtml(canonical)}">`,
      `<meta property="og:type" content="website">`,
      `<meta property="og:locale" content="es_CO">`,
      `<meta property="og:site_name" content="NEXO Reclamaciones">`,
      `<meta property="og:image" content="${SITE_URL}/assets/aistudio/NEXO_logo_v1.1_2400_3d57d331.png">`,
      `<meta name="twitter:card" content="summary_large_image">`,
      `<script type="application/ld+json">${jsonLd}</script>`
    ].join('');
    return readTemplate()
      .replace(/<html lang="[^"]*"/, '<html lang="es-CO"')
      .replace(/<title>.*?<\/title>/s, '')
      .replace(/<meta name="description"[^>]*>/, '')
      .replace(/<link rel="canonical"[^>]*>/, '')
      .replace(/<meta property="og:[^"]*"[^>]*>/g, '')
      .replace(/<meta name="twitter:card"[^>]*>/, '')
      .replace('</head>', `${head}</head>`)
      .replace('<div id="root"></div>', `<div id="root">${renderAgentHtml(page)}</div>`);
  }

  const notFoundPage = {
    type: 'legal',
    title: 'Página no encontrada | NEXO Reclamaciones',
    description: 'La página solicitada no existe.',
    h1: 'Página no encontrada',
    intro: 'La dirección solicitada no existe o fue trasladada.',
    sections: [['Volver al inicio', 'Consulta la información oficial de NEXO Reclamaciones desde la página principal.']]
  };

  // Internal app: same bundle, never indexed, no public content.
  app.get(/^\/interno(\/.*)?$/, (_req, res) => {
    const html = readTemplate()
      .replace(/<title>.*?<\/title>/s, '')
      .replace(/<meta name="description"[^>]*>/, '')
      .replace('</head>', '<meta name="robots" content="noindex, nofollow"><title>NEXO · Interno</title></head>');
    res.type('html').set('X-Robots-Tag', 'noindex, nofollow').send(html);
  });

  app.get('*', (req, res) => {
    const page = getAgentPage(req.path);
    if (!page) {
      if (wantsMarkdown(req)) {
        return res.type('text/markdown').set('Vary', 'Accept').status(404).send('# Página no encontrada\n\nLa dirección solicitada no existe.');
      }
      return res.status(404).set('Link', '</llms.txt>; rel="describedby"; type="text/plain"').send(renderDocument('/404', notFoundPage));
    }
    const linkHeader = '</llms.txt>; rel="describedby"; type="text/plain", </llms-full.txt>; rel="alternate"; type="text/plain", <' + req.path + '>; rel="alternate"; type="text/markdown"';
    if (wantsMarkdown(req)) {
      return res.type('text/markdown').set({ Vary: 'Accept', Link: linkHeader }).send(renderAgentMarkdown(req.path, page));
    }
    return res.type('html').set({ Vary: 'Accept', Link: linkHeader }).send(renderDocument(req.path, page));
  });

  return app;
}
