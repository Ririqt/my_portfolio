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
            <h2 className="font-display text-3xl font-semibold tracking-tight text-cocoa-950 sm:text-4xl dark:text-white">
              About
            </h2>

            <div className="mt-6 space-y-4 text-base leading-[1.75] text-cocoa-800/85 dark:text-cream-100/80">
              {profile.aboutParagraphs.map((paragraph, index) => (
                <p key={index}>{paragraph}</p>
              ))}
            </div>

            <div className="mt-8 border-t border-cream-200 pt-6 dark:border-cocoa-800">
              <h3 className="font-display text-base font-semibold text-cocoa-950 dark:text-white">
                {profile.degree}
              </h3>
              <p className="mt-1 text-sm text-cocoa-700 dark:text-cocoa-300">
                {profile.university}
              </p>
              <p className="mt-0.5 text-xs tabular-nums text-cocoa-500 dark:text-cocoa-400">
                {profile.graduation}
              </p>
            </div>
          </div>

          <div className="lg:col-span-7">
            <h3 className="font-display text-lg font-semibold text-cocoa-950 dark:text-white">
              Focus Areas
            </h3>

            <dl className="mt-4 divide-y divide-cream-200 border-y border-cream-200 dark:divide-cocoa-800 dark:border-cocoa-800">
              {FOCUS_AREAS.map((area) => (
                <div
                  key={area.title}
                  className="grid gap-1.5 py-5 sm:grid-cols-12 sm:gap-6"
                >
                  <dt className="text-sm font-semibold text-cocoa-950 sm:col-span-5 dark:text-white">
                    {area.title}
                  </dt>
                  <dd className="text-sm leading-relaxed text-cocoa-700 sm:col-span-7 dark:text-cocoa-300">
                    {area.description}
                  </dd>
                </div>
              ))}
            </dl>

            <div className="mt-8">
              <h3 className="font-display text-base font-semibold text-cocoa-950 dark:text-white">
                Selected Coursework
              </h3>
              <p className="mt-2.5 text-sm leading-[1.8] text-cocoa-700 dark:text-cocoa-300">
                {COURSEWORK.join(' / ')}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
