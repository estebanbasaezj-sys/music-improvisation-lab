import { describe, expect, it } from 'vitest';
import { inHand, songSteps, soundingAt, stepDone } from './songSteps';
import { notesToMidi } from '../audio/midiFile';
import { keyScale, passingBass, pianoPart, pianoVoicings } from './pianoPatterns';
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

describe('un patrón por tema: qué hace cada mano', () => {
  const C = keyScale(0, false);
  it('las notas de paso del bajo van por la escala del tema y quedan entre un bajo y el siguiente', () => {
    expect(passingBass(36, 5, C)).toBe(40); // Do → Fa: pasa por Mi (no por Mi♭)
    expect(passingBass(36, 9, C)).toBe(35); // Do → La (abajo): pasa por Si
    expect(passingBass(36, 11, C)).toBe(43); // Do → Si: a un paso, toca la 5ª
    expect(keyScale(0, true)).toEqual([0, 2, 3, 5, 7, 8, 10]);
  });
  it('el bajo de los acordes con barra (G/B) va en la mano izquierda', () => {
    const evts = parseChart('C G | Am F |');
    const v = pianoVoicings(evts, 'pop', [null, 11, null, null]);
    expect(v[1].lh[0] % 12).toBe(11);
    expect(v[0].lh[0] % 12).toBe(0);
  });
  for (const pattern of ['balada8', 'rebote', 'arp332', 'tresillos'] as const) {
    it(`${pattern}: la derecha toca notas del acorde y la izquierda queda más grave`, () => {
      const evts = parseChart('C | Am | F | G | C Am | F G |');
      const part = pianoPart(evts, pianoVoicings(evts, 'pop'), pattern, 'ambas', C);
      const total = evts.reduce((a, e) => a + e.beats, 0);
      expect(part.every((n) => n.beat >= 0 && n.beat < total - 1e-9 && n.dur > 0 && n.beat + n.dur <= total + 1e-6)).toBe(true);
      let beat = 0;
      for (const e of evts) {
        const pcs = new Set(chordPcs(e.chord));
        const inChord = part.filter((n) => n.beat >= beat - 1e-9 && n.beat < beat + e.beats - 1e-9);
        const rh = inChord.filter((n) => n.hand === 'rh');
        const lh = inChord.filter((n) => n.hand === 'lh');
        expect(rh.length).toBeGreaterThan(0);
        expect(lh.length).toBeGreaterThan(0);
        expect(rh.every((n) => pcs.has(n.midi % 12))).toBe(true);
        // la izquierda: notas del acorde o notas de paso de la escala
        expect(lh.every((n) => pcs.has(n.midi % 12) || C.includes(n.midi % 12))).toBe(true);
        expect(Math.max(...lh.map((n) => n.midi))).toBeLessThanOrEqual(Math.min(...rh.map((n) => n.midi)) + 2);
        beat += e.beats;
      }
    });
  }
  it('arpegio 3 + 3 + 2: ocho corcheas por compás que bajan y vuelven arriba en la 1ª, 4ª y 7ª', () => {
    const evts = parseChart('Eb |');
    const rh = pianoPart(evts, pianoVoicings(evts, 'pop'), 'arp332').filter((n) => n.hand === 'rh').map((n) => n.midi);
    expect(rh.length).toBe(8);
    expect(rh[0]).toBe(rh[3]); expect(rh[3]).toBe(rh[6]);
    expect(rh[0]).toBeGreaterThan(rh[1]); expect(rh[1]).toBeGreaterThan(rh[2]);
  });
  it('tresillos: tres notas por tiempo', () => {
    const evts = parseChart('Cm |');
    const rh = pianoPart(evts, pianoVoicings(evts, 'pop'), 'tresillos').filter((n) => n.hand === 'rh');
    expect(rh.length).toBe(12);
    expect(rh[1].beat).toBeCloseTo(1 / 3);
  });
});

describe('ejemplos de piano más cercanos al disco', () => {
  const C = keyScale(0, false);
  it('«.» en el cifrado alarga el acorde anterior', () => {
    const evts = parseChart('C . . Cmaj7 | F |');
    expect(evts.map((e) => e.beats)).toEqual([3, 1, 4]);
    expect(() => parseChart('. C |')).toThrow();
  });
  it('balada en corcheas: ocho acordes por compás, con pedal y el 1 más fuerte que los contratiempos', () => {
    const evts = parseChart('C G | Am F |');
    const part = pianoPart(evts, pianoVoicings(evts, 'pop'), 'gospel', 'ambas', C);
    const rhBeats = [...new Set(part.filter((n) => n.hand === 'rh').map((n) => n.beat))];
    expect(rhBeats.length).toBe(16);
    const at = (b: number) => part.find((n) => n.hand === 'rh' && Math.abs(n.beat - b) < 1e-9)!;
    expect(at(0).vel!).toBeGreaterThan(at(0.5).vel!);
    // legato: cada acorde suena hasta el siguiente golpe
    expect(at(0).dur).toBeGreaterThan(0.45);
    // la octava de la izquierda se sostiene todo el acorde
    expect(part.find((n) => n.hand === 'lh' && n.beat === 0)!.dur).toBeGreaterThan(1.9);
  });
  it('cierre F – C/E – Dm7 – C: el bajo baja Fa – Mi – Re – Do', () => {
    const evts = parseChart('F C Dm7 C |');
    const part = pianoPart(evts, pianoVoicings(evts, 'pop', [null, 4, null, null]), 'gospel', 'ambas', C);
    const lh = part.filter((n) => n.hand === 'lh').map((n) => n.midi);
    expect(lh).toEqual([41, 40, 38, 36]);
  });
  it('negras con subida cromática: La – La♯ – Si hacia el Do', () => {
    const evts = parseChart('C . . Cmaj7 | F | C |');
    const part = pianoPart(evts, pianoVoicings(evts, 'pop'), 'negrasCrom', 'ambas', C);
    const climb = part.filter((n) => n.hand === 'lh' && n.beat >= 6 && n.beat < 8).map((n) => n.midi % 12);
    expect(climb).toEqual([9, 10, 11]);
    expect(part.find((n) => n.hand === 'lh' && n.beat === 3)!.midi % 12).toBe(4); // bajo de Cmaj7: Mi, camino del Fa
  });
  it('Clocks: la derecha empieza en la inversión pedida y acentúa 3 + 3 + 2', () => {
    const evts = parseChart('Eb | Bbm |');
    const v = pianoVoicings(evts, 'pop', undefined, 64, 67);
    expect(v[0].rh[0]).toBe(67);
    const rh = pianoPart(evts, v, 'arp332').filter((n) => n.hand === 'rh' && n.beat < 4);
    expect(rh.filter((n) => n.vel! > 0.7).map((n) => n.beat)).toEqual([0, 1.5, 3]);
  });
});
