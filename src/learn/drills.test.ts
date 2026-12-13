import { describe, expect, it, vi } from 'vitest';
vi.mock('../audio/engine', () => ({ Tone: {}, ensureAudio: async () => undefined, triggerNotes: () => undefined }));
import { UNITS } from './curriculum';
import { GenCtx, generateItem, isPlaySpec, ItemSpec } from './items';
import { buildItems } from './LessonRunner';
import { arpDrill, drillRange, scaleDrill } from '../theory/drills';
import { scaleById } from '../theory/scales';
import { parseChord } from '../theory/chords';
import { midi, noteName, parsePitch } from '../theory/notes';
import { SAX_TRANSPOSITION } from '../theory/instruments';

const names = (ps: ReturnType<typeof scaleDrill>) => ps.map((p) => `${noteName(p)}${p.octave}`).join(' ');

describe('rutinas de técnica', () => {
  const C4 = parsePitch('C4');
  const major = scaleById('major');
  it('formas de la escala mayor', () => {
    expect(names(scaleDrill(C4, major, 'sube'))).toBe('C4 D4 E4 F4 G4 A4 B4 C5');
    expect(names(scaleDrill(C4, major, 'baja'))).toBe('C5 B4 A4 G4 F4 E4 D4 C4');
    expect(names(scaleDrill(C4, major, 'subeBaja'))).toBe('C4 D4 E4 F4 G4 A4 B4 C5 B4 A4 G4 F4 E4 D4 C4');
    expect(names(scaleDrill(C4, major, 'terceras'))).toBe('C4 E4 D4 F4 E4 G4 F4 A4 G4 B4 A4 C5 B4 D5 C5');
    expect(names(scaleDrill(C4, major, 'grupos3'))).toBe('C4 D4 E4 D4 E4 F4 E4 F4 G4 F4 G4 A4 G4 A4 B4 A4 B4 C5');
    expect(names(scaleDrill(C4, major, 'grupos4')).startsWith('C4 D4 E4 F4 D4 E4 F4 G4')).toBe(true);
    expect(names(scaleDrill(C4, major, 'grupos4')).endsWith('G4 A4 B4 C5')).toBe(true);
  });
  it('pentatónica y blues (escalas de 5 y 6 notas)', () => {
    expect(names(scaleDrill(parsePitch('A3'), scaleById('pentMinor'), 'sube'))).toBe('A3 C4 D4 E4 G4 A4');
    expect(names(scaleDrill(parsePitch('A3'), scaleById('blues'), 'sube'))).toBe('A3 C4 D4 Eb4 E4 G4 A4');
    expect(names(scaleDrill(parsePitch('A3'), scaleById('pentMinor'), 'terceras'))).toBe('A3 D4 C4 E4 D4 G4 E4 A4 G4 C5 A4');
  });
  it('arpegios', () => {
    expect(names(arpDrill(parseChord('G7'), 4, 'sube'))).toBe('G4 B4 D5 F5 G5');
    expect(names(arpDrill(parseChord('Am'), 4, 'subeBaja'))).toBe('A4 C5 E5 A5 E5 C5 A4');
  });
  it('cada rutina de cada unidad cabe en el registro del instrumento', () => {
    for (const instrument of ['sax', 'guitar', 'piano'] as const) {
      const { lo, hi } = drillRange(instrument);
      for (const sax of ['tenor', 'alto'] as const) {
        for (const u of UNITS) for (const spec of u.items) {
          if (spec.t !== 'play-scale' && spec.t !== 'play-arp') continue;
          for (let seed = 1; seed < 40; seed++) {
            const it = generateItem(spec, { instrument, sax, solfeo: false, seed, diff: 3 });
            expect(it.answer.type).toBe('mic-seq');
            const shift = instrument === 'sax' ? SAX_TRANSPOSITION[sax].iv.semitones : 0;
            const written = (it.answer as { midis: number[] }).midis.map((m) => m + shift);
            expect(Math.min(...written), `${u.id} ${it.prompt}`).toBeGreaterThanOrEqual(lo);
            expect(Math.max(...written), `${u.id} ${it.prompt}`).toBeLessThanOrEqual(hi);
          }
        }
      }
    }
  });
  it('la dificultad elige las formas (aprende: subir/bajar; desafío: también grupos)', () => {
    const spec: ItemSpec = { t: 'play-scale', scales: ['major'], keys: ['C'] };
    const easy = new Set(Array.from({ length: 60 }, (_, s) => generateItem(spec, { instrument: 'piano', sax: 'tenor', solfeo: false, seed: s, diff: 1 }).prompt));
    expect([...easy].every((p) => /subiendo|bajando|sube y baja/.test(p))).toBe(true);
    const hard = new Set(Array.from({ length: 80 }, (_, s) => generateItem(spec, { instrument: 'piano', sax: 'tenor', solfeo: false, seed: s, diff: 3 }).prompt));
    expect([...hard].some((p) => /grupos de 4/.test(p))).toBe(true);
    expect(midi(parsePitch('C4'))).toBe(60);
  });
});

describe('barra teoría ↔ práctica', () => {
  const ctx: GenCtx = { instrument: 'sax', sax: 'tenor', solfeo: false, seed: 7, diff: 2 };
  const unit = UNITS.find((u) => u.id === 's2-pent')!;
  const playCount = (bias: number) => buildItems(unit.items, 10, ctx, false, bias).filter((i) => isPlaySpec(i.spec)).length;
  it('reparte los ejercicios para tocar según la barra', () => {
    expect(playCount(0)).toBe(0);
    expect(playCount(50)).toBe(5);
    expect(playCount(75)).toBe(8);
    expect(playCount(100)).toBe(10);
    expect(buildItems(unit.items, 10, ctx, false, 50)).toHaveLength(10);
  });
  it('sin micrófono no hay ejercicios para tocar, aunque la barra pida práctica', () => {
    expect(buildItems(unit.items, 10, ctx, true, 100).filter((i) => isPlaySpec(i.spec))).toHaveLength(0);
  });
  it('las unidades básicas de escalas, acordes, modos y blues tienen práctica para tocar', () => {
    for (const id of ['s1-major', 's1-triads', 's1-blues', 's2-pent', 's2-blues', 's2-sevenths', 's3-iivi', 's3-modes']) {
      expect(UNITS.find((u) => u.id === id)!.items.some(isPlaySpec), id).toBe(true);
    }
  });
});

import { CONCEPT_NAME, conceptsAsked } from './concepts';
import { unitsFor } from './curriculum';
describe('enseñar antes de preguntar', () => {
  it('ningún ejercicio pregunta algo que el Camino no explicó antes (o en la misma unidad)', () => {
    const gaps: string[] = [];
    for (const inst of ['sax', 'guitar', 'piano'] as const) {
      const taught = new Set<string>();
      for (const u of unitsFor(inst)) {
        (u.teaches ?? []).forEach((c) => taught.add(c));
        for (const spec of u.items) for (const c of conceptsAsked(spec)) if (!taught.has(c)) gaps.push(`${inst} · ${u.id}: ${spec.t}${spec.t === 'quiz' ? ':' + spec.kind : ''} pide ${CONCEPT_NAME[c]}`);
      }
    }
    expect([...new Set(gaps)]).toEqual([]);
  });
});
