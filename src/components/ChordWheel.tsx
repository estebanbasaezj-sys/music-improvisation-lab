// Rueda armónica interactiva: tres anillos (mayores, relativos menores y disminuidos) sobre el círculo
// de quintas. Se elige la tonalidad tocando un acorde mayor; la ventana de sus 7 acordes se ilumina y se
// pueden dibujar y escuchar las figuras de las progresiones (triángulo I-IV-V, flecha ii-V-I…).
import { useEffect, useRef, useState } from 'react';
import { ensureAudio, triggerNotes } from '../audio/engine';
import { chordPitches, parseChord } from '../theory/chords';
import { midi } from '../theory/notes';
import { DIATONIC, ROMAN_LABEL, Roman, WHEEL_SHAPES, WheelCell, WheelShapeId, cellChord, keyPos, romanCell, wheelShape, FIFTHS, prettyChord } from '../theory/wheel';

const SIZE = 340;
const C = SIZE / 2;
const RINGS: Record<WheelCell['ring'], [number, number]> = { major: [118, 166], minor: [76, 118], dim: [40, 76] };
const ang = (pos: number) => ((pos * 30 - 90) * Math.PI) / 180;
const pt = (r: number, a: number) => [C + r * Math.cos(a), C + r * Math.sin(a)];
function sector(ring: WheelCell['ring'], pos: number) {
  const [r0, r1] = RINGS[ring];
  const a0 = ang(pos) - Math.PI / 12;
  const a1 = ang(pos) + Math.PI / 12;
  const [x0, y0] = pt(r1, a0); const [x1, y1] = pt(r1, a1); const [x2, y2] = pt(r0, a1); const [x3, y3] = pt(r0, a0);
  return `M${x0},${y0} A${r1},${r1} 0 0 1 ${x1},${y1} L${x2},${y2} A${r0},${r0} 0 0 0 ${x3},${y3} Z`;
}
const center = (c: WheelCell) => pt((RINGS[c.ring][0] + RINGS[c.ring][1]) / 2, ang(c.pos));
const same = (a: WheelCell, b: WheelCell) => a.ring === b.ring && a.pos === b.pos;
const pretty = prettyChord;

async function play(sym: string, dur = 1.2) {
  await ensureAudio();
  triggerNotes('piano', chordPitches(parseChord(sym), 3).map(midi), dur, undefined, 0.7, 'comp');
}

export function ChordWheel({ initialKey = 'C', initialShape, compact }: { initialKey?: string; initialShape?: WheelShapeId; compact?: boolean }) {
  const [k, setK] = useState(() => keyPos(initialKey));
  const [shapeId, setShapeId] = useState<WheelShapeId | null>(initialShape ?? null);
  const [lit, setLit] = useState<number>(-1);
  const timers = useRef<number[]>([]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);
  const shape = shapeId ? wheelShape(shapeId) : null;
  const inKey = DIATONIC.map((r) => ({ r, cell: romanCell(k, r) }));
  const romanOf = (c: WheelCell): Roman | undefined => inKey.find((x) => same(x.cell, c))?.r ?? (shape?.steps.includes('VI7') && same(romanCell(k, 'VI7'), c) ? 'VI7' : undefined);
  const steps = shape ? shape.steps.map((r) => romanCell(k, r)) : [];
  const playShape = async () => {
    if (!shape) return;
    timers.current.forEach(clearTimeout);
    timers.current = [];
    const seq = shape.id === 'ventana' ? shape.steps : [...shape.steps, ...(shape.closed || shape.id === 'I-vi-ii-V' || shape.id === 'V-de-ii' ? ['I' as Roman] : [])];
    seq.forEach((r, i) => timers.current.push(window.setTimeout(() => { setLit(i); void play(cellChord(romanCell(k, r), r)); }, i * 1100)));
    timers.current.push(window.setTimeout(() => setLit(-1), seq.length * 1100));
  };
  const litCell = lit >= 0 && shape ? romanCell(k, (shape.id === 'ventana' ? shape.steps : [...shape.steps, 'I' as Roman])[lit] ?? 'I') : null;
  const keyName = pretty(FIFTHS[k]);
  return (
    <div className={`wheel ${compact ? 'compact' : ''}`}>
      <svg viewBox={`0 0 ${SIZE} ${SIZE}`} role="img" aria-label={`Rueda armónica en ${keyName} mayor${shape ? `, figura ${shape.figure} de ${shape.name}` : ''}`}>
        <defs>
          <marker id="wh-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" className="wh-arrowhead" /></marker>
        </defs>
        {(['major', 'minor', 'dim'] as const).flatMap((ring) => Array.from({ length: 12 }, (_, pos) => {
          const cell = { ring, pos };
          const r = romanOf(cell);
          const isLit = litCell && same(litCell, cell);
          const sym = cellChord(cell, r ?? false);
          const [x, y] = center(cell);
          return (
            <g key={`${ring}${pos}`} className={`wh-cell ${ring} ${r ? 'in' : ''} ${r === 'I' ? 'tonic' : ''} ${isLit ? 'lit' : ''}`}
              onClick={() => { if (ring === 'major') setK(pos); void play(sym); }} role="button" aria-label={`${pretty(sym)}${r ? `, ${ROMAN_LABEL[r]} de ${keyName}` : ''}`}>
              <path d={sector(ring, pos)} />
              <text x={x} y={r ? y - 3 : y + 4} className="wh-name">{pretty(cellChord(cell))}</text>
              {r && <text x={x} y={y + 11} className="wh-roman">{ROMAN_LABEL[r].split(' ')[0]}</text>}
            </g>
          );
        }))}
        {shape && shape.id !== 'ventana' && (
          shape.closed
            ? <polygon points={steps.map((c) => center(c).join(',')).join(' ')} className="wh-shape" />
            : <polyline points={steps.map((c) => center(c).join(',')).join(' ')} className="wh-shape open" markerEnd="url(#wh-arrow)" />
        )}
        <text x={C} y={C - 2} className="wh-key">{keyName}</text>
        <text x={C} y={C + 13} className="wh-key-sub">mayor</text>
      </svg>
      <div className="wh-controls">
        {<p className="small muted">Toca un acorde para oírlo. Toca un acorde mayor (anillo de afuera) para cambiar de tonalidad.</p>}
        <div className="chip-row" role="radiogroup" aria-label="Figura">
          {WHEEL_SHAPES.map((s) => (
            <button key={s.id} role="radio" aria-checked={shapeId === s.id} className={`chip ${shapeId === s.id ? 'on' : ''}`} onClick={() => setShapeId(shapeId === s.id ? null : s.id)}>{s.name}</button>
          ))}
        </div>
        {shape && (
          <div className="wh-explain">
            <p><b>{shape.name}</b> · figura: {shape.figure}</p>
            <p className="small">{shape.text}</p>
            <p className="small">En {keyName}: {shape.steps.map((r) => pretty(cellChord(romanCell(k, r), r))).join(' → ')}</p>
            <button className="btn sm primary" onClick={playShape}>🔊 Escuchar la figura</button>
          </div>
        )}
      </div>
    </div>
  );
}
