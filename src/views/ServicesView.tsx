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
        <section className="bg-[#F4F7FA] border-b border-[#DCE4EC] py-12 md:py-16">
          <div className="max-w-[1200px] mx-auto px-4 sm:px-6 space-y-6">
            <div className="flex items-center gap-2 text-xs text-[#637386]">
              <button
                type="button"
                onClick={() => onNavigate('/servicios')}
                className="inline-flex items-center gap-1 text-[#1769AA] font-semibold hover:underline"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Servicios</span>
              </button>
              <span aria-hidden="true">/</span>
              <span className="text-[#10243A] font-medium">{activeService.title}</span>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              <div className="lg:col-span-8 space-y-4">
                <span className="text-xs font-bold text-[#1769AA] tracking-wider">
                  {activeService.code} · ALCANCE Y CONDICIONES
                </span>
                <h1 className="text-[32px] sm:text-[42px] font-extrabold text-[#10243A] leading-tight">
                  {activeService.title}
                </h1>
                <p className="text-base text-[#637386] leading-relaxed">
                  {activeService.summary}
                </p>
              </div>

              <div className="lg:col-span-4 bg-white border border-[#DCE4EC] rounded-[12px] p-6 space-y-4">
                <div>
                  <span className="text-xs text-[#637386] block">Tarifa / Estructura comercial</span>
                  <span className="text-2xl font-extrabold text-[#10243A] tabular-nums mt-0.5 block">
                    {activeService.priceLabel}
                  </span>
                  <span className="text-xs text-[#637386] mt-1 block">
                    {activeService.priceSubtext}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => onSelectServiceForIntake(activeService.id)}
                  className="w-full inline-flex items-center justify-center gap-2 px-5 py-3.5 bg-[#1769AA] hover:bg-[#10243A] text-white text-xs sm:text-sm font-semibold rounded-[10px] transition-colors whitespace-nowrap"
                >
                  <span>{activeService.ctaLabel}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>

                <a
                  href={buildWhatsAppUrl(
                    `Hola NEXO Reclamaciones, deseo información para contratar el ${activeService.code}: ${activeService.title}.`
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-[#F4F7FA] hover:bg-[#DCE4EC]/60 text-[#10243A] text-xs font-semibold rounded-[8px] border border-[#DCE4EC] transition-colors"
                >
                  <MessageSquare className="w-3.5 h-3.5 text-[#16845B]" />
                  <span>Consultar por WhatsApp</span>
                </a>
              </div>
            </div>
          </div>
        </section>

        {/* Detalle del Servicio: Incluye, No Incluye, Entregables y Etapas */}
        <section className="py-12 md:py-16 border-b border-[#DCE4EC]">
          <div className="max-w-[1200px] mx-auto px-4 sm:px-6 space-y-12">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* Qué incluye */}
              <div className="bg-white border border-[#DCE4EC] rounded-[12px] p-6 sm:p-8 space-y-5">
                <span className="text-xs font-bold text-[#16845B] uppercase tracking-wider">
                  Alcance Incluido
                </span>
                <h2 className="text-xl sm:text-2xl font-bold text-[#10243A]">
                  ¿Qué incluye {activeService.title}?
                </h2>
                <ul className="space-y-3.5">
                  {activeService.includes.map((inc, idx) => (
                    <li key={idx} className="flex items-start gap-3 text-sm text-[#10243A]">
                      <CheckCircle2 className="w-4 h-4 text-[#16845B] shrink-0 mt-1" />
                      <span className="leading-relaxed">{inc}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Qué no incluye (Exclusiones) */}
              <div className="bg-[#F4F7FA] border border-[#DCE4EC] rounded-[12px] p-6 sm:p-8 space-y-5">
                <span className="text-xs font-bold text-[#C83C45] uppercase tracking-wider">
                  Límites y Exclusiones
                </span>
                <h2 className="text-xl sm:text-2xl font-bold text-[#10243A]">
                  ¿Qué no incluye esta modalidad?
                </h2>
                <ul className="space-y-3.5">
                  {activeService.excludes.map((exc, idx) => (
                    <li key={idx} className="flex items-start gap-3 text-sm text-[#10243A]">
                      <XCircle className="w-4 h-4 text-[#C83C45] shrink-0 mt-1" />
                      <span className="leading-relaxed">{exc}</span>
                    </li>
                  ))}
                </ul>

                <div className="pt-4 border-t border-[#DCE4EC] space-y-2">
                  <span className="text-xs font-bold text-[#10243A] block">
                    ¿Para quién es ideal?
                  </span>
                  <ul className="space-y-1.5">
                    {activeService.idealFor.map((item, idx) => (
                      <li key={idx} className="text-xs text-[#637386] flex items-start gap-2">
                        <span className="text-[#1769AA] font-bold">•</span>
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>

            {/* Entregables y Colaboración del Cliente */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              <div className="lg:col-span-7 bg-[#10243A] text-white rounded-[12px] p-6 sm:p-8 space-y-5">
                <div className="flex items-center gap-2 text-xs font-bold text-[#16A6A1] uppercase tracking-wider">
                  <FileCheck2 className="w-4 h-4" />
                  <span>Entregables Tangibles</span>
                </div>
                <h2 className="text-xl sm:text-2xl font-bold text-white">
                  ¿Qué recibe el cliente al contratar este servicio?
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                  {activeService.deliverables.map((del, idx) => (
                    <div
                      key={idx}
                      className="bg-white/[0.06] border border-white/10 rounded-[10px] p-4 space-y-1.5"
                    >
                      <span className="text-xs font-bold text-[#16A6A1] tabular-nums">
                        Entregable 0{idx + 1}
                      </span>
                      <p className="text-xs sm:text-sm text-white/90 leading-relaxed">{del}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="lg:col-span-5 bg-white border border-[#DCE4EC] rounded-[12px] p-6 sm:p-8 space-y-4">
                <span className="text-xs font-bold text-[#1769AA] uppercase tracking-wider">
                  Colaboración Esperada
                </span>
                <h3 className="text-xl font-bold text-[#10243A]">
                  Requisitos y participación del cliente
                </h3>
                <ul className="space-y-3">
                  {activeService.clientRequirements.map((req, idx) => (
                    <li key={idx} className="text-xs sm:text-sm text-[#637386] flex items-start gap-2.5">
                      <ShieldCheck className="w-4 h-4 text-[#16A6A1] shrink-0 mt-0.5" />
                      <span className="text-[#10243A]">{req}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Etapas de trabajo de esta modalidad */}
            <div className="space-y-6">
              <div>
                <span className="text-xs font-bold text-[#1769AA] uppercase tracking-wider">
                  Flujo de Ejecución
                </span>
                <h2 className="text-2xl font-bold text-[#10243A] mt-1">
                  Etapas de trabajo en {activeService.title}
                </h2>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {activeService.workStages.map((st) => (
                  <div
                    key={st.step}
                    className="bg-[#F4F7FA] border border-[#DCE4EC] rounded-[10px] p-5 space-y-2"
                  >
                    <span className="text-xs font-extrabold text-[#1769AA] tabular-nums">
                      PASO {st.step}
                    </span>
                    <h3 className="text-base font-bold text-[#10243A]">{st.title}</h3>
                    <p className="text-xs text-[#637386] leading-relaxed">{st.description}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Enlace a la otra modalidad */}
            <div className="pt-6 border-t border-[#DCE4EC] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div className="text-xs text-[#637386]">
                ¿Buscas la otra modalidad? Revisa{' '}
                <strong className="text-[#10243A]">{otherService.title}</strong> ({otherService.priceLabel})
              </div>
              <button
                type="button"
                onClick={() => onNavigate(`/servicios/${otherService.slug}`)}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1769AA] hover:underline"
              >
                <span>Ver detalle de {otherService.title}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </section>
      </div>
    );
  }

  // Vista general comparativa "/servicios"
  return (
    <div className="bg-white">
      <section className="bg-[#F4F7FA] border-b border-[#DCE4EC] py-12 md:py-16">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 space-y-4">
          <div className="text-xs font-semibold text-[#1769AA] tracking-wide">
            SERVICIOS Y MODALIDADES DE ATENCIÓN
          </div>
          <h1 className="text-[32px] sm:text-[44px] font-extrabold text-[#10243A] leading-tight max-w-3xl">
            Claridad en el alcance, transparencia en los honorarios
          </h1>
          <p className="text-base text-[#637386] max-w-3xl leading-relaxed">
            Compara nuestras dos modalidades de servicio. Desde una sesión puntual de Orientación Inicial por COP $70.000 para entender tu ruta y ordenar tus documentos, hasta el Acompañamiento Integral durante la gestión del caso.
          </p>
        </div>
      </section>

      <section className="py-12 md:py-16 border-b border-[#DCE4EC]">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 space-y-12">
          {/* Tarjetas lado a lado */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-stretch">
            {SERVICES_DATA.map((service) => (
              <div
                key={service.id}
                className="bg-white border border-[#DCE4EC] rounded-[12px] p-6 sm:p-8 flex flex-col justify-between space-y-6"
              >
                <div className="space-y-6">
                  <div className="flex flex-wrap items-start justify-between gap-4 pb-5 border-b border-[#DCE4EC]">
                    <div>
                      <span className="text-xs font-bold text-[#1769AA] tracking-wider">
                        {service.code}
                      </span>
                      <h2 className="text-2xl font-bold text-[#10243A] mt-1">
                        {service.title}
                      </h2>
                      <p className="text-xs text-[#637386] mt-1">{service.tagline}</p>
                    </div>
                    <div className="bg-[#F4F7FA] px-4 py-3 rounded-[10px] border border-[#DCE4EC]">
                      <span className="text-xl font-extrabold text-[#10243A] tabular-nums block">
                        {service.priceLabel}
                      </span>
                      <span className="text-[11px] text-[#637386] block">
                        {service.priceSubtext}
                      </span>
                    </div>
                  </div>

                  <p className="text-sm text-[#10243A] leading-relaxed">{service.summary}</p>

                  <div className="space-y-3">
                    <h3 className="text-xs font-bold text-[#10243A] uppercase tracking-wider">
                      Qué incluye
                    </h3>
                    <ul className="space-y-2.5">
                      {service.includes.map((inc, i) => (
                        <li key={i} className="text-xs sm:text-sm text-[#10243A] flex items-start gap-2.5">
                          <CheckCircle2 className="w-4 h-4 text-[#16845B] shrink-0 mt-0.5" />
                          <span>{inc}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="space-y-3 pt-4 border-t border-[#DCE4EC]">
                    <h3 className="text-xs font-bold text-[#C83C45] uppercase tracking-wider">
                      Qué no incluye
                    </h3>
                    <ul className="space-y-2">
                      {service.excludes.map((exc, i) => (
                        <li key={i} className="text-xs text-[#637386] flex items-start gap-2.5">
                          <XCircle className="w-4 h-4 text-[#C83C45] shrink-0 mt-0.5" />
                          <span>{exc}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="pt-6 border-t border-[#DCE4EC] flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => onNavigate(`/servicios/${service.slug}`)}
                    className="px-4 py-3 text-xs font-semibold text-[#10243A] hover:bg-[#F4F7FA] border border-[#DCE4EC] rounded-[10px] transition-colors"
                  >
                    Ver página detallada →
                  </button>
                  <button
                    type="button"
                    onClick={() => onSelectServiceForIntake(service.id)}
                    className="inline-flex items-center justify-center gap-2 px-5 py-3 bg-[#1769AA] hover:bg-[#10243A] text-white text-xs font-semibold rounded-[10px] transition-colors whitespace-nowrap"
                  >
                    <span>{service.ctaLabel}</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Servicios complementarios y red de aliados independientes */}
          <div className="bg-[#F4F7FA] border border-[#DCE4EC] rounded-[12px] p-6 sm:p-8 space-y-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <div className="inline-flex items-center gap-2 text-xs font-bold text-[#1769AA] uppercase tracking-wider">
                  <Handshake className="w-4 h-4" />
                  <span>Servicios Complementarios y Red de Aliados</span>
                </div>
                <h2 className="text-xl sm:text-2xl font-bold text-[#10243A] mt-1">
                  Articulación transparente con especialistas cuando tu caso lo requiere
                </h2>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {[
                {
                  title: 'Peritajes y avalúos técnicos',
                  desc: 'Coordinación con técnicos, talleres o ingenieros idóneos cuando se necesita cuantificar daños ocultos o estructurales.'
                },
                {
                  title: 'Revisión didáctica de ofertas',
                  desc: 'Explicación técnica punto por punto de liquidaciones u ofertas emitidas por la aseguradora (sin sustituir asesoría jurídica).'
                },
                {
                  title: 'Derivación a abogados habilitados',
                  desc: 'Cuando el caso exige conciliación en derecho, tasación judicial o litigio, remitimos a abogados aliados bajo reglas claras de independencia.'
                }
              ].map((ally, idx) => (
                <div
                  key={idx}
                  className="bg-white border border-[#DCE4EC] rounded-[10px] p-5 space-y-2"
                >
                  <h3 className="text-sm font-bold text-[#10243A]">{ally.title}</h3>
                  <p className="text-xs text-[#637386] leading-relaxed">{ally.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
