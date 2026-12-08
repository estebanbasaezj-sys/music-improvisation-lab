// Reproductor de un ejercicio en grados (DrillSpec): elige tonalidad de partida y cuántas tonalidades del
// recorrido tocar; muestra partitura con acompañamiento y «repite después de mí» (SoloPlayer).
import { useMemo, useState } from 'react';
import { DrillSpec, buildDrill, keyName, pcOf } from '../learn/courseDrill';
import { parseNote } from '../theory/notes';
import { useAppState } from '../progress/store';
import type { BackingStyle } from '../audio/backing';
import { SoloPlayer } from './SoloPlayer';
import { soloRange, useTransposer } from './common';

export interface PlayableDrill extends DrillSpec { id: string; title: string; bpm: number; style: BackingStyle; keys?: number }

export function DrillPlayer({ d, source }: { d: PlayableDrill; source?: string }) {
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
        phrases={built.phrases} title={d.title} source={source ?? d.title} />
    </div>
  );
}
