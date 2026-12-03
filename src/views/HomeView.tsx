import React, { useState } from 'react';
import {
  ArrowRight,
  FileCheck,
  FolderKanban,
  ShieldCheck,
  Car,
  Building2,
  Store,
  HeartPulse,
  CheckCircle2,
  AlertTriangle,
  ChevronDown,
  ChevronUp,
  MessageSquare,
  FileText,
  Compass
} from 'lucide-react';
import {
  CategoryId,
  DAMAGE_CATEGORIES,
  SERVICES_DATA,
  PROCESS_STAGES,
  ILLUSTRATIVE_CASES,
  FAQ_ITEMS,
  IntakeDraft,
  IntakeSubmission,
  buildWhatsAppUrl
} from '../data/nexoData';
import { IntakeWizard } from '../components/IntakeWizard';
import { EvidenceChecklist } from '../components/EvidenceChecklist';

interface HomeViewProps {
  onNavigate: (path: string) => void;
  onSelectCategoryForIntake: (category: CategoryId) => void;
  draft: IntakeDraft;
  onUpdateDraft: (partial: Partial<IntakeDraft>) => void;
  onSubmitIntake: (submission: IntakeSubmission) => void;
}

export const HomeView: React.FC<HomeViewProps> = ({
  onNavigate,
  onSelectCategoryForIntake,
  draft,
  onUpdateDraft,
  onSubmitIntake
}) => {
  const [openFaqId, setOpenFaqId] = useState<string>('faq-1');

  const getCategoryIcon = (id: CategoryId) => {
    switch (id) {
      case 'vehiculos':
        return <Car className="w-5 h-5 text-[#1769AA]" />;
      case 'propiedades':
        return <Building2 className="w-5 h-5 text-[#1769AA]" />;
      case 'negocios':
        return <Store className="w-5 h-5 text-[#1769AA]" />;
      case 'lesiones':
        return <HeartPulse className="w-5 h-5 text-[#1769AA]" />;
      default:
        return <FileText className="w-5 h-5 text-[#1769AA]" />;
    }
  };

  const scrollToIntake = (cat?: CategoryId) => {
    if (cat) {
      onUpdateDraft({ category: cat, step: 1 });
    }
    const el = document.getElementById('evaluacion-inicial');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    } else {
      onSelectCategoryForIntake(cat || 'vehiculos');
    }
  };

  return (
    <div className="space-y-0">
      {/* 1. HERO SECTION */}
      <section className="bg-white border-b border-[#DCE4EC] py-12 md:py-20">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
            {/* Left Column: Core Proposition */}
            <div className="lg:col-span-7 flex flex-col justify-center space-y-6">
              <div className="text-xs font-semibold text-[#1769AA] tracking-wide flex items-center gap-2">
                <span>ORIENTACIÓN TÉCNICA Y ACOMPAÑAMIENTO</span>
                <span aria-hidden="true">·</span>
                <span className="text-[#637386]">RECLAMACIONES DE TERCEROS</span>
              </div>

              <h1 className="text-[34px] sm:text-[42px] lg:text-[52px] font-extrabold text-[#10243A] leading-[1.15] tracking-tight">
                Claridad, orden documental y método para reclamar daños causados por terceros.
              </h1>

              <p className="text-base sm:text-lg text-[#637386] leading-relaxed max-w-2xl">
                Si un tercero afectó tu vehículo, tu vivienda o tu negocio, traducimos un proceso técnico complejo en una ruta clara y ejecutable. Evaluamos preliminarmente tu caso, organizamos tus evidencias y te acompañamos ante la aseguradora con transparencia total.
              </p>

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5 pt-2">
                <button
                  type="button"
                  onClick={() => scrollToIntake()}
                  className="inline-flex items-center justify-center gap-2.5 px-6 py-3.5 bg-[#1769AA] hover:bg-[#10243A] text-white text-sm font-semibold rounded-[10px] transition-colors whitespace-nowrap"
                >
                  <span>Solicitar orientación inicial</span>
                  <ArrowRight className="w-4 h-4" />
                </button>

                <button
                  type="button"
                  onClick={() => onNavigate('/como-funciona')}
                  className="inline-flex items-center justify-center gap-2 px-5 py-3.5 bg-[#F4F7FA] hover:bg-[#DCE4EC]/60 text-[#10243A] text-sm font-semibold rounded-[10px] border border-[#DCE4EC] transition-colors whitespace-nowrap"
                >
                  <span>Conocer el proceso en 7 pasos</span>
                </button>
              </div>

              {/* Clean unboxed metadata strip */}
              <div className="pt-4 border-t border-[#DCE4EC] flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-[#637386]">
                <span className="font-semibold text-[#10243A]">
                  Orientación Inicial desde COP $70.000
                </span>
                <span aria-hidden="true">·</span>
                <span>Vehículos, Inmuebles y Comercios</span>
                <span aria-hidden="true">·</span>
                <span>Sin promesas engañosas de cobro</span>
              </div>
            </div>

            {/* Right Column: Structured Diagnostic Visual Card */}
            <div className="lg:col-span-5 flex flex-col">
              <div className="h-full bg-[#F4F7FA] border border-[#DCE4EC] rounded-[12px] p-6 sm:p-8 flex flex-col justify-between space-y-6">
                <div className="space-y-4">
                  <div className="flex items-center justify-between pb-4 border-b border-[#DCE4EC]">
                    <div className="flex items-center gap-2.5">
                      <img
                        src="/assets/aistudio/NEXO_simbolo_v1.1_62f3847c.svg"
                        alt="Símbolo NEXO"
                        referrerPolicy="no-referrer"
                        className="w-7 h-7 object-contain"
                      />
                      <div>
                        <span className="text-xs font-bold text-[#10243A] block">
                          MÉTODO DE EXPEDIENTE NEXO
                        </span>
                        <span className="text-[11px] text-[#637386]">
                          Estructura probatoria paso a paso
                        </span>
                      </div>
                    </div>
                    <span className="text-xs font-semibold text-[#16A6A1] tabular-nums">
                      Estándar v1.1
                    </span>
                  </div>

                  <div className="space-y-3">
                    {[
                      {
                        num: '01',
                        title: 'Diagnóstico preliminar y ruta clara',
                        desc: 'Entendemos los hechos y verificamos si existe responsabilidad de un tercero y posible póliza.'
                      },
                      {
                        num: '02',
                        title: 'Organización cronológica y probatoria',
                        desc: 'Estructuramos fotografías, informes, cotizaciones y soportes bajo estándares técnicos.'
                      },
                      {
                        num: '03',
                        title: 'Acompañamiento y traducción de respuestas',
                        desc: 'Hacemos seguimiento ordenado y te explicamos cada requerimiento u oferta en lenguaje sencillo.'
                      }
                    ].map((step) => (
                      <div
                        key={step.num}
                        className="bg-white p-4 rounded-[10px] border border-[#DCE4EC] flex items-start gap-3.5"
                      >
                        <span className="text-xs font-extrabold text-[#1769AA] tabular-nums mt-0.5">
                          {step.num}.
                        </span>
                        <div>
                          <h3 className="text-sm font-bold text-[#10243A]">{step.title}</h3>
                          <p className="text-xs text-[#637386] mt-1 leading-relaxed">
                            {step.desc}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="bg-white p-4 rounded-[10px] border border-[#DCE4EC] flex items-center justify-between gap-4">
                  <div className="text-xs">
                    <span className="text-[#637386] block">¿Ya tienes fotos o cotización?</span>
                    <span className="font-bold text-[#10243A]">
                      Inicia tu evaluación en menos de 3 minutos
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => scrollToIntake()}
                    className="px-3.5 py-2 bg-[#10243A] hover:bg-[#1769AA] text-white text-xs font-semibold rounded-[8px] transition-colors whitespace-nowrap shrink-0"
                  >
                    Empezar →
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. TIPOS DE CASOS (4 FRENTES PRINCIPALES) */}
      <section className="bg-[#F4F7FA] border-b border-[#DCE4EC] py-14 md:py-20">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 space-y-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="max-w-2xl">
              <div className="text-xs font-semibold text-[#1769AA] tracking-wide">
                ALCANCE INTEGRAL DE ATENCIÓN
              </div>
              <h2 className="text-[28px] sm:text-[36px] font-bold text-[#10243A] mt-1 leading-tight">
                ¿Qué tipos de daños causados por terceros revisamos?
              </h2>
              <p className="text-sm sm:text-base text-[#637386] mt-2">
                Nuestro servicio no se limita a accidentes de tránsito. Evaluamos preliminarmente afectaciones patrimoniales en cuatro frentes principales sujetos a análisis individual.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('/que-reclamamos')}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#1769AA] hover:text-[#10243A] transition-colors whitespace-nowrap shrink-0"
            >
              <span>Ver todas las categorías en detalle</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
            {DAMAGE_CATEGORIES.slice(0, 4).map((cat, idx) => (
              <div
                key={cat.id}
                className="bg-white border border-[#DCE4EC] rounded-[12px] p-6 flex flex-col justify-between hover:border-[#1769AA] transition-colors"
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="w-10 h-10 rounded-[10px] bg-[#F4F7FA] border border-[#DCE4EC] flex items-center justify-center">
                      {getCategoryIcon(cat.id)}
                    </div>
                    <span className="text-xs font-semibold text-[#637386] tabular-nums">
                      0{idx + 1}
                    </span>
                  </div>

                  <div>
                    <h3 className="text-lg font-bold text-[#10243A]">{cat.shortTitle}</h3>
                    <p className="text-xs text-[#637386] mt-1.5 leading-relaxed">
                      {cat.subtitle}
                    </p>
                  </div>

                  <ul className="space-y-2 pt-2 border-t border-[#DCE4EC]">
                    {cat.examples.slice(0, 2).map((ex, i) => (
                      <li key={i} className="text-xs text-[#10243A] flex items-start gap-2">
                        <span className="text-[#16A6A1] font-bold mt-0.5">•</span>
                        <span className="line-clamp-2">{ex}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="pt-6 mt-6 border-t border-[#DCE4EC] flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => onNavigate(`/que-reclamamos/${cat.slug}`)}
                    className="text-xs font-semibold text-[#1769AA] hover:underline whitespace-nowrap"
                  >
                    Ver documentos y alcance
                  </button>
                  <button
                    type="button"
                    onClick={() => scrollToIntake(cat.id)}
                    className="px-3 py-1.5 bg-[#F4F7FA] hover:bg-[#10243A] hover:text-white text-[#10243A] text-xs font-semibold rounded-[8px] transition-colors whitespace-nowrap"
                  >
                    Evaluar
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 3. PROBLEMA DEL CLIENTE Y CÓMO AYUDAMOS (PROMESA DEFENDIBLE) */}
      <section className="bg-white border-b border-[#DCE4EC] py-14 md:py-20">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 space-y-12">
          <div className="max-w-3xl">
            <div className="text-xs font-semibold text-[#16A6A1] tracking-wide">
              POR QUÉ EXISTE NEXO RECLAMACIONES
            </div>
            <h2 className="text-[28px] sm:text-[36px] font-bold text-[#10243A] mt-1 leading-tight">
              Transformamos la confusión administrativa en un expediente estructurado y comprensible.
            </h2>
            <p className="text-sm sm:text-base text-[#637386] mt-2">
              Muchas reclamaciones válidas se estancan o reciben objeciones porque se presentan incompletas, sin cronología clara o sin soportes técnicos adecuados.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            {/* Lo que suele ocurrir sin orientación */}
            <div className="lg:col-span-5 bg-[#F4F7FA] border border-[#DCE4EC] rounded-[12px] p-6 sm:p-8 space-y-5">
              <div className="text-xs font-bold text-[#637386] uppercase tracking-wider">
                Fricciones frecuentes del afectado
              </div>
              <h3 className="text-xl font-bold text-[#10243A]">
                Cuando se reclama sin método ni estructura documental
              </h3>
              <ul className="space-y-3.5 text-sm text-[#637386]">
                <li className="flex items-start gap-3">
                  <AlertTriangle className="w-4 h-4 text-[#C88918] shrink-0 mt-1" />
                  <span>
                    Desconocimiento sobre qué documentos, cotizaciones discriminadas o informes técnicos exige la aseguradora.
                  </span>
                </li>
                <li className="flex items-start gap-3">
                  <AlertTriangle className="w-4 h-4 text-[#C88918] shrink-0 mt-1" />
                  <span>
                    Solicitudes radicadas con fotos sueltas, relatos confusos o presupuestos informales que generan devoluciones.
                  </span>
                </li>
                <li className="flex items-start gap-3">
                  <AlertTriangle className="w-4 h-4 text-[#C88918] shrink-0 mt-1" />
                  <span>
                    Desgaste en el seguimiento y dificultad para interpretar cartas técnicas de requerimientos u ofertas de liquidación.
                  </span>
                </li>
                <li className="flex items-start gap-3">
                  <AlertTriangle className="w-4 h-4 text-[#C88918] shrink-0 mt-1" />
                  <span>
                    Incertidumbre sobre cuándo es un trámite administrativo directo y cuándo se debe acudir a un abogado o perito.
                  </span>
                </li>
              </ul>
            </div>

            {/* El Método NEXO (Bento Asymmetric Span 7) */}
            <div className="lg:col-span-7 bg-[#10243A] text-white rounded-[12px] p-6 sm:p-8 flex flex-col justify-between space-y-6">
              <div className="space-y-3">
                <div className="text-xs font-bold text-[#16A6A1] uppercase tracking-wider">
                  Nuestra Promesa Comercial Defendible
                </div>
                <h3 className="text-xl sm:text-2xl font-bold text-white leading-snug">
                  No somos un bufete de choque ni vendemos promesas mágicas: aportamos rigor técnico, orden probatorio y acompañamiento humano.
                </h3>
                <p className="text-sm text-white/80 leading-relaxed">
                  El resultado de toda reclamación depende de los hechos, la cobertura de la póliza y la evidencia demostrable. Nuestro compromiso es que tu caso se evalúe con honestidad y se presente con el mayor estándar documental.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                {[
                  {
                    icon: <Compass className="w-4 h-4 text-[#16A6A1]" />,
                    title: 'Orientación desde el día uno',
                    desc: 'Explicamos qué puede hacerse y qué documentos reunir antes de cometer errores al radicar.'
                  },
                  {
                    icon: <FolderKanban className="w-4 h-4 text-[#16A6A1]" />,
                    title: 'Evidencia como centro del trabajo',
                    desc: 'Ordenamos cronología, registro fotográfico, cotizaciones y soportes de titularidad.'
                  },
                  {
                    icon: <FileCheck className="w-4 h-4 text-[#16A6A1]" />,
                    title: 'Lenguaje claro y didáctico',
                    desc: 'Traducimos términos aseguradores y cartas de respuesta para que tomes decisiones informadas.'
                  },
                  {
                    icon: <ShieldCheck className="w-4 h-4 text-[#16A6A1]" />,
                    title: 'Transparencia en límites y costos',
                    desc: 'Conoces desde el inicio nuestras tarifas, el alcance escrito y cuándo acudir a un abogado.'
                  }
                ].map((pillar, idx) => (
                  <div
                    key={idx}
                    className="bg-white/[0.06] border border-white/10 rounded-[10px] p-4 space-y-1.5"
                  >
                    <div className="flex items-center gap-2">
                      {pillar.icon}
                      <h4 className="text-sm font-bold text-white">{pillar.title}</h4>
                    </div>
                    <p className="text-xs text-white/75 leading-relaxed">{pillar.desc}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4. COMPARATIVA DE SERVICIOS (SERVICIO A: $70.000 COP vs SERVICIO B) */}
      <section className="bg-[#F4F7FA] border-b border-[#DCE4EC] py-14 md:py-20">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 space-y-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="max-w-2xl">
              <div className="text-xs font-semibold text-[#1769AA] tracking-wide">
                ESTRUCTURA COMERCIAL TRANSPARENTE
              </div>
              <h2 className="text-[28px] sm:text-[36px] font-bold text-[#10243A] mt-1 leading-tight">
                Dos modalidades diseñadas según la etapa de tu caso
              </h2>
              <p className="text-sm sm:text-base text-[#637386] mt-2">
                Puedes contratar únicamente la sesión de Orientación Inicial para ordenar tu ruta, o delegarnos el acompañamiento y seguimiento integral de la reclamación.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('/servicios')}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#1769AA] hover:text-[#10243A] transition-colors whitespace-nowrap shrink-0"
            >
              <span>Ver comparativa completa de servicios</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
            {SERVICES_DATA.map((service) => {
              const isServiceA = service.id === 'orientacion';
              return (
                <div
                  key={service.id}
                  className="bg-white border border-[#DCE4EC] rounded-[12px] p-6 sm:p-8 flex flex-col justify-between"
                >
                  <div className="space-y-6">
                    <div className="flex flex-wrap items-start justify-between gap-4 pb-5 border-b border-[#DCE4EC]">
                      <div>
                        <span className="text-xs font-bold text-[#1769AA] tracking-wider">
                          {service.code}
                        </span>
                        <h3 className="text-2xl font-bold text-[#10243A] mt-1">
                          {service.title}
                        </h3>
                        <p className="text-xs text-[#637386] mt-1">{service.tagline}</p>
                      </div>
                      <div className="text-left sm:text-right bg-[#F4F7FA] px-4 py-2.5 rounded-[10px] border border-[#DCE4EC]">
                        <span className="text-lg font-extrabold text-[#10243A] tabular-nums block">
                          {service.priceLabel}
                        </span>
                        <span className="text-[11px] text-[#637386] block">
                          {isServiceA ? 'Tarifa clara de referencia' : 'Cotización escrita previa'}
                        </span>
                      </div>
                    </div>

                    <p className="text-sm text-[#10243A] leading-relaxed">{service.summary}</p>

                    <div className="space-y-2.5">
                      <span className="text-xs font-bold text-[#10243A] block">
                        ¿Qué incluye esta modalidad?
                      </span>
                      <ul className="space-y-2">
                        {service.includes.slice(0, 4).map((inc, idx) => (
                          <li key={idx} className="text-xs text-[#10243A] flex items-start gap-2.5">
                            <CheckCircle2 className="w-4 h-4 text-[#16845B] shrink-0 mt-0.5" />
                            <span>{inc}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="bg-[#F4F7FA] p-4 rounded-[10px] border border-[#DCE4EC] space-y-1.5">
                      <span className="text-xs font-bold text-[#10243A] block">
                        Límites y exclusiones claras:
                      </span>
                      <p className="text-xs text-[#637386] leading-relaxed">
                        {service.excludes[0]} {service.excludes[1]}
                      </p>
                    </div>
                  </div>

                  <div className="pt-6 mt-6 border-t border-[#DCE4EC] flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
                    <button
                      type="button"
                      onClick={() => onNavigate(`/servicios/${service.slug}`)}
                      className="px-4 py-2.5 text-xs font-semibold text-[#10243A] hover:bg-[#F4F7FA] border border-[#DCE4EC] rounded-[8px] transition-colors whitespace-nowrap"
                    >
                      Ver entregables y detalles
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        onUpdateDraft({ serviceInterest: service.id });
                        scrollToIntake();
                      }}
                      className="inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-[#1769AA] hover:bg-[#10243A] text-white text-xs font-semibold rounded-[8px] transition-colors whitespace-nowrap"
                    >
                      <span>{service.ctaLabel}</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 5. FLUJO 'CÓMO FUNCIONA' (7 ETAPAS) */}
      <section className="bg-white border-b border-[#DCE4EC] py-14 md:py-20">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 space-y-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="max-w-2xl">
              <div className="text-xs font-semibold text-[#16A6A1] tracking-wide">
                MÉTODO PASO A PASO
              </div>
              <h2 className="text-[28px] sm:text-[36px] font-bold text-[#10243A] mt-1 leading-tight">
                Cómo funciona nuestro proceso de principio a fin
              </h2>
              <p className="text-sm sm:text-base text-[#637386] mt-2">
                Un flujo estructurado en 7 etapas para que siempre sepas en qué estado se encuentra tu caso y cuál es la próxima actividad definida.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('/como-funciona')}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#1769AA] hover:text-[#10243A] transition-colors whitespace-nowrap shrink-0"
            >
              <span>Explorar detalle de cada etapa</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-7 gap-3">
            {PROCESS_STAGES.map((stage) => (
              <div
                key={stage.stepNumber}
                className="bg-[#F4F7FA] border border-[#DCE4EC] rounded-[10px] p-4 flex flex-col justify-between"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-extrabold text-[#1769AA] tabular-nums">
                      ETAPA {stage.stepNumber}
                    </span>
                  </div>
                  <h3 className="text-sm font-bold text-[#10243A]">{stage.title}</h3>
                  <p className="text-xs text-[#637386] leading-relaxed">{stage.shortDesc}</p>
                </div>
                <div className="pt-3 mt-3 border-t border-[#DCE4EC] text-[11px] font-medium text-[#10243A]">
                  Entregable: <span className="text-[#637386]">{stage.nexoOutput}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 6. CASOS ILUSTRATIVOS Y VERIFICADOR INTERACTIVO DE DOCUMENTOS */}
      <section className="bg-[#F4F7FA] border-b border-[#DCE4EC] py-14 md:py-20">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 space-y-12">
          <div className="space-y-8">
            <div className="max-w-3xl">
              <div className="text-xs font-semibold text-[#1769AA] tracking-wide">
                ESCENARIOS PEDAGÓGICOS · CASOS ILUSTRATIVOS
              </div>
              <h2 className="text-[28px] sm:text-[36px] font-bold text-[#10243A] mt-1 leading-tight">
                Ejemplos de cómo el orden documental marca la diferencia
              </h2>
              <p className="text-sm text-[#637386] mt-2">
                Los siguientes escenarios son casos ilustrativos tipo que muestran cómo estructuramos la evidencia según la naturaleza del daño. Cada caso real depende de sus propios hechos, póliza y soportes.
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {ILLUSTRATIVE_CASES.map((c) => (
                <div
                  key={c.id}
                  className="bg-white border border-[#DCE4EC] rounded-[12px] p-6 flex flex-col justify-between space-y-5"
                >
                  <div className="space-y-3">
                    <div className="text-xs text-[#637386] flex items-center gap-2">
                      <span className="font-semibold text-[#1769AA]">{c.categoryLabel}</span>
                      <span aria-hidden="true">·</span>
                      <span>{c.tag}</span>
                    </div>
                    <h3 className="text-base font-bold text-[#10243A] leading-snug">
                      {c.title}
                    </h3>
                    <p className="text-xs text-[#637386] leading-relaxed">
                      <strong className="text-[#10243A]">Situación inicial:</strong>{' '}
                      {c.initialSituation}
                    </p>
                    <div className="pt-2 space-y-1.5">
                      <span className="text-xs font-bold text-[#10243A] block">
                        Estructuración realizada:
                      </span>
                      <ul className="space-y-1.5">
                        {c.nexoIntervention.map((item, idx) => (
                          <li key={idx} className="text-xs text-[#637386] flex items-start gap-2">
                            <span className="text-[#16A6A1] font-bold">•</span>
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  <div className="bg-[#F4F7FA] p-3.5 rounded-[8px] border border-[#DCE4EC] text-xs text-[#10243A]">
                    <strong>Aprendizaje clave:</strong> {c.outcomeLearning}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Verificador Interactivo de Evidencias */}
          <EvidenceChecklist
            onStartIntakeWithCategory={(cat) => {
              scrollToIntake(cat);
            }}
          />
        </div>
      </section>

      {/* 7. FORMULARIO DE CAPTACIÓN EN 3 PASOS (INTAKE) */}
      <section id="evaluacion-inicial" className="bg-white border-b border-[#DCE4EC] py-14 md:py-20">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            <div className="lg:col-span-5 space-y-5">
              <div className="text-xs font-semibold text-[#1769AA] tracking-wide">
                INICIA TU RUTA CON CLARIDAD
              </div>
              <h2 className="text-[28px] sm:text-[34px] font-bold text-[#10243A] leading-tight">
                Envía tu caso para evaluación preliminar
              </h2>
              <p className="text-sm text-[#637386] leading-relaxed">
                Completa este formulario breve en 3 pasos. Revisaremos la información básica para indicarte si tu caso puede ser atendido y cómo agendar tu Orientación Inicial o continuar directamente por WhatsApp.
              </p>

              <div className="bg-[#F4F7FA] border border-[#DCE4EC] rounded-[12px] p-5 space-y-3.5">
                <h3 className="text-sm font-bold text-[#10243A]">
                  Compromiso de privacidad y seguridad documental
                </h3>
                <ul className="space-y-2.5 text-xs text-[#637386]">
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-[#16A6A1] shrink-0 mt-0.5" />
                    <span>
                      <strong>Minimización de datos:</strong> No pedimos documentos de identidad, historias clínicas ni paquetes pesados de evidencia en esta primera etapa.
                    </span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-[#16A6A1] shrink-0 mt-0.5" />
                    <span>
                      <strong>Continuación inmediata:</strong> Al finalizar el paso 3 podrás abrir WhatsApp con tu código de registro y resumen prellenado.
                    </span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-[#16A6A1] shrink-0 mt-0.5" />
                    <span>
                      <strong>Sin letras pequeñas:</strong> Cualquier contratación posterior de Orientación ($70.000 COP) o Acompañamiento se informa con alcance y precio claros.
                    </span>
                  </li>
                </ul>
              </div>

              <div className="pt-2">
                <a
                  href={buildWhatsAppUrl(
                    'Hola NEXO Reclamaciones, prefiero iniciar mi consulta directamente por WhatsApp para recibir orientación sobre un daño causado por un tercero.'
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 text-xs font-semibold text-[#1769AA] hover:text-[#10243A]"
                >
                  <MessageSquare className="w-4 h-4" />
                  <span>¿Prefieres escribirnos directamente por WhatsApp? Haz clic aquí →</span>
                </a>
              </div>
            </div>

            <div className="lg:col-span-7">
              <IntakeWizard
                draft={draft}
                onUpdateDraft={onUpdateDraft}
                onSubmitIntake={onSubmitIntake}
                onNavigate={onNavigate}
              />
            </div>
          </div>
        </div>
      </section>

      {/* 8. PREGUNTAS FRECUENTES (FAQ ACORDEÓN) */}
      <section className="bg-[#F4F7FA] py-14 md:py-20">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
            <div className="lg:col-span-4 space-y-4">
              <div className="text-xs font-semibold text-[#1769AA] tracking-wide">
                RESPUESTAS CLARAS Y HONESTAS
              </div>
              <h2 className="text-[28px] sm:text-[32px] font-bold text-[#10243A] leading-tight">
                Preguntas frecuentes sobre nuestro servicio
              </h2>
              <p className="text-sm text-[#637386] leading-relaxed">
                Resolvemos las dudas más habituales sobre el alcance de la orientación, tarifas, documentos y diferencias frente a un despacho de abogados.
              </p>
              <button
                type="button"
                onClick={() => onNavigate('/preguntas-frecuentes')}
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#1769AA] hover:text-[#10243A] pt-1"
              >
                <span>Ver las {FAQ_ITEMS.length} preguntas frecuentes</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>

            <div className="lg:col-span-8 space-y-3">
              {FAQ_ITEMS.slice(0, 6).map((faq) => {
                const isOpen = openFaqId === faq.id;
                return (
                  <div
                    key={faq.id}
                    className="bg-white border border-[#DCE4EC] rounded-[10px] overflow-hidden"
                  >
                    <button
                      type="button"
                      onClick={() => setOpenFaqId(isOpen ? '' : faq.id)}
                      className="w-full px-5 py-4 text-left flex items-center justify-between gap-4 hover:bg-[#F4F7FA]/60 transition-colors"
                    >
                      <span className="text-sm sm:text-base font-bold text-[#10243A]">
                        {faq.question}
                      </span>
                      {isOpen ? (
                        <ChevronUp className="w-4 h-4 text-[#1769AA] shrink-0" />
                      ) : (
                        <ChevronDown className="w-4 h-4 text-[#637386] shrink-0" />
                      )}
                    </button>
                    {isOpen && (
                      <div className="px-5 pb-5 pt-1 text-sm text-[#637386] leading-relaxed border-t border-[#DCE4EC]/60">
                        {faq.answer}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
