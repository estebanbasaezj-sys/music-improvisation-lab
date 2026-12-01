// Detección de acordes en tiempo real a partir de lo que suena: el audio de esta pestaña (un video que
// estás reproduciendo, compartido por el navegador) o el micrófono. La app ESCUCHA mientras suena, como lo
// harías tú: no descarga ni guarda el audio, solo anota los acordes que reconoce (de forma aproximada).
import { chordScores, chromaFromMagnitudes, detectKey } from './analysis';
import { newAudioContext } from '../recording/pitch';
import { MicHandle, MicReleaseReason, micClosedError, openMic } from './mic';

export type ChordVocab = 'simple' | 'jazz';
export interface LiveChord { root: number; quality: string }
export interface TimelineEntry extends LiveChord { at: number; dur: number }
export interface LiveState {
  current: LiveChord | null;
  /** 0..1: confianza aproximada del acorde actual */
  confidence: number;
  level: number;
  timeline: TimelineEntry[];
  key: { tonic: number; minor: boolean } | null;
  elapsed: number;
}

const QUALS: Record<ChordVocab, string[]> = { simple: ['maj', 'm'], jazz: ['maj', 'm', '7', 'maj7', 'm7', 'm7b5'] };
export const canCaptureThisTab = () => typeof navigator !== 'undefined' && !!navigator.mediaDevices && 'getDisplayMedia' in navigator.mediaDevices && !/iPhone|iPad|iPod|Android/i.test(navigator.userAgent);

export class LiveChordListener {
  private ctx: AudioContext | null = null;
  private stream: MediaStream | null = null;
  private mic: MicHandle | null = null;
  private timer = 0;
  private run = 0;
  private onEnded: ((why?: MicReleaseReason) => void) | null = null;

  /** `source`: 'tab' (audio de esta pestaña, solo computador) o 'mic'. Llamar desde un toque. */
  async start(source: 'tab' | 'mic', vocab: ChordVocab, onUpdate: (s: LiveState) => void, onEnded?: (why?: MicReleaseReason) => void) {
    this.stop();
    const run = this.run;
    this.onEnded = onEnded ?? null;
    const ctx = newAudioContext(); // dentro del toque (iPhone)
    this.ctx = ctx;
    try {
      if (source === 'tab') {
        const constraints = {
          video: true, // Chrome exige pedir video para ofrecer el audio de la pestaña; no se usa
          audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false, suppressLocalAudioPlayback: false },
          preferCurrentTab: true, selfBrowserSurface: 'include', surfaceSwitching: 'exclude', systemAudio: 'include',
        } as DisplayMediaStreamOptions;
        const st = await navigator.mediaDevices.getDisplayMedia(constraints);
        // se detuvo (o se salió de la pantalla) mientras el navegador preguntaba: se suelta de inmediato
        if (run !== this.run) { st.getTracks().forEach((t) => t.stop()); throw micClosedError(); }
        this.stream = st;
        if (!st.getAudioTracks().length) {
          this.stop();
          throw new Error('No se compartió el audio. Vuelve a intentarlo, elige «Esta pestaña» y activa «Compartir también el audio de la pestaña».');
        }
      } else {
        const mic = openMic({ echoCancellation: false, noiseSuppression: false, autoGainControl: false }, (why) => { const cb = this.onEnded; this.stop(); cb?.(why); });
        this.mic = mic;
        this.stream = await mic.ready;
      }
    } catch (e) {
      void ctx.close().catch(() => undefined);
      if (this.ctx === ctx) this.ctx = null;
      throw e;
    }
    if (!this.stream) throw micClosedError();
    this.stream.getTracks().forEach((t) => t.addEventListener('ended', () => { this.stop(); this.onEnded?.(); }));
    if (ctx.state !== 'running') await ctx.resume().catch(() => undefined);
    if (run !== this.run || !this.stream) throw micClosedError();
    const src = ctx.createMediaStreamSource(new MediaStream(this.stream.getAudioTracks()));
    const an = ctx.createAnalyser();
    an.fftSize = 8192;
    an.smoothingTimeConstant = 0.4;
    src.connect(an); // no se conecta a los altavoces: solo se analiza
    const db = new Float32Array(an.frequencyBinCount);
    const mag = new Float32Array(an.frequencyBinCount);
    const sr = ctx.sampleRate;
    const allowed = QUALS[vocab];
    let smooth = new Array(12).fill(0);
    let smoothBass = new Array(12).fill(0);
    const keySum = new Array(12).fill(0);
    let cand: LiveChord | null = null;
    let candCount = 0;
    let current: LiveChord | null = null;
    let confidence = 0;
    const timeline: TimelineEntry[] = [];
    const t0 = performance.now();
    const same = (a: LiveChord | null, b: LiveChord | null) => !!a && !!b && a.root === b.root && a.quality === b.quality;
    this.timer = window.setInterval(() => {
      an.getFloatFrequencyData(db);
      // nivel por el pico del espectro: funciona igual con un micrófono lejano (señal débil) que con la pestaña
      let peak = -Infinity;
      for (let i = 0; i < db.length; i++) { mag[i] = Math.pow(10, db[i] / 20); if (db[i] > peak) peak = db[i]; }
      const level = Math.max(0, Math.min(1, (peak + 85) / 65));
      const now = (performance.now() - t0) / 1000;
      if (timeline.length) timeline[timeline.length - 1].dur = now - timeline[timeline.length - 1].at;
      if (peak < -82) {
        // silencio: no se cambia de acorde
        onUpdate({ current, confidence: 0, level, timeline: [...timeline], key: null, elapsed: now });
        return;
      }
      const { chroma, bass } = chromaFromMagnitudes(mag, sr, an.fftSize);
      smooth = smooth.map((v, k) => v * 0.6 + chroma[k] * 0.4);
      smoothBass = smoothBass.map((v, k) => v * 0.6 + bass[k] * 0.4);
      chroma.forEach((v, k) => { keySum[k] += v; });
      const sc = chordScores(smooth, smoothBass, allowed);
      const top = { root: sc[0].root, quality: sc[0].quality };
      confidence = Math.max(0, Math.min(1, (sc[0].score - sc[1].score) * 4 + 0.3));
      if (same(top, cand)) candCount++; else { cand = top; candCount = 1; }
      // un acorde nuevo debe mantenerse ~0,5 s para aceptarse (evita saltos por notas de paso)
      if (cand && candCount >= 3 && !same(cand, current)) {
        current = cand;
        timeline.push({ root: cand.root, quality: cand.quality, at: now, dur: 0 });
        if (timeline.length > 400) timeline.shift();
      }
      const k = detectKey(keySum)[0];
      onUpdate({ current, confidence, level, timeline: [...timeline], key: k ? { tonic: k.tonic, minor: k.minor } : null, elapsed: now });
    }, 150);
  }

  stop() {
    this.run++;
    clearInterval(this.timer);
    this.timer = 0;
    this.mic?.close();
    this.mic = null;
    this.stream?.getTracks().forEach((t) => t.stop());
    this.stream = null;
    void this.ctx?.close().catch(() => undefined);
    this.ctx = null;
  }
}

/** Secuencia de acordes sin repeticiones seguidas y sin acordes muy breves (para practicar). */
export function progressionFrom(timeline: { root: number; quality: string; dur: number }[], minDur = 0.8): LiveChord[] {
  const out: LiveChord[] = [];
  for (const e of timeline) {
    if (e.dur < minDur) continue;
    const last = out[out.length - 1];
    if (last && last.root === e.root && last.quality === e.quality) continue;
    out.push({ root: e.root, quality: e.quality });
  }
  // si la canción repite la misma vuelta (C G Am F C G Am F…), basta con una
  for (let p = 2; p <= out.length / 2; p++) {
    if (out.every((c, i) => c.root === out[i % p].root && c.quality === out[i % p].quality)) return out.slice(0, p);
  }
  return out;
}
