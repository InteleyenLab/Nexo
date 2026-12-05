import React, { useState } from 'react';
import {
  CheckCircle2,
  ArrowRight,
  ArrowLeft,
  ShieldCheck,
  MessageSquare,
  FileText,
  Clock,
  AlertCircle,
  Copy,
  Check
} from 'lucide-react';
import {
  CategoryId,
  DAMAGE_CATEGORIES,
  IntakeDraft,
  IntakeSubmission,
  buildWhatsAppUrl
} from '../data/nexoData';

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

  const validateStep1 = (): boolean => {
    const newErrors: Record<string, string> = {};
    if (!draft.category) {
      newErrors.category = 'Selecciona el tipo de daño o categoría de tu caso para continuar.';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const validateStep2 = (): boolean => {
    const newErrors: Record<string, string> = {};
    if (!draft.fullName.trim() || draft.fullName.trim().length < 3) {
      newErrors.fullName = 'Ingresa tu nombre completo.';
    }
    const cleanPhone = draft.phone.replace(/\s+/g, '');
    if (!cleanPhone || cleanPhone.length < 7) {
      newErrors.phone = 'Ingresa un número de teléfono o celular válido.';
    }
    if (!draft.city.trim()) {
      newErrors.city = 'Indica la ciudad o municipio donde ocurrió el hecho.';
    }
    if (!draft.briefDescription.trim() || draft.briefDescription.trim().length < 15) {
      newErrors.briefDescription = 'Describe brevemente qué ocurrió (mínimo 15 caracteres).';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const validateStep3 = (): boolean => {
    const newErrors: Record<string, string> = {};
    if (!draft.privacyConsent) {
      newErrors.privacyConsent =
        'Debes autorizar el tratamiento de tus datos básicos conforme a la política de privacidad para enviar la evaluación.';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleNext = () => {
    if (draft.step === 1 && validateStep1()) {
      onUpdateDraft({ step: 2 });
    } else if (draft.step === 2 && validateStep2()) {
      onUpdateDraft({ step: 3 });
    }
  };

  const handleBack = () => {
    setErrors({});
    if (draft.step === 2) onUpdateDraft({ step: 1 });
    if (draft.step === 3) onUpdateDraft({ step: 2 });
  };

  const handleFinalSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateStep3()) return;

    setIsSubmitting(true);
    setSubmitError('');
    try {
      const response = await fetch('/api/intake', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(draft)
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) {
        if (result.errors) setErrors(result.errors);
        throw new Error(result.message || 'No fue posible registrar la solicitud.');
      }

      const referenceCode = result.referenceCode as string;
    const selectedCategoryObj = DAMAGE_CATEGORIES.find((c) => c.id === draft.category);
    const categoryTitle = selectedCategoryObj ? selectedCategoryObj.shortTitle : 'Caso General';

    const serviceText =
      draft.serviceInterest === 'orientacion'
        ? 'Orientación Inicial ($70.000 COP)'
        : draft.serviceInterest === 'acompanamiento'
        ? 'Acompañamiento y Gestión'
        : 'Por definir tras evaluación';

    const whatsappSummary = [
      `Hola NEXO Reclamaciones, acabo de registrar mi caso para evaluación preliminar.`,
      `• Radicado Web: ${referenceCode}`,
      `• Categoría: ${categoryTitle}`,
      `• Servicio de interés: ${serviceText}`,
      `• Nombre: ${draft.fullName}`,
      `• Ciudad: ${draft.city}`,
      `• Fecha aprox. del hecho: ${draft.incidentDate || 'Por confirmar'}`,
      `• ¿Conoce tercero/aseguradora?: Tercero (${draft.knowsThirdParty}) / Aseguradora (${draft.knowsInsurer}${
        draft.insurerName ? ` - ${draft.insurerName}` : ''
      })`,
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
      setSubmitError(error instanceof Error ? error.message : 'No fue posible registrar la solicitud.');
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
      DAMAGE_CATEGORIES.find((c) => c.id === lastSubmitted.category)?.title || 'Evaluación general';

    return (
      <div className="bg-white border border-[#DCE4EC] rounded-[12px] p-6 md:p-8 shadow-sm">
        <div className="flex items-start gap-4 pb-6 border-b border-[#DCE4EC]">
          <div className="w-11 h-11 rounded-[10px] bg-[#16845B]/10 text-[#16845B] flex items-center justify-center shrink-0">
            <CheckCircle2 className="w-6 h-6" />
          </div>
          <div>
            <div className="text-xs font-medium text-[#16845B] flex items-center gap-2">
              <span>Ficha preliminar registrada con éxito</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">{lastSubmitted.createdAt}</span>
            </div>
            <h3 className="text-xl md:text-2xl font-bold text-[#10243A] mt-1">
              Hemos recibido la información básica de tu caso
            </h3>
            <p className="text-sm text-[#637386] mt-1">
              Tu solicitud quedó guardada en esta sesión. Puedes continuar inmediatamente por WhatsApp con el resumen estructurado para agilizar la atención.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 my-6 bg-[#F4F7FA] p-5 rounded-[10px] border border-[#DCE4EC]">
          <div>
            <span className="text-xs text-[#637386] block">Código de referencia interno</span>
            <div className="flex items-center gap-2 mt-1">
              <span className="text-base font-bold text-[#10243A] tabular-nums">
                {lastSubmitted.referenceCode}
              </span>
              <button
                type="button"
                onClick={() => handleCopyCode(lastSubmitted.referenceCode)}
                className="text-xs text-[#1769AA] hover:underline inline-flex items-center gap-1"
              >
                {copiedCode ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedCode ? 'Copiado' : 'Copiar'}</span>
              </button>
            </div>
          </div>
          <div>
            <span className="text-xs text-[#637386] block">Categoría y ubicación</span>
            <span className="text-sm font-semibold text-[#10243A] mt-1 block">
              {categoryName} · {lastSubmitted.city}
            </span>
          </div>
          <div className="md:col-span-2">
            <span className="text-xs text-[#637386] block">Resumen registrado</span>
            <p className="text-sm text-[#10243A] mt-1 line-clamp-3">{lastSubmitted.briefDescription}</p>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-2">
          <a
            href={lastSubmitted.whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2.5 px-6 py-3.5 bg-[#16845B] hover:bg-[#126B49] text-white text-sm font-semibold rounded-[10px] transition-colors whitespace-nowrap"
          >
            <MessageSquare className="w-4 h-4" />
            <span>Continuar ahora por WhatsApp con mi resumen</span>
            <ArrowRight className="w-4 h-4" />
          </a>

          <button
            type="button"
            onClick={handleResetNew}
            className="px-4 py-3 text-sm font-medium text-[#10243A] hover:bg-[#F4F7FA] border border-[#DCE4EC] rounded-[10px] transition-colors whitespace-nowrap"
          >
            Registrar otro caso
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className={`bg-white border border-[#DCE4EC] rounded-[12px] ${compact ? 'p-5 md:p-6' : 'p-6 md:p-8'} shadow-sm`}>
      {/* Indicador de 3 pasos */}
      <div className="pb-6 mb-6 border-b border-[#DCE4EC]">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <span className="text-xs font-semibold text-[#1769AA] tracking-wide">
            EVALUACIÓN PRELIMINAR EN 3 PASOS
          </span>
          <span className="text-xs text-[#637386] tabular-nums">
            Paso {draft.step} de 3 · Tiempo estimado: 2 min
          </span>
        </div>

        <div className="grid grid-cols-3 gap-2">
          {[
            { num: 1, label: '1. Tipo de daño' },
            { num: 2, label: '2. Datos del hecho' },
            { num: 3, label: '3. Contacto y privacidad' }
          ].map((item) => {
            const isActive = draft.step === item.num;
            const isDone = draft.step > item.num;
            return (
              <button
                key={item.num}
                type="button"
                onClick={() => {
                  if (item.num < draft.step) onUpdateDraft({ step: item.num as 1 | 2 | 3 });
                }}
                disabled={item.num > draft.step}
                className={`text-left p-2.5 rounded-[8px] border transition-colors ${
                  isActive
                    ? 'border-[#1769AA] bg-[#1769AA]/5 text-[#10243A]'
                    : isDone
                    ? 'border-[#16A6A1]/40 bg-[#F4F7FA] text-[#10243A] cursor-pointer'
                    : 'border-[#DCE4EC] bg-white text-[#637386] opacity-75 cursor-not-allowed'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold truncate">{item.label}</span>
                  {isDone && <CheckCircle2 className="w-3.5 h-3.5 text-[#16A6A1] shrink-0" />}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      <form onSubmit={handleFinalSubmit} noValidate>
        {/* PASO 1: Categoría de caso */}
        {draft.step === 1 && (
          <div className="space-y-6">
            <div>
              <h3 className="text-lg md:text-xl font-bold text-[#10243A]">
                ¿Qué tipo de daño o situación deseas que evaluemos?
              </h3>
              <p className="text-sm text-[#637386] mt-1">
                Selecciona la categoría que mejor describa el evento causado por el tercero.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {DAMAGE_CATEGORIES.map((cat) => {
                const selected = draft.category === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => {
                      onUpdateDraft({ category: cat.id });
                      setErrors({});
                    }}
                    className={`text-left p-4 rounded-[10px] border transition-all ${
                      selected
                        ? 'border-[#1769AA] bg-[#1769AA]/[0.04] ring-1 ring-[#1769AA]'
                        : 'border-[#DCE4EC] hover:border-[#10243A]/40 bg-white'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-bold text-[#10243A]">{cat.title}</span>
                      <span
                        className={`w-4 h-4 rounded-full border flex items-center justify-center ${
                          selected ? 'border-[#1769AA] bg-[#1769AA]' : 'border-[#DCE4EC]'
                        }`}
                      >
                        {selected && <span className="w-1.5 h-1.5 rounded-full bg-white" />}
                      </span>
                    </div>
                    <p className="text-xs text-[#637386] mt-1.5 line-clamp-2">{cat.subtitle}</p>
                  </button>
                );
              })}
            </div>

            {errors.category && (
              <div className="flex items-center gap-2 text-xs text-[#C83C45] bg-[#C83C45]/5 p-3 rounded-[8px] border border-[#C83C45]/20">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{errors.category}</span>
              </div>
            )}

            <div className="pt-2">
              <label className="block text-xs font-semibold text-[#10243A] mb-2">
                ¿En qué modalidad de servicio estás interesado inicialmente?
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                {[
                  {
                    id: 'orientacion',
                    title: 'Orientación Inicial',
                    sub: 'Tarifa ref: COP $70.000'
                  },
                  {
                    id: 'acompanamiento',
                    title: 'Acompañamiento Integral',
                    sub: 'Estructuración y gestión'
                  },
                  {
                    id: 'por_definir',
                    title: 'Aún no estoy seguro',
                    sub: 'Deseo recomendación'
                  }
                ].map((srv) => (
                  <button
                    key={srv.id}
                    type="button"
                    onClick={() =>
                      onUpdateDraft({
                        serviceInterest: srv.id as IntakeDraft['serviceInterest']
                      })
                    }
                    className={`p-3 rounded-[8px] border text-left transition-colors ${
                      draft.serviceInterest === srv.id
                        ? 'border-[#10243A] bg-[#F4F7FA] text-[#10243A]'
                        : 'border-[#DCE4EC] bg-white text-[#637386] hover:text-[#10243A]'
                    }`}
                  >
                    <div className="text-xs font-bold text-[#10243A]">{srv.title}</div>
                    <div className="text-[11px] text-[#637386] mt-0.5">{srv.sub}</div>
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center justify-end pt-4 border-t border-[#DCE4EC]">
              <button
                type="button"
                onClick={handleNext}
                className="inline-flex items-center gap-2 px-6 py-3 bg-[#1769AA] hover:bg-[#10243A] text-white text-sm font-semibold rounded-[10px] transition-colors whitespace-nowrap"
              >
                <span>Continuar al Paso 2</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* PASO 2: Datos básicos del hecho */}
        {draft.step === 2 && (
          <div className="space-y-5">
            <div>
              <h3 className="text-lg md:text-xl font-bold text-[#10243A]">
                Datos básicos del evento y contacto
              </h3>
              <p className="text-sm text-[#637386] mt-1">
                Cuéntanos qué ocurrió en tus propias palabras. No solicites ni adjuntes historias clínicas o documentos de identidad en este formulario.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#10243A] mb-1.5">
                  Nombre completo *
                </label>
                <input
                  type="text"
                  value={draft.fullName}
                  onChange={(e) => onUpdateDraft({ fullName: e.target.value })}
                  placeholder="Ej. Carlos Andrés Gómez"
                  className="w-full px-3.5 py-2.5 text-sm bg-[#F4F7FA] border border-[#DCE4EC] rounded-[8px] focus:outline-none focus:border-[#1769AA] focus:bg-white"
                />
                {errors.fullName && (
                  <span className="text-xs text-[#C83C45] mt-1 block">{errors.fullName}</span>
                )}
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#10243A] mb-1.5">
                  Teléfono / WhatsApp *
                </label>
                <input
                  type="tel"
                  value={draft.phone}
                  onChange={(e) => onUpdateDraft({ phone: e.target.value })}
                  placeholder="Ej. 300 123 4567"
                  className="w-full px-3.5 py-2.5 text-sm bg-[#F4F7FA] border border-[#DCE4EC] rounded-[8px] focus:outline-none focus:border-[#1769AA] focus:bg-white"
                />
                {errors.phone && (
                  <span className="text-xs text-[#C83C45] mt-1 block">{errors.phone}</span>
                )}
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#10243A] mb-1.5">
                  Ciudad o municipio del evento *
                </label>
                <input
                  type="text"
                  value={draft.city}
                  onChange={(e) => onUpdateDraft({ city: e.target.value })}
                  placeholder="Ej. Bogotá, Medellín, Cali..."
                  className="w-full px-3.5 py-2.5 text-sm bg-[#F4F7FA] border border-[#DCE4EC] rounded-[8px] focus:outline-none focus:border-[#1769AA] focus:bg-white"
                />
                {errors.city && (
                  <span className="text-xs text-[#C83C45] mt-1 block">{errors.city}</span>
                )}
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#10243A] mb-1.5">
                  Fecha aproximada del hecho
                </label>
                <input
                  type="date"
                  value={draft.incidentDate}
                  onChange={(e) => onUpdateDraft({ incidentDate: e.target.value })}
                  className="w-full px-3.5 py-2.5 text-sm bg-[#F4F7FA] border border-[#DCE4EC] rounded-[8px] focus:outline-none focus:border-[#1769AA] focus:bg-white"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-1">
              <div>
                <label className="block text-xs font-semibold text-[#10243A] mb-1.5">
                  ¿Conoces al tercero responsable?
                </label>
                <select
                  value={draft.knowsThirdParty}
                  onChange={(e) =>
                    onUpdateDraft({
                      knowsThirdParty: e.target.value as IntakeDraft['knowsThirdParty']
                    })
                  }
                  className="w-full px-3 py-2.5 text-sm bg-[#F4F7FA] border border-[#DCE4EC] rounded-[8px] focus:outline-none focus:border-[#1769AA] focus:bg-white"
                >
                  <option value="si">Sí, tengo sus datos</option>
                  <option value="parcial">Tengo datos parciales (placa/empresa)</option>
                  <option value="no">No tengo datos del tercero</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#10243A] mb-1.5">
                  ¿Conoces la aseguradora?
                </label>
                <select
                  value={draft.knowsInsurer}
                  onChange={(e) =>
                    onUpdateDraft({
                      knowsInsurer: e.target.value as IntakeDraft['knowsInsurer']
                    })
                  }
                  className="w-full px-3 py-2.5 text-sm bg-[#F4F7FA] border border-[#DCE4EC] rounded-[8px] focus:outline-none focus:border-[#1769AA] focus:bg-white"
                >
                  <option value="si">Sí, conozco cuál es</option>
                  <option value="en_averiguacion">Sé que tiene póliza pero no cuál</option>
                  <option value="no">No lo sé aún</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#10243A] mb-1.5">
                  ¿Ya presentaste reclamación?
                </label>
                <select
                  value={draft.priorClaimStatus}
                  onChange={(e) =>
                    onUpdateDraft({
                      priorClaimStatus: e.target.value as IntakeDraft['priorClaimStatus']
                    })
                  }
                  className="w-full px-3 py-2.5 text-sm bg-[#F4F7FA] border border-[#DCE4EC] rounded-[8px] focus:outline-none focus:border-[#1769AA] focus:bg-white"
                >
                  <option value="ninguna">No, aún no he radicado</option>
                  <option value="radicada_sin_respuesta">Sí, está en estudio / me pidieron documentos</option>
                  <option value="oferta_recibida">Sí, recibí oferta y quiero revisarla</option>
                  <option value="objetada">Sí, recibí carta de objeción/negativa</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#10243A] mb-1.5">
                Descripción breve de lo ocurrido *
              </label>
              <textarea
                rows={3}
                value={draft.briefDescription}
                onChange={(e) => onUpdateDraft({ briefDescription: e.target.value })}
                placeholder="Resume brevemente cómo ocurrió el daño, qué bienes resultaron afectados y qué evidencias (fotos, informe, cotización) tienes hasta ahora..."
                className="w-full px-3.5 py-2.5 text-sm bg-[#F4F7FA] border border-[#DCE4EC] rounded-[8px] focus:outline-none focus:border-[#1769AA] focus:bg-white"
              />
              {errors.briefDescription && (
                <span className="text-xs text-[#C83C45] mt-1 block">{errors.briefDescription}</span>
              )}
            </div>

            <div className="flex items-center justify-between pt-4 border-t border-[#DCE4EC]">
              <button
                type="button"
                onClick={handleBack}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 text-sm font-medium text-[#10243A] hover:bg-[#F4F7FA] rounded-[8px] transition-colors"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Volver</span>
              </button>

              <button
                type="button"
                onClick={handleNext}
                className="inline-flex items-center gap-2 px-6 py-3 bg-[#1769AA] hover:bg-[#10243A] text-white text-sm font-semibold rounded-[10px] transition-colors whitespace-nowrap"
              >
                <span>Continuar al Paso 3</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* PASO 3: Preferencia de contacto y consentimiento */}
        {draft.step === 3 && (
          <div className="space-y-5">
            <div>
              <h3 className="text-lg md:text-xl font-bold text-[#10243A]">
                Preferencia de contacto y protección de datos
              </h3>
              <p className="text-sm text-[#637386] mt-1">
                Indícanos cómo prefieres que te contactemos para la revisión preliminar de tu caso.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#10243A] mb-1.5">
                  Canal de contacto preferido
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { id: 'whatsapp', label: 'WhatsApp' },
                    { id: 'llamada', label: 'Llamada' },
                    { id: 'correo', label: 'Correo' }
                  ].map((ch) => (
                    <button
                      key={ch.id}
                      type="button"
                      onClick={() =>
                        onUpdateDraft({
                          preferredChannel: ch.id as IntakeDraft['preferredChannel']
                        })
                      }
                      className={`py-2.5 px-3 text-xs font-semibold rounded-[8px] border transition-colors ${
                        draft.preferredChannel === ch.id
                          ? 'border-[#1769AA] bg-[#1769AA]/10 text-[#10243A]'
                          : 'border-[#DCE4EC] bg-white text-[#637386]'
                      }`}
                    >
                      {ch.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#10243A] mb-1.5">
                  Franja horaria preferida
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { id: 'manana', label: 'Mañana' },
                    { id: 'tarde', label: 'Tarde' },
                    { id: 'flexible', label: 'Cualquier hora' }
                  ].map((sch) => (
                    <button
                      key={sch.id}
                      type="button"
                      onClick={() =>
                        onUpdateDraft({
                          preferredSchedule: sch.id as IntakeDraft['preferredSchedule']
                        })
                      }
                      className={`py-2.5 px-3 text-xs font-semibold rounded-[8px] border transition-colors ${
                        draft.preferredSchedule === sch.id
                          ? 'border-[#1769AA] bg-[#1769AA]/10 text-[#10243A]'
                          : 'border-[#DCE4EC] bg-white text-[#637386]'
                      }`}
                    >
                      {sch.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#10243A] mb-1.5">
                Correo electrónico (opcional para envío de hoja de ruta)
              </label>
              <input
                type="email"
                value={draft.email}
                onChange={(e) => onUpdateDraft({ email: e.target.value })}
                placeholder="tucorreo@ejemplo.com"
                className="w-full px-3.5 py-2.5 text-sm bg-[#F4F7FA] border border-[#DCE4EC] rounded-[8px] focus:outline-none focus:border-[#1769AA] focus:bg-white"
              />
            </div>

            {/* Aviso de minimización de datos y Ley 1581 */}
            <div className="bg-[#F4F7FA] p-4 rounded-[10px] border border-[#DCE4EC] space-y-3">
              <div className="flex items-start gap-2.5">
                <ShieldCheck className="w-5 h-5 text-[#16A6A1] shrink-0 mt-0.5" />
                <p className="text-xs text-[#637386] leading-relaxed">
                  <strong className="text-[#10243A]">Principio de minimización y transparencia:</strong> Esta evaluación inicial permite clasificar tu caso y orientarte sobre los siguientes pasos. No garantiza indemnización ni constituye mandato judicial. Los documentos de soporte solo se solicitarán por canales seguros si decides avanzar.
                </p>
              </div>

              <label className="flex items-start gap-3 cursor-pointer pt-1">
                <input
                  type="checkbox"
                  checked={draft.privacyConsent}
                  onChange={(e) => {
                    onUpdateDraft({ privacyConsent: e.target.checked });
                    setErrors({});
                  }}
                  className="mt-1 w-4 h-4 accent-[#1769AA] rounded cursor-pointer"
                />
                <span className="text-xs text-[#10243A] leading-relaxed">
                  Autorizo de manera previa, expresa e informada el tratamiento de mis datos personales conforme a la{' '}
                  <button
                    type="button"
                    onClick={() => onNavigate('/tratamiento-de-datos')}
                    className="text-[#1769AA] underline hover:text-[#10243A]"
                  >
                    Política de Tratamiento de Datos (Ley 1581)
                  </button>{' '}
                  y acepto los{' '}
                  <button
                    type="button"
                    onClick={() => onNavigate('/terminos-y-condiciones')}
                    className="text-[#1769AA] underline hover:text-[#10243A]"
                  >
                    Términos de Orientación
                  </button>
                  . *
                </span>
              </label>

              {errors.privacyConsent && (
                <div className="flex items-center gap-2 text-xs text-[#C83C45] pt-1">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{errors.privacyConsent}</span>
                </div>
              )}

              {submitError && (
                <div role="alert" className="flex items-center gap-2 text-xs text-[#C83C45] bg-[#C83C45]/5 p-3 rounded-[8px] border border-[#C83C45]/20">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{submitError}</span>
                </div>
              )}
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-4 border-t border-[#DCE4EC]">
              <button
                type="button"
                onClick={handleBack}
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 text-sm font-medium text-[#10243A] hover:bg-[#F4F7FA] rounded-[8px] transition-colors"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Volver al Paso 2</span>
              </button>

              <button
                type="submit"
                disabled={isSubmitting}
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 bg-[#1769AA] hover:bg-[#10243A] text-white text-sm font-semibold rounded-[10px] transition-colors whitespace-nowrap"
              >
                <FileText className="w-4 h-4" />
                <span>{isSubmitting ? 'Registrando solicitud…' : 'Enviar mi caso para evaluación inicial'}</span>
              </button>
            </div>
          </div>
        )}
      </form>
    </div>
  );
};

