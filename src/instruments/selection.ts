// Selección de un tramo de la partitura (arrastrando o nota a nota) para repetirlo en bucle.
// Funciones puras: se prueban en selection.test.ts.
import type { NoteEvent } from '../audio/engine';

/** Tramo en tiempos [desde, hasta). */
export type BeatRange = [number, number];

/** Grilla para ajustar la selección: semicorcheas si la línea las tiene, si no corcheas. */
export function selectionGrid(notes: { start: number; dur: number }[]): number {
  return notes.some((n) => n.dur < 0.5 - 1e-6 || Math.abs(n.start * 2 - Math.round(n.start * 2)) > 1e-6) ? 0.25 : 0.5;
}

/** Ajusta un arrastre (en cualquier sentido) a la grilla, dentro de [0, total] y con al menos una casilla. */
export function snapRange(a: number, b: number, grid: number, total: number): BeatRange {
  const lo = Math.max(0, Math.min(a, b));
  const hi = Math.min(total, Math.max(a, b));
  let s = Math.floor(lo / grid + 1e-9) * grid;
  let e = Math.ceil(hi / grid - 1e-9) * grid;
  if (e - s < grid) e = s + grid;
  if (e > total) { e = total; s = Math.max(0, Math.min(s, e - grid)); }
  return [round(s), round(e)];
}

/** Tramo que cubre por completo las notas i..j (en cualquier orden). */
export function rangeOfNotes(notes: { start: number; dur: number }[], i: number, j: number): BeatRange {
  const a = notes[Math.min(i, j)];
  const b = notes[Math.max(i, j)];
  return [round(a.start), round(b.start + b.dur)];
}

/** Índices de las notas que empiezan dentro del tramo. */
export function notesInRange(notes: { start: number }[], r: BeatRange): number[] {
  const out: number[] = [];
  notes.forEach((n, i) => { if (n.start >= r[0] - 1e-9 && n.start < r[1] - 1e-9) out.push(i); });
  return out;
}

/** Para tocar con la base el tramo se extiende a tiempos enteros (la base va por pulsos). */
export const wholeBeats = (r: BeatRange): BeatRange => {
  const s = Math.floor(r[0] + 1e-9);
  return [s, Math.max(s + 1, Math.ceil(r[1] - 1e-9))];
};

/** «c. 3, tiempo 2» para un instante en tiempos (compás de 4/4; primer compás = firstBar). */
export function beatLabel(beat: number, firstBar = 1): string {
  const bar = Math.floor(beat / 4 + 1e-9);
  const inBar = beat - bar * 4;
  const whole = Math.floor(inBar + 1e-9);
  const frac = inBar - whole;
  const sub = frac < 1e-6 ? '' : Math.abs(frac - 0.5) < 1e-6 ? ' y' : Math.abs(frac - 0.25) < 1e-6 ? ' e' : Math.abs(frac - 0.75) < 1e-6 ? ' a' : '+';
  return `c. ${bar + firstBar}, t. ${whole + 1}${sub}`;
}

/** Texto de un tramo: «c. 3, t. 2 → c. 4, t. 4» (el final es el último tiempo que toca el tramo). */
export function rangeLabel(r: BeatRange, firstBar = 1): string {
  const last = Math.max(Math.floor(r[0] + 1e-9), Math.ceil(r[1] - 1e-9) - 1);
  const bar = Math.floor(last / 4 + 1e-9);
  return `${beatLabel(r[0], firstBar)} → c. ${bar + firstBar}, t. ${last - bar * 4 + 1}`;
}

/** Posición en tiempos de un punto x dentro de una línea de la partitura con compases. */
export function beatAtX(x: number, line: { fromBar: number; bars: number; left: number; barW: number; beatW: number; pad: number }): number {
  const k = Math.max(0, Math.min(line.bars - 1, Math.floor((x - line.left) / line.barW)));
  const inBar = Math.max(0, Math.min(4, (x - line.left - k * line.barW - line.pad) / line.beatW));
  return (line.fromBar + k) * 4 + inBar;
}

const round = (x: number) => Math.round(x * 1e6) / 1e6;

/** Notas seguidas, una tras otra (con sus duraciones en tiempos, o de a un tiempo). */
export const seqEvents = (midis: number[], durations?: number[]): NoteEvent[] => {
  let t = 0;
  return midis.map((m, i) => { const d = durations?.[i] ?? 1; const e = { midi: m, start: t, dur: d * 0.95 }; t += d; return e; });
};

/** Notas i..j re-agendadas desde 0, y el largo de una vuelta (hasta donde empezaría la nota siguiente). */
export function loopSlice(events: NoteEvent[], i: number, j: number): { seq: NoteEvent[]; cycle: number } {
  const part = events.slice(i, j + 1);
  const t0 = part[0]?.start ?? 0;
  const last = part[part.length - 1];
  // sin nota siguiente, la vuelta deja el mismo espacio que hubo antes de la última nota
  const step = events[j + 1] ? events[j + 1].start - last.start : j > 0 ? last.start - events[j - 1].start : last.dur;
  return { seq: part.map((e) => ({ ...e, start: e.start - t0 })), cycle: Math.max(last.start - t0 + Math.max(step, last.dur), 0.25) };
}

