import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import type { AddressInfo } from 'node:net';
import type { Server } from 'node:http';
import { createApp } from '../server/app.js';
import { hashPassword, passwordProblem, totpCode, verifyPassword, verifyTotp } from '../server/internal/crypto.js';
import { checklistFor, STAGE_IDS } from '../shared/cases.js';

describe('crypto helpers', () => {
  it('hashes and verifies passwords', () => {
    const hash = hashPassword('Clave-Segura-2026');
    expect(hash).not.toContain('Clave-Segura-2026');
    expect(verifyPassword('Clave-Segura-2026', hash)).toBe(true);
    expect(verifyPassword('otra-clave', hash)).toBe(false);
  });

  it('requires strong passwords', () => {
    expect(passwordProblem('corta1A')).toBeTruthy();
    expect(passwordProblem('todominusculas123')).toBeTruthy();
    expect(passwordProblem('ClaveSegura2026')).toBeNull();
  });

  it('matches the RFC 6238 test vector', () => {
    const secret = 'GEZDGNBVGY3TQOJQGEZDGNBVGY3TQOJQ';
    expect(totpCode(secret, 59_000)).toBe('287082');
    expect(verifyTotp(secret, '287082', 59_000)).toBe(true);
    expect(verifyTotp(secret, '000000', 59_000)).toBe(false);
  });
});

describe('case definitions', () => {
  it('has a checklist for each category and valid stages', () => {
    for (const category of ['vehiculos', 'propiedades', 'negocios', 'lesiones', 'otros']) {
      expect(checklistFor(category).length).toBeGreaterThan(4);
    }
    expect(STAGE_IDS).toContain('estudio_pagado');
  });
});

describe('internal API', () => {
  const user = { id: 1, email: 'g@nexo.test', name: 'Gerencia', role: 'gerencia', password_hash: hashPassword('Clave-Segura-2026'), totp_secret: 'GEZDGNBVGY3TQOJQGEZDGNBVGY3TQOJQ', totp_enabled: 1, failed_logins: 0, locked_until: null, locked: 0 };
  const pool = {
    query: vi.fn(async () => [[{ total: 1 }]]),
    execute: vi.fn(async (sql: string) => (/FROM staff_users WHERE email/.test(sql) ? [[user]] : [[]]))
  };
  let server: Server;
  let base: string;
  const call = (path: string, init: RequestInit = {}) =>
    fetch(`${base}/api/internal${path}`, { ...init, headers: { 'Content-Type': 'application/json', ...(init.headers || {}) } });

  beforeAll(async () => {
    const app = createApp({ pool, distDir: 'nonexistent-dist', canonicalHostname: 'www.nexoreclamaciones.com' });
    server = app.listen(0);
    await new Promise((resolve) => server.once('listening', resolve));
    base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
  });
  afterAll(() => server.close());

  it('rejects state changes without the custom header', async () => {
    const response = await call('/login', { method: 'POST', body: JSON.stringify({ email: 'a@b.co', password: 'x' }) });
    expect(response.status).toBe(403);
  });

  it('requires a session for case data', async () => {
    expect((await call('/cases')).status).toBe(401);
    expect((await call('/users')).status).toBe(401);
    expect((await call('/cases/1')).status).toBe(401);
  });

  it('never allows setup when accounts already exist', async () => {
    const response = await call('/setup', {
      method: 'POST',
      headers: { 'X-Nexo-Internal': '1' },
      body: JSON.stringify({ setupToken: 'x', email: 'a@b.co', name: 'A', password: 'ClaveSegura2026' })
    });
    expect(response.status).toBe(403);
  });

  it('refuses a wrong password with a generic message', async () => {
    const response = await call('/login', {
      method: 'POST',
      headers: { 'X-Nexo-Internal': '1', 'X-Forwarded-For': '10.1.1.1' },
      body: JSON.stringify({ email: user.email, password: 'incorrecta-1A-xxxx' })
    });
    expect(response.status).toBe(401);
    expect((await response.json()).message).toMatch(/incorrectos/);
  });

  it('asks for the 2FA code after a correct password and sets a strict cookie after it', async () => {
    const headers = { 'X-Nexo-Internal': '1', 'X-Forwarded-For': '10.1.1.2' };
    const first = await call('/login', { method: 'POST', headers, body: JSON.stringify({ email: user.email, password: 'Clave-Segura-2026' }) });
    expect((await first.json()).step).toBe('code');
    expect(first.headers.get('set-cookie')).toBeNull();

    const bad = await call('/login', { method: 'POST', headers, body: JSON.stringify({ email: user.email, password: 'Clave-Segura-2026', code: '000000' }) });
    expect(bad.status).toBe(401);

    const ok = await call('/login', {
      method: 'POST',
      headers,
      body: JSON.stringify({ email: user.email, password: 'Clave-Segura-2026', code: totpCode(user.totp_secret) })
    });
    expect(ok.status).toBe(200);
    const cookie = ok.headers.get('set-cookie') || '';
    expect(cookie).toContain('HttpOnly');
    expect(cookie).toContain('Secure');
    expect(cookie).toContain('SameSite=Strict');
  });

  it('serves the internal shell with noindex and no public content', async () => {
    const response = await fetch(`${base}/interno/casos/1`);
    expect(response.headers.get('x-robots-tag')).toContain('noindex');
    expect(await response.text()).toContain('noindex');
  });
});
