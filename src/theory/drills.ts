// Rutinas de técnica: la misma escala o el mismo acorde tocados de varias formas (subir, bajar, por
// terceras, en grupos de 3 y 4, arpegios). Son los patrones clásicos para desarrollar el «músculo»:
// dedos, oído y memoria de las escalas antes de improvisar con ellas.
// Todo se calcula en la notación del instrumento (escrita para el saxo) y cabe en un registro cómodo.
import { Chord, chordPitches } from './chords';
import { Note, Pitch, midi } from './notes';
import { ScaleDef, scalePitches } from './scales';
import { InstrumentId } from './instruments';

export type DrillWay = 'sube' | 'baja' | 'subeBaja' | 'terceras' | 'grupos3' | 'grupos4';
export type ArpWay = 'sube' | 'subeBaja' | 'baja';

export const DRILL_WAYS: Record<DrillWay, { name: string; how: string; level: 1 | 2 | 3 }> = {
  sube: { name: 'subiendo', how: 'De la fundamental a la octava, nota a nota y parejo.', level: 1 },
  baja: { name: 'bajando', how: 'De la octava a la fundamental: la que más cuesta memorizar.', level: 1 },
  subeBaja: { name: 'sube y baja', how: 'Sube hasta la octava y vuelve sin repetir la nota de arriba.', level: 1 },
  terceras: { name: 'por terceras', how: 'Salta una nota y vuelve: 1-3, 2-4, 3-5… Es el puente entre escalas y acordes.', level: 2 },
  grupos3: { name: 'en grupos de 3', how: 'Tres notas y avanza un paso: 1-2-3, 2-3-4, 3-4-5…', level: 2 },
  grupos4: { name: 'en grupos de 4', how: 'Cuatro notas y avanza un paso: 1-2-3-4, 2-3-4-5… Muy usado en las líneas de jazz.', level: 3 },
};

export const ARP_WAYS: Record<ArpWay, { name: string; how: string }> = {
  sube: { name: 'arpegio subiendo', how: 'Las notas del acorde de abajo hacia arriba, hasta la octava.' },
  baja: { name: 'arpegio bajando', how: 'Desde la octava hacia la fundamental.' },
  subeBaja: { name: 'arpegio sube y baja', how: 'Sube por las notas del acorde y vuelve a la fundamental.' },
};

/** Formas disponibles según la dificultad (1 = básicas … 3 = todas). */
export const drillWaysFor = (diff: number): DrillWay[] => (Object.keys(DRILL_WAYS) as DrillWay[]).filter((w) => DRILL_WAYS[w].level <= diff);

/** Patrón de una escala desde `root` (alturas ascendentes de la escala, con la forma pedida). */
export function scaleDrill(root: Pitch, s: ScaleDef, way: DrillWay): Pitch[] {
  const one = scalePitches(root, s, 1, true); // 1 … 8
  const n = one.length - 1; // notas distintas por octava
  const two = scalePitches(root, s, 2, true);
  switch (way) {
    case 'sube': return one;
    case 'baja': return [...one].reverse();
    case 'subeBaja': return [...one, ...one.slice(0, -1).reverse()];
    case 'terceras': {
      const out: Pitch[] = [];
      for (let i = 0; i < n; i++) out.push(two[i], two[i + 2]);
      out.push(two[n]);
      return out;
    }
    case 'grupos3':
    case 'grupos4': {
      const g = way === 'grupos3' ? 3 : 4;
      const out: Pitch[] = [];
      for (let i = 0; i + g - 1 <= n; i++) out.push(...two.slice(i, i + g));
      if (midi(out[out.length - 1]) !== midi(two[n])) out.push(two[n]);
      return out;
    }
  }
}

/** Arpegio del acorde (con la octava de la fundamental arriba). */
export function arpDrill(c: Chord, octave: number, way: ArpWay): Pitch[] {
  const ps = chordPitches(c, octave);
  const top: Pitch = { ...ps[0], octave: ps[0].octave + 1 };
  // acordes con 9ª, 11ª o 13ª: el arpegio termina en la tensión (la octava de la fundamental quedaría debajo)
  const up = midi(ps[ps.length - 1]) > midi(top) ? ps : [...ps, top];
  if (way === 'sube') return up;
  if (way === 'baja') return [...up].reverse();
  return [...up, ...up.slice(0, -1).reverse()];
}

/** Registro cómodo para las rutinas, en la notación del instrumento. */
export function drillRange(i: InstrumentId): { lo: number; hi: number; prefer: number } {
  if (i === 'sax') return { lo: 60, hi: 86, prefer: 62 }; // escrito: Do4 – Re6, mejor desde Re4
  if (i === 'guitar') return { lo: 40, hi: 74, prefer: 45 }; // como suena: Mi2 – Re5
  return { lo: 55, hi: 84, prefer: 60 }; // piano: Sol3 – Do6, mejor desde Do4
}

/** Elige la octava de la fundamental para que todo el patrón quepa en el registro (lo más cerca de `prefer`). */
export function fitOctave(root: Note, make: (root: Pitch) => Pitch[], i: InstrumentId): Pitch[] {
  const { lo, hi, prefer } = drillRange(i);
  let best: Pitch[] | null = null;
  let bestScore = Infinity;
  for (let o = 2; o <= 6; o++) {
    const ps = make({ ...root, octave: o });
    const ms = ps.map(midi);
    const mn = Math.min(...ms);
    const mx = Math.max(...ms);
    const out = Math.max(0, lo - mn) + Math.max(0, mx - hi);
    const score = out * 100 + Math.abs(mn - prefer);
    if (score < bestScore) { bestScore = score; best = ps; }
  }
  return best!;
}
