import { useState, type KeyboardEvent } from 'react';
import type { ProjectItem } from '../data/portfolio';

const FOCUS =
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus';
const BTN = `border border-line-strong bg-transparent text-ink transition-colors hover:bg-cream-100 dark:hover:bg-cocoa-800 ${FOCUS}`;

/* ---------- Calculator keypad ---------- */

type Op = '+' | '−' | '×' | '÷';
interface CalcState {
  display: string;
  acc: number | null;
  op: Op | null;
  fresh: boolean;
}
const CALC_INIT: CalcState = { display: '0', acc: null, op: null, fresh: false };

function compute(a: number, op: Op, b: number): number {
  switch (op) {
    case '+': return a + b;
    case '−': return a - b;
    case '×': return a * b;
    case '÷': return b === 0 ? NaN : a / b;
  }
}
const fmt = (n: number) => (Number.isFinite(n) ? String(Number(n.toPrecision(12))) : 'Error');

const KEYS: (string | null)[][] = [
  ['C', '⌫', '÷'],
  ['7', '8', '9', '×'],
  ['4', '5', '6', '−'],
  ['1', '2', '3', '+'],
  ['0', '.', '='],
];
const OPS = ['+', '−', '×', '÷'];
const KEY_MAP: Record<string, string> = { '*': '×', '/': '÷', '-': '−', '+': '+', '=': '=', '.': '.', Backspace: '⌫' };

function CalculatorDemo() {
  const [s, setS] = useState<CalcState>(CALC_INIT);

  function press(key: string) {
    setS((p) => {
      if (key === 'C') return CALC_INIT;
      const err = p.display === 'Error';
      if (key === '⌫') {
        if (p.fresh || err) return p;
        const d = p.display.slice(0, -1);
        return { ...p, display: d === '' || d === '-' ? '0' : d };
      }
      if (/^\d$/.test(key)) {
        if (p.fresh || err || p.display === '0') return { ...p, display: key, fresh: false };
        return p.display.replace(/\D/g, '').length >= 12 ? p : { ...p, display: p.display + key };
      }
      if (key === '.') {
        if (p.fresh || err) return { ...p, display: '0.', fresh: false };
        return p.display.includes('.') ? p : { ...p, display: p.display + '.' };
      }
      if (err) return p;
      const cur = Number(p.display);
      if (key === '=') {
        if (p.op === null || p.acc === null) return p;
        const r = compute(p.acc, p.op, cur);
        return { display: fmt(r), acc: null, op: null, fresh: true };
      }
      // operator
      if (p.op !== null && p.acc !== null && !p.fresh) {
        const r = compute(p.acc, p.op, cur);
        if (!Number.isFinite(r)) return { display: 'Error', acc: null, op: null, fresh: true };
        return { display: fmt(r), acc: r, op: key as Op, fresh: true };
      }
      return { ...p, acc: cur, op: key as Op, fresh: true };
    });
  }

  function onKeyDown(e: KeyboardEvent<HTMLDivElement>) {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const key = /^\d$/.test(e.key) ? e.key : KEY_MAP[e.key];
    if (!key) return;
    // preventDefault also keeps the global 1-4 filter shortcuts from firing
    e.preventDefault();
    press(key);
  }

  return (
    <div
      role="group"
      aria-label="Calculator keypad"
      onKeyDown={onKeyDown}
      className="w-full max-w-[16rem] border border-line-strong bg-cream-50 p-3 dark:bg-cocoa-950"
    >
      <div className="mb-3 border border-line px-3 py-2 text-right font-mono tabular-nums" aria-live="polite">
        <div className="h-4 text-[11px] text-ink-muted">
          {s.op !== null && s.acc !== null ? `${fmt(s.acc)} ${s.op}` : ''}
        </div>
        <output className="block truncate text-xl text-ink">{s.display}</output>
      </div>
      <div className="grid gap-1.5">
        {KEYS.map((row, r) => (
          <div key={r} className="grid grid-cols-4 gap-1.5">
            {row.map((k) => (
              <button
                key={k as string}
                type="button"
                onClick={() => press(k as string)}
                aria-label={k === '⌫' ? 'Backspace' : k === 'C' ? 'Clear' : undefined}
                className={`h-10 font-mono text-base active:translate-y-px ${BTN} ${
                  k === '0' || k === 'C' ? 'col-span-2' : ''
                } ${OPS.includes(k as string) || k === '=' ? 'bg-cream-100 dark:bg-cocoa-800' : ''}`}
              >
                {k}
              </button>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

/* ---------- Sorting stepper (windsurf) ---------- */

const BARS = [32, 64, 44, 88, 56, 78, 38, 70, 50];

function SortDemo() {
  const [arr, setArr] = useState(BARS);
  const [pass, setPass] = useState(0);
  const [j, setJ] = useState(0);
  const [swaps, setSwaps] = useState(0);
  const n = arr.length;
  const done = pass >= n - 1;

  function step() {
    if (done) return;
    if (arr[j] > arr[j + 1]) {
      const next = arr.slice();
      [next[j], next[j + 1]] = [next[j + 1], next[j]];
      setArr(next);
      setSwaps((c) => c + 1);
    }
    if (j + 1 >= n - 1 - pass) {
      setPass((p) => p + 1);
      setJ(0);
    } else setJ(j + 1);
  }
  function reset() {
    setArr(BARS);
    setPass(0);
    setJ(0);
    setSwaps(0);
  }

  return (
    <div className="w-full max-w-sm">
      <div className="flex h-28 items-end gap-1.5 border-b border-line-strong pb-1" aria-hidden="true">
        {arr.map((h, i) => {
          const hot = !done && (i === j || i === j + 1);
          const settled = i >= n - pass;
          return (
            <div
              key={i}
              style={{ height: `${h}%` }}
              className={`flex-1 ${hot ? 'bg-ink' : settled || done ? 'bg-line-strong' : 'bg-cocoa-300 dark:bg-cocoa-700'}`}
            />
          );
        })}
      </div>
      <div className="mt-3 flex items-center justify-between gap-3">
        <p className="font-mono text-[11px] uppercase tabular-nums text-ink-body" aria-live="polite">
          {done ? 'Sorted' : `Cmp ${j}:${j + 1}`} · Swaps {swaps}
        </p>
        <div className="flex gap-2">
          <button type="button" onClick={step} disabled={done} title="Run one comparison" className={`px-3 py-1 font-mono text-xs uppercase disabled:opacity-50 ${BTN}`}>
            Step
          </button>
          <button type="button" onClick={reset} title="Restore initial order" className={`px-3 py-1 font-mono text-xs uppercase ${BTN}`}>
            Reset
          </button>
        </div>
      </div>
    </div>
  );
}

/* ---------- Weather unit toggle ---------- */

function UnitDemo() {
  const [unit, setUnit] = useState<'C' | 'F'>('C');
  const c = 28;
  return (
    <div className="w-full max-w-sm border border-line-strong p-4">
      <div className="flex items-end justify-between">
        <p className="font-mono text-4xl tabular-nums text-ink" aria-live="polite">
          {unit === 'C' ? c : Math.round((c * 9) / 5 + 32)}°{unit}
        </p>
        <div role="group" aria-label="Temperature unit" className="flex">
          {(['C', 'F'] as const).map((u) => (
            <button
              key={u}
              type="button"
              aria-pressed={unit === u}
              onClick={() => setUnit(u)}
              className={`px-3 py-1 font-mono text-xs ${FOCUS} border border-line-strong ${
                unit === u ? 'bg-ink text-cream-50 dark:text-cocoa-950' : 'text-ink hover:bg-cream-100 dark:hover:bg-cocoa-800'
              }`}
            >
              °{u}
            </button>
          ))}
        </div>
      </div>
      <p className="mt-2 font-mono text-[11px] uppercase text-ink-muted">Sample reading</p>
    </div>
  );
}

/* ---------- Stack readout (all projects) ---------- */

function StackReadout({ tech }: { tech: string[] }) {
  const [sel, setSel] = useState(0);
  return (
    <div className="w-full max-w-sm">
      <ol className="flex flex-wrap items-center gap-y-2">
        {tech.map((t, i) => (
          <li key={t} className="flex items-center">
            <button
              type="button"
              aria-pressed={sel === i}
              onClick={() => setSel(i)}
              className={`border border-line-strong px-2 py-1 font-mono text-xs ${FOCUS} ${
                sel === i ? 'bg-ink text-cream-50 dark:text-cocoa-950' : 'text-ink hover:bg-cream-100 dark:hover:bg-cocoa-800'
              }`}
            >
              {t}
            </button>
            {i < tech.length - 1 && <span aria-hidden="true" className="h-px w-3 bg-line-strong" />}
          </li>
        ))}
      </ol>
      <p className="mt-3 font-mono text-[11px] uppercase tabular-nums text-ink-body" aria-live="polite">
        Node {String(sel + 1).padStart(2, '0')}/{String(tech.length).padStart(2, '0')} · {tech[sel]}
      </p>
    </div>
  );
}

/* ---------- Demo slot ---------- */

export function ProjectDemo({ project }: { project: ProjectItem }) {
  const label = project.visualType === 'calculator' ? 'Live demo' : 'Interactive preview';
  return (
    <div>
      <p className="mb-3 font-mono text-[11px] uppercase tracking-wide text-ink-muted">{label}</p>
      <div className="flex flex-col gap-5">
        {project.visualType === 'calculator' && <CalculatorDemo />}
        {project.visualType === 'windsurf' && <SortDemo />}
        {project.visualType === 'weather' && <UnitDemo />}
        {project.visualType !== 'calculator' && <StackReadout tech={project.tech} />}
      </div>
    </div>
  );
}
