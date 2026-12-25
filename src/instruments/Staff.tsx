// Pentagrama en clave de sol (SVG propio). Muestra alturas con su ortografía exacta, alteraciones
// explícitas y líneas adicionales. Para saxofón recibe ya las alturas ESCRITAS (transpuestas).
import { useRef, useState } from 'react';
import { Pitch, noteName } from '../theory/notes';

interface Props {
  pitches: Pitch[];
  /** duraciones en tiempos para mostrar figuras (opcional) */
  durations?: number[];
  labels?: string[];
  active?: number | null;
  title?: string;
  onNoteClick?: (i: number) => void;
  /** ajustar al ancho disponible (achica el pentagrama en vez de desplazarlo hacia el lado) */
  fit?: boolean;
  /** notas seleccionadas [desde, hasta] (índices, ambos incluidos) */
  selection?: [number, number] | null;
  /** si se da, arrastrar sobre las notas las selecciona (para repetirlas en bucle) */
  onSelect?: (r: [number, number]) => void;
  /** índice de la primera nota de esta línea (cuando una rutina larga ocupa varias líneas) */
  indexOffset?: number;
}

const LINE = 10; // distancia entre líneas

export function Staff({ pitches, durations, labels, active, title, onNoteClick, fit, selection, onSelect, indexOffset = 0 }: Props) {
  const svgRef = useRef<SVGSVGElement>(null);
  const [dragSel, setDragSel] = useState<[number, number] | null>(null);
  const drag = useRef<{ id: number; x: number; y: number; i: number; moved: boolean } | null>(null);
  const justDragged = useRef(false);
  const stepOf = (p: Pitch) => p.octave * 7 + p.letter - (4 * 7 + 2); // 0 = E4 (1ª línea)
  const steps = pitches.map(stepOf);
  const minStep = Math.min(-2, ...steps);
  const maxStep = Math.max(10, ...steps);
  const top = 22 + Math.max(0, maxStep - 10) * (LINE / 2);
  const bottomY = top + 4 * LINE; // y de E4
  const height = bottomY + Math.max(0, -minStep) * (LINE / 2) + 34;
  const noteW = 34;
  const left = 54;
  const width = left + Math.max(pitches.length, 4) * noteW + 16;
  const yOf = (step: number) => bottomY - step * (LINE / 2);
  const indexAt = (cx: number) => {
    const r = svgRef.current!.getBoundingClientRect();
    const x = ((cx - r.left) / Math.max(1, r.width)) * width;
    return indexOffset + Math.max(0, Math.min(pitches.length - 1, Math.floor((x - left) / noteW)));
  };
  const range = (a: number, b: number): [number, number] => [Math.min(a, b), Math.max(a, b)];
  const handlers = onSelect && pitches.length > 1 ? {
    onPointerDown: (e: React.PointerEvent<SVGSVGElement>) => { if (e.button === 0) drag.current = { id: e.pointerId, x: e.clientX, y: e.clientY, i: indexAt(e.clientX), moved: false }; },
    onPointerMove: (e: React.PointerEvent<SVGSVGElement>) => {
      const d = drag.current;
      if (!d || d.id !== e.pointerId) return;
      if (!d.moved) {
        if (Math.abs(e.clientX - d.x) < 8) return;
        if (e.pointerType === 'touch' && Math.abs(e.clientY - d.y) > Math.abs(e.clientX - d.x)) { drag.current = null; return; }
        d.moved = true;
        try { e.currentTarget.setPointerCapture(e.pointerId); } catch { /* sin captura */ }
      }
      setDragSel(range(d.i, indexAt(e.clientX)));
    },
    onPointerUp: (e: React.PointerEvent<SVGSVGElement>) => {
      const d = drag.current;
      drag.current = null;
      if (!d?.moved) return;
      setDragSel(null);
      justDragged.current = true;
      setTimeout(() => { justDragged.current = false; }, 0);
      onSelect(range(d.i, indexAt(e.clientX)));
    },
    onPointerCancel: () => { drag.current = null; setDragSel(null); },
  } : {};
  const sel = dragSel ?? selection ?? null;
  const acc = (a: number) => (a === 1 ? '♯' : a === -1 ? '♭' : a === 2 ? '𝄪' : a === -2 ? '𝄫' : '');
  return (
    <div className="scroll-x">
      {title && <div className="staff-title">{title}</div>}
      <svg ref={svgRef} {...handlers} className={`staff ${onSelect ? 'selectable' : ''}`} viewBox={`0 0 ${width} ${height}`} style={fit ? { width: '100%', maxWidth: Math.round(width * 1.25) } : { width: Math.round(width * 1.25), maxWidth: 'none' }} role="img" aria-label={`Notación: ${pitches.map((p) => noteName(p) + p.octave).join(' ')}`}>
        {sel && sel[1] >= indexOffset && sel[0] < indexOffset + pitches.length && (() => {
          const a = Math.max(sel[0], indexOffset) - indexOffset;
          const b = Math.min(sel[1], indexOffset + pitches.length - 1) - indexOffset;
          return <g className="ts-sel"><rect x={left + a * noteW} y={top - 18} width={(b - a + 1) * noteW} height={height - top + 10} /></g>;
        })()}
        {[0, 1, 2, 3, 4].map((i) => <line key={i} x1={6} x2={width - 6} y1={top + i * LINE} y2={top + i * LINE} className="staff-line" />)}
        <text x={8} y={bottomY + 9} className="clef">𝄞</text>
        {pitches.map((p, i) => {
          const s = steps[i];
          const cx = left + i * noteW + noteW / 2;
          const cy = yOf(s);
          const ledgers: number[] = [];
          for (let l = -2; l >= s; l -= 2) ledgers.push(l);
          for (let l = 10; l <= s; l += 2) ledgers.push(l);
          const d = durations?.[i];
          const filled = d === undefined ? false : d < 2;
          const stemUp = s < 4;
          return (
            <g key={i} className={`snote ${active === i + indexOffset ? 'active' : ''}`} onClick={(e) => {
              if (justDragged.current) return;
              if (e.shiftKey && onSelect && selection) { onSelect(range(Math.min(selection[0], i + indexOffset), Math.max(selection[1], i + indexOffset))); return; }
              onNoteClick?.(i + indexOffset);
            }}>
              {ledgers.map((l) => <line key={l} x1={cx - 10} x2={cx + 10} y1={yOf(l)} y2={yOf(l)} className="staff-line" />)}
              <ellipse cx={cx} cy={cy} rx="6.2" ry="4.6" transform={`rotate(-20 ${cx} ${cy})`} className={filled ? 'head filled' : 'head'} />
              {d !== undefined && d < 4 && <line x1={stemUp ? cx + 5.6 : cx - 5.6} x2={stemUp ? cx + 5.6 : cx - 5.6} y1={cy} y2={stemUp ? cy - 30 : cy + 30} className="stem" />}
              {d !== undefined && d < 1 && <path d={stemUp ? `M${cx + 5.6} ${cy - 30} q 8 8 6 18` : `M${cx - 5.6} ${cy + 30} q 8 -8 6 -18`} className="flag" />}
              {p.acc !== 0 && <text x={cx - 17} y={cy + 5} className="acc">{acc(p.acc)}</text>}
              {labels?.[i] && <text x={cx} y={height - 6} className="slabel">{labels[i]}</text>}
            </g>
          );
        })}
      </svg>
    </div>
  );
}
