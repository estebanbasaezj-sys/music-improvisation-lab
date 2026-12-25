import { describe, expect, it } from 'vitest';
import { inHand, songSteps, soundingAt, stepDone } from './songSteps';
import { notesToMidi } from '../audio/midiFile';
import { pianoPart, pianoVoicings } from './pianoPatterns';
import { parseChart } from './progressions';
import { chordPcs } from './chords';

describe('sacar un tema: modo espera', () => {
  const notes = [
    { midi: 48, start: 0, dur: 1 }, { midi: 64, start: 0.02, dur: 1 }, { midi: 67, start: 0.04, dur: 1 },
    { midi: 72, start: 0.5, dur: 0.5 }, { midi: 43, start: 1, dur: 1 }, { midi: 71, start: 1.01, dur: 1 },
  ];
  it('agrupa en un paso las notas que empiezan juntas', () => {
    const s = songSteps(notes);
    expect(s.map((x) => x.midis)).toEqual([[48, 64, 67], [72], [43, 71]]);
    expect(s[2].t).toBe(1);
  });
  it('filtra por mano y por tramo', () => {
    expect(songSteps(notes, { hands: 'izq', split: 60 }).map((x) => x.midis)).toEqual([[48], [43]]);
    expect(songSteps(notes, { hands: 'der', split: 60, from: 0.4 }).map((x) => x.midis)).toEqual([[72], [71]]);
    expect(inHand(59, 'izq', 60)).toBe(true);
    expect(inHand(60, 'izq', 60)).toBe(false);
  });
  it('el paso se cumple con las notas en cualquier octava', () => {
    const s = songSteps(notes)[0];
    expect(stepDone(s, [60, 76, 79])).toBe(true);
    expect(stepDone(s, [60, 76])).toBe(false);
  });
  it('sabe qué suena en cada instante', () => {
    expect(soundingAt(notes, 0.6).map((n) => n.midi)).toEqual([48, 64, 67, 72]);
  });
});

describe('archivo MIDI', () => {
  it('escribe un MIDI válido con una pista por mano', () => {
    const d = notesToMidi([{ midi: 48, start: 0, dur: 1, amp: 0.5 }, { midi: 64, start: 0.5, dur: 0.5, amp: 0.9 }], 120, { split: 60, title: 'Prueba' });
    const txt = new TextDecoder('latin1').decode(d);
    expect(txt.slice(0, 4)).toBe('MThd');
    expect(d[9]).toBe(1); // formato 1
    expect(d[11]).toBe(3); // tempo + 2 manos
    expect((txt.match(/MTrk/g) ?? []).length).toBe(3);
    // cada pista declara su largo correctamente: recorrerlas llega justo al final del archivo
    let i = 14;
    for (let k = 0; k < 3; k++) { const len = (d[i + 4] << 24) | (d[i + 5] << 16) | (d[i + 6] << 8) | d[i + 7]; i += 8 + len; }
    expect(i).toBe(d.length);
    // 4 eventos de nota (2 encendidos y 2 apagados) con velocidad > 0 al encender
    const ons = [...d].map((b, j) => ((b & 0xf0) === 0x90 && d[j + 1] < 128 && d[j + 2] > 0 ? j : -1)).filter((j) => j >= 0);
    expect(ons.length).toBeGreaterThanOrEqual(2);
  });
});

describe('balada de piano con octavas', () => {
  it('la izquierda toca octavas y notas de paso hacia el acorde siguiente; la derecha, notas del acorde (o la 4ª del sus)', () => {
    const evts = parseChart('C G | Am F | C G | F C |');
    const part = pianoPart(evts, pianoVoicings(evts, 'pop'), 'gospel');
    const total = evts.reduce((a, e) => a + e.beats, 0);
    expect(part.every((n) => n.beat >= 0 && n.beat < total && n.dur > 0)).toBe(true);
    let beat = 0;
    for (const e of evts) {
      const pcs = new Set(chordPcs(e.chord));
      const sus = (chordPcs(e.chord)[1] + 1) % 12;
      const rh = part.filter((n) => n.hand === 'rh' && n.beat >= beat && n.beat < beat + e.beats);
      expect(rh.length).toBeGreaterThan(0);
      expect(rh.every((n) => pcs.has(n.midi % 12) || n.midi % 12 === sus)).toBe(true);
      const lh = part.filter((n) => n.hand === 'lh' && Math.abs(n.beat - beat) < 1e-9);
      expect(lh.length).toBe(2);
      expect(lh[1].midi - lh[0].midi).toBe(12);
      beat += e.beats;
    }
    expect(part.filter((n) => n.hand === 'lh').every((n) => n.midi >= 28 && n.midi <= 64)).toBe(true);
  });
});
