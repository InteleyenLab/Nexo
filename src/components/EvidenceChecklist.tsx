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
    <div className="bg-white border border-[#DCE4EC] rounded-[12px] p-6 md:p-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-[#DCE4EC]">
        <div>
          <div className="text-xs font-semibold text-[#16A6A1] tracking-wide">
            HERRAMIENTA DE DIAGNÓSTICO DOCUMENTAL
          </div>
          <h3 className="text-xl md:text-2xl font-bold text-[#10243A] mt-1">
            Verificador preliminar de evidencias y soportes
          </h3>
          <p className="text-sm text-[#637386] mt-1">
            Marca los elementos con los que ya cuentas para conocer qué tan preparada está tu carpeta inicial.
          </p>
        </div>

        {/* Selector interactivo de categoría */}
        <div className="flex flex-wrap items-center gap-1.5 bg-[#F4F7FA] p-1.5 rounded-[10px] border border-[#DCE4EC]">
          {DAMAGE_CATEGORIES.filter((c) => c.id !== 'otros').map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setSelectedCategory(cat.id)}
              className={`px-3 py-1.5 text-xs font-semibold rounded-[8px] transition-colors whitespace-nowrap ${
                selectedCategory === cat.id
                  ? 'bg-[#10243A] text-white'
                  : 'text-[#637386] hover:text-[#10243A]'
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
                className={`w-full text-left p-4 rounded-[10px] border transition-colors flex items-start gap-3.5 ${
                  isChecked
                    ? 'border-[#16A6A1] bg-[#16A6A1]/[0.04]'
                    : 'border-[#DCE4EC] hover:border-[#1769AA]/50 bg-white'
                }`}
              >
                <div className="mt-0.5 text-[#1769AA] shrink-0">
                  {isChecked ? (
                    <CheckSquare className="w-5 h-5 text-[#16A6A1]" />
                  ) : (
                    <Square className="w-5 h-5 text-[#637386]" />
                  )}
                </div>
                <div className="flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-sm font-bold text-[#10243A]">{doc.label}</span>
                    <span className="text-xs text-[#637386]">
                      · {doc.essential ? 'Soporte clave' : 'Complementario'}
                    </span>
                  </div>
                  <p className="text-xs text-[#637386] mt-1 leading-relaxed">{doc.detail}</p>
                </div>
              </button>
            );
          })}
        </div>

        <div className="lg:col-span-4 bg-[#F4F7FA] border border-[#DCE4EC] rounded-[10px] p-5 space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[#637386]">ESTADO DE TU CARPETA</span>
            <span className="text-sm font-bold text-[#10243A] tabular-nums">
              {completedCount} de {totalDocs} soportes
            </span>
          </div>

          <div className="w-full h-2 bg-[#DCE4EC] rounded-full overflow-hidden">
            <div
              className="h-full bg-[#16A6A1] transition-all duration-200"
              style={{ width: `${Math.round((completedCount / totalDocs) * 100)}%` }}
            />
          </div>

          <div className="text-xs text-[#10243A] leading-relaxed space-y-2">
            {completedCount === 0 && (
              <p>
                Aún no has marcado soportes. No te preocupes: en la <strong>Orientación Inicial ($70.000 COP)</strong> te indicamos exactamente cómo levantar o conseguir las pruebas necesarias.
              </p>
            )}
            {completedCount > 0 && completedCount < totalDocs && (
              <p>
                Ya cuentas con una base importante ({completedCount} de {totalDocs}). Te ayudamos a revisar su calidad probatoria y completar los documentos restantes antes de radicar.
              </p>
            )}
            {completedCount === totalDocs && (
              <p className="text-[#16845B] font-medium">
                Cuentas con todos los elementos base identificados. Estamos listos para revisar la consistencia técnica y estructurar la reclamación.
              </p>
            )}
          </div>

          <div className="pt-2 border-t border-[#DCE4EC] space-y-2.5">
            <button
              type="button"
              onClick={() => onStartIntakeWithCategory(currentCat.id)}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 bg-[#1769AA] hover:bg-[#10243A] text-white text-xs font-semibold rounded-[8px] transition-colors whitespace-nowrap"
            >
              <FileCheck2 className="w-4 h-4" />
              <span>Evaluar mi caso de {currentCat.shortTitle}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
            <div className="flex items-start gap-2 text-[11px] text-[#637386]">
              <Info className="w-3.5 h-3.5 shrink-0 mt-0.5 text-[#1769AA]" />
              <span>
                Este verificador es orientativo y no sustituye la evaluación individual de los hechos y la póliza.
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
