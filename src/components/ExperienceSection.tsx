import { CERTIFICATIONS, EXPERIENCE, ORGANIZATIONS } from '../data/portfolio';

export function ExperienceSection() {
  return (
    <section
      id="experience"
      className="border-b border-cream-200 bg-white py-20 sm:py-28 dark:border-cocoa-800 dark:bg-cocoa-950"
    >
      <div className="mx-auto max-w-[1440px] px-6 sm:px-10 lg:px-14">
        <div className="space-y-16">
          {/* Work Experience */}
          <div className="grid gap-6 lg:grid-cols-12 lg:gap-12">
            <div className="lg:col-span-4">
              <h2 className="font-display text-3xl font-semibold tracking-tight text-cocoa-950 sm:text-4xl dark:text-white">
                Experience
              </h2>
              <p className="mt-2 text-sm text-cocoa-600 dark:text-cocoa-400">
                Hands-on web testing and quality assurance work.
              </p>
            </div>

            <div className="divide-y divide-cream-200 border-t border-cream-200 lg:col-span-8 dark:divide-cocoa-800 dark:border-cocoa-800">
              {EXPERIENCE.map((item) => (
                <article key={`${item.role}-${item.organization}`} className="py-6 first:pt-5">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <div>
                      <h3 className="font-display text-xl font-semibold text-cocoa-950 dark:text-white">
                        {item.role}
                      </h3>
                      <p className="mt-0.5 text-sm font-medium text-cocoa-700 dark:text-cocoa-300">
                        {item.organization}
                      </p>
                    </div>
                    <span className="text-xs font-medium tabular-nums text-cocoa-500 dark:text-cocoa-400">
                      {item.period}
                    </span>
                  </div>

                  <p className="mt-3 max-w-[62ch] text-sm leading-[1.7] text-cocoa-800/85 dark:text-cream-100/80">
                    {item.summary}
                  </p>

                  <ul className="mt-4 list-disc space-y-2 pl-5 text-sm leading-relaxed text-cocoa-700 dark:text-cocoa-300">
                    {item.bullets.map((bullet) => (
                      <li key={bullet}>{bullet}</li>
                    ))}
                  </ul>
                </article>
              ))}
            </div>
          </div>

          {/* Student Organizations */}
          <div className="grid gap-6 border-t border-cream-200 pt-14 lg:grid-cols-12 lg:gap-12 dark:border-cocoa-800">
            <div className="lg:col-span-4">
              <h3 className="font-display text-2xl font-semibold tracking-tight text-cocoa-950 dark:text-white">
                Organizations
              </h3>
              <p className="mt-2 text-sm text-cocoa-600 dark:text-cocoa-400">
                Campus engineering and developer communities at PUP.
              </p>
            </div>

            <div className="divide-y divide-cream-200 border-t border-cream-200 lg:col-span-8 lg:border-t-0 dark:divide-cocoa-800 dark:border-cocoa-800">
              {ORGANIZATIONS.map((org) => (
                <div
                  key={org.name}
                  className="grid gap-1 py-4 first:pt-0 sm:grid-cols-12 sm:gap-4"
                >
                  <div className="sm:col-span-8">
                    <h4 className="font-display text-base font-semibold text-cocoa-950 dark:text-white">
                      {org.name}
                    </h4>
                    <p className="mt-0.5 text-sm text-cocoa-700 dark:text-cocoa-300">
                      {org.focus}
                    </p>
                  </div>
                  <div className="text-xs font-medium tabular-nums text-cocoa-500 sm:col-span-4 sm:text-right dark:text-cocoa-400">
                    {org.period}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Certifications & Seminars */}
          <div className="grid gap-6 border-t border-cream-200 pt-14 lg:grid-cols-12 lg:gap-12 dark:border-cocoa-800">
            <div className="lg:col-span-4">
              <h3 className="font-display text-2xl font-semibold tracking-tight text-cocoa-950 dark:text-white">
                Seminars &amp; Training
              </h3>
            </div>

            <div className="divide-y divide-cream-200 border-t border-cream-200 lg:col-span-8 lg:border-t-0 dark:divide-cocoa-800 dark:border-cocoa-800">
              {CERTIFICATIONS.map((cert) => (
                <div
                  key={cert.title}
                  className="grid gap-1 py-4 first:pt-0 sm:grid-cols-12 sm:gap-4"
                >
                  <div className="sm:col-span-9">
                    <h4 className="text-sm font-semibold text-cocoa-950 sm:text-base dark:text-white">
                      {cert.title}
                    </h4>
                    <p className="mt-0.5 text-xs text-cocoa-600 dark:text-cocoa-400">
                      {cert.issuer}
                    </p>
                  </div>
                  <div className="text-xs font-medium tabular-nums text-cocoa-500 sm:col-span-3 sm:text-right dark:text-cocoa-400">
                    {cert.date}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
