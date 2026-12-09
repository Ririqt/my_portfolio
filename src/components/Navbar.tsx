import { useEffect, useState } from 'react';
import { Menu, Moon, Sun, X } from 'lucide-react';
import { resolveAssetUrl, type PortfolioProfileData } from '../lib/api';
import { BrandLogo } from './BrandLogo';

const NAV_ITEMS = [
  { id: 'projects', label: 'Work' },
  { id: 'about', label: 'About' },
  { id: 'skills', label: 'Skills' },
  { id: 'experience', label: 'Experience' },
  { id: 'resume', label: 'Resume' },
  { id: 'contact', label: 'Contact' },
] as const;

interface NavbarProps {
  profile: PortfolioProfileData;
  isDark: boolean;
  onToggleTheme: () => void;
}

export function Navbar({ profile, isDark, onToggleTheme }: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [activeSection, setActiveSection] = useState<string>('');

  const resumeHref = resolveAssetUrl(profile.resumeFile);

  useEffect(() => {
    const computeActiveSection = () => {
      const y = window.scrollY;
      setScrolled(y > 12);

      const sections = NAV_ITEMS.map((item) => document.getElementById(item.id)).filter(
        (el): el is HTMLElement => el !== null,
      );
      if (sections.length === 0) return;

      const atBottom =
        window.innerHeight + y >= document.documentElement.scrollHeight - 24;
      if (atBottom) {
        setActiveSection(sections[sections.length - 1].id);
        return;
      }

      const triggerOffset = 140;
      let current = '';
      for (const section of sections) {
        if (section.getBoundingClientRect().top <= triggerOffset) {
          current = section.id;
        }
      }
      setActiveSection(current);
    };

    computeActiveSection();
    window.addEventListener('scroll', computeActiveSection, { passive: true });
    window.addEventListener('resize', computeActiveSection, { passive: true });
    return () => {
      window.removeEventListener('scroll', computeActiveSection);
      window.removeEventListener('resize', computeActiveSection);
    };
  }, []);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMobileOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  return (
    <header
      className={`hairline-b fixed inset-x-0 top-0 z-50 transition-colors duration-150 ${
        scrolled
          ? 'bg-cream-50/95 backdrop-blur-sm dark:bg-cocoa-900/95'
          : 'bg-cream-50 dark:bg-cocoa-900'
      }`}
    >
      <div className="mx-auto flex h-18 max-w-[1440px] items-center justify-between gap-6 px-6 sm:px-10 lg:px-14">
        <a
          href="#top"
          aria-label={`${profile.fullName} — Home`}
          onClick={() => setActiveSection('')}
          className="inline-flex items-center rounded-sm text-cocoa-950 transition-colors hover:text-cocoa-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cocoa-600 focus-visible:ring-offset-2 focus-visible:ring-offset-cream-50 dark:text-white dark:hover:text-cocoa-200 dark:focus-visible:ring-offset-cocoa-900"
        >
          <BrandLogo className="h-6 w-auto" />
          <span className="sr-only">{profile.fullName}</span>
        </a>

        <nav aria-label="Primary" className="hidden items-center gap-7 md:flex">
          {NAV_ITEMS.map((item) => {
            const isActive = activeSection === item.id;
            return (
              <a
                key={item.id}
                href={`#${item.id}`}
                aria-current={isActive ? 'page' : undefined}
                onClick={() => setActiveSection(item.id)}
                className={`relative py-1 text-small transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cocoa-600 focus-visible:ring-offset-2 focus-visible:ring-offset-cream-50 dark:focus-visible:ring-offset-cocoa-900 ${
                  isActive
                    ? 'font-semibold text-cocoa-950 after:absolute after:inset-x-0 after:-bottom-1 after:h-[2px] after:bg-cocoa-800 dark:text-white dark:after:bg-cocoa-300'
                    : 'font-medium text-cocoa-700 hover:text-cocoa-950 dark:text-cocoa-200 dark:hover:text-white'
                }`}
              >
                {item.label}
              </a>
            );
          })}
        </nav>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
            className="inline-flex h-9 w-9 items-center justify-center rounded-md text-cocoa-700 transition-colors hover:bg-cream-100 hover:text-cocoa-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cocoa-600 focus-visible:ring-offset-2 focus-visible:ring-offset-cream-50 dark:text-cocoa-200 dark:hover:bg-cocoa-800 dark:hover:text-white dark:focus-visible:ring-offset-cocoa-900"
          >
            {isDark ? (
              <Sun className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Moon className="h-4 w-4" aria-hidden="true" />
            )}
          </button>

          <a
            href={resumeHref}
            download="Mharc_Reinald_Rigos_Resume.pdf"
            className="hidden rounded-md border border-cream-300 bg-white px-3.5 py-1.5 text-small font-medium text-cocoa-950 transition-colors hover:border-cocoa-600 hover:bg-cream-100/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cocoa-600 focus-visible:ring-offset-2 focus-visible:ring-offset-cream-50 md:inline-flex dark:border-cocoa-700 dark:bg-cocoa-950/60 dark:text-cream-50 dark:hover:border-cocoa-400 dark:hover:bg-cocoa-800 dark:focus-visible:ring-offset-cocoa-900"
          >
            Download PDF
          </a>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-controls="mobile-navigation"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="inline-flex h-9 w-9 items-center justify-center rounded-md text-cocoa-800 transition-colors hover:bg-cream-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cocoa-600 focus-visible:ring-offset-2 focus-visible:ring-offset-cream-50 md:hidden dark:text-cream-100 dark:hover:bg-cocoa-800 dark:focus-visible:ring-offset-cocoa-900"
          >
            {mobileOpen ? (
              <X className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Menu className="h-5 w-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div
          id="mobile-navigation"
          className="overscroll-contain border-t border-cream-200 bg-cream-50 px-6 pb-6 pt-3 md:hidden dark:border-cocoa-800 dark:bg-cocoa-900"
        >
          <nav aria-label="Mobile" className="flex flex-col divide-y divide-cream-200/80 dark:divide-cocoa-800">
            {NAV_ITEMS.map((item) => {
              const isActive = activeSection === item.id;
              return (
                <a
                  key={item.id}
                  href={`#${item.id}`}
                  aria-current={isActive ? 'page' : undefined}
                  onClick={() => {
                    setActiveSection(item.id);
                    setMobileOpen(false);
                  }}
                  className={`py-3 text-base transition-colors ${
                    isActive
                      ? 'font-semibold text-cocoa-950 underline decoration-cocoa-800 decoration-2 underline-offset-4 dark:text-white dark:decoration-cocoa-300'
                      : 'font-medium text-cocoa-800 hover:text-cocoa-950 dark:text-cream-100 dark:hover:text-white'
                  }`}
                >
                  {item.label}
                </a>
              );
            })}
            <a
              href={resumeHref}
              download="Mharc_Reinald_Rigos_Resume.pdf"
              onClick={() => setMobileOpen(false)}
              className="pt-4 text-base font-medium text-cocoa-700 underline decoration-cream-300 underline-offset-4 hover:text-cocoa-950 dark:text-cocoa-300 dark:decoration-cocoa-700 dark:hover:text-white"
            >
              Download Resume (PDF)
            </a>
          </nav>
        </div>
      )}
    </header>
  );
}
