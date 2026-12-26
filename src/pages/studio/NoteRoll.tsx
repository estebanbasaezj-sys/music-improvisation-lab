// Rollo de notas («piano roll»): cada nota transcrita es una barra (alto = altura, largo = duración) en la
// misma ventana de tiempo que la onda. Sirve para ver TODAS las notas de un tema de piano: las dos manos, los
// acordes y los adornos, con el cursor de reproducción. Clic para ir a un punto, arrastrar para elegir un tramo.
import { useEffect, useMemo, useRef } from 'react';

export interface RollNote { midi: number; start: number; dur: number; amp?: number; /** mano, si se sabe (si no, se decide por el punto de división) */ hand?: 'lh' | 'rh' }

interface Props {
  notes: RollNote[];
  /** tramo visible (segundos) */
  t0: number;
  t1: number;
  pos: number;
  /** mano izquierda por debajo de esta nota (MIDI); se colorea distinto */
  split?: number;
  /** atenúa la mano que no se está estudiando */
  hands?: 'ambas' | 'izq' | 'der';
  sel?: [number, number] | null;
  onSeek?: (t: number) => void;
  onSelect?: (s: [number, number] | null) => void;
  height?: number;
  /** nombres de nota para las etiquetas de Do */
  cLabel?: (m: number) => string;
}

const BLACK = new Set([1, 3, 6, 8, 10]);
const GUTTER = 30;

/** Rango de alturas a mostrar: las notas con un margen, al menos dos octavas. */
export function rollRange(notes: RollNote[]): [number, number] {
  if (!notes.length) return [48, 84];
  let lo = Math.min(...notes.map((n) => n.midi)) - 1;
  let hi = Math.max(...notes.map((n) => n.midi)) + 1;
  while (hi - lo < 24) { lo--; hi++; }
  return [Math.max(21, lo), Math.min(108, hi)];
}

export function NoteRoll({ notes, t0, t1, pos, split = 60, hands = 'ambas', sel, onSeek, onSelect, height = 230, cLabel }: Props) {
  const ref = useRef<HTMLCanvasElement>(null);
  const drag = useRef<{ x: number; t: number; moved: boolean } | null>(null);
  const [lo, hi] = useMemo(() => rollRange(notes), [notes]);
  const span = Math.max(0.5, t1 - t0);

  useEffect(() => {
    const c = ref.current;
    if (!c) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const W = Math.max(300, c.clientWidth);
    c.width = W * dpr;
    c.height = height * dpr;
    const g = c.getContext('2d')!;
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    const rows = hi - lo + 1;
    const rh = height / rows;
    const yOf = (m: number) => (hi - m) * rh;
    const xOf = (t: number) => GUTTER + ((t - t0) / span) * (W - GUTTER);
    // fondo: filas de teclas negras más oscuras y líneas en cada Do
    g.fillStyle = '#1c1a17';
    g.fillRect(0, 0, W, height);
    for (let m = lo; m <= hi; m++) {
      if (BLACK.has(m % 12)) { g.fillStyle = '#151311'; g.fillRect(GUTTER, yOf(m), W - GUTTER, rh); }
      if (m % 12 === 0) { g.fillStyle = '#3a352e'; g.fillRect(GUTTER, yOf(m) + rh - 1, W - GUTTER, 1); }
    }
    // selección
    if (sel) {
      g.fillStyle = 'rgba(47,158,110,0.22)';
      g.fillRect(xOf(sel[0]), 0, xOf(sel[1]) - xOf(sel[0]), height);
    }
    // notas
    for (const n of notes) {
      if (n.start + n.dur < t0 || n.start > t1) continue;
      const lh = n.hand ? n.hand === 'lh' : n.midi < split;
      const off = (hands === 'izq' && !lh) || (hands === 'der' && lh);
      const on = pos >= n.start && pos < n.start + n.dur;
      const x = xOf(n.start);
      const w = Math.max(2, xOf(n.start + n.dur) - x - 1);
      const base = lh ? [111, 168, 220] : [226, 185, 106];
      const a = off ? 0.18 : on ? 1 : 0.55 + 0.4 * Math.min(1, n.amp ?? 0.6);
      g.fillStyle = `rgba(${base[0]},${base[1]},${base[2]},${a})`;
      g.fillRect(x, yOf(n.midi) + 0.5, w, Math.max(2, rh - 1));
      if (on && !off) { g.strokeStyle = '#fff6df'; g.lineWidth = 1.5; g.strokeRect(x, yOf(n.midi) + 0.5, w, Math.max(2, rh - 1)); }
    }
    // teclado a la izquierda
    for (let m = lo; m <= hi; m++) {
      g.fillStyle = BLACK.has(m % 12) ? '#2b2824' : '#e9e3d6';
      g.fillRect(0, yOf(m), GUTTER - 2, Math.max(1, rh - 0.5));
      if (m % 12 === 0 && rh >= 6) { g.fillStyle = '#5b5447'; g.font = `${Math.min(10, rh + 2)}px Inter, sans-serif`; g.fillText(cLabel ? cLabel(m) : `C${Math.floor(m / 12) - 1}`, 2, yOf(m) + rh - 1); }
    }
    // cursor
    if (pos >= t0 && pos <= t1) { g.fillStyle = '#f2b544'; g.fillRect(xOf(pos) - 1, 0, 2, height); }
  }, [notes, t0, t1, pos, split, hands, sel, height, lo, hi, span, cLabel]);

  const timeAt = (e: React.PointerEvent) => {
    const r = ref.current!.getBoundingClientRect();
    return t0 + Math.max(0, Math.min(1, (e.clientX - r.left - GUTTER) / Math.max(1, r.width - GUTTER))) * span;
  };
  return (
    <canvas ref={ref} className="note-roll" style={{ height }} role="img" aria-label={`Rollo de notas: ${notes.filter((n) => n.start < t1 && n.start + n.dur > t0).length} notas a la vista. Las de la mano izquierda en azul y las de la derecha en dorado.`}
      onPointerDown={(e) => { drag.current = { x: e.clientX, t: timeAt(e), moved: false }; }}
      onPointerMove={(e) => {
        const d = drag.current;
        if (!d || !onSelect) return;
        if (!d.moved && Math.abs(e.clientX - d.x) < 6) return;
        if (!d.moved) { d.moved = true; try { e.currentTarget.setPointerCapture(e.pointerId); } catch { /* sin captura */ } }
        const t = timeAt(e);
        onSelect([Math.min(d.t, t), Math.max(d.t, t)]);
      }}
      onPointerUp={(e) => { const d = drag.current; drag.current = null; if (d && !d.moved) onSeek?.(timeAt(e)); }}
      onPointerCancel={() => { drag.current = null; }} />
  );
}
