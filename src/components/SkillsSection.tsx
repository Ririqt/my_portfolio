import { useState } from 'react';
import type { SkillCategory } from '../data/portfolio';

interface SkillsSectionProps {
  categories: SkillCategory[];
}

export function SkillsSection({ categories }: SkillsSectionProps) {
  const [activeId, setActiveId] = useState<SkillCategory['id']>('languages');
  const activeCategory = categories.find((cat) => cat.id === activeId) ?? categories[0];

  if (!activeCategory) return null;

  return (
    <section
      id="skills"
      className="border-b border-cream-200 bg-cream-50 py-20 sm:py-28 dark:border-cocoa-800 dark:bg-cocoa-900/35"
    >
      <div className="mx-auto max-w-[1440px] px-6 sm:px-10 lg:px-14">
        <div className="flex flex-col justify-between gap-6 border-b border-cream-200 pb-6 md:flex-row md:items-end dark:border-cocoa-800">
          <div className="max-w-lg">
            <h2 className="font-display text-section text-ink">
              Technical Skills
            </h2>
            <p className="mt-3 text-lead text-ink-body">
              {activeCategory.description}
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Skill categories"
            className="flex shrink-0 flex-nowrap items-center justify-between gap-1.5 overflow-x-auto sm:justify-start sm:gap-5"
          >
            {categories.map((category) => {
              const isSelected = category.id === activeCategory.id;
              return (
                <button
                  key={category.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setActiveId(category.id)}
                  className={`relative min-h-9 shrink-0 whitespace-nowrap py-1.5 text-xs tracking-[-0.02em] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cocoa-600 focus-visible:ring-offset-2 sm:text-small sm:tracking-normal dark:focus-visible:ring-offset-cocoa-950 ${
                    isSelected
                      ? 'font-semibold text-cocoa-950 after:absolute after:inset-x-0 after:bottom-0 after:h-0.5 after:bg-cocoa-700 dark:text-white dark:after:bg-cocoa-300'
                      : 'text-ink-muted hover:text-cocoa-950 dark:hover:text-white'
                  }`}
                >
                  {category.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-2 divide-y divide-cream-200 border-b border-cream-200 dark:divide-cocoa-800 dark:border-cocoa-800">
          {activeCategory.items.map((skill) => (
            <div
              key={skill.name}
              className="grid items-baseline gap-1 py-5 sm:grid-cols-12 sm:gap-6"
            >
              <div className="text-item text-ink sm:col-span-4">
                {skill.name}
              </div>
              <div className="text-small text-ink-body sm:col-span-6">
                {skill.note}
              </div>
              <div className="text-meta font-medium text-ink-muted sm:col-span-2 sm:text-right">
                {skill.level}
              </div>
            </div>
          ))}

          {activeCategory.items.length === 0 && (
            <p className="py-6 text-body text-ink-muted">
              No skills added to this category yet.
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
