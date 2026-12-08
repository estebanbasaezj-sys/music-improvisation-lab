// Cursos en video guardados en el computador del alumno: mapa de cada lección, ideas principales, video local en el
// minuto exacto y el vocabulario transcrito para tocarlo con partitura, acompañamiento y «repite después de mí».
// Se usa para «Jazz Everyone» (Willie Thomas) y para «Otros cursos» (Toca Jazz, Evan Tate).
import { useState } from 'react';
import { COURSE, CourseDrill, CourseLesson, EXTRA_MODULES, TRACKS, WILLIE_METHOD } from '../content/willie';
import { OTHER_COURSES } from '../content/otherCourses';
import { DrillPlayer } from '../components/DrillPlayer';
import { Card, useTransposer } from '../components/common';
import { LocalVideo, VideoFolderPicker, fmt } from '../components/LocalVideo';

export interface ExtraModule { id: string; title: string; what: string; videos: { file: string; label: string; minutes: number; note?: string }[] }
export interface CourseConfig {
  base: string;
  title: string;
  lead: string;
  methodTitle?: string;
  method?: string[];
  lessons: CourseLesson[];
  lessonsTitle?: string;
  extra?: ExtraModule[];
  extraTitle?: string;
  extraNote?: string;
  doneKey: string;
  sourcePrefix: string;
}

const SOURCE_LABEL: Record<CourseDrill['source'], string> = {
  transcrito: 'Transcrito (lámina o audio)',
  lamina: 'Copiado de la lámina',
  patron: 'Patrón explicado en la lección',
};

const WILLIE: CourseConfig = {
  base: 'willie', title: 'Jazz Everyone · Willie Thomas', doneKey: 'mil-willie-done', sourcePrefix: 'Jazz Everyone',
  lead: 'Curso de improvisación de «Uncle Willie», pensado para trompeta y aplicado a tu instrumento: cada lección tiene sus ideas principales, el video en el minuto justo y el vocabulario en partitura para escuchar, repetir y llevar a las 12 tonalidades.',
  methodTitle: 'El método en cinco ideas', method: WILLIE_METHOD, lessons: COURSE,
  extra: EXTRA_MODULES, extraTitle: 'Módulos avanzados',
  extraNote: 'Disminuidos, semidisminuidos, cromatismo y temas. Por ahora puedes verlos completos; el mapa por capítulos y su vocabulario vienen después.',
};

export function WilliePage({ id }: { id?: string }) { return <CoursePage cfg={WILLIE} id={id} />; }
export function OtherCoursesPage({ id }: { id?: string }) { return <CoursePage cfg={OTHER_COURSES} id={id} />; }

function useDone(key: string) {
  const [done, setDone] = useState<Record<string, boolean>>(() => { try { return JSON.parse(localStorage.getItem(key) || '{}'); } catch { return {}; } });
  const toggle = (id: string) => { const d = { ...done, [id]: !done[id] }; setDone(d); try { localStorage.setItem(key, JSON.stringify(d)); } catch { /* sin almacenamiento */ } };
  return [done, toggle] as const;
}

function CoursePage({ cfg, id }: { cfg: CourseConfig; id?: string }) {
  const lesson = id ? cfg.lessons.find((l) => l.id === id) : undefined;
  return lesson ? <LessonView key={lesson.id} cfg={cfg} lesson={lesson} /> : <CourseHome cfg={cfg} />;
}

function CourseHome({ cfg }: { cfg: CourseConfig }) {
  const [done] = useDone(cfg.doneKey);
  return (
    <div className="page willie">
      <h1>{cfg.title}</h1>
      <p className="lead">{cfg.lead}</p>
      {cfg.method && <Card title={cfg.methodTitle}><ol className="method">{cfg.method.map((x, i) => <li key={i}>{x}</li>)}</ol></Card>}
      <Card title="Videos del curso"><VideoFolderPicker /></Card>
      {cfg.lessonsTitle && <h2>{cfg.lessonsTitle}</h2>}
      <div className="lesson-grid">
        {cfg.lessons.map((l) => (
          <a key={l.id} className={`card lesson-card ${done[l.id] ? 'done' : ''}`} href={`#/${cfg.base}/${l.id}`}>
            <span className="lc-n">{l.n === '0' ? '★' : l.n}</span>
            <span className="lc-body"><b>{l.title}</b><span>{l.subtitle}</span>
              <small className="muted">{[l.minutes ? `${l.minutes} min` : 'Lámina de clase', l.drills.length ? `${l.drills.length} ejercicios` : ''].filter(Boolean).join(' · ')}{l.pending?.length ? ` · ${l.pending.length} en transcripción` : ''}{done[l.id] ? ' · ✔ completada' : ''}</small></span>
          </a>
        ))}
      </div>
      {cfg.extra && (
        <Card title={cfg.extraTitle}>
          {cfg.extraNote && <p className="small muted">{cfg.extraNote}</p>}
          {cfg.extra.map((mod) => <ExtraModuleView key={mod.id} mod={mod} />)}
        </Card>
      )}
    </div>
  );
}

function ExtraModuleView({ mod }: { mod: ExtraModule }) {
  const [open, setOpen] = useState<string | null>(null);
  const cur = mod.videos.find((v) => v.file === open);
  return (
    <details className="extra-mod">
      <summary><b>{mod.title}</b> — <span className="small">{mod.what}</span></summary>
      <div className="chip-row">{mod.videos.map((v) => <button key={v.file} className={`chip ${open === v.file ? 'on' : ''}`} onClick={() => setOpen(open === v.file ? null : v.file)}>{v.label} · {v.minutes} min</button>)}</div>
      {cur?.note && <p className="small">{cur.note}</p>}
      {open && <LocalVideo file={open} />}
    </details>
  );
}

function LessonView({ cfg, lesson }: { cfg: CourseConfig; lesson: CourseLesson }) {
  const [seek, setSeek] = useState<{ t: number; n: number } | undefined>();
  const [done, toggle] = useDone(cfg.doneKey);
  const label = useTransposer().label;
  const jump = (t: number) => { if (!lesson.video) return; setSeek({ t, n: Date.now() }); document.querySelector('.local-video')?.scrollIntoView({ behavior: 'smooth', block: 'start' }); };
  const next = cfg.lessons[cfg.lessons.indexOf(lesson) + 1];
  return (
    <div className="page willie">
      <a className="back" href={`#/${cfg.base}`}>← {cfg.title}</a>
      <h1>{lesson.title}: {lesson.subtitle}</h1>
      <div className={lesson.video ? 'willie-top' : ''}>
        {lesson.video && <Card title="Video de la lección" className="wv">
          <LocalVideo file={lesson.video} seek={seek} chapters={lesson.chapters} />
        </Card>}
        <Card title="Ideas principales">
          <ul className="ideas">{lesson.ideas.map((x, i) => <li key={i}>{x}</li>)}</ul>
        </Card>
      </div>
      {lesson.drills.length > 0 && <>
        <h2>Vocabulario para tocar</h2>
        <p className="small muted">Escucha, repite (🔁) y llévalo a otras tonalidades. La partitura está {label}.</p>
      </>}
      {lesson.drills.map((d) => <DrillCard key={d.id} d={d} prefix={cfg.sourcePrefix} hasVideo={!!lesson.video} onVideo={() => d.t !== undefined && jump(d.t)} />)}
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
          <button className={`btn ${done[lesson.id] ? '' : 'primary'}`} onClick={() => toggle(lesson.id)}>{done[lesson.id] ? '✔ Completada (desmarcar)' : 'Marcar lección como completada'}</button>
          {next && <a className="btn" href={`#/${cfg.base}/${next.id}`}>{next.title} →</a>}
        </div>
      </Card>
    </div>
  );
}

function DrillCard({ d, prefix, onVideo, hasVideo }: { d: CourseDrill; prefix: string; onVideo: () => void; hasVideo: boolean }) {
  const [open, setOpen] = useState(false);
  return (
    <Card className={`drill ${open ? 'open' : ''}`} title={<button className="ex-head" onClick={() => setOpen(!open)} aria-expanded={open}>{open ? '▾' : '▸'} {d.title}</button>}>
      <p>{d.concept}</p>
      <p className="small muted">{d.tip} <span className="badge ok">{SOURCE_LABEL[d.source]}</span></p>
      <div className="row gap wrap">
        {!open && <button className="btn primary" onClick={() => setOpen(true)}>🎼 Abrir partitura y tocar</button>}
        {d.t !== undefined && hasVideo && <button className="btn" onClick={onVideo}>▶ Ver en el video ({fmt(d.t)})</button>}
        {d.track && <TrackPlayer track={d.track} />}
      </div>
      {open && <DrillPlayer d={d} source={`${prefix}: ${d.title}`} />}
    </Card>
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
