// «50 frases ii–V–I» de Chad Lefkowitz-Brown: leídas del libro y listas para tocar en las 12 tonalidades.
import { useMemo, useState } from 'react';
import { CAT50, PHRASES50, Phrase50, Phrase50Cat } from '../content/phrases50';
import { SEQ } from '../learn/courseDrill';
import { DrillPlayer, PlayableDrill } from '../components/DrillPlayer';
import { LocalVideo } from '../components/LocalVideo';
import { Card, Segmented } from '../components/common';

const DONE_KEY = 'mil-phrases50-done';
const loadDone = (): Record<string, boolean> => { try { return JSON.parse(localStorage.getItem(DONE_KEY) || '{}'); } catch { return {}; } };
const CATS = Object.keys(CAT50) as Phrase50Cat[];

const toDrill = (p: Phrase50): PlayableDrill => ({
  id: p.id, title: `${CAT50[p.cat].title} · frase ${p.n}`, key: 'C', chart: p.chart, notes: p.notes,
  sequence: SEQ.up1, keys: 1, bpm: p.cat === 'diatonico' ? 110 : 120, style: 'swing',
});

export function Phrases50Page() {
  const [cat, setCat] = useState<Phrase50Cat>('diatonico');
  const [open, setOpen] = useState<string | null>(null);
  const [done, setDone] = useState(loadDone);
  const [chad, setChad] = useState(false);
  const toggle = (id: string) => { const d = { ...done, [id]: !done[id] }; setDone(d); try { localStorage.setItem(DONE_KEY, JSON.stringify(d)); } catch { /* sin almacenamiento */ } };
  const list = PHRASES50.filter((p) => p.cat === cat);
  const drills = useMemo(() => Object.fromEntries(PHRASES50.map((p) => [p.id, toDrill(p)])), []);
  const count = (c: Phrase50Cat) => PHRASES50.filter((p) => p.cat === c && done[p.id]).length;
  return (
    <div className="page p50">
      <h1>50 frases ii–V–I</h1>
      <p className="lead">Las 50 frases del libro de Chad Lefkowitz-Brown (saxo tenor), en cinco estilos. Cada una se toca sobre Dm7 | G7 | Cmaj7 y se puede llevar a las 12 tonalidades, como en el libro.</p>
      <Card title="Cómo estudiarlas">
        <ol className="method">
          <li>Escúchala con «Escuchar ejemplo» y cántala.</li>
          <li>Tócala con «Repite después de mí», frase por frase, hasta tocarla sin partitura.</li>
          <li>Llévala a otras tonalidades: primero 2 o 3 y luego las 12 (por semitonos, como el libro).</li>
          <li>Úsala en un tema: busca un ii–V–I en un estándar y métela ahí.</li>
        </ol>
        <div className="row gap wrap">
          <button className="btn" onClick={() => setChad(!chad)}>{chad ? '✕ Cerrar' : '🎧 Escuchar a Chad tocando las 50 (archivo local)'}</button>
          <a className="btn sm" href="https://www.youtube.com/watch?v=a4zdDMv7qWQ" target="_blank" rel="noreferrer">Video de Chad en YouTube ↗</a>
        </div>
        {chad && <><LocalVideo file="chad-50-frases" audio /><p className="small muted">Chad toca las frases en orden, en saxo tenor: la frase escrita en Do suena en Si♭.</p></>}
      </Card>
      <Segmented size="sm" value={cat} onChange={(c) => { setCat(c); setOpen(null); }} options={CATS.map((c) => ({ value: c, label: `${CAT50[c].title} (${count(c)}/10)` }))} />
      <Card title={CAT50[cat].title}>
        <p>{CAT50[cat].idea}</p>
        <p className="small muted">{CAT50[cat].tip}</p>
      </Card>
      {list.map((p) => (
        <Card key={p.id} className={done[p.id] ? 'done' : ''} title={<button className="ex-head" aria-expanded={open === p.id} onClick={() => setOpen(open === p.id ? null : p.id)}>{open === p.id ? '▾' : '▸'} Frase {p.n}</button>}
          actions={<label className="toggle"><input type="checkbox" checked={!!done[p.id]} onChange={() => toggle(p.id)} />La domino</label>}>
          {open === p.id
            ? <>
                <DrillPlayer d={drills[p.id]} source={`50 frases ii–V–I: ${CAT50[p.cat].title} ${p.n}`} />
                {p.agree < 10 && <p className="small muted">Lectura automática confirmada en {p.agree} de las 12 tonalidades del libro: compárala con el audio de Chad.</p>}
              </>
            : <button className="btn primary" onClick={() => setOpen(p.id)}>🎼 Abrir partitura y tocar</button>}
        </Card>
      ))}
    </div>
  );
}
