export interface IntakeValidationInput {
  category: string;
  fullName: string;
  phone: string;
  city: string;
  email?: string;
  briefDescription: string;
  privacyConsent: boolean;
}

export function validateIntakeInput(input: IntakeValidationInput): Record<string, string> {
  const errors: Record<string, string> = {};
  if (!input.category) errors.category = 'Selecciona una categoría.';
  if (input.fullName.trim().length < 3) errors.fullName = 'Ingresa tu nombre completo.';
  if (input.phone.replace(/\s+/g, '').length < 7) errors.phone = 'Ingresa un teléfono válido.';
  if (!input.city.trim()) errors.city = 'Indica la ciudad o municipio.';
  if (input.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.email)) errors.email = 'Ingresa un correo válido.';
  if (input.briefDescription.trim().length < 15) errors.briefDescription = 'Describe el caso con al menos 15 caracteres.';
  if (!input.privacyConsent) errors.privacyConsent = 'Debes autorizar el tratamiento de datos.';
  return errors;
}

