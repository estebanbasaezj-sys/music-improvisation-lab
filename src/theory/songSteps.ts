// «Modo espera» de un tema transcrito: las notas se agrupan en pasos (las que empiezan juntas forman un
// acorde) y se avanza cuando el alumno toca las del paso actual en su teclado.

export interface StepNote { midi: number; start: number; dur: number; amp?: number }
export interface SongStep { t: number; midis: number[] }
export type HandPick = 'ambas' | 'izq' | 'der';

export const inHand = (m: number, hands: HandPick, split: number) => hands === 'ambas' || (hands === 'izq' ? m < split : m >= split);

/** Agrupa en pasos las notas que empiezan a menos de `tol` segundos unas de otras (dentro del tramo). */
export function songSteps(notes: StepNote[], opts: { hands?: HandPick; split?: number; from?: number; to?: number; tol?: number } = {}): SongStep[] {
  const { hands = 'ambas', split = 60, from = -Infinity, to = Infinity, tol = 0.07 } = opts;
  const ns = notes.filter((n) => n.start >= from - 1e-6 && n.start < to && inHand(n.midi, hands, split)).sort((a, b) => a.start - b.start);
  const out: SongStep[] = [];
  for (const n of ns) {
    const last = out[out.length - 1];
    if (last && n.start - last.t < tol) { if (!last.midis.includes(n.midi)) last.midis.push(n.midi); continue; }
    out.push({ t: n.start, midis: [n.midi] });
  }
  out.forEach((s) => s.midis.sort((a, b) => a - b));
  return out;
}

/** ¿Las teclas presionadas contienen todas las notas del paso? (se compara por nota, en cualquier octava) */
export function stepDone(step: SongStep, held: number[]): boolean {
  const h = new Set(held.map((m) => ((m % 12) + 12) % 12));
  return step.midis.every((m) => h.has(((m % 12) + 12) % 12));
}

/** Notas que suenan en el instante t. */
export const soundingAt = <T extends StepNote>(notes: T[], t: number) => notes.filter((n) => t >= n.start && t < n.start + Math.max(0.12, n.dur));
