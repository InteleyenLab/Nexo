import 'dotenv/config';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import mysql from 'mysql2/promise';
import { getAgentPage, renderAgentHtml, renderAgentMarkdown, renderJsonLd, SITE_URL } from './server/agentContent.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const app = express();
const port = Number(process.env.PORT || 3000);
const distDir = path.join(__dirname, 'dist');
const distIndexPath = path.join(distDir, 'index.html');

const pool = mysql.createPool({
  host: process.env.DB_HOST || '127.0.0.1',
  port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  waitForConnections: true,
  connectionLimit: 5,
  queueLimit: 0
});

const allowedCategories = new Set(['vehiculos', 'propiedades', 'negocios', 'lesiones', 'otros']);

function validateSubmission(body) {
  const errors = {};
  if (!allowedCategories.has(body.category)) errors.category = 'Categoría inválida.';
  if (typeof body.fullName !== 'string' || body.fullName.trim().length < 3) errors.fullName = 'Nombre inválido.';
  if (typeof body.phone !== 'string' || body.phone.replace(/\s+/g, '').length < 7) errors.phone = 'Teléfono inválido.';
  if (typeof body.city !== 'string' || !body.city.trim()) errors.city = 'Ciudad requerida.';
  if (typeof body.briefDescription !== 'string' || body.briefDescription.trim().length < 15) {
    errors.briefDescription = 'Descripción demasiado corta.';
  }
  if (body.email && (typeof body.email !== 'string' || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(body.email))) {
    errors.email = 'Correo inválido.';
  }
  if (body.privacyConsent !== true) errors.privacyConsent = 'El consentimiento es obligatorio.';
  return errors;
}

async function ensureSchema() {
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
}

app.use(express.json({ limit: '32kb' }));

app.get('/api/health', async (_req, res) => {
  try {
    await pool.query('SELECT 1');
    res.json({ ok: true, database: 'connected' });
  } catch (error) {
    console.error('Database health check failed', error);
    res.status(503).json({ ok: false, database: 'unavailable' });
  }
});

app.post('/api/intake', async (req, res) => {
  const body = req.body || {};
  const errors = validateSubmission(body);
  if (Object.keys(errors).length > 0) return res.status(422).json({ ok: false, errors });

  const referenceCode = `NEXO-${new Date().getUTCFullYear()}-${crypto.randomBytes(4).toString('hex').toUpperCase()}`;
  const sql = `
    INSERT INTO intake_submissions (
      reference_code, category, service_interest, full_name, phone, email, city,
      incident_date, incident_type, knows_third_party, knows_insurer, insurer_name,
      prior_claim_status, brief_description, preferred_channel, preferred_schedule,
      privacy_consent
    ) VALUES (?, ?, ?, ?, ?, ?, ?, NULLIF(?, ''), ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `;
  const values = [
    referenceCode,
    body.category,
    body.serviceInterest || 'por_definir',
    body.fullName.trim(),
    body.phone.trim(),
    body.email?.trim() || null,
    body.city.trim(),
    body.incidentDate || '',
    body.incidentType || null,
    body.knowsThirdParty || null,
    body.knowsInsurer || null,
    body.insurerName || null,
    body.priorClaimStatus || null,
    body.briefDescription.trim(),
    body.preferredChannel || null,
    body.preferredSchedule || null,
    1
  ];

  try {
    const [result] = await pool.execute(sql, values);
    res.status(201).json({
      ok: true,
      id: result.insertId,
      referenceCode,
      createdAt: new Date().toISOString(),
      status: 'recibido'
    });
  } catch (error) {
    console.error('Intake submission failed', error);
    res.status(500).json({ ok: false, message: 'No fue posible registrar el caso. Intenta nuevamente.' });
  }
});

function renderDocument(pathname) {
  const page = getAgentPage(pathname) || {
    title: 'Página no encontrada | NEXO Reclamaciones',
    description: 'La página solicitada no existe.',
    h1: 'Página no encontrada',
    intro: 'La dirección solicitada no existe o fue trasladada.',
    sections: [['Volver al inicio', 'Consulta la información oficial de NEXO Reclamaciones desde la página principal.']]
  };
  const template = fs.readFileSync(distIndexPath, 'utf8');
  const canonical = `${SITE_URL}${pathname === '/' ? '/' : pathname}`;
  const jsonLd = JSON.stringify(renderJsonLd(pathname, page)).replace(/</g, '\\u003c');
  const head = `<title>${page.title}</title><meta name="description" content="${page.description}"><link rel="canonical" href="${canonical}"><link rel="alternate" type="text/markdown" href="${canonical}" title="Markdown representation"><link rel="ai-catalog" href="/.well-known/ai-catalog.json"><script type="application/ld+json">${jsonLd}</script>`;
  return template
    .replace(/<title>.*?<\/title>/s, '')
    .replace(/<meta name="description"[^>]*>/, '')
    .replace(/<link rel="canonical"[^>]*>/, '')
    .replace('</head>', `${head}</head>`)
    .replace('<div id="root"></div>', `<div id="root">${renderAgentHtml(page)}</div>`);
}

const wantsMarkdown = (req) => req.accepts(['text/html', 'text/markdown']) === 'text/markdown';

app.use(express.static(distDir, { index: false }));
app.get('*', (req, res) => {
  if (req.path.startsWith('/api/')) return res.status(404).json({ ok: false, message: 'API route not found.' });
  const page = getAgentPage(req.path);
  if (!page) {
    if (wantsMarkdown(req)) {
      res.type('text/markdown').set('Vary', 'Accept').status(404).send('# Página no encontrada\n\nLa dirección solicitada no existe.');
    } else {
      res.status(404).set('Link', '</llms.txt>; rel="describedby"; type="text/plain"').send(renderDocument('/404'));
    }
    return;
  }
  const linkHeader = '</llms.txt>; rel="describedby"; type="text/plain", </llms-full.txt>; rel="alternate"; type="text/plain", <' + req.path + '>; rel="alternate"; type="text/markdown"';
  if (wantsMarkdown(req)) {
    return res.type('text/markdown').set({ Vary: 'Accept', Link: linkHeader }).send(renderAgentMarkdown(req.path, page));
  }
  return res.type('html').set({ Vary: 'Accept', Link: linkHeader }).send(renderDocument(req.path));
});

ensureSchema()
  .then(() => app.listen(port, () => console.log(`NEXO server listening on port ${port}`)))
  .catch((error) => {
    console.error('Database initialization failed', error);
    process.exit(1);
  });
