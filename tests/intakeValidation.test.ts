import { describe, expect, it } from 'vitest';
import { validateIntakeInput } from '../src/lib/intakeValidation';

describe('validateIntakeInput', () => {
  it('rejects incomplete intake data', () => {
    const errors = validateIntakeInput({
      category: '',
      fullName: 'A',
      phone: '123',
      city: '',
      email: 'invalid',
      briefDescription: 'corto',
      privacyConsent: false
    });

    expect(Object.keys(errors)).toEqual([
      'category',
      'fullName',
      'phone',
      'city',
      'email',
      'briefDescription',
      'privacyConsent'
    ]);
  });

  it('accepts a valid intake', () => {
    expect(validateIntakeInput({
      category: 'vehiculos',
      fullName: 'Carlos Gómez',
      phone: '3001234567',
      city: 'Cartagena',
      email: 'carlos@example.com',
      briefDescription: 'Tuve una colisión y cuento con fotografías del daño.',
      privacyConsent: true
    })).toEqual({});
  });
});

