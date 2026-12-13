// Detector de golpes (palmas, percusión con las manos, golpes en la mesa) por micrófono.
// Trabaja sobre el mismo AudioContext que el motor de audio, así que los instantes que reporta están en
// el mismo reloj que los clics agendados y se pueden comparar directamente con la partitura rítmica.
//
// Para poder escuchar el metrónomo SIN auriculares, el detector conoce los instantes de cada clic:
// durante la cuenta mide qué tan fuerte llega el clic al micrófono (calibración) y, mientras suena el
// ritmo, en la ventana de cada clic solo acepta golpes claramente más fuertes que ese clic.
import { Tone } from '../audio/engine';
import { MicHandle, MicReleaseReason, micClosedError, openMic } from '../audio/mic';

export interface ClapEvent { time: number; level: number }

/** Núcleo del detector (sin Web Audio, para poder probarlo): recibe bloques de muestras ya filtradas. */
export class ClapDetector {
  private floor = 1e-5;
  private prev = 0;
  private last = -1;
  private clicks: { from: number; to: number; calib: boolean }[] = [];
  private clickE = 0;
  constructor(private onClap: (e: ClapEvent) => void, private inputLatency = 0.015) {}

  /** `blockEnd`: instante (reloj del AudioContext) en que termina el bloque capturado. Devuelve el pico de energía. */
  process(x: Float32Array, blockEnd: number, sr: number): number {
    const N = x.length;
    const HOP = 128;
    let peak = 0;
    for (let i = 0; i + HOP <= N; i += HOP) {
      let e = 0;
      for (let j = i; j < i + HOP; j++) e += x[j] * x[j];
      e /= HOP;
      peak = Math.max(peak, e);
      const t = blockEnd - (N - i) / sr - this.inputLatency;
      const win = this.clicks.find((c) => t >= c.from && t <= c.to);
      if (win?.calib) { this.clickE = Math.max(this.clickE, e); this.prev = e; continue; }
      let th = Math.max(0.0012, this.floor * 9);
      if (win) th = Math.max(th, this.clickE * 2.5); // en la ventana de un clic, exigir un golpe más fuerte que el clic
      if (e > th && e > this.prev * 2.2 && t - this.last > 0.11) {
        this.last = t;
        this.onClap({ time: t, level: Math.sqrt(e) });
      }
      // nivel de fondo: se adapta despacio y no aprende de los golpes ni de los clics
      if (e < th && !win) this.floor = this.floor * 0.995 + e * 0.005;
      this.prev = e;
    }
    return peak;
  }

  /**
   * Informa de los clics agendados (instantes del AudioContext). Los de la cuenta sirven para calibrar;
   * `outLat` es la latencia de salida (el clic se oye y se capta un poco después de agendarse).
   */
  setClicks(countIn: number[], pulse: number[], outLat: number) {
    const w = (t: number, calib: boolean) => ({ from: t + outLat - 0.015, to: t + outLat + 0.09, calib });
    this.clickE = 0;
    this.clicks = [...countIn.map((t) => w(t, true)), ...pulse.map((t) => w(t, false))];
  }
}

// Procesador del worklet: junta bloques de 512 muestras y los envía con el instante (reloj de audio) en que terminan.
const CLAP_WORKLET = `
class ClapTap extends AudioWorkletProcessor {
  constructor() { super(); this.buf = new Float32Array(512); this.n = 0; }
  process(inputs) {
    const ch = inputs[0] && inputs[0][0];
    if (ch) {
      for (let i = 0; i < ch.length; i++) {
        this.buf[this.n++] = ch[i];
        if (this.n === 512) {
          this.port.postMessage({ buf: this.buf, end: currentTime + (i + 1) / sampleRate });
          this.buf = new Float32Array(512);
          this.n = 0;
        }
      }
    }
    return true;
  }
}
registerProcessor('clap-tap', ClapTap);
`;
const workletLoaded = new WeakMap<object, Promise<void>>();
function loadClapWorklet(ctx: BaseAudioContext): Promise<void> {
  let p = workletLoaded.get(ctx);
  if (!p) {
    const url = URL.createObjectURL(new Blob([CLAP_WORKLET], { type: 'application/javascript' }));
    p = ctx.audioWorklet.addModule(url).finally(() => URL.revokeObjectURL(url));
    p.catch(() => workletLoaded.delete(ctx));
    workletLoaded.set(ctx, p);
  }
  return p;
}

export class ClapListener {
  private mic: MicHandle | null = null;
  private nodes: AudioNode[] = [];
  private det: ClapDetector | null = null;
  private port: MessagePort | null = null;
  active = false;

  /** `onRelease`: la app apagó el micrófono por su cuenta (cambio de pantalla o segundo plano). */
  async start(onClap: (e: ClapEvent) => void, onLevel?: (rms: number) => void, onRelease?: (why: MicReleaseReason) => void) {
    this.stop();
    const mic = openMic({ echoCancellation: false, noiseSuppression: false, autoGainControl: false }, (why) => { this.stop(); onRelease?.(why); });
    this.mic = mic;
    const stream = await mic.ready;
    const ctx = Tone.getContext().rawContext as AudioContext;
    if (ctx.state !== 'running') await ctx.resume().catch(() => undefined);
    if (this.mic !== mic) { mic.close(); throw micClosedError(); }
    const track = stream.getAudioTracks()[0];
    const lat = (track?.getSettings() as MediaTrackSettings & { latency?: number })?.latency;
    this.det = new ClapDetector(onClap, typeof lat === 'number' && lat > 0 && lat < 0.2 ? lat : 0.015);
    const src = ctx.createMediaStreamSource(stream);
    const hp = ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.value = 1100; // las palmas son ricas en agudos; así se ignora gran parte del bajo y la voz
    // Las muestras se leen con un AudioWorklet: el contexto del motor de audio (Tone) no ofrece el antiguo
    // ScriptProcessor (por eso antes el modo «Palmas» fallaba siempre). Además, el worklet marca cada
    // bloque con el instante exacto del reloj de audio, así que la medición del ritmo es más precisa.
    await loadClapWorklet(ctx);
    if (this.mic !== mic) { mic.close(); throw micClosedError(); }
    const tap = Tone.getContext().createAudioWorkletNode('clap-tap', { numberOfInputs: 1, numberOfOutputs: 1, outputChannelCount: [1] });
    const mute = ctx.createGain();
    mute.gain.value = 0;
    src.connect(hp); hp.connect(tap); tap.connect(mute); mute.connect(ctx.destination);
    this.nodes = [src, hp, tap, mute];
    this.port = tap.port;
    this.active = true;
    tap.port.onmessage = (ev: MessageEvent<{ buf: Float32Array; end: number }>) => {
      if (!this.det) return;
      const peak = this.det.process(ev.data.buf, ev.data.end, ctx.sampleRate);
      onLevel?.(Math.sqrt(peak));
    };
  }

  setClicks(countIn: number[], pulse: number[], outLat: number) {
    this.det?.setClicks(countIn, pulse, outLat);
  }

  stop() {
    this.active = false;
    this.nodes.forEach((n) => { try { n.disconnect(); } catch { /* ya desconectado */ } });
    if (this.port) this.port.onmessage = null;
    this.port = null;
    this.nodes = [];
    this.mic?.close();
    this.mic = null;
  }
}
