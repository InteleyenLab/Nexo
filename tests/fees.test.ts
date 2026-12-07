import { describe, expect, it } from 'vitest';
import { feeDue, PERCENT_THRESHOLD_COP, validateFee } from '../shared/fees.js';

describe('fee rules', () => {
  it('accepts a fixed fee', () => {
    const r = validateFee({ model: 'fijo', fixedCop: 800000 });
    expect(r.value?.fixedCop).toBe(800000);
    expect(r.value?.percent).toBe(0);
  });

  it('requires a fixed value for fixed fees', () => {
    expect(validateFee({ model: 'fijo' }).error).toBeTruthy();
  });

  it('only allows percentage above the 5 million threshold', () => {
    expect(validateFee({ model: 'porcentaje', percent: 15, claimAmountCop: PERCENT_THRESHOLD_COP }).error).toBeTruthy();
    expect(validateFee({ model: 'porcentaje', percent: 15, claimAmountCop: PERCENT_THRESHOLD_COP + 1 }).error).toBeUndefined();
    expect(validateFee({ model: 'mixto', fixedCop: 500000, percent: 10, claimAmountCop: 2_000_000 }).error).toBeTruthy();
  });

  it('rejects invalid percentages, unknown models and bad amounts', () => {
    expect(validateFee({ model: 'porcentaje', percent: 45, claimAmountCop: 9_000_000 }).error).toBeTruthy();
    expect(validateFee({ model: 'gratis' }).error).toBeTruthy();
    expect(validateFee({ model: 'fijo', fixedCop: -5 }).error).toBeTruthy();
  });

  it('computes the amount owed on what was recovered', () => {
    const fee = { model: 'mixto', status: 'aceptada', fixedCop: 500000, percent: 10, claimAmountCop: 20_000_000, recoveredCop: 12_000_000, note: null };
    expect(feeDue(fee)).toBe(1_700_000);
    expect(feeDue(fee, { estimate: true })).toBe(2_500_000);
  });
});
