// Detección de altura monofónica (algoritmo YIN simplificado). Fiable para una sola nota sostenida
// (saxofón, voz, una nota de guitarra o piano). NO detecta acordes.

import { isMicClosed, MicHandle, MicReleaseReason, micClosedError, openMic } from '../audio/mic';

export interface PitchResult {
  freq: number;
  clarity: number; // 0..1 (1 = periodicidad perfecta)
  rms: number;
}

export interface DetectOptions {
  /** Volumen mínimo (RMS) para analizar. 0 = sin compuerta (la decide quien llama). */
  gate?: number;
  /** Umbral YIN: se toma el primer mínimo por debajo de este valor. */
  threshold?: number;
  /** Si ningún mínimo baja del umbral, se acepta el mejor si queda por debajo de este valor (0 = no). */
  fallback?: number;
}

export function detectPitch(buf: Float32Array, sampleRate: number, minFreq = 55, maxFreq = 1500, opts: DetectOptions = {}): PitchResult | null {
  const { gate = 0.008, threshold = 0.15, fallback = 0 } = opts;
  const n = buf.length;
  let rms = 0;
  for (let i = 0; i < n; i++) rms += buf[i] * buf[i];
  rms = Math.sqrt(rms / n);
  if (rms === 0 || rms < gate) return null;
  const maxTau = Math.min(Math.floor(sampleRate / minFreq), Math.floor(n / 2));
  const minTau = Math.max(2, Math.floor(sampleRate / maxFreq));
  const d = new Float32Array(maxTau + 1);
  const W = n - maxTau;
  for (let tau = 1; tau <= maxTau; tau++) {
    let s = 0;
    for (let i = 0; i < W; i++) {
      const diff = buf[i] - buf[i + tau];
      s += diff * diff;
    }
    d[tau] = s;
  }
  // diferencia normalizada acumulada
  const cmnd = new Float32Array(maxTau + 1);
  cmnd[0] = 1;
  let running = 0;
  for (let tau = 1; tau <= maxTau; tau++) {
    running += d[tau];
    cmnd[tau] = running === 0 ? 1 : (d[tau] * tau) / running;
  }
  const firstDipBelow = (limit: number) => {
    for (let t = minTau; t <= maxTau; t++) {
      if (cmnd[t] < limit) {
        while (t + 1 <= maxTau && cmnd[t + 1] < cmnd[t]) t++;
        return t;
      }
    }
    return -1;
  };
  let tau = firstDipBelow(threshold);
  if (tau < 0 && fallback > 0) {
    // sonido con aire o ruido: no baja del umbral, pero sigue siendo periódico. Se toma el primer
    // mínimo casi tan bueno como el mejor (no el mejor a secas, que suele caer una octava abajo).
    let best = 1;
    for (let t = minTau; t <= maxTau; t++) best = Math.min(best, cmnd[t]);
    if (best < fallback) tau = firstDipBelow(best * 1.15 + 0.02);
  }
  if (tau < 0) return null;
  // interpolación parabólica
  const x0 = tau > 1 ? cmnd[tau - 1] : cmnd[tau];
  const x2 = tau < maxTau ? cmnd[tau + 1] : cmnd[tau];
  const denom = x0 + x2 - 2 * cmnd[tau];
  const better = denom !== 0 ? tau + (x0 - x2) / (2 * denom) : tau;
  return { freq: sampleRate / better, clarity: 1 - cmnd[tau], rms };
}

export const freqToMidi = (f: number) => 69 + 12 * Math.log2(f / 440);

// ---------------------------------------------------------------- acondicionamiento de la entrada
// Filtros de la entrada: un pasa-altos quita el retumbe (golpes, viento, aire acondicionado) y un
// pasa-bajos quita el soplido del aire y los armónicos altos, que son los que confunden la detección.
export const INPUT_FILTERS = { highpass: 50, lowpass: 2200 } as const;

/** Biquad (fórmulas RBJ) para filtrar en JS igual que los nodos nativos (archivos subidos y pruebas). */
export class Biquad {
  private b0: number; private b1: number; private b2: number; private a1: number; private a2: number;
  private x1 = 0; private x2 = 0; private y1 = 0; private y2 = 0;
  constructor(type: 'highpass' | 'lowpass', freq: number, sampleRate: number, q = Math.SQRT1_2) {
    const w = (2 * Math.PI * freq) / sampleRate;
    const cos = Math.cos(w);
    const alpha = Math.sin(w) / (2 * q);
    const a0 = 1 + alpha;
    const k = type === 'lowpass' ? (1 - cos) / 2 : (1 + cos) / 2;
    this.b0 = k / a0;
    this.b1 = (type === 'lowpass' ? 1 - cos : -(1 + cos)) / a0;
    this.b2 = k / a0;
    this.a1 = (-2 * cos) / a0;
    this.a2 = (1 - alpha) / a0;
  }
  process(x: Float32Array): Float32Array {
    const y = new Float32Array(x.length);
    for (let i = 0; i < x.length; i++) {
      const v = this.b0 * x[i] + this.b1 * this.x1 + this.b2 * this.x2 - this.a1 * this.y1 - this.a2 * this.y2;
      this.x2 = this.x1; this.x1 = x[i];
      this.y2 = this.y1; this.y1 = v;
      y[i] = v;
    }
    return y;
  }
}

export interface PitchFrame {
  t: number;
  /** Altura (MIDI con decimales) si el cuadro tiene una nota clara; si no, null. */
  midi: number | null;
  freq: number;
  clarity: number;
  /** Volumen RMS del cuadro (ya filtrado). */
  level: number;
  /** Volumen bajo el cual se considera silencio (se adapta al ruido de la sala). */
  gate: number;
}

/**
 * Convierte cuadros de audio en alturas, con una compuerta de ruido que se adapta a la sala:
 * mide el ruido de fondo (cuando no se toca) y solo exige que la nota suene claramente por encima.
 * Así una nota suave o tocada lejos del micrófono no se pierde, y el ruido de fondo no da notas.
 * La detección (YIN) no depende del volumen: por eso no hace falta comprimir la señal.
 */
export class PitchAnalyzer {
  private floor = 0;
  private lastT: number | null = null;
  constructor(private sampleRate: number, private minFreq = 55, private maxFreq = 1500) {}
  /** Filtra un bloque completo (archivos y pruebas); en vivo se usan nodos nativos equivalentes. */
  condition(x: Float32Array): Float32Array {
    const hp = new Biquad('highpass', INPUT_FILTERS.highpass, this.sampleRate);
    const lp = new Biquad('lowpass', INPUT_FILTERS.lowpass, this.sampleRate);
    return lp.process(hp.process(x));
  }
  get gate() {
    // nunca más exigente que la compuerta fija antigua (0,008), y nunca tan baja que el ruido eléctrico pase
    return Math.min(0.008, Math.max(0.0015, this.floor * 2.5));
  }
  frame(buf: Float32Array, t: number): PitchFrame {
    let sum = 0;
    for (let i = 0; i < buf.length; i++) sum += buf[i] * buf[i];
    const level = Math.sqrt(sum / buf.length);
    const dt = this.lastT === null ? 0 : Math.max(0, t - this.lastT) / 1000;
    this.lastT = t;
    // ruido de fondo: baja rápido hacia los momentos de silencio y sube muy lento (una nota larga no lo mueve)
    if (this.floor === 0) this.floor = Math.min(level, 0.003) || 0.0005;
    else if (level < this.floor) this.floor += (level - this.floor) * 0.3;
    else this.floor = Math.min(0.02, this.floor * (1 + 0.1 * dt));
    const gate = this.gate;
    const r = level >= gate ? detectPitch(buf, this.sampleRate, this.minFreq, this.maxFreq, { gate: 0, threshold: 0.2, fallback: 0.35 }) : null;
    const ok = !!r && r.clarity >= 0.72;
    return { t, midi: ok ? freqToMidi(r.freq) : null, freq: r?.freq ?? 0, clarity: r?.clarity ?? 0, level, gate };
  }
}

/**
 * Segmenta un flujo de alturas en notas.
 * · Vota en una ventana corta: un cuadro suelto equivocado (el ataque, un armónico) no corta ni crea notas.
 * · Histéresis: una nota afinada en el borde entre dos semitonos, o con vibrato, sigue siendo la misma nota.
 * · Tolera cortes breves (un soplido sin altura clara) sin partir la nota.
 * · Nota repetida: si el volumen cae (golpe de lengua, nueva pulsación) y vuelve, cuenta otra nota igual.
 */
export class NoteSegmenter {
  notes: { midi: number; t: number }[] = [];
  private hist: { t: number; m: number }[] = [];
  private cur: { midi: number; start: number; lastVoiced: number; lastT: number; peak: number; dipped: boolean; trough: number } | null = null;
  /** `minMs`: cuánto debe mantenerse una altura para contar como nota; `gapMs`: silencio que termina una nota. */
  constructor(private minMs = 70, private gapMs = 90) {}
  push(m: number | null, tMs: number, level?: number) {
    while (this.hist.length && this.hist[0].t < tMs - this.minMs) this.hist.shift();
    const cur = this.cur;
    if (cur && level !== undefined) {
      cur.peak = Math.max(level, cur.peak * Math.exp(-Math.max(0, tMs - cur.lastT) / 1500));
      // re-ataque: el volumen cae bastante, o cae algo y la altura se pierde (golpe de lengua corto)
      if (level < cur.peak * 0.45 || (m === null && level < cur.peak * 0.75)) cur.dipped = true;
      if (cur.dipped) cur.trough = Math.min(cur.trough, level);
    }
    if (cur) cur.lastT = tMs;
    if (m === null) {
      if (cur && tMs - cur.lastVoiced > this.gapMs) this.cur = null;
      return;
    }
    const r = cur && Math.abs(m - cur.midi) < 0.6 ? cur.midi : Math.round(m);
    this.hist.push({ t: tMs, m: r });
    if (cur && r === cur.midi) {
      cur.lastVoiced = tMs;
      // vuelve a sonar claramente por encima del valle (aunque la nueva nota sea más suave que la anterior)
      if (cur.dipped && level !== undefined && level > cur.trough * 2 && tMs - cur.start >= this.minMs) {
        this.notes.push({ midi: r, t: tMs });
        Object.assign(cur, { start: tMs, peak: level, dipped: false, trough: Infinity });
      }
      return;
    }
    let count = 0;
    let first = tMs;
    for (const h of this.hist) if (h.m === r) { if (count === 0) first = h.t; count++; }
    if (count >= 3 && count >= this.hist.length * 0.6 && tMs - first >= this.minMs * 0.5) {
      this.notes.push({ midi: r, t: first });
      this.cur = { midi: r, start: first, lastVoiced: tMs, lastT: tMs, peak: level ?? 0, dipped: false, trough: Infinity };
    }
  }
  reset() {
    this.notes = [];
    this.hist = [];
    this.cur = null;
  }
}

/** Compara secuencias por clase de altura (independiente de la octava) usando la subsecuencia común más larga. */
export function compareSequences(target: number[], played: number[]) {
  const a = target.map((m) => ((m % 12) + 12) % 12);
  const b = played.map((m) => ((m % 12) + 12) % 12);
  const dp: number[][] = Array.from({ length: a.length + 1 }, () => Array(b.length + 1).fill(0));
  for (let i = 1; i <= a.length; i++)
    for (let j = 1; j <= b.length; j++) dp[i][j] = a[i - 1] === b[j - 1] ? dp[i - 1][j - 1] + 1 : Math.max(dp[i - 1][j], dp[i][j - 1]);
  // reconstruir qué notas objetivo se encontraron
  const matched = new Array(a.length).fill(false);
  let i = a.length;
  let j = b.length;
  while (i > 0 && j > 0) {
    if (a[i - 1] === b[j - 1]) { matched[i - 1] = true; i--; j--; }
    else if (dp[i - 1][j] >= dp[i][j - 1]) i--;
    else j--;
  }
  return { matched, correct: dp[a.length][b.length], total: a.length, extra: Math.max(0, b.length - dp[a.length][b.length]) };
}

/** AudioContext nativo (con el prefijo de Safari antiguo si hace falta). */
export function newAudioContext(): AudioContext {
  const C = window.AudioContext ?? (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
  return new C();
}

/** Lo que ve el micrófono en cada cuadro (para el medidor de nivel). */
export interface LiveInfo extends PitchFrame {
  /** La señal llega saturada (recortada): conviene alejarse del micrófono o bajar su volumen. */
  clip: boolean;
}

/** Restricciones del micrófono para medir notas: sin procesos pensados para la voz, que deforman el sonido. */
export const MEASURE_AUDIO: MediaTrackConstraints = { echoCancellation: false, noiseSuppression: false, autoGainControl: false };

/** Escucha el micrófono y reporta alturas. */
export class PitchListener {
  private ctx: AudioContext | null = null;
  private mic: MicHandle | null = null;
  private raf = 0;
  /**
   * `onPitch` recibe la altura del cuadro (o null si no hay nota clara), el tiempo y el detalle del cuadro
   * (volumen, compuerta de ruido, saturación). `onRelease`: la app apagó el micrófono por su cuenta.
   */
  async start(onPitch: (r: PitchResult | null, tMs: number, info: LiveInfo) => void, onRelease?: (why: MicReleaseReason) => void) {
    this.stop();
    // el contexto se crea ANTES de pedir el micrófono, todavía dentro del toque: en iPhone uno creado después
    // queda suspendido y el análisis no recibe sonido
    const ctx = newAudioContext();
    this.ctx = ctx;
    const mic = openMic(MEASURE_AUDIO, (why) => { this.stop(); onRelease?.(why); });
    this.mic = mic;
    let stream: MediaStream;
    try {
      stream = await mic.ready;
    } catch (e) {
      void ctx.close().catch(() => undefined);
      if (this.ctx === ctx) this.ctx = null;
      throw e;
    }
    if (ctx.state !== 'running') await ctx.resume().catch(() => undefined);
    // si se detuvo mientras se reanudaba el audio, no se empieza a escuchar
    if (this.mic !== mic) { mic.close(); throw micClosedError(); }
    const src = ctx.createMediaStreamSource(stream);
    // señal cruda: solo para saber si satura
    const raw = ctx.createAnalyser();
    raw.fftSize = 2048;
    src.connect(raw);
    // señal filtrada: la que se analiza
    const hp = ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.value = INPUT_FILTERS.highpass;
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = INPUT_FILTERS.lowpass;
    const an = ctx.createAnalyser();
    an.fftSize = 2048;
    src.connect(hp).connect(lp).connect(an);
    const buf = new Float32Array(an.fftSize);
    const rawBuf = new Float32Array(raw.fftSize);
    const pa = new PitchAnalyzer(ctx.sampleRate);
    const loop = () => {
      if (this.mic !== mic) return;
      const t = performance.now();
      an.getFloatTimeDomainData(buf);
      raw.getFloatTimeDomainData(rawBuf);
      let pk = 0;
      for (let i = 0; i < rawBuf.length; i++) { const v = Math.abs(rawBuf[i]); if (v > pk) pk = v; }
      const f = pa.frame(buf, t);
      onPitch(f.midi === null ? null : { freq: f.freq, clarity: f.clarity, rms: f.level }, t, { ...f, clip: pk > 0.98 });
      this.raf = requestAnimationFrame(loop);
    };
    loop();
  }
  stop() {
    cancelAnimationFrame(this.raf);
    this.mic?.close();
    this.mic = null;
    void this.ctx?.close().catch(() => undefined);
    this.ctx = null;
  }
}

/** ¿La página está incrustada (p. ej. dentro de claude.ai), donde el navegador suele bloquear el micrófono? */
export const isEmbedded = () => { try { return window.self !== window.top; } catch { return true; } };

/** Mensaje claro cuando el micrófono no está disponible. */
export function micErrorText(e: unknown): string {
  const name = (e as { name?: string })?.name ?? '';
  if (isMicClosed(e)) return ''; // se detuvo antes de que el navegador entregara el micrófono: no es un error
  if (isEmbedded()) return 'Dentro de claude.ai el navegador no permite que la página use el micrófono. Graba con tu teléfono o computador y sube el audio (abajo), o usa la app en su propia dirección.';
  if (name === 'NotAllowedError') return 'El permiso del micrófono está denegado. Actívalo en el candado de la barra de direcciones y recarga la página.';
  if (name === 'NotFoundError') return 'No se encontró ningún micrófono conectado.';
  return 'No se pudo usar el micrófono. Puedes grabar con otra app y subir el audio.';
}

/**
 * Notas de un archivo de audio (mismo método que en vivo: filtros, compuerta adaptable, YIN cada 20 ms y segmentación).
 * Sirve para evaluar grabaciones subidas cuando el micrófono en vivo no está disponible.
 */
export async function notesFromAudioFile(file: Blob, ctx: BaseAudioContext): Promise<{ midi: number; t: number }[]> {
  const buf = await ctx.decodeAudioData(await file.arrayBuffer());
  return notesFromSamples(buf.getChannelData(0), buf.sampleRate);
}

/** Notas de una señal ya decodificada (mono). */
export function notesFromSamples(samples: Float32Array, sr: number, hopMs = 20): { midi: number; t: number }[] {
  const pa = new PitchAnalyzer(sr);
  const ch = pa.condition(samples);
  const win = 2048;
  const hop = Math.round((sr * hopMs) / 1000);
  const seg = new NoteSegmenter();
  for (let s = win; s <= ch.length; s += hop) {
    const f = pa.frame(ch.subarray(s - win, s), (s / sr) * 1000);
    seg.push(f.midi, f.t, f.level);
  }
  return seg.notes;
}
