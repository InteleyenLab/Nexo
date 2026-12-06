import React from 'react';
import { ArrowLeft } from 'lucide-react';

interface NotFoundViewProps {
  onNavigate: (path: string) => void;
}

export const NotFoundView: React.FC<NotFoundViewProps> = ({ onNavigate }) => (
  <section className="min-h-[55vh] flex items-center justify-center bg-[#f6f6f8] px-4 py-20">
    <div className="max-w-xl text-center space-y-5">
      <p className="text-xs font-semibold tracking-wider text-[#1e4199]">ERROR 404</p>
      <h1 className="text-3xl sm:text-4xl font-semibold text-[#111a4a]">Página no encontrada</h1>
      <p className="text-sm sm:text-base text-[#5c606b] leading-relaxed">
        La dirección que intentaste abrir no existe o fue trasladada. Regresa al inicio para continuar.
      </p>
      <button
        type="button"
        onClick={() => onNavigate('/')}
        className="inline-flex items-center gap-2 px-5 py-3 bg-[#111a4a] hover:bg-[#0b1236] text-white text-sm font-semibold rounded-[8px] transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        Volver al inicio
      </button>
    </div>
  </section>
);
