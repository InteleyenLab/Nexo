import 'dotenv/config';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import mysql from 'mysql2/promise';
import { createApp, ensureSchema, purgeExpired } from './server/app.js';
import { ensureInternalSchema } from './server/internal/schema.js';
import { logError } from './server/security.js';
import { createMailer } from './server/mailer.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const port = Number(process.env.PORT || 3000);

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

const mailer = createMailer();
if (!mailer) console.warn('SMTP not configured: new cases will be stored but no email will be sent.');

const app = createApp({ pool, distDir: path.join(__dirname, 'dist'), mailer });

async function runPurge() {
  try {
    const removed = await purgeExpired(pool);
    if (removed > 0) console.log(`Retention purge removed ${removed} submissions`);
  } catch (error) {
    logError('Retention purge failed', error);
  }
}

ensureSchema(pool)
  .then(() =>
    // The internal app must never take the public site down if its tables cannot be created.
    ensureInternalSchema(pool).catch((error) => logError('Internal schema failed', error))
  )
  .then(() => {
    app.listen(port, () => console.log(`NEXO server listening on port ${port}`));
    runPurge();
    setInterval(runPurge, 24 * 60 * 60 * 1000).unref();
  })
  .catch((error) => {
    logError('Database initialization failed', error);
    process.exit(1);
  });
