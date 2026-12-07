// Appointment reminders by email (24 h and 2 h before). Runs on a timer; safe to run repeatedly.
import { logError } from '../security.js';
import { formatBogota } from './operations.js';

const REMINDER_SELECT = `
  SELECT a.id, a.reminder_24_sent, a.reminder_2_sent,
         DATE_FORMAT(a.starts_at, '%Y-%m-%dT%H:%i:%sZ') AS starts_iso,
         TIMESTAMPDIFF(MINUTE, UTC_TIMESTAMP(), a.starts_at) AS minutes_left,
         s.full_name, s.email, s.reference_code
  FROM case_appointments a JOIN intake_submissions s ON s.id = a.submission_id
  WHERE a.status = 'programada' AND a.starts_at > UTC_TIMESTAMP() AND a.starts_at <= (UTC_TIMESTAMP() + INTERVAL 24 HOUR)
    AND (a.reminder_24_sent = 0 OR a.reminder_2_sent = 0)`;

export async function sendDueReminders(pool, mailer) {
  if (!mailer?.sendCaseMessage) return 0;
  const [rows] = await pool.query(REMINDER_SELECT);
  let sent = 0;
  for (const row of rows) {
    const soon = row.minutes_left <= 120;
    if (soon ? row.reminder_2_sent : row.reminder_24_sent) continue;
    // Mark first: a failed email is not retried forever and never duplicates.
    await pool.execute(
      soon ? 'UPDATE case_appointments SET reminder_2_sent = 1, reminder_24_sent = 1 WHERE id = ?' : 'UPDATE case_appointments SET reminder_24_sent = 1 WHERE id = ?',
      [row.id]
    );
    if (!row.email) continue;
    try {
      await mailer.sendCaseMessage({
        to: row.email,
        subject: `Recordatorio de tu estudio inicial (${row.reference_code})`,
        text: [
          `Hola ${String(row.full_name).split(' ')[0]},`,
          '',
          `Te recordamos tu estudio inicial de 45 minutos: ${formatBogota(new Date(row.starts_iso)).replace(/\.$/, '')}.`,
          'Ten a la mano las fotos, cotizaciones y documentos del caso que ya tengas.',
          'Si necesitas cambiar la hora, respóndenos por este medio.',
          '',
          'Equipo NEXO Reclamaciones'
        ].join('\n')
      });
      sent += 1;
    } catch (error) {
      logError('Reminder email failed', error);
    }
  }
  return sent;
}
