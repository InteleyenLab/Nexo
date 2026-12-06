// Single source of truth for intake validation, shared by the React form and the API.

export const PRIVACY_POLICY_VERSION = '2026-12-06';

export const INTAKE_ENUMS = {
  category: ['vehiculos', 'propiedades', 'negocios', 'lesiones', 'otros'],
  serviceInterest: ['orientacion', 'acompanamiento', 'por_definir'],
  urgency: ['reciente_48h', 'semana_mes', 'mas_de_un_mes', 'Con_respuesta_previa'],
  knowsThirdParty: ['si', 'parcial', 'no'],
  knowsInsurer: ['si', 'no', 'en_averiguacion'],
  priorClaimStatus: ['ninguna', 'radicada_sin_respuesta', 'objetada', 'oferta_recibida'],
  preferredChannel: ['whatsapp', 'llamada', 'correo'],
  preferredSchedule: ['manana', 'tarde', 'flexible']
};

export const INTAKE_LIMITS = {
  fullName: 160,
  phone: 40,
  email: 190,
  city: 120,
  incidentType: 120,
  insurerName: 160,
  briefDescription: 2000
};

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

const str = (value) => (typeof value === 'string' ? value.trim() : '');
const digits = (value) => str(value).replace(/\D/g, '');

function validDate(value) {
  if (!DATE_RE.test(value)) return false;
  const date = new Date(`${value}T00:00:00Z`);
  if (Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== value) return false;
  const now = Date.now();
  return date.getTime() <= now + 86400000 && date.getTime() >= now - 20 * 365 * 86400000;
}

/**
 * Validates and normalizes an intake payload.
 * @returns {{ errors: Record<string,string>, data: Record<string, unknown> }}
 */
export function validateIntake(input) {
  const body = input && typeof input === 'object' ? input : {};
  const errors = {};
  const data = {};

  for (const [key, allowed] of Object.entries(INTAKE_ENUMS)) {
    const value = body[key];
    if (value === undefined || value === null || value === '') continue;
    if (typeof value !== 'string' || !allowed.includes(value)) errors[key] = 'Opción no válida.';
    else data[key] = value;
  }
  if (!data.category && !errors.category) errors.category = 'Selecciona una categoría.';

  const fullName = str(body.fullName);
  if (fullName.length < 3) errors.fullName = 'Ingresa tu nombre completo.';
  else if (fullName.length > INTAKE_LIMITS.fullName) errors.fullName = 'El nombre es demasiado largo.';
  data.fullName = fullName;

  const phone = str(body.phone);
  const phoneDigits = digits(phone);
  if (phoneDigits.length < 7 || phoneDigits.length > 15 || phone.length > INTAKE_LIMITS.phone) {
    errors.phone = 'Ingresa un teléfono válido (7 a 15 dígitos).';
  }
  data.phone = phone;

  const city = str(body.city);
  if (city.length < 2) errors.city = 'Indica la ciudad o municipio.';
  else if (city.length > INTAKE_LIMITS.city) errors.city = 'El nombre de la ciudad es demasiado largo.';
  data.city = city;

  const email = str(body.email);
  if (email) {
    if (email.length > INTAKE_LIMITS.email || !EMAIL_RE.test(email)) errors.email = 'Ingresa un correo válido.';
    else data.email = email.toLowerCase();
  }

  const description = str(body.briefDescription);
  if (description.length < 15) errors.briefDescription = 'Describe el caso con al menos 15 caracteres.';
  else if (description.length > INTAKE_LIMITS.briefDescription) {
    errors.briefDescription = `La descripción admite máximo ${INTAKE_LIMITS.briefDescription} caracteres.`;
  }
  data.briefDescription = description;

  for (const key of ['incidentType', 'insurerName']) {
    const value = body[key];
    if (value === undefined || value === null || value === '') continue;
    if (typeof value !== 'string' || value.trim().length > INTAKE_LIMITS[key]) errors[key] = 'Texto no válido o demasiado largo.';
    else data[key] = value.trim();
  }

  const incidentDate = str(body.incidentDate);
  if (incidentDate) {
    if (!validDate(incidentDate)) errors.incidentDate = 'Ingresa una fecha válida que no esté en el futuro.';
    else data.incidentDate = incidentDate;
  }

  if (body.privacyConsent !== true) errors.privacyConsent = 'Debes autorizar el tratamiento de datos.';
  if (data.category === 'lesiones' && body.sensitiveDataConsent !== true) {
    errors.sensitiveDataConsent = 'Para casos de lesiones debes autorizar el tratamiento de datos sensibles.';
  }

  return { errors, data };
}
