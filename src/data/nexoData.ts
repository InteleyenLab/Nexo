import { FAQS } from '../../shared/faqs.js';
export type CategoryId = 'vehiculos' | 'propiedades' | 'negocios' | 'lesiones' | 'otros';

export interface DamageCategory {
  id: CategoryId;
  slug: string;
  title: string;
  shortTitle: string;
  subtitle: string;
  description: string;
  examples: string[];
  recommendedDocs: {
    id: string;
    label: string;
    detail: string;
    essential: boolean;
  }[];
  limitsAndScope: string[];
  faqs: {
    question: string;
    answer: string;
  }[];
  whatsappPreFill: string;
}

export interface ServiceOffering {
  id: 'orientacion' | 'acompanamiento';
  slug: string;
  code: string;
  title: string;
  tagline: string;
  priceLabel: string;
  priceSubtext: string;
  summary: string;
  idealFor: string[];
  includes: string[];
  excludes: string[];
  deliverables: string[];
  clientRequirements: string[];
  workStages: {
    step: string;
    title: string;
    description: string;
  }[];
  ctaLabel: string;
}

export interface ProcessStage {
  stepNumber: string;
  title: string;
  shortDesc: string;
  detailedDesc: string;
  clientAction: string;
  nexoOutput: string;
}

export interface IllustrativeCase {
  id: string;
  category: CategoryId;
  categoryLabel: string;
  title: string;
  tag: string;
  initialSituation: string;
  documentaryChallenge: string;
  nexoIntervention: string[];
  outcomeLearning: string;
}

export interface EducationalGuide {
  slug: string;
  title: string;
  category: string;
  readTime: string;
  updatedAt: string;
  excerpt: string;
  keyTakeaways: string[];
  sections: {
    heading: string;
    body: string;
    bullets?: string[];
  }[];
  commonMistakes: string[];
  checklistItems: string[];
}

export interface FAQItem {
  id: string;
  category: 'general' | 'alcance' | 'honorarios' | 'documentos' | 'legal';
  question: string;
  answer: string;
}

export interface IntakeDraft {
  step: 1 | 2 | 3;
  category: CategoryId | '';
  serviceInterest: 'orientacion' | 'acompanamiento' | 'por_definir';
  urgency: 'reciente_48h' | 'semana_mes' | 'mas_de_un_mes' | 'Con_respuesta_previa';
  fullName: string;
  phone: string;
  email: string;
  city: string;
  incidentDate: string;
  incidentType: string;
  knowsThirdParty: 'si' | 'parcial' | 'no';
  knowsInsurer: 'si' | 'no' | 'en_averiguacion';
  insurerName: string;
  priorClaimStatus: 'ninguna' | 'radicada_sin_respuesta' | 'objetada' | 'oferta_recibida';
  briefDescription: string;
  preferredChannel: 'whatsapp' | 'llamada' | 'correo';
  preferredSchedule: 'manana' | 'tarde' | 'flexible';
  privacyConsent: boolean;
  sensitiveDataConsent?: boolean;
}

export interface IntakeSubmission extends IntakeDraft {
  referenceCode: string;
  createdAt: string;
  whatsappUrl: string;
}

export const WHATSAPP_NUMBER = '573000000000'; // Canal oficial WhatsApp Business NEXO

export function buildWhatsAppUrl(message: string): string {
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}

export const DAMAGE_CATEGORIES: DamageCategory[] = [
  {
    id: 'vehiculos',
    slug: 'vehiculos',
    title: 'Vehículos y Motocicletas',
    shortTitle: 'Vehículos y Motos',
    subtitle: 'Daños materiales por colisión, impactos, maniobras u objetos atribuibles a un tercero.',
    description:
      'Orientamos a propietarios de automóviles, motocicletas y vehículos utilitarios que sufrieron daños materiales ocasionados por otro conductor, vehículo de servicio público, flota empresarial o infraestructura, cuando existe un tercero responsable y una posible póliza de responsabilidad civil extracontractual.',
    examples: [
      'Colisión o choque simple donde el conductor responsable cuenta con póliza de seguros.',
      'Impactos sufridos por vehículos estacionados debido a maniobras de terceros o vehículos de carga.',
      'Daños por caída de objetos, barreras, ramas o elementos de obras civiles sobre el vehículo.',
      'Diferencias técnicas frente a cotizaciones de reparación, repuestos, mano de obra o pérdida total.'
    ],
    recommendedDocs: [
      {
        id: 'veh-1',
        label: 'Fotografías panorámicas y de detalle del evento',
        detail: 'Imágenes de la posición final de los vehículos, placas visibles y ángulos del daño material.',
        essential: true
      },
      {
        id: 'veh-2',
        label: 'Datos del tercero involucrado y aseguradora',
        detail: 'Nombre del conductor/propietario, placa del vehículo causante y compañía aseguradora si se conoce.',
        essential: true
      },
      {
        id: 'veh-3',
        label: 'Informe policial de tránsito o acuerdo entre partes',
        detail: 'Croquis, comparendo, acta de conciliación en vía o declaración firmada del suceso.',
        essential: false
      },
      {
        id: 'veh-4',
        label: 'Documento de propiedad (Licencia de Tránsito)',
        detail: 'Para acreditar la legitimación del propietario afectado al momento de formalizar la reclamación.',
        essential: true
      },
      {
        id: 'veh-5',
        label: 'Cotizaciones de taller y repuestos discriminadas',
        detail: 'Presupuestos formales con NIT, detalle de mano de obra, pintura y piezas afectadas.',
        essential: true
      }
    ],
    limitsAndScope: [
      'La viabilidad depende de que exista responsabilidad demostrable del tercero y cobertura vigente.',
      'En la etapa de intake inicial no solicitamos envío de documentos originales sensibles.',
      'Si el caso requiere representación judicial o proceso litigioso ante jueces, derivamos a abogados aliados habilitados.'
    ],
    faqs: [
      {
        question: '¿Qué pasa si en el choque simple no intervino tránsito y solo tomé fotos?',
        answer:
          'Hoy muchos eventos de solo daños materiales se documentan directamente por los conductores. Revisamos las fotografías, videos, conversaciones o aceptación del tercero para evaluar si el material probatorio permite estructurar la reclamación.'
      },
      {
        question: '¿Puedo reclamar si mi vehículo no tiene seguro todo riesgo pero el culpable sí tiene póliza?',
        answer:
          'Sí. La reclamación de terceros se presenta afectando la cobertura de Responsabilidad Civil Extracontractual (RCE) de la póliza del vehículo o entidad responsable del daño.'
      }
    ],
    whatsappPreFill:
      'Hola NEXO Reclamaciones, sufrí un daño en mi vehículo/motocicleta causado por un tercero y deseo solicitar orientación inicial.'
  },
  {
    id: 'propiedades',
    slug: 'propiedades',
    title: 'Bienes e Inmuebles',
    shortTitle: 'Bienes y Propiedades',
    subtitle: 'Daños a viviendas, fachadas, apartamentos, instalaciones, muebles o propiedad privada.',
    description:
      'Acompañamos a propietarios, arrendatarios o copropiedades cuyos inmuebles o bienes domésticos resultaron afectados por obras colindantes, filtraciones atribuibles a terceros, impactos vehiculares contra fachadas, fallas de contratistas o incidentes de empresas de servicios.',
    examples: [
      'Afectaciones en muros, techos, vidrios o estructura por obras de construcción vecinas.',
      'Impacto de un vehículo contra la fachada, portón, cerramiento o jardín de una vivienda.',
      'Daños por filtraciones de agua, rotura de tuberías o trabajos defectuosos de contratistas externos.',
      'Deterioro de electrodomésticos, mobiliario o acabados internos causados por la acción de un tercero.'
    ],
    recommendedDocs: [
      {
        id: 'prop-1',
        label: 'Registro fotográfico y de video con fecha',
        detail: 'Tomas claras del estado de la fachada, muros, humedad o bienes afectados desde varios planos.',
        essential: true
      },
      {
        id: 'prop-2',
        label: 'Bitácora o cronología escrita de los hechos',
        detail: 'Fechas exactas en que inició la afectación, reportes a administración o al vecino/contratista.',
        essential: true
      },
      {
        id: 'prop-3',
        label: 'Concepto técnico de maestro, ingeniero o arquitecto',
        detail: 'Informe breve sobre el origen físico del daño y las labores necesarias para corregirlo.',
        essential: false
      },
      {
        id: 'prop-4',
        label: 'Presupuesto detallado de reparación civil',
        detail: 'Cotización por ítems de materiales, mano de obra y reposición de elementos dañados.',
        essential: true
      },
      {
        id: 'prop-5',
        label: 'Certificado de tradición o documento que acredite interés',
        detail: 'Se requerirá en la fase de formalización para acreditar titularidad del bien afectado.',
        essential: false
      }
    ],
    limitsAndScope: [
      'Es indispensable diferenciar entre el desgaste natural del inmueble y el daño directo causado por el tercero.',
      'Cuando se requiere un dictamen estructural especializado, coordinamos con peritos o ingenieros idóneos de forma transparente.',
      'No prometemos montos de indemnización previos a la revisión técnica y de coberturas de la póliza.'
    ],
    faqs: [
      {
        question: '¿Debo esperar a que la aseguradora envíe su ajustador antes de reparar una urgencia?',
        answer:
          'Si hay riesgo inminente de mayor daño o habitabilidad, lo prioritario es mitigar el riesgo dejando evidencia fotográfica exhaustiva, videos y facturas detalladas del estado previo y de la reparación de emergencia.'
      },
      {
        question: '¿Qué ocurre si el daño provino de una obra o empresa contratista?',
        answer:
          'Las constructoras y contratistas suelen contar con pólizas de Responsabilidad Civil Extracontractual de predios, labores y operaciones. Te orientamos para identificar al responsable y estructurar la solicitud.'
      }
    ],
    whatsappPreFill:
      'Hola NEXO Reclamaciones, tuve un daño en mi vivienda/propiedad causado por un tercero y quiero conocer cómo organizar mi reclamación.'
  },
  {
    id: 'negocios',
    slug: 'negocios',
    title: 'Negocios y Comercios',
    shortTitle: 'Negocios y Comercios',
    subtitle: 'Daños a locales comerciales, equipos, maquinaria, vitrinas, inventario o activos productivos.',
    description:
      'Apoyamos a pequeños y medianos comercios, oficinas, restaurantes y talleres que sufren daños materiales en sus activos operativos o mercancía por culpa de terceros (proveedores logísticos, obras cercanas, colisiones contra el local o contratistas), estructurando un expediente contable y técnico riguroso.',
    examples: [
      'Daños en vitrinas, avisos luminosos, persianas metálicas o mobiliario comercial por impacto externo.',
      'Pérdida o avería de inventario y mercancía almacenada debido a inundaciones o fallas atribuibles a un tercero.',
      'Afectación de maquinaria, equipos de refrigeración o servidores por maniobras de terceros contratistas.',
      'Reclamaciones donde el comercio necesita documentar con orden facturas, costos de reposición y soportes.'
    ],
    recommendedDocs: [
      {
        id: 'neg-1',
        label: 'Evidencia visual del local, equipos o mercancía dañada',
        detail: 'Fotografías antes de retirar escombros o dar de baja el inventario afectado.',
        essential: true
      },
      {
        id: 'neg-2',
        label: 'Inventario valorizado y facturas de compra',
        detail: 'Relación de unidades afectadas a costo de adquisición o reposición con soportes contables.',
        essential: true
      },
      {
        id: 'neg-3',
        label: 'Diagnóstico técnico del proveedor de equipos',
        detail: 'Dictamen de servicio técnico sobre si la maquinaria admite reparación o requiere sustitución.',
        essential: true
      },
      {
        id: 'neg-4',
        label: 'Cámara de Comercio y RUT del establecimiento',
        detail: 'Para acreditar representación legal y titularidad comercial en la etapa de presentación.',
        essential: false
      },
      {
        id: 'neg-5',
        label: 'Comunicaciones o actas con el tercero causante',
        detail: 'Correos, reportes de incidente en centro comercial o actas firmadas por el contratista.',
        essential: false
      }
    ],
    limitsAndScope: [
      'Los casos empresariales o de lucro cesante de alta complejidad se evalúan previamente para confirmar capacidad técnica y documental.',
      'NEXO ordena la carpeta probatoria y acompaña la gestión; no sustituye la contabilidad formal ni la auditoría forense cuando la ley la exige.',
      'Todo alcance comercial, honorarios y entregables quedan definidos por escrito antes de iniciar la gestión.'
    ],
    faqs: [
      {
        question: '¿Cómo se demuestra el valor del inventario dañado ante una aseguradora?',
        answer:
          'Las aseguradoras exigen pruebas verificables: facturas de compra a proveedores, kárdex de inventario, actas de destrucción o salvamento y cotizaciones de reposición. Te ayudamos a organizar estos anexos de forma clara.'
      }
    ],
    whatsappPreFill:
      'Hola NEXO Reclamaciones, mi negocio/comercio sufrió daños causados por un tercero y deseo solicitar una evaluación preliminar.'
  },
  {
    id: 'lesiones',
    slug: 'lesiones',
    title: 'Lesiones Personales (Orientación y Derivación)',
    shortTitle: 'Lesiones Personales',
    subtitle: 'Orientación documental inicial, organización cronológica y remisión a abogados especializados.',
    description:
      'Cuando un incidente causado por un tercero involucra afectaciones físicas o lesiones personales, brindamos orientación inicial para que el afectado y su familia comprendan la ruta institucional, organicen su carpeta cronológica básica y cuenten con remisión oportuna a profesionales jurídicos habilitados cuando el caso lo requiera.',
    examples: [
      'Orientación sobre cómo organizar cronológicamente los certificados de atención médica inicial e incapacidades.',
      'Claridad sobre la diferencia entre coberturas obligatorias (ej. SOAT/EPS) y reclamaciones ante pólizas de responsabilidad civil.',
      'Organización de comprobantes de gastos de transporte, medicamentos o elementos ortopédicos asumidos por el afectado.',
      'Identificación del momento adecuado para acudir a un abogado especialista en responsabilidad civil y valoración del daño.'
    ],
    recommendedDocs: [
      {
        id: 'les-1',
        label: 'Cronología básica de fechas y centros de atención',
        detail: 'Relación ordenada de fechas del evento y lugares donde recibió atención (sin enviar historia clínica por formularios públicos).',
        essential: true
      },
      {
        id: 'les-2',
        label: 'Certificados de incapacidad y comprobantes de gastos',
        detail: 'Facturas y recibos de gastos directos pagados de su bolsillo con ocasión del incidente.',
        essential: true
      },
      {
        id: 'les-3',
        label: 'Reporte oficial del accidente o evento',
        detail: 'Informe de autoridad de tránsito, acta de incidente en establecimiento o reporte policial.',
        essential: true
      },
      {
        id: 'les-4',
        label: 'Datos de identificación de la póliza o entidad responsable',
        detail: 'Información disponible sobre el vehículo, comercio o empresa involucrada en el hecho.',
        essential: false
      }
    ],
    limitsAndScope: [
      'Por protección de datos sensibles (Ley 1581), NUNCA solicitamos historias clínicas en formularios públicos.',
      'NEXO Reclamaciones no es un bufete de litigio penal ni sustituye la representación reservada a abogados titulados.',
      'Cuando el caso exige tasación jurídica de perjuicios morales, conciliación en derecho o demanda judicial, remitimos con total transparencia a abogados aliados independientes.'
    ],
    faqs: [
      {
        question: '¿Debo subir mi historia clínica en el formulario web de contacto?',
        answer:
          'No. Tu historia clínica es un dato sensible protegido por ley. En el primer contacto solo necesitamos entender qué ocurrió en términos generales. Los soportes médicos solo se revisan bajo canales seguros y consentimiento expreso.'
      },
      {
        question: '¿Ustedes me representan como abogados en una audiencia judicial por lesiones?',
        answer:
          'No directamente. Nuestro rol es orientarte en la etapa inicial, ordenar tu información y, cuando el caso requiere actuación jurídica reservada a un abogado, conectarte con profesionales habilitados bajo reglas claras.'
      }
    ],
    whatsappPreFill:
      'Hola NEXO Reclamaciones, requiero orientación inicial sobre cómo organizar la documentación por un incidente con lesiones personales.'
  },
  {
    id: 'otros',
    slug: 'otros',
    title: 'Otros Daños Causados por Terceros',
    shortTitle: 'Otros Daños',
    subtitle: 'Casos especiales sujetos a evaluación preliminar de responsabilidad y cobertura.',
    description:
      'Revisamos preliminarmente otras situaciones en las que una persona o empresa sufre un perjuicio patrimonial directo ocasionado por la acción u omisión de un tercero que podría contar con una póliza de responsabilidad civil general, profesional o extracontractual.',
    examples: [
      'Daños a equipos portátiles, bicicletas o bienes personales dentro de instalaciones o parqueaderos de terceros.',
      'Afectaciones derivadas de servicios técnicos, montajes o mantenimientos ejecutados por contratistas asegurados.',
      'Revisión y explicación didáctica de cartas de respuesta, solicitudes de documentos adicionales u ofertas de aseguradoras.'
    ],
    recommendedDocs: [
      {
        id: 'otr-1',
        label: 'Relato cronológico claro del incidente',
        detail: 'Qué ocurrió, cuándo, dónde y quién estuvo involucrado.',
        essential: true
      },
      {
        id: 'otr-2',
        label: 'Evidencias fotográficas o documentales del daño',
        detail: 'Cualquier soporte visual, tiquete, contrato o recibo que respalde el hecho.',
        essential: true
      },
      {
        id: 'otr-3',
        label: 'Comunicaciones previas con el responsable o aseguradora',
        detail: 'Cartas, correos o radicados si ya iniciaste una gestión por tu cuenta.',
        essential: false
      }
    ],
    limitsAndScope: [
      'Cada situación se somete a un filtro preliminar para determinar si existe un tercero identificable y cobertura potencial.',
      'Si el caso escapa de nuestro alcance técnico o no resulta viable documentalmente, te lo informamos con total honestidad desde el principio.'
    ],
    faqs: [
      {
        question: '¿Qué pasa si ya presenté una reclamación por mi cuenta y me pidieron más documentos?',
        answer:
          'Podemos revisar en el estudio inicial la comunicación que te envió la aseguradora, explicarte en lenguaje sencillo qué te están solicitando y ayudarte a organizar una respuesta estructurada.'
      }
    ],
    whatsappPreFill:
      'Hola NEXO Reclamaciones, tengo un caso de daños causados por un tercero y quisiera saber si aplica para orientación inicial.'
  }
];

export const SERVICES_DATA: ServiceOffering[] = [
  {
    id: 'orientacion',
    slug: 'orientacion',
    code: 'SERVICIO 1',
    title: 'Estudio inicial del caso',
    tagline: 'En 45 minutos sabes si tu caso es viable, qué pruebas te faltan y qué sigue.',
    priceLabel: '$70.000 COP',
    priceSubtext: 'Valor de la sesión de 45 minutos. Cubre el análisis aunque el caso no resulte viable.',
    summary:
      'Una sesión virtual de 45 minutos en la que nos presentas tu caso, revisamos las pruebas que tienes y tomamos una decisión: si el caso es viable, te explicamos cómo seguir y, si quieres que lo gestionemos, firmamos un contrato digital de acompañamiento. Si no es viable, te lo decimos con claridad, no tomamos el caso y el estudio queda cubierto por los $70.000, sin cobros adicionales.',
    idealFor: [
      'Quien acaba de sufrir un daño y no sabe por dónde empezar.',
      'Quien quiere saber si sus pruebas alcanzan antes de radicar.',
      'Quien recibió una carta o una oferta de la aseguradora y no la entiende.',
      'Quien prefiere reclamar por su cuenta, pero con una guía clara.'
    ],
    includes: [
      'Sesión virtual de 45 minutos para presentar tu caso.',
      'Revisión de las pruebas que tienes hoy (fotos, videos, cotizaciones, comunicaciones).',
      'Lista de las pruebas que faltan y cómo conseguirlas.',
      'Explicación sencilla de cómo funciona la reclamación ante la aseguradora.',
      'Decisión sobre la viabilidad del caso: si se acepta, se define el alcance y se firma contrato digital; si no, cerramos en esa misma sesión.',
      'Recomendación honesta: reclamar por tu cuenta, contratar acompañamiento o acudir a un abogado o perito.'
    ],
    excludes: [
      'Redacción y radicación de la reclamación (es el Servicio 2).',
      'Peritajes, avalúos o dictámenes de ingeniería.',
      'Representación judicial ni garantía de pago por parte de la aseguradora.'
    ],
    deliverables: [
      'Decisión de viabilidad.',
      'Lista personalizada de pruebas.',
      'Guía para escribir la cronología de los hechos.',
      'Propuesta de acompañamiento por escrito, si el caso es viable y la quieres.'
    ],
    clientRequirements: [
      'Un relato honesto de lo ocurrido.',
      'Las fotos, videos y datos que tengas.',
      'Disposición para conseguir las cotizaciones o certificaciones que se identifiquen.'
    ],
    workStages: [
      {
        step: '01',
        title: 'Cuéntanos tu caso',
        description: 'Completas el formulario en 3 pasos, sin enviar documentos sensibles.'
      },
      {
        step: '02',
        title: 'Agenda y pago',
        description: 'Te enviamos la hora de la sesión y los datos para pagar el estudio ($70.000) por transferencia.'
      },
      {
        step: '03',
        title: 'Sesión de 45 minutos',
        description: 'Revisamos los hechos y tus pruebas y resolvemos tus dudas.'
      },
      {
        step: '04',
        title: 'Decisión',
        description: 'Si el caso es viable, definimos el alcance y firmamos contrato digital. Si no lo es, cerramos el caso en la misma sesión.'
      }
    ],
    ctaLabel: 'Estudiar mi caso · $70.000'
  },
  {
    id: 'acompanamiento',
    slug: 'acompanamiento',
    code: 'SERVICIO 2',
    title: 'Acompañamiento y gestión de tu reclamación',
    tagline: 'Pruebas en orden, reclamación presentada y seguimiento hasta el cierre.',
    priceLabel: 'Valor según el caso',
    priceSubtext: 'Se acuerda por escrito en el contrato digital, después del estudio inicial.',
    summary:
      'Si tu caso es viable, firmamos un contrato digital y nos encargamos de la gestión administrativa: ordenamos las pruebas, preparamos y presentamos la reclamación según lo contratado, hacemos seguimiento y te explicamos cada respuesta u oferta.',
    idealFor: [
      'Quien ya hizo el estudio inicial, tiene un caso viable y prefiere delegar la gestión.',
      'Casos con varias cotizaciones, facturas o comunicaciones que exigen seguimiento ordenado.',
      'Quien quiere presentar una reclamación completa desde la primera radicación.'
    ],
    includes: [
      'Cronología y expediente organizados.',
      'Revisión de cotizaciones y certificaciones.',
      'Preparación y presentación de la reclamación según lo contratado.',
      'Seguimiento de radicados, fechas y pendientes.',
      'Explicación de requerimientos, objeciones y ofertas.',
      'Conexión con abogados, peritos o ingenieros cuando el caso lo exija.'
    ],
    excludes: [
      'Representación judicial ni actuaciones reservadas a abogados.',
      'Garantía de resultado, monto o plazo (dependen de la aseguradora y de las pruebas).',
      'Costos de terceros (talleres, peritos, ingenieros, certificados).'
    ],
    deliverables: [
      'Contrato digital con alcance, exclusiones, honorarios y autorizaciones.',
      'Expediente numerado con índice de pruebas.',
      'Reportes de avance.',
      'Informe de cierre y archivo del caso.'
    ],
    clientRequirements: [
      'Haber hecho el estudio inicial y que el caso sea viable.',
      'Firmar el contrato digital y la autorización de datos.',
      'Entregar documentos y cotizaciones reales a tiempo.'
    ],
    workStages: [
      {
        step: '01',
        title: 'Contrato digital',
        description: 'Alcance, honorarios, límites y autorizaciones por escrito.'
      },
      {
        step: '02',
        title: 'Expediente de pruebas',
        description: 'Fotos, videos, cronología, cotizaciones y certificaciones organizadas.'
      },
      {
        step: '03',
        title: 'Presentación y seguimiento',
        description: 'Radicamos y registramos cada gestión y cada fecha.'
      },
      {
        step: '04',
        title: 'Respuesta y cierre',
        description: 'Te explicamos la respuesta u oferta para que decidas con información.'
      }
    ],
    ctaLabel: 'Quiero que gestionen mi caso'
  }
];

export const PROCESS_STAGES: ProcessStage[] = [
  {
    stepNumber: '01',
    title: 'Cuéntanos tu caso',
    shortDesc: 'Comparte la información básica del incidente a través de nuestro formulario o por WhatsApp.',
    detailedDesc:
      'Indícanos la fecha aproximada del hecho, la ciudad donde ocurrió, el tipo de daño sufrido y, si la conoces, la información del presunto responsable o de su aseguradora. En esta etapa no solicitamos documentos de identidad ni información médica sensible.',
    clientAction: 'Completar el formulario inicial en menos de 3 minutos.',
    nexoOutput: 'Confirmación de recepción y registro interno del caso.'
  },
  {
    stepNumber: '02',
    title: 'Evaluación preliminar',
    shortDesc: 'Analizamos la información disponible para identificar una posible responsabilidad y una eventual cobertura de seguro aplicable.',
    detailedDesc:
      'Realizamos una valoración preliminar de los hechos, revisamos las evidencias aportadas y te indicamos de forma transparente si existen fundamentos para continuar con el proceso o si se requieren documentos adicionales.',
    clientAction: 'Confirmar los datos básicos y resolver las preguntas iniciales.',
    nexoOutput: 'Concepto preliminar sobre la viabilidad del caso y recomendaciones iniciales.'
  },
  {
    stepNumber: '03',
    title: 'Orientación y propuesta',
    shortDesc: 'Te explicamos la estrategia documental, el funcionamiento del trámite y las alternativas disponibles.',
    detailedDesc:
      'Durante una sesión de orientación de 45 minutos (estudio inicial, $70.000) revisamos la documentación disponible, identificamos los soportes que podrían fortalecer la reclamación, explicamos el procedimiento ante la aseguradora y resolvemos tus inquietudes. Si el caso es viable y deseas continuar, te presentamos una propuesta formal de acompañamiento.',
    clientAction: 'Asistir a la sesión y aportar la información requerida.',
    nexoOutput: 'Hoja de ruta, listado de documentos recomendados y propuesta de acompañamiento cuando aplique.'
  },
  {
    stepNumber: '04',
    title: 'Formalización transparente',
    shortDesc: 'Si decides contratar nuestros servicios, formalizamos la relación mediante documentos claros y comprensibles.',
    detailedDesc:
      'Establecemos por escrito el alcance del servicio, los honorarios, las condiciones de pago, las obligaciones de cada parte, las medidas de confidencialidad y las autorizaciones necesarias para la correcta gestión de la reclamación.',
    clientAction: 'Revisar y aprobar los documentos contractuales.',
    nexoOutput: 'Contrato de prestación de servicios formalizado y habilitación de canales seguros para el intercambio de documentación.'
  },
  {
    stepNumber: '05',
    title: 'Estructuración y presentación de la reclamación',
    shortDesc: 'Organizamos la información, consolidamos las evidencias y estructuramos el expediente de reclamación.',
    detailedDesc:
      'Transformamos la documentación disponible en un expediente técnico y documental claro, coherente y debidamente soportado. Revisamos la cronología de los hechos, clasificamos las evidencias y preparamos la reclamación conforme al alcance del servicio contratado.',
    clientAction: 'Aportar los documentos, fotografías, cotizaciones y demás soportes relacionados con el caso.',
    nexoOutput: 'Expediente técnico-documental estructurado y reclamación preparada para su presentación o radicación.'
  },
  {
    stepNumber: '06',
    title: 'Seguimiento y acompañamiento',
    shortDesc: 'Monitoreamos el avance de la reclamación y te mantenemos informado durante todo el proceso.',
    detailedDesc:
      'Realizamos seguimiento a las actuaciones de la aseguradora, controlamos fechas relevantes y atendemos requerimientos de información adicional cuando corresponda. Te explicamos cada comunicación, solicitud o respuesta en términos claros para que puedas tomar decisiones informadas.',
    clientAction: 'Atender oportunamente las solicitudes de información y revisar los reportes de avance.',
    nexoOutput: 'Seguimiento documentado del caso, trazabilidad de las actuaciones y acompañamiento en la interpretación de las comunicaciones emitidas por la aseguradora.'
  },
  {
    stepNumber: '07',
    title: 'Cierre del proceso y definición de próximos pasos',
    shortDesc: 'Consolidamos los resultados de la gestión y te orientamos sobre las acciones posteriores que correspondan.',
    detailedDesc:
      'Al finalizar nuestra intervención, entregamos un resumen documentado de las actuaciones realizadas, el estado de la reclamación y los soportes organizados del expediente. En caso de alcanzarse una solución con la aseguradora, te orientamos sobre las actuaciones necesarias para el cierre del trámite. Si persisten diferencias o surgen aspectos que exceden el alcance de nuestro servicio, te informamos de manera objetiva sobre las alternativas disponibles, incluyendo mecanismos de conciliación o la conveniencia de obtener asesoría jurídica especializada.',
    clientAction: 'Evaluar la información suministrada y adoptar las decisiones finales relacionadas con tu reclamación.',
    nexoOutput: 'Informe de cierre, expediente documental organizado y orientación sobre las siguientes actuaciones que puedan resultar procedentes.'
  }
];

export const ILLUSTRATIVE_CASES: IllustrativeCase[] = [
  {
    id: 'caso-ilustrativo-1',
    category: 'vehiculos',
    categoryLabel: 'Vehículos y Motocicletas',
    title: 'Colisión lateral con vehículo asegurado sin intervención de policía en vía',
    tag: 'Escenario Ilustrativo Tipo',
    initialSituation:
      'El propietario de un automóvil particular sufre un choque lateral cuando otro conductor omite una señal de pare. Al tratarse de un choque simple de solo latas, retiran los vehículos, pero el afectado queda con fotos desordenadas, un audio de WhatsApp del tercero y dos cotizaciones contradictorias.',
    documentaryChallenge:
      'El afectado temía que la aseguradora del tercero rechazara su solicitud por no tener croquis policial y no sabía cómo presentar formalmente los costos de latonería, pintura y repuestos.',
    nexoIntervention: [
      'En el estudio inicial se verificó que las fotografías mostraban claramente placas, posición previa de los vehículos y señalización de la vía.',
      'Se estructuró una línea de tiempo precisa del suceso junto con la transcripción y respaldo de la declaración del asegurado responsable.',
      'Se estandarizó la cotización con un taller formal, separando mano de obra, materiales de pintura y piezas originales con referencia exacta.'
    ],
    outcomeLearning:
      'Un expediente limpio y cronológicamente ordenado evita devoluciones innecesarias por falta de claridad documental en la primera revisión del analista.'
  },
  {
    id: 'caso-ilustrativo-2',
    category: 'propiedades',
    categoryLabel: 'Bienes e Inmuebles',
    title: 'Daño en fachada y cerramiento de vivienda por maniobra de camión de reparto',
    tag: 'Escenario Ilustrativo Tipo',
    initialSituation:
      'Un camión distribuidor da marcha atrás y derriba parcialmente el muro frontal y la reja eléctrica de una casa residencial. La empresa transportadora entrega el número de su póliza, pero la familia afectada no sabe qué documentos exige la aseguradora para daños a bienes inmuebles.',
    documentaryChallenge:
      'La familia había pedido un presupuesto informal en una hoja sin membrete y desconocía cómo acreditar la titularidad del inmueble y la relación causal del impacto.',
    nexoIntervention: [
      'Se organizó el dossier fotográfico del impacto, incluyendo videos de la cámara de seguridad exterior y el acta firmada por el conductor del camión.',
      'Se guió al propietario para obtener dos presupuestos formales de obra civil y automatización eléctrica con desglose de materiales e IVA.',
      'Se integraron los documentos de propiedad del inmueble y se hizo seguimiento semanal a las visitas de inspección del ajustador.'
    ],
    outcomeLearning:
      'Sustituir cotizaciones informales por presupuestos técnicos detallados y anexar pruebas de propiedad acelera la evaluación técnica del ajustador.'
  },
  {
    id: 'caso-ilustrativo-3',
    category: 'negocios',
    categoryLabel: 'Negocios y Comercios',
    title: 'Afectación de vitrina y mercancía en local comercial por trabajos de contratista externo',
    tag: 'Escenario Ilustrativo Tipo',
    initialSituation:
      'Durante labores de mantenimiento en un local contiguo, una perforación accidental rompe una tubería y daña parte del inventario y estanterías de una tienda especializada. El administrador del comercio quiere reclamar a la póliza del contratista pero tiene facturas dispersas.',
    documentaryChallenge:
      'Presentar una cifra global sin discriminar el costo de adquisición de la mercancía dañada frente al valor de venta al público suele generar objeciones inmediatas.',
    nexoIntervention: [
      'Se levantó un inventario detallado de las referencias averiadas con su respectivo registro fotográfico individual antes de darlas de baja.',
      'Se recopilaron las facturas de compra a proveedores para soportar el costo real de reposición del inventario afectado.',
      'Se acompañó la respuesta a los requerimientos del ajustador de la aseguradora explicando cada anexo contable en orden.'
    ],
    outcomeLearning:
      'En reclamaciones de comercios, la trazabilidad entre la evidencia física del daño y la factura de adquisición es el eje central del expediente.'
  }
];

export const EDUCATIONAL_GUIDES: EducationalGuide[] = [
  {
    slug: 'que-hacer-despues-de-dano-por-tercero',
    title: 'Qué hacer en las primeras 48 horas después de sufrir un daño causado por un tercero',
    category: 'Guía Práctica Inicial',
    readTime: '5 min de lectura',
    updatedAt: 'Actualizado 2026',
    excerpt:
      'Los primeros momentos tras un incidente determinan la calidad de tus evidencias. Conoce cómo documentar el hecho con calma, qué datos pedir al responsable y qué errores evitar.',
    keyTakeaways: [
      'Prioriza la seguridad de las personas antes de mover bienes o iniciar discusiones.',
      'Documenta la escena de lo general (panorámicas y entorno) a lo particular (detalles del daño y placas/identificación).',
      'Nunca firmes desistimientos o acuerdos de pago en efectivo insuficientes sin haber evaluado el daño real con un técnico.'
    ],
    sections: [
      {
        heading: '1. Mantén la calma y asegura los datos básicos del evento',
        body: 'En medio del estrés de un choque, un daño a tu fachada o una avería en tu local, es común olvidar pedir datos esenciales. No necesitas confrontar al tercero; enfócate en registrar hechos verificables.',
        bullets: [
          'Nombre completo, teléfono de contacto y número de identificación de quien ocasionó el hecho o del encargado de la obra/empresa.',
          'Datos del vehículo (placa, marca, color) o de la empresa contratista involucrada.',
          'Nombre de la compañía aseguradora y, si es posible, número de póliza o radicado de asistencia en sitio.'
        ]
      },
      {
        heading: '2. Toma fotografías que cuenten la historia completa',
        body: 'Un error frecuente es tomar únicamente fotos muy cercanas del rayón o del muro roto. El analista de la aseguradora necesita entender cómo ocurrió el evento.',
        bullets: [
          'Tomas panorámicas desde 4 esquinas que muestren la ubicación, señales de tránsito, nomenclatura o entorno del inmueble.',
          'Tomas medias donde se vea simultáneamente el daño sufrido y el elemento o vehículo que lo causó.',
          'Tomas de detalle bien iluminadas de las piezas, estructuras o mercancías afectadas.'
        ]
      },
      {
        heading: '3. Solicita cotizaciones formales antes de presentar una cifra',
        body: 'Evita calcular el daño "a ojo". Acude a un taller reconocido, maestro de obra o servicio técnico que emita una cotización formal con fecha, datos del establecimiento, descripción de cada ítem reparable y repuestos necesarios.'
      }
    ],
    commonMistakes: [
      'Reparar o desechar las piezas dañadas inmediatamente sin dejar registro fotográfico ni informe técnico previo.',
      'Presentar una reclamación verbal o un correo de dos líneas sin anexar soportes que demuestren el monto solicitado.',
      'Dejar pasar semanas sin ordenar la cronología de los hechos mientras se pierden contactos de testigos o videos de cámaras.'
    ],
    checklistItems: [
      'Fotografías panorámicas del lugar y posición de los elementos',
      'Fotografías de detalle de todos los daños materiales visibles',
      'Datos de contacto del tercero responsable y placa/empresa',
      'Nombre de la aseguradora o número de reporte de asistencia',
      'Relato escrito con fecha, hora exacta y dirección del incidente',
      'Al menos una cotización formal discriminada por mano de obra y materiales'
    ]
  },
  {
    slug: 'como-organizar-evidencias-y-cronologia',
    title: 'Cómo estructurar una carpeta de evidencias y cronología clara para una aseguradora',
    category: 'Método Documental',
    readTime: '6 min de lectura',
    updatedAt: 'Actualizado 2026',
    excerpt:
      'Las compañías de seguros evalúan expedientes, no suposiciones. Aprende cómo ordenar tus fotografías, cotizaciones y documentos para evitar reprocesos y solicitudes de aclaración.',
    keyTakeaways: [
      'Toda reclamación de terceros debe responder con pruebas tres preguntas: ¿Qué pasó?, ¿Por qué es responsabilidad del asegurado? y ¿Cuánto cuesta reparar el daño?',
      'Un índice numerado de anexos facilita el trabajo del ajustador y transmite rigor profesional.',
      'Cada gasto reclamado debe tener una relación directa con el daño ocurrido.'
    ],
    sections: [
      {
        heading: '1. Los tres pilares probatorios de una reclamación',
        body: 'Para que una solicitud ante una póliza de responsabilidad civil pueda ser analizada a fondo, el expediente debe organizarse en tres bloques claros:',
        bullets: [
          'Acreditación del hecho y la responsabilidad: croquis, acta, declaración del asegurado, videos o fotografías de la dinámica del evento.',
          'Acreditación de la propiedad o interés legítimo: licencia de tránsito, certificado de tradición, factura de compra o contrato que demuestre que eres el afectado.',
          'Cuantificación técnica del daño: cotizaciones formales, dictámenes técnicos y facturas discriminadas.'
        ]
      },
      {
        heading: '2. Cómo redactar la cronología de los hechos',
        body: 'El relato de los hechos debe ser breve, objetivo y cronológico. Evita adjetivos calificativos o juicios emocionales; concéntrate en la fecha, la hora, la ubicación, la maniobra o acción que originó el daño y las consecuencias materiales directas.'
      },
      {
        heading: '3. Nomenclatura y orden de los archivos',
        body: 'Cuando se envían 20 imágenes con nombres de cámara desordenados y capturas de pantalla ilegibles, el análisis se retrasa. Agrupa las evidencias en un documento o carpeta ordenada con títulos descriptivos para cada anexo.'
      }
    ],
    commonMistakes: [
      'Enviar capturas de pantalla borrosas o documentos cortados donde no se lee la fecha ni el emisor.',
      'Incluir daños preexistentes o mantenimientos no relacionados con el incidente (lo cual resta credibilidad a toda la solicitud).',
      'No conservar copia del radicado ni de la lista exacta de documentos entregados.'
    ],
    checklistItems: [
      'Carta o resumen ejecutivo con cronología objetiva de los hechos',
      'Soporte de titularidad del bien afectado (vehículo, inmueble o activo)',
      'Evidencia de la participación o responsabilidad del tercero',
      'Anexo fotográfico organizado con pie de foto explicativo',
      'Presupuesto técnico legible con NIT, fecha y detalle de ítems',
      'Datos de contacto claros para recibir notificaciones y seguimiento'
    ]
  },
  {
    slug: 'como-entender-respuesta-u-oferta-aseguradora',
    title: 'Cómo interpretar una carta de requerimientos, objeción u oferta de indemnización',
    category: 'Seguimiento y Respuestas',
    readTime: '5 min de lectura',
    updatedAt: 'Actualizado 2026',
    excerpt:
      'Recibir una comunicación técnica de la aseguradora puede generar dudas. Te explicamos qué significan los términos más comunes y cómo evaluar tus opciones con serenidad.',
    keyTakeaways: [
      'Una solicitud de documentos adicionales no es un rechazo definitivo; es parte del proceso de verificación.',
      'Si la oferta económica difiere de tu cotización, tienes derecho a conocer qué ítems o valores fueron ajustados técnicamente.',
      'Ante una objeción formal, conviene revisar los argumentos técnicos y contractuales antes de decidir el siguiente paso.'
    ],
    sections: [
      {
        heading: '1. Carta de solicitud de documentos o ampliación',
        body: 'Es habitual que el ajustador o analista solicite soportes complementarios para validar la cobertura o cuantía. Lo importante es responder punto por punto dentro de un solo envío ordenado, aclarando si algún documento no aplica a tu caso.'
      },
      {
        heading: '2. Propuesta o liquidación de indemnización',
        body: 'Cuando la aseguradora presenta un ofrecimiento económico, suele basarse en la valoración de sus peritos o tablas técnicas. Antes de aceptar o solicitar una reconsideración, compara ítem por ítem: mano de obra, valor de repuestos, depreciaciones aplicadas o deducibles.'
      },
      {
        heading: '3. Cuándo pedir reconsideración técnica y cuándo acudir a un abogado',
        body: 'Muchas diferencias se originan porque faltó anexar un diagnóstico oculto o explicar un costo específico, lo cual puede aclararse mediante una solicitud técnica documentada. Sin embargo, si existe una controversia jurídica de fondo sobre la responsabilidad o prescripción, lo responsable es consultar con un abogado habilitado.'
      }
    ],
    commonMistakes: [
      'Abandonar el trámite al primer requerimiento de documentos por sentir que el lenguaje es demasiado técnico.',
      'Responder con agresividad o amenazas sin aportar pruebas nuevas que desvirtúen la observación técnica.',
      'Firmar un finiquito o transacción sin haber leído el alcance del documento.'
    ],
    checklistItems: [
      'Leer la fecha de emisión y el número de siniestro/radicado de la respuesta',
      'Identificar si se trata de un requerimiento documental, una oferta o una objeción',
      'Comparar la liquidación recibida frente a las cotizaciones aportadas',
      'Verificar si quedaron daños ocultos o facturas pendientes de valoración',
      'Consultar orientación profesional antes de responder o desistir'
    ]
  }
];

export const FAQ_ITEMS: FAQItem[] = FAQS as FAQItem[];
