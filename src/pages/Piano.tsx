// Piano: conectar un teclado MIDI, aprender acordes y voicings con el teclado en pantalla iluminado,
// acompañar temas de jazz sencillos y clásicos pop, y sacar los acordes de un video para practicarlos.
import { useEffect, useMemo, useRef, useState } from 'react';
import { BackingPlayer, BackingStyle, STYLE_LABEL } from '../audio/backing';
import { Tone, Voice, ensureAudio, getMix, triggerNotes } from '../audio/engine';
import { MidiState, connectMidi, disconnectMidi, midiReady, onMidiNote, setMidiEcho, useMidi } from '../audio/midiIn';
import { LiveChordListener, LiveState, canCaptureThisTab, progressionFrom } from '../audio/liveChords';
import { isMicClosed, releaseText } from '../audio/mic';
import { analyzeAudio, decodeAudio } from '../audio/studio';
import { Keyboard } from '../instruments/Keyboard';
import type { Mark } from '../instruments/Fretboard';
import { Chord, QUALITIES, chordPcs, degreeInChord, parseChord, voicing } from '../theory/chords';
import { identifyChord, matchChord, pcName } from '../theory/chordId';
import { ChordEvent, keyInterval, parseChart, transposeEvents } from '../theory/progressions';
import { midi, noteName, parseNote, pc } from '../theory/notes';
import { Hands, PianoVoicing, VoicingStyle, keyScale, pianoPart, pianoVoicings, targetNotes } from '../theory/pianoPatterns';
import { NoteRoll } from './studio/NoteRoll';
import { CHORD_FAMILIES, ChordFamilyId, JAZZ_FOR_PIANO, PATTERNS, PIANO_CHECKED, POP_TUNES, PatternId, PianoTune } from '../content/piano';
import { LINKS_CHECKED, tuneById } from '../content/repertoire';
import { youtubeId } from '../content/resources';
import { Card, KEY_OPTIONS, useNames } from '../components/common';
import { KeySelect } from '../components/ExerciseRunner';
import { YouTubeEmbed } from '../components/YouTubeEmbed';
import { useOnStopAll } from '../components/Mixer';
import { PracticeBar, Turn, barFragments, parseFrag } from '../practice/PracticeBar';
import { SpotProvider, useInitialParams, useSpot } from '../practice/spot';
import { replaceParams } from '../router';
import { addEvidence, addXp, logPractice, useAppState } from '../progress/store';
import { trackFeature } from '../telemetry/telemetry';
import { SongStudio } from './piano/SongStudio';

type Tab = 'teclado' | 'acordes' | 'temas' | 'tema' | 'sacar';
const TABS: { id: Tab; label: string; icon: string }[] = [
  { id: 'teclado', label: 'Mi teclado', icon: '🎹' },
  { id: 'acordes', label: 'Acordes', icon: '🧱' },
  { id: 'temas', label: 'Temas: jazz y pop', icon: '🎶' },
  { id: 'tema', label: 'Sacar un tema', icon: '🎧' },
  { id: 'sacar', label: 'Acordes en vivo', icon: '🎬' },
];
const ASCII = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'Ab', 'A', 'Bb', 'B'];
const suffix = (q: string) => (q === 'maj' ? '' : q);

/** Nombre de un acorde (piano: siempre en concierto) respetando letras o solfeo. */
function useChordName() {
  const names = useNames();
  return (c: Chord) => names(c.root) + suffix(c.quality.id);
}

export function PianoPage() {
  return (
    <SpotProvider describe={(p) => {
      const tab = (TABS.find((t) => t.id === p.get('tab'))?.id ?? 'teclado') as Tab;
      const tema = p.get('tema');
      const tune = tema ? POP_TUNES.find((x) => x.id === tema)?.title ?? tuneById(tema)?.title : p.get('prog') ? 'Tu progresión' : null;
      return { id: `piano:${tab}:${tema ?? p.get('prog') ?? ''}`, title: `Piano · ${TABS.find((t) => t.id === tab)!.label}${tune ? `: ${tune}` : ''}`, detail: [p.get('frag') ? `compases ${p.get('frag')}` : null, p.get('bpm') ? `♩ = ${p.get('bpm')}` : null, p.get('tono') ? `en ${p.get('tono')}` : null].filter(Boolean).join(' · ') || 'Donde lo dejaste' };
    }}>
      <PianoBody />
    </SpotProvider>
  );
}

function PianoBody() {
  const params = useInitialParams();
  const [tab, setTabState] = useState<Tab>(() => (TABS.find((t) => t.id === params.get('tab'))?.id ?? 'teclado') as Tab);
  const setTab = (t: Tab) => { setTabState(t); replaceParams({ tab: t === 'teclado' ? null : t, yt: null, tema: null, prog: null, frag: null, bpm: null, bpmBase: null, tono: null, patron: null, manos: null, voicing: null }); };
  const m = useMidi();
  useEffect(() => { trackFeature('piano', { tab }); }, [tab]);
  return (
    <div className="page piano-page">
      <header className="ex-head">
        <span className="eyebrow">Piano y teclados</span>
        <h1>Piano</h1>
        <p className="lead">Conecta tu teclado, aprende acordes con el teclado en pantalla iluminado y acompaña temas de jazz y pop. {midiReady(m) ? '✓ Tu teclado está conectado.' : 'Funciona también sin teclado MIDI.'}</p>
      </header>
      <div className="segmented piano-tabs" role="tablist" aria-label="Secciones de piano">
        {TABS.map((t) => <button key={t.id} role="tab" aria-selected={tab === t.id} className={tab === t.id ? 'on' : ''} onClick={() => setTab(t.id)}><span aria-hidden="true">{t.icon}</span> {t.label}</button>)}
      </div>
      {tab === 'teclado' && <MyKeyboard />}
      {tab === 'acordes' && <ChordTrainer />}
      {tab === 'temas' && <TunesPractice />}
      {tab === 'tema' && <SongStudio initialUrl={params.get('yt') ? `https://www.youtube.com/watch?v=${params.get('yt')}` : undefined} />}
      {tab === 'sacar' && <ChordFinder />}
    </div>
  );
}

// ======================================================================== conexión MIDI
export function MidiConnect({ compact }: { compact?: boolean }) {
  const m = useMidi();
  const dev = m.devices[0];
  if (m.status === 'unsupported') return (
    <div className={`midi-card warnish ${compact ? 'compact' : ''}`}>
      <b>🎹 Este navegador no admite teclados MIDI.</b>
      <span className="small">Usa Chrome o Edge en el computador, o Chrome en Android. En iPhone y iPad (Safari) no es posible: practica igual con el teclado en pantalla.</span>
    </div>
  );
  return (
    <div className={`midi-card ${midiReady(m) ? 'ok' : ''} ${compact ? 'compact' : ''}`}>
      <div className="mc-row">
        <span className="mc-state" role="status">
          {m.status === 'on' && dev ? <>✓ Conectado: <b>{dev.name}</b>{m.devices.length > 1 && ` (+${m.devices.length - 1})`}</>
            : m.status === 'on' ? <>Permiso concedido, pero no veo ningún teclado. Revisa el cable o enciéndelo: aparecerá solo.</>
            : m.status === 'asking' ? <>Acepta el permiso del navegador para usar dispositivos MIDI…</>
            : m.status === 'denied' ? <>El navegador bloqueó el acceso MIDI. Actívalo en el candado de la barra de direcciones (MIDI → Permitir) y vuelve a intentarlo.</>
            : m.status === 'error' ? <>No se pudo conectar ({m.error}).</>
            : <>Conecta tu teclado por USB (o Bluetooth MIDI) y pulsa «Conectar».</>}
        </span>
        {m.status === 'on' ? <button className="btn sm" onClick={disconnectMidi}>Desconectar</button> : <button className="btn primary" onClick={() => void connectMidi()} disabled={m.status === 'asking'}>🎹 Conectar mi teclado</button>}
      </div>
      {m.status === 'on' && (
        <label className="toggle"><input type="checkbox" checked={m.echo} onChange={(e) => setMidiEcho(e.target.checked)} />Sonar con el piano de la app (para teclados sin altavoces)</label>
      )}
    </div>
  );
}

// ======================================================================== mi teclado
function MyKeyboard() {
  const m = useMidi();
  const names = useNames();
  const [picked, setPicked] = useState<number[]>([]);
  const live = midiReady(m) && m.sounding.length > 0;
  const notes = live ? m.sounding : picked;
  const id = identifyChord(notes);
  const toggle = async (k: number) => {
    await ensureAudio();
    triggerNotes('piano', [k], 0.8);
    setPicked((p) => (p.includes(k) ? p.filter((x) => x !== k) : [...p, k].sort((a, b) => a - b)));
  };
  return (
    <>
      <MidiConnect />
      <section className="card live-kb">
        <div className="lk-head">
          <div className="lk-chord" aria-live="polite">
            <small>{live ? 'Estás tocando' : picked.length ? 'Acorde armado en pantalla' : 'Toca un acorde'}</small>
            <b>{id ? id.symbol.replace(/b(?=\d|m|$|\/)/g, '♭').replace(/#/g, '♯') : notes.length ? '—' : '…'}</b>
            {id && <span className="small muted">{id.position}{id.no5 ? ' · sin la 5ª' : ''}</span>}
          </div>
          <div className="lk-notes small">
            {notes.length ? notes.map((k) => <span key={k} className="pill">{names(pitchName(k))}</span>) : <span className="muted">{midiReady(m) ? 'Presiona varias teclas a la vez.' : 'Sin teclado: toca las teclas en pantalla para armar un acorde.'}</span>}
            {m.sustain && <span className="pill">Pedal ▼</span>}
          </div>
          {!live && picked.length > 0 && <button className="btn sm" onClick={() => setPicked([])}>Borrar</button>}
        </div>
        <Keyboard low={36} high={96} pressed={notes} onPlay={toggle} pressedLabel={(k) => names(pitchName(k))} />
        <p className="small muted">Las teclas que tocas se iluminan y la app te dice qué acorde formas (tríadas, séptimas, inversiones). Con el pedal, también cuentan las notas que siguen sonando.</p>
      </section>
      <Card title="Consejos para conectar tu teclado">
        <ul className="small">
          <li><b>USB:</b> la mayoría de teclados digitales tienen un puerto «USB to Host». Con un cable USB-B (o USB-C) al computador funciona sin instalar nada.</li>
          <li><b>Bluetooth MIDI:</b> en Android, vincúlalo desde Ajustes; en computador, algunos teclados requieren la app del fabricante.</li>
          <li><b>Sin sonido del teclado:</b> activa «Sonar con el piano de la app».</li>
          <li><b>Funciona en</b> Chrome, Edge y Opera en computador, y Chrome en Android. Safari (Mac, iPhone y iPad) no admite MIDI en el navegador.</li>
          <li>MIDI es más preciso que el micrófono: reconoce cada tecla al instante, incluso en pasajes rápidos.</li>
        </ul>
      </Card>
    </>
  );
}
const pitchName = (m: number) => parseNote(ASCII[((m % 12) + 12) % 12]);

// ======================================================================== entrenador de acordes
interface DrillState { i: number; ok: number; total: number; t0: number; done?: boolean; misses: number }

function ChordTrainer() {
  const params = useInitialParams();
  const spot = useSpot();
  const m = useMidi();
  const names = useNames();
  const cname = useChordName();
  const [fam, setFamState] = useState<ChordFamilyId>(() => (CHORD_FAMILIES.find((f) => f.id === params.get('familia'))?.id ?? 'triadas'));
  const family = CHORD_FAMILIES.find((f) => f.id === fam)!;
  const [root, setRoot] = useState(() => { const r = params.get('raiz'); return r && KEY_OPTIONS.includes(r) ? r : 'C'; });
  const [qual, setQual] = useState(family.qualities[0]);
  const [inv, setInv] = useState(0);
  const [drill, setDrill] = useState<DrillState | null>(null);
  const [queue, setQueue] = useState<{ root: string; qual: string; inv: number }[]>([]);
  const [flash, setFlash] = useState(false);
  const setFam = (f: ChordFamilyId) => { setFamState(f); setQual(CHORD_FAMILIES.find((x) => x.id === f)!.qualities[0]); setInv(0); setDrill(null); spot?.set({ familia: f }); };
  const cur = drill && !drill.done ? queue[drill.i] : { root, qual, inv };
  const chord = parseChord(cur.root + cur.qual);
  const lh = family.voicing === 'shell137' || family.voicing === 'rootlessA';
  const notes = useMemo(() => {
    if (family.voicing === 'inversions') {
      const base = voicing(chord, cur.inv === 0 ? 'root' : cur.inv === 1 ? 'inv1' : 'inv2', 60).map(midi);
      return base;
    }
    return voicing(chord, family.voicing === 'root' ? 'root' : family.voicing, lh ? 50 : 60).map(midi);
  }, [chord.root.letter, chord.root.acc, chord.quality.id, family.voicing, cur.inv]); // eslint-disable-line react-hooks/exhaustive-deps
  const exact = new Map<number, Mark>(notes.map((k) => {
    const deg = degreeInChord(chord, ((k % 12) + 12) % 12) ?? '9';
    return [k, { label: deg === '1' ? 'R' : deg, role: deg === '1' ? 'root' : deg === '3' || deg === 'b3' || deg === '7' || deg === 'b7' ? 'guide' : 'chord' }];
  }));
  const bass = family.voicing === 'inversions' ? ((notes[0] % 12) + 12) % 12 : undefined;
  const res = midiReady(m) && m.held.length ? matchChord(m.held, chord, { rootOptional: family.voicing === 'rootlessA', bass }) : null;
  /** el acorde junto y luego desplegado nota a nota */
  const play = async () => {
    await ensureAudio();
    const t = Tone.now() + 0.05;
    triggerNotes('piano', notes, 1.2, t);
    notes.forEach((k, i) => triggerNotes('piano', [k], 0.5, t + 1.4 + i * 0.32, 0.7));
  };
  const startDrill = () => {
    const roots = ['C', 'F', 'G', 'D', 'Bb', 'A', 'Eb', 'E', 'Ab', 'B', 'Db', 'F#'];
    const q: { root: string; qual: string; inv: number }[] = [];
    for (let k = 0; k < 10; k++) q.push({ root: roots[Math.floor(Math.random() * roots.length)], qual: family.qualities[Math.floor(Math.random() * family.qualities.length)], inv: family.voicing === 'inversions' ? Math.floor(Math.random() * 3) : 0 });
    setQueue(q);
    setDrill({ i: 0, ok: 0, total: q.length, t0: performance.now(), misses: 0 });
  };
  const next = (correct: boolean) => {
    if (!drill) return;
    const ok = drill.ok + (correct ? 1 : 0);
    if (drill.i + 1 >= drill.total) {
      setDrill({ ...drill, ok, done: true });
      addXp(10);
      logPractice('piano', Math.max(1, Math.round((performance.now() - drill.t0) / 60000)));
      addEvidence('piano', 'acordes', { source: midiReady(m) ? 'deteccion' : 'autoevaluacion', value: Math.round((ok / drill.total) * 100), note: `Reto de acordes: ${family.name}` });
    } else setDrill({ ...drill, ok, i: drill.i + 1 });
  };
  // con teclado MIDI: al formar el acorde correcto se marca y (en el reto) pasa al siguiente
  const okRef = useRef(false);
  useEffect(() => {
    const ok = !!res?.ok;
    if (ok && !okRef.current) {
      setFlash(true);
      window.setTimeout(() => setFlash(false), 600);
      if (drill && !drill.done) window.setTimeout(() => next(true), 450);
    }
    okRef.current = ok;
  }, [res?.ok]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => onMidiNote((e) => {
    if (e.type !== 'on' || !drill || drill.done) return;
    if (!chordPcs(chord).includes(((e.midi % 12) + 12) % 12) && !(family.voicing === 'rootlessA')) setDrill((d) => (d ? { ...d, misses: d.misses + 1 } : d));
  }), [drill, chord]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <>
      <div className="family-grid" role="radiogroup" aria-label="Tipo de acordes">
        {CHORD_FAMILIES.map((f) => (
          <button key={f.id} role="radio" aria-checked={fam === f.id} className={`seg-card fam ${fam === f.id ? 'on' : ''}`} onClick={() => setFam(f.id)}>
            <b>{f.name}{fam === f.id && ' ✓'}</b><small>{f.level} · {f.hand}</small>
          </button>
        ))}
      </div>
      <p className="hint small">{family.what} <b>Digitación:</b> {family.fingering}</p>
      {!drill || drill.done ? (
        <div className="ct-controls">
          <div className="chip-row" role="radiogroup" aria-label="Fundamental">
            {['C', 'Db', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'Ab', 'A', 'Bb', 'B'].map((r) => <button key={r} role="radio" aria-checked={root === r} className={`chip ${root === r ? 'on' : ''}`} onClick={() => { setRoot(r); spot?.set({ raiz: r === 'C' ? null : r }); }}>{names(parseNote(r))}</button>)}
          </div>
          <div className="chip-row" role="radiogroup" aria-label="Tipo">
            {family.qualities.map((q) => <button key={q} role="radio" aria-checked={qual === q} className={`chip big ${qual === q ? 'on' : ''}`} onClick={() => setQual(q)}>{cname(parseChord(root + q))}</button>)}
            {family.voicing === 'inversions' && ['Fundamental', '1ª inversión', '2ª inversión'].map((n, k) => <button key={n} className={`chip ${inv === k ? 'on' : ''}`} onClick={() => setInv(k)}>{n}</button>)}
          </div>
        </div>
      ) : (
        <p className="drill-head"><b>Reto · acorde {drill.i + 1} de {drill.total}</b> · aciertos {drill.ok} {drill.misses > 0 && <span className="muted">· notas equivocadas: {drill.misses}</span>}</p>
      )}
      <section className={`card chord-card ${flash ? 'flash' : ''}`}>
        <div className="cc-top">
          <div>
            <span className="cc-name">{cname(chord)}{family.voicing === 'inversions' && cur.inv ? ` · ${cur.inv === 1 ? '1ª' : '2ª'} inversión` : ''}</span>
            <span className="small muted">{QUALITIES.find((q) => q.id === chord.quality.id)?.name} · {family.hand}: {notes.map((k) => names(pitchName(k))).join(' – ')}</span>
          </div>
          <button className="btn" onClick={play}>▶ Escuchar</button>
        </div>
        <Keyboard low={lh ? 36 : 48} high={lh ? 72 : 84} fit exact={exact} pressed={m.held} targetPcs={notes.map((k) => k % 12)} pressedLabel={(k) => names(pitchName(k))} onPlay={async (k) => { await ensureAudio(); triggerNotes('piano', [k], 0.8); }} />
        <div className="cc-feedback" aria-live="polite">
          {!midiReady(m) ? <span className="small muted">Sin teclado MIDI: toca el acorde en tu instrumento mirando las teclas marcadas. {drill && !drill.done ? 'Luego marca si te salió.' : ''}</span>
            : !m.held.length ? <span className="small">Toca el acorde en tu teclado: las teclas correctas se pintan de verde.</span>
            : res?.ok ? <b className="ok">✓ ¡Bien! {cname(chord)}</b>
            : <span className="small">{res?.missing.length ? `Falta ${res.missing.join(', ')}. ` : ''}{res?.extra.length ? `Sobra: ${res.extra.map((p) => pcName(p)).join(', ')}.` : ''}</span>}
        </div>
        <p className="small muted legend-keys"><i className="lg r" /> fundamental <i className="lg g" /> 3ª y 7ª <i className="lg c" /> otras notas {midiReady(m) && <><i className="lg hit" /> bien tocada <i className="lg miss" /> sobra</>}</p>
      </section>
      {drill && !drill.done ? (
        <div className="row gap wrap">
          {!midiReady(m) && <><button className="btn primary" onClick={() => next(true)}>✓ Me salió</button><button className="btn" onClick={() => next(false)}>✗ No me salió</button></>}
          {midiReady(m) && <button className="btn" onClick={() => next(false)}>Saltar este acorde</button>}
          <button className="btn" onClick={() => setDrill(null)}>Terminar el reto</button>
        </div>
      ) : (
        <div className="row gap wrap">
          <button className="btn primary" onClick={startDrill}>🎯 Reto: 10 acordes al azar</button>
          {drill?.done && <span className="ok">Resultado: {drill.ok} de {drill.total} en {Math.round((performance.now() - drill.t0) / 1000)} s · +10 XP</span>}
        </div>
      )}
      {!midiReady(m) && <MidiConnect compact />}
    </>
  );
}

// ======================================================================== temas: jazz y pop
interface TuneLike { id: string; title: string; subtitle: string; key: string; style: BackingStyle; practiceTempo: number; chart: string; sections: { label: string; fromBar: number; toBar: number }[]; pattern: PatternId; jazz: boolean; about: string; tips: string[]; versionNote?: string; sources?: string[]; videos: PianoTune['videos']; tuneId?: string; bass?: string; hands?: string; rh?: number; rhFirst?: number }

function tuneList(): TuneLike[] {
  const pop: TuneLike[] = POP_TUNES.map((t) => ({ id: t.id, title: t.title, subtitle: `${t.artist} · ${t.year}`, key: t.key, style: t.style, practiceTempo: t.practiceTempo, chart: t.chart, sections: t.sections, pattern: t.pattern, jazz: false, about: t.about, tips: t.tips, versionNote: t.versionNote, sources: t.sources, videos: t.videos, bass: t.bass, hands: t.hands, rh: t.rh, rhFirst: t.rhFirst }));
  const jazz: TuneLike[] = JAZZ_FOR_PIANO.map((j) => {
    const t = tuneById(j.tuneId)!;
    return { id: t.id, title: t.title, subtitle: `${t.composer} · ${t.year}`, key: t.key, style: t.style, practiceTempo: Math.min(t.practiceTempo, 110), chart: t.chart, sections: t.sections, pattern: j.pattern, jazz: true, about: j.why, tips: t.tips.slice(0, 3), versionNote: t.versionNote, videos: t.recording.youtube, tuneId: t.id };
  }).filter((x) => x.chart);
  return [...pop, ...jazz];
}

function customTune(prog: string): TuneLike | null {
  const syms = prog.split(/[\s|,]+/).filter(Boolean).filter((s) => { try { parseChord(s); return true; } catch { return false; } }).slice(0, 32);
  if (!syms.length) return null;
  const first = parseChord(syms[0]);
  return { id: 'mio', title: 'Tu progresión', subtitle: 'Acordes sacados de un video o escritos por ti', key: noteName(first.root) + (first.quality.id.startsWith('m') && !first.quality.id.startsWith('maj') ? 'm' : ''), style: 'pop', practiceTempo: 90, chart: syms.join(' | ') + ' |', sections: [], pattern: 'bloques', jazz: false, about: 'Un acorde por compás. Corrige los acordes en «Acordes en vivo» si la detección se equivocó.', tips: ['Empieza en «Modo espera»: avanza solo cuando tocas cada acorde.', 'Luego pon «Tocar con la base» a un tempo lento.'], videos: [] };
}

interface WaitState { i: number; t0: number; wrong: number; done?: boolean }

function TunesPractice() {
  const params = useInitialParams();
  const spot = useSpot();
  const app = useAppState();
  const m = useMidi();
  const names = useNames();
  const cname = useChordName();
  const all = useMemo(tuneList, []);
  const custom = useMemo(() => (params.get('prog') ? customTune(params.get('prog')!) : null), [params]);
  const [sel, setSelState] = useState<string | null>(() => params.get('tema') ?? (custom ? 'mio' : null));
  const tune = sel === 'mio' ? custom : all.find((x) => x.id === sel) ?? null;
  const setSel = (id: string | null) => { setSelState(id); spot?.set({ tema: id === 'mio' ? null : id, frag: null, bpm: null, bpmBase: null, tono: null, patron: null, manos: null, voicing: null }); window.scrollTo(0, 0); };
  if (!tune) return (
    <>
      {custom && <button className="tune-card mine" onClick={() => setSel('mio')}><b>🎬 Tu progresión</b><small>{custom.chart.replace(/ \|/g, ' ').trim()}</small></button>}
      <h2 className="sec-title">Clásicos pop</h2>
      <p className="small muted">Solo los acordes (la armonía no tiene derechos de autor) y la grabación oficial para escuchar el tema. Cifrados contrastados con varias fuentes el {fmtDate(PIANO_CHECKED)}.</p>
      <div className="tune-grid">{all.filter((t) => !t.jazz).map((t) => <TuneCard key={t.id} t={t} onOpen={() => setSel(t.id)} />)}</div>
      <h2 className="sec-title">Jazz sencillo</h2>
      <p className="small muted">Temas del repertorio, ordenados por dificultad para el piano, con shells y voicings sin fundamental.</p>
      <div className="tune-grid">{all.filter((t) => t.jazz).map((t) => <TuneCard key={t.id} t={t} onOpen={() => setSel(t.id)} />)}</div>
    </>
  );
  return <TuneView key={tune.id} tune={tune} onBack={() => setSel(null)} midi={m} names={names} cname={cname} plan={app.settings.plan} />;
}

const fmtDate = (d: string) => new Date(d + 'T12:00:00').toLocaleDateString('es', { day: 'numeric', month: 'long', year: 'numeric' });

function TuneCard({ t, onOpen }: { t: TuneLike; onOpen: () => void }) {
  const chords = [...new Set(t.chart.split(/[\s|]+/).filter(Boolean))];
  return (
    <button className={`tune-card st-${t.style}`} onClick={onOpen}>
      <span className="tc-style">{t.jazz ? 'Jazz' : 'Pop'} · {PATTERNS[t.pattern].name}</span>
      <h3>{t.title}</h3>
      <p className="tc-by">{t.subtitle}</p>
      <p className="tc-key small">{chords.slice(0, 6).join(' · ')}{chords.length > 6 ? ' …' : ''}</p>
      {t.versionNote && <span className="pill">Versión simplificada</span>}
      <span className="tc-go">Practicar ›</span>
    </button>
  );
}

function TuneView({ tune, onBack, midi: ms, names, cname }: { tune: TuneLike; onBack: () => void; midi: MidiState; names: (n: ReturnType<typeof parseNote>) => string; cname: (c: Chord) => string; plan: string }) {
  const params = useInitialParams();
  const spot = useSpot();
  const origRoot = tune.key.replace(/m$/, '');
  const [key, setKeyState] = useState(() => { const k = params.get('tono'); return k && KEY_OPTIONS.includes(k) ? k : origRoot; });
  const [pattern, setPatternState] = useState<PatternId>(() => { const p = params.get('patron') as PatternId; return p && PATTERNS[p] ? p : tune.pattern; });
  const [vstyle, setVstyleState] = useState<VoicingStyle>(() => { const v = params.get('voicing') as VoicingStyle; return tune.jazz ? (v === 'rootless' ? 'rootless' : 'shells') : 'pop'; });
  const [hands, setHandsState] = useState<Hands>(() => { const h = params.get('manos') as Hands; return h === 'izq' || h === 'der' ? h : 'ambas'; });
  const setKey = (k: string) => { stop(); setKeyState(k); spot?.set({ tono: k === origRoot ? null : k }); };
  const setPattern = (p: PatternId) => { stop(); setPatternState(p); spot?.set({ patron: p === tune.pattern ? null : p }); };
  const setVstyle = (v: VoicingStyle) => { stop(); setVstyleState(v); spot?.set({ voicing: v === 'shells' ? null : v }); };
  const setHands = (h: Hands) => { stop(); setHandsState(h); spot?.set({ manos: h === 'ambas' ? null : h }); };

  const allEvents = useMemo<ChordEvent[]>(() => transposeEvents(parseChart(tune.chart), keyInterval(parseNote(origRoot), parseNote(key))), [tune.chart, key]); // eslint-disable-line react-hooks/exhaustive-deps
  const totalBars = Math.max(1, Math.ceil(allEvents.reduce((s, e) => s + e.beats, 0) / 4));
  const fragments = useMemo(() => barFragments(totalBars, tune.sections), [totalBars, tune.sections]);
  const [frag, setFragState] = useState(() => { const f = params.get('frag'); return f && fragments.some((x) => x.id === f) ? f : 'all'; });
  const range = parseFrag(frag, totalBars);
  const offsetIdx = range ? Math.max(0, allEvents.findIndex((e) => e.bar >= range[0] - 1)) : 0;
  const events = useMemo(() => (range ? allEvents.filter((e) => e.bar >= range[0] - 1 && e.bar <= range[1] - 1).map((e) => ({ ...e, bar: e.bar - (range[0] - 1) })) : allEvents), [allEvents, frag]); // eslint-disable-line react-hooks/exhaustive-deps
  // bajo de cada acorde (G/B…), transpuesto a la tonalidad elegida
  const bassPcs = useMemo<(number | null)[]>(() => {
    const toks = tune.bass?.split(/\s+/) ?? [];
    const shift = keyInterval(parseNote(origRoot), parseNote(key)).semitones;
    return allEvents.map((_, i) => (toks[i] && toks[i] !== '-' ? (((pc(parseNote(toks[i])) + shift) % 12) + 12) % 12 : null));
  }, [tune.bass, allEvents, key]); // eslint-disable-line react-hooks/exhaustive-deps
  const voicings = useMemo<PianoVoicing[]>(() => pianoVoicings(allEvents, vstyle, bassPcs, tune.rh, tune.rhFirst), [allEvents, vstyle, bassPcs, tune.rh, tune.rhFirst]);
  const scale = useMemo(() => keyScale(pc(parseNote(key)), tune.key.endsWith('m')), [key, tune.key]);
  const slash = (i: number) => (bassPcs[i] !== null && bassPcs[i] !== undefined && bassPcs[i] !== pc(allEvents[i].chord.root) ? `/${names(parseNote(ASCII[bassPcs[i]!]))}` : '');
  const savedBpm = Number(params.get('bpm'));
  const [bpm, setBpmState] = useState(() => (params.get('bpmBase') === String(tune.practiceTempo) && savedBpm >= 40 && savedBpm <= 220 ? savedBpm : tune.practiceTempo));
  const [playing, setPlaying] = useState<'example' | 'base' | null>(null);
  const [st, setSt] = useState<{ ci: number; bar: number | null; count: number | null } | null>(null);
  const [beats, setBeats] = useState(0);
  const [wait, setWait] = useState<WaitState | null>(null);
  const [playBeat, setPlayBeat] = useState<number | null>(null); // tiempo del ejemplo que suena (para ver cada mano)
  const player = useRef<BackingPlayer | null>(null);
  const reset = () => { setPlaying(null); setSt(null); setPlayBeat(null); };
  useOnStopAll(reset);
  useEffect(() => () => player.current?.stop(), []);
  function stop() { player.current?.stop(); reset(); }

  const start = async (mode: 'example' | 'base') => {
    setWait(null);
    player.current?.stop(true);
    spot?.started();
    setBeats(0);
    setSt({ ci: offsetIdx, bar: null, count: 1 });
    const vs = voicings.slice(offsetIdx, offsetIdx + events.length);
    const part = mode === 'example' ? pianoPart(events, vs, pattern, hands, scale) : [];
    const keysVoice = getMix().keys as Voice;
    const p = new BackingPlayer({
      style: tune.style, bpm, countIn: true, metronome: false, label: `${tune.title} · ${mode === 'example' ? 'ejemplo de piano' : 'tocar con la base'}`,
      melodyVoice: keysVoice, melodyOn: true, mute: { piano: true, guitar: true, bass: mode === 'example' }, // en el ejemplo el bajo lo toca la izquierda
      onStop: reset,
      onMelodyNote: (i) => setPlayBeat(part[i]?.beat ?? null),
      onChord: (i) => setSt((x) => (x ? { ...x, ci: i + offsetIdx } : x)),
      onBeat: (b) => {
        if (b < 0) { setSt((x) => (x ? { ...x, count: b + 5 } : x)); return; }
        if (mode === 'base') setBeats((x) => x + 1);
        setSt((x) => (x ? { ...x, count: null, bar: (range ? range[0] - 1 : 0) + Math.floor(b / 4) + 1 } : x));
      },
    });
    player.current = p;
    await p.start(events, part.map((n) => ({ beat: n.beat, dur: n.dur, midi: n.midi, vel: n.vel })));
    setPlaying(mode);
  };
  const setBpm = (n: number) => { setBpmState(n); player.current?.setTempo(n); spot?.set(n === tune.practiceTempo ? { bpm: null, bpmBase: null } : { bpm: n, bpmBase: tune.practiceTempo }); };
  const changeFrag = (id: string) => { stop(); setWait(null); setFragState(id); spot?.set({ frag: id === 'all' ? null : id }); };

  // ----- modo espera -----
  const waitIdx = wait && !wait.done ? offsetIdx + wait.i : null;
  const curIdx = waitIdx ?? st?.ci ?? offsetIdx;
  const cur = allEvents[curIdx];
  const nextIdx = waitIdx !== null ? (wait!.i + 1 < events.length ? waitIdx + 1 : null) : offsetIdx + ((curIdx - offsetIdx + 1) % events.length);
  const target = targetNotes(voicings[curIdx], hands);
  const displayPart = useMemo(() => pianoPart(events, voicings.slice(offsetIdx, offsetIdx + events.length), pattern, 'ambas', scale), [events, voicings, offsetIdx, pattern, scale]);
  const preview = nextIdx !== null && (playing || wait) ? targetNotes(voicings[nextIdx], hands) : [];
  const isOk = (held: number[]) => {
    if (!held.length) return false;
    if (vstyle === 'pop' && hands === 'izq') return held.some((k) => k % 12 === pc(cur.chord.root));
    return matchChord(held, cur.chord, { rootOptional: vstyle === 'rootless' }).ok;
  };
  const okRef = useRef(false);
  useEffect(() => {
    if (!wait || wait.done) return;
    const ok = isOk(ms.held);
    if (ok && !okRef.current) {
      window.setTimeout(() => setWait((w) => {
        if (!w || w.done) return w;
        if (w.i + 1 >= events.length) {
          addXp(10);
          logPractice('piano', Math.max(1, Math.round((performance.now() - w.t0) / 60000)));
          addEvidence('piano', 'p_acompanamiento', { source: 'deteccion', value: Math.max(30, 100 - w.wrong * 5), note: `Modo espera: ${tune.title}` });
          return { ...w, done: true };
        }
        return { ...w, i: w.i + 1 };
      }), 250);
    }
    okRef.current = ok;
  }, [ms.held]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => onMidiNote((e) => {
    if (e.type !== 'on') return;
    setWait((w) => {
      if (!w || w.done) return w;
      const ev = allEvents[offsetIdx + w.i];
      const okPcs = new Set([...chordPcs(ev.chord), (pc(ev.chord.root) + 2) % 12]);
      return okPcs.has(((e.midi % 12) + 12) % 12) ? w : { ...w, wrong: w.wrong + 1 };
    });
  }), [allEvents, offsetIdx]);

  // rango del teclado: de la nota más grave a la más aguda del tema (al menos dos octavas)
  const kbRange = useMemo(() => {
    const allN = [...voicings.flatMap((v) => [...v.lh, ...v.rh]), ...displayPart.map((n) => n.midi)];
    let lo = Math.floor(Math.min(...allN) / 12) * 12;
    let hi = Math.ceil((Math.max(...allN) + 1) / 12) * 12;
    if (hi - lo < 24) hi = lo + 24;
    if (!isFinite(lo)) { lo = 36; hi = 84; }
    return [lo, hi] as const;
  }, [voicings, displayPart]);
  const exact = new Map<number, Mark>(target.map((k) => {
    const deg = degreeInChord(cur.chord, ((k % 12) + 12) % 12) ?? '9';
    return [k, { label: deg === '1' ? 'R' : deg, role: deg === '1' ? 'root' : deg === '3' || deg === 'b3' || deg === '7' || deg === 'b7' ? 'guide' : 'chord' }];
  }));
  if (playing === 'example' && playBeat !== null) {
    exact.clear();
    for (const n of displayPart) {
      if (n.beat > playBeat + 1e-6 || n.beat + Math.max(n.dur, 0.3) <= playBeat) continue;
      const off = (hands === 'izq' && n.hand === 'rh') || (hands === 'der' && n.hand === 'lh');
      if (!off) exact.set(n.midi, { label: n.hand === 'lh' ? 'I' : 'D', role: n.hand });
    }
  }
  const bars: { idx: number; ev: ChordEvent }[][] = [];
  allEvents.forEach((ev, idx) => (bars[ev.bar] ??= []).push({ idx, ev }));
  const patterns = (Object.keys(PATTERNS) as PatternId[]).filter((p) => PATTERNS[p].jazz === tune.jazz || p === 'bloques');
  const turn: Turn = playing === 'example' ? 'escucha' : 'tu';

  return (
    <>
      <div className="row between wrap">
        <button className="link back" onClick={onBack}>← Temas</button>
        {tune.tuneId && <a className="link-chip" href={`#/tema/${tune.tuneId}`}>🎼 Este tema en Repertorio</a>}
      </div>
      <header className="ex-head">
        <span className="eyebrow">{tune.jazz ? 'Jazz sencillo' : 'Clásico pop'} · tonalidad original {tune.key}</span>
        <h1>{tune.title}</h1>
        <p className="muted">{tune.subtitle}</p>
        <p>{tune.about}</p>
      </header>
      {tune.versionNote && <p className="warn small">ℹ {tune.versionNote}</p>}
      {!tune.jazz && tune.id !== 'mio' && (
        <div className="card hint-card">
          <p className="small"><b>¿Lo quieres tal cual suena en el disco?</b> Esta es una base para practicar los acordes. En «Sacar un tema» la app escucha la grabación y escribe cada nota del piano, con las dos manos, para que la estudies lento, por tramos y con tu teclado.</p>
          <a className="btn sm primary" href={`#/piano?tab=tema${tune.videos[0] ? `&yt=${tune.videos[0].id}` : ''}`}>🎧 Sacarlo de la grabación</a>
        </div>
      )}
      {tune.videos.length > 0 && (
        <details className="card ref-video">
          <summary><b>🎧 Grabación de referencia</b> <span className="small muted">(video oficial; la app no descarga audio)</span></summary>
          <YouTubeEmbed key={tune.id} videos={tune.videos} query={`${tune.title} ${tune.subtitle.split(' · ')[0]}`} checked={tune.jazz ? LINKS_CHECKED : PIANO_CHECKED} />
        </details>
      )}
      <div className="tune-controls">
        <KeySelect value={key} onChange={setKey} label="Tonalidad" />
        <label className="field inline"><span>Patrón</span>
          <select value={pattern} onChange={(e) => setPattern(e.target.value as PatternId)}>{patterns.map((p) => <option key={p} value={p}>{PATTERNS[p].name}</option>)}</select>
        </label>
        {tune.jazz ? (
          <label className="field inline"><span>Voicing (mano izquierda)</span>
            <select value={vstyle} onChange={(e) => setVstyle(e.target.value as VoicingStyle)}><option value="shells">Shells 1-3-7</option><option value="rootless">Sin fundamental (A/B)</option></select>
          </label>
        ) : (
          <div className="field inline"><span>Manos</span>
            <div className="segmented sm" role="radiogroup" aria-label="Manos">
              {(['ambas', 'izq', 'der'] as Hands[]).map((h) => <button key={h} role="radio" aria-checked={hands === h} className={hands === h ? 'on' : ''} onClick={() => setHands(h)}>{h === 'ambas' ? 'Ambas' : h === 'izq' ? 'Izquierda' : 'Derecha'}</button>)}
            </div>
          </div>
        )}
      </div>
      <section className="card hands-card" aria-label="Qué hace cada mano">
        <h3>Qué hace cada mano <span className="small muted">· {PATTERNS[pattern].name}</span></h3>
        {tune.hands && pattern === tune.pattern && <p className="small">{tune.hands}</p>}
        <div className="hands-grid">
          <p className="small"><span className="hand-tag lh">Mano izquierda</span> {PATTERNS[pattern].lh}</p>
          <p className="small"><span className="hand-tag rh">Mano derecha</span> {PATTERNS[pattern].rh}</p>
        </div>
        {(() => {
          // las notas del ejemplo, compás a compás: azul = izquierda, dorado = derecha
          const from = playBeat !== null ? Math.floor(playBeat / 8) * 8 : 0;
          const shown = displayPart.map((n) => ({ midi: n.midi, start: n.beat, dur: n.dur, hand: n.hand }));
          const total = events.reduce((a, e) => a + e.beats, 0);
          return <NoteRoll notes={shown} t0={from} t1={Math.min(total, from + 8)} pos={playBeat ?? -1} hands={hands} height={170} />;
        })()}
        <p className="muted small">El rollo muestra dos compases del ejemplo: cada barra es una nota (más arriba = más aguda, más larga = dura más). Pulsa «Escuchar ejemplo» y míralo avanzar; con «Manos» eliges cuál suena y cuál tocas tú.</p>
      </section>
      <section className="card tune-kb">
        <div className="tk-now">
          <div><small>{wait && !wait.done ? `Modo espera · acorde ${wait.i + 1} de ${events.length}` : playing ? 'Ahora' : 'Primer acorde'}</small><b>{cur && cname(cur.chord) + slash(curIdx)}</b></div>
          {nextIdx !== null && (playing || (wait && !wait.done)) && <div className="tk-next"><small>Siguiente</small><b>{cname(allEvents[nextIdx].chord) + slash(nextIdx)}</b></div>}
          <div className="tk-notes small">{target.map((k) => names(pitchName(k))).join(' – ')}</div>
        </div>
        <Keyboard low={kbRange[0]} high={kbRange[1]} fit exact={exact} pressed={ms.held} targetPcs={midiReady(ms) ? target.map((k) => k % 12) : null} preview={preview} pressedLabel={(k) => names(pitchName(k))} />
        {wait && !wait.done && midiReady(ms) && ms.held.length > 0 && !isOk(ms.held) && (
          <p className="small">{(() => { const r = matchChord(ms.held, cur.chord, { rootOptional: vstyle === 'rootless' }); return `${r.missing.length ? `Falta ${r.missing.join(', ')}. ` : ''}${r.extra.length ? `Sobra: ${r.extra.map((p) => pcName(p)).join(', ')}.` : ''}`; })()}</p>
        )}
      </section>
      <PracticeBar
        playing={playing}
        onExample={() => start('example')}
        onBase={() => start('base')}
        onStop={stop}
        bpm={bpm}
        onBpm={setBpm}
        max={200}
        fragments={fragments}
        frag={frag}
        onFrag={changeFrag}
        status={st && { turn, bar: st.bar, bars: totalBars, count: st.count, chord: cur && cname(cur.chord), next: nextIdx !== null ? cname(allEvents[nextIdx].chord) : undefined }}
        hideLayers={['melody']}
        readingAids={<p className="small muted">En el teclado: R = fundamental, 3 y 7 (notas guía) en otro color; el acorde siguiente aparece tenue. Mientras suena el ejemplo, cada tecla dice qué mano la toca (I = izquierda en azul, D = derecha en dorado). Estilo de la base: {STYLE_LABEL[tune.style]}.</p>}
        attempt={{ context: `Piano: ${tune.title}`, beatsPlayed: beats, skills: ['p_acompanamiento'] }}
      />
      <div className="chart piano-chart">
        {bars.map((bar, bi) => (
          <div key={bi} className={`bar ${range && (bi < range[0] - 1 || bi > range[1] - 1) ? 'out' : ''}`}>
            {tune.sections.find((s) => s.fromBar === bi) && <span className="sec">{tune.sections.find((s) => s.fromBar === bi)!.label}</span>}
            {bar.map(({ idx, ev }) => <span key={idx} className={`cell ${idx === curIdx ? 'on' : ''}`}>{cname(ev.chord) + slash(idx)}</span>)}
          </div>
        ))}
      </div>
      <section className="card wait-card">
        <h3>⏸ Modo espera</h3>
        <p className="small">La progresión avanza solo cuando tocas el acorde correcto (con tu teclado MIDI): sin prisa, a tu ritmo. {vstyle === 'rootless' ? 'Con voicings sin fundamental no hace falta tocar la fundamental.' : ''}</p>
        {wait?.done ? (
          <p className="ok">✓ ¡Completaste {events.length} acordes en {Math.round((performance.now() - wait.t0) / 1000)} s{wait.wrong ? ` con ${wait.wrong} nota(s) equivocada(s)` : ' sin errores'}! +10 XP</p>
        ) : null}
        <div className="row gap wrap">
          {!wait || wait.done ? (
            <button className="btn primary" disabled={!midiReady(ms)} onClick={() => { stop(); okRef.current = false; setWait({ i: 0, t0: performance.now(), wrong: 0 }); trackFeature('modo-espera', { tema: tune.id }); }}>⏸ Empezar modo espera</button>
          ) : (
            <>
              <button className="btn" onClick={() => setWait((w) => (w ? { ...w, i: Math.max(0, w.i - 1) } : w))} disabled={wait.i === 0}>← Acorde anterior</button>
              <button className="btn" onClick={() => setWait((w) => (w && w.i + 1 < events.length ? { ...w, i: w.i + 1 } : w))}>Saltar →</button>
              <button className="btn" onClick={() => setWait(null)}>Salir del modo espera</button>
            </>
          )}
        </div>
        {!midiReady(ms) && <MidiConnect compact />}
      </section>
      <Card title="Consejos">
        <ul>{tune.tips.map((x) => <li key={x}>{x}</li>)}</ul>
        {tune.sources && <p className="small muted">Cifrado contrastado con: {tune.sources.join(' · ')}.</p>}
      </Card>
    </>
  );
}

// ======================================================================== acordes de un video
function ChordFinder() {
  const m = useMidi();
  const names = useNames();
  const [url, setUrl] = useState('');
  const [src, setSrc] = useState<'video' | 'mic' | 'archivo'>(canCaptureThisTab() ? 'video' : 'mic');
  const [vocab, setVocab] = useState<'simple' | 'jazz'>('simple');
  const [live, setLive] = useState<LiveState | null>(null);
  const [running, setRunning] = useState(false);
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState('');
  const [file, setFile] = useState<{ url: string; chords: { start: number; end: number; root: number; quality: string }[] } | null>(null);
  const [fileT, setFileT] = useState(0);
  const [prog, setProg] = useState('');
  const listener = useRef<LiveChordListener | null>(null);
  const liveRef = useRef<LiveState | null>(null);
  const vid = youtubeId(url);
  useEffect(() => () => listener.current?.stop(), []);
  useEffect(() => () => { if (file) URL.revokeObjectURL(file.url); }, [file]);
  const sym = (c: { root: number; quality: string }) => ASCII[c.root] + suffix(c.quality);
  const nice = (c: { root: number; quality: string }) => names(parseNote(ASCII[c.root])) + suffix(c.quality);

  const startListen = async () => {
    setErr('');
    try {
      const l = new LiveChordListener();
      listener.current = l;
      await l.start(src === 'video' ? 'tab' : 'mic', vocab, (s) => { liveRef.current = s; setLive(s); }, (why) => {
        // terminó por su cuenta (se dejó de compartir, o la app apagó el micrófono): se conserva lo reconocido
        setRunning(false);
        const lv = liveRef.current;
        if (lv) setProg(progressionFrom(lv.timeline).map(sym).join(' '));
        if (why) setErr(releaseText(why));
      });
      setRunning(true);
      trackFeature('acordes-video', { fuente: src });
    } catch (e) {
      if (isMicClosed(e)) return;
      const msg = (e as Error)?.message || String(e);
      setErr(/Permission|NotAllowed|denied/i.test(msg) ? 'No se dio permiso. Vuelve a intentarlo y acepta compartir el audio.' : msg);
    }
  };
  const stopListen = () => {
    listener.current?.stop();
    setRunning(false);
    if (live) setProg(progressionFrom(live.timeline).map(sym).join(' '));
  };
  const onFile = async (f: File) => {
    setErr(''); setBusy('Analizando el audio…');
    try {
      await ensureAudio();
      const buf = await decodeAudio(await f.arrayBuffer());
      const an = await analyzeAudio(buf, (_p, label) => setBusy(`${label}…`));
      const u = URL.createObjectURL(f);
      const chords = simplifyChords(an.chords, vocab);
      setFile({ url: u, chords });
      setProg(progressionFrom(chords.map((c) => ({ ...c, dur: c.end - c.start })), 0.5).map(sym).join(' '));
      trackFeature('acordes-video', { fuente: 'archivo' });
    } catch (e) { setErr(`No se pudo analizar el archivo (${(e as Error).message}).`); }
    setBusy('');
  };
  const fileCur = file?.chords.find((c) => fileT >= c.start && fileT < c.end) ?? null;
  const current = src === 'archivo' ? fileCur : live?.current ?? null;
  const curChord = current ? parseChord(sym(current)) : null;
  const shown = curChord ? voicing(curChord, 'root', 60).map(midi) : [];
  const timeline = src === 'archivo' ? (file?.chords ?? []).map((c) => ({ ...c, at: c.start, dur: c.end - c.start })) : live?.timeline ?? [];
  const practice = () => { window.location.hash = `/piano?tab=temas&prog=${encodeURIComponent(prog.trim())}`; };

  return (
    <>
      <p className="lead small">Pon un video o una canción y la app reconoce los acordes mientras suena, los ilumina en el teclado y te deja practicarlos. Es una detección aproximada: funciona mejor con canciones de acordes claros (pop, baladas, piano y voz).</p>
      <div className="mode-cards" role="radiogroup" aria-label="De dónde viene el audio">
        {([['video', '🎬', 'Video de YouTube', canCaptureThisTab() ? 'Pega el enlace, dale play y la app escucha esta pestaña.' : 'En el celular no se puede escuchar la pestaña: usa el micrófono.'], ['mic', '🎤', 'Micrófono', 'Pon el video en otro aparato o en un parlante, cerca del micrófono.'], ['archivo', '📁', 'Archivo de audio', 'Un audio tuyo (mp3, m4a, wav): se analiza completo y se sigue al reproducirlo.']] as const).map(([id, ico, label, hint]) => (
          <button key={id} role="radio" aria-checked={src === id} className={`mode-card ${src === id ? 'on' : ''}`} disabled={id === 'video' && !canCaptureThisTab()} onClick={() => { listener.current?.stop(); setRunning(false); setSrc(id); }}>
            <span className="mc-ico" aria-hidden="true">{ico}</span><b>{label}{src === id && <span className="mc-check"> ✓</span>}</b><small>{hint}</small>
          </button>
        ))}
      </div>
      {(
        <div className="row gap wrap">
          <label className="field inline"><span>Acordes a buscar</span>
            <select value={vocab} onChange={(e) => setVocab(e.target.value as 'simple' | 'jazz')} disabled={running || !!busy}><option value="simple">Mayores y menores (pop)</option><option value="jazz">También séptimas (jazz)</option></select>
          </label>
        </div>
      )}
      {(src === 'video' || src === 'mic') && (
        <section className="card">
          {src === 'video' && (
            <>
              <label className="field"><span>Enlace del video de YouTube</span><input value={url} onChange={(e) => setUrl(e.target.value)} placeholder="https://www.youtube.com/watch?v=…" /></label>
              {url && !vid && <p className="warn small">No reconozco ese enlace de YouTube.</p>}
              {vid && <div className="yt-frame"><iframe src={`https://www.youtube-nocookie.com/embed/${vid}?rel=0`} title="Video" allow="autoplay; encrypted-media; picture-in-picture" allowFullScreen /></div>}
              <ol className="small steps">
                <li>Pulsa «Escuchar y detectar». El navegador te pedirá qué compartir: elige <b>Esta pestaña</b> y activa <b>Compartir también el audio</b>.</li>
                <li>Dale play al video. Los acordes aparecen abajo y se iluminan en el teclado.</li>
                <li>Al terminar, pulsa «Detener» y practica la progresión.</li>
              </ol>
            </>
          )}
          <div className="row gap wrap">
            {!running ? <button className="btn primary" disabled={src === 'video' && !vid} onClick={startListen}>{src === 'video' ? '👂 Escuchar y detectar' : '🎤 Escuchar con el micrófono'}</button> : <button className="btn stop" onClick={stopListen}><span className="sq" aria-hidden="true" /> Detener</button>}
            {running && <span className="level-meter" title="Nivel del audio"><span style={{ width: `${Math.round((live?.level ?? 0) * 100)}%` }} /></span>}
          </div>
          <p className="small muted">La app escucha mientras suena (como lo harías tú): no descarga ni guarda el audio, solo anota los acordes.</p>
        </section>
      )}
      {src === 'archivo' && (
        <section className="card">
          <label className="btn">📁 Elegir un archivo de audio<input type="file" accept="audio/*" hidden onChange={(e) => { const f = e.target.files?.[0]; if (f) void onFile(f); }} /></label>
          {busy && <p className="muted">{busy}</p>}
          {file && <audio controls src={file.url} onTimeUpdate={(e) => setFileT((e.target as HTMLAudioElement).currentTime)} />}
        </section>
      )}
      {err && <p className="warn">{err}</p>}
      <section className="card finder-now">
        <div className="fn-big" aria-live="polite"><small>{running || (src === 'archivo' && file) ? 'Suena ahora' : 'Acorde detectado'}</small><b>{current ? nice(current) : '—'}</b>{live && running && <span className="small muted">confianza {Math.round(live.confidence * 100)} %</span>}</div>
        <Keyboard low={48} high={84} fit exact={new Map(shown.map((k, i) => [k, { label: i === 0 ? 'R' : '', role: i === 0 ? 'root' : 'chord' }]))} pressed={m.held} targetPcs={midiReady(m) && shown.length ? shown.map((k) => k % 12) : null} pressedLabel={(k) => names(pitchName(k))} />
        {timeline.length > 0 && (
          <div className="timeline" aria-label="Acordes detectados">
            {timeline.slice(-40).map((e, i) => <span key={i} className={`tl-chip ${current && e.root === current.root && e.quality === current.quality && i === Math.min(timeline.length, 40) - 1 ? 'on' : ''}`} title={`${Math.floor(e.at / 60)}:${String(Math.floor(e.at % 60)).padStart(2, '0')}`}>{nice(e)}</span>)}
          </div>
        )}
      </section>
      <section className="card">
        <h3>Practicar estos acordes</h3>
        <p className="small muted">La progresión detectada (sin repeticiones). Corrígela si hace falta: escribe los cifrados separados por espacios, por ejemplo «C G Am F».</p>
        <input className="wide" value={prog} onChange={(e) => setProg(e.target.value)} placeholder="C G Am F" aria-label="Progresión" />
        <div className="row gap wrap">
          <button className="btn primary" disabled={!customTune(prog)} onClick={practice}>▶ Practicar con la base y el modo espera</button>
          {prog && !customTune(prog) && <span className="warn small">No reconozco esos cifrados.</span>}
        </div>
      </section>
    </>
  );
}

/** Con la paleta «pop», las séptimas y sextas se reducen a su tríada y se unen los tramos iguales seguidos. */
function simplifyChords<T extends { start: number; end: number; root: number; quality: string }>(chords: T[], vocab: 'simple' | 'jazz'): T[] {
  if (vocab === 'jazz') return chords;
  const tri = (q: string) => (q === 'm7' || q === 'm6' || q === 'm' ? 'm' : q === 'm7b5' || q === 'dim7' ? 'm' : 'maj');
  const out: T[] = [];
  for (const c of chords) {
    const q = tri(c.quality);
    const last = out[out.length - 1];
    if (last && last.root === c.root && last.quality === q) { last.end = c.end; continue; }
    out.push({ ...c, quality: q });
  }
  return out;
}
