import { COURSEWORK } from '../data/portfolio';
import type { PortfolioProfileData } from '../lib/api';

const FOCUS_AREAS = [
  {
    title: 'Web Development',
    description:
      'Semantic HTML, responsive CSS, TypeScript, and React interfaces structured for fast loading and straightforward navigation.',
  },
  {
    title: 'Algorithms & Software Logic',
    description:
      'Applying Python, Java, and Data Structures & Algorithms to interactive tools like Windsurf.',
  },
  {
    title: 'Website QA & Cross-Browser Testing',
    description:
      'Checking live sites for broken links, layout regressions, and device compatibility with clear defect reports.',
  },
  {
    title: 'Computer Engineering Fundamentals',
    description:
      'Operating systems, computer hardware troubleshooting, circuit analysis, and CAD coursework at PUP.',
  },
] as const;

interface AboutSectionProps {
  profile: PortfolioProfileData;
}

export function AboutSection({ profile }: AboutSectionProps) {
  return (
    <section
      id="about"
      className="border-b border-cream-200 bg-white py-20 sm:py-28 dark:border-cocoa-800 dark:bg-cocoa-950"
    >
      <div className="mx-auto max-w-[1440px] px-6 sm:px-10 lg:px-14">
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-16 xl:gap-20">
          <div className="lg:col-span-5">
            <p className="sec-index" aria-hidden="true">02</p>
            <h2 className="font-display text-section text-ink">
              About
            </h2>

            <div className="mt-7 max-w-[62ch] space-y-5">
              {profile.aboutParagraphs.map((paragraph, index) => (
                <p
                  key={index}
                  className={index === 0 ? 'text-lead text-ink' : 'text-body text-ink-body'}
                >
                  {paragraph}
                </p>
              ))}
            </div>

            <div className="mt-8 border-t border-cream-200 pt-6 dark:border-cocoa-800">
              <h3 className="font-sans text-item text-ink">
                {profile.degree}
              </h3>
              <p className="mt-1 text-small text-ink-body">
                {profile.university}
              </p>
              <p className="mt-0.5 text-meta tabular-nums text-ink-muted">
                {profile.graduation}
              </p>
            </div>
          </div>

          <div className="lg:col-span-7">
            <h3 className="font-display text-title text-ink">
              Focus Areas
            </h3>

            <dl className="mt-4 divide-y divide-cream-200 border-y border-cream-200 dark:divide-cocoa-800 dark:border-cocoa-800">
              {FOCUS_AREAS.map((area) => (
                <div
                  key={area.title}
                  className="grid gap-1.5 py-6 sm:grid-cols-12 sm:gap-6"
                >
                  <dt className="text-item text-balance text-ink sm:col-span-5">
                    {area.title}
                  </dt>
                  <dd className="text-body text-ink-body sm:col-span-7">
                    {area.description}
                  </dd>
                </div>
              ))}
            </dl>

            <div className="mt-10">
              <h3 className="font-display text-title text-ink">Selected Coursework</h3>
              <ul className="mt-3 grid gap-x-6 gap-y-1.5 text-small text-ink-body sm:grid-cols-2">
                {COURSEWORK.map((course) => (
                  <li key={course}>{course}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
