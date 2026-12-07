// Sección «Jazz Everyone» (Willie Thomas): mapa de cada lección, ideas principales, video local en el minuto
// exacto y el vocabulario transcrito para tocarlo con partitura, acompañamiento y «repite después de mí».
import { useMemo, useState } from 'react';
import { COURSE, CourseDrill, CourseLesson, EXTRA_MODULES, TRACKS, WILLIE_METHOD, lessonById } from '../content/willie';
import { buildDrill, keyName, pcOf } from '../learn/courseDrill';
import { parseNote } from '../theory/notes';
import { useAppState } from '../progress/store';
import { SoloPlayer } from '../components/SoloPlayer';
import { Card, soloRange, useTransposer } from '../components/common';
import { LocalVideo, VideoFolderPicker, fmt } from '../components/LocalVideo';

const DONE_KEY = 'mil-willie-done';
const loadDone = (): Record<string, boolean> => { try { return JSON.parse(localStorage.getItem(DONE_KEY) || '{}'); } catch { return {}; } };
const saveDone = (d: Record<string, boolean>) => { try { localStorage.setItem(DONE_KEY, JSON.stringify(d)); } catch { /* sin almacenamiento */ } };

const SOURCE_LABEL: Record<CourseDrill['source'], string> = {
  transcrito: 'Transcrito (lámina + audio)',
  lamina: 'Copiado de la lámina',
  patron: 'Patrón explicado en la lección',
};

export function WilliePage({ id }: { id?: string }) {
  const lesson = id ? lessonById(id) : undefined;
  return lesson ? <LessonView lesson={lesson} /> : <CourseHome />;
}

function CourseHome() {
  const [done] = useState(loadDone);
  return (
    <div className="page willie">
      <h1>Jazz Everyone · Willie Thomas</h1>
      <p className="lead">Curso de improvisación de «Uncle Willie», pensado para trompeta y aplicado a tu instrumento: cada lección tiene sus ideas principales, el video en el minuto justo y el vocabulario en partitura para escuchar, repetir y llevar a las 12 tonalidades.</p>
      <Card title="El método en cinco ideas">
        <ol className="method">{WILLIE_METHOD.map((x, i) => <li key={i}>{x}</li>)}</ol>
      </Card>
      <Card title="Videos del curso"><VideoFolderPicker /></Card>
      <div className="lesson-grid">
        {COURSE.map((l) => (
          <a key={l.id} className={`card lesson-card ${done[l.id] ? 'done' : ''}`} href={`#/willie/${l.id}`}>
            <span className="lc-n">{l.n === '0' ? '★' : l.n}</span>
            <span className="lc-body"><b>{l.title}</b><span>{l.subtitle}</span>
              <small className="muted">{l.minutes} min · {l.drills.length} ejercicios{l.pending?.length ? ` · ${l.pending.length} en transcripción` : ''}{done[l.id] ? ' · ✔ completada' : ''}</small></span>
          </a>
        ))}
      </div>
      <Card title="Módulos avanzados">
        <p className="small muted">Disminuidos, semidisminuidos, cromatismo y temas. Por ahora puedes verlos completos; el mapa por capítulos y su vocabulario vienen después.</p>
        {EXTRA_MODULES.map((mod) => <ExtraModule key={mod.id} mod={mod} />)}
      </Card>
    </div>
  );
}

function ExtraModule({ mod }: { mod: (typeof EXTRA_MODULES)[number] }) {
  const [open, setOpen] = useState<string | null>(null);
  return (
    <details className="extra-mod">
      <summary><b>{mod.title}</b> — <span className="small">{mod.what}</span></summary>
      <div className="chip-row">{mod.videos.map((v) => <button key={v.file} className={`chip ${open === v.file ? 'on' : ''}`} onClick={() => setOpen(open === v.file ? null : v.file)}>{v.label} · {v.minutes} min</button>)}</div>
      {open && <LocalVideo file={open} />}
    </details>
  );
}

function LessonView({ lesson }: { lesson: CourseLesson }) {
  const [seek, setSeek] = useState<{ t: number; n: number } | undefined>();
  const [done, setDone] = useState(loadDone);
  const jump = (t: number) => { setSeek({ t, n: Date.now() }); document.querySelector('.local-video')?.scrollIntoView({ behavior: 'smooth', block: 'start' }); };
  const toggle = () => { const d = { ...done, [lesson.id]: !done[lesson.id] }; setDone(d); saveDone(d); };
  const idx = COURSE.indexOf(lesson);
  const next = COURSE[idx + 1];
  return (
    <div className="page willie">
      <a className="back" href="#/willie">← Jazz Everyone</a>
      <h1>{lesson.title}: {lesson.subtitle}</h1>
      <div className="willie-top">
        <Card title="Video de la lección" className="wv">
          <LocalVideo file={lesson.video} seek={seek} chapters={lesson.chapters} />
        </Card>
        <Card title="Ideas principales">
          <ul className="ideas">{lesson.ideas.map((x, i) => <li key={i}>{x}</li>)}</ul>
        </Card>
      </div>
      <h2>Vocabulario para tocar</h2>
      <p className="small muted">Escucha, repite después de Willie (🔁) y llévalo a otras tonalidades. La partitura está {useTransposer().label}.</p>
      {lesson.drills.map((d) => <DrillCard key={d.id} d={d} onVideo={() => d.t !== undefined && jump(d.t)} />)}
      {lesson.pending?.map((p) => (
        <Card key={p.id} title={p.title} className="pending">
          <p className="small">{p.what} <span className="badge beta">Transcripción en preparación</span></p>
          <div className="row gap wrap">
            <button className="btn" onClick={() => jump(p.t)}>▶ Tocar con el video ({fmt(p.t)})</button>
            {p.track && <TrackPlayer track={p.track} />}
          </div>
        </Card>
      ))}
      <Card title="Para estudiar esta semana">
        <ul>{lesson.homework.map((x, i) => <li key={i}>{x}</li>)}</ul>
        <div className="row gap wrap">
          <button className={`btn ${done[lesson.id] ? '' : 'primary'}`} onClick={toggle}>{done[lesson.id] ? '✔ Completada (desmarcar)' : 'Marcar lección como completada'}</button>
          {next && <a className="btn" href={`#/willie/${next.id}`}>{next.title} →</a>}
        </div>
      </Card>
    </div>
  );
}

function DrillCard({ d, onVideo }: { d: CourseDrill; onVideo: () => void }) {
  const [open, setOpen] = useState(false);
  return (
    <Card className={`drill ${open ? 'open' : ''}`} title={<button className="ex-head" onClick={() => setOpen(!open)} aria-expanded={open}>{open ? '▾' : '▸'} {d.title}</button>}>
      <p>{d.concept}</p>
      <p className="small muted">{d.tip} <span className="badge ok">{SOURCE_LABEL[d.source]}</span></p>
      <div className="row gap wrap">
        {!open && <button className="btn primary" onClick={() => setOpen(true)}>🎼 Abrir partitura y tocar</button>}
        {d.t !== undefined && <button className="btn" onClick={onVideo}>▶ Ver en el video ({fmt(d.t)})</button>}
        {d.track && <TrackPlayer track={d.track} />}
      </div>
      {open && <DrillPlayer d={d} />}
    </Card>
  );
}

function DrillPlayer({ d }: { d: CourseDrill }) {
  const t = useTransposer();
  const app = useAppState();
  const [start, setStart] = useState(d.key);
  const total = d.sequence?.length ?? 1;
  const [keys, setKeys] = useState(Math.min(d.keys ?? total, total));
  const range = soloRange(t.instrument, app.settings.saxType);
  const built = useMemo(() => buildDrill(d, pcOf(start) - pcOf(d.key), range, keys), [d, start, keys, range.lo, range.hi]); // eslint-disable-line react-hooks/exhaustive-deps
  const keyRoot = parseNote(start);
  const KEYS = Array.from({ length: 12 }, (_, i) => keyName(pcOf(d.key) + i));
  return (
    <div className="drill-player">
      <div className="row gap wrap">
        <label className="field inline"><span>Empezar en (concierto)</span>
          <select value={start} onChange={(e) => setStart(e.target.value)}>{KEYS.map((k) => <option key={k} value={k}>{k}{t.isSax ? ` → escrito ${t.noteName(parseNote(k))}` : ''}</option>)}</select>
        </label>
        {total > 1 && (
          <label className="field inline"><span>Tonalidades</span>
            <select value={keys} onChange={(e) => setKeys(+e.target.value)}>{[1, 2, 3, 4, 6, 12].filter((n) => n <= total).map((n) => <option key={n} value={n}>{n === total ? `Las ${n}` : n}</option>)}</select>
          </label>
        )}
        {total > 1 && <span className="small muted">Recorrido: {built.keys.join(' → ')}</span>}
      </div>
      <SoloPlayer key={`${d.id}-${start}-${keys}`} events={built.events} notes={built.notes} keyRoot={keyRoot} blues={d.style === 'blues'} style={d.style} bpm={d.bpm}
        phrases={built.phrases} title={d.title} source={`Jazz Everyone: ${d.title}`} />
    </div>
  );
}

/** Reproduce una pista del curso desde la carpeta de videos. */
function TrackPlayer({ track }: { track: string }) {
  const [on, setOn] = useState(false);
  return (
    <span className="track">
      <button className="btn" onClick={() => setOn(!on)}>{on ? '✕ Cerrar pista' : `🎧 Pista: ${TRACKS[track] ?? track}`}</button>
      {on && <LocalVideo file={track} audio />}
    </span>
  );
}
