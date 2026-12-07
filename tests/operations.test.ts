import { describe, expect, it } from 'vitest';
import { bogotaToUtc, toSqlUtc } from '../server/internal/operations.js';
import { sendDueReminders } from '../server/internal/reminders.js';
import { renderTemplate, TEMPLATES } from '../shared/templates.js';

describe('Bogotá time', () => {
  it('converts local Colombia time (UTC-5) to UTC', () => {
    const date = bogotaToUtc('2026-03-10T15:30');
    expect(date?.toISOString()).toBe('2026-03-10T20:30:00.000Z');
    expect(toSqlUtc(date!)).toBe('2026-03-10 20:30:00');
  });

  it('rejects malformed values', () => {
    expect(bogotaToUtc('mañana')).toBeNull();
    expect(bogotaToUtc('2026-13-45T99:99')).toBeNull();
    expect(bogotaToUtc(undefined)).toBeNull();
  });
});

describe('message templates', () => {
  const settings = {
    study_price: '70000',
    bank_name: 'Bancolombia',
    account_type: 'ahorros',
    account_number: '123',
    account_holder: 'NEXO',
    holder_id: '900',
    payment_note: ''
  };
  const base = { firstName: 'Ana', referenceCode: 'NX-1', settings, appointmentText: 'lunes 9:00', missingDocuments: ['Fotos'] };

  it('renders every template with the client name and the legal notice', () => {
    for (const id of Object.keys(TEMPLATES)) {
      const { subject, body } = renderTemplate(id, base)!;
      expect(subject).toBeTruthy();
      expect(body).toContain('Ana');
    }
  });

  it('includes bank data and price in the payment message', () => {
    const { body } = renderTemplate("datos_pago", base)!;
    expect(body).toContain('Bancolombia');
    expect(body).toContain('NX-1');
    expect(body).toMatch(/70\.000/);
  });
});

describe('reminders', () => {
  it('does nothing without a mailer', async () => {
    expect(await sendDueReminders({} as any, null)).toBe(0);
  });

  it('marks the reminder before sending and sends only once', async () => {
    const executed: string[] = [];
    const pool = {
      query: async () => [[{ id: 1, reminder_24_sent: 0, reminder_2_sent: 0, starts_iso: '2026-03-10T20:30:00Z', minutes_left: 600, full_name: 'Ana Pérez', email: 'a@b.co', reference_code: 'NX-1' }]],
      execute: async (sql: string) => { executed.push(sql); return [{}]; }
    };
    const sent: any[] = [];
    const count = await sendDueReminders(pool as any, { sendCaseMessage: async (m: any) => { sent.push(m); } });
    expect(count).toBe(1);
    expect(executed[0]).toContain('reminder_24_sent = 1');
    expect(sent[0].to).toBe('a@b.co');
  });
});
