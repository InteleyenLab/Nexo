import { describe, expect, it } from 'vitest';
import { validateAlly } from '../shared/allies.js';

describe('ally validation', () => {
  const ok = { name: 'Taller Caribe', kind: 'taller', city: 'Cartagena', phone: '300 123 4567', email: 'a@taller.co' };

  it('accepts a complete ally and trims optional fields', () => {
    const r = validateAlly({ ...ok, notes: '  buen servicio ' });
    expect(r.error).toBeUndefined();
    expect(r.value?.notes).toBe('buen servicio');
    expect(r.value?.active).toBe(1);
  });

  it('rejects missing name, unknown type and missing city', () => {
    expect(validateAlly({ ...ok, name: ' ' }).error).toBeTruthy();
    expect(validateAlly({ ...ok, kind: 'banco' }).error).toBeTruthy();
    expect(validateAlly({ ...ok, city: '' }).error).toBeTruthy();
  });

  it('rejects bad contact data', () => {
    expect(validateAlly({ ...ok, email: 'no-es-correo' }).error).toBeTruthy();
    expect(validateAlly({ ...ok, phone: 'abc' }).error).toBeTruthy();
  });

  it('can deactivate an ally', () => {
    expect(validateAlly({ ...ok, active: false }).value?.active).toBe(0);
  });
});
