import { describe, expect, it } from 'vitest';
import { PHRASES50 } from './phrases50';
import { SEQ, buildDrill } from '../learn/courseDrill';

const RANGES = [{ lo: 47, hi: 70 }, { lo: 52, hi: 75 }, { lo: 50, hi: 76 }];

describe('50 frases ii–V–I', () => {
  it('hay 10 por estilo y los ids son únicos', () => {
    expect(PHRASES50.length).toBe(50);
    expect(new Set(PHRASES50.map((p) => p.id)).size).toBe(50);
    for (const c of ['diatonico', 'aproximacion', 'bebop', 'sustituciones', 'ultramoderno']) expect(PHRASES50.filter((p) => p.cat === c).length).toBe(10);
  });
  it('cada frase se construye en las 12 tonalidades y registros, sin notas superpuestas y dentro de la forma', () => {
    for (const p of PHRASES50) {
      for (const r of RANGES) {
        const b = buildDrill({ key: 'C', chart: p.chart, notes: p.notes, sequence: SEQ.up1 }, 0, r);
        expect(b.notes.length).toBe(p.notes.length * 12);
        for (let i = 1; i < b.notes.length; i++) expect(b.notes[i].start, p.id).toBeGreaterThanOrEqual(b.notes[i - 1].start + b.notes[i - 1].dur - 2e-3);
        for (const n of b.notes) expect(n.start + n.dur, p.id).toBeLessThanOrEqual(b.totalBeats + 1e-6);
        // registro: cada tonalidad queda en la mejor octava posible (±2 semitonos por mantener la continuidad)
        const per = b.totalBeats / 12;
        for (let k = 0; k < 12; k++) {
          const ms = b.notes.filter((n) => n.start >= k * per - 1e-6 && n.start < (k + 1) * per - 1e-6).map((n) => n.midi);
          const outAt = (sh: number) => Math.max(0, r.lo - Math.min(...ms) - sh) + Math.max(0, Math.max(...ms) + sh - r.hi);
          const best = Math.min(...[-24, -12, 0, 12, 24].map(outAt));
          expect(outAt(0), `${p.id} tonalidad ${k}`).toBeLessThanOrEqual(best + 2);
        }
      }
    }
  });
});
