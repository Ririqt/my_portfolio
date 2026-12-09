import { useEffect, useRef } from 'react';

type Pt = [number, number];

interface CircuitNode {
  x: number;
  y: number;
  at: number; // distance along the trace where this node sits
  label?: string;
}

interface Trace {
  pts: Pt[];
  cum: number[]; // cumulative length at each vertex
  len: number;
  delay: number;
  dur: number;
  phase: number;
  nodes: CircuitNode[];
  glow: number;
}

interface Geo {
  w: number;
  h: number;
  tl: number; // tight bounds of the name text, relative to the hero
  tr: number;
  tt: number;
  tb: number;
  pt: number; // top / left of the portrait photo (NaN when absent)
  pl: number;
  pr: number;
}

const GRID = 32;
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
// Centre of a graph-paper line (matches the .paper-grid background offset of -1px)
const snap = (v: number) => Math.round((v + 0.5) / GRID) * GRID - 0.5;
const half = (v: number) => Math.round(v) + 0.5;

function makeTrace(
  pts: Pt[],
  delay: number,
  labels: Record<number, string> = {},
  edgeStart = true,
): Trace {
  const cum = [0];
  for (let i = 1; i < pts.length; i++) {
    cum.push(cum[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  }
  const len = cum[cum.length - 1];
  const nodes: CircuitNode[] = [];
  pts.forEach((p, i) => {
    if (i === 0 && edgeStart) return;
    nodes.push({ x: p[0], y: p[1], at: cum[i], label: labels[i] });
  });
  return { pts, cum, len, delay, dur: clamp(len / 1200, 0.3, 0.65), phase: 0, nodes, glow: 0 };
}

function buildTraces(g: Geo): Trace[] {
  const { w, h } = g;
  const out: Trace[] = [];

  // Top lanes sit on grid lines between the navbar and the name
  const lanes: number[] = [];
  for (let y = snap(80); y <= g.tt - 14; y += GRID) if (y >= 76) lanes.push(y);
  if (!lanes.length) lanes.push(half(Math.max(76, g.tt - 20)));

  // >=24px below the name's line box, so the bus never touches the g descender
  const busY = half(g.tb + 26);
  const cx = half((g.tl + g.tr) / 2);
  const q1 = half(g.tl + (g.tr - g.tl) * 0.2);
  const q3 = half(g.tl + (g.tr - g.tl) * 0.8);
  const xl = half(Math.max(6, g.tl - 12));

  // Feeders converge under the name and meet at its centre
  out.push(makeTrace([[0, lanes[0]], [xl, lanes[0]], [xl, busY], [q1, busY], [cx, busY]], 0.05, { 2: 'OUT' }));
  // Right feeder. Two-column: a rail 16-24px above the portrait, dropping in the gutter beside the name.
  // Stacked (photo below the text): terminate on a node at the right hero rail instead.
  const twoCol = isFinite(g.pl) && g.pl > g.tr + 24 && g.pt < g.tb;
  if (twoCol) {
    let rail = Math.floor((g.pt - 16 + 0.5) / GRID) * GRID - 0.5;
    if (g.pt - rail > 24) rail = half(g.pt - 20);
    rail = Math.max(76.5, rail);
    const xg = half(clamp((g.tr + g.pl) / 2, g.tr + 12, g.pl - 16));
    const xe = half(Math.min(g.pr, w - 10));
    out.push(makeTrace([[xe, rail], [xg, rail], [xg, busY], [q3, busY], [cx, busY]], 0.1, {}, false));
  } else {
    const xs = half(clamp(g.tr + 12, 0, w - 10));
    const laneR = lanes[1] ?? lanes[0];
    out.push(makeTrace([[xs, laneR], [xs, busY], [q3, busY], [cx, busY]], 0.1, {}, false));
  }

  // Bottom band: free space below the content
  if (h > 420) {
    const b1 = snap(h - 30);
    const b2 = b1 - GRID;
    const x1 = snap(w * 0.14);
    const x2 = snap(w * 0.38);
    const x3 = snap(w * 0.58);
    out.push(makeTrace([[0, b1], [x1, b1], [x1, b2], [x2, b2], [x2, b1], [x3, b1]], 0.2, { 1: 'VCC', 3: 'SIG' }));
    const y1 = snap(w * 0.86);
    const y2 = snap(w * 0.74);
    out.push(makeTrace([[w, b2], [y1, b2], [y1, b1], [y2, b1]], 0.28, { 1: 'GND' }));
  }

  out.forEach((t, i) => (t.phase = i * 97));
  return out;
}

function strokeRange(ctx: CanvasRenderingContext2D, t: Trace, a: number, b: number) {
  if (b <= a) return;
  ctx.beginPath();
  let started = false;
  for (let i = 1; i < t.pts.length; i++) {
    const s0 = t.cum[i - 1];
    const s1 = t.cum[i];
    if (s1 <= a || s0 >= b) continue;
    const [x0, y0] = t.pts[i - 1];
    const [x1, y1] = t.pts[i];
    const segLen = s1 - s0;
    const ka = Math.max(a, s0);
    const kb = Math.min(b, s1);
    const ax = x0 + ((x1 - x0) * (ka - s0)) / segLen;
    const ay = y0 + ((y1 - y0) * (ka - s0)) / segLen;
    const bx = x0 + ((x1 - x0) * (kb - s0)) / segLen;
    const by = y0 + ((y1 - y0) * (kb - s0)) / segLen;
    if (!started) {
      ctx.moveTo(ax, ay);
      started = true;
    } else {
      ctx.lineTo(ax, ay);
    }
    ctx.lineTo(bx, by);
  }
  if (started) ctx.stroke();
}

function pointAt(t: Trace, s: number): Pt {
  for (let i = 1; i < t.pts.length; i++) {
    if (s <= t.cum[i]) {
      const k = (s - t.cum[i - 1]) / (t.cum[i] - t.cum[i - 1] || 1);
      return [
        t.pts[i - 1][0] + (t.pts[i][0] - t.pts[i - 1][0]) * k,
        t.pts[i - 1][1] + (t.pts[i][1] - t.pts[i - 1][1]) * k,
      ];
    }
  }
  return t.pts[t.pts.length - 1];
}

function distToTrace(t: Trace, px: number, py: number) {
  let best = Infinity;
  for (let i = 1; i < t.pts.length; i++) {
    const [x0, y0] = t.pts[i - 1];
    const [x1, y1] = t.pts[i];
    const dx = x1 - x0;
    const dy = y1 - y0;
    const l2 = dx * dx + dy * dy || 1;
    const u = clamp(((px - x0) * dx + (py - y0) * dy) / l2, 0, 1);
    best = Math.min(best, Math.hypot(px - (x0 + u * dx), py - (y0 + u * dy)));
  }
  return best;
}

function measureGeo(host: HTMLElement): Geo | null {
  const h1 = host.querySelector('h1');
  if (!h1) return null;
  const hostRect = host.getBoundingClientRect();
  let l = Infinity;
  let r = -Infinity;
  let t = Infinity;
  let b = -Infinity;
  const walker = document.createTreeWalker(h1, NodeFilter.SHOW_TEXT);
  const range = document.createRange();
  for (let n = walker.nextNode(); n; n = walker.nextNode()) {
    if (!n.textContent?.trim()) continue;
    range.selectNodeContents(n);
    for (const rc of Array.from(range.getClientRects())) {
      l = Math.min(l, rc.left);
      r = Math.max(r, rc.right);
      t = Math.min(t, rc.top);
      b = Math.max(b, rc.bottom);
    }
  }
  if (!isFinite(l)) return null;
  // Cancel the entrance translateY so geometry matches the settled layout
  let ty = 0;
  const wrap = h1.closest('.hero-enter');
  if (wrap) {
    try {
      ty = new DOMMatrix(getComputedStyle(wrap).transform).f;
    } catch {
      ty = 0;
    }
  }
  const img = host.querySelector('[data-circuit-photo]')?.getBoundingClientRect();
  return {
    pt: img ? img.top - hostRect.top - ty : NaN,
    pl: img ? img.left - hostRect.left : NaN,
    pr: img ? img.right - hostRect.left : NaN,
    w: hostRect.width,
    h: hostRect.height,
    tl: l - hostRect.left,
    tr: r - hostRect.left,
    tt: t - hostRect.top - ty,
    tb: b - hostRect.top - ty,
  };
}

export function CircuitBackdrop() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const host = canvas?.parentElement;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !host || !ctx) return;

    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

    let geo: Geo | null = null;
    let traces: Trace[] = [];
    let bootEnd = 2;
    let dpr = 1;
    let raf = 0;
    let visible = true;
    const start = performance.now();
    let last = start;
    const ptr = { x: 0, y: 0, on: false };
    let colors = { line: '#a67852', ink: '#1b120d', muted: '#6e5c50', bg: '#ffffff', mono: 'monospace' };

    const readColors = () => {
      const cs = getComputedStyle(document.documentElement);
      const pick = (name: string, fb: string) => cs.getPropertyValue(name).trim() || fb;
      colors = {
        line: pick('--line-strong', colors.line),
        ink: pick('--ink', colors.ink),
        muted: pick('--ink-muted', colors.muted),
        bg: getComputedStyle(host).backgroundColor || colors.bg,
        mono: pick('--font-mono', 'monospace'),
      };
    };

    const render = (t: number, dt: number) => {
      if (!geo) return;
      const { w, h } = geo;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      ctx.lineWidth = 1;
      ctx.lineCap = 'butt';
      const ease = 1 - Math.exp(-dt * 8);
      const pulseT = t - bootEnd;

      for (const tr of traces) {
        const u = clamp((t - tr.delay) / tr.dur, 0, 1);
        const drawn = (1 - Math.pow(1 - u, 3)) * tr.len; // ease-out
        if (drawn <= 0) continue;

        const target =
          ptr.on && finePointer && !reduce ? clamp(1 - distToTrace(tr, ptr.x, ptr.y) / 150, 0, 1) : 0;
        tr.glow += (target - tr.glow) * ease;

        ctx.globalAlpha = 0.6 + 0.2 * tr.glow;
        ctx.strokeStyle = colors.line;
        strokeRange(ctx, tr, 0, drawn);
        if (tr.glow > 0.02) {
          ctx.globalAlpha = tr.glow * 0.85;
          ctx.strokeStyle = colors.ink;
          strokeRange(ctx, tr, 0, drawn);
        }

        if (!reduce && pulseT > 0 && u >= 1) {
          const pos = (pulseT * 90 + tr.phase) % (tr.len + 90);
          ctx.globalAlpha = 0.95 * Math.min(1, pulseT / 0.5);
          ctx.strokeStyle = colors.ink;
          ctx.lineWidth = 2;
          strokeRange(ctx, tr, Math.max(0, pos - 64), Math.min(tr.len, pos));
          ctx.lineWidth = 1;
          if (pos <= tr.len) {
            const [hx, hy] = pointAt(tr, pos);
            ctx.fillStyle = colors.ink;
            ctx.beginPath();
            ctx.arc(hx, hy, 2.5, 0, Math.PI * 2);
            ctx.fill();
          }
        }

        for (const n of tr.nodes) {
          const k = clamp((drawn - n.at) / 28 + (u >= 1 ? 1 : 0), 0, 1);
          if (k <= 0) continue;
          const e = 1 - Math.pow(1 - k, 3);
          ctx.globalAlpha = e;
          ctx.fillStyle = colors.bg;
          ctx.strokeStyle = tr.glow > 0.3 ? colors.ink : colors.line;
          ctx.beginPath();
          ctx.arc(n.x, n.y, 3, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = colors.ink;
          ctx.beginPath();
          ctx.arc(n.x, n.y, 1.5 * e, 0, Math.PI * 2);
          ctx.fill();
          if (n.label) {
            ctx.font = `10px ${colors.mono}`;
            ctx.fillStyle = colors.muted;
            // OUT sits below the bus, in the clear gap between name and role
            const below = n.label === 'OUT';
            ctx.textBaseline = below ? 'top' : 'bottom';
            ctx.fillText(n.label, n.x + 7, below ? n.y + 6 : n.y - 5);
          }
        }
      }
      ctx.globalAlpha = 1;
    };

    const frame = (now: number) => {
      raf = 0;
      if (!visible || document.hidden) return;
      const dt = Math.min(0.1, (now - last) / 1000);
      last = now;
      render((now - start) / 1000, dt);
      raf = requestAnimationFrame(frame);
    };
    const kick = () => {
      if (reduce) {
        render(Infinity, 0);
      } else if (!raf && visible && !document.hidden) {
        last = performance.now();
        raf = requestAnimationFrame(frame);
      }
    };

    const measure = () => {
      const g = measureGeo(host);
      if (!g) return;
      const changed =
        !geo || ['w', 'h', 'tl', 'tr', 'tt', 'tb', 'pt', 'pl', 'pr'].some((k) => { const a = g[k as keyof Geo]; const b = geo![k as keyof Geo]; return isFinite(a) !== isFinite(b) || Math.abs(a - b) > 0.5; });
      if (!changed) return;
      geo = g;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(g.w * dpr);
      canvas.height = Math.round(g.h * dpr);
      const prevGlow = traces.map((t) => t.glow);
      traces = buildTraces(g);
      traces.forEach((t, i) => (t.glow = prevGlow[i] ?? 0));
      bootEnd = Math.max(...traces.map((t) => t.delay + t.dur)) + 0.05;
      readColors();
      if (reduce) render(Infinity, 0);
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      const r = canvas.getBoundingClientRect();
      ptr.x = e.clientX - r.left;
      ptr.y = e.clientY - r.top;
      ptr.on = true;
    };
    const onLeave = () => {
      ptr.on = false;
    };
    const onVis = () => kick();

    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(host);
    const photo = host.querySelector('[data-circuit-photo]');
    if (photo) ro.observe(photo);
    window.addEventListener('resize', measure);
    document.fonts?.ready.then(measure);
    host.addEventListener('animationend', measure);

    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) kick();
    });
    io.observe(host);

    const mo = new MutationObserver(() => {
      readColors();
      if (reduce) render(Infinity, 0);
    });
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });

    if (!reduce && finePointer) {
      window.addEventListener('pointermove', onMove, { passive: true });
      document.documentElement.addEventListener('pointerleave', onLeave);
      window.addEventListener('blur', onLeave);
    }
    document.addEventListener('visibilitychange', onVis);
    kick();

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      window.removeEventListener('resize', measure);
      io.disconnect();
      mo.disconnect();
      host.removeEventListener('animationend', measure);
      window.removeEventListener('pointermove', onMove);
      document.documentElement.removeEventListener('pointerleave', onLeave);
      window.removeEventListener('blur', onLeave);
      document.removeEventListener('visibilitychange', onVis);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full"
    />
  );
}
