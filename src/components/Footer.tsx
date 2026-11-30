import type { PortfolioProfileData } from '../lib/api';

interface FooterProps {
  profile: PortfolioProfileData;
  onOpenAdmin: () => void;
}

export function Footer({ profile, onOpenAdmin }: FooterProps) {
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-cream-200 bg-white py-10 dark:border-cocoa-800 dark:bg-cocoa-950">
      <div className="mx-auto flex max-w-[1440px] flex-col items-start justify-between gap-4 px-6 text-sm sm:flex-row sm:items-center sm:px-10 lg:px-14">
        <p className="text-cocoa-600 dark:text-cocoa-400">
          © {year} {profile.fullName}
        </p>

        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-cocoa-700 dark:text-cocoa-300">
          {profile.socials.github && (
            <a
              href={profile.socials.github}
              target="_blank"
              rel="noreferrer"
              className="transition-colors hover:text-cocoa-950 dark:hover:text-white"
            >
              GitHub
            </a>
          )}
          {profile.socials.linkedin && (
            <a
              href={profile.socials.linkedin}
              target="_blank"
              rel="noreferrer"
              className="transition-colors hover:text-cocoa-950 dark:hover:text-white"
            >
              LinkedIn
            </a>
          )}
          <a
            href={`mailto:${profile.email}`}
            className="transition-colors hover:text-cocoa-950 dark:hover:text-white"
          >
            Email
          </a>
          <button
            type="button"
            onClick={onOpenAdmin}
            className="text-cocoa-500 transition-colors hover:text-cocoa-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cocoa-600 focus-visible:ring-offset-2 dark:text-cocoa-400 dark:hover:text-white dark:focus-visible:ring-offset-cocoa-950"
          >
            Admin
          </button>
          <a
            href="#top"
            className="font-medium text-cocoa-900 underline decoration-cream-300 underline-offset-4 transition-colors hover:decoration-cocoa-700 dark:text-cream-100 dark:decoration-cocoa-700"
          >
            Back to top
          </a>
        </div>
      </div>
    </footer>
  );
}
