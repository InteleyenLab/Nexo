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
        <section className="bg-[#f6f6f8] border-b border-[#e3e4e8] py-12 md:py-16">
          <div className="max-w-[1000px] mx-auto px-4 sm:px-6 space-y-5">
            <div className="flex items-center gap-2 text-xs text-[#5c606b]">
              <button
                type="button"
                onClick={() => onNavigate('/guias')}
                className="inline-flex items-center gap-1 min-h-11 text-[#1e4199] font-semibold hover:underline"
              >
                <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Guías y recursos</span>
              </button>
              <span aria-hidden="true">/</span>
              <span className="text-[#111a4a] font-medium truncate">{activeGuide.category}</span>
            </div>

            <div className="text-xs text-[#5c606b] flex items-center gap-2">
              <span className="font-semibold text-[#1e4199]">{activeGuide.category}</span>
              <span aria-hidden="true">·</span>
              <span>{activeGuide.readTime}</span>
              <span aria-hidden="true">·</span>
              <span>{activeGuide.updatedAt}</span>
            </div>

            <h1 className="text-[clamp(1.625rem,6.5vw,2.5rem)] font-semibold text-[#111a4a] leading-tight">
              {activeGuide.title}
            </h1>

            <p className="text-base sm:text-lg text-[#5c606b] leading-relaxed">
              {activeGuide.excerpt}
            </p>
          </div>
        </section>

        {/* Contenido del Artículo */}
        <section className="py-12 md:py-16 border-b border-[#e3e4e8]">
          <div className="max-w-[1000px] mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            <div className="lg:col-span-8 space-y-8">
              {/* Puntos clave */}
              <div className="bg-[#f6f6f8] border border-[#e3e4e8] rounded-[8px] p-6 space-y-3">
                <span className="text-xs font-semibold text-[#1e4199]">
                  Ideas clave de esta guía
                </span>
                <ul className="space-y-2.5">
                  {activeGuide.keyTakeaways.map((tk, idx) => (
                    <li key={idx} className="text-sm text-[#111a4a] flex items-start gap-2.5">
                      <CheckCircle2 className="w-4 h-4 text-[#167e6c] shrink-0 mt-0.5" aria-hidden="true" />
                      <span>{tk}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Secciones editoriales */}
              <div className="space-y-8">
                {activeGuide.sections.map((sec, idx) => (
                  <div key={idx} className="space-y-3">
                    <h2 className="text-xl sm:text-2xl font-semibold text-[#111a4a]">
                      {sec.heading}
                    </h2>
                    <p className="text-sm sm:text-base text-[#111a4a] leading-relaxed">
                      {sec.body}
                    </p>
                    {sec.bullets && (
                      <ul className="space-y-2 pt-2 pl-1">
                        {sec.bullets.map((b, i) => (
                          <li key={i} className="text-sm text-[#5c606b] flex items-start gap-2.5">
                            <span className="text-[#1e4199] font-semibold" aria-hidden="true">•</span>
                            <span className="text-[#111a4a]">{b}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                ))}
              </div>

              {/* Errores comunes a evitar */}
              <div className="bg-white border border-[#e3e4e8] rounded-[8px] p-6 space-y-4">
                <div className="flex items-center gap-2 text-sm font-semibold text-[#8a5a00]">
                  <AlertTriangle className="w-4 h-4" aria-hidden="true" />
                  <span>Errores frecuentes que debes evitar</span>
                </div>
                <ul className="space-y-2.5">
                  {activeGuide.commonMistakes.map((err, idx) => (
                    <li key={idx} className="text-sm text-[#111a4a] flex items-start gap-2.5">
                      <span className="text-[#C83C45] font-semibold" aria-hidden="true">×</span>
                      <span>{err}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Columna lateral: Checklist interactivo de la guía + CTA */}
            <div className="lg:col-span-4 space-y-6">
              <div className="bg-[#f6f6f8] border border-[#e3e4e8] rounded-[8px] p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-semibold text-[#111a4a]">
                    Checklist de verificación
                  </span>
                  <button
                    type="button"
                    onClick={() => window.print()}
                    className="inline-flex items-center gap-1 min-h-11 text-sm font-semibold text-[#1e4199] hover:underline"
                  >
                    <Printer className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Imprimir</span>
                  </button>
                </div>
                <p className="text-sm text-[#5c606b]">
                  Marca lo que ya hiciste.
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
                        aria-pressed={checked}
                        className={`w-full text-left p-3 min-h-11 rounded-[8px] border text-sm flex items-start gap-2.5 transition-colors ${
                          checked
                            ? 'bg-white border-[#44b48b] text-[#111a4a]'
                            : 'bg-white border-[#e3e4e8] text-[#111a4a]'
                        }`}
                      >
                        {checked ? (
                          <CheckSquare className="w-4 h-4 text-[#167e6c] shrink-0 mt-0.5" aria-hidden="true" />
                        ) : (
                          <Square className="w-4 h-4 text-[#5c606b] shrink-0 mt-0.5" aria-hidden="true" />
                        )}
                        <span className={checked ? 'line-through text-[#5c606b]' : ''}>
                          {item}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="bg-[#111a4a] text-white rounded-[8px] p-6 space-y-4">
                <span className="text-xs font-semibold text-[#94efb7]">
                  ¿Necesitas apoyo en tu caso?
                </span>
                <h3 className="text-lg font-semibold text-white">
                  Estudiar mi caso · $70.000
                </h3>
                <p className="text-sm text-white/80 leading-relaxed">
                  Revisamos tus pruebas y te dejamos una ruta con los siguientes pasos para tu caso.
                </p>
                <button
                  type="button"
                  onClick={() => onStartIntakeWithCategory('vehiculos')}
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 min-h-11 bg-white hover:bg-[#f6f6f8] text-[#111a4a] text-sm font-semibold rounded-[8px] transition-colors text-center"
                >
                  <span>Evaluar mi caso ahora</span>
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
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
      <section className="bg-[#f6f6f8] border-b border-[#e3e4e8] py-12 md:py-16">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 space-y-4">
          <div className="text-xs font-semibold text-[#1e4199] ">
            Educación y método probatorio
          </div>
          <h1 className="text-[clamp(1.625rem,6.5vw,2.625rem)] font-semibold text-[#111a4a] leading-tight max-w-3xl">
            Guías prácticas y recursos para personas afectadas
          </h1>
          <p className="text-base text-[#5c606b] max-w-3xl leading-relaxed">
            Aprende qué hacer después de sufrir un daño causado por un tercero, cómo conservar tus evidencias, cómo estructurar una cronología clara y cómo entender las respuestas de una aseguradora.
          </p>
        </div>
      </section>

      <section className="py-12 md:py-16 border-b border-[#e3e4e8]">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 space-y-10">
          {/* Filtro interactivo */}
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div role="group" aria-label="Filtrar guías por categoría" className="flex flex-wrap items-center gap-1.5 bg-[#f6f6f8] p-1.5 rounded-[8px] border border-[#e3e4e8]">
              {categories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategoryFilter(cat)}
                  aria-pressed={categoryFilter === cat}
                  className={`px-3.5 py-2 min-h-11 text-sm font-semibold rounded-[8px] transition-colors ${
                    categoryFilter === cat
                      ? 'bg-[#111a4a] text-white'
                      : 'text-[#5c606b] hover:text-[#111a4a]'
                  }`}
                >
                  {cat === 'all' ? 'Todas las guías' : cat}
                </button>
              ))}
            </div>
            <span className="text-sm text-[#5c606b] tabular-nums">
              Mostrando {filteredGuides.length} guías prácticas
            </span>
          </div>

          {/* Tarjetas de Guías */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {filteredGuides.map((guide) => (
              <div
                key={guide.slug}
                className="bg-white border border-[#e3e4e8] rounded-[8px] p-6 flex flex-col justify-between space-y-6 hover:border-[#111a4a] transition-colors"
              >
                <div className="space-y-3">
                  <div className="text-xs text-[#5c606b] flex items-center gap-2">
                    <span className="font-semibold text-[#1e4199]">{guide.category}</span>
                    <span aria-hidden="true">·</span>
                    <span>{guide.readTime}</span>
                  </div>

                  <h2 className="text-lg font-semibold text-[#111a4a] leading-snug">
                    {guide.title}
                  </h2>

                  <p className="text-sm text-[#5c606b] leading-relaxed">{guide.excerpt}</p>
                </div>

                <div className="pt-4 border-t border-[#e3e4e8] flex items-center justify-between">
                  <button
                    type="button"
                    onClick={() => onNavigate(`/guias/${guide.slug}`)}
                    className="inline-flex items-center gap-1.5 min-h-11 text-sm font-semibold text-[#1e4199] hover:underline text-left"
                  >
                    <BookOpen className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Leer guía y checklist</span>
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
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
