import React from 'react';
import {
  ArrowRight,
  ArrowLeft,
  CheckCircle2,
  XCircle,
  FileCheck2,
  ShieldCheck,
  MessageSquare,
  Handshake
} from 'lucide-react';
import {
  SERVICES_DATA,
  buildWhatsAppUrl
} from '../data/nexoData';
import { AppLink, Eyebrow, LimitsNote, PrimaryCta, WhatsAppCta } from '../components/ui';

interface ServicesViewProps {
  selectedServiceSlug?: string;
  onNavigate: (path: string) => void;
  onSelectServiceForIntake: (serviceId: 'orientacion' | 'acompanamiento') => void;
}

export const ServicesView: React.FC<ServicesViewProps> = ({
  selectedServiceSlug,
  onNavigate,
  onSelectServiceForIntake
}) => {
  const activeService = selectedServiceSlug
    ? SERVICES_DATA.find((s) => s.slug === selectedServiceSlug)
    : undefined;

  if (activeService) {
    const otherService = SERVICES_DATA.find((s) => s.id !== activeService.id)!;

    return (
      <div className="bg-white">
        {/* Header de Servicio Individual */}
        <section className="bg-[#f6f6f8] border-b border-[#e3e4e8] py-12 md:py-16">
          <div className="max-w-[1200px] mx-auto px-4 sm:px-6 space-y-6">
            <nav aria-label="Ruta de navegación" className="flex items-center gap-2 text-xs text-[#5c606b]">
              <AppLink
                to="/servicios"
                onNavigate={onNavigate}
                className="inline-flex items-center gap-1 text-[#1e4199] font-semibold hover:underline"
              >
                <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Servicios</span>
              </AppLink>
              <span aria-hidden="true">/</span>
              <span className="text-[#111a4a] font-medium" aria-current="page">{activeService.title}</span>
            </nav>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              <div className="lg:col-span-8 space-y-4">
                <span className="text-xs font-bold text-[#1e4199] tracking-wider">
                  {activeService.code}
                </span>
                <h1 className="text-[32px] sm:text-[42px] font-semibold text-[#111a4a] leading-tight">
                  {activeService.title}
                </h1>
                <p className="text-lg text-[#111a4a] font-medium">{activeService.tagline}</p>
                <p className="text-base text-[#3b3e47] leading-relaxed">
                  {activeService.summary}
                </p>
                <LimitsNote />
              </div>

              <div className="lg:col-span-4 bg-white border border-[#e3e4e8] rounded-[8px] p-6 space-y-4">
                <div>
                  <span className="text-xs text-[#5c606b] block">
                    {activeService.id === 'orientacion' ? 'Valor · 45 minutos virtual' : 'Honorarios'}
                  </span>
                  <span className="text-2xl font-semibold text-[#111a4a] tabular-nums mt-0.5 block">
                    {activeService.priceLabel}
                  </span>
                  <span className="text-xs text-[#5c606b] mt-1 block">
                    {activeService.priceSubtext}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => onSelectServiceForIntake(activeService.id)}
                  className="w-full inline-flex items-center justify-center gap-2 px-5 py-3.5 bg-[#111a4a] hover:bg-[#0b1236] text-white text-xs sm:text-sm font-semibold rounded-[8px] transition-colors whitespace-nowrap"
                >
                  <span>{activeService.ctaLabel}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>

                <a
                  href={buildWhatsAppUrl(
                    activeService.id === 'orientacion'
                    ? 'Hola, NEXO Reclamaciones. Quiero agendar el estudio inicial de 45 minutos para revisar mi caso.'
                    : 'Hola, NEXO Reclamaciones. Quiero saber si pueden gestionar mi reclamación.'
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-[#f6f6f8] hover:bg-[#e3e4e8]/60 text-[#111a4a] text-xs font-semibold rounded-[8px] border border-[#e3e4e8] transition-colors"
                >
                  <MessageSquare className="w-3.5 h-3.5 text-[#16845B]" />
                  <span>Escribir por WhatsApp</span>
                </a>
              </div>
            </div>
          </div>
        </section>

        {/* Detalle del Servicio: Incluye, No Incluye, Entregables y Etapas */}
        <section className="py-12 md:py-16 border-b border-[#e3e4e8]">
          <div className="max-w-[1200px] mx-auto px-4 sm:px-6 space-y-12">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* Qué incluye */}
              <div className="bg-white border border-[#e3e4e8] rounded-[8px] p-6 sm:p-8 space-y-5">
                <span className="text-xs font-bold text-[#16845B] uppercase tracking-wider">
                  Incluye
                </span>
                <h2 className="text-xl sm:text-2xl font-bold text-[#111a4a]">
                  ¿Qué incluye {activeService.title}?
                </h2>
                <ul className="space-y-3.5">
                  {activeService.includes.map((inc, idx) => (
                    <li key={idx} className="flex items-start gap-3 text-sm text-[#111a4a]">
                      <CheckCircle2 className="w-4 h-4 text-[#16845B] shrink-0 mt-1" />
                      <span className="leading-relaxed">{inc}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Qué no incluye (Exclusiones) */}
              <div className="bg-[#f6f6f8] border border-[#e3e4e8] rounded-[8px] p-6 sm:p-8 space-y-5">
                <span className="text-xs font-bold text-[#B3261E] uppercase tracking-wider">
                  No incluye
                </span>
                <h2 className="text-xl sm:text-2xl font-bold text-[#111a4a]">
                  ¿Qué no incluye?
                </h2>
                <ul className="space-y-3.5">
                  {activeService.excludes.map((exc, idx) => (
                    <li key={idx} className="flex items-start gap-3 text-sm text-[#111a4a]">
                      <XCircle className="w-4 h-4 text-[#B3261E] shrink-0 mt-1" />
                      <span className="leading-relaxed">{exc}</span>
                    </li>
                  ))}
                </ul>

                <div className="pt-4 border-t border-[#e3e4e8] space-y-2">
                  <span className="text-xs font-bold text-[#111a4a] block">
                    ¿Para quién es?
                  </span>
                  <ul className="space-y-1.5">
                    {activeService.idealFor.map((item, idx) => (
                      <li key={idx} className="text-xs text-[#5c606b] flex items-start gap-2">
                        <span className="text-[#1e4199] font-bold">•</span>
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>

            {/* Entregables y Colaboración del Cliente */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              <div className="lg:col-span-7 bg-[#111a4a] text-white rounded-[8px] p-6 sm:p-8 space-y-5">
                <div className="flex items-center gap-2 text-xs font-bold text-[#167e6c] uppercase tracking-wider">
                  <FileCheck2 className="w-4 h-4" />
                  <span>Entregables</span>
                </div>
                <h2 className="text-xl sm:text-2xl font-bold text-white">
                  Qué recibes
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                  {activeService.deliverables.map((del, idx) => (
                    <div
                      key={idx}
                      className="bg-white/[0.06] border border-white/10 rounded-[8px] p-4 space-y-1.5"
                    >
                      <span className="text-xs font-bold text-[#94efb7] tabular-nums">
                        Entregable 0{idx + 1}
                      </span>
                      <p className="text-xs sm:text-sm text-white/90 leading-relaxed">{del}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="lg:col-span-5 bg-white border border-[#e3e4e8] rounded-[8px] p-6 sm:p-8 space-y-4">
                <span className="text-xs font-bold text-[#1e4199] uppercase tracking-wider">
                  Lo que necesitamos de ti
                </span>
                <h3 className="text-xl font-bold text-[#111a4a]">
                  Tu parte
                </h3>
                <ul className="space-y-3">
                  {activeService.clientRequirements.map((req, idx) => (
                    <li key={idx} className="text-xs sm:text-sm text-[#5c606b] flex items-start gap-2.5">
                      <ShieldCheck className="w-4 h-4 text-[#167e6c] shrink-0 mt-0.5" />
                      <span className="text-[#111a4a]">{req}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Etapas de trabajo de esta modalidad */}
            <div className="space-y-6">
              <div>
                <span className="text-xs font-bold text-[#1e4199] uppercase tracking-wider">
                  Etapas
                </span>
                <h2 className="text-2xl font-bold text-[#111a4a] mt-1">
                  Etapas de trabajo en {activeService.title}
                </h2>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {activeService.workStages.map((st) => (
                  <div
                    key={st.step}
                    className="bg-[#f6f6f8] border border-[#e3e4e8] rounded-[8px] p-5 space-y-2"
                  >
                    <span className="text-xs font-semibold text-[#1e4199] tabular-nums">
                      PASO {st.step}
                    </span>
                    <h3 className="text-base font-bold text-[#111a4a]">{st.title}</h3>
                    <p className="text-xs text-[#5c606b] leading-relaxed">{st.description}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Enlace a la otra modalidad */}
            <div className="pt-6 border-t border-[#e3e4e8] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div className="text-xs text-[#5c606b]">
                {activeService.id === 'orientacion' ? 'Si tu caso es viable, el siguiente paso es' : 'Todo empieza con el'}{' '}
                <strong className="text-[#111a4a]">{otherService.title}</strong> ({otherService.priceLabel})
              </div>
              <AppLink
                to={`/servicios/${otherService.slug}`}
                onNavigate={onNavigate}
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#1e4199] hover:underline"
              >
                <span>Ver detalle</span>
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </AppLink>
            </div>
          </div>
        </section>
      </div>
    );
  }

  // Vista general "/servicios": producto principal + siguiente paso
  const study = SERVICES_DATA[0];
  const support = SERVICES_DATA[1];

  return (
    <div className="bg-white">
      {/* 1. Encabezado con el producto principal */}
      <section className="bg-[#f6f6f8] border-b border-[#e3e4e8] py-10 md:py-16">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-5">
            <Eyebrow>Servicios</Eyebrow>
            <h1 className="text-[30px] sm:text-[42px] font-semibold text-[#111a4a] leading-tight">
              Servicios para reclamar daños causados por terceros
            </h1>
            <p className="text-base sm:text-lg text-[#3b3e47] leading-relaxed">
              Primero estudiamos tu caso; si es viable y quieres delegar, te acompañamos hasta el cierre.
            </p>
            <div className="flex flex-col sm:flex-row gap-3">
              <PrimaryCta onClick={() => onSelectServiceForIntake('orientacion')} />
              <WhatsAppCta message="Hola, NEXO Reclamaciones. Quiero agendar el estudio inicial de 45 minutos para revisar mi caso." />
            </div>
          </div>
          <div className="lg:col-span-5 bg-white border border-[#e3e4e8] rounded-[8px] p-6 space-y-3 shadow-[var(--shadow-card)]">
            <p className="text-xs font-bold text-[#1e4199] tracking-wider uppercase">Producto principal</p>
            <h2 className="text-xl font-bold text-[#111a4a]">{study.title}</h2>
            <p className="text-3xl font-semibold text-[#111a4a] tabular-nums">
              $70.000 <span className="text-base font-semibold text-[#5c606b]">· 45 minutos virtual</span>
            </p>
            <p className="text-sm text-[#5c606b] leading-relaxed">{study.priceSubtext}</p>
            <AppLink
              to={`/servicios/${study.slug}`}
              onNavigate={onNavigate}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#1e4199] hover:underline"
            >
              Ver detalle del estudio
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </AppLink>
          </div>
        </div>
      </section>

      {/* 2. Qué incluye / qué no */}
      <section className="py-12 md:py-16 border-b border-[#e3e4e8]" aria-labelledby="incluye-title">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 space-y-8">
          <h2 id="incluye-title" className="text-2xl sm:text-3xl font-bold text-[#111a4a]">
            Costos claros y alcance por escrito
          </h2>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="border border-[#e3e4e8] rounded-[8px] p-6 sm:p-8 space-y-4">
              <h3 className="text-lg font-bold text-[#111a4a]">Qué incluye el estudio</h3>
              <ul className="space-y-3">
                {study.includes.map((inc) => (
                  <li key={inc} className="flex items-start gap-3 text-sm text-[#111a4a]">
                    <CheckCircle2 className="w-4 h-4 text-[#16845B] shrink-0 mt-0.5" aria-hidden="true" />
                    <span className="leading-relaxed">{inc}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="bg-[#f6f6f8] border border-[#e3e4e8] rounded-[8px] p-6 sm:p-8 space-y-4">
              <h3 className="text-lg font-bold text-[#111a4a]">Qué no incluye</h3>
              <ul className="space-y-3">
                {study.excludes.map((exc) => (
                  <li key={exc} className="flex items-start gap-3 text-sm text-[#111a4a]">
                    <XCircle className="w-4 h-4 text-[#B3261E] shrink-0 mt-0.5" aria-hidden="true" />
                    <span className="leading-relaxed">{exc}</span>
                  </li>
                ))}
              </ul>
              <div className="pt-4 border-t border-[#e3e4e8] space-y-2">
                <h3 className="text-sm font-bold text-[#111a4a]">Qué debes preparar</h3>
                <p className="text-sm text-[#5c606b] leading-relaxed">
                  Un relato honesto de lo ocurrido y las fotos, videos, cotizaciones y datos que tengas. No
                  necesitas el expediente completo: en el estudio te decimos qué falta.
                </p>
                <AppLink
                  to="/guias/como-organizar-evidencias-y-cronologia"
                  onNavigate={onNavigate}
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#1e4199] hover:underline"
                >
                  Ver la lista de pruebas por tipo de daño
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </AppLink>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Resultados posibles, mismo peso */}
      <section className="py-12 md:py-16 border-b border-[#e3e4e8]" aria-labelledby="resultados-title">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 space-y-8">
          <div className="max-w-3xl space-y-2">
            <Eyebrow>Después de la sesión</Eyebrow>
            <h2 id="resultados-title" className="text-2xl sm:text-3xl font-bold text-[#111a4a]">
              Dos resultados posibles, los dos útiles
            </h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="border border-[#e3e4e8] rounded-[8px] p-6 space-y-2">
              <h3 className="text-lg font-bold text-[#111a4a]">Tu caso es viable</h3>
              <p className="text-sm text-[#5c606b] leading-relaxed">
                Te explicamos cómo seguir. Puedes reclamar por tu cuenta con la ruta que te dejamos o, si
                prefieres delegar, te proponemos un acompañamiento con contrato digital.
              </p>
            </div>
            <div className="border border-[#e3e4e8] rounded-[8px] p-6 space-y-2">
              <h3 className="text-lg font-bold text-[#111a4a]">Tu caso no es viable</h3>
              <p className="text-sm text-[#5c606b] leading-relaxed">
                Te lo decimos con claridad y te explicamos por qué. No tomamos el caso y el estudio queda
                cubierto por los $70.000, sin cobros adicionales.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 4. Acompañamiento como siguiente paso */}
      <section className="py-12 md:py-16 bg-[#111a4a] text-white" aria-labelledby="acomp-title">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-7 space-y-4">
            <Eyebrow tone="light">Siguiente paso, solo si el caso es viable</Eyebrow>
            <h2 id="acomp-title" className="text-2xl sm:text-3xl font-bold">{support.title}</h2>
            <p className="text-base text-white/85 leading-relaxed">{support.summary}</p>
            <p className="text-sm text-white/85">
              <strong className="text-white">{support.priceLabel}.</strong> {support.priceSubtext}
            </p>
            <AppLink
              to={`/servicios/${support.slug}`}
              onNavigate={onNavigate}
              className="inline-flex items-center gap-2 px-5 py-3 min-h-11 text-sm font-semibold text-[#111a4a] bg-white hover:bg-[#f6f6f8] rounded-[8px]"
            >
              Ver cómo funciona el acompañamiento
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </AppLink>
          </div>
          <div className="lg:col-span-5 space-y-3">
            <h3 className="text-sm font-bold uppercase tracking-wider text-white/90">Incluye</h3>
            <ul className="space-y-2.5">
              {support.includes.map((inc) => (
                <li key={inc} className="flex items-start gap-3 text-sm text-white/85">
                  <CheckCircle2 className="w-4 h-4 text-[#167e6c] shrink-0 mt-0.5" aria-hidden="true" />
                  <span>{inc}</span>
                </li>
              ))}
            </ul>
            <p className="text-xs text-white/75 leading-relaxed pt-2">
              El tiempo depende de la aseguradora, del tipo de caso y de qué tan completas estén las
              pruebas. En el estudio inicial te damos un estimado para tu caso; no es un plazo garantizado.
            </p>
          </div>
        </div>
      </section>

      {/* 5. Especialistas y límites */}
      <section className="py-12 md:py-16" aria-labelledby="especialistas-title">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 space-y-6">
          <div className="flex items-center gap-2 text-[#1e4199]">
            <Handshake className="w-5 h-5" aria-hidden="true" />
            <h2 id="especialistas-title" className="text-xl sm:text-2xl font-bold text-[#111a4a]">
              Trabajamos con especialistas cuando tu caso lo requiere
            </h2>
          </div>
          <p className="text-base text-[#5c606b] max-w-3xl leading-relaxed">
            Si tu caso necesita un abogado, un perito o un ingeniero, te lo decimos y te ponemos en
            contacto. Sus honorarios son independientes y se acuerdan directamente con ellos.
          </p>
          <LimitsNote />
          <div className="flex flex-col sm:flex-row gap-3 pt-2">
            <PrimaryCta onClick={() => onSelectServiceForIntake('orientacion')} />
            <AppLink
              to="/preguntas-frecuentes"
              onNavigate={onNavigate}
              className="inline-flex items-center justify-center px-5 py-3 min-h-11 text-sm font-semibold text-[#1e4199] hover:underline"
            >
              Preguntas sobre precios y alcance
            </AppLink>
          </div>
        </div>
      </section>
    </div>
  );
};
