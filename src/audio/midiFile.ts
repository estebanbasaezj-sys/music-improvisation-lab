// Archivo MIDI estándar (formato 1) con lo transcrito: una pista por mano, para abrirlo en MuseScore, un DAW
// o cualquier programa de partituras y ver el tema completo en notación de piano.

export interface MidiFileNote { midi: number; start: number; dur: number; amp?: number }

const PPQ = 480;

function vlq(n: number): number[] {
  let v = Math.max(0, Math.round(n));
  const out = [v & 0x7f];
  while ((v >>= 7) > 0) out.unshift((v & 0x7f) | 0x80);
  return out;
}
const u32 = (n: number) => [(n >>> 24) & 255, (n >>> 16) & 255, (n >>> 8) & 255, n & 255];
const str = (s: string) => [...new TextEncoder().encode(s)];

function track(events: { tick: number; data: number[] }[], name: string): number[] {
  const ev = [{ tick: 0, data: [0xff, 0x03, ...vlq(str(name).length), ...str(name)] }, ...events].sort((a, b) => a.tick - b.tick || order(a.data) - order(b.data));
  const body: number[] = [];
  let last = 0;
  for (const e of ev) { body.push(...vlq(e.tick - last), ...e.data); last = e.tick; }
  body.push(0, 0xff, 0x2f, 0);
  return [...str('MTrk'), ...u32(body.length), ...body];
}
// en un mismo instante: metaeventos, luego apagar notas, luego encender
const order = (d: number[]) => (d[0] === 0xff ? 0 : (d[0] & 0xf0) === 0x80 ? 1 : 2);

/**
 * Notas en segundos → archivo MIDI. `bpm` fija el tempo (las notas conservan su tiempo real: las barras de
 * compás quedan donde caen según ese tempo). `split`: las notas por debajo van a la pista «Mano izquierda».
 */
export function notesToMidi(notes: MidiFileNote[], bpm: number, opts: { split?: number; title?: string } = {}): Uint8Array {
  const tempo = Math.round(60_000_000 / Math.max(20, bpm));
  const tick = (sec: number) => Math.round((sec * bpm / 60) * PPQ);
  const split = opts.split ?? -1;
  const handTrack = (lh: boolean, ch: number) => {
    const evs: { tick: number; data: number[] }[] = [];
    for (const n of notes) {
      if ((n.midi < split) !== lh) continue;
      const m = Math.max(0, Math.min(127, Math.round(n.midi)));
      const vel = Math.max(1, Math.min(127, Math.round(30 + 90 * Math.min(1, n.amp ?? 0.7))));
      const a = tick(n.start);
      evs.push({ tick: a, data: [0x90 | ch, m, vel] });
      evs.push({ tick: Math.max(a + 1, tick(n.start + n.dur)), data: [0x80 | ch, m, 0] });
    }
    return evs;
  };
  const meta = track([{ tick: 0, data: [0xff, 0x51, 0x03, (tempo >> 16) & 255, (tempo >> 8) & 255, tempo & 255] }, { tick: 0, data: [0xff, 0x58, 0x04, 4, 2, 24, 8] }], opts.title ?? 'Transcripción');
  const tracks = split > 0 ? [track(handTrack(false, 0), 'Mano derecha'), track(handTrack(true, 1), 'Mano izquierda')] : [track(handTrack(false, 0), 'Piano')];
  const header = [...str('MThd'), ...u32(6), 0, 1, 0, tracks.length + 1, (PPQ >> 8) & 255, PPQ & 255];
  return new Uint8Array([...header, ...meta, ...tracks.flat()]);
}

export function downloadMidi(data: Uint8Array, filename: string) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([data], { type: 'audio/midi' }));
  a.download = filename.endsWith('.mid') ? filename : `${filename}.mid`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 4000);
}
