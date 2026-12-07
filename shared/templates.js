// Message templates for staff to send to clients. Rendered on the server so only fixed texts can be emailed.
// None of them asks for ID documents or medical records, and none promises a result.

export const SETTING_KEYS = {
  study_price: 'Precio del estudio inicial (COP)',
  bank_name: 'Banco',
  account_type: 'Tipo de cuenta (ahorros o corriente)',
  account_number: 'Número de cuenta',
  account_holder: 'Titular de la cuenta',
  holder_id: 'NIT o cédula del titular',
  payment_note: 'Indicación adicional de pago (opcional)'
};

export const DEFAULT_STUDY_PRICE = 70000;

export const TEMPLATES = {
  primer_contacto: 'Primer contacto',
  datos_pago: 'Datos para pagar el estudio',
  link_pago: 'Link de pago (Mercado Pago)',
  confirmar_cita: 'Confirmar la cita',
  pedir_documentos: 'Pedir documentos pendientes',
  aviso_avance: 'Aviso de avance'
};

const money = (value) => `$${Number(value).toLocaleString('es-CO')}`;

/** ctx: { firstName, referenceCode, settings, appointmentText, missingDocuments: string[] } */
export function renderTemplate(id, ctx) {
  const hi = `Hola ${ctx.firstName},`;
  const sign = ['', 'Equipo NEXO Reclamaciones', 'gerencia@nexoreclamaciones.com'];
  const legal = 'NEXO no es una aseguradora ni una firma de abogados y no garantiza indemnizaciones.';
  const price = money(ctx.settings.study_price || 70000);

  switch (id) {
    case 'primer_contacto':
      return {
        subject: `Recibimos tu solicitud (${ctx.referenceCode}) · NEXO Reclamaciones`,
        body: [hi, '', `Recibimos tu solicitud ${ctx.referenceCode}. Queremos entender tu caso y explicarte cómo es el estudio inicial de 45 minutos.`, 'Respóndenos por este medio y te decimos el siguiente paso.', ...sign, '', legal].join('\n')
      };
    case 'datos_pago': {
      const s = ctx.settings;
      return {
        subject: `Datos para pagar tu estudio inicial (${ctx.referenceCode})`,
        body: [
          hi,
          '',
          `El estudio inicial de 45 minutos cuesta ${price}. Puedes pagarlo por transferencia a:`,
          '',
          `Banco: ${s.bank_name}`,
          `Tipo de cuenta: ${s.account_type}`,
          `Número: ${s.account_number}`,
          `Titular: ${s.account_holder}${s.holder_id ? ` (${s.holder_id})` : ''}`,
          '',
          `En la transferencia escribe tu código ${ctx.referenceCode}. ${s.payment_note || ''}`.trim(),
          'Cuando pagues, envíanos el comprobante por este medio. Al confirmar el pago agendamos tu sesión.',
          ...sign,
          '',
          legal
        ].join('\n')
      };
    }
    case 'link_pago':
      return {
        subject: `Link para pagar tu estudio inicial (${ctx.referenceCode})`,
        body: [
          hi,
          '',
          `Puedes pagar tu estudio inicial de 45 minutos (${price}) con tarjeta, PSE o Nequi en este enlace seguro de Mercado Pago:`,
          ctx.paymentUrl,
          '',
          'El enlace vence en 7 días. Al confirmarse el pago, agendamos tu sesión. No necesitas enviarnos comprobante.',
          ...sign,
          '',
          legal
        ].join('\n')
      };
    case 'confirmar_cita':
      return {
        subject: `Tu estudio inicial está agendado (${ctx.referenceCode})`,
        body: [hi, '', `Confirmamos tu estudio inicial: ${String(ctx.appointmentText).replace(/\.$/, '')}.`, 'Será una sesión virtual de 45 minutos. Ten a la mano las fotos, cotizaciones y documentos del caso que ya tengas.', 'No envíes cédulas ni historias clínicas por correo o WhatsApp: si las necesitamos, te indicamos un canal seguro.', ...sign, '', legal].join('\n')
      };
    case 'pedir_documentos':
      return {
        subject: `Documentos pendientes de tu caso (${ctx.referenceCode})`,
        body: [
          hi,
          '',
          'Para avanzar con tu caso nos faltan estos soportes:',
          ...(ctx.missingDocuments.length ? ctx.missingDocuments.map((d) => `- ${d}`) : ['- (ninguno por ahora)']),
          '',
          'Envía solo fotos, cotizaciones o informes. No envíes cédulas ni historias clínicas por este medio; si hace falta, te damos un canal seguro.',
          ...sign,
          '',
          legal
        ].join('\n')
      };
    case 'aviso_avance':
      return {
        subject: `Novedades de tu caso (${ctx.referenceCode})`,
        body: [hi, '', `Te escribimos con una novedad de tu caso ${ctx.referenceCode}: [escribe aquí la novedad].`, 'Si tienes dudas, respóndenos por este medio.', ...sign, '', legal].join('\n')
      };
    default:
      return null;
  }
}

export const REQUIRES_BANK_DATA = ['datos_pago'];
export const BANK_FIELDS = ['bank_name', 'account_type', 'account_number', 'account_holder'];
