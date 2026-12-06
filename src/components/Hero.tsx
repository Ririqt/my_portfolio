import { resolveAssetUrl, type PortfolioProfileData } from '../lib/api';
import { CircuitBackdrop } from './CircuitBackdrop';

interface HeroProps {
  profile: PortfolioProfileData;
}

export function Hero({ profile }: HeroProps) {
  const portraitSrc = resolveAssetUrl(profile.portraitFile);
  const resumeHref = resolveAssetUrl(profile.resumeFile);
  // Break the name between given names and surname, when the profile data allows it
  const surname = profile.fullName.startsWith(`${profile.firstName} `)
    ? profile.fullName.slice(profile.firstName.length + 1)
    : '';

  return (
    <section
      id="top"
      className="paper-grid relative overflow-x-clip border-b border-cream-200 bg-white pt-28 pb-20 sm:pt-36 sm:pb-24 lg:pt-36 lg:pb-28 dark:border-cocoa-800 dark:bg-cocoa-950"
    >
      <CircuitBackdrop />
      <div className="hero-enter relative mx-auto max-w-[1440px] px-6 sm:px-10 lg:px-14">
        <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-16 xl:gap-20">
          <div className="lg:col-span-7">
            <h1 className="hero-name font-display text-display text-ink lg:text-display-lg">
              {surname ? (
                <>
                  <span className="block">{profile.firstName}</span> {surname}
                </>
              ) : (
                profile.fullName
              )}
            </h1>

            <p className="mt-6 text-title font-medium text-balance text-ink">{profile.role}</p>

            <p className="mt-4 max-w-[56ch] text-lead text-ink-body max-sm:text-wrap">
              {profile.headlineSummary}
            </p>

            <div className="mt-9 flex flex-wrap items-center gap-4">
              <a
                href="#projects"
                className="inline-flex items-center justify-center rounded-md bg-cocoa-700 px-6 py-3 text-base font-medium text-white transition-colors hover:bg-cocoa-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cocoa-600 focus-visible:ring-offset-2 dark:bg-cocoa-400 dark:text-cocoa-950 dark:hover:bg-cocoa-300 dark:focus-visible:ring-offset-cocoa-950"
              >
                View Selected Work
              </a>

              <a
                href={resumeHref}
                download="Mharc_Reinald_Rigos_Resume.pdf"
                className="inline-flex items-center justify-center rounded-md border border-cream-300 bg-white px-6 py-3 text-base font-medium text-cocoa-900 transition-colors hover:border-cocoa-600 hover:bg-cream-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cocoa-600 focus-visible:ring-offset-2 dark:border-cocoa-700 dark:bg-transparent dark:text-cream-100 dark:hover:border-cocoa-400 dark:hover:bg-cocoa-900 dark:focus-visible:ring-offset-cocoa-950"
              >
                Download Resume
              </a>
            </div>

            <p className="mt-6 flex items-center gap-2.5 text-small font-medium text-ink">
              <span
                aria-hidden="true"
                className="h-2 w-2 shrink-0 rounded-full bg-cocoa-500 dark:bg-cocoa-300"
              />
              {profile.status}
            </p>

            <dl className="mt-10 grid grid-cols-1 gap-8 border-t border-cream-200 pt-8 sm:grid-cols-3 lg:grid-cols-2 xl:grid-cols-3 dark:border-cocoa-800">
              <div>
                <dt className="text-meta text-ink-muted">
                  Education
                </dt>
                <dd className="mt-1 text-small font-semibold text-ink">
                  {profile.degree}
                </dd>
                <dd className="text-meta text-ink-body">
                  {profile.university}
                </dd>
              </div>

              <div>
                <dt className="text-meta text-ink-muted">
                  Location
                </dt>
                <dd className="mt-1 text-small font-semibold text-ink">
                  {profile.location}
                </dd>
                <dd className="text-meta tabular-nums text-ink-body">
                  {profile.graduation}
                </dd>
              </div>

              <div>
                <dt className="text-meta text-ink-muted">
                  Profiles
                </dt>
                <dd className="mt-2 flex items-center gap-2.5">
                  {profile.socials.github && (
                    <a
                      href={profile.socials.github}
                      target="_blank"
                      rel="noreferrer"
                      aria-label="GitHub"
                      className="group relative inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-cream-200 bg-cream-50 text-cocoa-700 transition-colors hover:border-cocoa-700 hover:bg-cocoa-700 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cocoa-600 focus-visible:ring-offset-2 dark:border-cocoa-800 dark:bg-cocoa-900 dark:text-cocoa-200 dark:hover:border-cocoa-400 dark:hover:bg-cocoa-400 dark:hover:text-cocoa-950 dark:focus-visible:ring-offset-cocoa-950"
                    >
                      <svg
                        viewBox="0 0 24 24"
                        fill="currentColor"
                        aria-hidden="true"
                        focusable="false"
                        className="h-[17px] w-[17px]"
                      >
                        <path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0 1 12 6.844a9.59 9.59 0 0 1 2.504.337c1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.02 10.02 0 0 0 22 12.017C22 6.484 17.522 2 12 2Z" />
                      </svg>
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute top-full left-1/2 z-20 mt-2 -translate-x-1/2 translate-y-1 whitespace-nowrap rounded-md bg-cocoa-900 px-2.5 py-1 text-xs font-medium text-cream-50 opacity-0 transition-[opacity,transform] duration-150 ease-out group-hover:translate-y-0 group-hover:opacity-100 group-focus-visible:translate-y-0 group-focus-visible:opacity-100 motion-reduce:transition-none dark:bg-cream-50 dark:text-cocoa-950"
                      >
                        <span className="absolute -top-1 left-1/2 h-2 w-2 -translate-x-1/2 rotate-45 bg-cocoa-900 dark:bg-cream-50" />
                        <span className="relative">GitHub</span>
                      </span>
                    </a>
                  )}
                  {profile.socials.linkedin && (
                    <a
                      href={profile.socials.linkedin}
                      target="_blank"
                      rel="noreferrer"
                      aria-label="LinkedIn"
                      className="group relative inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-cream-200 bg-cream-50 text-cocoa-700 transition-colors hover:border-cocoa-700 hover:bg-cocoa-700 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cocoa-600 focus-visible:ring-offset-2 dark:border-cocoa-800 dark:bg-cocoa-900 dark:text-cocoa-200 dark:hover:border-cocoa-400 dark:hover:bg-cocoa-400 dark:hover:text-cocoa-950 dark:focus-visible:ring-offset-cocoa-950"
                    >
                      <svg
                        viewBox="0 0 24 24"
                        fill="currentColor"
                        aria-hidden="true"
                        focusable="false"
                        className="h-[15px] w-[15px]"
                      >
                        <circle cx="5.2" cy="5.2" r="2.2" />
                        <rect x="3.3" y="9.2" width="3.8" height="11.8" rx="0.5" />
                        <path d="M9.8 9.2h3.6v1.65h.05c.5-.95 1.73-1.95 3.56-1.95 3.8 0 4.5 2.5 4.5 5.75V21h-3.8v-5.6c0-1.34-.03-3.06-1.86-3.06-1.87 0-2.16 1.46-2.16 2.96V21H9.8V9.2Z" />
                      </svg>
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute top-full left-1/2 z-20 mt-2 -translate-x-1/2 translate-y-1 whitespace-nowrap rounded-md bg-cocoa-900 px-2.5 py-1 text-xs font-medium text-cream-50 opacity-0 transition-[opacity,transform] duration-150 ease-out group-hover:translate-y-0 group-hover:opacity-100 group-focus-visible:translate-y-0 group-focus-visible:opacity-100 motion-reduce:transition-none dark:bg-cream-50 dark:text-cocoa-950"
                      >
                        <span className="absolute -top-1 left-1/2 h-2 w-2 -translate-x-1/2 rotate-45 bg-cocoa-900 dark:bg-cream-50" />
                        <span className="relative">LinkedIn</span>
                      </span>
                    </a>
                  )}
                  <a
                    href={`mailto:${profile.email}`}
                    aria-label="Email"
                    className="group relative inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-cream-200 bg-cream-50 text-cocoa-700 transition-colors hover:border-cocoa-700 hover:bg-cocoa-700 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cocoa-600 focus-visible:ring-offset-2 dark:border-cocoa-800 dark:bg-cocoa-900 dark:text-cocoa-200 dark:hover:border-cocoa-400 dark:hover:bg-cocoa-400 dark:hover:text-cocoa-950 dark:focus-visible:ring-offset-cocoa-950"
                  >
                    <svg
                      viewBox="0 0 24 24"
                      fill="currentColor"
                      aria-hidden="true"
                      focusable="false"
                      className="h-[16px] w-[16px]"
                    >
                      <path d="M3.75 5.25A2.25 2.25 0 0 0 1.5 7.5v.443c0 .234.12.452.318.578l9.39 5.975a1.5 1.5 0 0 0 1.584 0l9.39-5.975a.685.685 0 0 0 .318-.578V7.5a2.25 2.25 0 0 0-2.25-2.25H3.75Z" />
                      <path d="M22.5 9.93l-8.894 5.66a3 3 0 0 1-3.212 0L1.5 9.93V16.5a2.25 2.25 0 0 0 2.25 2.25h16.5a2.25 2.25 0 0 0 2.25-2.25V9.93Z" />
                    </svg>
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute top-full left-1/2 z-20 mt-2 -translate-x-1/2 translate-y-1 whitespace-nowrap rounded-md bg-cocoa-900 px-2.5 py-1 text-xs font-medium text-cream-50 opacity-0 transition-[opacity,transform] duration-150 ease-out group-hover:translate-y-0 group-hover:opacity-100 group-focus-visible:translate-y-0 group-focus-visible:opacity-100 motion-reduce:transition-none dark:bg-cream-50 dark:text-cocoa-950"
                    >
                      <span className="absolute -top-1 left-1/2 h-2 w-2 -translate-x-1/2 rotate-45 bg-cocoa-900 dark:bg-cream-50" />
                      <span className="relative">Email</span>
                    </span>
                  </a>
                </dd>
              </div>
            </dl>
          </div>

          <div className="lg:col-span-5">
            <figure className="mx-auto max-w-sm lg:max-w-none">
              <a
                href="https://www.facebook.com/ririism3/"
                target="_blank"
                rel="noreferrer"
                aria-label={`${profile.fullName} Facebook profile`}
                className="group block overflow-hidden rounded-xl border border-cream-200 bg-cream-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cocoa-600 focus-visible:ring-offset-4 dark:border-cocoa-800 dark:bg-cocoa-900 dark:focus-visible:ring-offset-cocoa-950"
              >
                <img
                  src={portraitSrc}
                  alt={`${profile.fullName} standing against a red brick wall`}
                  width={800}
                  height={1000}
                  loading="eager"
                  fetchPriority="high"
                  className="aspect-[4/5] w-full object-cover object-top transition-transform duration-500 ease-out group-hover:scale-[1.015]"
                />
              </a>
              <figcaption className="mt-3 flex items-center justify-between gap-2 text-meta text-ink-muted">
                <span>
                  {profile.nickname} ({profile.firstName})
                </span>
                <a
                  href="https://www.facebook.com/ririism3/"
                  target="_blank"
                  rel="noreferrer"
                  className="underline decoration-cream-300 underline-offset-4 transition-colors hover:text-cocoa-950 hover:decoration-cocoa-600 dark:decoration-cocoa-700 dark:hover:text-cream-100"
                >
                  Facebook
                </a>
              </figcaption>
            </figure>
          </div>
        </div>
      </div>
    </section>
  );
}
