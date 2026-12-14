/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { X } from 'lucide-react';
import {
  CategoryId,
  IntakeDraft,
  IntakeSubmission,
  DAMAGE_CATEGORIES,
  EDUCATIONAL_GUIDES
} from './data/nexoData';
import { Layout } from './components/Layout';
import { IntakeWizard } from './components/IntakeWizard';
import { HomeView } from './views/HomeView';
import { ClaimsCategoriesView } from './views/ClaimsCategoriesView';
import { ServicesView } from './views/ServicesView';
import { HowItWorksView } from './views/HowItWorksView';
import { GuidesView } from './views/GuidesView';
import { SupportAndLegalView } from './views/SupportAndLegalView';
import { NotFoundView } from './views/NotFoundView';
import { AboutView } from './views/AboutView';
import { PREFILL_EVENT } from './webmcp';

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

/** Modal accesible: role=dialog, foco atrapado, Escape para cerrar y foco devuelto al disparador. */
function IntakeModal({ onClose, children }: { onClose: () => void; children: React.ReactNode }) {
  const dialogRef = useRef<HTMLDivElement>(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    const previouslyFocused = document.activeElement as HTMLElement | null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const first = dialogRef.current?.querySelector<HTMLElement>(FOCUSABLE);
    first?.focus();

    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onCloseRef.current();
        return;
      }
      if (event.key !== 'Tab' || !dialogRef.current) return;
      const items = Array.from(dialogRef.current.querySelectorAll<HTMLElement>(FOCUSABLE)).filter(
        (el) => el.offsetParent !== null
      );
      if (items.length === 0) return;
      const firstEl = items[0];
      const lastEl = items[items.length - 1];
      if (event.shiftKey && (document.activeElement === firstEl || !dialogRef.current.contains(document.activeElement))) {
        event.preventDefault();
        lastEl.focus();
      } else if (!event.shiftKey && document.activeElement === lastEl) {
        event.preventDefault();
        firstEl.focus();
      }
    };
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('keydown', handleKey);
      document.body.style.overflow = previousOverflow;
      previouslyFocused?.focus?.();
    };
  }, []);

  return (
    <div
      className="fixed inset-0 z-50 bg-[#111a4a]/60 backdrop-blur-xs flex items-start sm:items-center justify-center p-0 sm:p-4 overflow-y-auto"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="intake-dialog-title"
        className="bg-white w-full max-w-2xl sm:rounded-[8px] shadow-[var(--shadow-float)] border border-[#e3e4e8] overflow-hidden min-h-full sm:min-h-0 sm:my-8"
      >
        <div className="px-5 sm:px-6 py-4 bg-[#f6f6f8] border-b border-[#e3e4e8] flex items-center justify-between gap-4">
          <div>
            <h2 id="intake-dialog-title" className="text-base font-bold text-[#111a4a]">
              Estudiar mi caso
            </h2>
            <p className="text-xs text-[#5c606b]">Estudio inicial · 45 minutos virtual · $70.000</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center justify-center w-11 h-11 text-[#5c606b] hover:text-[#111a4a] rounded-[8px] hover:bg-white transition-colors"
            aria-label="Cerrar formulario"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>
        <div className="p-4 sm:p-6 sm:max-h-[82vh] sm:overflow-y-auto">{children}</div>
      </div>
    </div>
  );
}

const DRAFT_STORAGE_KEY = 'nexo_intake_draft_v1';

const INITIAL_DRAFT: IntakeDraft = {
  step: 1,
  category: '',
  serviceInterest: 'orientacion',
  urgency: 'semana_mes',
  fullName: '',
  phone: '',
  email: '',
  city: '',
  incidentDate: '',
  incidentType: '',
  knowsThirdParty: 'si',
  knowsInsurer: 'si',
  insurerName: '',
  priorClaimStatus: 'ninguna',
  briefDescription: '',
  preferredChannel: 'whatsapp',
  preferredSchedule: 'flexible',
  privacyConsent: false
};

export default function App() {
  const [currentPath, setCurrentPath] = useState<string>(() => {
    const path = window.location.pathname;
    return path && path !== '' ? path : '/';
  });

  const [intakeModalOpen, setIntakeModalOpen] = useState<boolean>(false);
  const isFirstRoute = useRef(true);

  const [draft, setDraft] = useState<IntakeDraft>(() => {
    try {
      const saved = localStorage.getItem(DRAFT_STORAGE_KEY);
      if (saved) {
        return { ...INITIAL_DRAFT, ...JSON.parse(saved) };
      }
    } catch {
      // ignore localStorage read error
    }
    return INITIAL_DRAFT;
  });

  const [submittedCases, setSubmittedCases] = useState<IntakeSubmission[]>([]);

  // Save draft in localStorage
  useEffect(() => {
    try {
      localStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(draft));
    } catch {
      // ignore write error
    }
  }, [draft]);

  // Handle browser back/forward navigation
  useEffect(() => {
    const handlePopState = () => {
      setCurrentPath(window.location.pathname || '/');
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  // Update document title dynamically per route for SEO
  useEffect(() => {
    let pageTitle = 'Reclamar daños causados por terceros | NEXO Reclamaciones';
    if (currentPath === '/que-reclamamos') {
      pageTitle = 'Qué daños se pueden reclamar a una aseguradora | NEXO';
    } else if (currentPath.startsWith('/que-reclamamos/')) {
      const slug = currentPath.replace('/que-reclamamos/', '');
      const cat = DAMAGE_CATEGORIES.find((c) => c.slug === slug);
      if (cat) {
        pageTitle = `${cat.title} · Reclamaciones de Terceros | NEXO Reclamaciones`;
      }
    } else if (currentPath === '/servicios') {
      pageTitle = 'Asesoría para reclamar a aseguradoras | NEXO Servicios';
    } else if (currentPath === '/servicios/orientacion') {
      pageTitle = 'Estudio inicial de tu caso: 45 min por $70.000 | NEXO';
    } else if (currentPath === '/servicios/acompanamiento') {
      pageTitle = 'Acompañamiento en tu reclamación a la aseguradora | NEXO';
    } else if (currentPath === '/como-funciona') {
      pageTitle = 'Cómo Funciona · Proceso en 7 Etapas | NEXO Reclamaciones';
    } else if (currentPath === '/guias') {
      pageTitle = 'Guías y Recursos Educativos sobre Reclamaciones | NEXO';
    } else if (currentPath.startsWith('/guias/')) {
      const slug = currentPath.replace('/guias/', '');
      const guide = EDUCATIONAL_GUIDES.find((g) => g.slug === slug);
      if (guide) {
        pageTitle = `${guide.title} | Guías NEXO Reclamaciones`;
      }
    } else if (currentPath === '/preguntas-frecuentes') {
      pageTitle = 'Preguntas Frecuentes (FAQs) | NEXO Reclamaciones';
    } else if (currentPath === '/contacto') {
      pageTitle = 'Contacto y Evaluación Inicial | NEXO Reclamaciones';
    }
    document.title = pageTitle;
    window.scrollTo({ top: 0, behavior: 'smooth' });
    if (isFirstRoute.current) {
      isFirstRoute.current = false;
    } else {
      document.getElementById('contenido')?.focus({ preventScroll: true });
    }
  }, [currentPath]);

  const navigate = (path: string) => {
    setCurrentPath(path);
    try {
      window.history.pushState({}, '', path);
    } catch {
      // ignore history pushState restriction in sandboxed iframe
    }
  };

  const updateDraft = (partial: Partial<IntakeDraft>) => {
    setDraft((prev) => ({ ...prev, ...partial }));
  };

  const handleSubmission = (submission: IntakeSubmission) => {
    setSubmittedCases((prev) => [submission, ...prev]);
  };

  const handleClearCases = () => {
    setSubmittedCases([]);
  };

  const openIntakeWithCategory = (category: CategoryId) => {
    updateDraft({ category, step: 1 });
    setIntakeModalOpen(true);
  };

  useEffect(() => {
    const handlePrefill = (event: Event) => {
      const detail = (event as CustomEvent<Partial<IntakeDraft>>).detail || {};
      setDraft((prev) => ({ ...prev, ...detail, privacyConsent: false, sensitiveDataConsent: false, step: 1 }));
      setIntakeModalOpen(true);
    };
    window.addEventListener(PREFILL_EVENT, handlePrefill);
    return () => window.removeEventListener(PREFILL_EVENT, handlePrefill);
  }, []);

  const openIntakeWithService = (serviceId: 'orientacion' | 'acompanamiento') => {
    updateDraft({ serviceInterest: serviceId });
    setIntakeModalOpen(true);
  };

  const renderCurrentView = () => {
    if (currentPath === '/' || currentPath === '') {
      return (
        <HomeView
          onNavigate={navigate}
          onSelectCategoryForIntake={openIntakeWithCategory}
          draft={draft}
          onUpdateDraft={updateDraft}
          onSubmitIntake={handleSubmission}
        />
      );
    }

    if (currentPath === '/que-reclamamos') {
      return (
        <ClaimsCategoriesView
          onNavigate={navigate}
          onStartIntakeWithCategory={openIntakeWithCategory}
        />
      );
    }

    if (currentPath.startsWith('/que-reclamamos/')) {
      const slug = currentPath.replace('/que-reclamamos/', '');
      return (
        <ClaimsCategoriesView
          selectedSlug={slug}
          onNavigate={navigate}
          onStartIntakeWithCategory={openIntakeWithCategory}
        />
      );
    }

    if (currentPath === '/servicios') {
      return (
        <ServicesView
          onNavigate={navigate}
          onSelectServiceForIntake={openIntakeWithService}
        />
      );
    }

    if (currentPath.startsWith('/servicios/')) {
      const slug = currentPath.replace('/servicios/', '');
      return (
        <ServicesView
          selectedServiceSlug={slug}
          onNavigate={navigate}
          onSelectServiceForIntake={openIntakeWithService}
        />
      );
    }

    if (currentPath === '/como-funciona') {
      return (
        <HowItWorksView
          onNavigate={navigate}
          onOpenIntakeModal={() => setIntakeModalOpen(true)}
        />
      );
    }

    if (currentPath === '/guias') {
      return (
        <GuidesView
          onNavigate={navigate}
          onStartIntakeWithCategory={openIntakeWithCategory}
        />
      );
    }

    if (currentPath.startsWith('/guias/')) {
      const slug = currentPath.replace('/guias/', '');
      return (
        <GuidesView
          selectedGuideSlug={slug}
          onNavigate={navigate}
          onStartIntakeWithCategory={openIntakeWithCategory}
        />
      );
    }

    if (currentPath === '/preguntas-frecuentes') {
      return (
        <SupportAndLegalView
          mode="faq"
          onNavigate={navigate}
          draft={draft}
          onUpdateDraft={updateDraft}
          onSubmitIntake={handleSubmission}
        />
      );
    }

    if (currentPath === '/contacto') {
      return (
        <SupportAndLegalView
          mode="contacto"
          onNavigate={navigate}
          draft={draft}
          onUpdateDraft={updateDraft}
          onSubmitIntake={handleSubmission}
        />
      );
    }

    if (currentPath === '/politica-de-privacidad') {
      return (
        <SupportAndLegalView
          mode="privacidad"
          onNavigate={navigate}
          draft={draft}
          onUpdateDraft={updateDraft}
          onSubmitIntake={handleSubmission}
        />
      );
    }

    if (currentPath === '/tratamiento-de-datos') {
      return (
        <SupportAndLegalView
          mode="tratamiento-datos"
          onNavigate={navigate}
          draft={draft}
          onUpdateDraft={updateDraft}
          onSubmitIntake={handleSubmission}
        />
      );
    }

    if (currentPath === '/terminos-y-condiciones') {
      return (
        <SupportAndLegalView
          mode="terminos"
          onNavigate={navigate}
          draft={draft}
          onUpdateDraft={updateDraft}
          onSubmitIntake={handleSubmission}
        />
      );
    }

    if (currentPath === '/sobre-nosotros') {
      return <AboutView onNavigate={navigate} />;
    }

    return <NotFoundView onNavigate={navigate} />;
  };

  return (
    <Layout
      currentPath={currentPath}
      onNavigate={navigate}
      onOpenIntakeModal={() => setIntakeModalOpen(true)}
      submittedCases={submittedCases}
      onClearCases={handleClearCases}
    >
      {renderCurrentView()}

      {intakeModalOpen && (
        <IntakeModal onClose={() => setIntakeModalOpen(false)}>
          <IntakeWizard
            draft={draft}
            onUpdateDraft={updateDraft}
            onSubmitIntake={handleSubmission}
            onNavigate={(path) => {
              setIntakeModalOpen(false);
              navigate(path);
            }}
            compact
          />
        </IntakeModal>
      )}
    </Layout>
  );
}
