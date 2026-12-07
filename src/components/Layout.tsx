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
  Lock,
  Trash2
} from 'lucide-react';
import {
  DAMAGE_CATEGORIES,
  IntakeSubmission,
  buildWhatsAppUrl
} from '../data/nexoData';
import { AppLink, GENERAL_WHATSAPP_MESSAGE, STUDY_CTA_LABEL } from './ui';
import { formatSubmittedAt } from './IntakeWizard';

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
    { label: 'Guías', path: '/guias' },
    { label: 'Sobre NEXO', path: '/sobre-nosotros' }
  ];

  // Contextual WhatsApp message according to current page
  const getContextualWhatsAppMessage = (): string => {
    if (currentPath.startsWith('/que-reclamamos/')) {
      const slug = currentPath.replace('/que-reclamamos/', '');
      const cat = DAMAGE_CATEGORIES.find((c) => c.slug === slug);
      if (cat) return cat.whatsappPreFill;
    }
    if (currentPath === '/servicios/orientacion') {
      return 'Hola, NEXO Reclamaciones. Quiero agendar el estudio inicial de 45 minutos para revisar mi caso.';
    }
    if (currentPath === '/servicios/acompanamiento') {
      return 'Hola, NEXO Reclamaciones. Quiero saber si pueden gestionar mi reclamación.';
    }
    return GENERAL_WHATSAPP_MESSAGE;
  };

  const isActivePath = (path: string) =>
    path === '/' ? currentPath === '/' : currentPath.startsWith(path);

  const footerLink = (to: string, label: string) => (
    <li key={to}>
      <AppLink to={to} onNavigate={onNavigate} className="hover:text-white hover:underline transition-colors">
        {label}
      </AppLink>
    </li>
  );

  return (
    <div className="min-h-screen flex flex-col bg-white text-[#111a4a] pb-[72px] lg:pb-0">
      <a
        href="#contenido"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-[60] focus:px-4 focus:py-2 focus:bg-white focus:text-[#111a4a] focus:rounded-[8px] focus:shadow"
      >
        Saltar al contenido
      </a>
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-sm border-b border-[#e3e4e8]">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 h-16 md:h-18 flex items-center justify-between gap-6">
          <AppLink
            to="/"
            onNavigate={(path) => {
              onNavigate(path);
              setMobileMenuOpen(false);
            }}
            className="flex items-center shrink-0"
            aria-label="NEXO Reclamaciones: ir al inicio"
          >
            <img
              src="/assets/aistudio/NEXO_logo_v1.1_9589b3fe.svg"
              alt=""
              referrerPolicy="no-referrer"
              className="h-8 md:h-10 w-auto object-contain"
              width={140}
              height={40}
            />
          </AppLink>

          <nav aria-label="Principal" className="hidden lg:flex items-center gap-6 text-sm font-medium text-[#3b3e47]">
            {navItems.map((item) => {
              const active = isActivePath(item.path);
              return (
                <AppLink
                  key={item.path}
                  to={item.path}
                  onNavigate={onNavigate}
                  aria-current={active ? 'page' : undefined}
                  className={`py-1 whitespace-nowrap border-b-2 transition-colors ${
                    active
                      ? 'text-[#111a4a] font-semibold border-[#111a4a]'
                      : 'border-transparent hover:text-[#111a4a] hover:border-[#e3e4e8]'
                  }`}
                >
                  {item.label}
                </AppLink>
              );
            })}
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            <a
              href="/interno"
              rel="nofollow"
              className="hidden md:inline-flex items-center gap-2 px-4 py-2.5 min-h-11 text-sm font-semibold text-[#111a4a] border border-[#c9ccd6] hover:bg-[#f6f6f8] rounded-[8px] transition-colors whitespace-nowrap"
            >
              <Lock className="w-4 h-4" aria-hidden="true" />
              Acceso equipo
            </a>
            <button
              type="button"
              onClick={onOpenIntakeModal}
              className="hidden sm:inline-flex items-center gap-2 px-4 py-2.5 min-h-11 text-sm font-semibold text-white bg-[#111a4a] hover:bg-[#0b1236] rounded-[8px] transition-colors whitespace-nowrap"
            >
              {STUDY_CTA_LABEL}
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="lg:hidden inline-flex items-center justify-center w-11 h-11 text-[#111a4a] hover:bg-[#f6f6f8] rounded-[8px] border border-[#e3e4e8]"
              aria-label={mobileMenuOpen ? 'Cerrar menú de navegación' : 'Abrir menú de navegación'}
              aria-expanded={mobileMenuOpen}
              aria-controls="mobile-navigation"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" aria-hidden="true" /> : <Menu className="w-5 h-5" aria-hidden="true" />}
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <nav id="mobile-navigation" aria-label="Menú móvil" className="lg:hidden bg-white border-b border-[#e3e4e8] px-4 pt-3 pb-5">
            <ul className="space-y-1">
              {[...navItems, { label: 'Preguntas frecuentes', path: '/preguntas-frecuentes' }, { label: 'Contacto', path: '/contacto' }].map((item) => {
                const active = isActivePath(item.path);
                return (
                  <li key={item.path}>
                    <AppLink
                      to={item.path}
                      onNavigate={(path) => {
                        onNavigate(path);
                        setMobileMenuOpen(false);
                      }}
                      aria-current={active ? 'page' : undefined}
                      className={`w-full px-3 py-3 rounded-[8px] text-base font-medium flex items-center justify-between ${
                        active ? 'bg-[#f6f6f8] text-[#111a4a] font-semibold' : 'text-[#3b3e47] hover:bg-[#f6f6f8] hover:text-[#111a4a]'
                      }`}
                    >
                      <span>{item.label}</span>
                      <ChevronRight className="w-4 h-4 text-[#5c606b]" aria-hidden="true" />
                    </AppLink>
                  </li>
                );
              })}
            </ul>
            <a
              href="/interno"
              rel="nofollow"
              className="mt-3 w-full px-3 py-3 rounded-[8px] text-base font-medium flex items-center gap-2 text-[#111a4a] border border-[#e3e4e8]"
            >
              <Lock className="w-4 h-4" aria-hidden="true" />
              Acceso equipo
            </a>
          </nav>
        )}
      </header>

      {submittedCases.length > 0 && (
        <div className="bg-[#f6f6f8] border-b border-[#e3e4e8]">
          <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-2 flex items-center justify-between gap-4 text-xs">
            <div className="flex items-center gap-2 text-[#111a4a]">
              <FolderCheck className="w-4 h-4 text-[#167e6c] shrink-0" aria-hidden="true" />
              <span>
                Enviaste <strong className="tabular-nums">{submittedCases.length}</strong>{' '}
                {submittedCases.length === 1 ? 'caso' : 'casos'} ({submittedCases[0].referenceCode}).
              </span>
            </div>
            <button
              type="button"
              onClick={() => setCasesDrawerOpen(true)}
              className="font-semibold text-[#1e4199] hover:underline whitespace-nowrap shrink-0"
            >
              Ver mis solicitudes
            </button>
          </div>
        </div>
      )}

      <main id="contenido" className="flex-1">{children}</main>

      <footer className="bg-[#111a4a] text-white">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-12 md:py-16">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-10 border-b border-white/15">
            <div className="md:col-span-4 space-y-4">
              <div className="bg-white p-2 rounded-[8px] inline-flex items-center">
                <img
                  src="/assets/aistudio/NEXO_logo_v1.1_9589b3fe.svg"
                  alt="NEXO Reclamaciones"
                  referrerPolicy="no-referrer"
                  className="h-7 w-auto object-contain"
                  loading="lazy"
                />
              </div>
              <p className="text-sm text-white/80 leading-relaxed">
                Orientación técnica, pruebas en orden y acompañamiento para reclamar ante aseguradoras los
                daños causados por terceros. No somos aseguradora ni firma de abogados. Atención virtual en
                toda Colombia.
              </p>
              <a
                href={buildWhatsAppUrl(GENERAL_WHATSAPP_MESSAGE)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 text-sm font-semibold text-white hover:underline"
              >
                <MessageSquare className="w-4 h-4 text-[#167e6c]" aria-hidden="true" />
                Escribir por WhatsApp
              </a>
            </div>

            <nav aria-label="Qué reclamamos" className="md:col-span-3 space-y-3">
              <h2 className="text-xs font-bold tracking-wider text-white/90 uppercase">Qué reclamamos</h2>
              <ul className="space-y-2 text-sm text-white/80">
                {DAMAGE_CATEGORIES.map((cat) => footerLink(`/que-reclamamos/${cat.slug}`, cat.shortTitle))}
              </ul>
            </nav>

            <nav aria-label="Servicios y recursos" className="md:col-span-3 space-y-3">
              <h2 className="text-xs font-bold tracking-wider text-white/90 uppercase">Servicios y recursos</h2>
              <ul className="space-y-2 text-sm text-white/80">
                {footerLink('/servicios/orientacion', 'Estudio inicial (45 min · $70.000)')}
                {footerLink('/servicios/acompanamiento', 'Acompañamiento y gestión')}
                {footerLink('/como-funciona', 'Cómo funciona')}
                {footerLink('/guias', 'Guías y listas de chequeo')}
                {footerLink('/preguntas-frecuentes', 'Preguntas frecuentes')}
                {footerLink('/contacto', 'Contacto')}
                {footerLink('/sobre-nosotros', 'Sobre NEXO')}
              </ul>
            </nav>

            <nav aria-label="Legal y privacidad" className="md:col-span-2 space-y-3">
              <h2 className="text-xs font-bold tracking-wider text-white/90 uppercase">Legal y privacidad</h2>
              <ul className="space-y-2 text-sm text-white/80">
                {footerLink('/politica-de-privacidad', 'Política de privacidad')}
                {footerLink('/tratamiento-de-datos', 'Tratamiento de datos (Ley 1581 de 2012)')}
                {footerLink('/terminos-y-condiciones', 'Términos y condiciones')}
              </ul>
            </nav>
          </div>

          <div className="pt-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 text-xs text-white/75">
            <p className="max-w-3xl leading-relaxed">
              NEXO Reclamaciones no es una aseguradora ni una firma de abogados. No garantizamos
              indemnizaciones, montos ni plazos. Las actuaciones reservadas por ley se derivan a abogados
              habilitados.
            </p>
            <div className="shrink-0 tabular-nums flex items-center gap-4">
              <a href="/interno" rel="nofollow" className="underline-offset-2 hover:underline">Acceso equipo</a>
              <span>© {new Date().getFullYear()} NEXO Reclamaciones</span>
            </div>
          </div>
        </div>
      </footer>

      {/* WhatsApp flotante (escritorio) */}
      <a
        href={buildWhatsAppUrl(getContextualWhatsAppMessage())}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Escribir a NEXO Reclamaciones por WhatsApp (se abre en una pestaña nueva)"
        className="hidden lg:inline-flex fixed bottom-5 right-5 z-30 items-center gap-2.5 px-4 py-3 bg-[#111a4a] hover:bg-[#0b1236] text-white text-sm font-semibold rounded-[8px] shadow-[var(--shadow-card)] border border-white/15 transition-colors"
      >
        <MessageSquare className="w-4 h-4 text-[#167e6c] shrink-0" aria-hidden="true" />
        <span>WhatsApp</span>
      </a>

      {/* Barra fija móvil */}
      <div className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-[#111a4a] border-t border-white/10 px-3 py-2.5 flex items-center gap-2 pb-[max(0.625rem,env(safe-area-inset-bottom))]">
        <button
          type="button"
          onClick={onOpenIntakeModal}
          className="flex-1 inline-flex items-center justify-center gap-2 min-h-12 px-4 bg-white hover:bg-[#f6f6f8] text-[#111a4a] text-sm font-semibold rounded-[8px]"
        >
          {STUDY_CTA_LABEL}
        </button>
        <a
          href={buildWhatsAppUrl(getContextualWhatsAppMessage())}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Escribir por WhatsApp (se abre en una pestaña nueva)"
          className="inline-flex items-center justify-center w-12 h-12 rounded-[8px] bg-[#16845B] hover:bg-[#126B49] text-white shrink-0"
        >
          <MessageSquare className="w-5 h-5" aria-hidden="true" />
        </a>
      </div>

      {/* Modal / Drawer de Solicitudes Registradas en la Sesión */}
      {casesDrawerOpen && (
        <div className="fixed inset-0 z-50 bg-[#111a4a]/60 backdrop-blur-xs flex justify-end" onClick={(e) => { if (e.target === e.currentTarget) setCasesDrawerOpen(false); }}>
          <div role="dialog" aria-modal="true" aria-labelledby="cases-drawer-title" className="bg-white w-full max-w-lg h-full flex flex-col shadow-[var(--shadow-float)] border-l border-[#e3e4e8]">
            <div className="px-6 py-5 border-b border-[#e3e4e8] flex items-center justify-between">
              <div>
                <h2 id="cases-drawer-title" className="text-lg font-bold text-[#111a4a]">
                  Mis solicitudes
                </h2>
                <p className="text-xs text-[#5c606b]">
                  Copia guardada en este navegador.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setCasesDrawerOpen(false)}
                aria-label="Cerrar mis solicitudes"
                autoFocus
                className="p-2 text-[#5c606b] hover:text-[#111a4a] rounded-[8px] hover:bg-[#f6f6f8]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-4">
              {submittedCases.map((item) => (
                <div
                  key={item.referenceCode}
                  className="p-4 rounded-[8px] border border-[#e3e4e8] bg-[#f6f6f8] space-y-2.5"
                >
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-[#111a4a] tabular-nums">
                      {item.referenceCode}
                    </span>
                    <span className="text-[#5c606b] tabular-nums">{formatSubmittedAt(item.createdAt)}</span>
                  </div>
                  <div className="text-xs font-semibold text-[#1e4199]">
                    Categoría: {item.category.toUpperCase()} · Ciudad: {item.city}
                  </div>
                  <p className="text-xs text-[#111a4a] leading-relaxed">
                    {item.briefDescription}
                  </p>
                  <div className="pt-2 flex items-center justify-between border-t border-[#e3e4e8]">
                    <span className="text-[11px] text-[#5c606b]">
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

            <div className="px-6 py-4 border-t border-[#e3e4e8] bg-white flex items-center justify-between">
              <button
                type="button"
                onClick={() => {
                  onClearCases();
                  setCasesDrawerOpen(false);
                }}
                className="inline-flex items-center gap-1.5 text-xs text-[#B3261E] hover:underline"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Limpiar registros locales</span>
              </button>
              <button
                type="button"
                onClick={() => setCasesDrawerOpen(false)}
                className="px-4 py-2 bg-[#111a4a] text-white text-xs font-semibold rounded-[8px]"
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
