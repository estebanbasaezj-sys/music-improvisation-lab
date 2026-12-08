import { describe, expect, it } from 'vitest';
import { RAYMOND, RAYMOND_DRILLS } from './raymond';
import { buildDrill } from '../learn/courseDrill';

const RANGES = { tenor: { lo: 47, hi: 70 }, alto: { lo: 52, hi: 75 }, guitar: { lo: 50, hi: 76 }, piano: { lo: 58, hi: 82 } };

describe('clases de John Raymond', () => {
  it('ids únicos, videos de 11 caracteres y capítulos en orden', () => {
    const lessons = RAYMOND.flatMap((b) => b.lessons);
    expect(new Set(lessons.map((l) => l.id)).size).toBe(lessons.length);
    expect(new Set(lessons.map((l) => l.yt)).size).toBe(lessons.length);
    for (const l of lessons) {
      expect(l.yt).toMatch(/^[\w-]{11}$/);
      const ts = l.chapters.map((c) => c.t);
      expect(ts).toEqual([...ts].sort((a, b) => a - b));
      if (ts.length) expect(ts[ts.length - 1]).toBeLessThan(l.minutes * 60 + 60);
    }
  });

  for (const d of RAYMOND_DRILLS) {
    it(`${d.title}: se construye en todas las tonalidades y registros`, () => {
      for (const [name, r] of Object.entries(RANGES)) {
        for (let tr = 0; tr < 12; tr++) {
          const b = buildDrill(d, tr, r);
          expect(b.events.reduce((s, e) => s + e.beats, 0)).toBe(b.totalBeats);
          for (const e of b.events) expect(e.chord.quality).toBeTruthy();
          for (const n of b.notes) {
            expect(n.start + n.dur).toBeLessThanOrEqual(b.totalBeats + 1e-9);
            expect(n.midi, `${name} +${tr}`).toBeGreaterThanOrEqual(r.lo - 3);
            expect(n.midi, `${name} +${tr}`).toBeLessThanOrEqual(r.hi + 3);
          }
          for (let i = 1; i < b.notes.length; i++) expect(b.notes[i].start).toBeGreaterThanOrEqual(b.notes[i - 1].start + b.notes[i - 1].dur - 1e-9);
        }
      }
    });
  }
});
