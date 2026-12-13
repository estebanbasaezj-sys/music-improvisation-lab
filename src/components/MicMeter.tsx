// Medidor de entrada del micrófono: muestra cuánto sonido llega, dónde está la compuerta de ruido
// y avisa si llega saturado o casi nada. Ayuda a colocar el micrófono antes de culpar a la detección.
import { useCallback, useRef, useState } from 'react';
import type { LiveInfo } from '../recording/pitch';

interface MeterState { level: number; gate: number; clip: boolean; quiet: boolean }

const db = (x: number) => 20 * Math.log10(Math.max(x, 1e-5));
/** Posición 0..1 en una escala de −60 dB a −6 dB (RMS). */
const pos = (x: number) => Math.max(0, Math.min(1, (db(x) + 60) / 54));

/** Devuelve el estado del medidor (actualizado ~12 veces por segundo) y la función que recibe cada cuadro. */
export function useMicMeter() {
  const [st, setSt] = useState<MeterState | null>(null);
  const r = useRef({ last: 0, since: 0, clipAt: -1e9, peak: 0, peakAt: 0 });
  const feed = useCallback((info: LiveInfo) => {
    const k = r.current;
    const t = info.t;
    if (!k.since) k.since = t;
    if (info.clip) k.clipAt = t;
    // el mayor volumen de los últimos 3 segundos
    if (info.level >= k.peak || t - k.peakAt > 3000) { k.peak = info.level; k.peakAt = t; }
    if (t - k.last < 80) return;
    k.last = t;
    setSt({
      level: info.level,
      gate: info.gate,
      clip: t - k.clipAt < 1500,
      quiet: t - k.since > 3000 && k.peak < info.gate * 1.6,
    });
  }, []);
  const reset = useCallback(() => { r.current = { last: 0, since: 0, clipAt: -1e9, peak: 0, peakAt: 0 }; setSt(null); }, []);
  return { meter: st, feed, reset };
}

export function MicMeter({ meter }: { meter: MeterState | null }) {
  if (!meter) return null;
  const lv = pos(meter.level);
  const over = meter.level >= meter.gate;
  return (
    <div className="lvl-meter" aria-label="Nivel del micrófono">
      <div className="lvl-meter-bar" role="meter" aria-valuemin={-60} aria-valuemax={0} aria-valuenow={Math.round(db(meter.level))}>
        <span className={`lvl-meter-fill ${meter.clip ? 'clip' : over ? 'on' : ''}`} style={{ width: `${lv * 100}%` }} />
        <i className="lvl-meter-gate" style={{ left: `${pos(meter.gate) * 100}%` }} title="Bajo esta marca se considera silencio (se ajusta solo al ruido de la sala)" />
      </div>
      {meter.clip ? <p className="warn small">Llega saturado: aléjate un poco del micrófono o baja su volumen de entrada.</p>
        : meter.quiet ? <p className="muted small">Casi no llega sonido. Si estás tocando, acércate al micrófono o revisa en Progreso → Sonido qué micrófono usa la app.</p>
        : null}
    </div>
  );
}
