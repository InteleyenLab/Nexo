// Partner network (aliados): workshops, lawyers, experts and adjusters that NEXO refers cases to.
export const ALLY_KINDS = {
  taller: 'Taller o mecánico',
  abogado: 'Abogado',
  perito: 'Perito o avaluador',
  ajustador: 'Ajustador',
  medico: 'Servicio médico',
  otro: 'Otro'
};
export const ALLY_CITIES = ['Cartagena', 'Barranquilla', 'Otra'];
export const REFERRAL_STATUSES = { derivado: 'Derivado', aceptado: 'Aceptado por el aliado', completado: 'Completado', rechazado: 'Rechazado' };

const clean = (value, max) => String(value ?? '').trim().slice(0, max);

/** Returns { error } or { value }. */
export function validateAlly(input = {}) {
  const name = clean(input.name, 120);
  if (name.length < 2) return { error: 'Escribe el nombre del aliado.' };
  if (!ALLY_KINDS[input.kind]) return { error: 'Elige el tipo de aliado.' };
  const city = clean(input.city, 60);
  if (!city) return { error: 'Indica la ciudad.' };
  const email = clean(input.email, 120);
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { error: 'El correo no es válido.' };
  const phone = clean(input.phone, 30);
  if (phone && !/^[\d\s+()-]{7,30}$/.test(phone)) return { error: 'El teléfono no es válido.' };
  return {
    value: {
      name,
      kind: input.kind,
      city,
      contactName: clean(input.contactName, 120) || null,
      phone: phone || null,
      email: email || null,
      notes: clean(input.notes, 500) || null,
      active: input.active === false ? 0 : 1
    }
  };
}
