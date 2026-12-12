// Único punto por el que la app abre el micrófono. Garantiza que se cierre:
//  · cuando quien lo pidió lo detiene, aunque el navegador todavía estuviera preguntando por el permiso
//    (antes, si se salía de la pantalla con el aviso de permiso abierto, el micrófono quedaba abierto sin nadie usándolo);
//  · al cambiar de pantalla y al cerrar la página;
//  · si la app queda en segundo plano (al instante en el celular; al minuto en el computador).
// Un micrófono abierto en una pestaña olvidada hace que el computador lo siga reservando: en un Mac con el
// iPhone como micrófono (Cámara de Continuidad) eso produce avisos de «micrófono del iPhone no disponible».
import { useSyncExternalStore } from 'react';

export interface MicHandle {
  /** Se resuelve con el flujo del micrófono, o falla (también con `MIC_CLOSED` si se cerró antes de abrirse). */
  ready: Promise<MediaStream>;
  /** Cierra el micrófono (o cancela la petición pendiente). Se puede llamar varias veces. */
  close: () => void;
}

export const MIC_CLOSED = 'MicClosedError';
export type MicReleaseReason = 'pantalla' | 'segundo-plano';

interface Entry { release: (why: MicReleaseReason) => void }
const open = new Set<Entry>();
let epoch = 0;
const subs = new Set<() => void>();
const notify = () => subs.forEach((f) => f());

export const micClosedError = () => {
  const e = new Error('El micrófono se cerró antes de abrirse.');
  e.name = MIC_CLOSED;
  return e;
};

/**
 * Pide el micrófono. Guarda el `close` de inmediato (antes de esperar `ready`) para poder cancelarlo.
 * `onRelease` se llama solo cuando la app lo cierra por su cuenta (cambio de pantalla, segundo plano),
 * para que la pantalla vuelva a su estado inicial.
 */
export function openMic(audio: MediaTrackConstraints, onRelease?: (why: MicReleaseReason) => void): MicHandle {
  let stream: MediaStream | null = null;
  let closed = false;
  const born = epoch;
  const close = () => {
    if (closed) return;
    closed = true;
    stream?.getTracks().forEach((t) => t.stop());
    stream = null;
    if (open.delete(entry)) notify();
  };
  const entry: Entry = { release: (why) => { const was = !!stream; close(); if (was) onRelease?.(why); } };
  if (!navigator.mediaDevices?.getUserMedia) {
    closed = true;
    const e = new Error('Este navegador no permite usar el micrófono.');
    e.name = 'NotSupportedError';
    return { ready: Promise.reject(e), close };
  }
  const dev = preferredMic();
  const ready = navigator.mediaDevices.getUserMedia({ audio: dev ? { ...audio, deviceId: { ideal: dev } } : audio }).then(
    (s) => {
      if (closed || born !== epoch) {
        // llegó tarde: ya nadie lo necesita
        s.getTracks().forEach((t) => t.stop());
        closed = true;
        throw micClosedError();
      }
      stream = s;
      open.add(entry);
      notify();
      return s;
    },
    (e) => { closed = true; throw e; },
  );
  return { ready, close };
}

/** Cierra todos los micrófonos abiertos y cancela las peticiones pendientes. */
export function releaseAllMics(why: MicReleaseReason = 'pantalla') {
  epoch++;
  [...open].forEach((e) => e.release(why));
}

export const micIsOpen = () => open.size > 0;
export const isMicClosed = (e: unknown) => (e as { name?: string })?.name === MIC_CLOSED;

/** ¿La app tiene el micrófono abierto ahora? (para mostrarlo en la barra superior) */
export function useMicOpen(): boolean {
  return useSyncExternalStore((f) => { subs.add(f); return () => { subs.delete(f); }; }, micIsOpen, () => false);
}

let installed = false;
/** Cierra el micrófono al cerrar la página y cuando la app queda en segundo plano. Llamar una vez al iniciar. */
export function installMicGuards(isMobile: () => boolean, desktopGraceMs = 60_000) {
  if (installed || typeof document === 'undefined') return;
  installed = true;
  let timer = 0;
  window.addEventListener('pagehide', () => releaseAllMics('pantalla'));
  document.addEventListener('visibilitychange', () => {
    clearTimeout(timer);
    if (!document.hidden) return;
    if (isMobile()) releaseAllMics('segundo-plano');
    // en el computador se da un margen: quien escucha una canción en otra app mientras la app reconoce acordes
    // puede tapar la ventana un momento sin que se corte
    else timer = window.setTimeout(() => { if (document.hidden) releaseAllMics('segundo-plano'); }, desktopGraceMs);
  });
}

export const releaseText = (why: MicReleaseReason) =>
  why === 'segundo-plano' ? 'El micrófono se apagó porque la app quedó en segundo plano. Vuelve a empezar cuando quieras.' : '';

// ---------------------------------------------------------------- micrófono preferido
// Si hay varios (el del computador, uno USB, una interfaz de audio, el iPhone), se puede elegir cuál usar.
// Se pide como «ideal»: si ese micrófono no está conectado, el navegador usa el de siempre.
const MIC_KEY = 'mil:mic-device';
export function preferredMic(): string {
  try { return localStorage.getItem(MIC_KEY) ?? ''; } catch { return ''; }
}
export function setPreferredMic(id: string) {
  try { if (id) localStorage.setItem(MIC_KEY, id); else localStorage.removeItem(MIC_KEY); } catch { /* sin almacenamiento */ }
}
/** Micrófonos disponibles. Los nombres solo aparecen después de haber dado permiso al micrófono una vez. */
export async function listMics(): Promise<{ id: string; name: string }[]> {
  if (!navigator.mediaDevices?.enumerateDevices) return [];
  const ds = await navigator.mediaDevices.enumerateDevices();
  return ds.filter((d) => d.kind === 'audioinput' && d.deviceId && d.deviceId !== 'default' && d.deviceId !== 'communications')
    .map((d, i) => ({ id: d.deviceId, name: d.label || `Micrófono ${i + 1}` }));
}
