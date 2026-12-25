// Acompañamiento de piano: qué notas toca cada mano en cada acorde (voicings con conducción de voces) y
// cómo se reparten en el tiempo según el patrón (bloques, balada, pop, negras, Charleston, bossa).
import { Chord, voiceLead, voicing } from './chords';
import { ChordEvent } from './progressions';
import { midi, pc } from './notes';
import type { PatternId } from '../content/piano';

export type VoicingStyle = 'pop' | 'shells' | 'rootless';
export type Hands = 'ambas' | 'izq' | 'der';
export interface PianoVoicing { lh: number[]; rh: number[] }
export interface PianoNote { beat: number; dur: number; midi: number; hand: 'lh' | 'rh' }

/** Fundamental de la mano izquierda en Do2–Si2 (o una octava más arriba si queda muy grave). */
const lhRoot = (c: Chord) => { let m = 36 + pc(c.root); if (m < 40) m += 12; return m; };

/** Voicings por acorde con el menor movimiento posible entre uno y otro. */
export function pianoVoicings(evts: ChordEvent[], style: VoicingStyle): PianoVoicing[] {
  const chords = evts.map((e) => e.chord);
  if (style === 'pop') {
    const rh = voiceLead(chords, 60).map((v) => v.map(midi));
    return chords.map((c, i) => ({ lh: [lhRoot(c)], rh: rh[i] }));
  }
  // jazz: el voicing va en la mano izquierda (el bajista toca la fundamental); se alterna entre las dos
  // formas (1-3-7 / 1-7-3 o A / B) para mover las manos lo mínimo
  const out: PianoVoicing[] = [];
  let prev: number[] | null = null;
  for (const c of chords) {
    const opts = (style === 'shells' ? (['shell137', 'shell173'] as const) : (['rootlessA', 'rootlessB'] as const))
      .map((t) => voicing(c, t, style === 'shells' ? 52 : 50).map(midi))
      .flatMap((v) => [v, v.map((m) => m + 12), v.map((m) => m - 12)])
      .filter((v) => v[0] >= 38 && v[v.length - 1] <= 67);
    let best = opts[0];
    let score = Infinity;
    for (const v of opts) {
      const s = prev ? v.reduce((acc, m, k) => acc + Math.abs(m - (prev![k] ?? prev![prev!.length - 1])), 0) : Math.abs(v[0] - 48);
      if (s < score) { score = s; best = v; }
    }
    out.push({ lh: best, rh: [] });
    prev = best;
  }
  return out;
}

/** Notas del patrón de acompañamiento para toda la progresión. */
export function pianoPart(evts: ChordEvent[], voicings: PianoVoicing[], pattern: PatternId, hands: Hands = 'ambas'): PianoNote[] {
  const out: PianoNote[] = [];
  const useL = hands !== 'der';
  const useR = hands !== 'izq';
  let beat = 0;
  const add = (b: number, dur: number, ms: number[], hand: 'lh' | 'rh') => {
    if ((hand === 'lh' && !useL) || (hand === 'rh' && !useR)) return;
    ms.forEach((m) => out.push({ beat: b, dur, midi: m, hand }));
  };
  evts.forEach((e, i) => {
    const v = voicings[i];
    const len = e.beats;
    const at = (p: number) => beat + p;
    if (pattern === 'bloques') {
      add(at(0), len * 0.95, v.lh, 'lh');
      for (let p = 0; p < len; p += 2) add(at(p), Math.min(2, len - p) * 0.92, v.rh, 'rh');
    } else if (pattern === 'balada') {
      const fifth = v.lh[0] + 7;
      add(at(0), Math.min(len, 2) * 0.95, v.lh, 'lh');
      if (len >= 4) add(at(2), 1.9, [fifth], 'lh');
      const up = [...v.rh, (v.rh[0] ?? 60) + 12];
      const seq = [...up, ...up.slice(1, -1).reverse()];
      for (let p = 0, k = 0; p < len; p += 0.5, k++) add(at(p), 0.9, [seq[k % seq.length]], 'rh');
    } else if (pattern === 'gospel') {
      // octavas en la izquierda y un bajo que camina hacia la fundamental del acorde siguiente
      const r = v.lh[0] ?? 48;
      const lo = r - 12 >= 31 ? r - 12 : r;
      const oct = [lo, lo + 12];
      const nextRoot = evts[i + 1] ? pc(evts[i + 1].chord.root) : pc(e.chord.root);
      const walk = (() => {
        if (nextRoot === lo % 12) return lo + 7;
        // la fundamental siguiente más cercana y una nota de paso hacia ella (por grado o cromática)
        const cand = [lo - 12, lo, lo + 12].map((o) => o - (o % 12) + nextRoot).sort((a, b) => Math.abs(a - lo) - Math.abs(b - lo))[0];
        const gap = Math.abs(cand - lo);
        const step = gap >= 4 ? 2 : 1;
        return cand >= lo ? cand - step : cand + step;
      })();
      // sus4 → 3 en los acordes mayores: la 3ª sube medio tono (un tono si es 3ª menor no se toca)
      const third = (pc(e.chord.root) + 4) % 12;
      const sus = e.chord.quality.id === 'maj' ? v.rh.map((m) => (m % 12 === third ? m + 1 : m)) : v.rh;
      if (len >= 4) {
        add(at(0), 1.4, oct, 'lh'); add(at(1.5), 0.45, [lo + 12], 'lh'); add(at(2), 0.9, [lo + 7], 'lh'); add(at(3), 0.45, [lo + 12], 'lh'); add(at(3.5), 0.45, [walk], 'lh');
        add(at(0), 1.4, v.rh, 'rh'); add(at(1.5), 0.45, v.rh, 'rh'); add(at(2), 0.45, sus, 'rh'); add(at(2.5), 0.45, v.rh, 'rh'); add(at(3), 0.45, v.rh, 'rh'); add(at(3.5), 0.45, v.rh, 'rh');
      } else if (len >= 2) {
        add(at(0), 0.95, oct, 'lh'); add(at(1), 0.45, [lo + 12], 'lh'); add(at(len - 0.5), 0.45, [walk], 'lh');
        add(at(0), 0.9, sus, 'rh'); add(at(0.5), 0.45, v.rh, 'rh'); add(at(1), 0.45, v.rh, 'rh'); add(at(1.5), 0.45, v.rh, 'rh');
        if (len >= 3) add(at(2), 0.9, v.rh, 'rh');
      } else {
        add(at(0), len * 0.95, oct, 'lh'); add(at(0), len * 0.9, v.rh, 'rh');
      }
    } else if (pattern === 'pop8') {
      for (let p = 0; p < len; p += 2) add(at(p), Math.min(2, len - p) * 0.9, v.lh, 'lh');
      for (let p = 0; p < len; p += 0.5) add(at(p), 0.4, v.rh, 'rh');
    } else if (pattern === 'negras') {
      // el voicing en los cuatro tiempos (la derecha queda libre para la melodía)
      for (let p = 0; p < len; p++) add(at(p), 0.7, v.lh.length ? v.lh : v.rh, v.lh.length ? 'lh' : 'rh');
    } else if (pattern === 'charleston') {
      const notes = v.lh.length ? v.lh : v.rh;
      const hand = v.lh.length ? 'lh' : 'rh';
      for (let p = 0; p < len; p += 4) {
        add(at(p), Math.min(1.4, len - p), notes, hand);
        if (p + 1.5 < len) add(at(p + 1.5), 0.45, notes, hand);
      }
    } else if (pattern === 'bossa') {
      const notes = v.lh.length ? v.lh : v.rh;
      const hand = v.lh.length ? 'lh' : 'rh';
      const pat = e.bar % 2 === 0 ? [0, 1.5, 3] : [0.5, 2];
      pat.filter((p) => p < len).forEach((p) => add(at(p), 0.9, notes, hand));
    }
    beat += len;
  });
  return out;
}

/** Notas que el alumno debe presionar para cada acorde, según la mano elegida. */
export function targetNotes(v: PianoVoicing, hands: Hands): number[] {
  if (hands === 'izq') return v.lh;
  if (hands === 'der') return v.rh.length ? v.rh : v.lh;
  return [...v.lh, ...v.rh];
}
