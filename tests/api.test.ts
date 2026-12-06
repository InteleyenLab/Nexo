import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import type { AddressInfo } from 'node:net';
import type { Server } from 'node:http';
import { createApp } from '../server/app.js';

const validBody = {
  category: 'vehiculos',
  fullName: 'Carlos Gómez',
  phone: '300 123 4567',
  city: 'Barranquilla',
  briefDescription: 'Un camión golpeó mi carro estacionado frente a mi casa.',
  privacyConsent: true
};

const pool = { query: vi.fn(async () => [[{ ok: 1 }]]), execute: vi.fn(async () => [{ insertId: 1 }]) };
let server: Server;
let base: string;

const post = (body: unknown, ip = '10.0.0.1') =>
  fetch(`${base}/api/intake`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'X-Forwarded-For': ip },
    body: JSON.stringify(body)
  });

beforeAll(async () => {
  const app = createApp({ pool, distDir: 'nonexistent-dist', canonicalHostname: 'www.nexoreclamaciones.com' });
  server = app.listen(0);
  await new Promise((resolve) => server.once('listening', resolve));
  base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
});

afterAll(() => server.close());

describe('POST /api/intake', () => {
  it('stores a valid submission with consent evidence', async () => {
    const response = await post(validBody, '10.0.0.2');
    expect(response.status).toBe(201);
    const json = await response.json();
    expect(json.referenceCode).toMatch(/^NEXO-\d{4}-[0-9A-F]{8}$/);
    const values = (pool.execute.mock.calls.at(-1) as unknown as unknown[][])[1];
    expect(values).toContain('2026-12-06');
    expect(values).toContain('web');
  });

  it('rejects invalid payloads with 422', async () => {
    const response = await post({ ...validBody, phone: '12', serviceInterest: 'hack', privacyConsent: false }, '10.0.0.3');
    expect(response.status).toBe(422);
    const { errors } = await response.json();
    expect(Object.keys(errors)).toEqual(expect.arrayContaining(['phone', 'serviceInterest', 'privacyConsent']));
  });

  it('requires sensitive-data consent for injuries', async () => {
    const response = await post({ ...validBody, category: 'lesiones' }, '10.0.0.4');
    expect(response.status).toBe(422);
    expect((await response.json()).errors.sensitiveDataConsent).toBeTruthy();
  });

  it('silently drops honeypot submissions', async () => {
    const calls = pool.execute.mock.calls.length;
    const response = await post({ ...validBody, website: 'spam.example' }, '10.0.0.5');
    expect(response.status).toBe(201);
    expect(pool.execute.mock.calls.length).toBe(calls);
  });

  it('rate limits repeated submissions from one IP', async () => {
    const statuses = [];
    for (let i = 0; i < 6; i += 1) statuses.push((await post(validBody, '10.0.0.9')).status);
    expect(statuses.slice(0, 5).every((status) => status === 201)).toBe(true);
    expect(statuses[5]).toBe(429);
  });

  it('returns 500 without leaking database details', async () => {
    pool.execute.mockRejectedValueOnce(Object.assign(new Error("Data too long for 'Carlos'"), { code: 'ER_DATA_TOO_LONG' }));
    const spy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const response = await post(validBody, '10.0.0.6');
    expect(response.status).toBe(500);
    expect(JSON.stringify(spy.mock.calls)).not.toContain('Carlos');
    spy.mockRestore();
  });
});

describe('pages and headers', () => {
  it('sends security headers and hides Express', async () => {
    const response = await fetch(`${base}/api/health`);
    expect(response.headers.get('x-powered-by')).toBeNull();
    expect(response.headers.get('strict-transport-security')).toContain('max-age');
    expect(response.headers.get('content-security-policy')).toContain("frame-ancestors 'none'");
  });

  it('redirects the bare domain to www', async () => {
    const response = await fetch(`${base}/servicios`, { headers: { 'X-Forwarded-Host': 'nexoreclamaciones.com' }, redirect: 'manual' });
    expect(response.status).toBe(301);
    expect(response.headers.get('location')).toBe('https://www.nexoreclamaciones.com/servicios');
  });

  it('serves HTML with page-specific JSON-LD by default', async () => {
    const html = await (await fetch(`${base}/preguntas-frecuentes`, { headers: { Accept: '*/*' } })).text();
    expect(html).toContain('<html lang="es-CO"');
    expect(html).toContain('"FAQPage"');
    expect(html).toContain('gerencia@nexoreclamaciones.com');
    expect(html).not.toContain('"Offer"');
  });

  it('serves markdown only when explicitly preferred', async () => {
    const response = await fetch(`${base}/`, { headers: { Accept: 'text/markdown' } });
    expect(response.headers.get('content-type')).toContain('text/markdown');
  });

  it('returns a real 404', async () => {
    expect((await fetch(`${base}/no-existe`)).status).toBe(404);
  });
});

describe('email notifications', () => {
  it('notifies the team and confirms to the user without blocking the response', async () => {
    const { createApp: build } = await import('../server/app.js');
    const mailer = {
      notifyTeam: vi.fn(async () => {}),
      confirmToUser: vi.fn(async () => { throw new Error('smtp down'); })
    };
    const app = build({ pool, distDir: "nonexistent-dist", mailer: mailer as never });
    const local = app.listen(0);
    await new Promise((resolve) => local.once('listening', resolve));
    const url = `http://127.0.0.1:${(local.address() as AddressInfo).port}/api/intake`;
    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-Forwarded-For': '10.1.1.1' },
      body: JSON.stringify({ ...validBody, email: 'cliente@example.com' })
    });
    expect(response.status).toBe(201);
    await new Promise((resolve) => setTimeout(resolve, 20));
    expect(mailer.notifyTeam).toHaveBeenCalledTimes(1);
    expect(mailer.confirmToUser).toHaveBeenCalledTimes(1);
    local.close();
  });
});
