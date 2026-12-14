import React, { useEffect, useId, useRef, useState } from 'react';
import { validateIntake } from '../../shared/intake.js';
import {
  CheckCircle2,
  ArrowRight,
  ArrowLeft,
  ShieldCheck,
  MessageSquare,
  Send,
  AlertCircle,
  Copy,
  Check
} from 'lucide-react';
import {
  DAMAGE_CATEGORIES,
  IntakeDraft,
  IntakeSubmission,
  buildWhatsAppUrl
} from '../data/nexoData';

const SUBMIT_ERROR =
  'No pudimos enviar tu caso. Revisa tu conexión e inténtalo de nuevo, o escríbenos por WhatsApp.';

const STEP2_FIELDS = ['fullName', 'phone', 'city', 'briefDescription', 'incidentDate'];

const CHANNEL_LABELS: Record<IntakeDraft['preferredChannel'], string> = {
  whatsapp: 'WhatsApp',
  llamada: 'llamada',
  correo: 'correo'
};

/** Fecha legible en español de Colombia (p. ej. "6 de diciembre de 2026, 3:45 p. m."). */
export function formatSubmittedAt(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat('es-CO', {
    dateStyle: 'long',
    timeStyle: 'short',
    timeZone: 'America/Bogota'
  }).format(date);
}

interface IntakeWizardProps {
  draft: IntakeDraft;
  onUpdateDraft: (partial: Partial<IntakeDraft>) => void;
  onSubmitIntake: (submission: IntakeSubmission) => void;
  onNavigate: (path: string) => void;
  compact?: boolean;
}

export const IntakeWizard: React.FC<IntakeWizardProps> = ({
  draft,
  onUpdateDraft,
  onSubmitIntake,
  onNavigate,
  compact = false
}) => {
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [lastSubmitted, setLastSubmitted] = useState<IntakeSubmission | null>(null);
  const [copiedCode, setCopiedCode] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [honeypot, setHoneypot] = useState('');
  const uid = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const stepHeadingRef = useRef<HTMLHeadingElement>(null);
  const successHeadingRef = useRef<HTMLHeadingElement>(null);
  const isFirstRender = useRef(true);

  // Al cambiar de paso, mover el foco al título del paso (no en la carga inicial).
  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    stepHeadingRef.current?.focus();
  }, [draft.step]);

  useEffect(() => {
    if (lastSubmitted) successHeadingRef.current?.focus();
  }, [lastSubmitted]);

  const focusFirstInvalid = () => {
    requestAnimationFrame(() => {
      const el = rootRef.current?.querySelector<HTMLElement>('[aria-invalid="true"], [role="alert"]');
      el?.focus();
    });
  };

  const validateStep1 = (): boolean => {
    const newErrors: Record<string, string> = {};
    if (!draft.category) {
      newErrors.category = 'Elige el tipo de daño para continuar.';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const validateStep2 = (): boolean => {
    const newErrors: Record<string, string> = {};
    if (!draft.fullName.trim() || draft.fullName.trim().length < 3) {
      newErrors.fullName = 'Escribe tu nombre completo.';
    }
    const phoneDigits = draft.phone.replace(/\D/g, '');
    if (phoneDigits.length < 7 || phoneDigits.length > 15) {
      newErrors.phone = 'Escribe un celular válido (ej. 300 123 4567).';
    }
    if (!draft.city.trim()) {
      newErrors.city = 'Escribe la ciudad o municipio donde ocurrió.';
    }
    if (!draft.briefDescription.trim() || draft.briefDescription.trim().length < 15) {
      newErrors.briefDescription = 'Cuéntanos un poco más (mínimo 15 caracteres).';
    }
    const shared = validateIntake({ ...draft, privacyConsent: true, sensitiveDataConsent: true }).errors;
    for (const key of STEP2_FIELDS) {
      if (shared[key] && !newErrors[key]) newErrors[key] = shared[key];
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const validateStep3 = (): boolean => {
    const newErrors: Record<string, string> = {};
    if (!draft.privacyConsent) {
      newErrors.privacyConsent =
        'Para enviar tu caso, necesitamos tu autorización de tratamiento de datos.';
    }
    if (draft.category === 'lesiones' && !draft.sensitiveDataConsent) {
      newErrors.sensitiveDataConsent =
        'En casos de lesiones necesitamos tu autorización expresa para tratar datos de salud.';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleNext = () => {
    if (draft.step === 1) {
      if (validateStep1()) onUpdateDraft({ step: 2 });
      else focusFirstInvalid();
    } else if (draft.step === 2) {
      if (validateStep2()) onUpdateDraft({ step: 3 });
      else focusFirstInvalid();
    }
  };

  const handleBack = () => {
    setErrors({});
    if (draft.step === 2) onUpdateDraft({ step: 1 });
    if (draft.step === 3) onUpdateDraft({ step: 2 });
  };

  const handleFinalSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateStep3()) {
      focusFirstInvalid();
      return;
    }

    setIsSubmitting(true);
    setSubmitError('');
    try {
      const response = await fetch('/api/intake', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...draft, website: honeypot, consentChannel: 'web' })
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) {
        if (result.errors) setErrors(result.errors);
        throw new Error(result.message || SUBMIT_ERROR);
      }

      const referenceCode = result.referenceCode as string;
    const selectedCategoryObj = DAMAGE_CATEGORIES.find((c) => c.id === draft.category);
    const categoryTitle = selectedCategoryObj ? selectedCategoryObj.shortTitle : 'Revisión general';

    const serviceText =
      draft.serviceInterest === 'acompanamiento'
        ? 'Acompañamiento'
        : draft.serviceInterest === 'por_definir'
        ? 'Por definir'
        : 'Estudio inicial ($70.000)';

    const whatsappSummary = [
      'Hola, NEXO Reclamaciones. Acabo de enviar mi caso por la web.',
      `• Código: ${referenceCode}`,
      `• Tipo de daño: ${categoryTitle}`,
      `• Ciudad: ${draft.city}`,
      `• Servicio: ${serviceText}`,
      `• Resumen: ${draft.briefDescription}`
    ].join('\n');

    const submission: IntakeSubmission = {
      ...draft,
      referenceCode,
      createdAt: result.createdAt || new Date().toISOString(),
      whatsappUrl: buildWhatsAppUrl(whatsappSummary)
    };

    onSubmitIntake(submission);
    setLastSubmitted(submission);
    } catch (error) {
      setSubmitError(error instanceof Error && error.message !== 'Failed to fetch' ? error.message : SUBMIT_ERROR);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCopyCode = (code: string) => {
    navigator.clipboard?.writeText(code);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2000);
  };

  const handleResetNew = () => {
    setLastSubmitted(null);
    onUpdateDraft({
      step: 1,
      category: '',
      briefDescription: '',
      incidentDate: '',
      incidentType: '',
      insurerName: '',
      privacyConsent: false
    });
  };

  if (lastSubmitted) {
    const categoryName =
      DAMAGE_CATEGORIES.find((c) => c.id === lastSubmitted.category)?.title || 'Revisión general';

    return (
      <div ref={rootRef} className="bg-white border border-[#e3e4e8] rounded-[8px] p-6 md:p-8 shadow-[var(--shadow-card)]">
        <div className="flex items-start gap-4 pb-6 border-b border-[#e3e4e8]">
          <div className="w-11 h-11 rounded-[8px] bg-[#16845B]/10 text-[#16845B] flex items-center justify-center shrink-0">
            <CheckCircle2 className="w-6 h-6" aria-hidden="true" />
          </div>
          <div>
            <h3
              ref={successHeadingRef}
              tabIndex={-1}
              className="text-xl md:text-2xl font-bold text-[#111a4a] focus:outline-none"
            >
              Recibimos tu caso
            </h3>
            <p className="text-sm text-[#5c606b] mt-1">
              Enviado el {formatSubmittedAt(lastSubmitted.createdAt)}. Te contactaremos por{' '}
              {CHANNEL_LABELS[lastSubmitted.preferredChannel]} para agendar tu estudio inicial de 45
              minutos.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 my-6 bg-[#f6f6f8] p-5 rounded-[8px] border border-[#e3e4e8]">
          <div>
            <span className="text-xs text-[#5c606b] block">Código de referencia</span>
            <div className="flex items-center gap-2 mt-1">
              <span className="text-base font-bold text-[#111a4a] tabular-nums">
                {lastSubmitted.referenceCode}
              </span>
              <button
                type="button"
                onClick={() => handleCopyCode(lastSubmitted.referenceCode)}
                className="text-xs text-[#1e4199] hover:underline inline-flex items-center gap-1 min-h-11 px-2 cursor-pointer rounded-[8px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#111a4a]"
                aria-label={copiedCode ? 'Código copiado' : 'Copiar código'}
              >
                {copiedCode ? <Check className="w-3.5 h-3.5" aria-hidden="true" /> : <Copy className="w-3.5 h-3.5" aria-hidden="true" />}
                <span>{copiedCode ? 'Copiado' : 'Copiar'}</span>
              </button>
            </div>
          </div>
          <div>
            <span className="text-xs text-[#5c606b] block">Tipo de daño y ciudad</span>
            <span className="text-sm font-semibold text-[#111a4a] mt-1 block">
              {categoryName} · {lastSubmitted.city}
            </span>
          </div>
          <div className="md:col-span-2">
            <span className="text-xs text-[#5c606b] block">Tu resumen</span>
            <p className="text-sm text-[#111a4a] mt-1 line-clamp-3">{lastSubmitted.briefDescription}</p>
          </div>
        </div>

        <div className="space-y-3 mb-6">
          <h4 className="text-sm font-bold text-[#111a4a]">Qué pasa ahora</h4>
          <ol className="space-y-2.5">
            {[
              'Te escribimos para confirmar los datos de tu caso.',
              'Pagas el estudio ($70.000) por transferencia y agendamos la sesión.',
              'Hacemos la sesión virtual de 45 minutos con tus pruebas.',
              'Mientras tanto, reúne fotos, videos, cotizaciones y datos del responsable.'
            ].map((item, i) => (
              <li key={item} className="flex items-start gap-3 text-sm text-[#111a4a]">
                <span className="w-6 h-6 rounded-full bg-[#111a4a] text-white text-xs font-bold flex items-center justify-center shrink-0 tabular-nums" aria-hidden="true">
                  {i + 1}
                </span>
                <span className="pt-0.5">{item}</span>
              </li>
            ))}
          </ol>
          <button
            type="button"
            onClick={() => onNavigate('/guias/como-organizar-evidencias-y-cronologia')}
            className="text-sm font-semibold text-[#1e4199] underline min-h-11 cursor-pointer rounded-[8px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#111a4a]"
          >
            Ver cómo organizar tus pruebas
          </button>
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-4 border-t border-[#e3e4e8]">
          <a
            href={lastSubmitted.whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2.5 px-6 py-3.5 min-h-11 bg-[#16845B] hover:bg-[#126B49] text-white text-sm font-semibold rounded-[8px] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#111a4a]"
          >
            <MessageSquare className="w-4 h-4" aria-hidden="true" />
            <span>Enviar resumen por WhatsApp</span>
            <span className="sr-only">(se abre en una pestaña nueva)</span>
          </a>

          <button
            type="button"
            onClick={handleResetNew}
            className="px-4 py-3 min-h-11 text-sm font-medium text-[#111a4a] hover:bg-[#f6f6f8] border border-[#8b8f9b] rounded-[8px] transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#111a4a]"
          >
            Registrar otro caso
          </button>
        </div>
      </div>
    );
  }

  const fieldError = (name: string) =>
    errors[name] ? (
      <span id={`${uid}-${name}-error`} className="text-xs text-[#B3261E] mt-1 block">
        {errors[name]}
      </span>
    ) : null;

  const fieldA11y = (name: string) => ({
    id: `${uid}-${name}`,
    'aria-invalid': errors[name] ? true : undefined,
    'aria-describedby': errors[name] ? `${uid}-${name}-error` : undefined
  });

  const inputClass =
    'w-full px-3.5 py-2.5 min-h-11 text-base sm:text-sm text-[#111a4a] bg-white border border-[#767a86] rounded-[8px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#111a4a] focus:border-[#111a4a] aria-[invalid=true]:border-[#B3261E]';
  const labelClass = 'block text-sm font-semibold text-[#111a4a] mb-1.5';
  const stepTitleClass = 'text-lg md:text-xl font-bold text-[#111a4a] focus:outline-none';

  const optionGroup = (
    legend: string,
    name: 'preferredChannel' | 'preferredSchedule',
    options: { id: string; label: string }[]
  ) => (
    <fieldset>
      <legend id={`${uid}-${name}-legend`} className={labelClass}>{legend}</legend>
      <div role="radiogroup" aria-labelledby={`${uid}-${name}-legend`} className="grid grid-cols-1 min-[420px]:grid-cols-3 gap-2">
        {options.map((opt) => {
          const checked = draft[name] === opt.id;
          return (
            <label
              key={opt.id}
              className={`flex items-center justify-center min-h-11 px-2 text-sm font-semibold rounded-[8px] border cursor-pointer transition-colors has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-[#111a4a] ${
                checked ? 'border-[#111a4a] bg-[#111a4a]/10 text-[#111a4a]' : 'border-[#8b8f9b] bg-white text-[#3b3e47]'
              }`}
            >
              <input
                type="radio"
                name={`${uid}-${name}`}
                value={opt.id}
                checked={checked}
                onChange={() => onUpdateDraft({ [name]: opt.id } as Partial<IntakeDraft>)}
                className="sr-only"
              />
              {opt.label}
            </label>
          );
        })}
      </div>
    </fieldset>
  );

  return (
    <div ref={rootRef} className={`bg-white border border-[#e3e4e8] rounded-[8px] ${compact ? 'p-5 md:p-6' : 'p-6 md:p-8'} shadow-[var(--shadow-card)]`}>
      {/* Indicador de 3 pasos */}
      <div className="pb-5 mb-6 border-b border-[#e3e4e8]">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <span className="text-xs font-bold text-[#1e4199] tracking-wide">
            CUÉNTANOS TU CASO EN 3 PASOS
          </span>
          <span className="text-xs text-[#5c606b] tabular-nums">Paso {draft.step} de 3 · unos 2 min</span>
        </div>
        <ol className="grid grid-cols-3 gap-2" aria-label="Progreso del formulario">
          {[
            { num: 1, label: 'Tipo de daño' },
            { num: 2, label: 'Qué pasó' },
            { num: 3, label: 'Contacto' }
          ].map((item) => {
            const isActive = draft.step === item.num;
            const isDone = draft.step > item.num;
            return (
              <li key={item.num}>
                <button
                  type="button"
                  onClick={() => {
                    if (item.num < draft.step) onUpdateDraft({ step: item.num as 1 | 2 | 3 });
                  }}
                  disabled={item.num > draft.step}
                  aria-current={isActive ? 'step' : undefined}
                  aria-label={`Paso ${item.num}: ${item.label}${isDone ? ' (completado)' : ''}`}
                  className={`w-full min-h-11 text-left p-2.5 rounded-[8px] border transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#111a4a] ${
                    isActive
                      ? 'border-[#111a4a] bg-[#111a4a]/5 text-[#111a4a]'
                      : isDone
                      ? 'border-[#44b48b]/50 bg-[#f6f6f8] text-[#111a4a] cursor-pointer'
                      : 'border-[#8b8f9b] bg-white text-[#5c606b] cursor-not-allowed'
                  }`}
                >
                  <span className="flex items-center justify-between gap-1">
                    <span className="text-xs font-semibold truncate" aria-hidden="true">
                      {item.num}
                      <span className="hidden sm:inline">. {item.label}</span>
                    </span>
                    {isDone && <CheckCircle2 className="w-3.5 h-3.5 text-[#167e6c] shrink-0" role="img" aria-label="completado" />}
                  </span>
                </button>
              </li>
            );
          })}
        </ol>
      </div>

      <form onSubmit={handleFinalSubmit} noValidate>
        {/* PASO 1 */}
        {draft.step === 1 && (
          <fieldset className="space-y-5">
            <legend className="mb-4">
              <h3 id={`${uid}-step1-title`} ref={stepHeadingRef} tabIndex={-1} className={stepTitleClass}>
                ¿Qué tipo de daño quieres que revisemos?
              </h3>
              <span className="block text-sm text-[#5c606b] mt-1">
                Elige la opción que mejor describe lo que causó el tercero.
              </span>
            </legend>

            <div role="radiogroup" aria-labelledby={`${uid}-step1-title`} className="grid grid-cols-1 sm:grid-cols-2 gap-3" aria-describedby={errors.category ? `${uid}-category-error` : undefined}>
              {DAMAGE_CATEGORIES.map((cat) => {
                const selected = draft.category === cat.id;
                return (
                  <label
                    key={cat.id}
                    className={`block p-4 rounded-[8px] border cursor-pointer transition-colors has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-[#111a4a] ${
                      selected
                        ? 'border-[#111a4a] bg-[#111a4a]/[0.05] ring-1 ring-[#111a4a]'
                        : 'border-[#8b8f9b] hover:border-[#111a4a] bg-white'
                    }`}
                  >
                    <span className="flex items-start gap-3">
                      <input
                        type="radio"
                        name={`${uid}-category`}
                        value={cat.id}
                        checked={selected}
                        onChange={() => {
                          onUpdateDraft({ category: cat.id });
                          setErrors({});
                        }}
                        className="mt-0.5 w-4 h-4 accent-[#111a4a] shrink-0"
                      />
                      <span>
                        <span className="block text-sm font-bold text-[#111a4a]">{cat.title}</span>
                        <span className="block text-xs text-[#5c606b] mt-1 line-clamp-2">{cat.subtitle}</span>
                      </span>
                    </span>
                  </label>
                );
              })}
            </div>

            {errors.category && (
              <div id={`${uid}-category-error`} tabIndex={-1} role="alert" className="flex items-center gap-2 text-sm text-[#B3261E] bg-[#B3261E]/5 p-3 rounded-[8px] border border-[#B3261E]/20">
                <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{errors.category}</span>
              </div>
            )}

            <p className="text-xs text-[#5c606b]">
              Empezamos siempre con el estudio inicial (45 min · $70.000). Ahí decidimos contigo si
              conviene un acompañamiento.
            </p>

            <div className="flex items-center justify-end pt-4 border-t border-[#e3e4e8]">
              <button
                type="button"
                onClick={handleNext}
                className="inline-flex items-center gap-2 px-6 py-3 min-h-11 bg-[#111a4a] hover:bg-[#0b1236] text-white text-sm font-semibold rounded-[8px] transition-colors"
              >
                <span>Continuar</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </fieldset>
        )}

        {/* PASO 2 */}
        {draft.step === 2 && (
          <div className="space-y-5">
            <div>
              <h3 ref={stepHeadingRef} tabIndex={-1} className={stepTitleClass}>
                Cuéntanos qué pasó
              </h3>
              <p className="text-sm text-[#5c606b] mt-1">
                Escríbelo con tus palabras. No adjuntes cédulas ni historias clínicas aquí; si las
                necesitamos, te las pedimos después por un canal seguro.
              </p>
              <p className="text-xs text-[#5c606b] mt-2">* obligatorio</p>
            </div>

            {(() => {
              const orphan = Object.entries(errors).find(([key]) => !STEP2_FIELDS.includes(key));
              return orphan ? (
                <div role="alert" tabIndex={-1} className="flex items-center gap-2 text-sm text-[#B3261E] bg-[#B3261E]/5 p-3 rounded-[8px] border border-[#B3261E]/20">
                  <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>{orphan[1]}</span>
                </div>
              ) : null;
            })()}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor={`${uid}-fullName`} className={labelClass}>
                  Nombre completo <span aria-hidden="true">*</span>
                </label>
                <input
                  {...fieldA11y('fullName')}
                  type="text"
                  autoComplete="name"
                  required
                  value={draft.fullName}
                  onChange={(e) => onUpdateDraft({ fullName: e.target.value })}
                  placeholder="Ej. Carlos Gómez"
                  className={inputClass}
                />
                {fieldError('fullName')}
              </div>

              <div>
                <label htmlFor={`${uid}-phone`} className={labelClass}>
                  Celular o WhatsApp <span aria-hidden="true">*</span>
                </label>
                <input
                  {...fieldA11y('phone')}
                  type="tel"
                  inputMode="tel"
                  autoComplete="tel"
                  required
                  value={draft.phone}
                  onChange={(e) => onUpdateDraft({ phone: e.target.value })}
                  placeholder="Ej. 300 123 4567"
                  className={inputClass}
                />
                {fieldError('phone')}
              </div>

              <div>
                <label htmlFor={`${uid}-city`} className={labelClass}>
                  Ciudad o municipio donde ocurrió <span aria-hidden="true">*</span>
                </label>
                <input
                  {...fieldA11y('city')}
                  type="text"
                  autoComplete="address-level2"
                  required
                  value={draft.city}
                  onChange={(e) => onUpdateDraft({ city: e.target.value })}
                  placeholder="Ej. Barranquilla, Cartagena, Bogotá…"
                  className={inputClass}
                />
                {fieldError('city')}
              </div>

              <div>
                <label htmlFor={`${uid}-incidentDate`} className={labelClass}>
                  Fecha aproximada del hecho
                </label>
                <input
                  {...fieldA11y('incidentDate')}
                  type="date"
                  autoComplete="off"
                  aria-describedby={[errors.incidentDate ? `${uid}-incidentDate-error` : '', `${uid}-incidentDate-help`].filter(Boolean).join(' ')}
                  value={draft.incidentDate}
                  onChange={(e) => onUpdateDraft({ incidentDate: e.target.value })}
                  className={inputClass}
                />
                {fieldError('incidentDate')}
                <span id={`${uid}-incidentDate-help`} className="text-xs text-[#5c606b] mt-1 block">
                  Si no recuerdas el día exacto, pon una fecha aproximada.
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label htmlFor={`${uid}-knowsThirdParty`} className={labelClass}>
                  ¿Tienes datos de quien causó el daño?
                </label>
                <select
                  id={`${uid}-knowsThirdParty`}
                  value={draft.knowsThirdParty}
                  onChange={(e) => onUpdateDraft({ knowsThirdParty: e.target.value as IntakeDraft['knowsThirdParty'] })}
                  className={inputClass}
                >
                  <option value="si">Sí, tengo sus datos</option>
                  <option value="parcial">Tengo algunos (placa o empresa)</option>
                  <option value="no">No tengo sus datos</option>
                </select>
              </div>

              <div>
                <label htmlFor={`${uid}-knowsInsurer`} className={labelClass}>
                  ¿Sabes cuál es su aseguradora?
                </label>
                <select
                  id={`${uid}-knowsInsurer`}
                  value={draft.knowsInsurer}
                  onChange={(e) => onUpdateDraft({ knowsInsurer: e.target.value as IntakeDraft['knowsInsurer'] })}
                  className={inputClass}
                >
                  <option value="si">Sí, la conozco</option>
                  <option value="en_averiguacion">Sé que tiene seguro, pero no cuál</option>
                  <option value="no">No lo sé</option>
                </select>
              </div>

              <div>
                <label htmlFor={`${uid}-priorClaimStatus`} className={labelClass}>
                  ¿Ya reclamaste a la aseguradora?
                </label>
                <select
                  id={`${uid}-priorClaimStatus`}
                  value={draft.priorClaimStatus}
                  onChange={(e) => onUpdateDraft({ priorClaimStatus: e.target.value as IntakeDraft['priorClaimStatus'] })}
                  className={inputClass}
                >
                  <option value="ninguna">No, todavía no</option>
                  <option value="radicada_sin_respuesta">Sí, está en estudio o me pidieron documentos</option>
                  <option value="oferta_recibida">Sí, me hicieron una oferta y quiero revisarla</option>
                  <option value="objetada">Sí, me la negaron u objetaron</option>
                </select>
              </div>
            </div>

            <div>
              <label htmlFor={`${uid}-briefDescription`} className={labelClass}>
                ¿Qué pasó? <span aria-hidden="true">*</span>
              </label>
              <textarea
                {...fieldA11y('briefDescription')}
                aria-describedby={[errors.briefDescription ? `${uid}-briefDescription-error` : '', `${uid}-briefDescription-help`].filter(Boolean).join(' ')}
                rows={4}
                required
                value={draft.briefDescription}
                onChange={(e) => onUpdateDraft({ briefDescription: e.target.value })}
                placeholder="Ej.: Me chocaron la moto en un semáforo. Tengo fotos de los dos vehículos con placas y una cotización del taller."
                className={inputClass}
              />
              {fieldError('briefDescription')}
              <span id={`${uid}-briefDescription-help`} className="text-xs text-[#5c606b] mt-1 block">
                Cuenta qué se dañó y qué pruebas tienes. No las adjuntes aquí.
              </span>
            </div>

            <div className="flex items-center justify-between pt-4 border-t border-[#e3e4e8]">
              <button
                type="button"
                onClick={handleBack}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 min-h-11 text-sm font-medium text-[#111a4a] hover:bg-[#f6f6f8] rounded-[8px] transition-colors"
              >
                <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                <span>Volver</span>
              </button>
              <button
                type="button"
                onClick={handleNext}
                className="inline-flex items-center gap-2 px-6 py-3 min-h-11 bg-[#111a4a] hover:bg-[#0b1236] text-white text-sm font-semibold rounded-[8px] transition-colors"
              >
                <span>Continuar</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        )}

        {/* PASO 3 */}
        {draft.step === 3 && (
          <div className="space-y-5">
            <div>
              <h3 ref={stepHeadingRef} tabIndex={-1} className={stepTitleClass}>
                ¿Cómo prefieres que te contactemos?
              </h3>
              <p className="text-sm text-[#5c606b] mt-1">
                Te escribimos para revisar tu caso y agendar el estudio inicial.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {optionGroup('Canal preferido', 'preferredChannel', [
                { id: 'whatsapp', label: 'WhatsApp' },
                { id: 'llamada', label: 'Llamada' },
                { id: 'correo', label: 'Correo' }
              ])}
              {optionGroup('Horario preferido', 'preferredSchedule', [
                { id: 'manana', label: 'Mañana' },
                { id: 'tarde', label: 'Tarde' },
                { id: 'flexible', label: 'Cualquier hora' }
              ])}
            </div>

            <div>
              <label htmlFor={`${uid}-email`} className={labelClass}>
                Correo electrónico (opcional)
              </label>
              <input
                {...fieldA11y('email')}
                type="email"
                inputMode="email"
                autoComplete="email"
                value={draft.email}
                onChange={(e) => onUpdateDraft({ email: e.target.value })}
                placeholder="tucorreo@ejemplo.com"
                className={inputClass}
              />
              {fieldError('email')}
            </div>

            <div className="bg-[#f6f6f8] p-4 rounded-[8px] border border-[#e3e4e8] space-y-3">
              <div className="flex items-start gap-2.5">
                <ShieldCheck className="w-5 h-5 text-[#167e6c] shrink-0 mt-0.5" aria-hidden="true" />
                <p className="text-xs text-[#3b3e47] leading-relaxed">
                  Este formulario sirve para revisar tu caso y contactarte. No garantiza una
                  indemnización ni constituye representación legal. Los documentos solo se piden por
                  canales seguros si decides avanzar.
                </p>
              </div>

              <div className="flex items-start gap-3 pt-1">
                <input
                  {...fieldA11y('privacyConsent')}
                  type="checkbox"
                  required
                  checked={draft.privacyConsent}
                  onChange={(e) => {
                    onUpdateDraft({ privacyConsent: e.target.checked });
                    setErrors({});
                  }}
                  className="mt-0.5 w-5 h-5 accent-[#111a4a] rounded cursor-pointer shrink-0"
                />
                <label htmlFor={`${uid}-privacyConsent`} className="text-sm text-[#111a4a] leading-relaxed cursor-pointer">
                  Autorizo el tratamiento de mis datos personales según la{' '}
                  <a href="/tratamiento-de-datos" target="_blank" rel="noopener" className="text-[#1e4199] underline hover:text-[#111a4a]">
                    Política de tratamiento de datos (Ley 1581 de 2012)
                  </a>{' '}
                  y acepto los{' '}
                  <a href="/terminos-y-condiciones" target="_blank" rel="noopener" className="text-[#1e4199] underline hover:text-[#111a4a]">
                    Términos y condiciones
                  </a>
                  . <span aria-hidden="true">*</span>
                </label>
              </div>
              {fieldError('privacyConsent')}

              {draft.category === 'lesiones' && (
                <>
                  <div className="flex items-start gap-3 pt-1">
                    <input
                      {...fieldA11y('sensitiveDataConsent')}
                      type="checkbox"
                      checked={Boolean(draft.sensitiveDataConsent)}
                      onChange={(e) => {
                        onUpdateDraft({ sensitiveDataConsent: e.target.checked });
                        setErrors({});
                      }}
                      className="mt-0.5 w-5 h-5 accent-[#111a4a] rounded cursor-pointer shrink-0"
                    />
                    <label htmlFor={`${uid}-sensitiveDataConsent`} className="text-sm text-[#111a4a] leading-relaxed cursor-pointer">
                      Autorizo de forma expresa y facultativa el tratamiento de los datos de salud que incluya en
                      mi relato, solo para evaluar mi caso. Entiendo que no estoy obligado a suministrarlos. <span aria-hidden="true">*</span>
                    </label>
                  </div>
                  {fieldError('sensitiveDataConsent')}
                </>
              )}

              <div aria-hidden="true" style={{ position: 'absolute', left: '-10000px', width: 1, height: 1, overflow: 'hidden' }}>
                <label htmlFor={`${uid}-website`}>No llenar este campo</label>
                <input
                  id={`${uid}-website`}
                  type="text"
                  name="website"
                  tabIndex={-1}
                  autoComplete="off"
                  value={honeypot}
                  onChange={(e) => setHoneypot(e.target.value)}
                />
              </div>

              {submitError && (
                <div role="alert" className="flex items-center gap-2 text-sm text-[#B3261E] bg-[#B3261E]/5 p-3 rounded-[8px] border border-[#B3261E]/20">
                  <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>{submitError}</span>
                </div>
              )}
            </div>

            <div className="flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-4 border-t border-[#e3e4e8]">
              <button
                type="button"
                onClick={handleBack}
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 min-h-11 text-sm font-medium text-[#111a4a] hover:bg-[#f6f6f8] rounded-[8px] transition-colors"
              >
                <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                <span>Volver</span>
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                aria-busy={isSubmitting}
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 min-h-11 bg-[#111a4a] hover:bg-[#0b1236] disabled:opacity-70 text-white text-sm font-semibold rounded-[8px] transition-colors"
              >
                <Send className="w-4 h-4" aria-hidden="true" />
                <span>{isSubmitting ? 'Enviando…' : 'Enviar mi caso'}</span>
              </button>
            </div>
          </div>
        )}
      </form>
    </div>
  );
};
