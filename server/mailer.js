import nodemailer from 'nodemailer';
import { escapeHtml } from './agentContent.js';
import { logError } from './security.js';

const CATEGORY_LABELS = {
  vehiculos: 'Vehículos, motos y bicicletas',
  propiedades: 'Viviendas y propiedad horizontal',
  negocios: 'Negocios',
  lesiones: 'Lesiones',
  otros: 'Otros daños'
};

/**
 * Builds a mailer from environment variables. Returns null when SMTP is not
 * configured, so the site keeps working (cases are still stored in the database).
 *
 * Required: SMTP_USER, SMTP_PASSWORD. Optional: SMTP_HOST (smtp.hostinger.com),
 * SMTP_PORT (465), MAIL_FROM, NOTIFICATION_EMAIL.
 */
export function createMailer(env = process.env, transportFactory = nodemailer.createTransport) {
  if (!env.SMTP_USER || !env.SMTP_PASSWORD) return null;

  const port = Number(env.SMTP_PORT || 465);
  const transport = transportFactory({
    host: env.SMTP_HOST || 'smtp.hostinger.com',
    port,
    secure: port === 465,
    auth: { user: env.SMTP_USER, pass: env.SMTP_PASSWORD }
  });
  const from = env.MAIL_FROM || `NEXO Reclamaciones <${env.SMTP_USER}>`;
  const internalTo = env.NOTIFICATION_EMAIL;

  async function safeSend(label, message) {
    try {
      await transport.sendMail({ from, ...message });
    } catch (error) {
      // Never log message content: it contains personal data.
      logError(`Mail failed: ${label}`, error);
    }
  }

  return {
    /** Alerts the team that a new case arrived. */
    async notifyTeam({ referenceCode, data }) {
      if (!internalTo) return;
      const sensitive = data.category === 'lesiones';
      const lines = [
        ['Referencia', referenceCode],
        ['Categoría', CATEGORY_LABELS[data.category] || data.category],
        ['Nombre', data.fullName],
        ['Teléfono', data.phone],
        ['Correo', data.email || 'No indicado'],
        ['Ciudad', data.city],
        ['Canal preferido', data.preferredChannel || 'No indicado'],
        ['Horario preferido', data.preferredSchedule || 'No indicado']
      ];
      if (sensitive) {
        lines.push(['Relato', 'Caso de lesiones: el relato puede contener datos de salud y no se envía por correo. Consúltalo en la base de datos.']);
      } else {
        lines.push(['Relato', data.briefDescription]);
      }
      const text = `Nuevo caso recibido por el formulario web\n\n${lines.map(([k, v]) => `${k}: ${v}`).join('\n')}\n`;
      const html = `<h2>Nuevo caso recibido por el formulario web</h2><table cellpadding="6">${lines
        .map(([k, v]) => `<tr><td><strong>${escapeHtml(k)}</strong></td><td>${escapeHtml(v)}</td></tr>`)
        .join('')}</table>`;
      await safeSend('team notification', {
        to: internalTo,
        replyTo: data.email || undefined,
        subject: `Nuevo caso ${referenceCode} · ${CATEGORY_LABELS[data.category] || data.category}`,
        text,
        html
      });
    },

    /** Invites a staff member to the internal app. */
    async sendInvite({ to, name, url }) {
      const lines = [
        `Hola ${name.split(' ')[0]},`,
        '',
        'Te invitamos a la app interna de NEXO Reclamaciones. Crea tu contraseña con este enlace (vence en 48 horas):',
        url,
        '',
        'Después configurarás la verificación en dos pasos. Si no esperabas este mensaje, ignóralo.'
      ];
      await transport.sendMail({
        from,
        to,
        subject: 'Invitación a la app interna de NEXO',
        text: lines.join('\n'),
        html: lines.map((line) => (line ? `<p>${escapeHtml(line)}</p>` : '')).join('')
      });
    },

    /** Sends a staff-written or template message to a client. Throws on failure so the caller can report it. */
    async sendCaseMessage({ to, subject, text }) {
      await transport.sendMail({
        from,
        to,
        replyTo: internalTo || undefined,
        subject,
        text,
        html: text.split('\n').map((line) => (line ? `<p>${escapeHtml(line)}</p>` : '')).join('')
      });
    },

    /** Confirms receipt to the person who sent the form (only if they gave an email). */
    async confirmToUser({ referenceCode, data }) {
      if (!data.email) return;
      const name = data.fullName.split(' ')[0];
      const text = [
        `Hola ${name},`,
        '',
        'Recibimos tu solicitud en NEXO Reclamaciones.',
        `Tu código de referencia es ${referenceCode}.`,
        '',
        'Qué sigue:',
        '1. Revisamos tu información y te contactamos por el canal que elegiste.',
        '2. Te enviamos la hora de tu estudio inicial de 45 minutos y los datos para pagar $70.000 por transferencia.',
        '3. En la sesión revisamos tus pruebas y te decimos si tu caso es viable.',
        '',
        'No envíes cédulas ni historias clínicas por este medio. Si más adelante las necesitamos, te indicaremos un canal seguro.',
        '',
        'NEXO no es una aseguradora ni una firma de abogados y no garantiza indemnizaciones.',
        'Si no hiciste esta solicitud, ignora este mensaje.'
      ].join('\n');
      const html = text
        .split('\n')
        .map((line) => (line ? `<p>${escapeHtml(line)}</p>` : ''))
        .join('');
      await safeSend('user confirmation', {
        to: data.email,
        subject: `Recibimos tu solicitud (${referenceCode}) · NEXO Reclamaciones`,
        text,
        html
      });
    }
  };
}
