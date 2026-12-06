import { useEffect } from 'react';

export const FILTER_EVENT = 'portfolio:filter';
export const FOCUS_TARGET_ATTR = 'data-shortcut-focus';

function isEditable(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  return (
    target.isContentEditable ||
    ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName)
  );
}

function inAdmin(): boolean {
  return window.location.hash.replace(/^#/, '').startsWith('/admin');
}

/** `/` focuses the project filter; `1`-`4` select a filter (index 0-3). */
export function useGlobalShortcuts(): void {
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.defaultPrevented || event.ctrlKey || event.metaKey || event.altKey) return;
      if (isEditable(event.target) || inAdmin()) return;
      if (document.querySelector('[role="dialog"][aria-modal="true"]')) return;

      if (event.key === '/') {
        const target = document.querySelector<HTMLElement>(`[${FOCUS_TARGET_ATTR}]`);
        if (!target) return;
        event.preventDefault();
        target.focus({ preventScroll: true });
        target.scrollIntoView({ block: 'center' });
        return;
      }

      if (/^[1-4]$/.test(event.key)) {
        event.preventDefault();
        window.dispatchEvent(
          new CustomEvent<number>(FILTER_EVENT, { detail: Number(event.key) - 1 }),
        );
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);
}
