// Single source for FAQs: rendered by React (/preguntas-frecuentes) and by the server (SSR + FAQPage JSON-LD).

/** @type {{ id: string, category: 'general'|'alcance'|'honorarios'|'documentos'|'legal', question: string, answer: string }[]} */
export const FAQS = [
  {
    id: 'faq-1',
    category: 'general',
    question: '¿Qué casos revisa NEXO Reclamaciones?',
    answer:
      'Daños causados por terceros a personas y pequeños negocios: vehículos (carros, motos y bicicletas), viviendas y propiedad horizontal, negocios, otros bienes (incluidos animales) y lesiones. El requisito es que existan pruebas del daño y un tercero identificable. Cada caso se revisa en un estudio inicial.'
  },
  {
    id: 'faq-2',
    category: 'alcance',
    question: '¿Contratar a NEXO garantiza que la aseguradora me pague?',
    answer:
      'No. Nadie puede garantizar una indemnización, un monto o un plazo. El resultado depende de los hechos, de la responsabilidad del tercero, de la póliza y de las pruebas. Lo que sí ofrecemos es método, pruebas en orden y acompañamiento.'
  },
  {
    id: 'faq-3',
    category: 'honorarios',
    question: '¿Cuánto cuesta?',
    answer:
      'El estudio inicial es una sesión virtual de 45 minutos con una tarifa de $70.000. Si después quieres que gestionemos tu reclamación, el acompañamiento se pacta por escrito en un contrato digital antes de empezar. En casos de mayor cuantía (por ejemplo, más de $5 millones) los honorarios se acuerdan como un porcentaje del valor que efectivamente se reconozca; el porcentaje exacto queda definido en el contrato según la complejidad del caso.'
  },
  {
    id: 'faq-9',
    category: 'honorarios',
    question: '¿Qué pasa si pago el estudio y mi caso no es viable?',
    answer:
      'No tomamos el caso y te explicamos por qué. El análisis queda cubierto por los $70.000 y no hay cobros adicionales.'
  },
  {
    id: 'faq-4',
    category: 'legal',
    question: '¿NEXO es una firma de abogados o una aseguradora?',
    answer:
      'Ninguna de las dos. Somos un servicio de orientación técnica, organización de pruebas y acompañamiento administrativo. Cuando un caso requiere demanda, conciliación en derecho u otra actuación que la ley reserva a abogados, te lo decimos y te derivamos a un profesional habilitado.'
  },
  {
    id: 'faq-5',
    category: 'documentos',
    question: '¿Qué necesito para el estudio inicial?',
    answer:
      'No necesitas el expediente completo. Basta con contar qué pasó, la fecha y el lugar, y tener a mano las fotos, videos o mensajes que reuniste. En la sesión te decimos qué falta.'
  },
  {
    id: 'faq-10',
    category: 'documentos',
    question: '¿Qué pruebas se necesitan para que tomen mi caso?',
    answer:
      'Fotos y videos del daño de ambas partes; vista frontal, laterales y trasera; daños internos; placas visibles; cotización completa del taller (repuestos, piezas y mano de obra); en inmuebles, certificación de un maestro de obra o, en daños estructurales, de un ingeniero; en lesiones, la historia clínica (que solo recibimos por canal seguro y con tu autorización); y los soportes de los gastos que tuviste que asumir.'
  },
  {
    id: 'faq-6',
    category: 'general',
    question: 'Ya reclamé por mi cuenta y me pidieron más papeles o me negaron, ¿pueden ayudarme?',
    answer:
      'Sí. Revisamos lo que radicaste y la respuesta de la aseguradora, te explicamos qué significa y te orientamos sobre los siguientes pasos.'
  },
  {
    id: 'faq-7',
    category: 'general',
    question: 'No sé cuál es la aseguradora del responsable, ¿qué hago?',
    answer:
      'Con la placa, el nombre, la empresa o el informe de tránsito te orientamos para identificarla. Es frecuente cuando el responsable conducía un vehículo de una plataforma de transporte o de una empresa.'
  },
  {
    id: 'faq-11',
    category: 'general',
    question: '¿Atienden en Barranquilla, Cartagena y otras ciudades?',
    answer:
      'Sí. El estudio inicial es virtual, así que atendemos en toda Colombia, incluidas Bogotá, Medellín, Cali, Barranquilla y Cartagena.'
  },
  {
    id: 'faq-12',
    category: 'general',
    question: '¿Cuánto se demora una reclamación?',
    answer:
      'Depende de la aseguradora, del tipo de caso y de qué tan completas estén las pruebas. En el estudio inicial te damos un estimado para tu caso; no es un plazo garantizado.'
  },
  {
    id: 'faq-13',
    category: 'general',
    question: '¿Cómo se formaliza el servicio?',
    answer: 'Con un contrato digital que firmas en línea, con alcance, honorarios y límites por escrito.'
  },
  {
    id: 'faq-8',
    category: 'documentos',
    question: '¿Cómo protegen mi información?',
    answer:
      'Aplicamos minimización de datos conforme a la Ley 1581 de 2012: el formulario web no pide cédulas, historias clínicas ni documentos sensibles. Los soportes se reciben después, por canal seguro y con tu autorización. Puedes escribir a gerencia@nexoreclamaciones.com para consultar, corregir o suprimir tus datos.'
  }
];
