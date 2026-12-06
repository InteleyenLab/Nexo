// Security middleware without extra dependencies.

const CSP = [
  "default-src 'self'",
  "script-src 'self'",
  "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
  "font-src 'self' https://fonts.gstatic.com",
  "img-src 'self' data:",
  "connect-src 'self'",
  "frame-ancestors 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "object-src 'none'",
  'upgrade-insecure-requests'
].join('; ');

export function securityHeaders(_req, res, next) {
  res.set({
    'Content-Security-Policy': CSP,
    'Strict-Transport-Security': 'max-age=31536000; includeSubDomains',
    'X-Frame-Options': 'DENY',
    'X-Content-Type-Options': 'nosniff',
    'Referrer-Policy': 'strict-origin-when-cross-origin',
    'Permissions-Policy': 'camera=(), microphone=(), geolocation=(), payment=(), interest-cohort=()',
    'Cross-Origin-Opener-Policy': 'same-origin'
  });
  next();
}

/** Redirect the bare domain to the canonical www host (301). */
export function canonicalHost(canonicalHostname) {
  const bare = canonicalHostname.replace(/^www\./, '');
  return (req, res, next) => {
    const forwarded = String(req.headers['x-forwarded-host'] || '').split(',')[0].trim();
    const host = String(forwarded || req.headers.host || '').toLowerCase().split(':')[0];
    if (host === bare) return res.redirect(301, `https://${canonicalHostname}${req.originalUrl}`);
    next();
  };
}

/** Fixed-window in-memory rate limiter (single Node process on Hostinger). */
export function rateLimit({ windowMs, max, message }) {
  const hits = new Map();
  setInterval(() => {
    const now = Date.now();
    for (const [key, entry] of hits) if (entry.reset <= now) hits.delete(key);
  }, windowMs).unref();

  return (req, res, next) => {
    const key = req.ip || 'unknown';
    const now = Date.now();
    let entry = hits.get(key);
    if (!entry || entry.reset <= now) {
      entry = { count: 0, reset: now + windowMs };
      hits.set(key, entry);
    }
    entry.count += 1;
    if (entry.count > max) {
      res.set('Retry-After', String(Math.ceil((entry.reset - now) / 1000)));
      return res.status(429).json({ ok: false, message });
    }
    next();
  };
}

/** Log database errors without SQL text or values (may contain personal data). */
export function logError(label, error) {
  console.error(label, { code: error?.code, errno: error?.errno });
}
