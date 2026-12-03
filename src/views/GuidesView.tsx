import React, { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  AlertTriangle,
  CheckSquare,
  Square,
  Printer
} from 'lucide-react';
import {
  EDUCATIONAL_GUIDES,
  CategoryId
} from '../data/nexoData';
import { EvidenceChecklist } from '../components/EvidenceChecklist';

interface GuidesViewProps {
  selectedGuideSlug?: string;
  onNavigate: (path: string) => void;
  onStartIntakeWithCategory: (category: CategoryId) => void;
}

export const GuidesView: React.FC<GuidesViewProps> = ({
  selectedGuideSlug,
  onNavigate,
  onStartIntakeWithCategory
}) => {
  const [checkedGuideItems, setCheckedGuideItems] = useState<Record<string, boolean>>({});
  const [categoryFilter, setCategoryFilter] = useState<string>('all');

  const activeGuide = selectedGuideSlug
    ? EDUCATIONAL_GUIDES.find((g) => g.slug === selectedGuideSlug)
    : undefined;

  const toggleItem = (key: string) => {
    setCheckedGuideItems((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  if (activeGuide) {
    return (
      <div className="bg-white">
        {/* Header del Artículo */}
        <section className="bg-[#F4F7FA] border-b border-[#DCE4EC] py-12 md:py-16">
          <div className="max-w-[1000px] mx-auto px-4 sm:px-6 space-y-5">
            <div className="flex items-center gap-2 text-xs text-[#637386]">
              <button
                type="button"
                onClick={() => onNavigate('/guias')}
                className="inline-flex items-center gap-1 text-[#1769AA] font-semibold hover:underline"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Guías y recursos</span>
              </button>
              <span aria-hidden="true">/</span>
              <span className="text-[#10243A] font-medium truncate">{activeGuide.category}</span>
            </div>

            <div className="text-xs text-[#637386] flex items-center gap-2">
              <span className="font-semibold text-[#1769AA]">{activeGuide.category}</span>
              <span aria-hidden="true">·</span>
              <span>{activeGuide.readTime}</span>
              <span aria-hidden="true">·</span>
              <span>{activeGuide.updatedAt}</span>
            </div>

            <h1 className="text-[28px] sm:text-[40px] font-extrabold text-[#10243A] leading-tight">
              {activeGuide.title}
            </h1>

            <p className="text-base sm:text-lg text-[#637386] leading-relaxed">
              {activeGuide.excerpt}
            </p>
          </div>
        </section>

        {/* Contenido del Artículo */}
        <section className="py-12 md:py-16 border-b border-[#DCE4EC]">
          <div className="max-w-[1000px] mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            <div className="lg:col-span-8 space-y-8">
              {/* Puntos clave */}
              <div className="bg-[#F4F7FA] border border-[#DCE4EC] rounded-[12px] p-6 space-y-3">
                <span className="text-xs font-bold text-[#1769AA] uppercase tracking-wider">
                  Ideas clave de esta guía
                </span>
                <ul className="space-y-2.5">
                  {activeGuide.keyTakeaways.map((tk, idx) => (
                    <li key={idx} className="text-sm text-[#10243A] flex items-start gap-2.5">
                      <CheckCircle2 className="w-4 h-4 text-[#16A6A1] shrink-0 mt-0.5" />
                      <span>{tk}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Secciones editoriales */}
              <div className="space-y-8">
                {activeGuide.sections.map((sec, idx) => (
                  <div key={idx} className="space-y-3">
                    <h2 className="text-xl sm:text-2xl font-bold text-[#10243A]">
                      {sec.heading}
                    </h2>
                    <p className="text-sm sm:text-base text-[#10243A] leading-relaxed">
                      {sec.body}
                    </p>
                    {sec.bullets && (
                      <ul className="space-y-2 pt-2 pl-1">
                        {sec.bullets.map((b, i) => (
                          <li key={i} className="text-sm text-[#637386] flex items-start gap-2.5">
                            <span className="text-[#1769AA] font-bold">•</span>
                            <span className="text-[#10243A]">{b}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                ))}
              </div>

              {/* Errores comunes a evitar */}
              <div className="bg-white border border-[#DCE4EC] rounded-[12px] p-6 space-y-4">
                <div className="flex items-center gap-2 text-xs font-bold text-[#C88918] uppercase tracking-wider">
                  <AlertTriangle className="w-4 h-4" />
                  <span>Errores frecuentes que debes evitar</span>
                </div>
                <ul className="space-y-2.5">
                  {activeGuide.commonMistakes.map((err, idx) => (
                    <li key={idx} className="text-sm text-[#10243A] flex items-start gap-2.5">
                      <span className="text-[#C83C45] font-bold">×</span>
                      <span>{err}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Columna lateral: Checklist interactivo de la guía + CTA */}
            <div className="lg:col-span-4 space-y-6">
              <div className="bg-[#F4F7FA] border border-[#DCE4EC] rounded-[12px] p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-[#10243A] uppercase tracking-wider">
                    Checklist de Verificación
                  </span>
                  <button
                    type="button"
                    onClick={() => window.print()}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#1769AA] hover:underline"
                  >
                    <Printer className="w-3.5 h-3.5" />
                    <span>Imprimir</span>
                  </button>
                </div>
                <p className="text-xs text-[#637386]">
                  Marca cada punto a medida que avances en la preparación de tu caso:
                </p>

                <div className="space-y-2">
                  {activeGuide.checklistItems.map((item, idx) => {
                    const key = `${activeGuide.slug}-${idx}`;
                    const checked = !!checkedGuideItems[key];
                    return (
                      <button
                        key={key}
                        type="button"
                        onClick={() => toggleItem(key)}
                        className={`w-full text-left p-3 rounded-[8px] border text-xs flex items-start gap-2.5 transition-colors ${
                          checked
                            ? 'bg-white border-[#16A6A1] text-[#10243A]'
                            : 'bg-white border-[#DCE4EC] text-[#10243A]'
                        }`}
                      >
                        {checked ? (
                          <CheckSquare className="w-4 h-4 text-[#16A6A1] shrink-0 mt-0.5" />
                        ) : (
                          <Square className="w-4 h-4 text-[#637386] shrink-0 mt-0.5" />
                        )}
                        <span className={checked ? 'line-through text-[#637386]' : ''}>
                          {item}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="bg-[#10243A] text-white rounded-[12px] p-6 space-y-4">
                <span className="text-xs font-bold text-[#16A6A1] uppercase tracking-wider">
                  ¿Necesitas apoyo en tu caso?
                </span>
                <h3 className="text-lg font-bold text-white">
                  Solicita tu Orientación Inicial ($70.000 COP)
                </h3>
                <p className="text-xs text-white/80 leading-relaxed">
                  Revisamos preliminarmente tus evidencias y te entregamos la hoja de ruta exacta para tu situación.
                </p>
                <button
                  type="button"
                  onClick={() => onStartIntakeWithCategory('vehiculos')}
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 bg-[#1769AA] hover:bg-white hover:text-[#10243A] text-white text-xs font-semibold rounded-[8px] transition-colors"
                >
                  <span>Evaluar mi caso ahora</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        </section>
      </div>
    );
  }

  const categories = ['all', ...Array.from(new Set(EDUCATIONAL_GUIDES.map((g) => g.category)))];
  const filteredGuides =
    categoryFilter === 'all'
      ? EDUCATIONAL_GUIDES
      : EDUCATIONAL_GUIDES.filter((g) => g.category === categoryFilter);

  // Vista listado "/guias"
  return (
    <div className="bg-white">
      <section className="bg-[#F4F7FA] border-b border-[#DCE4EC] py-12 md:py-16">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 space-y-4">
          <div className="text-xs font-semibold text-[#1769AA] tracking-wide">
            EDUCACIÓN Y MÉTODO PROBATORIO
          </div>
          <h1 className="text-[32px] sm:text-[44px] font-extrabold text-[#10243A] leading-tight max-w-3xl">
            Guías prácticas y recursos para personas afectadas
          </h1>
          <p className="text-base text-[#637386] max-w-3xl leading-relaxed">
            Aprende qué hacer después de sufrir un daño causado por un tercero, cómo conservar tus evidencias, cómo estructurar una cronología clara y cómo entender las respuestas de una aseguradora.
          </p>
        </div>
      </section>

      <section className="py-12 md:py-16 border-b border-[#DCE4EC]">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 space-y-10">
          {/* Filtro interactivo */}
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-1.5 bg-[#F4F7FA] p-1.5 rounded-[10px] border border-[#DCE4EC]">
              {categories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategoryFilter(cat)}
                  className={`px-3.5 py-1.5 text-xs font-semibold rounded-[8px] transition-colors ${
                    categoryFilter === cat
                      ? 'bg-[#10243A] text-white'
                      : 'text-[#637386] hover:text-[#10243A]'
                  }`}
                >
                  {cat === 'all' ? 'Todas las guías' : cat}
                </button>
              ))}
            </div>
            <span className="text-xs text-[#637386] tabular-nums">
              Mostrando {filteredGuides.length} guías prácticas
            </span>
          </div>

          {/* Tarjetas de Guías */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {filteredGuides.map((guide) => (
              <div
                key={guide.slug}
                className="bg-white border border-[#DCE4EC] rounded-[12px] p-6 flex flex-col justify-between space-y-6 hover:border-[#1769AA] transition-colors"
              >
                <div className="space-y-3">
                  <div className="text-xs text-[#637386] flex items-center gap-2">
                    <span className="font-semibold text-[#1769AA]">{guide.category}</span>
                    <span aria-hidden="true">·</span>
                    <span>{guide.readTime}</span>
                  </div>

                  <h2 className="text-lg font-bold text-[#10243A] leading-snug">
                    {guide.title}
                  </h2>

                  <p className="text-xs text-[#637386] leading-relaxed">{guide.excerpt}</p>
                </div>

                <div className="pt-4 border-t border-[#DCE4EC] flex items-center justify-between">
                  <button
                    type="button"
                    onClick={() => onNavigate(`/guias/${guide.slug}`)}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1769AA] hover:underline"
                  >
                    <BookOpen className="w-3.5 h-3.5" />
                    <span>Leer guía y checklist</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Herramienta interactiva de checklist general */}
          <div className="pt-6">
            <EvidenceChecklist onStartIntakeWithCategory={onStartIntakeWithCategory} />
          </div>
        </div>
      </section>
    </div>
  );
};
