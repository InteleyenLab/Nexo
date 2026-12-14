import React from 'react';
import { ArrowLeft } from 'lucide-react';
import { SECONDARY_BUTTON_CLASSES } from '../components/ui';

interface NotFoundViewProps {
  onNavigate: (path: string) => void;
}

export const NotFoundView: React.FC<NotFoundViewProps> = ({ onNavigate }) => (
  <section className="min-h-[55vh] flex items-center justify-center bg-[#f6f6f8] px-4 py-12 md:py-20">
    <div className="max-w-xl text-center space-y-5">
      <p className="text-xs font-semibold text-[#1e4199]">Error 404</p>
      <h1 className="text-[clamp(1.625rem,6.5vw,2.625rem)] font-semibold text-[#111a4a]">Página no encontrada</h1>
      <p className="text-base text-[#5c606b] leading-relaxed">
        La dirección que intentaste abrir no existe o fue trasladada. Regresa al inicio para continuar.
      </p>
      <button
        type="button"
        onClick={() => onNavigate('/')}
        className={`${SECONDARY_BUTTON_CLASSES} w-full md:w-auto`}
      >
        <ArrowLeft className="w-4 h-4" aria-hidden="true" />
        Volver al inicio
      </button>
    </div>
  </section>
);
