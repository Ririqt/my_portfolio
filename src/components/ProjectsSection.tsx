import { Fragment, useEffect, useMemo, useRef, useState } from 'react';
import { ChevronDown, Search, X } from 'lucide-react';
import { PROJECT_CATEGORIES, type ProjectCategory } from '../data/portfolio';
import { resolveAssetUrl, type DynamicProject } from '../lib/api';
import { FILTER_EVENT, FOCUS_TARGET_ATTR } from '../hooks/useGlobalShortcuts';
import { ProjectVisual } from './ProjectVisual';
import { ProjectDemo } from './ProjectDemos';

interface ProjectsSectionProps {
  projects: DynamicProject[];
}

type ViewMode = 'cards' | 'spec' | 'timeline';
const VIEWS: { id: ViewMode; label: string }[] = [
  { id: 'cards', label: 'Cards' },
  { id: 'spec', label: 'Spec-sheet' },
  { id: 'timeline', label: 'Timeline' },
];

const FOCUS =
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus';
const MONO = 'font-mono text-xs uppercase tracking-wide tabular-nums';
const LINK = `text-cocoa-700 underline underline-offset-4 hover:text-cocoa-950 dark:text-cocoa-300 dark:hover:text-white ${FOCUS}`;

const idx = (i: number) => `P${String(i + 1).padStart(2, '0')}`;
const yearKey = (y: string) => parseInt(y.slice(0, 4), 10) || 0;

export function ProjectsSection({ projects }: ProjectsSectionProps) {
  const [category, setCategory] = useState<ProjectCategory>('All');
  const [query, setQuery] = useState('');
  const [view, setView] = useState<ViewMode>('cards');
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const searchRef = useRef<HTMLInputElement>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return projects.filter((p) => {
      if (category !== 'All' && p.category !== category) return false;
      if (!q) return true;
      return [p.title, p.subtitle, p.summary, p.category, p.role, p.year, p.status, ...p.tech]
        .join(' ')
        .toLowerCase()
        .includes(q);
    });
  }, [projects, category, query]);

  const ordered = useMemo(
    () => (view === 'timeline' ? [...filtered].sort((a, b) => yearKey(a.year) - yearKey(b.year)) : filtered),
    [filtered, view],
  );
  const openId = filtered.some((p) => p.id === expandedId) ? expandedId : null;

  // 1-4 shortcuts (dispatched by useGlobalShortcuts)
  useEffect(() => {
    const onFilter = (event: Event) => {
      const next = PROJECT_CATEGORIES[(event as CustomEvent<number>).detail];
      if (next) setCategory(next);
    };
    window.addEventListener(FILTER_EVENT, onFilter);
    return () => window.removeEventListener(FILTER_EVENT, onFilter);
  }, []);

  // Escape collapses the open panel and returns focus to its trigger
  useEffect(() => {
    if (!openId) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape' || event.target === searchRef.current) return;
      setExpandedId(null);
      requestAnimationFrame(() =>
        document.querySelector<HTMLElement>(`[data-trigger="${openId}"]`)?.focus({ preventScroll: true }),
      );
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [openId]);

  const toggle = (id: string) => setExpandedId((cur) => (cur === id ? null : id));
  const total = String(projects.length).padStart(2, '0');

  function preview(project: DynamicProject) {
    if (project.imageUrl) {
      return (
        <div className="h-52 w-full overflow-hidden bg-cream-100 dark:bg-cocoa-900">
          <img
            src={resolveAssetUrl(project.imageUrl)}
            alt={project.title}
            width={960}
            height={600}
            loading="lazy"
            className="h-full w-full object-cover"
          />
        </div>
      );
    }
    return <ProjectVisual type={project.visualType} />;
  }

  function trigger(project: DynamicProject, className = '') {
    const open = openId === project.id;
    return (
      <button
        type="button"
        data-trigger={project.id}
        onClick={(e) => {
          e.stopPropagation();
          toggle(project.id);
        }}
        aria-expanded={open}
        aria-controls={`panel-${project.id}`}
        title={open ? 'Collapse details' : 'Expand details'}
        className={`text-left ${FOCUS} ${className}`}
      >
        {project.title}
      </button>
    );
  }

  function links(project: DynamicProject, relative = false) {
    if (!project.liveUrl && !project.repoUrl) return null;
    return (
      <div className={`flex flex-wrap items-center gap-x-5 gap-y-1 text-small font-medium ${relative ? 'relative z-10' : ''}`}>
        {project.liveUrl && (
          <a href={project.liveUrl} target="_blank" rel="noreferrer" className={LINK}>
            Open Live Site
          </a>
        )}
        {project.repoUrl && (
          <a href={project.repoUrl} target="_blank" rel="noreferrer" className={LINK}>
            Source on GitHub
          </a>
        )}
      </div>
    );
  }

  function panel(project: DynamicProject) {
    return (
      <div
        id={`panel-${project.id}`}
        role="region"
        aria-labelledby={`title-${project.id}`}
        className="reveal border-t border-line-strong bg-cream-50 p-5 sm:p-7 dark:bg-cocoa-950/60"
      >
        <div className="mb-5 flex items-center justify-between gap-3">
          <p className={`${MONO} text-ink-muted`}>Detail · {project.id}</p>
          <button
            type="button"
            onClick={() => {
              setExpandedId(null);
              requestAnimationFrame(() =>
                document.querySelector<HTMLElement>(`[data-trigger="${project.id}"]`)?.focus({ preventScroll: true }),
              );
            }}
            title="Close details"
            aria-label="Close details"
            className={`inline-flex h-8 w-8 items-center justify-center border border-line-strong text-ink hover:bg-cream-100 dark:hover:bg-cocoa-800 ${FOCUS}`}
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="grid gap-8 lg:grid-cols-2">
          <div className="min-w-0">
            <p className="text-small font-medium text-ink-body">{project.subtitle}</p>
            <dl className="mt-3 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 border-y border-line py-3">
              {[
                ['Role', project.role],
                ['Year', project.year],
                ['Status', project.status],
                ['Category', project.category],
              ].map(([k, v]) => (
                <div key={k} className="contents">
                  <dt className={`${MONO} text-ink-muted`}>{k}</dt>
                  <dd className="font-mono text-xs text-ink">{v}</dd>
                </div>
              ))}
            </dl>
            <p className="mt-4 text-body text-ink-body">{project.summary}</p>
            {project.highlights.length > 0 && (
              <ul className="mt-4 list-disc space-y-2 pl-5 text-small text-ink-body">
                {project.highlights.map((h) => (
                  <li key={h}>{h}</li>
                ))}
              </ul>
            )}
            <p className="mt-4 font-mono text-xs text-ink-body">{project.tech.join(', ')}</p>
            <div className="mt-5">{links(project)}</div>
          </div>
          <div className="min-w-0 lg:border-l lg:border-line lg:pl-8">
            <ProjectDemo project={project} />
          </div>
        </div>
      </div>
    );
  }

  const chip = (active: boolean) =>
    `min-h-11 border px-3 py-1.5 text-small transition-[background-color,border-color,box-shadow,color] duration-150 ease-out md:min-h-9 ${FOCUS} ${
      active
        ? 'border-ink bg-ink font-semibold text-cream-50 hover:border-cocoa-500 hover:bg-cocoa-600 hover:shadow-[inset_0_-2px_0_var(--color-cocoa-300)] dark:text-cocoa-950 dark:hover:border-cocoa-400 dark:hover:bg-cocoa-300 dark:hover:shadow-[inset_0_-2px_0_var(--color-cocoa-600)]'
        : 'border-line-strong text-ink-body hover:border-ink hover:bg-cocoa-100 hover:shadow-[inset_0_-2px_0_var(--color-cocoa-500)] dark:hover:border-cocoa-300 dark:hover:bg-cocoa-800'
    }`;

  return (
    <section
      id="projects"
      className="border-b border-cream-200 bg-cream-50 py-20 sm:py-28 dark:border-cocoa-800 dark:bg-cocoa-900/35"
    >
      <div className="mx-auto max-w-[1440px] px-6 sm:px-10 lg:px-14">
        <div className="border-b border-line pb-6">
          <p className="sec-index" aria-hidden="true">01</p>
          <h2 className="font-display text-section text-ink">Selected Work</h2>
          <p className="mt-3 max-w-[52ch] text-lead text-ink-body">
            Web tools, coursework builds, and interfaces I have designed and shipped.
          </p>
        </div>

        {/* Controls */}
        <div className="mt-6 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div role="group" aria-label="Filter projects by category" className="flex flex-wrap gap-2">
            {PROJECT_CATEGORIES.map((c, i) => (
              <button
                key={c}
                type="button"
                aria-pressed={category === c}
                aria-keyshortcuts={String(i + 1)}
                onClick={() => setCategory(c)}
                className={chip(category === c)}
              >
                {c}
                <span className="ml-1.5 hidden font-mono text-xs opacity-80 lg:inline" aria-hidden="true">
                  {i + 1}
                </span>
              </button>
            ))}
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="relative">
              <label htmlFor="project-search" className="sr-only">
                Search projects
              </label>
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" aria-hidden="true" />
              <input
                id="project-search"
                ref={searchRef}
                {...{ [FOCUS_TARGET_ATTR]: '' }}
                type="text"
                value={query}
                placeholder="Search projects"
                aria-keyshortcuts="/"
                autoComplete="off"
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Escape') {
                    if (query) setQuery('');
                    else e.currentTarget.blur();
                  }
                }}
                className={`h-11 w-full border border-line-strong bg-white pl-9 pr-16 text-small text-ink placeholder:text-ink-muted md:h-10 sm:w-64 dark:bg-cocoa-950 ${FOCUS}`}
              />
              <span className="absolute right-3 top-1/2 -translate-y-1/2">
                {query ? (
                  <button
                    type="button"
                    onClick={() => {
                      setQuery('');
                      searchRef.current?.focus();
                    }}
                    title="Clear search"
                    aria-label="Clear search"
                    className={`inline-flex h-6 w-6 items-center justify-center text-ink-body hover:text-ink ${FOCUS}`}
                  >
                    <X className="h-4 w-4" aria-hidden="true" />
                  </button>
                ) : (
                  <span className="kbd-hint hidden lg:inline" aria-hidden="true">
                    /
                  </span>
                )}
              </span>
            </div>

            <div role="group" aria-label="Project view" className="flex">
              {VIEWS.map((v) => (
                <button
                  key={v.id}
                  type="button"
                  aria-pressed={view === v.id}
                  onClick={() => setView(v.id)}
                  className={`${chip(view === v.id)} -ml-px first:ml-0`}
                >
                  {v.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <p className={`mt-6 border-t border-line-strong pt-3 ${MONO} text-ink-body`} role="status" aria-live="polite">
          {String(filtered.length).padStart(2, '0')} / {total} matching
        </p>

        {/* Views */}
        {filtered.length === 0 ? (
          <div className="mt-6 border border-dashed border-line-strong p-10 text-center">
            <p className="font-display text-title text-ink">No projects match</p>
            <p className="mt-2 text-small text-ink-body">
              Adjust the category or search to see more work.
            </p>
            <button
              type="button"
              onClick={() => {
                setCategory('All');
                setQuery('');
              }}
              className={`mt-5 border border-line-strong px-4 py-1.5 text-small font-medium text-ink hover:bg-cream-100 dark:hover:bg-cocoa-800 ${FOCUS}`}
            >
              Reset filters
            </button>
          </div>
        ) : view === 'cards' ? (
          <div key="cards" className="reveal mt-6 grid gap-5 md:grid-cols-2">
            {ordered.map((p) => {
              const open = openId === p.id;
              return (
                <article
                  key={p.id}
                  className={`flex scroll-mt-24 flex-col border bg-white dark:bg-cocoa-900/80 ${
                    open ? 'border-line-strong md:col-span-full' : 'border-line hover:border-line-strong'
                  }`}
                >
                  <div className="relative flex flex-1 flex-col">
                    <div className="border-b border-line">{preview(p)}</div>
                    <div className="flex flex-1 flex-col p-5">
                      <div className={`flex items-center justify-between ${MONO} text-ink-muted`}>
                        <span>{idx(projects.indexOf(p))} · {p.category}</span>
                        <span>{p.year} · {p.status}</span>
                      </div>
                      <h3
                        id={`title-${p.id}`}
                        className="mt-3 font-display text-title text-ink"
                      >
                        <span className="inline-flex items-start gap-2">
                          {trigger(p, "after:absolute after:inset-0 after:content-['']")}
                          <ChevronDown
                            aria-hidden="true"
                            className={`mt-1.5 h-4 w-4 shrink-0 text-ink-muted transition-transform ${open ? 'rotate-180' : ''}`}
                          />
                        </span>
                      </h3>
                      <p className="mt-1.5 text-small text-ink-muted">{p.subtitle}</p>
                      <p className="mt-4 text-small text-ink-body">{p.summary}</p>
                      <p className="mb-4 mt-4 font-mono text-xs text-ink-body">{p.tech.join(', ')}</p>
                      <div className="mt-auto border-t border-line pt-4">{links(p, true)}</div>
                    </div>
                  </div>
                  {open && panel(p)}
                </article>
              );
            })}
          </div>
        ) : view === 'spec' ? (
          <div key="spec" className="reveal mt-6 border border-line">
            <table className="w-full border-collapse text-left">
              <caption className="sr-only">Project spec sheet</caption>
              <thead>
                <tr className="border-b border-line-strong">
                  {[
                    ['Idx', 'hidden sm:table-cell'],
                    ['Project', ''],
                    ['Category', 'hidden md:table-cell'],
                    ['Year', ''],
                    ['Status', 'hidden md:table-cell'],
                    ['Stack', 'hidden lg:table-cell'],
                  ].map(([h, cls]) => (
                    <th key={h} scope="col" className={`px-3 py-2.5 font-normal ${MONO} text-ink-muted ${cls}`}>
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {ordered.map((p) => {
                  const open = openId === p.id;
                  return (
                    <Fragment key={p.id}>
                    <tr onClick={() => toggle(p.id)} className={`cursor-pointer border-b border-line hover:bg-cream-100 dark:hover:bg-cocoa-800/60 ${open ? 'bg-cream-100 dark:bg-cocoa-800/60' : ''}`}>
                      <td className={`hidden px-3 py-3 align-top ${MONO} text-ink-muted sm:table-cell`}>{idx(projects.indexOf(p))}</td>
                      <td className="min-w-0 px-3 py-3 align-top">
                        <h3 id={`title-${p.id}`} className="font-display text-item text-ink">
                          <span className="inline-flex items-start gap-2">
                            {trigger(p)}
                            <ChevronDown aria-hidden="true" className={`mt-1 h-4 w-4 shrink-0 text-ink-muted transition-transform ${open ? 'rotate-180' : ''}`} />
                          </span>
                        </h3>
                        <p className={`mt-1 ${MONO} break-words text-ink-muted md:hidden`}>{p.category} · {p.status}</p>
                      </td>
                      <td className={`hidden px-3 py-3 align-top ${MONO} text-ink-body md:table-cell`}>{p.category}</td>
                      <td className={`px-3 py-3 align-top ${MONO} whitespace-nowrap text-ink-body`}>{p.year}</td>
                      <td className={`hidden px-3 py-3 align-top ${MONO} text-ink-body md:table-cell`}>{p.status}</td>
                      <td className="hidden px-3 py-3 align-top font-mono text-xs text-ink-body lg:table-cell">{p.tech.join(', ')}</td>
                    </tr>
                    {open && (
                      <tr className="border-b border-line">
                        <td colSpan={6} className="p-0">{panel(p)}</td>
                      </tr>
                    )}
                    </Fragment>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <ol key="timeline" className="reveal mt-8 ml-2 border-l border-line-strong">
            {ordered.map((p) => {
              const open = openId === p.id;
              return (
                <li key={p.id} className="relative pb-8 pl-7 last:pb-0">
                  <span
                    aria-hidden="true"
                    className={`absolute -left-[5px] top-2 h-[9px] w-[9px] border border-line-strong ${open ? 'bg-ink' : 'bg-cream-50 dark:bg-cocoa-950'}`}
                  />
                  <p className={`${MONO} text-ink-muted`}>
                    {p.year} · {idx(projects.indexOf(p))} · {p.status}
                  </p>
                  <h3 id={`title-${p.id}`} className="mt-1 font-display text-title text-ink">
                    <span className="inline-flex items-start gap-2">
                      {trigger(p)}
                      <ChevronDown aria-hidden="true" className={`mt-1.5 h-4 w-4 shrink-0 text-ink-muted transition-transform ${open ? 'rotate-180' : ''}`} />
                    </span>
                  </h3>
                  <p className="mt-1 text-small text-ink-muted">{p.subtitle}</p>
                  <p className="mt-2 max-w-[64ch] text-small text-ink-body">{p.summary}</p>
                  <p className="mt-2 font-mono text-xs text-ink-body">{p.tech.join(', ')}</p>
                  {open && <div className="mt-4 border border-line-strong">{panel(p)}</div>}
                </li>
              );
            })}
          </ol>
        )}
      </div>
    </section>
  );
}
