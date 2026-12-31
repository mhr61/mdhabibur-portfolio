/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { lazy, Suspense, useCallback, useEffect, useState } from 'react';
import { MotionConfig } from 'motion/react';
import { ContactSection } from './components/ContactSection';
import { EducationSection } from './components/EducationSection';
import { ErrorBoundary } from './components/ErrorBoundary';
import { ExpertiseSection } from './components/ExpertiseSection';
import { FAQSection } from './components/FAQSection';
import { FloatingWhatsApp } from './components/FloatingWhatsApp';
import { Footer } from './components/Footer';
import { Hero } from './components/Hero';
import { Navbar, type ThemeMode } from './components/Navbar';
import { ProcessSection } from './components/ProcessSection';
import { PublicationsSection } from './components/PublicationsSection';
import { ScrollChrome } from './components/ScrollChrome';
import { ScrollReveal } from './components/ScrollReveal';
import { SoftwareMarquee } from './components/SoftwareMarquee';
import { UsefulLinksSection } from './components/UsefulLinksSection';
import { WorkSection } from './components/WorkSection';
import type { DesignWork, Lang } from './data/profileData';
import {
  getDefaultPortfolio,
  loadPublicPortfolio,
  type PublicationItem,
  type PublicPortfolioData,
} from './lib/portfolioStore';

const AdminPanel = lazy(() =>
  import('./components/admin/AdminPanel').then((m) => ({ default: m.AdminPanel }))
);
const CVModal = lazy(() =>
  import('./components/CVModal').then((m) => ({ default: m.CVModal }))
);
const ProjectModal = lazy(() =>
  import('./components/ProjectModal').then((m) => ({ default: m.ProjectModal }))
);
const PublicationModal = lazy(() =>
  import('./components/PublicationModal').then((m) => ({ default: m.PublicationModal }))
);

function checkIsAdminHash(): boolean {
  return window.location.hash === '#admin' || window.location.pathname === '/admin';
}

function getInitialTheme(): ThemeMode {
  try {
    return localStorage.getItem('portfolio_theme') === 'light' ? 'light' : 'dark';
  } catch {
    return 'dark';
  }
}

export default function App() {
  const [lang, setLang] = useState<Lang>('en');
  const [theme, setTheme] = useState<ThemeMode>(getInitialTheme);
  const [cvOpen, setCvOpen] = useState(false);
  const [adminOpen, setAdminOpen] = useState<boolean>(checkIsAdminHash);
  const [portfolio, setPortfolio] = useState<PublicPortfolioData>(getDefaultPortfolio);
  const [selectedWork, setSelectedWork] = useState<DesignWork | null>(null);
  const [selectedPublication, setSelectedPublication] = useState<PublicationItem | null>(null);
  const [workList, setWorkList] = useState<DesignWork[]>([]);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    const meta = document.getElementById('theme-color-meta');
    meta?.setAttribute('content', theme === 'dark' ? '#060b17' : '#f4f7fc');
    try {
      localStorage.setItem('portfolio_theme', theme);
    } catch {
      // Ignore storage errors
    }
  }, [theme]);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  }, []);

  const refreshPortfolio = useCallback(async () => {
    const next = await loadPublicPortfolio();
    setPortfolio(next);
  }, []);

  useEffect(() => {
    void refreshPortfolio();
  }, [refreshPortfolio]);

  useEffect(() => {
    const onHashChange = () => setAdminOpen(checkIsAdminHash());
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const openAdmin = useCallback(() => {
    window.location.hash = 'admin';
    setAdminOpen(true);
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  const closeAdmin = useCallback(() => {
    if (window.location.hash === '#admin') {
      window.history.replaceState(null, '', window.location.pathname);
    }
    setAdminOpen(false);
  }, []);

  const handleExploreWork = useCallback(() => {
    const el = document.getElementById('work');
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, []);

  const handleSelectWork = useCallback((work: DesignWork, list: DesignWork[]) => {
    setSelectedWork(work);
    setWorkList(list);
  }, []);

  const currentIndex = selectedWork
    ? workList.findIndex((item) => item.id === selectedWork.id)
    : -1;

  const handlePrev = useCallback(() => {
    if (workList.length < 2 || currentIndex < 0) return;
    setSelectedWork(workList[(currentIndex - 1 + workList.length) % workList.length]);
  }, [currentIndex, workList]);

  const handleNext = useCallback(() => {
    if (workList.length < 2 || currentIndex < 0) return;
    setSelectedWork(workList[(currentIndex + 1) % workList.length]);
  }, [currentIndex, workList]);

  return (
    <ErrorBoundary>
      <MotionConfig reducedMotion="user">
        {adminOpen ? (
          <Suspense
            fallback={
              <div className="flex min-h-screen items-center justify-center bg-[#060b17] text-sm font-semibold text-cyan-300">
                Loading Admin Panel...
              </div>
            }
          >
            <AdminPanel
              data={portfolio}
              onRefresh={refreshPortfolio}
              onClose={closeAdmin}
            />
          </Suspense>
        ) : (
          <div className="portfolio-shell min-h-screen bg-[#060b17] text-slate-100 overflow-x-hidden selection:bg-cyan-500 selection:text-slate-950 transition-colors duration-250">
            <Navbar
              lang={lang}
              setLang={setLang}
              theme={theme}
              onToggleTheme={toggleTheme}
              settings={portfolio.settings}
            />

            <main>
              <Hero
                lang={lang}
                onExploreWork={handleExploreWork}
                settings={portfolio.settings}
              />

              <SoftwareMarquee lang={lang} skills={portfolio.skills} />

              <ScrollReveal>
                <WorkSection
                  lang={lang}
                  onSelectWork={handleSelectWork}
                  works={portfolio.works}
                  behanceUrl={portfolio.settings.behanceUrl}
                />
              </ScrollReveal>

              <ScrollReveal>
                <ExpertiseSection lang={lang} services={portfolio.services} />
              </ScrollReveal>

              <ScrollReveal>
                <ProcessSection lang={lang} steps={portfolio.processSteps} />
              </ScrollReveal>

              <ScrollReveal>
                <PublicationsSection
                  lang={lang}
                  publications={portfolio.publications}
                  onPreview={setSelectedPublication}
                  onOpenAdmin={openAdmin}
                />
              </ScrollReveal>

              <ScrollReveal>
                <EducationSection
                  lang={lang}
                  academic={portfolio.educationAcademic}
                  courses={portfolio.educationCourses}
                  skills={portfolio.skills}
                  personalDetails={portfolio.personalDetails}
                />
              </ScrollReveal>

              <ScrollReveal>
                <FAQSection lang={lang} faqs={portfolio.faqs} />
              </ScrollReveal>

              <ScrollReveal>
                <ContactSection
                  lang={lang}
                  onOpenCV={() => setCvOpen(true)}
                  settings={portfolio.settings}
                  socialLinks={portfolio.socialLinks}
                />
              </ScrollReveal>

              <ScrollReveal>
                <UsefulLinksSection lang={lang} links={portfolio.usefulLinks} />
              </ScrollReveal>
            </main>

            <Footer
              lang={lang}
              settings={portfolio.settings}
              onOpenAdmin={openAdmin}
            />

            <Suspense fallback={null}>
              {selectedWork && (
                <ProjectModal
                  work={selectedWork}
                  currentIndex={currentIndex}
                  totalCount={workList.length}
                  lang={lang}
                  onClose={() => setSelectedWork(null)}
                  onPrev={handlePrev}
                  onNext={handleNext}
                />
              )}

              {cvOpen && (
                <CVModal
                  isOpen={cvOpen}
                  onClose={() => setCvOpen(false)}
                  lang={lang}
                  portfolio={portfolio}
                />
              )}

              {selectedPublication && (
                <PublicationModal
                  item={selectedPublication}
                  lang={lang}
                  onClose={() => setSelectedPublication(null)}
                />
              )}
            </Suspense>

            <ScrollChrome lang={lang} />
            <FloatingWhatsApp whatsappUrl={portfolio.settings.whatsappUrl} lang={lang} />
          </div>
        )}
      </MotionConfig>
    </ErrorBoundary>
  );
}
