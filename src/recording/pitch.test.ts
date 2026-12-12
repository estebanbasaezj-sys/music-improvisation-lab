import { describe, expect, it, vi } from 'vitest';
vi.mock('../audio/engine', () => ({ Tone: {}, ensureAudio: async () => undefined, triggerNotes: () => undefined }));
import { NoteSegmenter, notesFromSamples } from './pitch';
import { otherSaxFits } from '../components/Transposition';

/** Alimenta el segmentador con cuadros cada 16 ms: [altura | null, volumen, duración ms]. */
function feed(parts: [number | null, number, number][], seg = new NoteSegmenter()) {
  let t = 0;
  for (const [m, lv, ms] of parts) for (let k = 0; k < ms; k += 16, t += 16) seg.push(m, t, lv);
  return seg.notes.map((n) => n.midi);
}

describe('segmentación de notas', () => {
  it('una nota afinada en el borde entre dos semitonos sigue siendo una sola nota', () => {
    const parts: [number, number, number][] = [];
    for (let i = 0; i < 20; i++) parts.push([i % 2 ? 60.46 : 60.55, 0.1, 16]);
    expect(feed(parts)).toEqual([61]);
  });
  it('un cuadro suelto equivocado (ataque, armónico) no crea ni corta notas', () => {
    expect(feed([[60, 0.1, 200], [67, 0.1, 16], [60, 0.1, 200], [64, 0.1, 200]])).toEqual([60, 64]);
  });
  it('un corte breve sin altura (aire) no parte la nota', () => {
    expect(feed([[62, 0.1, 200], [null, 0.09, 48], [62, 0.1, 200]])).toEqual([62]);
  });
  it('nota repetida con golpe de lengua: cuenta dos, aunque la segunda sea más suave', () => {
    expect(feed([[62, 0.2, 250], [null, 0.01, 32], [62, 0.06, 250]])).toEqual([62, 62]);
  });
  it('notas rápidas (corcheas a 160) se detectan todas', () => {
    expect(feed([[60, 0.1, 170], [62, 0.1, 170], [64, 0.1, 170], [65, 0.1, 170]])).toEqual([60, 62, 64, 65]);
  });
});

describe('audio sintético tipo saxo', () => {
  const SR = 44100;
  function tone(notes: { m: number; amp: number }[], ms = 350, gapMs = 40) {
    const x = new Float32Array(Math.ceil((notes.length * (ms + gapMs) + 600) * SR / 1000));
    let seed = 3;
    for (let i = 0; i < x.length; i++) x[i] = (((seed = (seed * 16807) % 2147483647) / 2147483647) - 0.5) * 0.002;
    let start = Math.floor(0.3 * SR);
    for (const { m, amp } of notes) {
      const f = 440 * 2 ** ((m - 69) / 12);
      const n = Math.floor((ms / 1000) * SR);
      for (let i = 0; i < n; i++) {
        const tt = i / SR;
        let v = 0;
        [1, 0.7, 0.9, 0.5, 0.4, 0.3].forEach((h, k) => { v += h * Math.sin(2 * Math.PI * f * (k + 1) * tt); });
        x[start + i] += (v / 3) * amp * Math.min(1, tt / 0.02) * Math.min(1, (ms / 1000 - tt) / 0.02);
      }
      start += n + Math.floor((gapMs / 1000) * SR);
    }
    return x;
  }
  it('detecta notas suaves (lejos del micrófono) que antes quedaban bajo el umbral fijo', () => {
    const notes = [57, 60, 64, 62, 59].map((m) => ({ m, amp: 0.012 }));
    expect(notesFromSamples(tone(notes), SR).map((n) => n.midi)).toEqual([57, 60, 64, 62, 59]);
  });
  it('mezcla de notas fuertes y suaves, con repetidas', () => {
    const notes = [{ m: 62, amp: 0.3 }, { m: 62, amp: 0.05 }, { m: 65, amp: 0.2 }, { m: 69, amp: 0.02 }, { m: 69, amp: 0.2 }];
    expect(notesFromSamples(tone(notes), SR).map((n) => n.midi)).toEqual([62, 62, 65, 69, 69]);
  });
});

describe('transposición equivocada', () => {
  it('reconoce que se toca un alto con la app en tenor', () => {
    const targets = [50, 52, 54, 55, 57]; // concierto, leído para tenor
    const played = targets.map((m) => m + 5); // lo mismo escrito, tocado en alto
    expect(otherSaxFits(targets, played, 'tenor')).toBe('alto');
    expect(otherSaxFits(targets, targets, 'tenor')).toBeNull();
  });
  it('y al revés: tenor con la app en alto', () => {
    const targets = [60, 62, 64, 65];
    expect(otherSaxFits(targets, targets.map((m) => m - 5), 'alto')).toBe('tenor');
  });
});
