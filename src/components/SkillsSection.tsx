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
          <div className="max-w-md">
            <h2 className="font-display text-3xl font-semibold tracking-tight text-cocoa-950 sm:text-4xl dark:text-white">
              Technical Skills
            </h2>
            <p className="mt-2 text-base text-cocoa-700 dark:text-cocoa-300">
              {activeCategory.description}
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Skill categories"
            className="flex shrink-0 flex-wrap gap-x-5 gap-y-2 md:flex-nowrap"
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
                  className={`relative whitespace-nowrap pb-1.5 text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cocoa-600 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-cocoa-950 ${
                    isSelected
                      ? 'font-semibold text-cocoa-950 after:absolute after:inset-x-0 after:bottom-0 after:h-0.5 after:bg-cocoa-700 dark:text-white dark:after:bg-cocoa-300'
                      : 'text-cocoa-600 hover:text-cocoa-950 dark:text-cocoa-400 dark:hover:text-white'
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
              className="grid items-baseline gap-1.5 py-4 sm:grid-cols-12 sm:gap-6"
            >
              <div className="font-display text-base font-semibold text-cocoa-950 sm:col-span-4 dark:text-white">
                {skill.name}
              </div>
              <div className="text-sm text-cocoa-700 sm:col-span-6 dark:text-cocoa-300">
                {skill.note}
              </div>
              <div className="text-xs font-medium text-cocoa-600 sm:col-span-2 sm:text-right dark:text-cocoa-400">
                {skill.level}
              </div>
            </div>
          ))}

          {activeCategory.items.length === 0 && (
            <p className="py-6 text-sm text-cocoa-600 dark:text-cocoa-400">
              No skills added to this category yet.
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
