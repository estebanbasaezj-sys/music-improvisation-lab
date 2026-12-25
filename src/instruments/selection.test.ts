import { describe, expect, it } from 'vitest';
import { beatAtX, beatLabel, loopSlice, notesInRange, rangeLabel, rangeOfNotes, selectionGrid, seqEvents, snapRange, wholeBeats } from './selection';
import { generateBacking } from '../audio/backing';
import { parseChart } from '../theory/progressions';
import { sliceEvents } from '../theory/section';

describe('selección en la partitura', () => {
  const line = [{ start: 0, dur: 1 }, { start: 1, dur: 0.5 }, { start: 1.5, dur: 0.5 }, { start: 2, dur: 2 }, { start: 4, dur: 1 }];
  it('ajusta el arrastre a la grilla, en cualquier sentido y dentro de la línea', () => {
    expect(selectionGrid(line)).toBe(0.5);
    expect(selectionGrid([...line, { start: 5.25, dur: 0.25 }])).toBe(0.25);
    expect(snapRange(1.2, 2.7, 0.5, 8)).toEqual([1, 3]);
    expect(snapRange(2.7, 1.2, 0.5, 8)).toEqual([1, 3]);
    expect(snapRange(3, 3.05, 0.5, 8)).toEqual([3, 3.5]);
    expect(snapRange(7.9, 9, 0.5, 8)).toEqual([7.5, 8]);
    expect(snapRange(-2, 0.1, 0.5, 8)).toEqual([0, 0.5]);
  });
  it('elige las notas que empiezan dentro del tramo', () => {
    expect(notesInRange(line, [1, 2])).toEqual([1, 2]);
    expect(notesInRange(line, [0, 8])).toEqual([0, 1, 2, 3, 4]);
    expect(rangeOfNotes(line, 3, 1)).toEqual([1, 4]);
  });
  it('con la base, extiende el tramo a tiempos enteros', () => {
    expect(wholeBeats([1.5, 2.5])).toEqual([1, 3]);
    expect(wholeBeats([2, 2.25])).toEqual([2, 3]);
  });
  it('nombra el tramo en compases y tiempos', () => {
    expect(beatLabel(0)).toBe('c. 1, t. 1');
    expect(beatLabel(5.5)).toBe('c. 2, t. 2 y');
    expect(beatLabel(4, 9)).toBe('c. 10, t. 1');
    expect(rangeLabel([4, 8])).toBe('c. 2, t. 1 → c. 2, t. 4');
    expect(rangeLabel([1.5, 2.5])).toBe('c. 1, t. 2 y → c. 1, t. 3');
  });
  it('convierte la posición del puntero en tiempos', () => {
    const l = { fromBar: 4, bars: 4, left: 34, barW: 190, beatW: 44, pad: 14 };
    expect(beatAtX(34 + 14, l)).toBeCloseTo(16);
    expect(beatAtX(34 + 190 + 14 + 44 * 2, l)).toBeCloseTo(22);
    expect(beatAtX(10_000, l)).toBe(32);
    expect(beatAtX(0, l)).toBe(16);
  });
  it('arma la vuelta del bucle de un tramo de notas', () => {
    const ev = seqEvents([60, 62, 64, 65], [1, 1, 0.5, 0.5]);
    const { seq, cycle } = loopSlice(ev, 1, 2);
    expect(seq.map((e) => e.start)).toEqual([0, 1]);
    expect(cycle).toBeCloseTo(1.5);
    expect(loopSlice(ev, 3, 3).cycle).toBeCloseTo(0.5);
  });
  it('la base acepta tramos que no empiezan ni terminan en el compás', () => {
    const evs = sliceEvents(parseChart('Dm7 G7 | Cmaj7 | Am7 D7 | G7 |'), 1, 6);
    expect(evs.reduce((a, e) => a + e.beats, 0)).toBeCloseTo(5);
    const notes = generateBacking(evs, 'swing', 3);
    expect(notes.length).toBeGreaterThan(0);
    expect(notes.every((n) => n.beat >= 0 && n.beat < 5 + 1e-6 && n.midis.every((m) => Number.isFinite(m)))).toBe(true);
    const half = generateBacking(sliceEvents(parseChart('C7 | F7 |'), 0.5, 2.5), 'blues', 1);
    expect(half.every((n) => Number.isFinite(n.beat))).toBe(true);
  });
});
