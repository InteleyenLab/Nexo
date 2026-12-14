import React, { useState } from 'react';
import { CheckSquare, Square, FileCheck2, ArrowRight, Info } from 'lucide-react';
import { CategoryId, DAMAGE_CATEGORIES } from '../data/nexoData';

interface EvidenceChecklistProps {
  initialCategory?: CategoryId;
  onStartIntakeWithCategory: (category: CategoryId) => void;
}

export const EvidenceChecklist: React.FC<EvidenceChecklistProps> = ({
  initialCategory = 'vehiculos',
  onStartIntakeWithCategory
}) => {
  const [selectedCategory, setSelectedCategory] = useState<CategoryId>(initialCategory);
  const [checkedIds, setCheckedIds] = useState<Record<string, boolean>>({});

  const currentCat =
    DAMAGE_CATEGORIES.find((c) => c.id === selectedCategory) || DAMAGE_CATEGORIES[0];

  const toggleDoc = (id: string) => {
    setCheckedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const totalDocs = currentCat.recommendedDocs.length;
  const completedCount = currentCat.recommendedDocs.filter((d) => checkedIds[d.id]).length;

  return (
    <div className="bg-white border border-[#e3e4e8] rounded-[8px] p-6 md:p-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-[#e3e4e8]">
        <div>
          <div className="text-xs font-semibold text-[#167e6c] tracking-wide">
            CHECKLIST DE EVIDENCIAS
          </div>
          <h3 className="text-xl md:text-2xl font-bold text-[#111a4a] mt-1">
            Lista de pruebas para tu caso
          </h3>
          <p className="text-sm text-[#5c606b] mt-1">
            Marca los elementos con los que ya cuentas para conocer qué tan preparada está tu carpeta inicial.
          </p>
        </div>

        {/* Selector interactivo de categoría */}
        <div className="flex flex-wrap items-center gap-1.5 bg-[#f6f6f8] p-1.5 rounded-[8px] border border-[#e3e4e8]">
          {DAMAGE_CATEGORIES.filter((c) => c.id !== 'otros').map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setSelectedCategory(cat.id)}
              aria-pressed={selectedCategory === cat.id}
              className={`min-h-11 px-3.5 text-sm font-semibold rounded-[8px] transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#111a4a] ${
                selectedCategory === cat.id
                  ? 'bg-[#111a4a] text-white'
                  : 'text-[#5c606b] hover:text-[#111a4a]'
              }`}
            >
              {cat.shortTitle}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 pt-6 items-start">
        <div className="lg:col-span-8 space-y-3">
          {currentCat.recommendedDocs.map((doc) => {
            const isChecked = !!checkedIds[doc.id];
            return (
              <button
                key={doc.id}
                type="button"
                onClick={() => toggleDoc(doc.id)}
                aria-pressed={isChecked}
                className={`w-full text-left p-4 rounded-[8px] border transition-colors flex items-start gap-3.5 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#111a4a] ${
                  isChecked
                    ? 'border-[#44b48b] bg-[#44b48b]/[0.04]'
                    : 'border-[#e3e4e8] hover:border-[#111a4a]/50 bg-white'
                }`}
              >
                <div className="mt-0.5 text-[#1e4199] shrink-0">
                  {isChecked ? (
                    <CheckSquare className="w-5 h-5 text-[#167e6c]" aria-hidden="true" />
                  ) : (
                    <Square className="w-5 h-5 text-[#5c606b]" aria-hidden="true" />
                  )}
                </div>
                <div className="flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-sm font-bold text-[#111a4a]">{doc.label}</span>
                    <span className="text-xs text-[#5c606b]">
                      · {doc.essential ? 'Indispensable' : 'Recomendado'}
                    </span>
                  </div>
                  <p className="text-xs text-[#5c606b] mt-1 leading-relaxed">{doc.detail}</p>
                </div>
              </button>
            );
          })}
        </div>

        <div className="lg:col-span-4 bg-[#f6f6f8] border border-[#e3e4e8] rounded-[8px] p-5 space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[#5c606b]">TU CASO ESTÁ PREPARADO EN</span>
            <span className="text-sm font-bold text-[#111a4a] tabular-nums">
              {completedCount}/{totalDocs}
            </span>
          </div>

          <div className="w-full h-2 bg-[#e3e4e8] rounded-full overflow-hidden" role="progressbar" aria-label="Pruebas marcadas" aria-valuemin={0} aria-valuemax={totalDocs} aria-valuenow={completedCount}>
            <div
              className="h-full bg-[#44b48b] transition-all duration-200"
              style={{ width: `${Math.round((completedCount / totalDocs) * 100)}%` }}
            />
          </div>

          <div className="text-xs text-[#111a4a] leading-relaxed space-y-2">
            {completedCount === 0 && (
              <p>
                Aún no has marcado soportes. No te preocupes: en el <strong>estudio inicial (45 min · $70.000)</strong> te orientamos sobre cómo conseguir las pruebas que te falten.
              </p>
            )}
            {completedCount > 0 && completedCount < totalDocs && (
              <p>
                Ya tienes {completedCount} de {totalDocs}. En el estudio revisamos si esas pruebas alcanzan y cómo conseguir las que faltan antes de radicar.
              </p>
            )}
            {completedCount === totalDocs && (
              <p className="text-[#111a4a] font-medium">
                Tienes las pruebas base. En el estudio revisamos su calidad y si alcanzan para reclamar.
              </p>
            )}
          </div>

          <div className="pt-2 border-t border-[#e3e4e8] space-y-2.5">
            <button
              type="button"
              onClick={() => onStartIntakeWithCategory(currentCat.id)}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 min-h-11 bg-[#111a4a] hover:bg-[#0b1236] text-white text-sm font-semibold rounded-[8px] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#111a4a]"
            >
              <FileCheck2 className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Tengo mis pruebas: estudiar mi caso</span>
              <ArrowRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            </button>
            <div className="flex items-start gap-2 text-xs text-[#5c606b]">
              <Info className="w-3.5 h-3.5 shrink-0 mt-0.5 text-[#1e4199]" aria-hidden="true" />
              <span>
                Esta lista es orientativa. Tenerla completa no garantiza que la aseguradora pague.
              </span>
            </div>
            <button
              type="button"
              onClick={() => window.print()}
              className="w-full px-4 py-2.5 min-h-11 text-sm font-semibold text-[#111a4a] border border-[#8b8f9b] bg-white hover:bg-[#f6f6f8] rounded-[8px] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#111a4a]"
            >
              Imprimir esta lista
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
