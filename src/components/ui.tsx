import React from 'react';
import { ArrowRight, MessageSquare } from 'lucide-react';
import { buildWhatsAppUrl } from '../data/nexoData';

/** CTA único del sitio (estrategia §3). El valor está sujeto a P-05. */
export const STUDY_CTA_LABEL = 'Estudiar mi caso · $70.000';
export const STUDY_CTA_SHORT = 'Estudiar mi caso';
export const GENERAL_WHATSAPP_MESSAGE =
  'Hola, NEXO Reclamaciones. Un tercero me causó un daño y quiero saber si puedo reclamar.';

const FOCUS_RING =
  'focus-visible:outline-2 focus-visible:outline-offset-2';

/** Clases del botón secundario: borde visible, sin inversión de color al hover. */
export const SECONDARY_BUTTON_CLASSES = `inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-11 bg-white hover:bg-[#f6f6f8] text-[#111a4a] text-sm font-semibold rounded-[8px] border border-[#767a86] hover:border-[#111a4a] transition-colors text-center ${FOCUS_RING}`;

const PRIMARY_CLASSES = `nexo-cta inline-flex items-center justify-center gap-2 px-6 py-3.5 min-h-11 bg-[#111a4a] hover:bg-[#0b1236] text-white text-sm font-semibold rounded-[8px] transition-colors ${FOCUS_RING}`;
const WHATSAPP_CLASSES = `inline-flex items-center justify-center gap-2 px-5 py-3.5 min-h-11 bg-white hover:bg-[#f6f6f8] text-[#111a4a] text-sm font-semibold rounded-[8px] border border-[#e3e4e8] transition-colors ${FOCUS_RING}`;

interface AppLinkProps extends React.AnchorHTMLAttributes<HTMLAnchorElement> {
  to: string;
  onNavigate: (path: string) => void;
}

/** Enlace interno real (<a href>) que navega sin recargar. */
export const AppLink: React.FC<AppLinkProps> = ({ to, onNavigate, onClick, children, ...rest }) => (
  <a
    href={to}
    onClick={(e) => {
      onClick?.(e);
      if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
      e.preventDefault();
      onNavigate(to);
    }}
    {...rest}
  >
    {children}
  </a>
);

interface PrimaryCtaProps {
  onClick?: () => void;
  href?: string;
  label?: string;
  className?: string;
}

/** Botón primario "Estudiar mi caso · $70.000". Con href actúa como ancla (p. ej. #estudiar-caso). */
export const PrimaryCta: React.FC<PrimaryCtaProps> = ({ onClick, href, label = STUDY_CTA_LABEL, className = '' }) => {
  const content = (
    <>
      <span>{label}</span>
      <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
    </>
  );
  if (href) {
    return (
      <a href={href} onClick={onClick} className={`${PRIMARY_CLASSES} ${className}`}>
        {content}
      </a>
    );
  }
  return (
    <button type="button" onClick={onClick} className={`${PRIMARY_CLASSES} ${className}`}>
      {content}
    </button>
  );
};

export const WhatsAppCta: React.FC<{ message?: string; label?: string; className?: string }> = ({
  message = GENERAL_WHATSAPP_MESSAGE,
  label = 'Escribir por WhatsApp',
  className = ''
}) => (
  <a
    href={buildWhatsAppUrl(message)}
    target="_blank"
    rel="noopener noreferrer"
    className={`${WHATSAPP_CLASSES} ${className}`}
  >
    <MessageSquare className="w-4 h-4 text-[#167e6c] shrink-0" aria-hidden="true" />
    <span>{label}</span>
    <span className="sr-only">(se abre en una pestaña nueva)</span>
  </a>
);

export const Eyebrow: React.FC<{ children: React.ReactNode; tone?: 'blue' | 'teal' | 'light' }> = ({
  children,
  tone = 'blue'
}) => (
  <p
    className={`text-xs font-semibold tracking-normal ${
      tone === 'light' ? 'text-[#94efb7]' : tone === 'teal' ? 'text-[#167e6c]' : 'text-[#1e4199]'
    }`}
  >
    {children}
  </p>
);

export const LimitsNote: React.FC<{ className?: string }> = ({ className = '' }) => (
  <p className={`text-xs text-[#5c606b] leading-relaxed ${className}`}>
    NEXO no es una aseguradora ni una firma de abogados. No garantizamos indemnizaciones, montos ni
    plazos, y derivamos a abogados lo que la ley les reserva.
  </p>
);
