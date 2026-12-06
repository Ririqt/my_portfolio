import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { PROJECT_CATEGORIES, type ProjectCategory } from '../data/portfolio';
import { resolveAssetUrl, type DynamicProject } from '../lib/api';
import { FILTER_EVENT, FOCUS_TARGET_ATTR } from '../hooks/useGlobalShortcuts';
import { ProjectVisual } from './ProjectVisual';

interface ProjectsSectionProps {
  projects: DynamicProject[];
}

export function ProjectsSection({ projects }: ProjectsSectionProps) {
  const [selectedCategory, setSelectedCategory] = useState<ProjectCategory>('All');
  const [activeProject, setActiveProject] = useState<DynamicProject | null>(null);

  const filteredProjects =
    selectedCategory === 'All'
      ? projects
      : projects.filter((project) => project.category === selectedCategory);

  const leadProject =
    selectedCategory === 'All' && filteredProjects.length > 0 ? filteredProjects[0] : null;
  const secondaryProjects = leadProject ? filteredProjects.slice(1) : filteredProjects;

  useEffect(() => {
    const onFilter = (event: Event) => {
      const next = PROJECT_CATEGORIES[(event as CustomEvent<number>).detail];
      if (next) setSelectedCategory(next);
    };
    window.addEventListener(FILTER_EVENT, onFilter);
    return () => window.removeEventListener(FILTER_EVENT, onFilter);
  }, []);

  useEffect(() => {
    if (!activeProject) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setActiveProject(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeProject]);

  function renderPreview(project: DynamicProject, tall = false) {
    if (project.imageUrl) {
      return (
        <div
          className={`w-full overflow-hidden bg-cream-100 dark:bg-cocoa-900 ${
            tall ? 'h-64 sm:h-72 lg:h-full lg:min-h-[20rem]' : 'h-52'
          }`}
        >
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
    return <ProjectVisual type={project.visualType} tall={tall} />;
  }

  return (
    <section
      id="projects"
      className="border-b border-cream-200 bg-cream-50 py-20 sm:py-28 dark:border-cocoa-800 dark:bg-cocoa-900/35"
    >
      <div className="mx-auto max-w-[1440px] px-6 sm:px-10 lg:px-14">
        <div className="flex flex-col justify-between gap-6 border-b border-cream-200 pb-6 md:flex-row md:items-end dark:border-cocoa-800">
          <div>
            <h2 className="font-display text-section text-ink">
              Selected Work
            </h2>
            <p className="mt-3 max-w-[52ch] text-lead text-ink-body">
              Web tools, coursework builds, and interfaces I have designed and shipped.
            </p>
          </div>

          <div
            className="flex flex-wrap gap-x-5 gap-y-2"
            role="group"
            aria-label="Filter projects by category"
          >
            {PROJECT_CATEGORIES.map((category, index) => {
              const isActive = selectedCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  aria-pressed={isActive}
                  aria-keyshortcuts={String(index + 1)}
                  {...(index === 0 ? { [FOCUS_TARGET_ATTR]: '' } : {})}
                  onClick={() => setSelectedCategory(category)}
                  className={`relative py-1.5 text-small transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cocoa-600 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-cocoa-950 ${
                    isActive
                      ? 'font-semibold text-cocoa-950 after:absolute after:inset-x-0 after:bottom-0 after:h-0.5 after:bg-cocoa-700 dark:text-white dark:after:bg-cocoa-300'
                      : 'text-ink-muted hover:text-cocoa-950 dark:hover:text-white'
                  }`}
                >
                  {category}
                  <span className="kbd-hint ml-1.5 hidden lg:inline" aria-hidden="true">
                    {index + 1}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {leadProject && (
          <article className="mt-10 grid overflow-hidden rounded-xl border border-cream-200 bg-white lg:grid-cols-12 dark:border-cocoa-800 dark:bg-cocoa-900/80">
            <div className="border-b border-cream-200 lg:col-span-6 lg:border-b-0 lg:border-r dark:border-cocoa-800">
              {renderPreview(leadProject, true)}
            </div>

            <div className="flex flex-col justify-between p-7 sm:p-10 lg:col-span-6 lg:p-12">
              <div>
                <h3 className="font-display text-subsection text-ink">
                  {leadProject.title}
                </h3>

                <p className="mt-2 text-small font-medium text-ink-muted">
                  {leadProject.subtitle}
                </p>

                <p className="mt-5 max-w-[60ch] text-body text-ink-body">
                  {leadProject.summary}
                </p>

                <p className="mt-5 text-meta font-medium text-ink-body">
                  {leadProject.tech.join(', ')}
                </p>
                <p className="mt-1 text-meta tabular-nums text-ink-muted">
                  Featured project, {leadProject.year} — {leadProject.status}
                </p>
              </div>

              <div className="mt-7 flex flex-wrap items-center gap-5 border-t border-cream-200 pt-5 text-small font-medium dark:border-cocoa-800">
                <button
                  type="button"
                  onClick={() => setActiveProject(leadProject)}
                  className="text-cocoa-950 underline decoration-cocoa-400 underline-offset-4 transition-colors hover:text-cocoa-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cocoa-600 focus-visible:ring-offset-2 dark:text-white dark:hover:text-cocoa-300 dark:focus-visible:ring-offset-cocoa-900"
                >
                  Read Project Notes
                </button>
                {leadProject.liveUrl && (
                  <a
                    href={leadProject.liveUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="rounded-md bg-cocoa-700 px-3.5 py-1.5 text-white transition-colors hover:bg-cocoa-800 dark:bg-cocoa-400 dark:text-cocoa-950 dark:hover:bg-cocoa-300"
                  >
                    Open Live Site
                  </a>
                )}
                {leadProject.repoUrl && (
                  <a
                    href={leadProject.repoUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="text-cocoa-700 transition-colors hover:text-cocoa-950 dark:text-cocoa-300 dark:hover:text-white"
                  >
                    Source on GitHub
                  </a>
                )}
              </div>
            </div>
          </article>
        )}

        {secondaryProjects.length > 0 && (
          <div
            className={`mt-8 grid gap-6 ${
              secondaryProjects.length === 3 ? 'md:grid-cols-2 lg:grid-cols-3' : 'md:grid-cols-2'
            }`}
          >
            {secondaryProjects.map((project) => (
              <article
                key={project.id}
                className="flex flex-col overflow-hidden rounded-xl border border-cream-200 bg-white transition-colors hover:border-cream-300 dark:border-cocoa-800 dark:bg-cocoa-900/80 dark:hover:border-cocoa-700"
              >
                <div className="border-b border-cream-200 dark:border-cocoa-800">
                  {renderPreview(project)}
                </div>

                <div className="flex flex-1 flex-col p-6">
                  <h3 className="font-display text-title text-ink">
                    {project.title}
                  </h3>
                  <p className="mt-1.5 text-small text-ink-muted">
                    {project.subtitle}
                  </p>

                  <p className="mt-4 flex-1 text-small text-ink-body">
                    {project.summary}
                  </p>

                  <p className="mt-5 text-meta font-medium text-ink-body">
                    {project.tech.join(', ')}
                  </p>
                  <div className="mt-1 flex items-center justify-between gap-2 text-meta text-ink-muted">
                    <span>{project.category}</span>
                    <span className="tabular-nums">
                      {project.year}, {project.status}
                    </span>
                  </div>

                  <div className="mt-4 flex flex-wrap items-center gap-4 border-t border-cream-200 pt-4 text-small font-medium dark:border-cocoa-800">
                    <button
                      type="button"
                      onClick={() => setActiveProject(project)}
                      className="text-cocoa-950 underline decoration-cream-300 underline-offset-4 transition-colors hover:text-cocoa-600 hover:decoration-cocoa-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cocoa-600 focus-visible:ring-offset-2 dark:text-white dark:decoration-cocoa-700 dark:hover:text-cocoa-300 dark:focus-visible:ring-offset-cocoa-900"
                    >
                      Project Notes
                    </button>
                    {project.liveUrl && (
                      <a
                        href={project.liveUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="text-cocoa-700 transition-colors hover:text-cocoa-950 dark:text-cocoa-300 dark:hover:text-white"
                      >
                        Live Site
                      </a>
                    )}
                    {project.repoUrl && (
                      <a
                        href={project.repoUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="text-cocoa-600 transition-colors hover:text-cocoa-950 dark:text-cocoa-400 dark:hover:text-white"
                      >
                        GitHub
                      </a>
                    )}
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}

        {filteredProjects.length === 0 && (
          <p className="mt-10 text-body text-ink-muted">
            No projects listed in this category yet.
          </p>
        )}
      </div>

      {activeProject && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="project-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-cocoa-950/65 p-4 backdrop-blur-xs"
          onClick={() => setActiveProject(null)}
        >
          <div
            className="overscroll-contain max-h-[88vh] w-full max-w-2xl overflow-y-auto rounded-xl border border-cream-200 bg-white dark:border-cocoa-800 dark:bg-cocoa-900"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="relative border-b border-cream-200 dark:border-cocoa-800 [&_[data-visual-header]]:pr-14">
              {renderPreview(activeProject)}
              <button
                type="button"
                onClick={() => setActiveProject(null)}
                aria-label="Close project notes"
                className="absolute right-4 top-4 inline-flex h-9 w-9 items-center justify-center rounded-md bg-white/95 text-cocoa-900 transition-colors hover:bg-cream-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cocoa-600 dark:bg-cocoa-950/90 dark:text-cream-100 dark:hover:bg-cocoa-800"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="p-6 sm:p-8">
              <h3
                id="project-modal-title"
                className="font-display text-subsection text-ink"
              >
                {activeProject.title}
              </h3>
              <p className="mt-2 text-small font-medium text-ink-body">
                {activeProject.subtitle}
              </p>
              <p className="mt-1 text-meta tabular-nums text-ink-muted">
                {activeProject.role} — {activeProject.year}, {activeProject.status}
              </p>

              <p className="mt-5 text-body text-ink-body">
                {activeProject.summary}
              </p>

              {activeProject.highlights.length > 0 && (
                <div className="mt-6 border-t border-cream-200 pt-5 dark:border-cocoa-800">
                  <h4 className="font-sans text-item text-ink">
                    Key Highlights
                  </h4>
                  <ul className="mt-3 list-disc space-y-2 pl-5 text-body text-ink-body">
                    {activeProject.highlights.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="mt-6 border-t border-cream-200 pt-5 dark:border-cocoa-800">
                <h4 className="font-sans text-item text-ink">
                  Built With
                </h4>
                <p className="mt-1.5 text-small text-ink-body">
                  {activeProject.tech.join(', ')}
                </p>
              </div>

              <div className="mt-7 flex flex-wrap items-center gap-4 border-t border-cream-200 pt-5 text-sm font-medium dark:border-cocoa-800">
                {activeProject.liveUrl && (
                  <a
                    href={activeProject.liveUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="rounded-md bg-cocoa-700 px-4 py-2 text-white transition-colors hover:bg-cocoa-800 dark:bg-cocoa-400 dark:text-cocoa-950 dark:hover:bg-cocoa-300"
                  >
                    Open Live Site
                  </a>
                )}
                {activeProject.repoUrl && (
                  <a
                    href={activeProject.repoUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="rounded-md border border-cream-300 px-4 py-2 text-cocoa-900 transition-colors hover:border-cocoa-600 dark:border-cocoa-700 dark:text-cream-100 dark:hover:border-cocoa-400"
                  >
                    View on GitHub
                  </a>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
