import { FAQS } from '../shared/faqs.js';

const SITE_URL = 'https://www.nexoreclamaciones.com';
export const CONTACT_EMAIL = 'gerencia@nexoreclamaciones.com';

const escapeHtml = (value) => String(value)
  .replaceAll('&', '&amp;')
  .replaceAll('<', '&lt;')
  .replaceAll('>', '&gt;')
  .replaceAll('"', '&quot;')
  .replaceAll("'", '&#039;');

const links = [
  ['/que-reclamamos', 'Qué reclamamos'],
  ['/servicios', 'Servicios'],
  ['/como-funciona', 'Cómo funciona'],
  ['/guias', 'Guías'],
  ['/sobre-nosotros', 'Sobre NEXO'],
  ['/contacto', 'Contacto'],
  ['/preguntas-frecuentes', 'Preguntas frecuentes'],
  ['/politica-de-privacidad', 'Política de privacidad'],
  ['/tratamiento-de-datos', 'Tratamiento de datos'],
  ['/terminos-y-condiciones', 'Términos y condiciones']
];

const HOME = ['/', 'Inicio'];
const LIMITS = 'NEXO no es una aseguradora ni una firma de abogados, no garantiza indemnizaciones y deriva a abogados las actuaciones que la ley les reserva.';
const GUIDES_DATE = '2026-12-06';

const pages = {
  '/': {
    type: 'home',
    title: 'Reclamar daños causados por terceros | NEXO Reclamaciones',
    description: '¿Un tercero dañó tu carro, moto, casa o negocio? Estudiamos tu caso en 45 minutos y te ayudamos a reclamar ante la aseguradora con pruebas en orden.',
    h1: 'Reclama los daños que sufriste con orientación clara y acompañamiento experto',
    intro: 'Te ayudamos a evaluar reclamaciones de responsabilidad civil extracontractual cuando el responsable cuenta con una póliza de seguro vigente. Revisamos tus pruebas, analizamos la viabilidad del caso y te orientamos sobre el proceso de reclamación ante la aseguradora. Atendemos de forma virtual en toda Colombia.',
    sections: [
      ['Estudio inicial: $70.000 por 45 minutos', 'Sesión virtual en la que revisamos tus pruebas y decidimos si el caso es viable. Si no lo es, no lo tomamos y el estudio queda cubierto por los $70.000, sin cobros adicionales.'],
      ['Qué reclamamos', 'Daños causados por terceros a vehículos, motos y bicicletas; viviendas y propiedad horizontal; negocios; otros bienes, incluidos animales; y lesiones.'],
      ['Pruebas que hacen viable un caso', 'Fotos y videos de los daños de ambas partes, vistas frontal, laterales y trasera, placas visibles, daños internos, cotización completa del taller y, en inmuebles, certificación técnica.'],
      ['Acompañamiento', 'Si el caso es viable y quieres delegarlo, firmamos un contrato digital y gestionamos la reclamación ante la aseguradora hasta el cierre.'],
      ['Límites', LIMITS]
    ]
  },
  '/que-reclamamos': {
    type: 'category',
    title: 'Qué daños se pueden reclamar a una aseguradora | NEXO',
    description: 'Daños a carros, motos, bicicletas, casas, propiedad horizontal y negocios causados por terceros. Conoce qué pruebas pide cada caso y nuestros límites.',
    h1: 'Qué daños causados por terceros puedes reclamar',
    intro: 'Cuando otra persona o empresa causa un daño y tiene una póliza de responsabilidad civil, el afectado puede reclamar ante esa aseguradora. Estas son las categorías que estudiamos y las pruebas que pide cada una.',
    sections: [
      ['Vehículos, motos y bicicletas', 'Daños por choques o maniobras de otro conductor.'],
      ['Viviendas y propiedad horizontal', 'Daños por obras vecinas, filtraciones causadas por terceros, vehículos o contratistas.'],
      ['Negocios', 'Daños a locales, vitrinas, equipos o mercancía causados por terceros.'],
      ['Lesiones', 'Orientación para ordenar soportes y derivación a abogado cuando la ley lo exige.'],
      ['Otros daños', 'Bienes personales, parqueaderos, animales y otras situaciones causadas por terceros.']
    ]
  },
  '/que-reclamamos/vehiculos': {
    type: 'category',
    title: 'Me chocaron: reclamar al seguro del otro conductor | NEXO',
    description: 'Reclama al seguro del responsable los daños de tu carro, moto o bicicleta: qué fotos tomar, qué cotización pedir y qué hacer si no hubo IPAT.',
    h1: 'Vehículos, motos y bicicletas: reclama al seguro del responsable',
    intro: 'Si otro conductor dañó tu carro, tu moto o tu bicicleta, puedes reclamar ante la póliza de responsabilidad civil extracontractual de su vehículo.',
    sections: [
      ['Pruebas', 'Fotos de los daños de ambos vehículos con placas visibles; vista frontal, laterales y trasera; daños internos; videos si los hay; y cotización completa del taller con repuestos, piezas y mano de obra.'],
      ['Si no hubo informe de tránsito', 'Cuando las partes llegaron a un acuerdo, las fotos, videos y datos del otro conductor pueden suplir el informe policial de accidente de tránsito (IPAT). Lo revisamos en el estudio.']
    ]
  },
  '/que-reclamamos/propiedades': {
    type: 'category',
    title: 'Daños a tu casa causados por terceros: cómo reclamar | NEXO',
    description: '¿Una obra vecina, un carro o un contratista dañó tu casa o tu edificio? Te ayudamos a reclamar con fotos, certificación técnica y cotización detallada.',
    h1: 'Viviendas y propiedad horizontal: daños causados por terceros',
    intro: 'Acompañamos a propietarios, arrendatarios y copropiedades cuyos inmuebles resultaron afectados por obras vecinas, filtraciones causadas por terceros, vehículos o trabajos defectuosos de contratistas.',
    sections: [
      ['Pruebas', 'Fotos y videos del daño, cronología, presupuesto de reparación y certificación de un maestro de obra o, en daños estructurales, de un ingeniero.']
    ]
  },
  '/que-reclamamos/negocios': {
    type: 'category',
    title: 'Daños a tu negocio causados por terceros | NEXO',
    description: 'Reclama daños a tu local, vitrinas, equipos o mercancía causados por terceros. Organizamos facturas, inventario y fotos para presentar el caso.',
    h1: 'Negocios y comercios: daños causados por terceros',
    intro: 'Apoyamos a pequeños y medianos negocios cuando un tercero daña sus activos o su mercancía: un vehículo que choca el local, una obra vecina, un contratista o un proveedor.',
    sections: [['Pruebas', 'Fotos, facturas de compra, inventario afectado, cotizaciones de reparación y soportes de los gastos que tuviste que asumir.']]
  },
  '/que-reclamamos/lesiones': {
    type: 'category',
    title: 'Lesiones causadas por terceros: orientación | NEXO',
    description: 'Si un tercero te causó lesiones, te orientamos para ordenar historia clínica, incapacidades y gastos, y te derivamos a un abogado cuando la ley lo exige.',
    h1: 'Lesiones causadas por terceros: orientación y derivación',
    intro: 'Cuando un accidente causado por otra persona deja lesiones, te ayudamos a entender la ruta, a ordenar tus soportes y a saber cuándo necesitas un abogado.',
    sections: [['Datos de salud', 'La historia clínica es un dato sensible: solo la recibimos por canal seguro y con tu autorización expresa. El formulario web no la pide.']]
  },
  '/que-reclamamos/otros': {
    type: 'category',
    title: 'Otros daños causados por terceros | NEXO Reclamaciones',
    description: 'Bicicletas, bienes personales, daños en parqueaderos o por contratistas, animales: estudiamos otros daños causados por terceros que podrían reclamarse.',
    h1: 'Otros daños causados por terceros',
    intro: 'Si tu caso no encaja en las demás categorías, lo revisamos en el estudio inicial. Si no es viable o se sale de nuestro alcance, te lo decimos.',
    sections: [['Ejemplos', 'Daños en parqueaderos, bienes personales, trabajos de contratistas y daños o lesiones a animales domésticos causados por un tercero.']]
  },
  '/servicios': {
    type: 'service',
    title: 'Asesoría para reclamar a aseguradoras | NEXO Servicios',
    description: 'Estudio inicial de 45 minutos ($70.000) para saber si tu caso es viable y acompañamiento con contrato digital para reclamar ante la aseguradora.',
    h1: 'Servicios para reclamar daños causados por terceros',
    intro: 'Dos servicios: primero estudiamos tu caso; si es viable y quieres delegar, te acompañamos hasta el cierre.',
    sections: [
      ['Servicio 1: Estudio inicial del caso', 'Sesión virtual de 45 minutos por $70.000. Revisamos tus pruebas y decidimos si el caso es viable.'],
      ['Servicio 2: Acompañamiento y gestión', 'Contrato digital, expediente de pruebas, presentación de la reclamación y seguimiento. En casos de mayor cuantía, los honorarios se pactan como un porcentaje del valor efectivamente reconocido.']
    ]
  },
  '/servicios/orientacion': {
    type: 'service',
    title: 'Estudio inicial de tu caso: 45 min por $70.000 | NEXO',
    description: 'Sesión virtual de 45 minutos: revisamos tus pruebas y te decimos si tu caso es viable. Si no lo es, no lo tomamos y no pagas nada más. Tarifa: $70.000.',
    h1: 'Estudio inicial del caso (45 minutos)',
    intro: 'En 45 minutos sabes si tu caso es viable, qué pruebas te faltan y qué sigue.',
    sections: [
      ['Incluye', 'Revisión de tus pruebas, lista de lo que falta, explicación de la reclamación y una decisión de viabilidad. Si el caso es viable y quieres que lo gestionemos, firmamos un contrato digital.'],
      ['Si el caso no es viable', 'No lo tomamos, te explicamos por qué y el estudio queda cubierto por los $70.000, sin cobros adicionales.'],
      ['No incluye', 'Radicación de la reclamación, peritajes, representación judicial ni garantía de pago.']
    ]
  },
  '/servicios/acompanamiento': {
    type: 'service',
    title: 'Acompañamiento en tu reclamación a la aseguradora | NEXO',
    description: 'Organizamos tus pruebas, presentamos la reclamación y hacemos seguimiento ante la aseguradora, con contrato digital. No incluye representación judicial.',
    h1: 'Acompañamiento y gestión de tu reclamación',
    intro: 'Si tu caso es viable, firmamos un contrato digital y nos encargamos de la gestión administrativa hasta el cierre.',
    sections: [
      ['Honorarios', 'Se acuerdan por escrito en el contrato digital después del estudio inicial. En casos de mayor cuantía (por ejemplo, más de $5 millones) se pactan como un porcentaje del valor que efectivamente se reconozca.'],
      ['Tiempos', 'Dependen de la aseguradora, del tipo de caso y de las pruebas. En el estudio inicial te damos un estimado; no es un plazo garantizado.'],
      ['No incluye', 'Representación judicial ni actuaciones reservadas a abogados, garantía de resultado ni costos de terceros (talleres, peritos, certificados).']
    ]
  },
  '/como-funciona': {
    type: 'webpage',
    title: 'Cómo reclamar a una aseguradora paso a paso | NEXO',
    description: 'Del formulario al cierre: estudio inicial de 45 minutos, contrato digital, pruebas organizadas, reclamación y seguimiento. Así trabaja NEXO.',
    h1: 'Cómo funciona tu reclamación con NEXO, paso a paso',
    intro: 'Etapas claras, con un responsable y una próxima fecha en cada una, para que siempre sepas en qué va tu caso.',
    sections: [['Proceso', 'Nos cuentas tu caso, hacemos el estudio inicial de 45 minutos, firmamos contrato digital si es viable, organizamos las pruebas, presentamos la reclamación, hacemos seguimiento y te explicamos la respuesta.']]
  },
  '/guias': {
    type: 'webpage',
    title: 'Guías para reclamar daños a una aseguradora | NEXO',
    description: 'Qué hacer después de un choque o daño, qué pruebas reunir y cómo entender una respuesta u oferta de la aseguradora. Guías gratuitas para Colombia.',
    h1: 'Guías prácticas para reclamar daños causados por terceros',
    intro: 'Material gratuito para saber qué hacer, qué pruebas reunir y cómo leer las respuestas de la aseguradora.',
    sections: [['Guías disponibles', 'Qué hacer después de un daño por tercero; cómo organizar pruebas y cronología; cómo entender una respuesta u oferta de la aseguradora.']]
  },
  '/guias/que-hacer-despues-de-dano-por-tercero': {
    type: 'guide',
    title: 'Qué hacer después de un choque o daño por un tercero',
    description: 'Qué fotos tomar, qué datos pedir al responsable y qué errores evitar en las primeras 48 horas después de un choque o daño causado por un tercero.',
    h1: 'Qué hacer en las primeras 48 horas después de un daño causado por un tercero',
    intro: 'Pasos iniciales para conservar pruebas, datos del responsable y de su aseguradora.',
    sections: [['Primeros pasos', 'Toma fotos y videos de los daños de ambas partes con placas visibles, pide los datos del responsable y de su póliza, y no firmes acuerdos que no entiendas.']]
  },
  '/guias/como-organizar-evidencias-y-cronologia': {
    type: 'guide',
    title: 'Pruebas para reclamar a una aseguradora: checklist',
    description: 'Cómo ordenar fotos, cotizaciones, certificaciones y cronología para reclamar a una aseguradora sin devoluciones. Incluye checklist por tipo de daño.',
    h1: 'Cómo organizar las pruebas y la cronología de tu reclamación',
    intro: 'Método para ordenar fotografías, comunicaciones, cotizaciones y fechas.',
    sections: [['Checklist', 'Fotos de ambas partes, panorámicas, placas, daños internos, cotización completa, certificación técnica en inmuebles y soportes de gastos.']]
  },
  '/guias/como-entender-respuesta-u-oferta-aseguradora': {
    type: 'guide',
    title: 'La aseguradora objetó o ofreció poco: qué hacer | NEXO',
    description: 'Cómo leer una carta de requerimiento, una objeción o una oferta de indemnización, y cuándo pedir reconsideración, ir a la Superintendencia o a un abogado.',
    h1: 'Cómo entender una carta, objeción u oferta de la aseguradora',
    intro: 'Puntos que conviene revisar antes de aceptar o responder una comunicación de la aseguradora.',
    sections: [['Opciones', 'Responder un requerimiento con las pruebas faltantes, pedir reconsideración, acudir al defensor del consumidor financiero o a la Superintendencia Financiera, o consultar a un abogado cuando el caso lo exija.']]
  },
  '/preguntas-frecuentes': {
    type: 'faq',
    title: 'Preguntas frecuentes sobre reclamaciones | NEXO',
    description: '¿Cuánto cuesta? ¿Qué pasa si mi caso no es viable? ¿Son aseguradora o abogados? Respuestas claras sobre el estudio inicial, las pruebas y los límites.',
    h1: 'Preguntas frecuentes',
    intro: 'Respuestas directas sobre el estudio inicial, las pruebas, los honorarios y los límites del servicio.',
    sections: FAQS.map(({ question, answer }) => [question, answer]),
    faqs: FAQS.map(({ question, answer }) => ({ q: question, a: answer }))
  },
  '/sobre-nosotros': {
    type: 'about',
    title: 'Sobre NEXO Reclamaciones: quiénes somos y límites',
    description: 'NEXO orienta, organiza pruebas y acompaña reclamaciones por daños causados por terceros en Colombia. No somos aseguradora ni firma de abogados.',
    h1: 'Sobre NEXO Reclamaciones',
    intro: 'Ayudamos a personas y pequeños negocios en Colombia a reclamar ante aseguradoras los daños causados por terceros, con pruebas en orden y lenguaje claro.',
    sections: [
      ['Qué hacemos', 'Estudiamos el caso, ordenamos las pruebas y, si es viable, gestionamos la reclamación con contrato digital.'],
      ['Qué no somos', LIMITS],
      ['Cómo trabajamos', 'Minimización de datos, alcance por escrito y cada etapa documentada.']
    ]
  },
  '/contacto': {
    type: 'contact',
    title: 'Agenda tu estudio inicial de reclamación | NEXO',
    description: 'Cuéntanos tu caso en 3 minutos y agenda un estudio inicial virtual de 45 minutos. Atendemos en toda Colombia por formulario, WhatsApp o correo.',
    h1: 'Cuéntanos tu caso y agenda tu estudio inicial',
    intro: 'Completa el formulario o escríbenos. Te contactamos para agendar la sesión virtual de 45 minutos.',
    sections: [['Canales', `Formulario de evaluación en este sitio, WhatsApp o llamada al +57 312 826 5080, o correo ${CONTACT_EMAIL}.`]]
  },
  '/politica-de-privacidad': {
    type: 'legal',
    title: 'Política de privacidad | NEXO Reclamaciones',
    description: 'Cómo NEXO Reclamaciones protege tus datos: pedimos solo lo necesario y nunca historias clínicas ni cédulas en el formulario web.',
    h1: 'Política de privacidad',
    intro: 'NEXO aplica minimización de datos y limita la información solicitada durante el contacto inicial.',
    sections: [
      ['Datos iniciales', 'El formulario solicita contexto y datos básicos de contacto. No pide historias clínicas, documentos de identidad ni expedientes sensibles.'],
      ['Conservación', 'Las solicitudes que no avanzan a un contrato se eliminan como máximo 12 meses después de recibidas.']
    ]
  },
  '/tratamiento-de-datos': {
    type: 'legal',
    title: 'Tratamiento de datos personales (Ley 1581) | NEXO',
    description: 'Finalidades, derechos del titular y cómo solicitar la consulta, corrección o supresión de tus datos según la Ley 1581 de 2012.',
    h1: 'Tratamiento de datos personales',
    intro: 'Información sobre finalidades, derechos del titular y conservación de datos conforme a la Ley 1581 de 2012.',
    sections: [
      ['Responsable', `NEXO Reclamaciones. Canal de atención para titulares: ${CONTACT_EMAIL}.`],
      ['Derechos', `Puedes conocer, actualizar, rectificar o solicitar la supresión de tus datos y revocar la autorización escribiendo a ${CONTACT_EMAIL}.`],
      ['Datos sensibles', 'Los datos de salud solo se tratan con autorización expresa y facultativa del titular.']
    ]
  },
  '/terminos-y-condiciones': {
    type: 'legal',
    title: 'Términos y condiciones del servicio | NEXO',
    description: 'Alcance, límites y condiciones de los servicios de NEXO Reclamaciones: estudio inicial, contrato digital y acompañamiento.',
    h1: 'Términos y condiciones',
    intro: 'NEXO presta orientación técnica, estructuración documental y acompañamiento administrativo.',
    sections: [
      ['Estudio inicial y contrato digital', 'El estudio inicial tiene una tarifa de $70.000 y cubre el análisis aunque el caso no resulte viable. El acompañamiento solo empieza con contrato digital firmado.'],
      ['Límites', LIMITS]
    ]
  }
};

const BREADCRUMB_PARENTS = {
  '/que-reclamamos/': ['/que-reclamamos', 'Qué reclamamos'],
  '/servicios/': ['/servicios', 'Servicios'],
  '/guias/': ['/guias', 'Guías']
};

function breadcrumbsFor(pathname, page) {
  if (pathname === '/') return null;
  const trail = [HOME];
  for (const [prefix, parent] of Object.entries(BREADCRUMB_PARENTS)) {
    if (pathname.startsWith(prefix)) trail.push(parent);
  }
  trail.push([pathname, page.h1]);
  return trail;
}

export function getAgentPage(pathname) {
  const page = pages[pathname];
  if (!page) return null;
  return { ...page, breadcrumbs: breadcrumbsFor(pathname, page) };
}

export function renderAgentHtml(page) {
  const navigation = links.map(([href, label]) => `<a href="${href}">${escapeHtml(label)}</a>`).join(' · ');
  const sections = page.sections.map(([heading, body]) => `<section><h2>${escapeHtml(heading)}</h2><p>${escapeHtml(body)}</p></section>`).join('');
  return `<main data-agent-content><h1>${escapeHtml(page.h1)}</h1><p>${escapeHtml(page.intro)}</p>${sections}<nav aria-label="Navegación principal">${navigation}</nav><p>Contacto: <a href="mailto:${CONTACT_EMAIL}">${CONTACT_EMAIL}</a></p></main>`;
}

export function renderAgentMarkdown(pathname, page) {
  const sections = page.sections.map(([heading, body]) => `## ${heading}\n\n${body}`).join('\n\n');
  const navigation = links.map(([href, label]) => `- [${label}](${SITE_URL}${href})`).join('\n');
  return `# ${page.h1}\n\n> ${page.intro}\n\n${sections}\n\n## Navegación\n\n${navigation}\n\nContacto: [${CONTACT_EMAIL}](mailto:${CONTACT_EMAIL})\n\nFuente canónica: ${SITE_URL}${pathname}`;
}

export function renderJsonLd(pathname, page) {
  const url = `${SITE_URL}${pathname === '/' ? '/' : pathname}`;
  const ORG = `${SITE_URL}/#organization`;
  const areaServed = [
    { '@type': 'Country', name: 'Colombia' },
    { '@type': 'City', name: 'Cartagena', containedInPlace: { '@type': 'Country', name: 'Colombia' } },
    { '@type': 'City', name: 'Barranquilla', containedInPlace: { '@type': 'Country', name: 'Colombia' } }
  ];

  const webPageType = { faq: 'FAQPage', about: 'AboutPage', contact: 'ContactPage' }[page.type] || 'WebPage';
  const graph = [
    {
      '@type': ['Organization', 'ProfessionalService'],
      '@id': ORG,
      name: 'NEXO Reclamaciones',
      url: `${SITE_URL}/`,
      logo: { '@type': 'ImageObject', url: `${SITE_URL}/assets/aistudio/NEXO_logo_v1.1_2400_3d57d331.png` },
      image: `${SITE_URL}/assets/aistudio/NEXO_logo_v1.1_2400_3d57d331.png`,
      description: 'Orientación técnica, organización de pruebas y acompañamiento administrativo para reclamar ante aseguradoras daños causados por terceros en Colombia.',
      email: CONTACT_EMAIL,
      areaServed,
      priceRange: 'COP 70.000+',
      knowsLanguage: 'es-CO',
      sameAs: ['https://github.com/InteleyenLab/Nexo'],
      contactPoint: { '@type': 'ContactPoint', email: CONTACT_EMAIL, contactType: 'customer service', availableLanguage: 'es', areaServed: 'CO' }
    },
    { '@type': 'WebSite', '@id': `${SITE_URL}/#website`, name: 'NEXO Reclamaciones', url: `${SITE_URL}/`, publisher: { '@id': ORG }, inLanguage: 'es-CO' },
    {
      '@type': webPageType,
      '@id': `${url}#webpage`,
      url,
      name: page.title,
      description: page.description,
      isPartOf: { '@id': `${SITE_URL}/#website` },
      about: { '@id': ORG },
      inLanguage: 'es-CO',
      ...(page.breadcrumbs ? { breadcrumb: { '@id': `${url}#breadcrumb` } } : {}),
      ...(page.type === 'faq' && page.faqs
        ? { mainEntity: page.faqs.map(({ q, a }) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) }
        : {})
    }
  ];

  if (page.breadcrumbs) {
    graph.push({
      '@type': 'BreadcrumbList',
      '@id': `${url}#breadcrumb`,
      itemListElement: page.breadcrumbs.map(([href, name], index) => ({
        '@type': 'ListItem', position: index + 1, name, item: `${SITE_URL}${href === '/' ? '/' : href}`
      }))
    });
  }

  if (pathname === '/' || pathname === '/servicios' || pathname === '/servicios/orientacion') {
    graph.push({
      '@type': 'Service',
      '@id': `${SITE_URL}/servicios/orientacion#service`,
      name: 'Estudio inicial del caso',
      serviceType: 'Orientación en reclamaciones por daños causados por terceros',
      provider: { '@id': ORG },
      areaServed,
      description: 'Sesión virtual de 45 minutos: presentación del caso, revisión de pruebas y decisión de viabilidad.',
      offers: {
        '@type': 'Offer', price: '70000', priceCurrency: 'COP', availability: 'https://schema.org/InStock',
        url: `${SITE_URL}/servicios/orientacion`, seller: { '@id': ORG }
      }
    });
  }

  if (pathname === '/servicios' || pathname === '/servicios/acompanamiento') {
    graph.push({
      '@type': 'Service',
      '@id': `${SITE_URL}/servicios/acompanamiento#service`,
      name: 'Acompañamiento y gestión de la reclamación',
      provider: { '@id': ORG },
      areaServed,
      description: 'Gestión administrativa de la reclamación ante la aseguradora con contrato digital; honorarios pactados por escrito.'
    });
  }

  if (page.type === 'guide') {
    graph.push({
      '@type': 'Article',
      '@id': `${url}#article`,
      headline: page.h1,
      description: page.description,
      mainEntityOfPage: { '@id': `${url}#webpage` },
      inLanguage: 'es-CO',
      author: { '@id': ORG },
      publisher: { '@id': ORG },
      datePublished: GUIDES_DATE,
      dateModified: GUIDES_DATE,
      image: `${SITE_URL}/assets/aistudio/NEXO_logo_v1.1_2400_3d57d331.png`
    });
  }

  return { '@context': 'https://schema.org', '@graph': graph };
}

export const publicRoutes = Object.keys(pages);

export { SITE_URL, escapeHtml };
