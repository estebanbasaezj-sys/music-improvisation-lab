import { Mark } from './Fretboard';

interface Props {
  low?: number; // MIDI (debe ser Do)
  high?: number;
  /** marcas por MIDI exacto (voicings) */
  exact?: Map<number, Mark>;
  /** marcas por clase de altura (escalas) */
  marks?: Map<number, Mark>;
  question?: number;
  onPlay?: (midi: number) => void;
  activeMidi?: number | null;
  /** teclas que el alumno está presionando (teclado MIDI) */
  pressed?: number[];
  /** clases de altura del acorde pedido: lo presionado se pinta verde (sí) o rojo (no) */
  targetPcs?: number[] | null;
  /** notas del acorde siguiente (se muestran tenues) */
  preview?: number[];
  /** nombre de la nota en cada tecla presionada */
  pressedLabel?: (m: number) => string;
  /** ajustar al ancho disponible (sin desplazamiento lateral, útil en el celular) */
  fit?: boolean;
}

const BLACK = new Set([1, 3, 6, 8, 10]);

export function Keyboard({ low = 48, high = 84, exact, marks, question, onPlay, activeMidi, pressed, targetPcs, preview, pressedLabel, fit }: Props) {
  const down = new Set(pressed ?? []);
  const prev = new Set(preview ?? []);
  const tset = targetPcs ? new Set(targetPcs.map((p) => ((p % 12) + 12) % 12)) : null;
  const state = (m: number) => {
    if (down.has(m)) return tset ? (tset.has(m % 12) ? ' press hit' : ' press miss') : ' press';
    return prev.has(m) ? ' preview' : '';
  };
  const whites: number[] = [];
  for (let m = low; m <= high; m++) if (!BLACK.has(m % 12)) whites.push(m);
  const ww = 30;
  const wh = 120;
  const bw = 19;
  const bh = 76;
  const width = whites.length * ww;
  const xOfWhite = (m: number) => whites.indexOf(m) * ww;
  const mk = (m: number): Mark | undefined => (exact ? exact.get(m) : marks?.get(m % 12));
  const label = (m: number, isBlack: boolean) => {
    if (down.has(m) && pressedLabel) return <text className="key-label press-label">{pressedLabel(m)}</text>;
    const k = mk(m);
    if (question === m) return <text x={0} y={0} className="key-q">?</text>;
    if (!k) return m % 12 === 0 && !isBlack ? <text className="key-c">C{Math.floor(m / 12) - 1}</text> : null;
    return <text className="key-label">{k.label}</text>;
  };
  return (
    <div className="scroll-x">
      <svg className="keyboard" viewBox={`0 0 ${width} ${wh + 4}`} style={{ minWidth: fit ? undefined : Math.min(width * 1.1, 820) }} role="img" aria-label="Teclado de piano">
        {whites.map((m) => {
          const k = mk(m);
          const cls = `wkey ${k ? 'mk ' + k.role : ''} ${question === m ? 'mk q' : ''} ${activeMidi === m ? 'active' : ''}${state(m)}`;
          return (
            <g key={m} onClick={() => onPlay?.(m)} className="key">
              <rect x={xOfWhite(m)} y={0} width={ww} height={wh} className={cls} rx="3" data-m={m} />
              <g transform={`translate(${xOfWhite(m) + ww / 2}, ${wh - 12})`}>{label(m, false)}</g>
            </g>
          );
        })}
        {Array.from({ length: high - low + 1 }, (_, i) => low + i)
          .filter((m) => BLACK.has(m % 12))
          .map((m) => {
            const k = mk(m);
            const x = xOfWhite(m - 1) + ww - bw / 2;
            const cls = `bkey ${k ? 'mk ' + k.role : ''} ${question === m ? 'mk q' : ''} ${activeMidi === m ? 'active' : ''}${state(m)}`;
            return (
              <g key={m} onClick={() => onPlay?.(m)} className="key">
                <rect x={x} y={0} width={bw} height={bh} className={cls} rx="2" data-m={m} />
                <g transform={`translate(${x + bw / 2}, ${bh - 10})`}>{label(m, true)}</g>
              </g>
            );
          })}
      </svg>
    </div>
  );
}
