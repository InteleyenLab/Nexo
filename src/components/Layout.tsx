import React, { useState } from 'react';
import {
  Menu,
  X,
  MessageSquare,
  ArrowRight,
  FolderCheck,
  Shield,
  ChevronRight,
  ExternalLink,
  Trash2
} from 'lucide-react';
import {
  DAMAGE_CATEGORIES,
  IntakeSubmission,
  buildWhatsAppUrl
} from '../data/nexoData';

interface LayoutProps {
  currentPath: string;
  onNavigate: (path: string) => void;
  onOpenIntakeModal: () => void;
  submittedCases: IntakeSubmission[];
  onClearCases: () => void;
  children: React.ReactNode;
}

export const Layout: React.FC<LayoutProps> = ({
  currentPath,
  onNavigate,
  onOpenIntakeModal,
  submittedCases,
  onClearCases,
  children
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [casesDrawerOpen, setCasesDrawerOpen] = useState(false);

  const navItems = [
    { label: 'Inicio', path: '/' },
    { label: 'Qué reclamamos', path: '/que-reclamamos' },
    { label: 'Servicios', path: '/servicios' },
    { label: 'Cómo funciona', path: '/como-funciona' },
    { label: 'Guías', path: '/guias' }
  ];

  // Contextual WhatsApp message according to current page
  const getContextualWhatsAppMessage = (): string => {
    if (currentPath.startsWith('/que-reclamamos/')) {
      const slug = currentPath.replace('/que-reclamamos/', '');
      const cat = DAMAGE_CATEGORIES.find((c) => c.slug === slug);
      if (cat) return cat.whatsappPreFill;
    }
    if (currentPath === '/servicios/orientacion') {
      return 'Hola NEXO Reclamaciones, deseo agendar una Orientación Inicial ($70.000 COP) para revisar mi caso.';
    }
    if (currentPath === '/servicios/acompanamiento') {
      return 'Hola NEXO Reclamaciones, me interesa evaluar mi caso para el servicio de Acompañamiento y Gestión.';
    }
    return 'Hola NEXO Reclamaciones, sufrí un daño causado por un tercero y deseo solicitar orientación profesional.';
  };

  return (
    <div className="min-h-screen flex flex-col bg-white text-[#10243A]">
      {/* TOP BAR CONTRACT: 1 row, 3 zones separated by gap-8 */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-sm border-b border-[#DCE4EC]">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 h-18 flex items-center justify-between gap-8">
          {/* Zone 1: Brand Wordmark / Logo */}
          <button
            type="button"
            onClick={() => {
              onNavigate('/');
              setMobileMenuOpen(false);
            }}
            className="flex items-center gap-2.5 text-left whitespace-nowrap shrink-0 focus:outline-none group"
            aria-label="NEXO Reclamaciones - Ir al inicio"
          >
            <img
              src="/assets/aistudio/NEXO_logo_v1.1_9589b3fe.svg"
              alt="NEXO Reclamaciones"
              referrerPolicy="no-referrer"
              className="h-9 md:h-10 w-auto object-contain"
              onError={(e) => {
                e.currentTarget.style.display = 'none';
              }}
            />
            <span className="sr-only">NEXO Reclamaciones</span>
          </button>

          {/* Zone 2: 5 concise single-line text navigation links */}
          <nav className="hidden lg:flex items-center gap-7 text-sm font-medium text-[#637386]">
            {navItems.map((item) => {
              const isActive =
                item.path === '/'
                  ? currentPath === '/'
                  : currentPath.startsWith(item.path);
              return (
                <button
                  key={item.path}
                  type="button"
                  onClick={() => onNavigate(item.path)}
                  className={`py-1 transition-colors whitespace-nowrap shrink-0 border-b-2 ${
                    isActive
                      ? 'text-[#10243A] font-semibold border-[#1769AA]'
                      : 'border-transparent hover:text-[#10243A] hover:border-[#DCE4EC]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: 1 Primary Action (+ Mobile menu button on small screens) */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={onOpenIntakeModal}
              className="px-4 py-2.5 text-xs sm:text-sm font-semibold text-white bg-[#1769AA] hover:bg-[#10243A] rounded-[10px] transition-colors whitespace-nowrap shrink-0"
            >
              Solicitar orientación
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="lg:hidden p-2 text-[#10243A] hover:bg-[#F4F7FA] rounded-[8px] border border-[#DCE4EC]"
              aria-label={mobileMenuOpen ? 'Cerrar menú de navegación' : 'Abrir menú de navegación'}
              aria-expanded={mobileMenuOpen}
              aria-controls="mobile-navigation"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Dropdown Menu */}
        {mobileMenuOpen && (
          <div id="mobile-navigation" className="lg:hidden bg-white border-b border-[#DCE4EC] px-4 pt-3 pb-5 space-y-2">
            {navItems.map((item) => {
              const isActive =
                item.path === '/'
                  ? currentPath === '/'
                  : currentPath.startsWith(item.path);
              return (
                <button
                  key={item.path}
                  type="button"
                  onClick={() => {
                    onNavigate(item.path);
                    setMobileMenuOpen(false);
                  }}
                  className={`w-full text-left px-3 py-2.5 rounded-[8px] text-sm font-medium flex items-center justify-between ${
                    isActive
                      ? 'bg-[#F4F7FA] text-[#10243A] font-semibold'
                      : 'text-[#637386] hover:bg-[#F4F7FA] hover:text-[#10243A]'
                  }`}
                >
                  <span>{item.label}</span>
                  <ChevronRight className="w-4 h-4 text-[#637386]" />
                </button>
              );
            })}
            <div className="pt-2 border-t border-[#DCE4EC] flex flex-col gap-2">
              <button
                type="button"
                onClick={() => {
                  onNavigate('/preguntas-frecuentes');
                  setMobileMenuOpen(false);
                }}
                className="w-full text-left px-3 py-2 text-xs font-medium text-[#637386] hover:text-[#10243A]"
              >
                Preguntas frecuentes
              </button>
              <button
                type="button"
                onClick={() => {
                  onNavigate('/contacto');
                  setMobileMenuOpen(false);
                }}
                className="w-full text-left px-3 py-2 text-xs font-medium text-[#637386] hover:text-[#10243A]"
              >
                Contacto directo
              </button>
            </div>
          </div>
        )}
      </header>

      {/* Sub-barra discreta si el usuario ya tiene solicitudes registradas en la sesión */}
      {submittedCases.length > 0 && (
        <div className="bg-[#F4F7FA] border-b border-[#DCE4EC]">
          <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-2 flex items-center justify-between gap-4 text-xs">
            <div className="flex items-center gap-2 text-[#10243A]">
              <FolderCheck className="w-4 h-4 text-[#16A6A1] shrink-0" />
              <span>
                Tienes <strong className="tabular-nums">{submittedCases.length}</strong>{' '}
                {submittedCases.length === 1 ? 'caso registrado' : 'casos registrados'} en esta sesión
                ({submittedCases[0].referenceCode}).
              </span>
            </div>
            <button
              type="button"
              onClick={() => setCasesDrawerOpen(true)}
              className="font-semibold text-[#1769AA] hover:underline whitespace-nowrap shrink-0"
            >
              Ver mis solicitudes →
            </button>
          </div>
        </div>
      )}

      {/* Main Content */}
      <main className="flex-1">{children}</main>

      {/* Quiet & Trustworthy Institutional Footer */}
      <footer className="bg-[#10243A] text-white border-t border-[#10243A]">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-12 md:py-16">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-10 border-b border-white/15">
            {/* Col 1: Brand & Defensible Promise */}
            <div className="md:col-span-4 space-y-4">
              <div className="flex items-center gap-3">
                <div className="bg-white p-2 rounded-[10px] inline-flex items-center">
                  <img
                    src="/assets/aistudio/NEXO_logo_v1.1_9589b3fe.svg"
                    alt="NEXO Reclamaciones"
                    referrerPolicy="no-referrer"
                    className="h-7 w-auto object-contain"
                  />
                </div>
              </div>
              <p className="text-sm text-white/80 leading-relaxed">
                Servicio especializado de orientación técnica, estructuración probatoria y acompañamiento en reclamaciones de daños causados por terceros ante aseguradoras.
              </p>
              <div className="text-xs text-white/65 pt-1">
                <span>Orientación</span>
                <span aria-hidden="true"> · </span>
                <span>Orden Documental</span>
                <span aria-hidden="true"> · </span>
                <span>Acompañamiento Transparente</span>
              </div>
            </div>

            {/* Col 2: Qué reclamamos */}
            <div className="md:col-span-3 space-y-3">
              <h4 className="text-xs font-bold tracking-wider text-white/90 uppercase">
                Qué reclamamos
              </h4>
              <ul className="space-y-2 text-sm text-white/75">
                {DAMAGE_CATEGORIES.map((cat) => (
                  <li key={cat.id}>
                    <button
                      type="button"
                      onClick={() => onNavigate(`/que-reclamamos/${cat.slug}`)}
                      className="hover:text-white transition-colors text-left"
                    >
                      {cat.shortTitle}
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            {/* Col 3: Servicios y Proceso */}
            <div className="md:col-span-3 space-y-3">
              <h4 className="text-xs font-bold tracking-wider text-white/90 uppercase">
                Servicios y recursos
              </h4>
              <ul className="space-y-2 text-sm text-white/75">
                <li>
                  <a
                    href="/servicios/orientacion"
                    onClick={(e) => { e.preventDefault(); onNavigate('/servicios/orientacion'); }}
                    className="hover:text-white transition-colors text-left"
                  >
                    Servicio A: Orientación Inicial ($70.000 COP)
                  </a>
                </li>
                <li>
                  <a
                    href="/servicios/acompanamiento"
                    onClick={(e) => { e.preventDefault(); onNavigate('/servicios/acompanamiento'); }}
                    className="hover:text-white transition-colors text-left"
                  >
                    Servicio B: Acompañamiento y Gestión
                  </a>
                </li>
                <li>
                  <a
                    href="/como-funciona"
                    onClick={(e) => { e.preventDefault(); onNavigate('/como-funciona'); }}
                    className="hover:text-white transition-colors text-left"
                  >
                    Cómo funciona (Flujo de 7 etapas)
                  </a>
                </li>
                <li>
                  <a
                    href="/guias"
                    onClick={(e) => { e.preventDefault(); onNavigate('/guias'); }}
                    className="hover:text-white transition-colors text-left"
                  >
                    Guías y checklists descargables
                  </a>
                </li>
                <li>
                  <a
                    href="/preguntas-frecuentes"
                    onClick={(e) => { e.preventDefault(); onNavigate('/preguntas-frecuentes'); }}
                    className="hover:text-white transition-colors text-left"
                  >
                    Preguntas frecuentes (FAQs)
                  </a>
                </li>
                <li>
                  <a
                    href="/contacto"
                    onClick={(e) => { e.preventDefault(); onNavigate('/contacto'); }}
                    className="hover:text-white transition-colors text-left"
                  >
                    Canales de contacto
                  </a>
                </li>
              </ul>
            </div>

            {/* Col 4: Marco Legal & Privacidad */}
            <div className="md:col-span-2 space-y-3">
              <h4 className="text-xs font-bold tracking-wider text-white/90 uppercase">
                Legal y Privacidad
              </h4>
              <ul className="space-y-2 text-sm text-white/75">
                <li>
                  <a
                    href="/sobre-nosotros"
                    onClick={(e) => { e.preventDefault(); onNavigate('/sobre-nosotros'); }}
                    className="hover:text-white transition-colors text-left"
                  >
                    Sobre NEXO
                  </a>
                </li>
                <li>
                  <a
                    href="/politica-de-privacidad"
                    onClick={(e) => { e.preventDefault(); onNavigate('/politica-de-privacidad'); }}
                    className="hover:text-white transition-colors text-left"
                  >
                    Política de privacidad
                  </a>
                </li>
                <li>
                  <a
                    href="/tratamiento-de-datos"
                    onClick={(e) => { e.preventDefault(); onNavigate('/tratamiento-de-datos'); }}
                    className="hover:text-white transition-colors text-left"
                  >
                    Tratamiento de datos (Ley 1581)
                  </a>
                </li>
                <li>
                  <a
                    href="/terminos-y-condiciones"
                    onClick={(e) => { e.preventDefault(); onNavigate('/terminos-y-condiciones'); }}
                    className="hover:text-white transition-colors text-left"
                  >
                    Términos y alcance del servicio
                  </a>
                </li>
              </ul>
            </div>
          </div>

          {/* Nota de alcance legal y transparencia */}
          <div className="pt-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 text-xs text-white/65">
            <p className="max-w-3xl leading-relaxed">
              <strong className="text-white/90">Aviso de transparencia y alcance:</strong> NEXO Reclamaciones presta servicios de orientación técnica, estructuración documental y acompañamiento administrativo. No somos una compañía de seguros ni garantizamos resultados o montos de indemnización, los cuales dependen de los hechos, responsabilidad demostrable, cobertura de la póliza y soportes. Las actuaciones reservadas por ley a abogados titulados son derivadas a profesionales independientes habilitados.
            </p>
            <div className="shrink-0 text-white/60 tabular-nums">
              © {new Date().getFullYear()} NEXO Reclamaciones
            </div>
          </div>
        </div>
      </footer>

      {/* Botón flotante de WhatsApp discreto y contextual */}
      <div className="fixed bottom-5 right-5 z-30">
        <a
          href={buildWhatsAppUrl(getContextualWhatsAppMessage())}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Iniciar conversación por WhatsApp con NEXO Reclamaciones"
          className="inline-flex items-center gap-2.5 px-4 py-3 bg-[#10243A] hover:bg-[#1769AA] text-white text-xs sm:text-sm font-semibold rounded-[12px] shadow-md border border-white/15 transition-colors"
        >
          <MessageSquare className="w-4 h-4 text-[#16A6A1] shrink-0" />
          <span>WhatsApp de Orientación</span>
        </a>
      </div>

      {/* Modal / Drawer de Solicitudes Registradas en la Sesión */}
      {casesDrawerOpen && (
        <div className="fixed inset-0 z-50 bg-[#10243A]/60 backdrop-blur-xs flex justify-end">
          <div className="bg-white w-full max-w-lg h-full flex flex-col shadow-xl border-l border-[#DCE4EC]">
            <div className="px-6 py-5 border-b border-[#DCE4EC] flex items-center justify-between">
              <div>
                <h3 className="text-lg font-bold text-[#10243A]">
                  Mis solicitudes registradas
                </h3>
                <p className="text-xs text-[#637386]">
                  Historial guardado localmente en tu navegador
                </p>
              </div>
              <button
                type="button"
                onClick={() => setCasesDrawerOpen(false)}
                className="p-2 text-[#637386] hover:text-[#10243A] rounded-[8px] hover:bg-[#F4F7FA]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-4">
              {submittedCases.map((item) => (
                <div
                  key={item.referenceCode}
                  className="p-4 rounded-[10px] border border-[#DCE4EC] bg-[#F4F7FA] space-y-2.5"
                >
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-[#10243A] tabular-nums">
                      {item.referenceCode}
                    </span>
                    <span className="text-[#637386] tabular-nums">{item.createdAt}</span>
                  </div>
                  <div className="text-xs font-semibold text-[#1769AA]">
                    Categoría: {item.category.toUpperCase()} · Ciudad: {item.city}
                  </div>
                  <p className="text-xs text-[#10243A] leading-relaxed">
                    {item.briefDescription}
                  </p>
                  <div className="pt-2 flex items-center justify-between border-t border-[#DCE4EC]">
                    <span className="text-[11px] text-[#637386]">
                      Contacto: {item.preferredChannel} ({item.preferredSchedule})
                    </span>
                    <a
                      href={item.whatsappUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-xs font-semibold text-[#16845B] hover:underline"
                    >
                      <span>Enviar por WhatsApp</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  </div>
                </div>
              ))}
            </div>

            <div className="px-6 py-4 border-t border-[#DCE4EC] bg-white flex items-center justify-between">
              <button
                type="button"
                onClick={() => {
                  onClearCases();
                  setCasesDrawerOpen(false);
                }}
                className="inline-flex items-center gap-1.5 text-xs text-[#C83C45] hover:underline"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Limpiar registros locales</span>
              </button>
              <button
                type="button"
                onClick={() => setCasesDrawerOpen(false)}
                className="px-4 py-2 bg-[#10243A] text-white text-xs font-semibold rounded-[8px]"
              >
                Cerrar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
