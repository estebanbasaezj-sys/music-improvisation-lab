// Reconocer el acorde que se está tocando en el teclado (MIDI) y comprobar si coincide con el pedido.
import { Chord, QUALITIES, chordSymbol } from './chords';
import { IV, Note, noteName, pc } from './notes';

const NOTE_OF: Note[] = [
  { letter: 0, acc: 0 }, { letter: 1, acc: -1 }, { letter: 1, acc: 0 }, { letter: 2, acc: -1 }, { letter: 2, acc: 0 }, { letter: 3, acc: 0 },
  { letter: 3, acc: 1 }, { letter: 4, acc: 0 }, { letter: 5, acc: -1 }, { letter: 5, acc: 0 }, { letter: 6, acc: -1 }, { letter: 6, acc: 0 },
];
export const pcName = (p: number) => noteName(NOTE_OF[((p % 12) + 12) % 12], true);

const semis = (g: string) => ((IV[g].semitones % 12) + 12) % 12;
// acordes que se reconocen, de más común a menos (en empate gana el más común)
const COMMON = ['maj', 'm', '7', 'maj7', 'm7', 'm7b5', 'dim', 'dim7', 'sus4', 'sus2', '6', 'm6', 'aug', 'mMaj7', '7sus4', '9', 'maj9', 'm9', '13', '7b9', '7#9'];
const CANDIDATES = COMMON.map((id) => QUALITIES.find((q) => q.id === id)!).filter(Boolean);

export interface ChordId {
  /** cifrado (con barra si el bajo no es la fundamental): «Am7», «C/E» */
  symbol: string;
  root: number;
  quality: string;
  bass: number;
  /** «posición fundamental», «1ª inversión»… */
  position: string;
  /** se omitió la 5ª (habitual en acordes de séptima) */
  no5?: boolean;
}

/** Qué acorde forman estas teclas (null si no es un acorde reconocible). */
export function identifyChord(midis: number[]): ChordId | null {
  if (midis.length < 2) return null;
  const sorted = [...midis].sort((a, b) => a - b);
  const bass = ((sorted[0] % 12) + 12) % 12;
  const set = new Set(sorted.map((m) => ((m % 12) + 12) % 12));
  if (set.size < 2) return null;
  let best: { score: number; root: number; q: (typeof CANDIDATES)[number]; no5: boolean } | null = null;
  CANDIDATES.forEach((q, rank) => {
    for (let root = 0; root < 12; root++) {
      const tones = q.degrees.map((g) => (root + semis(g)) % 12);
      const full = new Set(tones);
      const fifth = q.degrees.includes('5') ? (root + 7) % 12 : null;
      const sameAs = (s: Set<number>) => s.size === set.size && [...s].every((x) => set.has(x));
      let score = -1;
      let no5 = false;
      if (sameAs(full)) score = 3;
      else if (fifth !== null && full.size >= 4) {
        const w = new Set(full); w.delete(fifth);
        if (sameAs(w)) { score = 2.4; no5 = true; }
      }
      if (score < 0) continue;
      if (root === bass) score += 1;
      score -= rank * 0.02;
      if (!best || score > best.score) best = { score, root, q, no5 };
    }
  });
  if (!best) return null;
  const b = best as { score: number; root: number; q: (typeof CANDIDATES)[number]; no5: boolean };
  const sym = chordSymbol({ root: NOTE_OF[b.root], quality: b.q });
  const iv = (bass - b.root + 12) % 12;
  const thirdIv = b.q.degrees.find((g) => ['3', 'b3', '2', '4'].includes(g));
  const seventhIv = b.q.degrees.find((g) => ['7', 'b7', 'bb7', '6'].includes(g));
  const position = iv === 0 ? 'posición fundamental'
    : thirdIv && iv === semis(thirdIv) ? '1ª inversión'
    : iv === 7 || iv === 6 || iv === 8 ? '2ª inversión'
    : seventhIv && iv === semis(seventhIv) ? '3ª inversión' : 'con otro bajo';
  return { symbol: iv === 0 ? sym : `${sym}/${pcName(bass)}`, root: b.root, quality: b.q.id, bass, position, no5: b.no5 };
}

export interface MatchResult {
  ok: boolean;
  /** notas que faltan, ya nombradas: «la 7ª (B)» */
  missing: string[];
  /** clases de altura que sobran */
  extra: number[];
  /** clases de altura correctas que ya se tocan */
  hits: number[];
}

const DEGREE_WORD: Record<string, string> = { '1': 'la fundamental', '3': 'la 3ª', b3: 'la 3ª menor', '5': 'la 5ª', b5: 'la 5ª disminuida', '#5': 'la 5ª aumentada', '7': 'la 7ª', b7: 'la 7ª', bb7: 'la 7ª disminuida', '6': 'la 6ª', '2': 'la 2ª', '4': 'la 4ª', '9': 'la 9ª', b9: 'la 9ª menor', '#9': 'la 9ª aumentada', '13': 'la 13ª' };

/**
 * ¿Las teclas presionadas forman el acorde pedido?
 * - Tríadas: las tres notas. Séptimas: 3ª y 7ª siempre; la fundamental salvo `rootOptional`; la 5ª es opcional.
 * - Se aceptan las tensiones naturales (9ª, y 13ª en dominantes); otras notas cuentan como sobrantes.
 * - `bass`: si se pide una inversión concreta, la nota más grave debe ser esa.
 */
export function matchChord(midis: number[], target: Chord, opts: { rootOptional?: boolean; bass?: number } = {}): MatchResult {
  const held = new Set(midis.map((m) => ((m % 12) + 12) % 12));
  const r = pc(target.root);
  const degs = target.quality.degrees;
  const tone = (g: string) => (r + semis(g)) % 12;
  const isSeventh = degs.some((g) => ['7', 'b7', 'bb7'].includes(g)) || degs.length >= 4;
  const required = degs.filter((g) => {
    if (g === '1') return !opts.rootOptional;
    if (g === '5') return !isSeventh;
    if (['9', 'b9', '#9', '13'].includes(g)) return false;
    return true;
  });
  const allowed = new Set([...degs.map(tone), (r + 2) % 12]);
  if (target.quality.id === '7' || target.quality.id === '9' || target.quality.id === '13') allowed.add((r + 9) % 12);
  const missing = required.filter((g) => !held.has(tone(g))).map((g) => `${DEGREE_WORD[g] ?? g} (${pcName(tone(g))})`);
  const extra = [...held].filter((p) => !allowed.has(p));
  const hits = [...held].filter((p) => allowed.has(p));
  const lowest = midis.length ? ((Math.min(...midis) % 12) + 12) % 12 : null;
  const bassOk = opts.bass === undefined || lowest === opts.bass;
  if (!bassOk && lowest !== null) missing.push(`que la nota más grave sea ${pcName(opts.bass!)}`);
  return { ok: midis.length > 0 && !missing.length && !extra.length && bassOk, missing, extra, hits };
}
