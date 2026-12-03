/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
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

const DRAFT_STORAGE_KEY = 'nexo_intake_draft_v1';
const SUBMISSIONS_STORAGE_KEY = 'nexo_submissions_v1';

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

  const [submittedCases, setSubmittedCases] = useState<IntakeSubmission[]>(() => {
    try {
      const saved = localStorage.getItem(SUBMISSIONS_STORAGE_KEY);
      if (saved) {
        return JSON.parse(saved);
      }
    } catch {
      // ignore localStorage read error
    }
    return [];
  });

  // Save draft in localStorage
  useEffect(() => {
    try {
      localStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(draft));
    } catch {
      // ignore write error
    }
  }, [draft]);

  // Save submitted cases in localStorage
  useEffect(() => {
    try {
      localStorage.setItem(SUBMISSIONS_STORAGE_KEY, JSON.stringify(submittedCases));
    } catch {
      // ignore write error
    }
  }, [submittedCases]);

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
    let pageTitle = 'NEXO Reclamaciones — Orientación, Orden y Acompañamiento';
    if (currentPath === '/que-reclamamos') {
      pageTitle = 'Qué Reclamamos · Categorías de Daños por Terceros | NEXO Reclamaciones';
    } else if (currentPath.startsWith('/que-reclamamos/')) {
      const slug = currentPath.replace('/que-reclamamos/', '');
      const cat = DAMAGE_CATEGORIES.find((c) => c.slug === slug);
      if (cat) {
        pageTitle = `${cat.title} · Reclamaciones de Terceros | NEXO Reclamaciones`;
      }
    } else if (currentPath === '/servicios') {
      pageTitle = 'Servicios: Orientación Inicial ($70.000 COP) y Acompañamiento | NEXO';
    } else if (currentPath === '/servicios/orientacion') {
      pageTitle = 'Orientación Inicial ($70.000 COP) · Hoja de Ruta y Checklist | NEXO';
    } else if (currentPath === '/servicios/acompanamiento') {
      pageTitle = 'Acompañamiento y Gestión de Reclamación | NEXO Reclamaciones';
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
    try {
      localStorage.removeItem(SUBMISSIONS_STORAGE_KEY);
    } catch {
      // ignore
    }
  };

  const openIntakeWithCategory = (category: CategoryId) => {
    updateDraft({ category, step: 1 });
    setIntakeModalOpen(true);
  };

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

    // Fallback to Home
    return (
      <HomeView
        onNavigate={navigate}
        onSelectCategoryForIntake={openIntakeWithCategory}
        draft={draft}
        onUpdateDraft={updateDraft}
        onSubmitIntake={handleSubmission}
      />
    );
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

      {/* Modal global para "Solicitar orientación" desde cualquier vista */}
      {intakeModalOpen && (
        <div className="fixed inset-0 z-50 bg-[#10243A]/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white w-full max-w-2xl rounded-[14px] shadow-xl border border-[#DCE4EC] overflow-hidden my-8">
            <div className="px-6 py-4 bg-[#F4F7FA] border-b border-[#DCE4EC] flex items-center justify-between">
              <div>
                <h2 className="text-base font-bold text-[#10243A]">
                  Solicitar orientación y evaluación preliminar
                </h2>
                <p className="text-xs text-[#637386]">
                  NEXO Reclamaciones · Claridad, orden documental y acompañamiento
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIntakeModalOpen(false)}
                className="p-1.5 text-[#637386] hover:text-[#10243A] rounded-[8px] hover:bg-white transition-colors"
                aria-label="Cerrar ventana de evaluación"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-4 sm:p-6 max-h-[82vh] overflow-y-auto">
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
            </div>
          </div>
        </div>
      )}
    </Layout>
  );
}
