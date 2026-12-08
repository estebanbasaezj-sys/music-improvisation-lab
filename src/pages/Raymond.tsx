// John Raymond: sus clases gratuitas de YouTube por tema, con capítulos que abren el video en el minuto justo,
// qué practicar en la app y ejercicios para tocar con partitura y acompañamiento.
import { useState } from 'react';
import { RAYMOND, RAYMOND_CHANNEL, RAYMOND_CHECKED, RAYMOND_SITE, RaymondLesson } from '../content/raymond';
import { YouTubeEmbed } from '../components/YouTubeEmbed';
import { DrillPlayer } from '../components/DrillPlayer';
import { Card } from '../components/common';
import { fmt } from '../components/LocalVideo';

const DONE_KEY = 'mil-raymond-done';
const loadDone = (): Record<string, boolean> => { try { return JSON.parse(localStorage.getItem(DONE_KEY) || '{}'); } catch { return {}; } };

function LessonCard({ l, done, toggle }: { l: RaymondLesson; done: boolean; toggle: () => void }) {
  const [start, setStart] = useState<number | undefined>();
  const [open, setOpen] = useState(false);
  const video = { id: l.yt, channel: 'John Raymond', title: l.original, start };
  return (
    <Card title={`${l.title} · ${l.minutes} min`} className={`jr-lesson ${done ? 'done' : ''}`}>
      <p>{l.summary}</p>
      <YouTubeEmbed key={`${l.yt}-${start ?? 0}`} videos={[video]} query={`John Raymond ${l.original}`} checked={RAYMOND_CHECKED} autoStart={start !== undefined} />
      {l.chapters.length > 0 && (
        <details className="jr-chapters">
          <summary className="small">Capítulos del video (toca uno para ir al minuto)</summary>
          <div className="chip-row">
            {l.chapters.map((c) => <button key={c.t} className={`chip ${start === c.t ? 'on' : ''}`} onClick={() => setStart(c.t)}>{fmt(c.t)} · {c.title}</button>)}
          </div>
        </details>
      )}
      <p className="small"><b>Práctica:</b> {l.practice}</p>
      <div className="row gap wrap">
        {l.links?.map((x) => <a key={x.href + x.label} className="btn sm" href={x.href}>{x.label} →</a>)}
        <label className="toggle"><input type="checkbox" checked={done} onChange={toggle} />Clase trabajada</label>
      </div>
      {l.drill && (
        <div className="jr-drill">
          <h3>{l.drill.title}</h3>
          <p className="small">{l.drill.concept}</p>
          <p className="small muted">{l.drill.tip} <span className="badge">Ejercicio de la app</span></p>
          {open ? <DrillPlayer d={l.drill} source={`John Raymond: ${l.drill.title}`} /> : <button className="btn primary" onClick={() => setOpen(true)}>🎼 Abrir partitura y tocar</button>}
        </div>
      )}
    </Card>
  );
}

export function RaymondPage() {
  const [done, setDone] = useState(loadDone);
  const toggle = (id: string) => { const d = { ...done, [id]: !done[id] }; setDone(d); try { localStorage.setItem(DONE_KEY, JSON.stringify(d)); } catch { /* sin almacenamiento */ } };
  const all = RAYMOND.flatMap((b) => b.lessons);
  const n = all.filter((l) => done[l.id]).length;
  return (
    <div className="page gv jr">
      <h1>John Raymond: clases de improvisación</h1>
      <p className="lead">Trompetista y fliscornista nominado al Grammy, profesor de jazz en la Universidad de Indiana. Estas son sus {all.length} clases gratuitas de YouTube, ordenadas por tema y resumidas en español. Sirven igual para el saxo: hablan de práctica, armonía, vocabulario y fraseo, no de técnica de trompeta.</p>
      <p className="small muted">Progreso: {n} de {all.length} clases · Videos comprobados el {RAYMOND_CHECKED}. Usa la velocidad del reproductor (0,75×) para sacar sus ejemplos de oído. Sus ejemplos escritos (PDF y partituras) están en <a href={RAYMOND_SITE} target="_blank" rel="noreferrer">Jazz Trumpet Routine ↗</a> (de pago); el canal completo está en <a href={RAYMOND_CHANNEL} target="_blank" rel="noreferrer">YouTube ↗</a>.</p>
      <nav className="chip-row" aria-label="Temas">
        {RAYMOND.map((b) => <a key={b.id} className="chip" href={`#/raymond`} onClick={(e) => { e.preventDefault(); document.getElementById(`jr-${b.id}`)?.scrollIntoView({ behavior: 'smooth' }); }}>{b.title}</a>)}
      </nav>
      {RAYMOND.map((b) => (
        <section key={b.id} id={`jr-${b.id}`}>
          <h2>{b.title}</h2>
          <p className="small muted">{b.why}</p>
          {b.lessons.map((l) => <LessonCard key={l.id} l={l} done={!!done[l.id]} toggle={() => toggle(l.id)} />)}
        </section>
      ))}
    </div>
  );
}
