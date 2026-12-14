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
    <section className="bg-[#f6f6f8] border-b border-[#e3e4e8] py-12 md:py-16">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 space-y-4">
        <div className="text-xs font-semibold text-[#167e6c]">Sobre NEXO</div>
        <h1 className="text-[clamp(1.625rem,6.5vw,2.625rem)] font-semibold text-[#111a4a] leading-tight max-w-3xl">
          Sobre NEXO Reclamaciones
        </h1>
        <p className="text-base text-[#5c606b] max-w-3xl leading-relaxed">
          Orientación técnica, orden documental y acompañamiento administrativo para estructurar
          reclamaciones por daños causados por terceros en Colombia.
        </p>
      </div>
    </section>

    <section className="py-12 md:py-16">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 grid grid-cols-1 md:grid-cols-3 gap-5">
        {PRINCIPLES.map(([title, body]) => (
          <div key={title} className="bg-white border border-[#e3e4e8] rounded-[8px] p-6 space-y-2">
            <h2 className="text-lg font-semibold text-[#111a4a]">{title}</h2>
            <p className="text-sm text-[#5c606b] leading-relaxed">{body}</p>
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
          className="inline-flex items-center gap-2 min-h-11 text-sm font-semibold text-[#1e4199] hover:underline"
        >
          Solicitar una evaluación preliminar <ArrowRight className="w-4 h-4" aria-hidden="true" />
        </a>
      </div>
    </section>
  </div>
);
