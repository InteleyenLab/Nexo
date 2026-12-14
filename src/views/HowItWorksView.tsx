import React from 'react';
import {
  ArrowRight,
  CheckCircle2,
  ClipboardList,
  Clock,
  ShieldCheck,
  UserCheck
} from 'lucide-react';
import { PROCESS_STAGES } from '../data/nexoData';

interface HowItWorksViewProps {
  onNavigate: (path: string) => void;
  onOpenIntakeModal: () => void;
}

export const HowItWorksView: React.FC<HowItWorksViewProps> = ({
  onNavigate,
  onOpenIntakeModal
}) => {
  return (
    <div className="bg-white">
      {/* Header */}
      <section className="bg-[#f6f6f8] border-b border-[#e3e4e8] py-12 md:py-16">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 space-y-4">
          <h1 className="text-[clamp(1.625rem,6.5vw,2.75rem)] font-semibold text-[#111a4a] leading-tight max-w-3xl">
            Cómo funciona el proceso en NEXO Reclamaciones
          </h1>
          <p className="text-base text-[#5c606b] max-w-3xl leading-relaxed">
            El proceso tiene 7 etapas. Desde que nos cuentas tu caso hasta el cierre, sabes qué pasa, qué documentos hacen falta y cuál es el siguiente paso.
          </p>
        </div>
      </section>

      {/* Línea de tiempo detallada de las 7 etapas */}
      <section className="py-12 md:py-16 border-b border-[#e3e4e8]">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 space-y-12">
          <div className="space-y-5">
            {PROCESS_STAGES.map((stage) => (
              <div
                key={stage.stepNumber}
                className="bg-white border border-[#e3e4e8] rounded-[8px] p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start hover:border-[#111a4a] transition-colors"
              >
                <div className="lg:col-span-3 space-y-1.5">
                  <span className="text-xs font-semibold text-[#1e4199] tabular-nums tracking-wider">
                    PASO {stage.stepNumber} DE 07
                  </span>
                  <h2 className="text-xl font-semibold text-[#111a4a]">{stage.title}</h2>
                  <p className="text-sm text-[#5c606b]">{stage.shortDesc}</p>
                </div>

                <div className="lg:col-span-5 text-sm text-[#111a4a] leading-relaxed">
                  {stage.detailedDesc}
                </div>

                <div className="lg:col-span-4 bg-[#f6f6f8] border border-[#e3e4e8] rounded-[8px] p-4 space-y-3 text-sm">
                  <div>
                    <span className="font-semibold text-[#111a4a] block">Tu participación:</span>
                    <span className="text-[#5c606b] mt-0.5 block">{stage.clientAction}</span>
                  </div>
                  <div className="pt-2 border-t border-[#e3e4e8]">
                    <span className="font-semibold text-[#167e6c] block">Resultado / Entregable NEXO:</span>
                    <span className="text-[#111a4a] font-medium mt-0.5 block">
                      {stage.nexoOutput}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Disciplina operativa y compromisos de seguimiento */}
          <div className="bg-[#111a4a] text-white rounded-[8px] p-6 sm:p-10 space-y-8">
            <div className="max-w-2xl space-y-2">
              <span className="text-sm font-semibold text-[#44b48b]">
                Cómo damos seguimiento a tu caso
              </span>
              <h2 className="text-2xl sm:text-3xl font-semibold text-white">
                Nuestras reglas internas de seguimiento y atención al cliente
              </h2>
              <p className="text-sm text-white/80 leading-relaxed">
                Para que no te quedes sin noticias, seguimos cuatro reglas:
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {[
                {
                  icon: <UserCheck className="w-5 h-5 text-[#44b48b]" />,
                  title: 'Responsable y estado asignado',
                  desc: 'Cada expediente cuenta con un responsable interno, un estado claro y una próxima fecha de control.'
                },
                {
                  icon: <ClipboardList className="w-5 h-5 text-[#44b48b]" />,
                  title: 'Registro de cada comunicación',
                  desc: 'Toda llamada, radicado o correo relevante queda documentado en la bitácora del caso.'
                },
                {
                  icon: <Clock className="w-5 h-5 text-[#44b48b]" />,
                  title: 'Cada caso tiene próxima fecha',
                  desc: 'Cada caso queda con una tarea y una fecha de control. Si la demora es de la aseguradora, te avisamos.'
                },
                {
                  icon: <ShieldCheck className="w-5 h-5 text-[#44b48b]" />,
                  title: 'Transparencia ante demoras externas',
                  desc: 'Te informamos oportunamente cuando los tiempos dependen de la aseguradora, peritos o terceros.'
                }
              ].map((rule, idx) => (
                <div
                  key={idx}
                  className="bg-white/[0.06] border border-white/10 rounded-[8px] p-5 space-y-2.5"
                >
                  {rule.icon}
                  <h3 className="text-base font-semibold text-white">{rule.title}</h3>
                  <p className="text-sm text-white/75 leading-relaxed">{rule.desc}</p>
                </div>
              ))}
            </div>

            <div className="pt-4 border-t border-white/15 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
              <div className="text-sm text-white/80">
                ¿Listo para dar el Paso 01? Toma unos 2 minutos registrar tu ficha preliminar.
              </div>
              <div className="flex flex-col sm:flex-row sm:items-center gap-3">
                <button
                  type="button"
                  onClick={onOpenIntakeModal}
                  className="inline-flex items-center justify-center gap-2 px-5 py-3 min-h-11 w-full sm:w-auto text-center bg-[#111a4a] hover:bg-[#0b1236] text-white text-sm font-semibold rounded-[8px] transition-colors border border-white/30"
                >
                  <span>Iniciar Paso 01: Cuéntanos tu caso</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('/servicios')}
                  className="px-4 py-3 min-h-11 w-full sm:w-auto text-center bg-white/10 hover:bg-white/20 text-white text-sm font-semibold rounded-[8px] transition-colors"
                >
                  Comparar Servicios A y B
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
