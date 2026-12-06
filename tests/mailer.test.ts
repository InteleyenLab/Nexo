import { describe, expect, it, vi } from 'vitest';
import { createMailer } from '../server/mailer.js';

const data = {
  category: 'vehiculos',
  fullName: 'Carlos <b>Gómez</b>',
  phone: '300 123 4567',
  email: 'cliente@example.com',
  city: 'Barranquilla',
  briefDescription: 'Un camión golpeó mi carro.'
};

const env = { SMTP_USER: 'notificaciones@nexoreclamaciones.com', SMTP_PASSWORD: 'x', NOTIFICATION_EMAIL: 'casos@nexoreclamaciones.com' };

describe('createMailer', () => {
  it('returns null without SMTP credentials', () => {
    expect(createMailer({})).toBeNull();
  });

  it('sends the team alert with escaped HTML', async () => {
    const sendMail = vi.fn(async (_message: Record<string, string>) => ({}));
    const mailer = createMailer(env, () => ({ sendMail }) as never)!;
    await mailer.notifyTeam({ referenceCode: 'NEXO-2026-AAAA1111', data });
    const message = sendMail.mock.calls[0][0];
    expect(message.to).toBe('casos@nexoreclamaciones.com');
    expect(message.subject).toContain('NEXO-2026-AAAA1111');
    expect(message.html).not.toContain('<b>');
    expect(message.html).toContain('&lt;b&gt;');
  });

  it('never sends injury narratives by email', async () => {
    const sendMail = vi.fn(async (_message: Record<string, string>) => ({}));
    const mailer = createMailer(env, () => ({ sendMail }) as never)!;
    await mailer.notifyTeam({ referenceCode: 'NEXO-2026-BBBB2222', data: { ...data, category: 'lesiones', briefDescription: 'Me fracturé el brazo' } });
    const message = sendMail.mock.calls[0][0];
    expect(message.text).not.toContain('fracturé');
  });

  it('confirms only when the user gave an email, and swallows SMTP errors', async () => {
    const sendMail = vi.fn(async (_message: Record<string, string>) => { throw Object.assign(new Error('boom Carlos'), { code: 'ECONNECTION' }); });
    const spy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const mailer = createMailer(env, () => ({ sendMail }) as never)!;
    await mailer.confirmToUser({ referenceCode: 'NEXO-2026-CCCC3333', data: { ...data, email: undefined } });
    expect(sendMail).not.toHaveBeenCalled();
    await expect(mailer.confirmToUser({ referenceCode: 'NEXO-2026-CCCC3333', data })).resolves.toBeUndefined();
    expect(JSON.stringify(spy.mock.calls)).not.toContain('Carlos');
    spy.mockRestore();
  });
});
