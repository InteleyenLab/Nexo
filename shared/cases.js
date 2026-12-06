// Shared definitions for the internal app (server + React).

export const ROLES = {
  gerencia: 'Gerencia',
  asesor: 'Asesor de casos',
  administracion: 'Administración y cobros'
};

/** Stages of a case, in order. Matches the case journey in the design document. */
export const STAGES = [
  { id: 'recibido', label: 'Solicitud nueva' },
  { id: 'contactado', label: 'Primer contacto' },
  { id: 'estudio_pagado', label: 'Estudio pagado' },
  { id: 'sesion_realizada', label: 'Sesión realizada' },
  { id: 'propuesta', label: 'Propuesta y contrato' },
  { id: 'en_gestion', label: 'Gestión ante la aseguradora' },
  { id: 'cobro_cierre', label: 'Cobro y cierre' },
  { id: 'cerrado', label: 'Cerrado' },
  { id: 'cerrado_orientacion', label: 'Cierre con orientación' }
];

export const STAGE_IDS = STAGES.map((stage) => stage.id);

/** Stages whose data may be purged after the retention period (cases that never became a contract). */
export const PURGEABLE_STAGES = ['recibido', 'contactado', 'cerrado_orientacion'];

const COMMON = [
  ['autorizacion', 'Autorización firmada para gestionar la reclamación'],
  ['tercero', 'Datos de contacto del tercero responsable'],
  ['testigos', 'Testigos (nombre y contacto)'],
  ['comunicaciones', 'Comunicaciones con la aseguradora o el tercero']
];

export const CHECKLISTS = {
  vehiculos: [
    ['fotos', 'Fotos del daño'],
    ['transito', 'Informe de tránsito'],
    ['cotizacion', 'Cotizaciones del taller'],
    ['tarjeta', 'Tarjeta o licencia de propiedad'],
    ['soat', 'SOAT vigente'],
    ['poliza', 'Póliza, si existe'],
    ['peritaje', 'Peritaje o avalúo del daño'],
    ['deducible', 'Soporte del pago de deducible o franquicia'],
    ...COMMON
  ],
  propiedades: [
    ['fotos', 'Fotos y videos del daño'],
    ['informe', 'Informe técnico'],
    ['cotizacion', 'Cotización de la reparación'],
    ['propiedad', 'Escritura o certificado de propiedad'],
    ['administracion', 'Aviso o acta de la administración'],
    ['reglamento', 'Paz y salvo o reglamento de propiedad horizontal'],
    ['avaluo', 'Avalúo'],
    ...COMMON
  ],
  negocios: [
    ['fotos', 'Fotos del daño'],
    ['inventario', 'Inventario afectado'],
    ['facturas', 'Facturas'],
    ['camara', 'Certificado de cámara de comercio'],
    ['ingresos', 'Soportes de ingresos de los últimos meses'],
    ['cierre', 'Registro de los días que estuvo cerrado'],
    ['lucro', 'Estimación de lucro cesante'],
    ...COMMON
  ],
  lesiones: [
    ['historia', 'Epicrisis o historia clínica'],
    ['incapacidades', 'Incapacidades'],
    ['facturas', 'Facturas médicas'],
    ['autoridad', 'Informe de la autoridad'],
    ['dictamen', 'Dictamen de pérdida de capacidad laboral, si existe'],
    ['ingresos', 'Certificado de ingresos'],
    ['recetas', 'Recetas y terapias'],
    ...COMMON
  ],
  otros: [
    ['evidencia', 'Evidencia del daño'],
    ['cotizacion', 'Cotización'],
    ['propiedad', 'Prueba de propiedad'],
    ['responsable', 'Datos del tercero responsable'],
    ...COMMON
  ]
};

export const checklistFor = (category) => CHECKLISTS[category] || CHECKLISTS.otros;
