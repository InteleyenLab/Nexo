import crypto from 'node:crypto';
// @ts-expect-error express has no bundled types in this project
import express from 'express';
import type { AddressInfo } from 'node:net';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createMercadoPagoClient, createMercadoPagoWebhook, signatureValid } from '../server/payments/mercadopago.js';

describe('signature', () => {
  const secret = 's3cret';
  const make = (id: string, ts = '1700000000', reqId = 'r1') =>
    `ts=${ts},v1=${crypto.createHmac('sha256', secret).update(`id:${id};request-id:${reqId};ts:${ts};`).digest('hex')}`;

  it('accepts a valid signature and rejects a forged one', () => {
    expect(signatureValid({ secret, header: make('123'), requestId: 'r1', dataId: '123' })).toBe(true);
    expect(signatureValid({ secret, header: make('123'), requestId: 'r1', dataId: '999' })).toBe(false);
    expect(signatureValid({ secret, header: 'ts=1,v1=abc', requestId: 'r1', dataId: '123' })).toBe(false);
  });

  it('skips the check when no secret is set', () => {
    expect(signatureValid({ secret: undefined, header: '', requestId: '', dataId: '1' })).toBe(true);
  });
});

describe('client', () => {
  it('is disabled without a token', () => {
    expect(createMercadoPagoClient({} as any)).toBeNull();
  });
});

describe('webhook', () => {
  const calls: string[] = [];
  let row: any = { id: 7, submission_id: 3, kind: 'estudio', amount_cop: 70000, status: 'pendiente' };
  let mpPayment: any = {};
  let server: any;
  let base = '';

  beforeAll(async () => {
    const pool = {
      execute: async (sql: string) => {
        calls.push(sql);
        if (sql.startsWith('SELECT')) return [[row]];
        return [{ affectedRows: 1 }];
      }
    };
    const client = { getPayment: async () => mpPayment } as any;
    const app = express();
    app.use(express.json());
    app.use('/hook', createMercadoPagoWebhook({ pool: pool as any, env: {}, client }));
    server = app.listen(0);
    base = `http://127.0.0.1:${(server.address() as AddressInfo).port}/hook/webhook`;
  });
  afterAll(() => { server.close(); });

  const post = () => fetch(base, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ type: 'payment', data: { id: '55' } }) });

  it('confirms an approved payment with the right amount', async () => {
    calls.length = 0;
    mpPayment = { id: 55, status: 'approved', currency_id: 'COP', transaction_amount: 70000, external_reference: 'nexo-7' };
    expect((await post()).status).toBe(200);
    expect(calls.some((c) => c.includes("status = 'confirmado'"))).toBe(true);
    expect(calls.some((c) => c.includes("'estudio_pagado'"))).toBe(true);
  });

  it('ignores a payment whose amount does not match', async () => {
    calls.length = 0;
    mpPayment = { id: 56, status: 'approved', currency_id: 'COP', transaction_amount: 1000, external_reference: 'nexo-7' };
    expect((await post()).status).toBe(200);
    expect(calls.some((c) => c.includes("status = 'confirmado'"))).toBe(false);
  });

  it('ignores payments that are not ours or not approved', async () => {
    calls.length = 0;
    mpPayment = { id: 57, status: 'approved', currency_id: 'COP', transaction_amount: 70000, external_reference: 'otro-7' };
    expect((await post()).status).toBe(200);
    mpPayment = { id: 58, status: 'rejected', currency_id: 'COP', transaction_amount: 70000, external_reference: 'nexo-7' };
    expect((await post()).status).toBe(200);
    expect(calls.some((c) => c.includes('UPDATE'))).toBe(false);
  });
});
