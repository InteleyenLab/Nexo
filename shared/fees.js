// Fee rules (honorarios). Percentage fees only apply to claims above the threshold.
export const PERCENT_THRESHOLD_COP = 5_000_000;
export const FEE_MODELS = { fijo: 'Valor fijo', porcentaje: 'Porcentaje sobre lo recuperado', mixto: 'Fijo + porcentaje' };
export const FEE_STATUSES = { propuesta: 'Propuesta', aceptada: 'Aceptada por el cliente', rechazada: 'Rechazada' };
const MAX_COP = 2_000_000_000;

const isMoney = (n) => Number.isInteger(n) && n >= 0 && n <= MAX_COP;

/** Returns { error } or { value } with normalized numbers. */
export function validateFee(input = {}) {
  const model = input.model;
  if (!FEE_MODELS[model]) return { error: 'Elige el tipo de honorario.' };
  const status = input.status || 'propuesta';
  if (!FEE_STATUSES[status]) return { error: 'Estado no válido.' };
  const fixedCop = Number(input.fixedCop || 0);
  const percent = Number(input.percent || 0);
  const claimAmountCop = Number(input.claimAmountCop || 0);
  const recoveredCop = Number(input.recoveredCop || 0);
  if (![fixedCop, claimAmountCop, recoveredCop].every(isMoney)) return { error: 'Revisa los valores en pesos (números enteros, sin puntos).' };
  if (!Number.isFinite(percent) || percent < 0 || percent > 30) return { error: 'El porcentaje debe estar entre 0 y 30.' };

  if (model === 'fijo' && fixedCop < 1000) return { error: 'Indica el valor fijo.' };
  if (model !== 'fijo') {
    if (percent <= 0) return { error: 'Indica el porcentaje.' };
    if (claimAmountCop <= PERCENT_THRESHOLD_COP) {
      return { error: `El porcentaje solo aplica a reclamaciones mayores a $${PERCENT_THRESHOLD_COP.toLocaleString('es-CO')}. Indica el valor estimado o usa valor fijo.` };
    }
  }
  if (model === 'mixto' && fixedCop < 1000) return { error: 'Indica la parte fija.' };
  const note = String(input.note || '').trim().slice(0, 255) || null;
  return {
    value: {
      model,
      status,
      fixedCop: model === 'porcentaje' ? 0 : fixedCop,
      percent: model === 'fijo' ? 0 : Math.round(percent * 100) / 100,
      claimAmountCop,
      recoveredCop,
      note
    }
  };
}

/** Amount owed. The percentage part is charged on what was recovered; the estimate uses the claimed amount. */
export function feeDue(fee, { estimate = false } = {}) {
  const base = estimate ? fee.claimAmountCop : fee.recoveredCop;
  return Math.round(fee.fixedCop + (fee.percent / 100) * base);
}
