// Piano → «Sacar un tema»: abre una grabación (archivo, video de YouTube capturado mientras suena, otra
// pestaña o una grabación tuya), separa el piano con IA si hace falta y transcribe el tema COMPLETO nota a
// nota con las dos manos (Basic Pitch, en tu equipo). Después lo estudias como en un programa de transcribir:
// onda para elegir un tramo, rollo de notas, teclado que muestra lo que suena, velocidad de 25 % a 100 %,
// bucle, la grabación real o el piano de la app tocando lo transcrito, una mano sola y modo espera con tu
// teclado MIDI. Se puede descargar como archivo MIDI para verlo en partitura (MuseScore, un DAW…).
import { useEffect, useMemo, useRef, useState } from 'react';
import { Analysis, TNote, analyzeAudio, decodeAudio, removeHarmonics, stretchBuffer, transcribeNotes } from '../../audio/studio';
import { PC_NAMES } from '../../audio/analysis';
import { Tone, ensureAudio, registerActivity, endActivity, triggerNotes } from '../../audio/engine';
import { midiReady, useMidi } from '../../audio/midiIn';
import { downloadMidi, notesToMidi } from '../../audio/midiFile';
import { estimateSeconds, hasWebGPU, separateAudio } from '../../separation/separate';
import { getAllRecordings, Recording } from '../../recording/db';
import { Keyboard } from '../../instruments/Keyboard';
import type { Mark } from '../../instruments/Fretboard';
import { ImportPanel } from '../studio/Import';
import { Waveform } from '../studio/Waveform';
import { NoteRoll, rollRange } from '../studio/NoteRoll';
import { HandPick, inHand, songSteps, soundingAt, stepDone } from '../../theory/songSteps';
import { pitchFromMidi } from '../../theory/notes';
import { useNames } from '../../components/common';
import { useOnStopAll } from '../../components/Mixer';
import { ProNote } from '../../components/ProNote';
import { access, FeatureId } from '../../product/plans';
import { countUse, useAppState } from '../../progress/store';
import { timedAi, trackFeature } from '../../telemetry/telemetry';
import { isEmbedded } from '../../recording/pitch';

type Src = 'grabacion' | 'app' | 'ambas';
const MAX_SEC = 8 * 60;
const SPEEDS = [0.25, 0.5, 0.75, 1];
const fmt = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(Math.max(0, s) % 60)).padStart(2, '0')}`;
const SUF = (q: string) => (q === 'maj' ? '' : q);

/** Suma de pistas (el acompañamiento sin la voz para detectar mejor los acordes). */
function sumBuffers(ctx: BaseAudioContext, bufs: AudioBuffer[]): AudioBuffer {
  const ref = bufs[0];
  const out = ctx.createBuffer(2, ref.length, ref.sampleRate);
  for (const b of bufs) for (let ch = 0; ch < 2; ch++) {
    const src = b.getChannelData(Math.min(ch, b.numberOfChannels - 1));
    const d = out.getChannelData(ch);
    for (let i = 0; i < d.length; i++) d[i] += src[i] ?? 0;
  }
  return out;
}

export function SongStudio({ initialUrl }: { initialUrl?: string }) {
  const app = useAppState();
  const m = useMidi();
  const names = useNames();
  const ctx = () => Tone.getContext().rawContext as AudioContext;
  // audio y transcripción
  const [name, setName] = useState('');
  const [orig, setOrig] = useState<AudioBuffer | null>(null);
  const [piano, setPiano] = useState<AudioBuffer | null>(null);
  const [raw, setRaw] = useState<TNote[] | null>(null);
  const [an, setAn] = useState<Analysis | null>(null);
  const [sepFirst, setSepFirst] = useState(true);
  const [gpu, setGpu] = useState<boolean | null>(null);
  const [busy, setBusy] = useState<{ label: string; p: number; cancel?: () => void } | null>(null);
  const [err, setErr] = useState('');
  const [recs, setRecs] = useState<Recording[]>([]);
  const [gate, setGate] = useState<{ f: FeatureId; reason?: string } | null>(null);
  // estudio
  const [view, setView] = useState<[number, number]>([0, 12]);
  const [pos, setPos] = useState(0);
  const [sel, setSel] = useState<[number, number] | null>(null);
  const [loop, setLoop] = useState(true);
  const [speed, setSpeed] = useState(1);
  const [src, setSrc] = useState<Src>('ambas');
  const [recTrack, setRecTrack] = useState<'mezcla' | 'piano'>('mezcla');
  const [hands, setHands] = useState<HandPick>('ambas');
  const [split, setSplit] = useState(60);
  const [minAmp, setMinAmp] = useState(0.15);
  // en el piano, las octavas y quintas sobre el bajo son notas reales: el filtro de armónicos va apagado
  const [dropHarm, setDropHarm] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [wait, setWait] = useState(false);
  const [step, setStep] = useState(0);
  const stretched = useRef(new Map<string, AudioBuffer>());
  const run = useRef<{ stop: () => void } | null>(null);

  useEffect(() => {
    getAllRecordings().then(setRecs).catch(() => undefined);
    hasWebGPU().then((g) => { setGpu(g); setSepFirst(g); });
    return () => run.current?.stop();
  }, []);
  useOnStopAll(() => stopPlay());
  const allow = (f: FeatureId) => { const a = access(app, f); if (!a.ok) setGate({ f, reason: a.reason }); return a.ok; };
  const left = (f: FeatureId) => { const a = access(app, f); return a.left !== undefined ? ` (${a.left} gratis este mes)` : ''; };

  const dur = orig?.duration ?? 0;
  const notes = useMemo(() => (raw ? (dropHarm ? removeHarmonics(raw) : raw).filter((n) => n.amp >= minAmp) : []), [raw, minAmp, dropHarm]);
  const handNotes = useMemo(() => notes.filter((n) => inHand(n.midi, hands, split)), [notes, hands, split]);

  // ------------------------------------------------ abrir y sacar el tema
  const load = async (data: Blob, n: string) => {
    setErr('');
    try {
      await ensureAudio();
      setBusy({ label: 'Leyendo el audio', p: 0.5 });
      const b = await decodeAudio(await data.arrayBuffer());
      if (b.duration > MAX_SEC) throw new Error(`dura más de ${MAX_SEC / 60} minutos: captura o recorta solo la parte que quieres sacar`);
      stopPlay();
      stretched.current.clear();
      setOrig(b); setName(n); setPiano(null); setRaw(null); setAn(null); setSel(null); setPos(0); setView([0, Math.min(b.duration, 12)]); setSpeed(1); setWait(false);
      trackFeature('piano-sacar-tema', { paso: 'abrir', sec: Math.round(b.duration) });
    } catch (e) { setErr(`No se pudo leer el audio: ${(e as Error).message || 'formato no soportado'}.`); }
    setBusy(null);
  };
  const extract = async () => {
    if (!orig) return;
    if (!allow('transcripcion')) return;
    if (sepFirst && !allow('separacion-ia')) return;
    setErr('');
    stopPlay();
    const ac = new AbortController();
    try {
      let pianoBuf: AudioBuffer | null = null;
      let harmony: AudioBuffer = orig;
      if (sepFirst) {
        const dev = gpu ? 'webgpu' : 'wasm';
        setBusy({ label: 'Preparando el modelo de IA', p: 0, cancel: () => ac.abort() });
        const tr = await timedAi({ op: 'separacion-ia', where: 'device', model: 'SCNet', device: dev, inputSec: orig.duration },
          () => separateAudio(orig, 0, orig.duration, ctx(), { signal: ac.signal, onProgress: (p) => setBusy({ label: p.phase === 'model' ? 'Preparando el modelo de IA (la primera vez descarga ≈13 MB)' : `1/3 · Separando el piano de la voz, la batería y el bajo (${p.device === 'webgpu' ? 'tarjeta gráfica' : 'procesador'})`, p: p.phase === 'model' ? 0.02 : p.p, cancel: () => ac.abort() }) }));
        countUse('separacion-ia');
        pianoBuf = tr.other;
        harmony = sumBuffers(ctx(), [tr.other, tr.bass]);
      }
      const an2 = await timedAi({ op: 'armonia', where: 'device', model: 'cromagrama + tempo', inputSec: harmony.duration }, () => analyzeAudio(harmony, (p, label) => setBusy({ label: `${sepFirst ? '2/3' : '1/2'} · ${label}`, p })));
      const label = `${sepFirst ? '3/3' : '2/2'} · Escribiendo cada nota del ${sepFirst ? 'piano separado' : 'audio'} (Basic Pitch, en tu equipo)`;
      setBusy({ label, p: 0 });
      const src0 = pianoBuf ?? orig;
      const ns = await timedAi({ op: 'transcripcion', where: 'device', model: 'Basic Pitch', device: 'webgl/cpu', inputSec: src0.duration }, () => transcribeNotes(src0, 0, src0.duration, (p) => setBusy({ label, p })));
      countUse('transcripcion');
      setPiano(pianoBuf); setRecTrack('mezcla'); setAn(an2);
      setRaw(ns.filter((n) => n.midi >= 21 && n.midi <= 108));
      trackFeature('piano-sacar-tema', { paso: 'transcrito', sec: Math.round(orig.duration), notas: ns.length, separado: sepFirst });
    } catch (e) {
      if ((e as DOMException).name !== 'AbortError') setErr(`No se pudo sacar el tema: ${(e as Error).message}. Prueba sin separar, con un audio más corto o cerrando otras pestañas.`);
    }
    setBusy(null);
  };

  // ------------------------------------------------ reproducción: grabación (con velocidad) y piano de la app
  function stopPlay() {
    run.current?.stop();
    run.current = null;
    setPlaying(false);
  }
  const recBuffer = async (): Promise<AudioBuffer | null> => {
    const base = recTrack === 'piano' && piano ? piano : orig;
    if (!base) return null;
    if (speed === 1) return base;
    const key = `${recTrack}:${speed}`;
    const hit = stretched.current.get(key);
    if (hit) return hit;
    setBusy({ label: `Preparando la grabación al ${Math.round(speed * 100)} % (sin cambiar el tono)`, p: 0 });
    const out = await stretchBuffer(base, speed, 0, (p) => setBusy({ label: `Preparando la grabación al ${Math.round(speed * 100)} % (sin cambiar el tono)`, p }));
    setBusy(null);
    if (stretched.current.size > 3) stretched.current.clear();
    stretched.current.set(key, out);
    return out;
  };
  const play = async (from = pos) => {
    if (!orig) return;
    await ensureAudio();
    stopPlay();
    setWait(false);
    const c = ctx();
    const lp = loop && sel && sel[1] - sel[0] > 0.3 ? sel : null;
    const a = lp ? lp[0] : 0;
    const b = lp ? lp[1] : dur;
    let p = from;
    if (p < a || p >= b - 0.05) p = a;
    const buf = src !== 'app' ? await recBuffer() : null;
    const t0 = c.currentTime + 0.1;
    let source: AudioBufferSourceNode | null = null;
    if (buf) {
      source = c.createBufferSource();
      source.buffer = buf;
      const g = c.createGain();
      g.gain.value = src === 'ambas' ? 0.8 : 1;
      source.connect(g); g.connect(c.destination);
      if (lp) { source.loop = true; source.loopStart = a / speed; source.loopEnd = b / speed; }
      source.start(t0, p / speed);
    }
    // piano de la app: se agenda por adelantado en ventanas cortas (también en cada vuelta del bucle)
    const toPlay = src !== 'grabacion' ? handNotes : [];
    let lapCtx = t0, lapSong = p, cursor = p;
    const schedule = () => {
      const horizon = c.currentTime + 0.4;
      for (let guard = 0; guard < 4; guard++) {
        const until = lapSong + (horizon - lapCtx) * speed;
        const end = Math.min(until, b);
        for (const n of toPlay) {
          if (n.start < cursor || n.start >= end) continue;
          triggerNotes('piano', [n.midi], Math.max(0.08, n.dur / speed), lapCtx + (n.start - lapSong) / speed, 0.35 + 0.55 * Math.min(1, n.amp), 'melody');
        }
        cursor = end;
        if (until < b || !lp) break;
        lapCtx += (b - lapSong) / speed; lapSong = a; cursor = a;
      }
    };
    schedule();
    const timer = window.setInterval(schedule, 60);
    let raf = 0;
    const tick = () => {
      const el = (c.currentTime - t0) * speed;
      let x = p + Math.max(0, el);
      if (lp && x >= b) x = a + ((x - b) % (b - a));
      if (!lp && x >= dur) { stopPlay(); setPos(dur); return; }
      setPos(x);
      raf = requestAnimationFrame(tick);
    };
    const stopper = () => {
      clearInterval(timer);
      cancelAnimationFrame(raf);
      try { source?.stop(); } catch { /* ya parado */ }
      endActivity('song');
      setPlaying(false);
    };
    run.current = { stop: stopper };
    registerActivity('song', stopper, `Sacar un tema: ${name}${speed !== 1 ? ` · ${Math.round(speed * 100)} %` : ''}${lp ? ' · bucle' : ''}`);
    setPlaying(true);
    tick();
  };
  const seek = (x: number) => { setPos(x); if (playing) void play(x); };
  // cambiar velocidad, fuente o manos mientras suena: se vuelve a arrancar desde donde va
  const replay = useRef(false);
  useEffect(() => { if (replay.current && playing) void play(pos); replay.current = true; }, [speed, src, recTrack, hands, split]); // eslint-disable-line react-hooks/exhaustive-deps

  // la vista sigue al cursor mientras suena
  useEffect(() => {
    if (!playing) return;
    const w = view[1] - view[0];
    if (pos > view[1] - w * 0.1 || pos < view[0]) { const s = Math.max(0, Math.min(dur - w, pos - w * 0.15)); setView([s, s + w]); }
  }, [pos, playing]); // eslint-disable-line react-hooks/exhaustive-deps

  // ------------------------------------------------ modo espera
  const steps = useMemo(() => songSteps(notes, { hands, split, from: sel?.[0], to: sel?.[1] }), [notes, hands, split, sel]);
  const cur = wait ? steps[Math.min(step, steps.length - 1)] : undefined;
  const next = wait ? steps[(step + 1) % Math.max(1, steps.length)] : undefined;
  const startWait = () => {
    stopPlay();
    const i = Math.max(0, steps.findIndex((s) => s.t >= pos - 0.05));
    setStep(i); setWait(true);
    if (steps[i]) setPos(steps[i].t);
  };
  const go = (i: number, sound: boolean) => {
    if (!steps.length) return;
    const k = ((i % steps.length) + steps.length) % steps.length;
    setStep(k);
    setPos(steps[k].t);
    const w = view[1] - view[0];
    if (steps[k].t > view[1] - w * 0.1 || steps[k].t < view[0]) { const s = Math.max(0, Math.min(dur - w, steps[k].t - w * 0.15)); setView([s, s + w]); }
    if (sound) triggerNotes('piano', steps[k].midis, 0.9, undefined, 0.7);
  };
  const doneRef = useRef(false);
  useEffect(() => {
    if (!wait || !cur) return;
    const ok = m.held.length > 0 && stepDone(cur, m.held);
    if (ok && !doneRef.current) go(step + 1, false);
    doneRef.current = ok;
  }, [m.held]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (wait) { const i = Math.max(0, steps.findIndex((s) => s.t >= pos - 0.05)); setStep(i); } }, [steps]); // eslint-disable-line react-hooks/exhaustive-deps

  // ------------------------------------------------ lo que se muestra
  const chordAt = (t: number) => { const c = an?.chords.find((x) => t >= x.start && t < x.end); return c ? names(pitchFromMidi(60 + c.root)) + SUF(c.quality) : null; };
  const sounding = wait && cur ? [] : soundingAt(notes, pos);
  const [lo, hi] = rollRange(notes);
  const kbLow = Math.max(21, Math.floor(lo / 12) * 12);
  const kbHigh = Math.min(108, Math.ceil((hi + 1) / 12) * 12);
  const exact = new Map<number, Mark>();
  (cur ? cur.midis : sounding.map((n) => n.midi)).forEach((k) => {
    const dim = !inHand(k, hands, split);
    exact.set(k, { label: dim ? '' : names(pitchFromMidi(k)).replace('♭', 'b').replace('♯', '#'), role: cur ? 'target' : k < split ? 'guide' : 'chord' });
  });
  const waveBars = useMemo(() => {
    if (!an) return [];
    const out: { t: number; label: string }[] = [];
    for (let k = 0; k < an.chords.length; k += 2) out.push({ t: an.chords[k].start, label: [an.chords[k], an.chords[k + 1]].filter(Boolean).map((c) => PC_NAMES[c.root] + SUF(c.quality)).filter((x, i, a) => a.indexOf(x) === i).join(' ') });
    return out;
  }, [an]);
  const exportMidi = () => {
    if (!notes.length) return;
    downloadMidi(notesToMidi(notes, an?.bpm ?? 120, { split, title: name }), name || 'tema');
    trackFeature('piano-sacar-tema', { paso: 'midi' });
  };
  const est = orig ? estimateSeconds(orig.duration, gpu ? 'webgpu' : 'wasm') : 0;

  return (
    <div className="song-studio">
      <p className="lead small">Sube la grabación del tema (o pega el enlace del video y captura su audio mientras suena) y la app <b>escribe cada nota del piano, con las dos manos</b>, del principio al final. Después lo estudias como tú quieras: más lento sin cambiar el tono, repitiendo un tramo, con la grabación real o con el piano de la app tocando solo lo que toca el pianista, una mano a la vez, o paso a paso con tu teclado.</p>
      {gate && <ProNote feature={gate.f} reason={gate.reason} onClose={() => setGate(null)} />}
      {busy && (
        <div className="busy">
          <span>{busy.label}…</span>
          <div className="pbar"><span style={{ width: `${Math.round(busy.p * 100)}%` }} /></div>
          {busy.cancel && <button className="btn sm" onClick={busy.cancel}>Cancelar</button>}
        </div>
      )}
      {err && <p className="warn">{err}</p>}

      {!orig ? (
        <section className="card">
          <h3>1 · Abre el tema</h3>
          <ImportPanel onLoad={(b, n) => load(b, n)} recs={recs} projects={[]} onOpenProject={() => undefined} onDeleteProject={() => undefined} initialUrl={initialUrl} hideProjects />
          <p className="muted small">Con un enlace de YouTube el video se reproduce aquí y la app graba su audio mientras suena (en un computador, con Chrome o Edge): déjalo sonar entero para sacar el tema completo. Nada se sube a internet.</p>
        </section>
      ) : !raw ? (
        <section className="card">
          <div className="row between wrap"><h3>2 · Sacar el tema completo</h3><span className="muted small">{name} · {fmt(dur)}</span></div>
          <label className="toggle"><input type="checkbox" checked={sepFirst} onChange={() => setSepFirst(!sepFirst)} /> Separar antes el piano con IA (recomendado si hay voz, batería o bajo)</label>
          <p className="small muted">{sepFirst
            ? `La IA aísla el piano y el resto de la banda queda fuera de la transcripción. En este equipo (${gpu ? 'tarjeta gráfica' : 'procesador'}) tomará unos ${Math.max(1, Math.ceil((est + dur * 0.6) / 60))} min para ${fmt(dur)} de audio.${!gpu && dur > 120 ? ' Es bastante: si el tema es solo piano y voz suave, prueba sin separar.' : ''}`
            : 'Se transcribe la mezcla tal cual: va rápido y sirve si es piano solo (o piano y una voz suave). Con banda completa salen notas de los otros instrumentos.'}</p>
          {isEmbedded() && sepFirst && <p className="warn small">Dentro de otra página (por ejemplo claude.ai) el navegador puede bloquear el modelo de IA: si falla, abre la app desde su dirección propia.</p>}
          <div className="row gap wrap">
            <button className="btn primary big" onClick={extract} disabled={!!busy}>🎹 Sacar el tema completo{left('transcripcion')}</button>
            <button className="btn" onClick={() => { stopPlay(); setOrig(null); }}>Abrir otro</button>
          </div>
        </section>
      ) : (
        <>
          <section className="card song-head">
            <div className="row between wrap">
              <h3 className="song-title">🎹 {name}</h3>
              <div className="row gap wrap">
                {an && <span className="pill">Tonalidad: <b>{an.key.name}</b></span>}
                {an && <span className="pill">♩ ≈ <b>{an.bpm}</b></span>}
                <span className="pill"><b>{notes.length}</b> notas</span>
                <button className="btn sm" onClick={exportMidi} title="Para verlo en partitura en MuseScore, Sibelius, un DAW…">⬇ Descargar MIDI</button>
                <button className="btn sm" onClick={() => { stopPlay(); setOrig(null); setRaw(null); }}>Abrir otro tema</button>
              </div>
            </div>
            <div className="song-now" aria-live="polite"><small>{wait ? 'Paso' : 'Acorde'}</small><b>{wait && cur ? `${step + 1} / ${steps.length}` : chordAt(pos) ?? '—'}</b><span className="mono small">{fmt(pos)} / {fmt(dur)}</span></div>
            <Waveform mix={orig} focus={piano} t0={0} span={dur} view={view} pos={pos} sel={sel} markers={[]} bars={waveBars} onView={setView} onSeek={seek} onSelect={(s) => setSel(s)} />
            <NoteRoll notes={notes} t0={view[0]} t1={view[1]} pos={pos} split={split} hands={hands} sel={sel} onSeek={(t) => (wait ? go(Math.max(0, steps.findIndex((s) => s.t >= t - 0.05)), true) : seek(t))} onSelect={setSel} height={260} />
            <p className="muted small">Arriba, la onda: arrastra para marcar el tramo que quieres repetir y usa el zoom para acercarte. Abajo, cada nota que se tocó: <span className="roll-lh">■ mano izquierda</span> y <span className="roll-rh">■ mano derecha</span>, según el punto de división.</p>
            <Keyboard low={kbLow} high={kbHigh} fit exact={exact} pressed={m.held} targetPcs={cur ? cur.midis.map((k) => k % 12) : null} preview={next?.midis} pressedLabel={(k) => names(pitchFromMidi(k))} />
          </section>

          <section className="card song-controls">
            <div className="transport">
              {playing ? <button className="btn stop" onClick={stopPlay}>■ Parar</button> : <button className="btn primary" onClick={() => play()} disabled={!!busy}>▶ Reproducir</button>}
              <label className="toggle"><input type="checkbox" checked={loop} onChange={() => setLoop(!loop)} /> Repetir el tramo marcado</label>
              {sel && <span className="pill">Tramo {fmt(sel[0])}–{fmt(sel[1])}</span>}
              {sel && <button className="btn sm" onClick={() => setSel(null)}>Quitar tramo</button>}
            </div>
            <div className="row gap wrap">
              <span className="small muted">Velocidad:</span>
              <span className="segmented sm" role="radiogroup" aria-label="Velocidad">
                {SPEEDS.map((s) => <button key={s} role="radio" aria-checked={speed === s} className={speed === s ? 'on' : ''} onClick={() => setSpeed(s)}>{Math.round(s * 100)} %</button>)}
              </span>
            </div>
            <div className="row gap wrap">
              <span className="small muted">Qué suena:</span>
              <span className="segmented sm" role="radiogroup" aria-label="Qué suena">
                {([['grabacion', '🎧 La grabación'], ['app', '🎹 El piano de la app'], ['ambas', 'Las dos']] as const).map(([k, l]) => <button key={k} role="radio" aria-checked={src === k} className={src === k ? 'on' : ''} onClick={() => setSrc(k)}>{l}</button>)}
              </span>
              {piano && src !== 'app' && (
                <select value={recTrack} onChange={(e) => setRecTrack(e.target.value as 'mezcla' | 'piano')} aria-label="Pista de la grabación">
                  <option value="mezcla">Grabación completa</option><option value="piano">Solo el piano separado</option>
                </select>
              )}
            </div>
            <div className="row gap wrap">
              <span className="small muted">Manos:</span>
              <span className="segmented sm" role="radiogroup" aria-label="Manos">
                {([['ambas', 'Las dos'], ['izq', 'Izquierda'], ['der', 'Derecha']] as const).map(([k, l]) => <button key={k} role="radio" aria-checked={hands === k} className={hands === k ? 'on' : ''} onClick={() => setHands(k)}>{l}</button>)}
              </span>
              <label className="field inline"><span>División</span>
                <select value={split} onChange={(e) => setSplit(+e.target.value)}>
                  {[52, 55, 57, 60, 62, 64].map((k) => <option key={k} value={k}>{names(pitchFromMidi(k))}{Math.floor(k / 12) - 1}</option>)}
                </select>
              </label>
              <label className="field inline"><span>Notas suaves</span>
                <input type="range" min={0.05} max={0.5} step={0.05} value={minAmp} onChange={(e) => setMinAmp(+e.target.value)} aria-label="Umbral de notas suaves" />
              </label>
              <label className="toggle"><input type="checkbox" checked={dropHarm} onChange={() => setDropHarm(!dropHarm)} /> Quitar ecos de octava</label>
            </div>
            <p className="muted small">«Manos» decide qué toca el piano de la app y qué se ilumina: elige «Derecha» y toca tú la izquierda. «Notas suaves»: súbelo si aparecen notas que no están; bájalo si faltan notas. «Quitar ecos de octava» borra notas que suenan una octava o una 12ª sobre otra más fuerte (a veces son resonancias, pero en el piano muchas son reales).</p>

            <div className={`wait-box ${wait ? 'on' : ''}`}>
              <div className="row gap wrap">
                {!wait ? <button className="btn" onClick={startWait} disabled={!steps.length}>⏸ Modo espera: paso a paso</button> : <button className="btn" onClick={() => setWait(false)}>Salir del modo espera</button>}
                {wait && <>
                  <button className="btn sm" onClick={() => go(step - 1, true)}>◀ Anterior</button>
                  <button className="btn sm primary" onClick={() => go(step, true)}>🔊 Oír este paso</button>
                  <button className="btn sm" onClick={() => go(step + 1, true)}>Siguiente ▶</button>
                </>}
              </div>
              <p className="small muted">{wait
                ? (midiReady(m) ? `Toca las teclas marcadas en tu teclado y la app avanza sola (cualquier octava vale).${sel ? ' Al llegar al final del tramo vuelve a empezar.' : ''}` : 'Sin teclado MIDI: avanza con «Siguiente» y toca cada paso en tu piano mirando el teclado de la pantalla. Conecta tu teclado en «Mi teclado» para que avance solo.')
                : `Recorre el tema${sel ? ' (el tramo marcado)' : ''} acorde por acorde, a tu ritmo: ${steps.length} pasos con ${hands === 'ambas' ? 'las dos manos' : hands === 'izq' ? 'la mano izquierda' : 'la mano derecha'}.`}</p>
            </div>
          </section>

          <section className="card">
            <h3>Cómo sacarlo tal cual</h3>
            <ol className="small steps">
              <li><b>Escucha un tramo</b> (4 a 8 segundos): márcalo arrastrando en la onda y repítelo con la grabación al 50 %.</li>
              <li><b>Compáralo con el piano de la app</b> en «Las dos»: si algo suena distinto, es una nota mal detectada. Sube o baja «Notas suaves».</li>
              <li><b>Una mano a la vez</b>: primero la izquierda (el bajo y los acordes), luego la derecha, en modo espera.</li>
              <li><b>Junta las manos</b> al 50 % y sube la velocidad de a poco hasta el 100 %.</li>
            </ol>
            <p className="muted small">La transcripción es automática (Basic Pitch, de Spotify, en tu equipo): acierta la mayoría de las notas, pero puede agregar ecos o perder notas muy suaves o tapadas por la voz. Tu oído manda. El audio no sale de tu equipo; úsalo para tu estudio personal.</p>
          </section>
        </>
      )}
    </div>
  );
}
