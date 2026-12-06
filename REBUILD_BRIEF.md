# Rebuild Brief — Portfolio v2

Branch: `rebuild-v2` (cut from `main`). Status: brief only, no UI code written yet.

## Goal
Replace the flat, static feel with an original, animated engineering portfolio and a dynamic resume. No template or kit code, no copied layouts.

## Stack (unchanged)
Vite 6, React 19, TypeScript, Tailwind CSS v4, lucide-react. Content comes from `src/data/portfolio.ts` and the PHP/MySQL API (`api/`). The admin CMS at `/#/admin` and the API are untouched. No new dependency without approval.

## 1. Visual and motion feel: hardware-precision
- Crisp 1px linework, graph-paper grid, monospace readouts for data and measurements only.
- Keep the cocoa/cream palette and Bricolage Grotesque + DM Sans. Treat it as a warm "paper schematic".
- Motion snaps and settles: ease-out, under 250ms for UI, never floaty. One authored hero moment, not scattered effects.
- Light/dark toggle is kept.

## 2. Hero centerpiece: live circuit
- A circuit drawn on a grid powers on at load. Traces route across it, nodes light up in sequence, and the circuit resolves into the name "Mharc Reinald Rigos".
- After that it idles with a slow signal pulse and reacts to the cursor (nearby traces brighten).
- Canvas or SVG, non-blocking, no WebGL.
- Optional later: a sort-to-name replay variant.

## 3. Interactive controls
- **Projects:** filter chips; view-mode switch (Cards, Spec-sheet, Timeline); cards expand in place into a detail panel with a mini live demo (e.g. a working calculator keypad).
- **Resume:** role-lens toggle (Web Dev / QA / Hardware) that re-sorts and highlights entries; detail-density slider (1-line, summary, full); one-click Print/PDF.
- **Keyboard:** `/` search, `1-4` project filters.

## 4. Hard constraints
1. **Frozen copy:** every string in `portfolio.ts` and `database/seed.php` stays verbatim, including the current headline summary. Only new UI microcopy (button labels, tooltips, circuit node labels) may be added.
2. **Print:** `@media print` outputs one clean black-on-white page: header and contact, QA experience, projects, skills, education, orgs, certifications. No nav, animation or cream backgrounds. Print follows the on-screen lens and density, defaulting to full detail.
3. **Reduced motion:** under `prefers-reduced-motion`, the circuit renders fully powered and static, reveals are instant, and all controls still work.
4. **Performance and accessibility:** hero never blocks load; no layout shift; controls are keyboard-operable with visible focus; contrast at least 4.5:1.
5. **Originality:** custom circuit, lens and layouts only.
6. **Safety rails:** admin routes and API unchanged.

## Out of scope
Admin CMS redesign, backend changes, new content or copy rewrites.

## Open items
- The 14 uncommitted files carried onto this branch are not committed. Decide whether to commit them as a "pre-rebuild" commit before UI work starts.
- Dynamic resume has no existing on-page view (only `resume.pdf`); it will be built as a new section from `portfolio.ts` data.
