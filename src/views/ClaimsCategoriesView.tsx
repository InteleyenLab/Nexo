import React from 'react';
import {
  ArrowRight,
  ArrowLeft,
  CheckCircle2,
  AlertCircle,
  FileText,
  MessageSquare,
  Car,
  Building2,
  Store,
  HeartPulse,
  ShieldAlert
} from 'lucide-react';
import {
  CategoryId,
  DAMAGE_CATEGORIES,
  buildWhatsAppUrl
} from '../data/nexoData';
import { PrimaryCta, SECONDARY_BUTTON_CLASSES, WhatsAppCta } from '../components/ui';
import { EvidenceChecklist } from '../components/EvidenceChecklist';

interface ClaimsCategoriesViewProps {
  selectedSlug?: string;
  onNavigate: (path: string) => void;
  onStartIntakeWithCategory: (category: CategoryId) => void;
}

export const ClaimsCategoriesView: React.FC<ClaimsCategoriesViewProps> = ({
  selectedSlug,
  onNavigate,
  onStartIntakeWithCategory
}) => {
  const getCategoryIcon = (id: CategoryId) => {
    switch (id) {
      case 'vehiculos':
        return <Car className="w-5 h-5 text-[#1e4199]" />;
      case 'propiedades':
        return <Building2 className="w-5 h-5 text-[#1e4199]" />;
      case 'negocios':
        return <Store className="w-5 h-5 text-[#1e4199]" />;
      case 'lesiones':
        return <HeartPulse className="w-5 h-5 text-[#1e4199]" />;
      default:
        return <FileText className="w-5 h-5 text-[#1e4199]" />;
    }
  };

  // Si hay un slug específico (/que-reclamamos/vehiculos, etc.), mostramos la página individual de categoría
  const activeCategory = selectedSlug
    ? DAMAGE_CATEGORIES.find((c) => c.slug === selectedSlug)
    : undefined;

  if (activeCategory) {
    return (
      <div className="bg-white">
        {/* Header de Categoría Individual */}
        <section className="bg-[#f6f6f8] border-b border-[#e3e4e8] py-12 md:py-16">
          <div className="max-w-[1200px] mx-auto px-4 sm:px-6 space-y-6">
            <div className="flex items-center gap-2 text-xs text-[#5c606b]">
              <button
                type="button"
                onClick={() => onNavigate('/que-reclamamos')}
                className="inline-flex items-center gap-1 min-h-11 text-[#1e4199] font-semibold hover:underline"
              >
                <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Qué reclamamos</span>
              </button>
              <span aria-hidden="true">/</span>
              <span className="text-[#111a4a] font-medium">{activeCategory.title}</span>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              <div className="lg:col-span-8 space-y-4">
                <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#1e4199]">
                  {getCategoryIcon(activeCategory.id)}
                  <span>Categoría de reclamación de terceros</span>
                </div>
                <h1 className="text-[clamp(1.625rem,6.5vw,2.625rem)] font-semibold text-[#111a4a] leading-tight">
                  {activeCategory.title}
                </h1>
                <p className="text-base text-[#5c606b] leading-relaxed">
                  {activeCategory.description}
                </p>
              </div>

              <div className="lg:col-span-4 bg-white border border-[#e3e4e8] rounded-[8px] p-6 space-y-4">
                <span className="text-sm font-semibold text-[#111a4a] block">
                  ¿Sufriste un daño en esta categoría?
                </span>
                <p className="text-sm text-[#5c606b] leading-relaxed">
                  Inicia la evaluación preliminar para revisar qué evidencias tienes y definir la ruta más clara.
                </p>
                <PrimaryCta
                  onClick={() => onStartIntakeWithCategory(activeCategory.id)}
                  className="w-full text-center"
                />
                <WhatsAppCta
                  message={activeCategory.whatsappPreFill}
                  label="Consultar por WhatsApp"
                  className="w-full text-center"
                />
              </div>
            </div>
          </div>
        </section>

        {/* Cuerpo de la categoría: Ejemplos, Documentos, Límites y FAQs */}
        <section className="py-12 md:py-16 border-b border-[#e3e4e8]">
          <div className="max-w-[1200px] mx-auto px-4 sm:px-6 space-y-12">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* Ejemplos atendibles */}
              <div className="bg-white border border-[#e3e4e8] rounded-[8px] p-6 sm:p-8 space-y-5">
                <span className="text-xs font-semibold text-[#1e4199]">
                  Situaciones frecuentes
                </span>
                <h2 className="text-xl sm:text-2xl font-semibold text-[#111a4a]">
                  Ejemplos de casos que podemos evaluar preliminarmente
                </h2>
                <ul className="space-y-3.5">
                  {activeCategory.examples.map((ex, idx) => (
                    <li key={idx} className="flex items-start gap-3 text-sm text-[#111a4a]">
                      <CheckCircle2 className="w-4 h-4 text-[#167e6c] shrink-0 mt-1" aria-hidden="true" />
                      <span className="leading-relaxed">{ex}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Límites y alcance transparente */}
              <div className="bg-[#f6f6f8] border border-[#e3e4e8] rounded-[8px] p-6 sm:p-8 space-y-5">
                <span className="text-xs font-semibold text-[#5c606b]">
                  Transparencia y alcance
                </span>
                <h2 className="text-xl sm:text-2xl font-semibold text-[#111a4a]">
                  Condiciones y límites que debes conocer desde el inicio
                </h2>
                <ul className="space-y-3.5">
                  {activeCategory.limitsAndScope.map((lim, idx) => (
                    <li key={idx} className="flex items-start gap-3 text-sm text-[#5c606b]">
                      <AlertCircle className="w-4 h-4 text-[#1e4199] shrink-0 mt-1" aria-hidden="true" />
                      <span className="leading-relaxed text-[#111a4a]">{lim}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Checklist interactivo preseleccionado en esta categoría */}
            <EvidenceChecklist
              initialCategory={activeCategory.id}
              onStartIntakeWithCategory={onStartIntakeWithCategory}
            />

            {/* FAQs específicas de la categoría */}
            {activeCategory.faqs.length > 0 && (
              <div className="bg-[#f6f6f8] border border-[#e3e4e8] rounded-[8px] p-6 sm:p-8 space-y-6">
                <div>
                  <span className="text-xs font-semibold text-[#1e4199]">
                    Dudas específicas
                  </span>
                  <h2 className="text-xl sm:text-2xl font-semibold text-[#111a4a] mt-1">
                    Preguntas frecuentes sobre {activeCategory.title}
                  </h2>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {activeCategory.faqs.map((faq, idx) => (
                    <div
                      key={idx}
                      className="bg-white border border-[#e3e4e8] rounded-[8px] p-5 space-y-2"
                    >
                      <h3 className="text-sm font-semibold text-[#111a4a]">{faq.question}</h3>
                      <p className="text-sm text-[#5c606b] leading-relaxed">{faq.answer}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Navegación a otras categorías */}
            <div className="pt-4 flex flex-wrap items-center justify-between gap-4 border-t border-[#e3e4e8]">
              <span className="text-sm font-semibold text-[#5c606b]">
                Explorar otras categorías de daños:
              </span>
              <div className="flex flex-wrap items-center gap-2">
                {DAMAGE_CATEGORIES.filter((c) => c.id !== activeCategory.id).map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => onNavigate(`/que-reclamamos/${cat.slug}`)}
                    className={SECONDARY_BUTTON_CLASSES}
                  >
                    {cat.shortTitle} →
                  </button>
                ))}
              </div>
            </div>
          </div>
        </section>
      </div>
    );
  }

  // Vista general "/que-reclamamos"
  return (
    <div className="bg-white">
      <section className="bg-[#f6f6f8] border-b border-[#e3e4e8] py-12 md:py-16">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 space-y-4">
          <div className="text-xs font-semibold text-[#1e4199]">
            Qué reclamamos · alcance de evaluación
          </div>
          <h1 className="text-[clamp(1.625rem,6.5vw,2.625rem)] font-semibold text-[#111a4a] leading-tight max-w-3xl">
            Tipos de casos y daños causados por terceros que revisamos
          </h1>
          <p className="text-base text-[#5c606b] max-w-3xl leading-relaxed">
            Orientamos a personas naturales y pequeños negocios que han sufrido daños atribuibles a un tercero y que podrían estar cubiertos por una póliza de responsabilidad civil u otro seguro aplicable. No todos los eventos implican cobertura; cada situación requiere evaluación preliminar.
          </p>
        </div>
      </section>

      <section className="py-12 md:py-16 border-b border-[#e3e4e8]">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 space-y-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {DAMAGE_CATEGORIES.map((cat, idx) => (
              <div
                key={cat.id}
                className="bg-white border border-[#e3e4e8] rounded-[8px] p-6 sm:p-8 flex flex-col justify-between space-y-6"
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="inline-flex items-center gap-2.5">
                      <div className="w-10 h-10 rounded-[8px] bg-[#f6f6f8] border border-[#e3e4e8] flex items-center justify-center">
                        {getCategoryIcon(cat.id)}
                      </div>
                      <div>
                        <span className="text-xs font-semibold text-[#5c606b] tabular-nums block">
                          Categoría 0{idx + 1}
                        </span>
                        <h2 className="text-xl font-semibold text-[#111a4a]">{cat.title}</h2>
                      </div>
                    </div>
                  </div>

                  <p className="text-sm text-[#5c606b] leading-relaxed">{cat.description}</p>

                  <div className="space-y-2 pt-2">
                    <span className="text-sm font-semibold text-[#111a4a] block">
                      Ejemplos habituales:
                    </span>
                    <ul className="space-y-1.5">
                      {cat.examples.map((ex, i) => (
                        <li key={i} className="text-sm text-[#111a4a] flex items-start gap-2">
                          <CheckCircle2 className="w-3.5 h-3.5 text-[#167e6c] shrink-0 mt-1" aria-hidden="true" />
                          <span>{ex}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="pt-5 border-t border-[#e3e4e8] flex flex-wrap items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => onNavigate(`/que-reclamamos/${cat.slug}`)}
                    className="inline-flex items-center gap-1.5 min-h-11 text-sm font-semibold text-[#1e4199] hover:underline text-left"
                  >
                    <span>Ver documentos requeridos y preguntas frecuentes</span>
                    <ArrowRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  </button>

                  <button
                    type="button"
                    onClick={() => onStartIntakeWithCategory(cat.id)}
                    className="w-full md:w-auto text-center px-4 py-2.5 min-h-11 bg-[#111a4a] hover:bg-[#0b1236] text-white text-sm font-semibold rounded-[8px] transition-colors"
                  >
                    Evaluar mi caso
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Nota de advertencia ética y legal */}
          <div className="bg-[#f6f6f8] border border-[#e3e4e8] rounded-[8px] p-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div className="flex items-start gap-3.5">
              <ShieldAlert className="w-6 h-6 text-[#1e4199] shrink-0 mt-0.5" aria-hidden="true" />
              <div className="space-y-1">
                <h3 className="text-sm font-semibold text-[#111a4a]">
                  Cuándo te diremos que no
                </h3>
                <p className="text-sm text-[#5c606b] leading-relaxed max-w-3xl">
                  Esta lista es orientativa. Si tras revisar preliminarmente tu caso observamos que no existe responsabilidad demostrable de un tercero, no hay evidencia suficiente o el asunto requiere un litigio judicial directo por parte de un abogado, te lo diremos en la primera etapa.
                </p>
              </div>
            </div>
            <PrimaryCta
              onClick={() => onStartIntakeWithCategory('vehiculos')}
              className="w-full md:w-auto text-center shrink-0"
            />
          </div>
        </div>
      </section>
    </div>
  );
};
