// Acompañamiento de piano: qué notas toca cada mano en cada acorde (voicings con conducción de voces) y
// cómo se reparten en el tiempo según el patrón (bloques, balada, pop, negras, Charleston, bossa).
import { Chord, voiceLead, voicing } from './chords';
import { ChordEvent } from './progressions';
import { midi, pc } from './notes';
import type { PatternId } from '../content/piano';

export type VoicingStyle = 'pop' | 'shells' | 'rootless';
export type Hands = 'ambas' | 'izq' | 'der';
export interface PianoVoicing { lh: number[]; rh: number[] }
export interface PianoNote { beat: number; dur: number; midi: number; hand: 'lh' | 'rh'; /** intensidad 0–1 (acentos del compás) */ vel?: number }

/** Fundamental de la mano izquierda en Do2–Si2 (o una octava más arriba si queda muy grave). */
const lhRoot = (c: Chord) => { let m = 36 + pc(c.root); if (m < 40) m += 12; return m; };

/**
 * Voicings por acorde con el menor movimiento posible entre uno y otro. `bass`: bajo de cada acorde (clase de
 * altura) para los acordes con bajo, como G/B; null = la fundamental.
 */
export function pianoVoicings(evts: ChordEvent[], style: VoicingStyle, bass?: (number | null)[], rhCenter = 64, rhFirst?: number): PianoVoicing[] {
  const chords = evts.map((e) => e.chord);
  if (style === 'pop') {
    // la derecha en el registro del tema (toda la progresión junta, para no romper la conducción de voces)
    // `rhFirst`: nota más grave del primer acorde (fija la inversión con que empieza el tema)
    let start = rhFirst ?? 60;
    while (start > 62) start -= 12;
    let rh = voiceLead(chords, start).map((v) => v.map(midi));
    const mean = rh.flat().reduce((a, m) => a + m, 0) / Math.max(1, rh.flat().length);
    const k = rhFirst !== undefined && rh.length ? Math.round((rhFirst - rh[0][0]) / 12) : Math.round((rhCenter - mean) / 12);
    if (k) rh = rh.map((v) => v.map((m) => m + 12 * k));
    return chords.map((c, i) => {
      const b = bass?.[i];
      if (b === null || b === undefined) return { lh: [lhRoot(c)], rh: rh[i] };
      let m = 36 + b;
      if (m < 40) m += 12;
      return { lh: [m], rh: rh[i] };
    });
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

/** Escala de la tonalidad (mayor o menor natural) para las notas de paso del bajo. */
export function keyScale(keyPc: number, minor: boolean): number[] {
  return (minor ? [0, 2, 3, 5, 7, 8, 10] : [0, 2, 4, 5, 7, 9, 11]).map((x) => (x + keyPc) % 12);
}

/**
 * Nota de paso del bajo: desde `from` hacia la clase de altura `toPc`, la nota vecina del destino por el lado
 * de donde viene (dentro de la escala si se da). Si el destino está a un paso o es la misma nota, la 5ª.
 */
export function passingBass(from: number, toPc: number, scale?: number[]): number {
  const target = [from - 12, from, from + 12].map((o) => o - (((o % 12) + 12) % 12) + toPc).sort((a, b) => Math.abs(a - from) - Math.abs(b - from))[0];
  if (Math.abs(target - from) <= 2) return from + 7;
  const dir = target > from ? -1 : 1; // la nota de paso queda entre `from` y el destino
  for (let d = 1; d <= 2; d++) {
    const m = target + dir * d;
    if (!scale || scale.includes(((m % 12) + 12) % 12)) return m;
  }
  return target + dir;
}

/** Notas del patrón de acompañamiento para toda la progresión. `scale`: escala del tema (notas de paso). */
export function pianoPart(evts: ChordEvent[], voicings: PianoVoicing[], pattern: PatternId, hands: Hands = 'ambas', scale?: number[]): PianoNote[] {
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
    // patrones de balada pop: octava grave en la izquierda y nota de paso hacia el bajo siguiente
    const r = v.lh[0] ?? 48;
    const lo = r - 12 >= 31 ? r - 12 : r;
    const oct = [lo, lo + 12];
    const nextBass = voicings[i + 1]?.lh[0] ?? r;
    const walk = passingBass(lo, ((nextBass % 12) + 12) % 12, scale);
    const asc = [...v.rh].sort((a, b) => a - b);
    // (p, dur, notas, mano) dentro de cada compás de 4 tiempos, recortado al largo del acorde
    const each = (cycle: [number, number, number[], 'lh' | 'rh'][]) => {
      for (let c = 0; c < len; c += 4) for (const [p, d, ms, h] of cycle) if (c + p < len - 1e-9) add(at(c + p), Math.min(d, len - c - p), ms, h);
    };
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
      // derecha: el acorde en corcheas parejas; en los acordes de un compás, la 3ª sube a la 4ª un instante (sus4 → 3)
      const third = (pc(e.chord.root) + 4) % 12;
      const sus = e.chord.quality.id === 'maj' && len >= 4 ? v.rh.map((m) => (m % 12 === third ? m + 1 : m)) : v.rh;
      for (let p = 0; p < len - 1e-9; p += 0.5) add(at(p), 0.45, Math.abs(p - 2) < 1e-9 ? sus : v.rh, 'rh');
      // izquierda: octava larga; en los acordes de un compás, nota de paso al final
      add(at(0), len * 0.95, len >= 2 ? oct : [lo < 36 ? lo + 12 : lo], 'lh');
      if (len >= 4) add(at(3.5), 0.45, [walk], 'lh');
    } else if (pattern === 'negrasCrom') {
      // derecha: el acorde en negras; el último tiempo del compás, en dos corcheas
      for (let p = 0; p < len - 1e-9; p++) {
        const endOfBar = Math.abs(((beat + p) % 4) - 3) < 1e-9;
        if (endOfBar) { add(at(p), 0.45, v.rh, 'rh'); add(at(p + 0.5), 0.45, v.rh, 'rh'); } else add(at(p), 0.95, v.rh, 'rh');
      }
      const prev = evts[i - 1];
      if (len <= 1 && prev && pc(prev.chord.root) === pc(e.chord.root)) {
        // mismo acorde con otra nota (C → Cmaj7): el bajo ya va camino del acorde siguiente
        add(at(0), len * 0.95, [walk], 'lh');
      } else {
        add(at(0), len >= 4 ? 1.9 : len * 0.95, oct, 'lh');
        if (len >= 4) {
          // subida cromática hacia el bajo siguiente (La – La♯ – Si → Do)
          const T = ((nextBass % 12) + 12) % 12;
          let tgt = lo + 1;
          while (tgt % 12 !== T) tgt++;
          if (tgt - lo >= 4) { add(at(2), 0.95, [tgt - 3], 'lh'); add(at(3), 0.45, [tgt - 2], 'lh'); add(at(3.5), 0.45, [tgt - 1], 'lh'); }
          else add(at(3.5), 0.45, [walk], 'lh');
        }
      }
    } else if (pattern === 'balada8') {
      add(at(0), Math.min(len, 2) * 0.95, oct, 'lh');
      if (len >= 4) add(at(2), 1.4, [lo + 12], 'lh');
      if (len >= 2) add(at(len - 0.5), 0.45, [walk], 'lh');
      for (let p = 0; p < len - 1e-9; p += 0.5) add(at(p), 0.42, v.rh, 'rh');
    } else if (pattern === 'rebote') {
      // el bajo que rebota: fundamental (larga), fundamental en el «y» del 2, 5ª, 6ª y 5ª; golpes en 2 y 4
      const six = scale && !scale.includes((lo + 9) % 12) ? lo + 8 : lo + 9;
      each([[0, 1.4, [lo], 'lh'], [1.5, 0.45, [lo], 'lh'], [2, 0.9, [lo + 7], 'lh'], [3, 0.45, [six], 'lh'], [3.5, 0.45, [lo + 7], 'lh'],
        [1, 0.35, v.rh, 'rh'], [3, 0.35, v.rh, 'rh']]);
    } else if (pattern === 'arp332') {
      add(at(0), len * 0.95, oct, 'lh');
      const down = [...asc].reverse();
      const fig = [down[0], down[1], down[2] ?? down[1], down[0], down[1], down[2] ?? down[1], down[0], down[1]];
      for (let p = 0, k = 0; p < len - 1e-9; p += 0.5, k++) add(at(p), 0.45, [fig[k % 8]], 'rh');
    } else if (pattern === 'tresillos') {
      add(at(0), Math.min(len, 2) * 0.95, oct, 'lh');
      if (len >= 4) add(at(2), 1.9, [lo + 12], 'lh');
      const up = [asc[0], asc[1], asc[2] ?? asc[1], asc[0] + 12, asc[2] ?? asc[1], asc[1]];
      for (let k = 0; k < len * 3 - 1e-6; k++) add(at(k / 3), 0.3, [up[k % 6]], 'rh');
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
  if (PEDAL.has(pattern)) pedal(out, evts, ARPEGGIO.has(pattern));
  accent(out, pattern);
  return out;
}

/** Patrones que se tocan con pedal (las notas se unen hasta el cambio de acorde). */
const PEDAL = new Set<PatternId>(['bloques', 'balada', 'gospel', 'negrasCrom', 'balada8', 'arp332', 'tresillos']);
/** Patrones en que la derecha despliega el acorde nota a nota. */
const ARPEGGIO = new Set<PatternId>(['balada', 'arp332', 'tresillos']);

/**
 * Pedal de resonancia: cada nota suena hasta el cambio de acorde. En los arpegios, hasta que se repite esa
 * misma tecla; en los acordes repetidos y en la izquierda, hasta la nota siguiente de esa mano (legato).
 */
function pedal(notes: PianoNote[], evts: ChordEvent[], arpeggio: boolean) {
  const ends: number[] = [];
  evts.reduce((a, e) => { ends.push(a + e.beats); return a + e.beats; }, 0);
  for (const n of notes) {
    const chordEnd = ends.find((x) => x > n.beat + 1e-9) ?? n.beat + n.dur;
    const later = notes.filter((o) => o.hand === n.hand && o.beat > n.beat + 1e-9 && (!(arpeggio && n.hand === 'rh') || o.midi === n.midi));
    const end = Math.min(chordEnd, ...later.map((o) => o.beat));
    n.dur = Math.max(n.dur, end - n.beat - 0.03);
  }
}

/** Acentos: el 1 del compás fuerte, el 3 algo menos, los contratiempos suaves; la izquierda un poco más presente. */
function accent(notes: PianoNote[], pattern: PatternId) {
  notes.forEach((n, k) => {
    const x = ((n.beat % 4) + 4) % 4;
    const is = (y: number) => Math.abs(x - y) < 1e-6;
    let v = is(0) ? 0.8 : is(2) ? 0.7 : Math.abs(x - Math.round(x)) < 1e-6 ? 0.62 : 0.52;
    if (pattern === 'arp332' && n.hand === 'rh') v = is(0) || is(1.5) || is(3) ? 0.8 : 0.55; // se oye el 3 + 3 + 2
    if (pattern === 'rebote' && n.hand === 'rh') v = 0.58;
    if (n.hand === 'lh') v = Math.min(1, v + 0.06);
    // pequeña variación, siempre la misma para la misma nota (suena menos mecánico)
    const wobble = (((k * 9301 + 49297) % 233280) / 233280 - 0.5) * 0.08;
    n.vel = Math.max(0.3, Math.min(1, v + wobble));
  });
}

/** Notas que el alumno debe presionar para cada acorde, según la mano elegida. */
export function targetNotes(v: PianoVoicing, hands: Hands): number[] {
  if (hands === 'izq') return v.lh;
  if (hands === 'der') return v.rh.length ? v.rh : v.lh;
  return [...v.lh, ...v.rh];
}
