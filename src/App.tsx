import { useCallback, useEffect, useState } from 'react';
import { AboutSection } from './components/AboutSection';
import { AdminPortal } from './components/admin/AdminPortal';
import { ContactSection } from './components/ContactSection';
import { ExperienceSection } from './components/ExperienceSection';
import { Footer } from './components/Footer';
import { Hero } from './components/Hero';
import { Navbar } from './components/Navbar';
import { useGlobalShortcuts } from './hooks/useGlobalShortcuts';
import { ResumeSection } from './components/ResumeSection';
import { ProjectsSection } from './components/ProjectsSection';
import { SkillsSection } from './components/SkillsSection';
import {
  fetchPublicPortfolio,
  getDefaultPortfolioSnapshot,
  groupSkillsByCategory,
  subscribePortfolioUpdates,
  type BackendMode,
  type PortfolioSnapshot,
} from './lib/api';

function isAdminRoute(): boolean {
  if (typeof window === 'undefined') return false;
  return window.location.hash.replace(/^#/, '').startsWith('/admin');
}

export function App() {
  useGlobalShortcuts();
  const [isDark, setIsDark] = useState<boolean>(() => {
    if (typeof document === 'undefined') return false;
    return document.documentElement.classList.contains('dark');
  });

  const [inAdmin, setInAdmin] = useState<boolean>(isAdminRoute);
  const [backendMode, setBackendMode] = useState<BackendMode>('preview');
  const [portfolio, setPortfolio] = useState<PortfolioSnapshot>(getDefaultPortfolioSnapshot);

  useEffect(() => {
    const root = document.documentElement;
    const themeMeta = document.querySelector('meta[name="theme-color"]');
    if (isDark) {
      root.classList.add('dark');
      localStorage.setItem('portfolio-theme', 'dark');
      themeMeta?.setAttribute('content', '#140e0b');
    } else {
      root.classList.remove('dark');
      localStorage.setItem('portfolio-theme', 'light');
      themeMeta?.setAttribute('content', '#ffffff');
    }
  }, [isDark]);

  const refreshPortfolio = useCallback(async () => {
    const { mode, snapshot } = await fetchPublicPortfolio();
    setBackendMode((prevMode) => {
      if (prevMode === 'php' && mode === 'preview') {
        return prevMode;
      }
      setPortfolio(snapshot);
      return mode;
    });
  }, []);

  useEffect(() => {
    const onHashChange = () => {
      const nextAdmin = isAdminRoute();
      setInAdmin(nextAdmin);
      if (!nextAdmin) {
        void refreshPortfolio();
      }
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, [refreshPortfolio]);

  useEffect(() => {
    void refreshPortfolio();
  }, [refreshPortfolio]);

  useEffect(() => {
    const unsubscribe = subscribePortfolioUpdates(() => {
      void refreshPortfolio();
    });

    const onVisibilityOrFocus = () => {
      if (!isAdminRoute() && document.visibilityState === 'visible') {
        void refreshPortfolio();
      }
    };

    window.addEventListener('focus', onVisibilityOrFocus);
    document.addEventListener('visibilitychange', onVisibilityOrFocus);

    return () => {
      unsubscribe();
      window.removeEventListener('focus', onVisibilityOrFocus);
      document.removeEventListener('visibilitychange', onVisibilityOrFocus);
    };
  }, [refreshPortfolio]);

  function openAdmin() {
    window.location.hash = '#/admin';
    setInAdmin(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function backToPortfolio() {
    window.location.hash = '#top';
    setInAdmin(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
    void refreshPortfolio();
  }

  if (inAdmin) {
    return (
      <AdminPortal
        isDark={isDark}
        onToggleTheme={() => setIsDark((prev) => !prev)}
        onBackToPortfolio={backToPortfolio}
        onPortfolioChanged={(nextSnapshot) => {
          if (nextSnapshot) {
            setPortfolio(nextSnapshot);
          } else {
            void refreshPortfolio();
          }
        }}
      />
    );
  }

  const skillCategories = groupSkillsByCategory(portfolio.skills);

  return (
    <div className="paper-grid min-h-screen bg-white text-cocoa-950 dark:bg-cocoa-950 dark:text-cream-50">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-md focus:bg-cocoa-700 focus:px-4 focus:py-2 focus:text-sm font-medium text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cocoa-400"
      >
        Skip to main content
      </a>

      <Navbar
        profile={portfolio.profile}
        isDark={isDark}
        onToggleTheme={() => setIsDark((prev) => !prev)}
      />

      <main id="main-content">
        <Hero profile={portfolio.profile} />
        <ProjectsSection projects={portfolio.projects} />
        <AboutSection profile={portfolio.profile} />
        <SkillsSection categories={skillCategories} />
        <ExperienceSection />
        <ResumeSection
          profile={portfolio.profile}
          projects={portfolio.projects}
          skillCategories={skillCategories}
        />
        <ContactSection profile={portfolio.profile} backendMode={backendMode} />
      </main>

      <Footer profile={portfolio.profile} onOpenAdmin={openAdmin} />
    </div>
  );
}

export default App;
