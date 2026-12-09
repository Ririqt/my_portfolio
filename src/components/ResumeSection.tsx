import { useMemo, useState } from 'react';
import { Printer } from 'lucide-react';
import {
  CERTIFICATIONS,
  COURSEWORK,
  EXPERIENCE,
  ORGANIZATIONS,
  type SkillCategory,
} from '../data/portfolio';
import { resolveAssetUrl, type DynamicProject, type PortfolioProfileData } from '../lib/api';

interface ResumeSectionProps {
  profile: PortfolioProfileData;
  projects: DynamicProject[];
  skillCategories: SkillCategory[];
}

type Lens = 'all' | 'web' | 'qa' | 'hardware';
const LENSES: { id: Lens; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'web', label: 'Web Dev' },
  { id: 'qa', label: 'QA' },
  { id: 'hardware', label: 'Hardware' },
];
const DENSITY = ['1-line', 'Summary', 'Full'] as const;

const KEYWORDS: Record<Exclude<Lens, 'all'>, string[]> = {
  web: ['html5?', 'css3?', 'javascript', 'typescript', 'react', 'php', 'mysql', 'tailwind', 'frontend', 'front-end', 'back-end', 'ui', 'ux', 'responsive', 'vite', 'web design', 'web development', 'semantic', 'dom', 'cloud'],
  qa: ['qa', 'tester', 'test', 'testing', 'audited', 'audit', 'defects?', 'bugs?', 'cross-browser', 'verified', 'broken', 'usability', 'troubleshooting', 'quality', 'issue reports?', 'documentation'],
  hardware: ['circuits?', 'hardware', 'electronic', 'electrical', 'breadboarding', 'robotics', 'mechatronics', 'embedded', 'tinkercad', 'autocad', 'drafting', 'windows os', 'pc maintenance'],
};
const REGEX = Object.fromEntries(
  Object.entries(KEYWORDS).map(([k, v]) => [k, new RegExp(`\\b(?:${v.join('|')})\\b`, 'gi')]),
) as Record<Exclude<Lens, 'all'>, RegExp>;

function score(lens: Lens, ...parts: (string | string[])[]): number {
  if (lens === 'all') return 0;
  const text = parts.flat().join(' ');
  return (text.match(REGEX[lens]) ?? []).length;
}

/** Stable re-sort by lens relevance; flags items scoring at least half of the best score. */
function rank<T>(items: T[], lens: Lens, scorer: (item: T) => number): { item: T; match: boolean }[] {
  const scored = items.map((item, i) => ({ item, i, s: scorer(item) }));
  const max = Math.max(0, ...scored.map((x) => x.s));
  const threshold = Math.max(1, Math.ceil(max / 2));
  return scored
    .sort((a, b) => b.s - a.s || a.i - b.i)
    .map((x) => ({ item: x.item, match: lens !== 'all' && x.s >= threshold }));
}

const FOCUS =
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus';
const MONO = 'font-mono text-xs uppercase tracking-wide tabular-nums';

function Marker({ match, topAligned = false }: { match: boolean; topAligned?: boolean }) {
  return (
    <span
      className={`inline-flex shrink-0 items-center gap-1.5 print:hidden ${
        topAligned ? (match ? 'mt-[0.35em]' : 'mt-[0.72em]') : ''
      }`}
      aria-hidden={!match}
    >
      {match ? (
        <>
          <span className="h-[7px] w-[7px] bg-ink" />
          <span className={`${MONO} text-ink`}>Match</span>
        </>
      ) : (
        <span className="h-[1.5px] w-2 bg-line-strong" />
      )}
    </span>
  );
}

function SectionTag({ tag, title }: { tag: string; title: string }) {
  return (
    <div className="mb-3 flex items-baseline gap-3 border-b border-line-strong pb-1.5 resume-h">
      <span className={`${MONO} text-ink-muted`}>{tag}</span>
      <h3 className="font-display text-title text-ink">{title}</h3>
    </div>
  );
}

export function ResumeSection({ profile, projects, skillCategories }: ResumeSectionProps) {
  const [lens, setLens] = useState<Lens>('all');
  const [density, setDensity] = useState(2);
  const summary = density >= 1;
  const full = density >= 2;

  const experience = useMemo(
    () => rank(EXPERIENCE, lens, (e) => score(lens, e.role, e.organization, e.type, e.summary, e.bullets)),
    [lens],
  );
  const projectRows = useMemo(
    () =>
      rank(projects, lens, (p) =>
        score(lens, p.title, p.subtitle, p.category, p.summary, p.highlights, p.tech),
      ),
    [projects, lens],
  );
  const skillGroups = useMemo(
    () =>
      skillCategories.map((cat) => ({
        cat,
        rows: rank(cat.items, lens, (s) => score(lens, s.name, s.note)),
      })),
    [skillCategories, lens],
  );
  const orgRows = useMemo(
    () => rank(ORGANIZATIONS, lens, (o) => score(lens, o.name, o.acronym, o.focus)),
    [lens],
  );
  const certRows = useMemo(
    () => rank(CERTIFICATIONS, lens, (c) => score(lens, c.title, c.issuer, c.topic)),
    [lens],
  );
  const matchCount =
    [experience, projectRows, orgRows, certRows, ...skillGroups.map((g) => g.rows)]
      .flat()
      .filter((r) => r.match).length;

  const resumeHref = resolveAssetUrl(profile.resumeFile);
  const btn = `inline-flex min-h-11 items-center md:min-h-9 gap-2 border border-line-strong px-4 text-small font-medium transition-colors ${FOCUS}`;

  return (
    <section
      id="resume"
      aria-labelledby="resume-title"
      className="resume-section border-b border-cream-200 bg-cream-50 py-20 sm:py-28 dark:border-cocoa-800 dark:bg-cocoa-900/35"
    >
      <div className="mx-auto max-w-[1440px] px-6 sm:px-10 lg:px-14">
        {/* Toolbar (screen only) */}
        <div className="print:hidden">
          <p className="sec-index" aria-hidden="true">05</p>
          <h2 id="resume-title" className="font-display text-section text-ink">
            Resume
          </h2>
          <div className="mt-6 flex max-w-[1100px] flex-col gap-5 border border-line-strong bg-white p-4 sm:p-5 lg:flex-row lg:items-end lg:justify-between dark:bg-cocoa-950">
            <div className="min-w-0">
              <p className={`mb-2 ${MONO} text-ink-muted`} id="lens-label">Role lens</p>
              <div role="group" aria-labelledby="lens-label" className="flex flex-wrap">
                {LENSES.map((l) => (
                  <button
                    key={l.id}
                    type="button"
                    aria-pressed={lens === l.id}
                    onClick={() => setLens(l.id)}
                    className={`-ml-px min-h-11 border border-line-strong px-3 py-1.5 text-small transition-[background-color,border-color,box-shadow,color] duration-150 ease-out first:ml-0 md:min-h-9 ${FOCUS} ${
                      lens === l.id
                        ? 'bg-ink font-semibold text-cream-50 hover:bg-cocoa-700 dark:hover:bg-cocoa-200 dark:text-cocoa-950'
                        : 'text-ink-body hover:border-ink hover:bg-cocoa-100 hover:shadow-[inset_0_-2px_0_var(--color-cocoa-500)] dark:hover:border-cocoa-300 dark:hover:bg-cocoa-800'
                    }`}
                  >
                    {l.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="min-w-0 lg:w-64">
              <label htmlFor="density" className={`mb-2 block ${MONO} text-ink-muted`}>
                Detail density
              </label>
              <input
                id="density"
                type="range"
                min={0}
                max={2}
                step={1}
                value={density}
                onChange={(e) => setDensity(Number(e.target.value))}
                aria-valuetext={DENSITY[density]}
                className={`h-11 w-full cursor-pointer accent-[var(--ink)] md:h-9 ${FOCUS}`}
              />
              <div className={`mt-1 flex justify-between ${MONO} text-ink-body`} aria-hidden="true">
                {DENSITY.map((d, i) => (
                  <span key={d} className={`inline-flex min-h-11 items-center md:min-h-9 ${i === density ? 'font-semibold text-ink underline underline-offset-4' : ''}`}>
                    {d}
                  </span>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:flex sm:flex-wrap">
              <button
                type="button"
                onClick={() => window.print()}
                className={`${btn} w-full justify-center bg-ink text-cream-50 hover:opacity-90 sm:w-auto dark:text-cocoa-950`}
              >
                <Printer className="h-4 w-4" aria-hidden="true" />
                Print / PDF
              </button>
              <a
                href={resumeHref}
                download="Mharc_Reinald_Rigos_Resume.pdf"
                className={`${btn} w-full justify-center text-ink hover:bg-cream-100 sm:w-auto dark:hover:bg-cocoa-800`}
              >
                Download Resume
              </a>
            </div>
          </div>
          <p className={`mt-3 ${MONO} text-ink-body`} role="status" aria-live="polite">
            Lens: {LENSES.find((l) => l.id === lens)?.label} · {lens === 'all' ? 'Original order' : `${matchCount} matches, sorted first`}
          </p>
        </div>

        {/* Resume sheet */}
        <div
          key={lens}
          className="resume-sheet reveal mt-6 max-w-[1100px] border border-line-strong bg-white p-6 sm:p-10 dark:bg-cocoa-950"
        >
          <header className="resume-head border-b border-line-strong pb-5">
            <h2 className="font-display text-subsection text-ink print:text-[20pt]">{profile.fullName}</h2>
            <p className="mt-1 text-item text-ink-body">{profile.role}</p>
            <p className="mt-1 text-small text-ink-body">{profile.status}</p>
            <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-1 break-all font-mono text-xs text-ink-body">
              <li>{profile.email}</li>
              <li>{profile.location}</li>
              <li>{profile.socials.github}</li>
              <li>{profile.socials.linkedin}</li>
            </ul>
            {summary && <p className="mt-4 max-w-[70ch] text-small text-ink">{profile.headlineSummary}</p>}
          </header>

          <div className="mt-6 space-y-7 resume-body">
            <section className="resume-block">
              <SectionTag tag="01" title="Experience" />
              <div className="space-y-4">
                {experience.map(({ item, match }) => (
                  <article key={item.role} className={`resume-entry ${match ? 'border-l-2 border-ink pl-3' : ''}`}>
                    <div className="flex flex-wrap items-baseline justify-between gap-x-3">
                      <div className="flex min-w-0 items-center gap-2">
                        <Marker match={match} />
                        <h4 className="font-display text-item text-ink">{item.role}</h4>
                        <span className="text-small text-ink-body">· {item.organization}</span>
                      </div>
                      <span className={`${MONO} text-ink-body`}>{item.period}</span>
                    </div>
                    {summary && <p className="mt-1.5 max-w-[70ch] text-small text-ink-body">{item.summary}</p>}
                    {full && (
                      <ul className="mt-1.5 list-disc space-y-1 pl-5 text-small text-ink-body">
                        {item.bullets.map((b) => (
                          <li key={b}>{b}</li>
                        ))}
                      </ul>
                    )}
                  </article>
                ))}
              </div>
            </section>

            <section className="resume-block">
              <SectionTag tag="02" title="Projects" />
              <div className="resume-projects space-y-4">
                {projectRows.map(({ item: p, match }) => (
                  <article key={p.id} className={`resume-entry ${match ? 'border-l-2 border-ink pl-3' : ''}`}>
                    <div className="flex flex-wrap items-baseline justify-between gap-x-3">
                      <div className="flex min-w-0 items-center gap-2">
                        <Marker match={match} />
                        <h4 className="font-display text-item text-ink">{p.title}</h4>
                      </div>
                      <span className={`${MONO} text-ink-body`}>{p.year} · {p.status}</span>
                    </div>
                    {summary && (
                      <>
                        <p className="text-small text-ink-muted">{p.subtitle}</p>
                        <p className="mt-1 max-w-[70ch] text-small text-ink-body">{p.summary}</p>
                      </>
                    )}
                    {full && (
                      <>
                        <ul className="mt-1.5 list-disc space-y-1 pl-5 text-small text-ink-body">
                          {p.highlights.map((h) => (
                            <li key={h}>{h}</li>
                          ))}
                        </ul>
                        <p className="mt-1.5 font-mono text-xs text-ink-body">{p.tech.join(', ')}</p>
                      </>
                    )}
                  </article>
                ))}
              </div>
            </section>

            <section className="resume-block">
              <SectionTag tag="03" title="Skills" />
              <div className="resume-skills grid gap-x-8 gap-y-5 md:grid-cols-3">
                {skillGroups.map(({ cat, rows }) => (
                  <div key={cat.id} className="resume-entry min-w-0">
                    <h4 className="mb-1.5 text-small font-semibold text-ink">{cat.label}</h4>
                    <ul className="space-y-1.5">
                      {rows.map(({ item: s, match }) => (
                        <li key={s.name} className={`text-small ${match ? 'border-l-2 border-ink pl-2' : ''}`}>
                          <div className="flex items-start gap-2">
                            <Marker match={match} topAligned />
                            <span className="min-w-0 text-ink">{s.name}</span>
                            <span className={`ml-auto shrink-0 ${MONO} text-ink-body`}>{s.level}</span>
                          </div>
                          {full && <p className="mt-0.5 text-meta text-ink-muted">{s.note}</p>}
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </section>

            <div className="resume-split grid gap-7 md:grid-cols-2">
              <section className="resume-block">
                <SectionTag tag="04" title="Education" />
                <article className="resume-entry">
                  <div className="flex flex-wrap items-baseline justify-between gap-x-3">
                    <h4 className="font-display text-item text-ink">{profile.degree}</h4>
                    <span className={`${MONO} text-ink-body`}>{profile.graduation}</span>
                  </div>
                  <p className="text-small text-ink-body">{profile.university}</p>
                  {full && (
                    <p className="mt-1.5 text-meta text-ink-muted">{COURSEWORK.join(' · ')}</p>
                  )}
                </article>
              </section>

              <section className="resume-block">
                <SectionTag tag="05" title="Organizations" />
                <ul className="space-y-2.5">
                  {orgRows.map(({ item: o, match }) => (
                    <li key={o.name} className={`resume-entry ${match ? 'border-l-2 border-ink pl-3' : ''}`}>
                      <div className="flex flex-wrap items-baseline justify-between gap-x-3">
                        <div className="flex min-w-0 items-center gap-2">
                          <Marker match={match} />
                          <span className="text-small font-semibold text-ink">{o.name}</span>
                        </div>
                        <span className={`${MONO} text-ink-body`}>{o.period}</span>
                      </div>
                      {summary && <p className="text-meta text-ink-muted">{o.focus}</p>}
                    </li>
                  ))}
                </ul>
              </section>
            </div>

            <section className="resume-block">
              <SectionTag tag="06" title="Certifications" />
              <ul className="resume-certs grid gap-x-8 gap-y-2.5 md:grid-cols-3">
                {certRows.map(({ item: c, match }) => (
                  <li key={c.title} className={`resume-entry ${match ? 'border-l-2 border-ink pl-3' : ''}`}>
                    <div className="flex items-start gap-2">
                      <Marker match={match} topAligned />
                      <span className="min-w-0 text-small font-semibold text-ink">{c.title}</span>
                    </div>
                    <p className={`${MONO} text-ink-body`}>{c.date}</p>
                    {summary && <p className="text-meta text-ink-muted">{c.issuer}</p>}
                  </li>
                ))}
              </ul>
            </section>
          </div>
        </div>
      </div>
    </section>
  );
}
