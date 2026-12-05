const SITE_URL = 'https://www.nexoreclamaciones.com';
const GITHUB_PROFILE = 'https://github.com/InteleyenLab/Nexo';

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
  ['/terminos-y-condiciones', 'Términos y condiciones']
];

const basePages = {
  '/': {
    title: 'NEXO Reclamaciones — Orientación, Orden y Acompañamiento',
    description: 'NEXO Reclamaciones ofrece orientación técnica, organización de evidencias y acompañamiento administrativo para reclamar daños causados por terceros ante aseguradoras.',
    h1: 'NEXO Reclamaciones',
    intro: 'Orientación técnica, orden documental y acompañamiento para estructurar reclamaciones por daños causados por terceros.',
    sections: [
      ['Qué hacemos', 'Ayudamos a comprender el caso, ordenar la evidencia disponible y definir una ruta clara de reclamación. No somos una compañía aseguradora y no garantizamos indemnizaciones.'],
      ['Servicios', 'La Orientación Inicial revisa el contexto y entrega una hoja de ruta. El Acompañamiento y Gestión organiza la reclamación administrativa según el alcance contratado.'],
      ['Categorías de casos', 'Atendemos casos relacionados con vehículos, propiedades, negocios, lesiones y otras situaciones causadas por terceros.'],
      ['Contacto', 'Solicita una evaluación preliminar en el formulario de contacto o escribe a orientacion@nexoreclamaciones.co.']
    ]
  },
  '/que-reclamamos': { title: 'Qué reclamamos | NEXO Reclamaciones', description: 'Categorías de daños por terceros que NEXO Reclamaciones puede orientar.', h1: 'Qué reclamamos', intro: 'Conoce las principales categorías de daños y situaciones que pueden estructurarse como una reclamación administrativa.', sections: [['Vehículos y motocicletas', 'Daños materiales por colisiones, impactos, maniobras u objetos atribuibles a un tercero.'], ['Propiedades', 'Daños a inmuebles, locales, cerramientos, elementos constructivos o bienes vinculados a una propiedad.'], ['Negocios', 'Afectaciones documentables a comercios, operaciones o activos empresariales causadas por terceros.'], ['Lesiones', 'Orientación inicial sobre organización de información y derivación profesional cuando corresponda.']] },
  '/servicios': { title: 'Servicios | NEXO Reclamaciones', description: 'Servicios de orientación y acompañamiento administrativo de NEXO Reclamaciones.', h1: 'Servicios de NEXO Reclamaciones', intro: 'Dos niveles de atención para pasar de la incertidumbre a una ruta documentada.', sections: [['Orientación Inicial', 'Sesión de evaluación preliminar, hoja de ruta y checklist de evidencias. Tarifa de referencia: COP $70.000.'], ['Acompañamiento y Gestión', 'Organización documental y acompañamiento administrativo según un alcance formalizado por escrito.']] },
  '/servicios/orientacion': { title: 'Orientación Inicial | NEXO Reclamaciones', description: 'Orientación Inicial de NEXO Reclamaciones: evaluación preliminar, hoja de ruta y checklist.', h1: 'Orientación Inicial', intro: 'Una revisión estructurada para entender la viabilidad documental de tu caso y saber qué hacer después.', sections: [['Incluye', 'Evaluación preliminar, identificación de vacíos de información, checklist y hoja de ruta.'], ['Tarifa', 'La tarifa de referencia informada es COP $70.000. La contratación y alcance se confirman por escrito.']] },
  '/servicios/acompanamiento': { title: 'Acompañamiento y Gestión | NEXO Reclamaciones', description: 'Acompañamiento administrativo y organización documental para reclamaciones.', h1: 'Acompañamiento y Gestión', intro: 'Acompañamiento administrativo para organizar la reclamación y sus soportes dentro del alcance contratado.', sections: [['Alcance', 'Incluye estructuración cronológica, organización de soportes y seguimiento administrativo. No incluye representación judicial ni actuaciones reservadas a abogados.']] },
  '/como-funciona': { title: 'Cómo funciona | NEXO Reclamaciones', description: 'Proceso de NEXO Reclamaciones para ordenar evidencias y estructurar una reclamación.', h1: 'Cómo funciona', intro: 'El método NEXO convierte un caso disperso en una ruta documentada y verificable.', sections: [['Proceso', 'Recepción del contexto, clasificación del caso, revisión de evidencias, organización cronológica, definición de ruta, gestión administrativa y seguimiento.']] },
  '/guias': { title: 'Guías y recursos | NEXO Reclamaciones', description: 'Guías educativas de NEXO Reclamaciones sobre evidencias, aseguradoras y reclamaciones.', h1: 'Guías y recursos', intro: 'Material educativo para comprender qué información reunir y cómo ordenar un caso.', sections: [['Guías disponibles', 'Qué hacer después de un daño por tercero; cómo organizar evidencias y cronología; cómo entender una respuesta u oferta aseguradora.']] },
  '/preguntas-frecuentes': { title: 'Preguntas frecuentes | NEXO Reclamaciones', description: 'Respuestas sobre alcance, tarifas, documentos y límites del servicio NEXO.', h1: 'Preguntas frecuentes', intro: 'Respuestas directas sobre servicios, documentos, tarifas, privacidad y límites.', sections: [['Alcance', 'NEXO orienta y acompaña administrativamente; no garantiza resultados ni sustituye la representación legal reservada.']] },
  '/sobre-nosotros': { title: 'Sobre NEXO Reclamaciones', description: 'Quiénes somos: orientación técnica, orden documental y acompañamiento administrativo en reclamaciones por daños causados por terceros.', h1: 'Sobre NEXO Reclamaciones', intro: 'Orientación técnica, orden documental y acompañamiento administrativo para estructurar reclamaciones por daños causados por terceros en Colombia.', sections: [['Qué hacemos', 'Ayudamos a comprender el caso, ordenar la evidencia disponible y definir una ruta clara de reclamación.'], ['Qué no somos', 'No somos una compañía aseguradora, no garantizamos indemnizaciones y derivamos a abogados las actuaciones reservadas por ley.'], ['Cómo trabajamos', 'Aplicamos minimización de datos, formalizamos el alcance por escrito y documentamos cada etapa del proceso.']] },
  '/contacto': { title: 'Contacto y evaluación | NEXO Reclamaciones', description: 'Solicita orientación y evaluación preliminar de tu caso con NEXO Reclamaciones.', h1: 'Contacto y evaluación preliminar', intro: 'Cuéntanos el contexto general de tu caso y te indicaremos la siguiente ruta.', sections: [['Canal de contacto', 'Correo: orientacion@nexoreclamaciones.co. También puedes completar el formulario de evaluación preliminar.']] },
  '/politica-de-privacidad': { title: 'Política de privacidad | NEXO Reclamaciones', description: 'Política de privacidad y minimización de datos de NEXO Reclamaciones.', h1: 'Política de privacidad', intro: 'NEXO aplica minimización de datos y limita la información solicitada durante el contacto inicial.', sections: [['Datos iniciales', 'El formulario solicita contexto y datos básicos. No debe incluir historias clínicas, documentos de identidad ni expedientes sensibles.']] },
  '/tratamiento-de-datos': { title: 'Tratamiento de datos personales | NEXO Reclamaciones', description: 'Política de tratamiento de datos personales de NEXO Reclamaciones.', h1: 'Tratamiento de datos personales', intro: 'Información sobre finalidades, derechos del titular y conservación de datos conforme al marco colombiano.', sections: [['Derechos', 'Puedes conocer, actualizar, rectificar o solicitar la supresión de tus datos escribiendo a orientacion@nexoreclamaciones.co.']] },
  '/terminos-y-condiciones': { title: 'Términos y condiciones | NEXO Reclamaciones', description: 'Términos, alcance y límites del servicio de NEXO Reclamaciones.', h1: 'Términos y condiciones', intro: 'NEXO presta orientación técnica, estructuración documental y acompañamiento administrativo.', sections: [['Límites', 'NEXO no es una aseguradora, no garantiza indemnizaciones y deriva a abogados las actuaciones reservadas por ley.']] }
};

const dynamicPages = {
  '/que-reclamamos/vehiculos': ['Vehículos y motocicletas', 'Daños materiales por colisiones, impactos, maniobras u objetos atribuibles a terceros.'],
  '/que-reclamamos/propiedades': ['Propiedades', 'Daños materiales a inmuebles, locales o bienes vinculados a una propiedad.'],
  '/que-reclamamos/negocios': ['Negocios', 'Afectaciones documentables a comercios, operaciones o activos empresariales.'],
  '/que-reclamamos/lesiones': ['Lesiones', 'Organización inicial de información y derivación profesional cuando corresponda.'],
  '/que-reclamamos/otros': ['Otros daños', 'Situaciones causadas por terceros que requieren una evaluación contextual.'],
  '/guias/que-hacer-despues-de-dano-por-tercero': ['Qué hacer después de un daño por tercero', 'Pasos iniciales para conservar información, evidencias y datos del tercero responsable.'],
  '/guias/como-organizar-evidencias-y-cronologia': ['Cómo organizar evidencias y cronología', 'Método para ordenar fotografías, comunicaciones, cotizaciones y fechas.'],
  '/guias/como-entender-respuesta-u-oferta-aseguradora': ['Cómo entender una respuesta u oferta aseguradora', 'Puntos que conviene revisar antes de aceptar o responder una comunicación.']
};

export const publicRoutes = [...Object.keys(basePages), ...Object.keys(dynamicPages)];

export function getAgentPage(pathname) {
  if (basePages[pathname]) return basePages[pathname];
  if (dynamicPages[pathname]) {
    const [h1, intro] = dynamicPages[pathname];
    return { title: `${h1} | NEXO Reclamaciones`, description: intro, h1, intro, sections: [['Orientación', intro]] };
  }
  return null;
}

export function renderAgentHtml(page) {
  const navigation = links.map(([href, label]) => `<a href="${href}">${escapeHtml(label)}</a>`).join(' · ');
  const sections = page.sections.map(([heading, body]) => `<section><h2>${escapeHtml(heading)}</h2><p>${escapeHtml(body)}</p></section>`).join('');
  return `<main><h1>${escapeHtml(page.h1)}</h1><p>${escapeHtml(page.intro)}</p>${sections}<nav aria-label="Navegación principal">${navigation}</nav><p>Contacto: <a href="mailto:orientacion@nexoreclamaciones.co">orientacion@nexoreclamaciones.co</a></p></main>`;
}

export function renderAgentMarkdown(pathname, page) {
  const sections = page.sections.map(([heading, body]) => `## ${heading}\n\n${body}`).join('\n\n');
  const navigation = links.map(([href, label]) => `- [${label}](${SITE_URL}${href})`).join('\n');
  return `# ${page.h1}\n\n> ${page.intro}\n\n${sections}\n\n## Navegación\n\n${navigation}\n\nContacto: [orientacion@nexoreclamaciones.co](mailto:orientacion@nexoreclamaciones.co)\n\nFuente canónica: ${SITE_URL}${pathname}`;
}

export function renderJsonLd(pathname, page) {
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Organization',
        '@id': `${SITE_URL}/#organization`,
        name: 'NEXO Reclamaciones',
        url: SITE_URL,
        description: 'Orientación técnica, organización documental y acompañamiento administrativo en reclamaciones por daños causados por terceros.',
        email: 'orientacion@nexoreclamaciones.co',
        sameAs: [GITHUB_PROFILE],
        contactPoint: { '@type': 'ContactPoint', email: 'orientacion@nexoreclamaciones.co', contactType: 'customer service', availableLanguage: 'Spanish' }
      },
      { '@type': 'WebSite', '@id': `${SITE_URL}/#website`, name: 'NEXO Reclamaciones', url: SITE_URL, publisher: { '@id': `${SITE_URL}/#organization` }, inLanguage: 'es-CO' },
      { '@type': 'WebPage', '@id': `${SITE_URL}${pathname}#webpage`, url: `${SITE_URL}${pathname}`, name: page.title, description: page.description, isPartOf: { '@id': `${SITE_URL}/#website` }, about: { '@id': `${SITE_URL}/#organization` }, inLanguage: 'es-CO' },
      { '@type': 'Service', name: 'Orientación Inicial', provider: { '@id': `${SITE_URL}/#organization` }, areaServed: 'CO', description: 'Evaluación preliminar, hoja de ruta y checklist documental.', offers: { '@type': 'Offer', price: '70000', priceCurrency: 'COP' } }
    ]
  };
}

export { SITE_URL, escapeHtml };
