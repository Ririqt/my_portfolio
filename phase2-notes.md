# Portfolio Phase 2: Code Notes (for NotebookLM)

Stack: React + TypeScript + Vite + Tailwind. Phase 2 has three parts: 2a schematic shell, 2b live circuit hero, 2c interactive projects section.
Files: src/components/CircuitBackdrop.tsx, Hero.tsx, ProjectsSection.tsx, ProjectDemos.tsx, src/hooks/useGlobalShortcuts.ts, src/index.css.

## 1. Big picture

Phase 2 has three layers.
- A static "schematic" look at the bottom: graph-paper grid, monospace type, hairline borders.
- A canvas circuit animation (CircuitBackdrop) that measures the real h1 name text and routes wires around it.
- A projects section with category filter, search and expandable panels. Each panel holds a small live demo.

Keyboard shortcuts connect the pieces through one custom browser event.

Data flow:

```
Hero h1 -> measureGeo() -> Geo {tl, tr, tt, tb} -> buildTraces() -> Trace[]
   ^ re-measured by: ResizeObserver, document.fonts.ready, animationend
Trace[] -> requestAnimationFrame render(): draw-on -> pulse -> nodes
IntersectionObserver + visibilitychange -> pause / kick() the loop

key 1-4 -> useGlobalShortcuts -> CustomEvent "portfolio:filter" -> ProjectsSection -> setCategory
key "/" -> focus the element with [data-shortcut-focus] (the search box)
```

## 2. Non-obvious mechanics

### Circuit hero (CircuitBackdrop.tsx)

1. Wires are laid out from the DOM, not hard-coded.
   - measureGeo (line ~137) walks the h1 text nodes with a Range and unions getClientRects().
   - This gives the tight bounds of the glyphs, not the h1 box.
   - buildTraces (line ~57) routes the feeder wires to the name's bottom edge (busY = tb + 12) and its horizontal centre (cx).

2. It cancels the entrance animation.
   - Lines ~158-167 read the .hero-enter wrapper's translateY through DOMMatrix and subtract it.
   - Without this, it would measure mid-slide and the wires would be offset.
   - An animationend listener on the host re-measures once the animation settles.

3. Snapping to the CSS grid.
   - snap() uses +0.5 and -0.5 so 1px strokes land on pixel centres.
   - This lines up with the .paper-grid background, which is offset by -1px.
   - Result: crisp lines, not blurry ones.

4. Paths are drawn by distance, not by segment.
   - Trace.cum stores cumulative length at each vertex.
   - strokeRange(trace, a, b) can draw any slice of a polyline.
   - It drives three effects: the draw-on (ease-out cubic of progress u), the travelling pulse (a slice about 30px long), and the hover highlight (re-stroke in ink colour).
   - One data structure powers all three.

5. Frame-rate-independent hover glow.
   - ease = 1 - exp(-dt * 8); glow += (target - glow) * ease.
   - Same smoothing at 60Hz or 144Hz.
   - dt is capped at 0.1s so a backgrounded tab does not cause a jump.
   - Glow target = clamp(1 - distanceToTrace / 150, 0, 1). The 150 is the hover radius in pixels.

6. The loop only runs when useful.
   - raf is a guard handle. frame() stops rescheduling when the hero is off-screen or the tab is hidden.
   - IntersectionObserver and visibilitychange call kick() to restart it.
   - Reduced motion draws one static frame with render(Infinity, 0).
   - Pointer tracking is only attached for fine pointers (hover: hover and pointer: fine) and mouse events.

7. It follows the theme.
   - A MutationObserver watches the class attribute on the html element and calls readColors().
   - Canvas cannot read CSS variables by itself, so colours are read from computed style and cached.

8. Hi-DPI handling.
   - dpr is capped at 2. The canvas is sized in device pixels and setTransform(dpr, ...) scales drawing back to CSS pixels.

### Projects section and shortcuts

9. Shortcuts are decoupled through a custom event.
   - useGlobalShortcuts (line ~19) only dispatches FILTER_EVENT ("portfolio:filter") with the index in detail.
   - ProjectsSection listens (line ~54) and maps the index to PROJECT_CATEGORIES.
   - The hook ignores keys when the target is editable, when a modal dialog is open (role="dialog" aria-modal="true"), when on the admin route, or when ctrl/meta/alt is held.

10. The calculator demo blocks the global shortcuts.
    - The demo's onKeyDown calls preventDefault on handled keys.
    - useGlobalShortcuts checks event.defaultPrevented first, so typing 1-4 in the calculator does not change the project filter.

11. Derived state instead of synced state.
    - openId = filtered.some(p => p.id === expandedId) ? expandedId : null.
    - If a filter hides the open project, its panel closes with no extra effect.

12. Escape handling and focus return.
    - Escape collapses the open panel and returns focus to the trigger button via data-trigger and requestAnimationFrame.
    - Escape is ignored while the search input is focused, so it does not fight the input.

13. Accessibility details.
    - aria-expanded and aria-controls on triggers; role="region" with aria-labelledby on panels.
    - aria-pressed on filter buttons; aria-keyshortcuts on the filter buttons and search input.
    - role="status" aria-live="polite" on the result count.
    - The canvas has aria-hidden.

14. Calculator demo logic (ProjectDemos.tsx).
    - press() uses setS(prev => ...) with a "fresh" flag meaning "the next digit replaces the display".
    - Chained operators evaluate immediately.
    - Division by zero gives NaN, and fmt() shows "Error".
    - Digits are capped at 12.
    - Number(n.toPrecision(12)) avoids floating-point noise such as 0.1+0.2.

## 3. Trade-offs and breakpoints

- Skipped alternative: SVG with stroke-dashoffset for the wires.
  - Simpler and CSS-animatable.
  - Canvas wins because the pulse, proximity glow and node fade-in share per-frame distance maths, and traces are rebuilt whenever geometry changes.

- Edge case 1: glow carry-over.
  - measure() rebuilds traces on change.
  - The line traces.forEach(t => t.glow = prevGlow[i] ?? 0) preserves hover state.
  - Remove it and the glow snaps to zero on every resize or font load.

- Edge case 2: fonts.
  - document.fonts.ready gives the real h1 width, which differs from the fallback font.
  - If measure() did not re-run when fonts load, wires would be built for the fallback font's width.

- Edge case 3: change detection.
  - measure() returns early if no geometry value changed by more than 0.5px, which avoids needless rebuilds from ResizeObserver noise.

## 4. Self-test question

In CircuitBackdrop.tsx, the hover-glow radius is 150 (in clamp(1 - dist / 150, 0, 1)). If you change it to 15, what changes visually, and do the pulse or the draw-on animation change?
Answer: only the hover glow shrinks to a tiny zone around each wire. The pulse and draw-on do not use this value.
