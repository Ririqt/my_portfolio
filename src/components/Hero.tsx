import { resolveAssetUrl, type PortfolioProfileData } from '../lib/api';

interface HeroProps {
  profile: PortfolioProfileData;
}

export function Hero({ profile }: HeroProps) {
  const portraitSrc = resolveAssetUrl(profile.portraitFile);
  const resumeHref = resolveAssetUrl(profile.resumeFile);

  return (
    <section
      id="top"
      className="border-b border-cream-200 bg-white pt-28 pb-20 sm:pt-36 sm:pb-24 lg:pt-36 lg:pb-28 dark:border-cocoa-800 dark:bg-cocoa-950"
    >
      <div className="hero-enter mx-auto max-w-[1440px] px-6 sm:px-10 lg:px-14">
        <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-16 xl:gap-20">
          <div className="lg:col-span-7">
            <p className="text-sm font-medium text-cocoa-600 sm:text-base dark:text-cocoa-300">
              {profile.status}
            </p>

            <h1 className="mt-4 font-display text-4xl font-semibold tracking-[-0.03em] text-cocoa-950 sm:text-5xl lg:text-6xl xl:text-[4.5rem] xl:leading-[1.03] dark:text-white">
              {profile.fullName}
            </h1>

            <p className="mt-4 text-lg font-medium text-cocoa-700 sm:text-xl xl:text-2xl dark:text-cocoa-200">
              {profile.role}
            </p>

            <p className="mt-6 max-w-[58ch] text-base leading-[1.75] text-cocoa-800/85 sm:text-lg dark:text-cream-100/80">
              {profile.headlineSummary}
            </p>

            <div className="mt-9 flex flex-wrap items-center gap-4">
              <a
                href="#projects"
                className="inline-flex items-center justify-center rounded-md bg-cocoa-700 px-6 py-3 text-sm font-medium text-white transition-colors hover:bg-cocoa-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cocoa-600 focus-visible:ring-offset-2 sm:text-base dark:bg-cocoa-400 dark:text-cocoa-950 dark:hover:bg-cocoa-300 dark:focus-visible:ring-offset-cocoa-950"
              >
                View Selected Work
              </a>

              <a
                href={resumeHref}
                download="Mharc_Reinald_Rigos_Resume.pdf"
                className="inline-flex items-center justify-center rounded-md border border-cream-300 bg-white px-6 py-3 text-sm font-medium text-cocoa-900 transition-colors hover:border-cocoa-600 hover:bg-cream-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cocoa-600 focus-visible:ring-offset-2 sm:text-base dark:border-cocoa-700 dark:bg-transparent dark:text-cream-100 dark:hover:border-cocoa-400 dark:hover:bg-cocoa-900 dark:focus-visible:ring-offset-cocoa-950"
              >
                Download Resume
              </a>
            </div>

            <dl className="mt-14 grid grid-cols-1 gap-8 border-t border-cream-200 pt-8 sm:grid-cols-3 dark:border-cocoa-800">
              <div>
                <dt className="text-xs font-medium text-cocoa-500 dark:text-cocoa-400">
                  Education
                </dt>
                <dd className="mt-1 text-sm font-medium text-cocoa-950 dark:text-cream-50">
                  {profile.degree}
                </dd>
                <dd className="text-xs text-cocoa-600 dark:text-cocoa-300">
                  {profile.university}
                </dd>
              </div>

              <div>
                <dt className="text-xs font-medium text-cocoa-500 dark:text-cocoa-400">
                  Location
                </dt>
                <dd className="mt-1 text-sm font-medium text-cocoa-950 dark:text-cream-50">
                  {profile.location}
                </dd>
                <dd className="text-xs tabular-nums text-cocoa-600 dark:text-cocoa-300">
                  {profile.graduation}
                </dd>
              </div>

              <div>
                <dt className="text-xs font-medium text-cocoa-500 dark:text-cocoa-400">
                  Profiles
                </dt>
                <dd className="mt-1 flex flex-wrap gap-x-3.5 gap-y-1 text-sm font-medium">
                  {profile.socials.github && (
                    <a
                      href={profile.socials.github}
                      target="_blank"
                      rel="noreferrer"
                      className="text-cocoa-800 underline decoration-cream-300 underline-offset-4 transition-colors hover:text-cocoa-600 hover:decoration-cocoa-600 dark:text-cream-100 dark:decoration-cocoa-700 dark:hover:text-cocoa-300"
                    >
                      GitHub
                    </a>
                  )}
                  {profile.socials.linkedin && (
                    <a
                      href={profile.socials.linkedin}
                      target="_blank"
                      rel="noreferrer"
                      className="text-cocoa-800 underline decoration-cream-300 underline-offset-4 transition-colors hover:text-cocoa-600 hover:decoration-cocoa-600 dark:text-cream-100 dark:decoration-cocoa-700 dark:hover:text-cocoa-300"
                    >
                      LinkedIn
                    </a>
                  )}
                  <a
                    href={`mailto:${profile.email}`}
                    className="text-cocoa-800 underline decoration-cream-300 underline-offset-4 transition-colors hover:text-cocoa-600 hover:decoration-cocoa-600 dark:text-cream-100 dark:decoration-cocoa-700 dark:hover:text-cocoa-300"
                  >
                    Email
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
              <figcaption className="mt-3 flex items-center justify-between gap-2 text-xs text-cocoa-600 dark:text-cocoa-400">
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
