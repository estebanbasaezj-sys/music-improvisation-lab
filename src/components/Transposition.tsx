// Transposición a la vista en los ejercicios con micrófono. El micrófono oye alturas reales (de concierto);
// la app las convierte en notas escritas según el instrumento elegido: piano y guitarra en Do,
// saxo tenor en Si♭ (suena una 9ª mayor abajo), saxo alto en Mi♭ (suena una 6ª mayor abajo).
// Si la transposición no coincide con el saxo que se toca, cada nota leída sonará desplazada y la app
// «oirá» solo algunas notas: por eso además se detecta ese caso y se ofrece cambiarla con un toque.
import { update, useAppState } from '../progress/store';
import { SAX_TRANSPOSITION, SaxType } from '../theory/instruments';
import { compareSequences } from '../recording/pitch';
import { Segmented } from './common';

const SAX_TYPES = Object.keys(SAX_TRANSPOSITION) as SaxType[];
const setSax = (t: SaxType) => update((st) => { st.settings.saxType = t; });

/** Línea compacta: «Notas escritas para: Tenor (Si♭) | Alto (Mi♭)» o «Notas en Do (concierto)». */
export function TranspositionLine() {
  const s = useAppState();
  if (s.instrument !== 'sax') return <p className="muted small transp-line">Notas en Do (sonido real, sin transposición).</p>;
  return (
    <div className="transp-line small">
      <span className="muted">Notas escritas para</span>
      <Segmented size="sm" value={s.settings.saxType} onChange={setSax}
        options={SAX_TYPES.map((t) => ({ value: t, label: t === 'tenor' ? 'Tenor (Si♭)' : 'Alto (Mi♭)' }))} />
    </div>
  );
}

/** Semitonos que se desplaza lo que suena si se lee para `cur` pero se toca en `actual`. */
export const transpositionShift = (cur: SaxType, actual: SaxType) => SAX_TRANSPOSITION[cur].iv.semitones - SAX_TRANSPOSITION[actual].iv.semitones;

/**
 * ¿Lo tocado calza mucho mejor con otra transposición de saxo? Devuelve ese saxo, o null.
 * `targets` y `played` en alturas de concierto (MIDI).
 */
export function otherSaxFits(targets: number[], played: number[], cur: SaxType): SaxType | null {
  if (played.length < 3 || targets.length < 3) return null;
  const now = compareSequences(targets, played).correct;
  for (const t of SAX_TYPES) {
    if (t === cur) continue;
    const d = transpositionShift(cur, t);
    const alt = compareSequences(targets.map((m) => m + d), played).correct;
    if (alt >= 3 && alt >= now + 2) return t;
  }
  return null;
}

/** Aviso con botón para cambiar de transposición. */
export function TranspositionHint({ other }: { other: SaxType | null }) {
  const s = useAppState();
  if (!other || s.instrument !== 'sax') return null;
  return (
    <div className="warn small transp-hint" role="status">
      <p>Lo que tocas calza con un <b>{SAX_TRANSPOSITION[other].label.replace('Saxo', 'saxo')}</b>, pero la app está en {SAX_TRANSPOSITION[s.settings.saxType].label.replace('Saxo', 'saxo')}.</p>
      <button className="btn sm" onClick={() => setSax(other)}>Cambiar a {SAX_TRANSPOSITION[other].label.replace('Saxo', 'saxo')}</button>
    </div>
  );
}
