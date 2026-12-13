// Barra «teoría ↔ práctica»: cuánto de cada lección del Camino es teoría y oído, y cuánto es tocar el
// instrumento (escalas en varias formas, arpegios, frases). Cambia las lecciones desde la siguiente.
import { update, useAppState } from '../progress/store';
import { INSTRUMENT_ICON } from '../theory/instruments';

const STOPS = [
  { v: 0, name: 'Solo teoría', text: 'Lecciones de teoría y oído, sin tocar el instrumento.' },
  { v: 25, name: 'Más teoría', text: 'Sobre todo teoría y oído, con algunos ejercicios para tocar.' },
  { v: 50, name: 'Equilibrado', text: 'Mitad teoría y oído, mitad tocar tu instrumento.' },
  { v: 75, name: 'Más práctica', text: 'Sobre todo tocar: escalas en varias formas, arpegios y frases, con algo de teoría.' },
  { v: 100, name: 'Solo tocar', text: 'Casi todo con el instrumento: rutinas de técnica para desarrollar el músculo.' },
];

export function practiceBiasName(v: number) {
  return STOPS.reduce((a, b) => (Math.abs(b.v - v) < Math.abs(a.v - v) ? b : a)).name;
}

export function PracticeBiasBar({ compact }: { compact?: boolean }) {
  const s = useAppState();
  const v = s.settings.practiceBias ?? 50;
  const stop = STOPS.reduce((a, b) => (Math.abs(b.v - v) < Math.abs(a.v - v) ? b : a));
  const playOf10 = Math.round(v / 10);
  return (
    <div className={`bias-bar ${compact ? 'compact' : ''}`}>
      <div className="bias-head">
        <b>¿Cómo quieres avanzar?</b>
        <span className="bias-name">{stop.name}</span>
      </div>
      <div className="bias-row">
        <span className="bias-end" aria-hidden="true">📖 Teoría</span>
        <input type="range" min={0} max={100} step={25} value={v} aria-label="Equilibrio entre teoría y práctica" aria-valuetext={`${stop.name}: unos ${playOf10} de cada 10 ejercicios para tocar`}
          onChange={(e) => update((x) => { x.settings.practiceBias = Number(e.target.value); })} />
        <span className="bias-end" aria-hidden="true">Práctica {INSTRUMENT_ICON[s.instrument]}</span>
      </div>
      <p className="small muted bias-text">{stop.text} En cada lección, unos <b>{playOf10} de cada 10</b> ejercicios son para tocar{v > 0 && !s.game.micOk ? ' (están desactivados los ejercicios con micrófono: actívalos en la prueba de nivel)' : ''}.</p>
    </div>
  );
}
