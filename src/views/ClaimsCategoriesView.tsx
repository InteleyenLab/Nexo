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

  // Si hay un slug específico (/que-reclamamos/vehiculos, etc.), mostramos la página individual de categoría
  const activeCategory = selectedSlug
    ? DAMAGE_CATEGORIES.find((c) => c.slug === selectedSlug)
    : undefined;

  if (activeCategory) {
    return (
      <div className="bg-white">
        {/* Header de Categoría Individual */}
        <section className="bg-[#F4F7FA] border-b border-[#DCE4EC] py-12 md:py-16">
          <div className="max-w-[1200px] mx-auto px-4 sm:px-6 space-y-6">
            <div className="flex items-center gap-2 text-xs text-[#637386]">
              <button
                type="button"
                onClick={() => onNavigate('/que-reclamamos')}
                className="inline-flex items-center gap-1 text-[#1769AA] font-semibold hover:underline"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Qué reclamamos</span>
              </button>
              <span aria-hidden="true">/</span>
              <span className="text-[#10243A] font-medium">{activeCategory.title}</span>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              <div className="lg:col-span-8 space-y-4">
                <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#1769AA]">
                  {getCategoryIcon(activeCategory.id)}
                  <span>CATEGORÍA DE RECLAMACIÓN DE TERCEROS</span>
                </div>
                <h1 className="text-[32px] sm:text-[42px] font-extrabold text-[#10243A] leading-tight">
                  {activeCategory.title}
                </h1>
                <p className="text-base text-[#637386] leading-relaxed">
                  {activeCategory.description}
                </p>
              </div>

              <div className="lg:col-span-4 bg-white border border-[#DCE4EC] rounded-[12px] p-6 space-y-4">
                <span className="text-xs font-bold text-[#10243A] block">
                  ¿Sufriste un daño en esta categoría?
                </span>
                <p className="text-xs text-[#637386] leading-relaxed">
                  Inicia la evaluación preliminar para revisar qué evidencias tienes y definir la ruta más clara.
                </p>
                <button
                  type="button"
                  onClick={() => onStartIntakeWithCategory(activeCategory.id)}
                  className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 bg-[#1769AA] hover:bg-[#10243A] text-white text-xs sm:text-sm font-semibold rounded-[10px] transition-colors whitespace-nowrap"
                >
                  <span>Solicitar orientación para {activeCategory.shortTitle}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <a
                  href={buildWhatsAppUrl(activeCategory.whatsappPreFill)}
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

        {/* Cuerpo de la categoría: Ejemplos, Documentos, Límites y FAQs */}
        <section className="py-12 md:py-16 border-b border-[#DCE4EC]">
          <div className="max-w-[1200px] mx-auto px-4 sm:px-6 space-y-12">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* Ejemplos atendibles */}
              <div className="bg-white border border-[#DCE4EC] rounded-[12px] p-6 sm:p-8 space-y-5">
                <span className="text-xs font-bold text-[#1769AA] uppercase tracking-wider">
                  Situaciones Frecuentes
                </span>
                <h2 className="text-xl sm:text-2xl font-bold text-[#10243A]">
                  Ejemplos de casos que podemos evaluar preliminarmente
                </h2>
                <ul className="space-y-3.5">
                  {activeCategory.examples.map((ex, idx) => (
                    <li key={idx} className="flex items-start gap-3 text-sm text-[#10243A]">
                      <CheckCircle2 className="w-4 h-4 text-[#16A6A1] shrink-0 mt-1" />
                      <span className="leading-relaxed">{ex}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Límites y alcance transparente */}
              <div className="bg-[#F4F7FA] border border-[#DCE4EC] rounded-[12px] p-6 sm:p-8 space-y-5">
                <span className="text-xs font-bold text-[#637386] uppercase tracking-wider">
                  Transparencia y Alcance
                </span>
                <h2 className="text-xl sm:text-2xl font-bold text-[#10243A]">
                  Condiciones y límites que debes conocer desde el inicio
                </h2>
                <ul className="space-y-3.5">
                  {activeCategory.limitsAndScope.map((lim, idx) => (
                    <li key={idx} className="flex items-start gap-3 text-sm text-[#637386]">
                      <AlertCircle className="w-4 h-4 text-[#1769AA] shrink-0 mt-1" />
                      <span className="leading-relaxed text-[#10243A]">{lim}</span>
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
              <div className="bg-[#F4F7FA] border border-[#DCE4EC] rounded-[12px] p-6 sm:p-8 space-y-6">
                <div>
                  <span className="text-xs font-bold text-[#1769AA] uppercase tracking-wider">
                    Dudas Específicas
                  </span>
                  <h2 className="text-xl sm:text-2xl font-bold text-[#10243A] mt-1">
                    Preguntas frecuentes sobre {activeCategory.title}
                  </h2>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {activeCategory.faqs.map((faq, idx) => (
                    <div
                      key={idx}
                      className="bg-white border border-[#DCE4EC] rounded-[10px] p-5 space-y-2"
                    >
                      <h3 className="text-sm font-bold text-[#10243A]">{faq.question}</h3>
                      <p className="text-xs text-[#637386] leading-relaxed">{faq.answer}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Navegación a otras categorías */}
            <div className="pt-4 flex flex-wrap items-center justify-between gap-4 border-t border-[#DCE4EC]">
              <span className="text-xs font-semibold text-[#637386]">
                Explorar otras categorías de daños:
              </span>
              <div className="flex flex-wrap items-center gap-2">
                {DAMAGE_CATEGORIES.filter((c) => c.id !== activeCategory.id).map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => onNavigate(`/que-reclamamos/${cat.slug}`)}
                    className="px-3.5 py-2 text-xs font-semibold text-[#10243A] bg-[#F4F7FA] hover:bg-[#10243A] hover:text-white border border-[#DCE4EC] rounded-[8px] transition-colors"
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
      <section className="bg-[#F4F7FA] border-b border-[#DCE4EC] py-12 md:py-16">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 space-y-4">
          <div className="text-xs font-semibold text-[#1769AA] tracking-wide">
            QUÉ RECLAMAMOS · ALCANCE DE EVALUACIÓN
          </div>
          <h1 className="text-[32px] sm:text-[44px] font-extrabold text-[#10243A] leading-tight max-w-3xl">
            Tipos de casos y daños causados por terceros que revisamos
          </h1>
          <p className="text-base text-[#637386] max-w-3xl leading-relaxed">
            Orientamos a personas naturales y pequeños negocios que han sufrido daños atribuibles a un tercero y que podrían estar cubiertos por una póliza de responsabilidad civil u otro seguro aplicable. No todos los eventos implican cobertura; cada situación requiere evaluación preliminar.
          </p>
        </div>
      </section>

      <section className="py-12 md:py-16 border-b border-[#DCE4EC]">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 space-y-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {DAMAGE_CATEGORIES.map((cat, idx) => (
              <div
                key={cat.id}
                className="bg-white border border-[#DCE4EC] rounded-[12px] p-6 sm:p-8 flex flex-col justify-between space-y-6"
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="inline-flex items-center gap-2.5">
                      <div className="w-10 h-10 rounded-[10px] bg-[#F4F7FA] border border-[#DCE4EC] flex items-center justify-center">
                        {getCategoryIcon(cat.id)}
                      </div>
                      <div>
                        <span className="text-xs font-semibold text-[#637386] tabular-nums block">
                          CATEGORÍA 0{idx + 1}
                        </span>
                        <h2 className="text-xl font-bold text-[#10243A]">{cat.title}</h2>
                      </div>
                    </div>
                  </div>

                  <p className="text-sm text-[#637386] leading-relaxed">{cat.description}</p>

                  <div className="space-y-2 pt-2">
                    <span className="text-xs font-bold text-[#10243A] block">
                      Ejemplos habituales:
                    </span>
                    <ul className="space-y-1.5">
                      {cat.examples.map((ex, i) => (
                        <li key={i} className="text-xs text-[#10243A] flex items-start gap-2">
                          <CheckCircle2 className="w-3.5 h-3.5 text-[#16A6A1] shrink-0 mt-0.5" />
                          <span>{ex}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="pt-5 border-t border-[#DCE4EC] flex flex-wrap items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => onNavigate(`/que-reclamamos/${cat.slug}`)}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1769AA] hover:underline"
                  >
                    <span>Ver documentos requeridos y preguntas frecuentes</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>

                  <button
                    type="button"
                    onClick={() => onStartIntakeWithCategory(cat.id)}
                    className="px-4 py-2 bg-[#1769AA] hover:bg-[#10243A] text-white text-xs font-semibold rounded-[8px] transition-colors whitespace-nowrap"
                  >
                    Evaluar mi caso
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Nota de advertencia ética y legal */}
          <div className="bg-[#F4F7FA] border border-[#DCE4EC] rounded-[12px] p-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div className="flex items-start gap-3.5">
              <ShieldAlert className="w-6 h-6 text-[#1769AA] shrink-0 mt-0.5" />
              <div className="space-y-1">
                <h3 className="text-sm font-bold text-[#10243A]">
                  Criterio de evaluación honesta y realista
                </h3>
                <p className="text-xs text-[#637386] leading-relaxed max-w-3xl">
                  Esta lista es orientativa. Si tras revisar preliminarmente tu caso observamos que no existe responsabilidad demostrable de un tercero, no hay evidencia suficiente o el asunto requiere un litigio judicial directo por parte de un abogado, te lo informaremos con total franqueza en la primera etapa.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => onStartIntakeWithCategory('vehiculos')}
              className="px-5 py-3 bg-[#10243A] hover:bg-[#1769AA] text-white text-xs font-semibold rounded-[10px] transition-colors whitespace-nowrap shrink-0"
            >
              Solicitar orientación inicial →
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};
