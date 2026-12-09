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
              <p className="sec-index" aria-hidden="true">04</p>
              <h2 className="font-display text-section text-ink">
                Experience
              </h2>
              <p className="mt-3 max-w-[40ch] text-body text-ink-muted">
                Hands-on web testing and quality assurance work.
              </p>
            </div>

            <div className="divide-y divide-cream-200 border-t border-cream-200 lg:col-span-8 dark:divide-cocoa-800 dark:border-cocoa-800">
              {EXPERIENCE.map((item) => (
                <article key={`${item.role}-${item.organization}`} className="py-6 first:pt-5">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <div>
                      <h3 className="font-display text-title text-ink">
                        {item.role}
                      </h3>
                      <p className="mt-0.5 text-small font-semibold text-ink-body">
                        {item.organization}
                      </p>
                    </div>
                    <span className="text-meta font-medium tabular-nums text-ink-muted">
                      {item.period}
                    </span>
                  </div>

                  <p className="mt-4 max-w-[64ch] text-body text-ink">
                    {item.summary}
                  </p>

                  <ul className="mt-4 max-w-[68ch] list-disc space-y-2 pl-5 text-body text-ink-body">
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
              <h3 className="font-display text-subsection text-ink">
                Organizations
              </h3>
              <p className="mt-3 max-w-[40ch] text-body text-ink-muted">
                Campus engineering and developer communities at PUP.
              </p>
            </div>

            <div className="divide-y divide-cream-200 border-t border-cream-200 lg:col-span-8 lg:border-t-0 dark:divide-cocoa-800 dark:border-cocoa-800">
              {ORGANIZATIONS.map((org) => (
                <div
                  key={org.name}
                  className="grid gap-1 py-5 sm:grid-cols-12 sm:gap-4 lg:first:pt-0"
                >
                  <div className="sm:col-span-8">
                    <h4 className="font-sans text-item text-ink">
                      {org.name}
                    </h4>
                    <p className="mt-0.5 text-small text-ink-body">
                      {org.focus}
                    </p>
                  </div>
                  <div className="text-meta font-medium tabular-nums text-ink-muted sm:col-span-4 sm:text-right">
                    {org.period}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Certifications & Seminars */}
          <div className="grid gap-6 border-t border-cream-200 pt-14 lg:grid-cols-12 lg:gap-12 dark:border-cocoa-800">
            <div className="lg:col-span-4">
              <h3 className="font-display text-subsection text-ink">
                Seminars &amp; Training
              </h3>
            </div>

            <div className="divide-y divide-cream-200 border-t border-cream-200 lg:col-span-8 lg:border-t-0 dark:divide-cocoa-800 dark:border-cocoa-800">
              {CERTIFICATIONS.map((cert) => (
                <div
                  key={cert.title}
                  className="grid gap-1 py-5 sm:grid-cols-12 sm:gap-4 lg:first:pt-0"
                >
                  <div className="sm:col-span-9">
                    <h4 className="font-sans text-item text-ink">
                      {cert.title}
                    </h4>
                    <p className="mt-0.5 text-small text-ink-body">
                      {cert.issuer}
                    </p>
                  </div>
                  <div className="text-meta font-medium tabular-nums text-ink-muted sm:col-span-3 sm:text-right">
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
