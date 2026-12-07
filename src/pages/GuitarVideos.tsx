// Guitarra: ruta en video del blues al jazz, con enlaces a la práctica dentro de la app.
import { useState } from 'react';
import { GUITAR_CHECKED, GUITAR_PATH, HEDBERG } from '../content/guitarVideos';
import { YouTubeEmbed, VideoRef } from '../components/YouTubeEmbed';
import { Card } from '../components/common';

const DONE_KEY = 'mil-guitar-videos-done';
const loadDone = (): Record<string, boolean> => { try { return JSON.parse(localStorage.getItem(DONE_KEY) || '{}'); } catch { return {}; } };

function VideoPick({ videos }: { videos: VideoRef[] }) {
  const [i, setI] = useState(0);
  const cur = videos[i];
  return (
    <div className="gv-pick">
      {videos.length > 1 && (
        <div className="chip-row" role="tablist">
          {videos.map((x, k) => <button key={x.id} role="tab" aria-selected={k === i} className={`chip ${k === i ? 'on' : ''}`} onClick={() => setI(k)}>{x.channel}: {x.title}</button>)}
        </div>
      )}
      <YouTubeEmbed key={cur.id} videos={[cur]} query={`${cur.channel} ${cur.title}`} checked={GUITAR_CHECKED} />
    </div>
  );
}

export function GuitarVideosPage() {
  const [done, setDone] = useState(loadDone);
  const toggle = (id: string) => { const d = { ...done, [id]: !done[id] }; setDone(d); try { localStorage.setItem(DONE_KEY, JSON.stringify(d)); } catch { /* sin almacenamiento */ } };
  const n = GUITAR_PATH.filter((s) => done[s.id]).length;
  return (
    <div className="page gv">
      <h1>Guitarra: del blues al jazz</h1>
      <p className="lead">Siete pasos con los mejores videos gratuitos que encontré, en orden: ritmo de blues, pentatónicas, escala de blues, mezcla mayor/menor, jazz blues, arpegios y ii–V–I. Cada paso dice qué practicar y dónde hacerlo en la app.</p>
      <p className="small muted">Progreso: {n} de {GUITAR_PATH.length} pasos · Videos comprobados el {GUITAR_CHECKED}. Usa la velocidad del reproductor (0,5×–0,75×) para sacar los licks.</p>
      {GUITAR_PATH.map((s) => (
        <Card key={s.id} title={s.title} className={done[s.id] ? 'done' : ''}>
          <p>{s.goal}</p>
          <p className="small"><b>Práctica:</b> {s.practice}</p>
          <div className="row gap wrap">
            {s.links.map((l) => <a key={l.href + l.label} className="btn sm" href={l.href}>{l.label} →</a>)}
            <label className="toggle"><input type="checkbox" checked={!!done[s.id]} onChange={() => toggle(s.id)} />Paso trabajado</label>
          </div>
          <VideoPick videos={s.videos} />
        </Card>
      ))}
      <Card title="Para escuchar e imitar: Emanuel Hedberg">
        <p className="small">Guitarrista sueco de blues y jazz blues. Escucha un solo, elige una frase y cópiala de oído a velocidad lenta antes de buscar la tablatura.</p>
        <VideoPick videos={HEDBERG} />
      </Card>
    </div>
  );
}
