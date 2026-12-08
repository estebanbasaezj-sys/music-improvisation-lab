// Convierte un ejercicio del curso (cifrado + notas en grados) en acordes y notas MIDI para SoloPlayer.
// Un ejercicio puede recorrer varias tonalidades (círculo de dominantes, bajando por tonos…): el patrón se
// transpone a cada una y se elige la octava que mantiene la línea en el registro del instrumento sin saltos.
import { IV } from '../theory/notes';
import { ChordEvent, parseChart } from '../theory/progressions';
import { LineNote } from '../theory/line';
import { PlayerPhrase } from '../components/SoloPlayer';

export type PN = [degree: string, octave: number, start: number, dur: number];

export interface DrillSpec {
  /** tonalidad de referencia de las notas y del cifrado */
  key: string;
  /** cifrado de una vuelta en la tonalidad de referencia, p. ej. "C7 | C7 | C7 | C7" */
  chart: string;
  /** grados respecto a `key` (octava 0 = la de la tónica) */
  notes: PN[];
  /** notas al final de cada vuelta que ya pertenecen a la tonalidad SIGUIENTE (anacrusa) */
  lead?: PN[];
  /** recorrido de tonalidades, en semitonos desde `key` */
  sequence?: number[];
  /** textos de las frases (sin recorrido): una por tramo */
  phrases?: PlayerPhrase[];
}

export const SEQ = {
  /** círculo de cuartas: C F B♭ E♭ A♭ D♭ G♭ B E A D G */
  cycle: [0, 5, 10, 3, 8, 1, 6, 11, 4, 9, 2, 7],
  /** ii–V–I bajando por tonos y, a mitad de camino, medio tono arriba (lección 2, chart 4) */
  down2: [0, 10, 8, 6, 4, 2, 1, 11, 9, 7, 5, 3],
  /** por semitonos hacia arriba, como en los libros «en 12 tonalidades» */
  up1: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11],
};

const FLAT = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'Gb', 'G', 'Ab', 'A', 'Bb', 'B'];
const PC: Record<string, number> = { C: 0, 'C#': 1, Db: 1, D: 2, 'D#': 3, Eb: 3, E: 4, F: 5, 'F#': 6, Gb: 6, G: 7, 'G#': 8, Ab: 8, A: 9, 'A#': 10, Bb: 10, B: 11, Cb: 11 };
export const pcOf = (n: string) => PC[n];
export const keyName = (pc: number) => FLAT[((pc % 12) + 12) % 12];

/** Transpone un cifrado («Dm7 | G7 | Cmaj7») por semitonos, con nombres en bemoles. */
export function transposeChart(chart: string, semis: number): string {
  if (!semis) return chart;
  return chart.replace(/(^|[\s|/])([A-G][b#]?)/g, (_, pre: string, root: string) => pre + keyName(PC[root] + semis));
}

const semis = (deg: string) => {
  const iv = IV[deg];
  if (!iv) throw new Error(`Grado desconocido: ${deg}`);
  return iv.semitones;
};
const barsOf = (chart: string) => chart.split('|').map((b) => b.trim()).filter(Boolean).length;

export interface BuiltDrill { events: ChordEvent[]; notes: LineNote[]; phrases: PlayerPhrase[]; totalBeats: number; keys: string[] }

/**
 * @param transpose semitonos extra elegidos por el alumno (tonalidad de partida)
 * @param range registro de concierto del instrumento
 * @param keysLimit cuántas tonalidades del recorrido usar
 */
export function buildDrill(d: DrillSpec, transpose = 0, range = { lo: 55, hi: 82 }, keysLimit?: number): BuiltDrill {
  const seq = (d.sequence ?? [0]).slice(0, keysLimit ?? undefined);
  const base = (((PC[d.key] + transpose) % 12) + 12) % 12;
  const block = barsOf(d.chart) * 4;
  const pickup = d.lead && d.sequence ? 4 : 0;
  const center = (range.lo + range.hi) / 2;
  const notes: LineNote[] = [];
  const phrases: PlayerPhrase[] = [];
  let chart = '';
  let prevLast: number | null = null;
  const keys: string[] = [];

  // octava de la tónica para un grupo de notas: dentro del registro y cerca de la nota anterior
  const fit = (pc: number, group: PN[]) => {
    let best = 0; let bestScore = Infinity;
    for (let o = -1; o <= 8; o++) {
      const root = pc + 12 * (o + 1);
      const ms = group.map(([g, oc]) => root + semis(g) + 12 * oc);
      if (!ms.length) return root;
      const lo = Math.min(...ms); const hi = Math.max(...ms);
      const out = Math.max(0, range.lo - lo) + Math.max(0, hi - range.hi);
      const lead = prevLast === null ? Math.abs((lo + hi) / 2 - center) * 0.3 : Math.abs(ms[0] - prevLast);
      const score = out * 10 + lead;
      if (score < bestScore) { bestScore = score; best = root; }
    }
    return best;
  };
  const place = (root: number, group: PN[], offset: number) => {
    for (const [g, o, s, du] of group) notes.push({ midi: root + semis(g) + 12 * o, start: offset + s, dur: du });
    if (group.length) prevLast = notes[notes.length - 1].midi;
  };

  if (pickup) {
    // compás de anacrusa sobre el acorde que precede a la primera tonalidad (el V7 de la primera, en el círculo)
    const firstPc = (base + seq[0]) % 12;
    const prevChord = d.chart.split('|')[0].trim().replace(/^[A-G][b#]?/, '');
    chart += `${keyName(firstPc + 7)}${prevChord} | `;
    const lead = d.lead!.map(([g, o, s, du]) => [g, o, s - (block - 4), du] as PN);
    place(fit(firstPc, lead), lead, 0);
  }
  seq.forEach((off, i) => {
    const pc = (base + off) % 12;
    keys.push(keyName(pc));
    const at = pickup + i * block;
    chart += transposeChart(d.chart, pc - PC[d.key]) + ' | ';
    place(fit(pc, d.notes), d.notes, at);
    const next = seq[i + 1];
    if (d.lead && next !== undefined) place(fit((base + next) % 12, d.lead), d.lead, at);
    if (d.sequence) phrases.push({ start: at, end: at + block, title: `${i + 1}. ${keyName(pc)}`, text: `Tonalidad ${i + 1} de ${seq.length}: ${keyName(pc)}.` });
  });
  if (!d.sequence && d.phrases) {
    for (const p of d.phrases) phrases.push({ ...p, start: p.start + pickup, end: p.end + pickup });
  }
  notes.sort((a, b) => a.start - b.start);
  const events = parseChart(chart);
  const totalBeats = pickup + seq.length * block;
  return { events, notes, phrases, totalBeats, keys };
}
