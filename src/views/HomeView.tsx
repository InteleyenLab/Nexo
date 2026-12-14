import React from 'react';
import {
  ArrowRight,
  Car,
  Bike,
  Building2,
  CheckCircle2,
  XCircle,
  ShieldCheck,
  ListChecks,
  Scale,
  Receipt,
  ChevronDown
} from 'lucide-react';
import { CategoryId, IntakeDraft, IntakeSubmission } from '../data/nexoData';
import { IntakeWizard } from '../components/IntakeWizard';
import { EvidenceChecklist } from '../components/EvidenceChecklist';
import { AppLink, Eyebrow, LimitsNote, PrimaryCta, WhatsAppCta } from '../components/ui';

interface HomeViewProps {
  onNavigate: (path: string) => void;
  onSelectCategoryForIntake: (category: CategoryId) => void;
  draft: IntakeDraft;
  onUpdateDraft: (partial: Partial<IntakeDraft>) => void;
  onSubmitIntake: (submission: IntakeSubmission) => void;
}

const FORM_ANCHOR = '#estudiar-caso';

const SITUATIONS: {
  category: CategoryId;
  path: string;
  title: string;
  examples: string;
  Icon: React.FC<{ className?: string }>;
}[] = [
  {
    category: 'vehiculos',
    path: '/que-reclamamos/vehiculos',
    title: 'Sufrí daños y el responsable está asegurado',
    examples:
      'Dañaron mi vehículo, motocicleta, bicicleta, vivienda, negocio o mascota y, aunque el responsable tiene seguro, no he recibido respuesta ni compensación por los perjuicios.',
    Icon: Car
  },
  {
    category: 'vehiculos',
    path: '/que-reclamamos/vehiculos',
    title: 'Dependes de tu vehículo para trabajar',
    examples:
      'Si un accidente te dejó fuera de operación, te orientamos sobre las pruebas y documentos que pueden respaldar una reclamación por los ingresos que dejaste de percibir.',
    Icon: Bike
  },
  {
    category: 'propiedades',
    path: '/que-reclamamos/propiedades',
    title: 'Dañaron mi vivienda, conjunto residencial o negocio',
    examples:
      'Evaluamos tu situación y te orientamos sobre las pruebas, cotizaciones y documentos que pueden respaldar una reclamación bien sustentada ante la aseguradora del responsable.',
    Icon: Building2
  }
];

const STUDY_OUTCOMES = [
  'Revisamos tus pruebas: fotos, videos, cotizaciones y comunicaciones.',
  'Identificamos a quién se le reclama y, si es posible, su aseguradora.',
  'Te damos la lista de lo que te falta y cómo conseguirlo.',
  'Decidimos contigo si el caso es viable.',
  'Te dejamos una ruta clara: reclamar por tu cuenta, con acompañamiento o con un abogado.'
];

const NOT_DONE = [
  'No somos una aseguradora ni pagamos indemnizaciones.',
  'No garantizamos que la aseguradora pague, ni montos ni plazos.',
  'No reemplazamos a un abogado: derivamos lo que la ley les reserva.'
];

const STEPS = [
  { title: 'Cuéntanos el caso', desc: 'Formulario de 3 pasos, unos 2 minutos. Sin documentos sensibles.' },
  { title: 'Pagas y agendas', desc: 'Te escribimos con la hora de la sesión y los datos para pagar $70.000 por transferencia.' },
  { title: 'Sesión de 45 minutos', desc: 'Virtual, con tus pruebas a la mano. Revisamos hechos y documentos.' },
  {
    title: 'Decisión',
    desc: 'Viable: propuesta y contrato digital. No viable: cierras con orientación y sin cobros adicionales.'
  }
];

const TRUST = [
  {
    Icon: Receipt,
    title: 'Precio publicado',
    desc: 'El estudio cuesta $70.000 por 45 minutos. Los honorarios del acompañamiento siempre se acuerdan por escrito antes de firmar.'
  },
  {
    Icon: ListChecks,
    title: 'Proceso verificable',
    desc: 'Cuatro pasos claros, código de referencia al enviar tu caso y contrato digital si decides seguir.'
  },
  {
    Icon: Scale,
    title: 'Límites claros',
    desc: 'No somos aseguradora, no prometemos indemnizaciones y, si tu caso no es viable, te lo decimos.'
  }
];

const FAQS = [
  {
    q: '¿Qué pasa si mi caso no es viable?',
    a: 'Te lo decimos en la misma sesión y te explicamos por qué. No tomamos el caso y el estudio queda cubierto por los $70.000, sin cobros adicionales. Así evitas gastar más en un trámite que no tiene con qué.'
  },
  {
    q: '¿Cuánto cuesta después del estudio?',
    a: 'Solo si tu caso es viable y quieres que lo gestionemos, te proponemos un acompañamiento. Su valor depende del caso y se acuerda por escrito en un contrato digital antes de empezar. No hay cobros sorpresa.'
  },
  {
    q: '¿Necesito el informe de tránsito (IPAT) o el croquis?',
    a: 'Ayuda mucho, pero no siempre existe. Fotos de ambos vehículos con placas visibles, video del lugar y los datos del otro conductor también son pruebas importantes. En el estudio revisamos qué tienes y qué te falta en tu caso.'
  },
  {
    q: 'Ya reclamé y me negaron u ofrecieron poco, ¿me sirve?',
    a: 'Sí. Revisamos lo que radicaste y la respuesta de la aseguradora, te explicamos qué significa y si hay algo que se pueda completar o revisar.'
  },
  {
    q: '¿Hasta cuándo puedo reclamar?',
    a: 'Los plazos dependen del tipo de reclamación y de los hechos, por eso no damos una cifra general. Lo revisamos en tu estudio. En cualquier caso, mientras más pronto ordenes tus pruebas, mejor.'
  },
  {
    q: '¿Son abogados?',
    a: 'No. NEXO hace orientación técnica, organización de pruebas y acompañamiento administrativo ante aseguradoras. Si tu caso necesita un abogado o un perito, te lo decimos y te ponemos en contacto.'
  }
];

export const HomeView: React.FC<HomeViewProps> = ({
  onNavigate,
  draft,
  onUpdateDraft,
  onSubmitIntake
}) => {
  const startWithCategory = (category: CategoryId) => {
    onUpdateDraft({ category, step: 2 });
    document.getElementById('estudiar-caso')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className="bg-white">
      {/* 1. HERO */}
      <section className="bg-[#f6f6f8] border-b border-[#e3e4e8]">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-10 md:py-16 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7 space-y-6">
            <Eyebrow>Reclamaciones por daño material · Colombia</Eyebrow>
            <h1 className="text-[30px] leading-[1.15] sm:text-[42px] font-semibold text-[#111a4a] tracking-tight">
              Reclama los daños que sufriste con orientación clara y acompañamiento experto
            </h1>
            <p className="text-base sm:text-lg text-[#3b3e47] leading-relaxed max-w-2xl">
              Te ayudamos a evaluar reclamaciones de responsabilidad civil extracontractual cuando el
              responsable cuenta con una póliza de seguro vigente. Revisamos tus pruebas, analizamos la
              viabilidad del caso y te orientamos sobre el proceso de reclamación ante la aseguradora.
            </p>

            <ul className="flex flex-wrap gap-x-5 gap-y-2 text-sm text-[#111a4a]" aria-label="Condiciones del estudio">
              {['$70.000 · 45 min', 'Virtual en toda Colombia', 'Si no es viable, te lo decimos'].map((item) => (
                <li key={item} className="inline-flex items-center gap-1.5 font-medium">
                  <CheckCircle2 className="w-4 h-4 text-[#167e6c] shrink-0" aria-hidden="true" />
                  {item}
                </li>
              ))}
            </ul>

            <div className="flex flex-col sm:flex-row gap-3">
              <PrimaryCta href={FORM_ANCHOR} />
              <WhatsAppCta />
            </div>
          </div>

          <aside className="lg:col-span-5 bg-white border border-[#e3e4e8] rounded-[8px] p-6 sm:p-7 shadow-[var(--shadow-card)]" aria-labelledby="hero-card-title">
            <div className="flex items-center gap-3 pb-4 border-b border-[#e3e4e8]">
              <img
                src="/assets/aistudio/NEXO_simbolo_v1.1_62f3847c.svg"
                alt=""
                className="w-9 h-9"
                width={36}
                height={36}
                onError={(e) => {
                  e.currentTarget.style.display = 'none';
                }}
              />
              <h2 id="hero-card-title" className="text-base font-bold text-[#111a4a]">
                Lo que sales sabiendo en 45 minutos
              </h2>
            </div>
            <ul className="pt-4 space-y-3.5">
              {[
                ['A quién reclamar', 'Quién responde por el daño y, si se puede identificar, su aseguradora.'],
                ['Qué te falta', 'La lista de pruebas pendientes y cómo conseguirlas.'],
                ['Si es viable', 'Una respuesta honesta, aunque sea un no.'],
                ['Qué sigue', 'Tu siguiente paso concreto, con o sin nosotros.']
              ].map(([title, desc]) => (
                <li key={title} className="flex items-start gap-3">
                  <CheckCircle2 className="w-5 h-5 text-[#167e6c] shrink-0 mt-0.5" aria-hidden="true" />
                  <div>
                    <p className="text-sm font-bold text-[#111a4a]">{title}</p>
                    <p className="text-sm text-[#5c606b] leading-relaxed">{desc}</p>
                  </div>
                </li>
              ))}
            </ul>
          </aside>
        </div>
      </section>

      {/* 2. SELECTOR DE SITUACIÓN */}
      <section className="py-14 md:py-20 border-b border-[#e3e4e8]" aria-labelledby="situacion-title">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 space-y-8">
          <div className="max-w-3xl space-y-3">
            <Eyebrow>Qué reclamamos</Eyebrow>
            <h2 id="situacion-title" className="text-2xl sm:text-3xl font-bold text-[#111a4a]">
              ¿Qué te pasó?
            </h2>
            <p className="text-base text-[#5c606b] leading-relaxed">
              Elige la situación más parecida a la tuya. Revisamos daños materiales causados por otra
              persona o empresa; cada caso depende de los hechos, las pruebas y la póliza del responsable.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {SITUATIONS.map(({ category, path, title, examples, Icon }) => (
              <article
                key={title}
                className="bg-white border border-[#e3e4e8] hover:border-[#111a4a] rounded-[8px] p-5 flex flex-col gap-4 transition-colors"
              >
                <Icon className="w-7 h-7 text-[#1e4199]" aria-hidden="true" />
                <div className="space-y-1.5 flex-1">
                  <h3 className="text-base font-bold text-[#111a4a] leading-snug">{title}</h3>
                  <p className="text-sm text-[#5c606b] leading-relaxed">{examples}</p>
                </div>
                <div className="space-y-2">
                  <button
                    type="button"
                    onClick={() => startWithCategory(category)}
                    className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2.5 min-h-11 bg-[#f6f6f8] hover:bg-[#0b1236] hover:text-white text-[#111a4a] text-sm font-semibold rounded-[8px] border border-[#e3e4e8] transition-colors"
                  >
                    Empezar con esta situación
                  </button>
                  <AppLink
                    to={path}
                    onNavigate={onNavigate}
                    className="block text-center text-sm font-semibold text-[#1e4199] hover:underline py-1"
                  >
                    Ver pruebas y alcance
                  </AppLink>
                </div>
              </article>
            ))}
          </div>
          <p className="text-sm text-[#5c606b]">
            ¿Tu caso es otro, como lesiones o daños a otros bienes?{' '}
            <AppLink to="/que-reclamamos" onNavigate={onNavigate} className="font-semibold text-[#1e4199] underline">
              Mira todo lo que revisamos
            </AppLink>
            .
          </p>
        </div>
      </section>

      {/* 3. QUÉ RECIBES POR $70.000 */}
      <section className="py-14 md:py-20 bg-[#111a4a] text-white" aria-labelledby="recibes-title">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-7 space-y-6">
            <Eyebrow tone="light">Estudio inicial del caso</Eyebrow>
            <h2 id="recibes-title" className="text-2xl sm:text-3xl font-bold">
              Qué recibes por $70.000
            </h2>
            <ul className="space-y-3.5">
              {STUDY_OUTCOMES.map((item) => (
                <li key={item} className="flex items-start gap-3 text-base text-white/90">
                  <CheckCircle2 className="w-5 h-5 text-[#167e6c] shrink-0 mt-0.5" aria-hidden="true" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
            <PrimaryCta href={FORM_ANCHOR} className="hover:bg-white hover:text-[#111a4a]" />
          </div>
          <div className="lg:col-span-5 bg-white/[0.06] border border-white/15 rounded-[8px] p-6 space-y-4 self-start">
            <h3 className="text-lg font-bold">Lo que no hacemos</h3>
            <ul className="space-y-3">
              {NOT_DONE.map((item) => (
                <li key={item} className="flex items-start gap-3 text-sm text-white/85">
                  <XCircle className="w-4 h-4 text-white/70 shrink-0 mt-0.5" aria-hidden="true" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* 4. CÓMO FUNCIONA EN 4 PASOS */}
      <section className="py-14 md:py-20 border-b border-[#e3e4e8]" aria-labelledby="pasos-title">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 space-y-10">
          <div className="max-w-3xl space-y-3">
            <Eyebrow>Cómo funciona</Eyebrow>
            <h2 id="pasos-title" className="text-2xl sm:text-3xl font-bold text-[#111a4a]">
              Cuatro pasos, sin letra pequeña
            </h2>
          </div>
          <ol className="grid grid-cols-1 md:grid-cols-4 gap-6 md:gap-4">
            {STEPS.map((step, i) => (
              <li key={step.title} className="relative flex md:flex-col gap-4 md:gap-3">
                <span className="w-10 h-10 shrink-0 rounded-full bg-[#111a4a] text-white text-base font-bold flex items-center justify-center tabular-nums" aria-hidden="true">
                  {i + 1}
                </span>
                <div className="space-y-1">
                  <h3 className="text-base font-bold text-[#111a4a]">
                    <span className="sr-only">Paso {i + 1}: </span>
                    {step.title}
                  </h3>
                  <p className="text-sm text-[#5c606b] leading-relaxed">{step.desc}</p>
                </div>
              </li>
            ))}
          </ol>
          <div className="flex flex-col sm:flex-row sm:items-center gap-4">
            <PrimaryCta href={FORM_ANCHOR} />
            <AppLink to="/como-funciona" onNavigate={onNavigate} className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#1e4199] hover:underline">
              Ver el proceso completo
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </AppLink>
          </div>
        </div>
      </section>

      {/* 5. CHECKLIST DE EVIDENCIAS */}
      <section className="py-14 md:py-20 bg-[#f6f6f8] border-b border-[#e3e4e8]" aria-labelledby="checklist-title">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 space-y-8">
          <div className="max-w-3xl space-y-3">
            <Eyebrow>¿Aún no estás listo?</Eyebrow>
            <h2 id="checklist-title" className="text-2xl sm:text-3xl font-bold text-[#111a4a]">
              Qué guardar después de un daño causado por un tercero
            </h2>
            <p className="text-base text-[#5c606b] leading-relaxed">
              Marca lo que ya tienes y mira qué tan preparado está tu caso. No pedimos correo ni datos.
            </p>
          </div>
          <EvidenceChecklist onStartIntakeWithCategory={startWithCategory} />
        </div>
      </section>

      {/* 6. CONFIANZA HONESTA */}
      <section className="py-14 md:py-20 border-b border-[#e3e4e8]" aria-labelledby="confianza-title">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 space-y-8">
          <div className="max-w-3xl space-y-3">
            <Eyebrow>Por qué confiar</Eyebrow>
            <h2 id="confianza-title" className="text-2xl sm:text-3xl font-bold text-[#111a4a]">
              Transparencia antes que promesas
            </h2>
            <p className="text-base text-[#5c606b] leading-relaxed">
              Muchas reclamaciones válidas se frenan porque llegan incompletas: fotos sin placa visible,
              cotizaciones sin detalle, relatos confusos. Nuestro trabajo es que eso no te pase, sin
              prometerte lo que no depende de nosotros.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {TRUST.map(({ Icon, title, desc }) => (
              <div key={title} className="border border-[#e3e4e8] rounded-[8px] p-6 space-y-3">
                <Icon className="w-6 h-6 text-[#1e4199]" aria-hidden="true" />
                <h3 className="text-base font-bold text-[#111a4a]">{title}</h3>
                <p className="text-sm text-[#5c606b] leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
          <p className="text-sm text-[#5c606b]">
            ¿Quieres saber quiénes somos?{' '}
            <AppLink to="/sobre-nosotros" onNavigate={onNavigate} className="font-semibold text-[#1e4199] underline">
              Conoce NEXO
            </AppLink>
            .
          </p>
        </div>
      </section>

      {/* 7. DESPUÉS DEL ESTUDIO: ACOMPAÑAMIENTO */}
      <section className="py-14 md:py-16 border-b border-[#e3e4e8]" aria-labelledby="acompanamiento-title">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6">
          <div className="bg-[#f6f6f8] border border-[#e3e4e8] rounded-[8px] p-6 sm:p-8 flex flex-col md:flex-row md:items-center gap-6 justify-between">
            <div className="space-y-2 max-w-2xl">
              <Eyebrow>Después del estudio</Eyebrow>
              <h2 id="acompanamiento-title" className="text-xl sm:text-2xl font-bold text-[#111a4a]">
                Si tu caso es viable, te acompañamos hasta la respuesta de la aseguradora
              </h2>
              <p className="text-sm text-[#5c606b] leading-relaxed">
                Ordenamos las pruebas, presentamos la reclamación según lo contratado y te explicamos cada
                respuesta u oferta. Los honorarios se acuerdan por escrito antes de firmar.
              </p>
            </div>
            <AppLink
              to="/servicios/acompanamiento"
              onNavigate={onNavigate}
              className="inline-flex items-center justify-center gap-2 px-5 py-3 min-h-11 text-sm font-semibold text-[#111a4a] bg-white border border-[#e3e4e8] hover:border-[#111a4a] rounded-[8px] whitespace-nowrap"
            >
              Ver cómo funciona el acompañamiento
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </AppLink>
          </div>
        </div>
      </section>

      {/* 8. FORMULARIO */}
      <section id="estudiar-caso" className="scroll-mt-20 py-14 md:py-20 bg-[#f6f6f8] border-b border-[#e3e4e8]" aria-labelledby="formulario-title">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-4 space-y-6">
            <div className="space-y-3">
              <Eyebrow>Empieza aquí</Eyebrow>
              <h2 id="formulario-title" className="text-2xl sm:text-3xl font-bold text-[#111a4a]">
                Cuéntanos tu caso
              </h2>
              <p className="text-base text-[#5c606b] leading-relaxed">
                Completa el formulario en 3 pasos. Revisamos la información y te contactamos para agendar
                tu estudio inicial de 45 minutos.
              </p>
            </div>
            <div className="space-y-3">
              <h3 className="text-sm font-bold text-[#111a4a]">Qué pasa después</h3>
              <ol className="space-y-2 text-sm text-[#3b3e47] list-decimal pl-5">
                <li>Te escribimos por el canal que elijas.</li>
                <li>Pagas $70.000 por transferencia y agendamos.</li>
                <li>Hacemos la sesión virtual de 45 minutos.</li>
              </ol>
            </div>
            <div className="flex items-start gap-3 border-t border-[#e3e4e8] pt-5">
              <ShieldCheck className="w-5 h-5 text-[#167e6c] shrink-0 mt-0.5" aria-hidden="true" />
              <p className="text-sm text-[#5c606b] leading-relaxed">
                <strong className="text-[#111a4a]">Tus datos, protegidos.</strong> Solo pedimos lo necesario
                para contactarte (Ley 1581 de 2012). No envíes cédulas ni historias clínicas en este paso.
              </p>
            </div>
            <WhatsAppCta
              message="Hola, NEXO Reclamaciones. Prefiero contarles mi caso por aquí: un tercero me causó un daño."
              label="Prefiero contarlo por WhatsApp"
              className="w-full"
            />
          </div>
          <div className="lg:col-span-8">
            <IntakeWizard
              draft={draft}
              onUpdateDraft={onUpdateDraft}
              onSubmitIntake={onSubmitIntake}
              onNavigate={onNavigate}
            />
          </div>
        </div>
      </section>

      {/* 9. FAQ */}
      <section className="py-14 md:py-20" aria-labelledby="faq-title">
        <div className="max-w-[860px] mx-auto px-4 sm:px-6 space-y-8">
          <div className="space-y-3">
            <Eyebrow>Respuestas claras</Eyebrow>
            <h2 id="faq-title" className="text-2xl sm:text-3xl font-bold text-[#111a4a]">
              Preguntas frecuentes
            </h2>
          </div>
          <div className="divide-y divide-[#e3e4e8] border-y border-[#e3e4e8]">
            {FAQS.map((item) => (
              <details key={item.q} className="group py-1">
                <summary className="flex items-center justify-between gap-4 py-4 cursor-pointer list-none text-base font-semibold text-[#111a4a] [&::-webkit-details-marker]:hidden">
                  <span>{item.q}</span>
                  <ChevronDown className="w-5 h-5 text-[#5c606b] shrink-0 transition-transform group-open:rotate-180" aria-hidden="true" />
                </summary>
                <p className="pb-5 text-sm text-[#3b3e47] leading-relaxed">{item.a}</p>
              </details>
            ))}
          </div>
          <div className="flex flex-col sm:flex-row sm:items-center gap-4">
            <PrimaryCta href={FORM_ANCHOR} />
            <AppLink to="/preguntas-frecuentes" onNavigate={onNavigate} className="text-sm font-semibold text-[#1e4199] hover:underline">
              Ver todas las preguntas
            </AppLink>
          </div>
          <LimitsNote />
        </div>
      </section>
    </div>
  );
};
