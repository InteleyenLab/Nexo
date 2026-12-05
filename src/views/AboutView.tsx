import React from 'react';
import { ArrowRight } from 'lucide-react';

interface AboutViewProps {
  onNavigate: (path: string) => void;
}

const PRINCIPLES: Array<[string, string]> = [
  [
    'Qué hacemos',
    'Ayudamos a comprender el caso, ordenar la evidencia disponible y definir una ruta clara de reclamación por daños causados por terceros.'
  ],
  [
    'Qué no somos',
    'No somos una compañía aseguradora, no garantizamos indemnizaciones y derivamos a abogados las actuaciones reservadas por ley.'
  ],
  [
    'Cómo trabajamos',
    'Aplicamos minimización de datos, formalizamos el alcance por escrito y documentamos cada etapa del proceso.'
  ]
];

export const AboutView: React.FC<AboutViewProps> = ({ onNavigate }) => (
  <div className="bg-white">
    <section className="bg-[#F4F7FA] border-b border-[#DCE4EC] py-12 md:py-16">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 space-y-4">
        <div className="text-xs font-semibold text-[#16A6A1] tracking-wide">SOBRE NEXO</div>
        <h1 className="text-[32px] sm:text-[44px] font-extrabold text-[#10243A] leading-tight max-w-3xl">
          Sobre NEXO Reclamaciones
        </h1>
        <p className="text-base text-[#637386] max-w-3xl leading-relaxed">
          Orientación técnica, orden documental y acompañamiento administrativo para estructurar
          reclamaciones por daños causados por terceros en Colombia.
        </p>
      </div>
    </section>

    <section className="py-12 md:py-16">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 grid grid-cols-1 md:grid-cols-3 gap-5">
        {PRINCIPLES.map(([title, body]) => (
          <div key={title} className="bg-white border border-[#DCE4EC] rounded-[12px] p-6 space-y-2">
            <h2 className="text-lg font-bold text-[#10243A]">{title}</h2>
            <p className="text-sm text-[#637386] leading-relaxed">{body}</p>
          </div>
        ))}
      </div>
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 mt-8">
        <a
          href="/contacto"
          onClick={(e) => {
            e.preventDefault();
            onNavigate('/contacto');
          }}
          className="inline-flex items-center gap-2 text-sm font-semibold text-[#1769AA] hover:underline"
        >
          Solicitar una evaluación preliminar <ArrowRight className="w-4 h-4" />
        </a>
      </div>
    </section>
  </div>
);
