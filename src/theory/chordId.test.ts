import { describe, expect, it } from 'vitest';
import { identifyChord, matchChord } from './chordId';
import { parseChord } from './chords';

describe('reconocer el acorde tocado', () => {
  it('tríadas e inversiones', () => {
    expect(identifyChord([60, 64, 67])?.symbol).toBe('C');
    expect(identifyChord([64, 67, 72])?.symbol).toBe('C/E');
    expect(identifyChord([64, 67, 72])?.position).toBe('1ª inversión');
    expect(identifyChord([67, 72, 76])?.position).toBe('2ª inversión');
    expect(identifyChord([57, 60, 64])?.symbol).toBe('Am');
  });
  it('séptimas, también sin la 5ª', () => {
    expect(identifyChord([62, 65, 69, 72])?.symbol).toBe('Dm7');
    expect(identifyChord([55, 59, 65])?.symbol).toBe('G7');
    expect(identifyChord([55, 59, 65])?.no5).toBe(true);
    expect(identifyChord([60, 64, 67, 71])?.symbol).toBe('Cmaj7');
  });
  it('una sola nota o un intervalo no son acordes', () => {
    expect(identifyChord([60])).toBeNull();
  });
});

describe('comprobar el acorde pedido', () => {
  it('tríada completa', () => {
    expect(matchChord([60, 64, 67], parseChord('C')).ok).toBe(true);
    const r = matchChord([60, 67], parseChord('C'));
    expect(r.ok).toBe(false);
    expect(r.missing[0]).toContain('3ª');
  });
  it('shell 1-3-7 y sin fundamental', () => {
    expect(matchChord([50, 53, 60], parseChord('Dm7')).ok).toBe(true); // D F C
    expect(matchChord([53, 57, 60, 64], parseChord('Dm7')).ok).toBe(false); // sin D
    expect(matchChord([53, 57, 60, 64], parseChord('Dm7'), { rootOptional: true }).ok).toBe(true); // F A C E (A sin fundamental)
  });
  it('notas que no pertenecen', () => {
    const r = matchChord([60, 63, 67], parseChord('C'));
    expect(r.ok).toBe(false);
    expect(r.extra).toContain(3);
  });
  it('inversión pedida', () => {
    expect(matchChord([64, 67, 72], parseChord('C'), { bass: 4 }).ok).toBe(true);
    expect(matchChord([60, 64, 67], parseChord('C'), { bass: 4 }).ok).toBe(false);
  });
});
