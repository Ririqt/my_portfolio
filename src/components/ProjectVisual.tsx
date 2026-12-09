import type { ProjectVisualType } from '../data/portfolio';

interface ProjectVisualProps {
  type: ProjectVisualType;
  tall?: boolean;
}

export function ProjectVisual({ type, tall = false }: ProjectVisualProps) {
  const heightClass = tall ? 'h-64 sm:h-72 lg:h-full lg:min-h-[20rem]' : 'h-52';

  if (type === 'windsurf') {
    const bars = [32, 64, 44, 88, 56, 78, 38, 70, 50];
    return (
      <div
        className={`flex ${heightClass} w-full flex-col justify-between bg-cocoa-900 p-6 text-cream-50 dark:bg-cocoa-950`}
        aria-hidden="true"
      >
        <div data-visual-header className="flex items-center justify-between border-b border-cocoa-800 pb-3 text-xs text-cocoa-300">
          <span translate="no">windsurf.onrender.com</span>
          <span className="tabular-nums text-cream-200">Quick Sort · Binary Tree</span>
        </div>

        <div className="grid flex-1 grid-cols-12 items-end gap-5 pt-5">
          <div className="col-span-8 flex h-32 items-end gap-2 border-b border-cocoa-700 pb-2">
            {bars.map((height, idx) => (
              <div
                key={idx}
                className={`flex-1 rounded-t-xs ${
                  idx === 3
                    ? 'bg-cream-50'
                    : idx === 5
                      ? 'bg-cocoa-300'
                      : 'bg-cocoa-700'
                }`}
                style={{ height: `${height}%` }}
              />
            ))}
          </div>

          <div className="col-span-4 flex h-32 items-center justify-center">
            <svg viewBox="0 0 96 80" className="h-full w-full">
              <line x1="48" y1="16" x2="24" y2="44" stroke="#643C22" strokeWidth="1.75" />
              <line x1="48" y1="16" x2="72" y2="44" stroke="#643C22" strokeWidth="1.75" />
              <line x1="24" y1="44" x2="12" y2="68" stroke="#4C2C18" strokeWidth="1.5" />
              <line x1="24" y1="44" x2="36" y2="68" stroke="#4C2C18" strokeWidth="1.5" />
              <line x1="72" y1="44" x2="84" y2="68" stroke="#C79F7B" strokeWidth="1.75" />
              <circle cx="48" cy="16" r="7.5" fill="#C79F7B" />
              <circle cx="24" cy="44" r="6.5" fill="#21150F" stroke="#C79F7B" strokeWidth="1.75" />
              <circle cx="72" cy="44" r="6.5" fill="#A67852" />
              <circle cx="12" cy="68" r="5.5" fill="#21150F" stroke="#643C22" strokeWidth="1.5" />
              <circle cx="36" cy="68" r="5.5" fill="#21150F" stroke="#643C22" strokeWidth="1.5" />
              <circle cx="84" cy="68" r="5.5" fill="#F9F7F4" />
            </svg>
          </div>
        </div>
      </div>
    );
  }

  if (type === 'cms') {
    return (
      <div
        className={`flex ${heightClass} w-full flex-col justify-between bg-cream-100 p-6 text-cocoa-900 dark:bg-cocoa-900 dark:text-cream-100`}
        aria-hidden="true"
      >
        <div data-visual-header className="flex items-center justify-between border-b border-cream-300 pb-3 text-xs text-cocoa-600 dark:border-cocoa-800 dark:text-cocoa-300">
          <span>Owner Admin CMS</span>
          <span>PHP 8 · MySQL</span>
        </div>

        <div className="grid flex-1 grid-cols-12 gap-4 pt-5">
          <div className="col-span-4 space-y-2 border-r border-cream-300 pr-3 text-xs text-cocoa-600 dark:border-cocoa-800 dark:text-cocoa-400">
            <div className="font-semibold text-cocoa-950 dark:text-white">Overview</div>
            <div>Profile</div>
            <div>Skills</div>
            <div>Projects</div>
            <div>Inquiries</div>
          </div>

          <div className="col-span-8 flex flex-col justify-between gap-3">
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-md border border-cream-200 bg-white p-3 dark:border-cocoa-800 dark:bg-cocoa-950">
                <div className="text-xs text-cocoa-500 dark:text-cocoa-400">Skills</div>
                <div className="mt-1 font-display text-lg font-semibold tabular-nums">16</div>
              </div>
              <div className="rounded-md border border-cream-200 bg-white p-3 dark:border-cocoa-800 dark:bg-cocoa-950">
                <div className="text-xs text-cocoa-500 dark:text-cocoa-400">Projects</div>
                <div className="mt-1 font-display text-lg font-semibold tabular-nums">4</div>
              </div>
            </div>
            <div className="space-y-2 rounded-md border border-cream-200 bg-white p-3 dark:border-cocoa-800 dark:bg-cocoa-950">
              <div className="h-2 w-3/4 rounded-xs bg-cocoa-700/75 dark:bg-cocoa-400/75" />
              <div className="h-2 w-1/2 rounded-xs bg-cream-300 dark:bg-cocoa-700" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (type === 'weather') {
    return (
      <div
        className={`flex ${heightClass} w-full flex-col justify-between bg-cocoa-800 p-6 text-cream-50 dark:bg-cocoa-900`}
        aria-hidden="true"
      >
        <div data-visual-header className="flex items-start justify-between">
          <div>
            <p className="text-xs text-cocoa-200">Pasig City</p>
            <p className="mt-1 font-display text-3xl font-semibold tabular-nums">29°C</p>
          </div>
          <span className="text-xs text-cocoa-200">Partly cloudy</span>
        </div>

        <div className="grid grid-cols-4 gap-2 border-t border-cocoa-700 pt-4 text-center tabular-nums">
          {[
            { day: 'Tue', temp: '29°' },
            { day: 'Wed', temp: '31°' },
            { day: 'Thu', temp: '27°' },
            { day: 'Fri', temp: '28°' },
          ].map((slot) => (
            <div key={slot.day} className="rounded-md bg-cocoa-900/60 py-2.5">
              <div className="text-xs text-cocoa-300">{slot.day}</div>
              <div className="mt-1 text-sm font-semibold">{slot.temp}</div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div
      className={`flex ${heightClass} w-full items-center justify-center bg-cream-100 p-4 text-cocoa-950 dark:bg-cocoa-900 dark:text-cream-50`}
      aria-hidden="true"
    >
      <div className="w-52 border border-cream-300 bg-white p-2.5 dark:border-cocoa-700 dark:bg-cocoa-950">
        <div className="mb-2 flex items-baseline justify-between border-b border-cream-200 pb-1.5 tabular-nums dark:border-cocoa-800">
          <div className="text-[10px] text-cocoa-500 dark:text-cocoa-400">1024 + 512</div>
          <div className="font-display text-base font-semibold">1,536</div>
        </div>
        <div className="grid grid-cols-4 gap-1 text-center text-[10px] font-medium tabular-nums">
          {['C', '±', '%', '÷', '7', '8', '9', '×', '4', '5', '6', '−', '1', '2', '3', '+', '0', '.', '='].map((key) => (
            <div
              key={key}
              className={`flex h-[18px] items-center justify-center rounded-[2px] ${key === '0' ? 'col-span-2' : ''} ${
                key === '='
                  ? 'bg-cocoa-700 text-white dark:bg-cocoa-400 dark:text-cocoa-950'
                  : 'bg-cream-100 text-cocoa-800 dark:bg-cocoa-800 dark:text-cream-100'
              }`}
            >
              {key}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
