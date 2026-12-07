// @ts-expect-error express has no bundled types in this project
import express from 'express';
import type { AddressInfo } from 'node:net';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { addCompanyRoutes, parseModulesOff, serializeModules, validateCompany, validateService } from '../server/internal/company.js';

describe('validateCompany', () => {
  it('accepts valid data and trims it', () => {
    const { value, error } = validateCompany({ legalName: '  NEXO SAS ', nit: '901234567-8', phone: '+57 300 1234567', email: 'hola@nexo.co', website: 'https://nexo.co' });
    expect(error).toBeUndefined();
    expect((value as any)?.legalName).toBe('NEXO SAS');
  });

  it('rejects bad formats', () => {
    expect(validateCompany({ email: 'no-es-correo' }).error).toBeTruthy();
    expect(validateCompany({ phone: '123' }).error).toBeTruthy();
    expect(validateCompany({ nit: 'abc' }).error).toBeTruthy();
    expect(validateCompany({ nit: '12' }).error).toBeTruthy();
    expect(validateCompany({ website: 'ftp://nexo.co' }).error).toBeTruthy();
    expect(validateCompany({ website: 'javascript:alert(1)' }).error).toBeTruthy();
    expect(validateCompany({ legalName: 'x'.repeat(161) }).error).toBeTruthy();
    expect(validateCompany({ city: 5 }).error).toBeTruthy();
  });

  it('allows clearing a field', () => {
    expect(validateCompany({ email: '' }).value).toEqual({ email: '' });
  });
});

describe('validateService', () => {
  it('validates each pricing model', () => {
    expect(validateService({ name: 'Estudio', pricingModel: 'fijo', baseCop: 70000 }).value?.baseCop).toBe(70000);
    expect(validateService({ name: 'Estudio', pricingModel: 'fijo', baseCop: 0 }).error).toBeTruthy();
    expect(validateService({ name: 'Éxito', pricingModel: 'porcentaje', percent: 12.5 }).value?.percent).toBe(12.5);
    expect(validateService({ name: 'Éxito', pricingModel: 'porcentaje', percent: 0 }).error).toBeTruthy();
    expect(validateService({ name: 'Éxito', pricingModel: 'porcentaje', percent: 31 }).error).toBeTruthy();
    expect(validateService({ name: 'Mixto', pricingModel: 'mixto', baseCop: 100000, percent: 10 }).value).toMatchObject({ baseCop: 100000, percent: 10 });
    expect(validateService({ name: 'Mixto', pricingModel: 'mixto', baseCop: 100000, percent: 0 }).error).toBeTruthy();
    expect(validateService({ name: 'Pendiente', pricingModel: 'por_definir', baseCop: 5, percent: 5 }).value).toMatchObject({ baseCop: 0, percent: 0 });
  });

  it('rejects invalid names, models and amounts', () => {
    expect(validateService({ name: 'a' }).error).toBeTruthy();
    expect(validateService({ name: 'Servicio', pricingModel: 'gratis' }).error).toBeTruthy();
    expect(validateService({ name: 'Servicio', pricingModel: 'fijo', baseCop: 1.5 }).error).toBeTruthy();
    expect(validateService({ name: 'Servicio', description: 'x'.repeat(501) }).error).toBeTruthy();
  });
});

describe('modules serialization', () => {
  it('parses the off list ignoring unknown ids', () => {
    expect(parseModulesOff('agenda, xyz ,cobros,agenda')).toEqual(['agenda', 'cobros']);
    expect(parseModulesOff('')).toEqual([]);
    expect(parseModulesOff('__proto__,constructor')).toEqual([]);
  });

  it('serializes only the modules turned off', () => {
    expect(serializeModules({ embudo: true, agenda: false, cobros: false, otro: false })).toBe('agenda,cobros');
    expect(serializeModules({})).toBe('');
    expect(serializeModules(null)).toBe('');
  });
});

describe('role guards', () => {
  let server: any;
  let base = '';
  const settings: Record<string, string> = {};
  const events: any[] = [];

  beforeAll(async () => {
    const pool = {
      query: async (sql: string) => {
        if (/FROM app_settings/.test(sql)) return [Object.entries(settings).map(([skey, svalue]) => ({ skey, svalue }))];
        return [[]];
      },
      execute: async (sql: string, params: any[]) => {
        if (/INTO app_settings/.test(sql)) settings[params[0]] = params[1];
        if (/FROM app_settings/.test(sql)) return [settings[params[0]] === undefined ? [] : [{ svalue: settings[params[0]] }]];
        return [[]];
      }
    };
    const auth = (req: any, res: any, next: any) => {
      const role = req.get('x-test-role');
      if (!role) return res.status(401).json({ ok: false });
      req.user = { id: 1, role };
      next();
    };
    const wrap = (fn: any) => (req: any, res: any, next: any) => Promise.resolve(fn(req, res, next)).catch((e) => res.status(500).json({ ok: false, message: String(e) }));
    const requireRole = (...roles: string[]) => (req: any, res: any, next: any) =>
      roles.includes(req.user.role) ? next() : res.status(403).json({ ok: false });
    const logEvent = async (...args: any[]) => { events.push(args); };
    const router = express.Router();
    addCompanyRoutes(router, { pool, auth, wrap, requireRole, logEvent, fetchCase: async () => null, canWorkCase: () => false });
    const app = express();
    app.use(express.json());
    app.use('/api', router);
    server = app.listen(0);
    await new Promise((resolve) => server.once('listening', resolve));
    base = `http://127.0.0.1:${(server.address() as AddressInfo).port}/api`;
  });
  afterAll(() => server.close());

  const call = (path: string, role?: string, init: RequestInit = {}) =>
    fetch(`${base}${path}`, { ...init, headers: { 'Content-Type': 'application/json', ...(role ? { 'x-test-role': role } : {}) } });

  it('requires a session on every route', async () => {
    for (const path of ['/company', '/services', '/modules', '/audit', '/team/performance']) {
      expect((await call(path)).status).toBe(401);
    }
  });

  it('keeps management routes for gerencia only', async () => {
    for (const path of ['/company', '/audit', '/team/performance']) {
      expect((await call(path, 'asesor')).status).toBe(403);
      expect((await call(path, 'administracion')).status).toBe(403);
      expect((await call(path, 'gerencia')).status).toBe(200);
    }
    expect((await call('/services', 'asesor', { method: 'POST', body: '{}' })).status).toBe(403);
    expect((await call('/services/1', 'administracion', { method: 'PATCH', body: '{}' })).status).toBe(403);
    expect((await call('/modules', 'asesor', { method: 'PUT', body: '{}' })).status).toBe(403);
    expect((await call('/company', 'asesor', { method: 'PUT', body: '{}' })).status).toBe(403);
  });

  it('lets any role read services and modules', async () => {
    for (const role of ['gerencia', 'asesor', 'administracion']) expect((await call('/services', role)).status).toBe(200);
    const res = await call('/modules', 'asesor');
    const data = await res.json();
    expect(data.modules).toEqual({ embudo: true, agenda: true, aliados: true, cobros: true, reportes: true });
  });

  it('saves modules and company data for gerencia', async () => {
    const put = await call('/modules', 'gerencia', { method: 'PUT', body: JSON.stringify({ agenda: false, desconocido: false }) });
    expect((await put.json()).modules.agenda).toBe(false);
    expect(settings.modules_off).toBe('agenda');
    expect((await call('/modules', 'gerencia', { method: 'PUT', body: JSON.stringify({ agenda: 'no' }) })).status).toBe(422);
    expect((await call('/company', 'gerencia', { method: 'PUT', body: JSON.stringify({ email: 'malo' }) })).status).toBe(422);
    const ok = await call('/company', 'gerencia', { method: 'PUT', body: JSON.stringify({ city: 'Cartagena' }) });
    expect(ok.status).toBe(200);
    expect(settings.company_city).toBe('Cartagena');
    expect(events.length).toBeGreaterThan(0);
  });
});
