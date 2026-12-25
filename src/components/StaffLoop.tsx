// Pentagrama simple (escalas, arpegios, rutinas) en el que se puede elegir un tramo de notas arrastrando
// y repetirlo en bucle, más lento o a tempo, para trabajar justo la parte que cuesta.
import { useEffect, useState } from 'react';
import { NoteEvent, Voice, playSequence, stopSequence } from '../audio/engine';
import { Staff } from '../instruments/Staff';
import { Pitch } from '../theory/notes';
import { useOnStopAll } from './Mixer';
import { loopSlice } from '../instruments/selection';
export { seqEvents } from '../instruments/selection';

interface Props {
  /** alturas a mostrar (ya en la notación del instrumento) */
  pitches: Pitch[];
  /** lo que suena, nota a nota (mismo orden que `pitches`, en concierto) */
  events: NoteEvent[];
  voice: Voice;
  bpm: number;
  /** notas por línea (rutinas largas en varias líneas) */
  perLine?: number;
  durations?: number[];
  labels?: string[];
  title?: string;
  active?: number | null;
  onNoteClick?: (i: number) => void;
  fit?: boolean;
}

const SPEEDS = [0.5, 0.75, 1];

export function StaffLoop({ pitches, events, voice, bpm, perLine, durations, labels, title, active, onNoteClick, fit }: Props) {
  const [sel, setSel] = useState<[number, number] | null>(null);
  const [speed, setSpeed] = useState(1);
  const [looping, setLooping] = useState(false);
  const [cur, setCur] = useState<number | null>(null);
  useEffect(() => () => stopSequence(), []);
  useEffect(() => { setSel(null); setLooping(false); setCur(null); }, [pitches]);
  useOnStopAll(() => { setLooping(false); setCur(null); });
  const start = (r: [number, number], sp = speed) => {
    const { seq, cycle } = loopSlice(events, r[0], r[1]);
    setLooping(true);
    void playSequence(voice, seq, bpm * sp, {
      loop: true, loopBeats: cycle, label: `Bucle de ${r[1] - r[0] + 1} notas · ${Math.round(sp * 100)} %`,
      onNote: (k) => setCur(r[0] + k), onEnd: () => { setLooping(false); setCur(null); },
    });
  };
  const stop = () => { stopSequence(); setLooping(false); setCur(null); };
  const choose = (r: [number, number]) => { setSel(r); if (looping) start(r); };
  const lines = perLine && pitches.length > perLine + 1 ? Math.ceil(pitches.length / perLine) : 1;
  const per = lines > 1 ? perLine! : pitches.length;
  const shownActive = looping ? cur : active;
  return (
    <div className="staff-loop">
      {Array.from({ length: lines }, (_, k) => (
        <Staff key={k} pitches={pitches.slice(k * per, (k + 1) * per)} durations={durations?.slice(k * per, (k + 1) * per)} labels={labels?.slice(k * per, (k + 1) * per)}
          title={k === 0 ? title : undefined} active={shownActive} onNoteClick={onNoteClick} fit={fit ?? lines > 1}
          selection={sel} onSelect={choose} indexOffset={k * per} />
      ))}
      {pitches.length > 1 && (sel ? (
        <div className="sel-bar" role="group" aria-label="Notas seleccionadas">
          <span className="sel-what">✂️ Notas {sel[0] + 1}–{sel[1] + 1} de {pitches.length}</span>
          {looping ? <button className="btn sm stop" onClick={stop}>■ Parar</button> : <button className="btn sm primary" onClick={() => start(sel)}>🔁 Repetir en bucle</button>}
          <span className="segmented sm" role="radiogroup" aria-label="Velocidad del bucle">
            {SPEEDS.map((s) => <button key={s} role="radio" aria-checked={speed === s} className={speed === s ? 'on' : ''} onClick={() => { setSpeed(s); if (looping) start(sel, s); }}>{s === 1 ? 'A tempo' : `${s * 100} %`}</button>)}
          </span>
          <button className="btn sm" onClick={() => { stop(); setSel(null); }} aria-label="Quitar la selección">✕</button>
        </div>
      ) : (
        <p className="muted small sel-hint">✂️ Arrastra sobre las notas para elegir un tramo y repetirlo en bucle (Mayús + clic extiende la selección).</p>
      ))}
    </div>
  );
}
