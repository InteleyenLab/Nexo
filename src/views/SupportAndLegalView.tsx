import React, { useState } from 'react';
import {
  ChevronDown,
  ChevronUp,
  MessageSquare,
  Clock,
  MapPin,
  ShieldCheck,
  ArrowRight,
  Mail
} from 'lucide-react';
import {
  FAQ_ITEMS,
  IntakeDraft,
  IntakeSubmission,
  buildWhatsAppUrl
} from '../data/nexoData';
import { IntakeWizard } from '../components/IntakeWizard';

interface SupportAndLegalViewProps {
  mode: 'faq' | 'contacto' | 'privacidad' | 'tratamiento-datos' | 'terminos';
  onNavigate: (path: string) => void;
  draft: IntakeDraft;
  onUpdateDraft: (partial: Partial<IntakeDraft>) => void;
  onSubmitIntake: (submission: IntakeSubmission) => void;
}

export const SupportAndLegalView: React.FC<SupportAndLegalViewProps> = ({
  mode,
  onNavigate,
  draft,
  onUpdateDraft,
  onSubmitIntake
}) => {
  const [selectedFaqCat, setSelectedFaqCat] = useState<string>('all');
  const [openFaqId, setOpenFaqId] = useState<string>('faq-1');

  if (mode === 'faq') {
    const categories = [
      { id: 'all', label: 'Todas las dudas' },
      { id: 'general', label: 'General y casos' },
      { id: 'alcance', label: 'Alcance y resultados' },
      { id: 'honorarios', label: 'Tarifas y pagos' },
      { id: 'documentos', label: 'Documentos y privacidad' },
      { id: 'legal', label: 'Marco jurídico' }
    ];

    const filteredFaqs =
      selectedFaqCat === 'all'
        ? FAQ_ITEMS
        : FAQ_ITEMS.filter((f) => f.category === selectedFaqCat);

    return (
      <div className="bg-white">
        <section className="bg-[#F4F7FA] border-b border-[#DCE4EC] py-12 md:py-16">
          <div className="max-w-[1000px] mx-auto px-4 sm:px-6 space-y-4">
            <div className="text-xs font-semibold text-[#1769AA] tracking-wide">
              TRANSPARENCIA Y CLARIDAD
            </div>
            <h1 className="text-[32px] sm:text-[42px] font-extrabold text-[#10243A] leading-tight">
              Preguntas frecuentes (FAQs)
            </h1>
            <p className="text-base text-[#637386] max-w-2xl leading-relaxed">
              Respondemos de forma directa y sin tecnicismos las dudas más frecuentes sobre qué hacemos, cuánto cuesta la Orientación Inicial ($70.000 COP) y cuáles son los límites del servicio.
            </p>
          </div>
        </section>

        <section className="py-12 md:py-16 border-b border-[#DCE4EC]">
          <div className="max-w-[1000px] mx-auto px-4 sm:px-6 space-y-8">
            <div className="flex flex-wrap items-center gap-1.5 bg-[#F4F7FA] p-1.5 rounded-[10px] border border-[#DCE4EC]">
              {categories.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setSelectedFaqCat(cat.id)}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-[8px] transition-colors ${
                    selectedFaqCat === cat.id
                      ? 'bg-[#10243A] text-white'
                      : 'text-[#637386] hover:text-[#10243A]'
                  }`}
                >
                  {cat.label}
                </button>
              ))}
            </div>

            <div className="space-y-3">
              {filteredFaqs.map((faq) => {
                const isOpen = openFaqId === faq.id;
                return (
                  <div
                    key={faq.id}
                    className="bg-white border border-[#DCE4EC] rounded-[10px] overflow-hidden"
                  >
                    <button
                      type="button"
                      onClick={() => setOpenFaqId(isOpen ? '' : faq.id)}
                      className="w-full px-6 py-4 text-left flex items-center justify-between gap-4 hover:bg-[#F4F7FA]/60 transition-colors"
                    >
                      <span className="text-base font-bold text-[#10243A]">{faq.question}</span>
                      {isOpen ? (
                        <ChevronUp className="w-4 h-4 text-[#1769AA] shrink-0" />
                      ) : (
                        <ChevronDown className="w-4 h-4 text-[#637386] shrink-0" />
                      )}
                    </button>
                    {isOpen && (
                      <div className="px-6 pb-5 pt-2 text-sm text-[#637386] leading-relaxed border-t border-[#DCE4EC]/60">
                        {faq.answer}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            <div className="bg-[#F4F7FA] border border-[#DCE4EC] rounded-[12px] p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div>
                <h3 className="text-base font-bold text-[#10243A]">
                  ¿Tienes otra duda puntual sobre tu caso?
                </h3>
                <p className="text-xs text-[#637386] mt-0.5">
                  Escríbenos o envía tu ficha preliminar para darte una respuesta adaptada a tu situación.
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('/contacto')}
                className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#1769AA] hover:bg-[#10243A] text-white text-xs font-semibold rounded-[8px] transition-colors whitespace-nowrap"
              >
                <span>Ir a Contacto y Evaluación</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </section>
      </div>
    );
  }

  if (mode === 'contacto') {
    return (
      <div className="bg-white">
        <section className="bg-[#F4F7FA] border-b border-[#DCE4EC] py-12 md:py-16">
          <div className="max-w-[1200px] mx-auto px-4 sm:px-6 space-y-4">
            <div className="text-xs font-semibold text-[#1769AA] tracking-wide">
              CANALES DE ATENCIÓN Y RECEPCIÓN DE CASOS
            </div>
            <h1 className="text-[32px] sm:text-[42px] font-extrabold text-[#10243A] leading-tight">
              Contacto y solicitud de orientación
            </h1>
            <p className="text-base text-[#637386] max-w-2xl leading-relaxed">
              Cuéntanos tu caso a través del formulario estructurado en 3 pasos o inicia una conversación directa por nuestro canal de WhatsApp Business.
            </p>
          </div>
        </section>

        <section className="py-12 md:py-16 border-b border-[#DCE4EC]">
          <div className="max-w-[1200px] mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            <div className="lg:col-span-5 space-y-6">
              <div className="bg-[#F4F7FA] border border-[#DCE4EC] rounded-[12px] p-6 space-y-5">
                <h2 className="text-lg font-bold text-[#10243A]">
                  Información de atención directa
                </h2>

                <div className="space-y-4 text-xs sm:text-sm">
                  <div className="flex items-start gap-3">
                    <MessageSquare className="w-4 h-4 text-[#16845B] shrink-0 mt-1" />
                    <div>
                      <span className="font-bold text-[#10243A] block">WhatsApp Business</span>
                      <span className="text-[#637386] block mt-0.5">
                        Atención inicial, agendamiento de orientación y seguimiento de casos activos.
                      </span>
                      <a
                        href={buildWhatsAppUrl(
                          'Hola NEXO Reclamaciones, me comunico desde la página de Contacto para solicitar orientación.'
                        )}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-xs font-semibold text-[#1769AA] hover:underline mt-1.5"
                      >
                        <span>Iniciar chat en WhatsApp →</span>
                      </a>
                    </div>
                  </div>

                  <div className="flex items-start gap-3 pt-3 border-t border-[#DCE4EC]">
                    <Mail className="w-4 h-4 text-[#1769AA] shrink-0 mt-1" />
                    <div>
                      <span className="font-bold text-[#10243A] block">Correo de orientación</span>
                      <a
                        href="mailto:orientacion@nexoreclamaciones.co"
                        className="text-[#1769AA] hover:underline block mt-0.5 font-medium"
                      >
                        orientacion@nexoreclamaciones.co
                      </a>
                    </div>
                  </div>

                  <div className="flex items-start gap-3 pt-3 border-t border-[#DCE4EC]">
                    <Clock className="w-4 h-4 text-[#1769AA] shrink-0 mt-1" />
                    <div>
                      <span className="font-bold text-[#10243A] block">Horario de atención</span>
                      <span className="text-[#637386] block mt-0.5">
                        Lunes a Viernes: 8:00 a.m. – 6:00 p.m. · Sábados: 9:00 a.m. – 1:00 p.m.
                      </span>
                    </div>
                  </div>

                  <div className="flex items-start gap-3 pt-3 border-t border-[#DCE4EC]">
                    <MapPin className="w-4 h-4 text-[#1769AA] shrink-0 mt-1" />
                    <div>
                      <span className="font-bold text-[#10243A] block">Cobertura de atención</span>
                      <span className="text-[#637386] block mt-0.5">
                        Atención digital a nivel nacional en Colombia (sesiones virtuales y revisión documental remota).
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="bg-white border border-[#DCE4EC] rounded-[12px] p-5 flex items-start gap-3">
                <ShieldCheck className="w-5 h-5 text-[#16A6A1] shrink-0 mt-0.5" />
                <div className="text-xs text-[#637386] leading-relaxed">
                  <strong className="text-[#10243A] block mb-1">
                    Protección de información sensible (Ley 1581)
                  </strong>
                  Por tu seguridad, en este primer contacto no envíes copias de documentos de identidad, historias clínicas ni escrituras. Solo recolectamos los datos indispensables para evaluar preliminarmente tu consulta.
                </div>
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
        </section>
      </div>
    );
  }

  // Vistas Legales: /politica-de-privacidad, /tratamiento-de-datos, /terminos-y-condiciones
  const legalContent = {
    privacidad: {
      kicker: 'PRIVACIDAD Y SEGURIDAD DE LA INFORMACIÓN',
      title: 'Política de Privacidad y Minimización de Datos',
      intro:
        'En NEXO Reclamaciones protegemos la confidencialidad de las personas y comercios que nos consultan. Aplicamos controles estrictos de minimización de datos desde el primer contacto.',
      blocks: [
        {
          heading: '1. Principio de minimización en etapa inicial (Intake)',
          body: 'Nuestros formularios públicos están diseñados exclusivamente para comprender el contexto general del incidente (categoría del daño, ciudad, fecha aproximada y descripción breve). Está expresamente prohibido solicitar o recolectar a través de formularios abiertos historias clínicas, documentos de identidad o expedientes sensibles.'
        },
        {
          heading: '2. Recepción controlada de soportes y evidencias',
          body: 'Únicamente cuando el cliente decide contratar una Orientación Inicial o formalizar el servicio de Acompañamiento y Gestión, se habilitan canales seguros y privados para la revisión de fotografías, cotizaciones, informes de tránsito o documentos de propiedad estrictamente necesarios para estructurar el expediente.'
        },
        {
          heading: '3. Acceso restringido y no publicación',
          body: 'Ningún documento de un cliente se almacena en enlaces públicos abiertos ni se transfiere a terceros no autorizados. Los casos ilustrativos publicados en nuestro portal son escenarios pedagógicos anonimizados o ficticios.'
        }
      ]
    },
    'tratamiento-datos': {
      kicker: 'CUMPLIMIENTO NORMATIVO COLOMBIANO · LEY 1581 DE 2012',
      title: 'Política de Tratamiento de Datos Personales',
      intro:
        'En cumplimiento de la Ley Estatutaria 1581 de 2012 y sus decretos reglamentarios, informamos a los titulares las condiciones bajo las cuales recolectamos y tratamos sus datos personales.',
      blocks: [
        {
          heading: '1. Finalidad autorizada del tratamiento',
          body: 'Los datos de contacto y contexto suministrados voluntariamente por el usuario tienen como finalidad exclusiva: a) Realizar la evaluación preliminar de viabilidad del caso; b) Contactar al titular por WhatsApp, llamada o correo según su preferencia para agendar la Orientación Inicial; c) Formalizar contractualmente el servicio cuando sea solicitado; y d) Mantener informado al cliente sobre el seguimiento de su caso.'
        },
        {
          heading: '2. Derechos del titular de los datos (Habeas Data)',
          body: 'Como titular de tu información personal tienes derecho en cualquier momento a conocer, actualizar, rectificar y solicitar la supresión de tus datos, o revocar la autorización otorgada, enviando una solicitud a orientacion@nexoreclamaciones.co.'
        },
        {
          heading: '3. Conservación y eliminación segura',
          body: 'Los datos de consultas preliminares que no pasen a contratación se conservan únicamente durante el tiempo necesario para atender la solicitud y fines estadísticos internos anonimizados, aplicando protocolos seguros de eliminación.'
        }
      ]
    },
    terminos: {
      kicker: 'ALCANCE DEL SERVICIO Y LÍMITES LEGALES',
      title: 'Términos y Condiciones del Servicio de Orientación y Acompañamiento',
      intro:
        'La transparencia sobre lo que hacemos y lo que no hacemos es el pilar de nuestra relación con cada cliente. Te invitamos a leer el alcance formal de nuestros servicios.',
      blocks: [
        {
          heading: '1. Naturaleza del servicio y promesa comercial defendible',
          body: 'NEXO Reclamaciones presta servicios de orientación técnica, identificación y organización cronológica de evidencias, y acompañamiento administrativo en reclamaciones por daños causados por terceros. NEXO Reclamaciones NO es una compañía aseguradora ni garantiza la aprobación de indemnizaciones, montos específicos ni plazos de pago por parte de las aseguradoras.'
        },
        {
          heading: '2. Límites frente a la asesoría y representación jurídica reservada',
          body: 'Nuestros servicios de orientación y acompañamiento documental no sustituyen las actividades que la ley reserva exclusivamente a abogados titulados en ejercicio (tales como representación judicial, interposición de demandas, audiencias de conciliación en derecho o emisión de conceptos jurídicos vinculantes). Cuando un caso requiera actuación de un abogado o perito técnico especializado, informaremos oportunamente al cliente para su derivación transparente.'
        },
        {
          heading: '3. Formalización por escrito y estructura de honorarios',
          body: 'El Servicio A (Orientación Inicial) tiene una tarifa informada de referencia de COP $70.000. El Servicio B (Acompañamiento y Gestión) solo se inicia previa suscripción de un documento escrito que detalla el alcance, exclusiones, entregables, autorizaciones, honorarios y responsabilidades de ambas partes.'
        }
      ]
    }
  };

  const activeLegal =
    mode === 'privacidad'
      ? legalContent.privacidad
      : mode === 'tratamiento-datos'
      ? legalContent['tratamiento-datos']
      : legalContent.terminos;

  return (
    <div className="bg-white">
      <section className="bg-[#F4F7FA] border-b border-[#DCE4EC] py-12 md:py-16">
        <div className="max-w-[900px] mx-auto px-4 sm:px-6 space-y-4">
          <div className="text-xs font-semibold text-[#1769AA] tracking-wide">
            {activeLegal.kicker}
          </div>
          <h1 className="text-[28px] sm:text-[40px] font-extrabold text-[#10243A] leading-tight">
            {activeLegal.title}
          </h1>
          <p className="text-base text-[#637386] leading-relaxed">{activeLegal.intro}</p>
        </div>
      </section>

      <section className="py-12 md:py-16 border-b border-[#DCE4EC]">
        <div className="max-w-[900px] mx-auto px-4 sm:px-6 space-y-8">
          <div className="flex flex-wrap items-center gap-2 pb-4 border-b border-[#DCE4EC]">
            {[
              { path: '/politica-de-privacidad', label: 'Política de Privacidad' },
              { path: '/tratamiento-de-datos', label: 'Tratamiento de Datos (Ley 1581)' },
              { path: '/terminos-y-condiciones', label: 'Términos y Alcance' }
            ].map((tab) => (
              <button
                key={tab.path}
                type="button"
                onClick={() => onNavigate(tab.path)}
                className="px-3.5 py-2 text-xs font-semibold rounded-[8px] border border-[#DCE4EC] bg-[#F4F7FA] hover:bg-[#10243A] hover:text-white text-[#10243A] transition-colors"
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="space-y-6">
            {activeLegal.blocks.map((b, idx) => (
              <div
                key={idx}
                className="bg-white border border-[#DCE4EC] rounded-[12px] p-6 space-y-2"
              >
                <h2 className="text-lg font-bold text-[#10243A]">{b.heading}</h2>
                <p className="text-sm text-[#637386] leading-relaxed">{b.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};
