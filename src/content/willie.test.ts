import { describe, expect, it } from 'vitest';
import { COURSE as WILLIE, TRACKS } from './willie';
import { OTHER_COURSES } from './otherCourses';
const COURSE = [...WILLIE, ...OTHER_COURSES.lessons];
import { SEQ, buildDrill, transposeChart } from '../learn/courseDrill';

const RANGES = { tenor: { lo: 47, hi: 70 }, alto: { lo: 52, hi: 75 }, guitar: { lo: 50, hi: 76 } };

describe('curso Jazz Everyone', () => {
  it('ids únicos y pistas conocidas', () => {
    const ids = COURSE.flatMap((l) => [l.id, ...l.drills.map((d) => d.id)]);
    expect(new Set(ids).size).toBe(ids.length);
    for (const l of COURSE) for (const d of l.drills) if (d.track) expect(TRACKS[d.track]).toBeTruthy();
  });

  it('capítulos en orden', () => {
    for (const l of COURSE) {
      const ts = l.chapters.map((c) => c.t);
      expect(ts).toEqual([...ts].sort((a, b) => a - b));
      if (ts.length) expect(ts[ts.length - 1]).toBeLessThan(l.minutes * 60 + 60);
    }
  });

  for (const l of COURSE) for (const d of l.drills) {
    it(`${l.id} · ${d.title}: se construye en todas las tonalidades y registros`, () => {
      for (const [name, r] of Object.entries(RANGES)) {
        for (let tr = 0; tr < 12; tr++) {
          const b = buildDrill(d, tr, r);
          expect(b.events.length).toBeGreaterThan(0);
          for (const e of b.events) expect(e.chord.quality).toBeTruthy();
          // la forma cubre todas las notas
          const beats = b.events.reduce((s, e) => s + e.beats, 0);
          expect(beats).toBe(b.totalBeats);
          for (const n of b.notes) {
            expect(n.start + n.dur).toBeLessThanOrEqual(b.totalBeats + 1e-9);
            expect(n.midi, `${name} +${tr}`).toBeGreaterThanOrEqual(r.lo - 3);
            expect(n.midi, `${name} +${tr}`).toBeLessThanOrEqual(r.hi + 3);
          }
          // sin notas superpuestas (línea melódica)
          for (let i = 1; i < b.notes.length; i++) expect(b.notes[i].start).toBeGreaterThanOrEqual(b.notes[i - 1].start + b.notes[i - 1].dur - 1e-9);
        }
      }
    });
  }

  it('transpone cifrados con bemoles', () => {
    expect(transposeChart('Dm7 | G7 | Cmaj7', 10)).toBe('Cm7 | F7 | Bbmaj7');
    expect(SEQ.cycle.length).toBe(12);
    expect(new Set(SEQ.down2.map((x) => x % 12)).size).toBe(12);
  });
});
