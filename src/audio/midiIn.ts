// Entrada MIDI (Web MIDI API): conectar un teclado por USB o Bluetooth, saber qué teclas están
// presionadas (con pedal de sustain) y, si se quiere, hacerlas sonar con el piano de la app.
// Funciona en Chrome, Edge, Opera y Firefox de computador y en Chrome de Android. Safari (Mac, iPhone,
// iPad) no admite MIDI en el navegador.
import { useSyncExternalStore } from 'react';
import { ensureAudio, keyOff, keyOn } from './engine';

export type MidiStatus = 'unsupported' | 'off' | 'asking' | 'on' | 'denied' | 'error';
export interface MidiDevice { id: string; name: string; manufacturer: string }
export interface MidiState {
  status: MidiStatus;
  devices: MidiDevice[];
  /** teclas presionadas ahora (MIDI, de grave a agudo) */
  held: number[];
  /** teclas que suenan (presionadas o sostenidas por el pedal) */
  sounding: number[];
  sustain: boolean;
  /** tocar con el sonido de piano de la app (para teclados sin altavoces) */
  echo: boolean;
  error?: string;
}
export interface MidiNoteEvent { type: 'on' | 'off'; midi: number; velocity: number; at: number }

const PREF = 'mil-midi';
const readPref = (): { auto?: boolean; echo?: boolean } => { try { return JSON.parse(localStorage.getItem(PREF) || '{}'); } catch { return {}; } };
const writePref = (p: { auto?: boolean; echo?: boolean }) => { try { localStorage.setItem(PREF, JSON.stringify({ ...readPref(), ...p })); } catch { /* sin almacenamiento */ } };

export const midiSupported = () => typeof navigator !== 'undefined' && typeof (navigator as Navigator & { requestMIDIAccess?: unknown }).requestMIDIAccess === 'function';

let state: MidiState = { status: midiSupported() ? 'off' : 'unsupported', devices: [], held: [], sounding: [], sustain: false, echo: readPref().echo ?? true };
const listeners = new Set<() => void>();
const noteListeners = new Set<(e: MidiNoteEvent) => void>();
const set = (patch: Partial<MidiState>) => { state = { ...state, ...patch }; listeners.forEach((l) => l()); };
const down = new Set<number>();
const sustained = new Set<number>();
let access: MIDIAccess | null = null;

function publishKeys() {
  const held = [...down].sort((a, b) => a - b);
  const sounding = [...new Set([...down, ...sustained])].sort((a, b) => a - b);
  set({ held, sounding });
}

function onMessage(e: MIDIMessageEvent) {
  const d = e.data;
  if (!d || d.length < 2) return;
  const cmd = d[0] & 0xf0;
  const note = d[1];
  const vel = d.length > 2 ? d[2] : 0;
  const at = performance.now();
  if (cmd === 0x90 && vel > 0) {
    down.add(note);
    sustained.delete(note);
    if (state.echo) keyOn(note, Math.max(0.15, vel / 127));
    noteListeners.forEach((l) => l({ type: 'on', midi: note, velocity: vel, at }));
    publishKeys();
  } else if (cmd === 0x80 || (cmd === 0x90 && vel === 0)) {
    down.delete(note);
    if (state.sustain) sustained.add(note);
    else if (state.echo) keyOff(note);
    noteListeners.forEach((l) => l({ type: 'off', midi: note, velocity: 0, at }));
    publishKeys();
  } else if (cmd === 0xb0 && note === 64) {
    // pedal de sustain
    const on = vel >= 64;
    if (!on) {
      if (state.echo) sustained.forEach((m) => { if (!down.has(m)) keyOff(m); });
      sustained.clear();
    }
    set({ sustain: on });
    publishKeys();
  }
}

function refreshDevices() {
  if (!access) return;
  const devices: MidiDevice[] = [];
  access.inputs.forEach((inp) => {
    devices.push({ id: inp.id, name: inp.name ?? 'Teclado MIDI', manufacturer: inp.manufacturer ?? '' });
    inp.onmidimessage = onMessage;
  });
  set({ devices });
}

/** Pide permiso y conecta todos los teclados MIDI. Llamar desde un toque (también desbloquea el audio). */
export async function connectMidi(): Promise<boolean> {
  if (!midiSupported()) { set({ status: 'unsupported' }); return false; }
  void ensureAudio();
  if (access) { refreshDevices(); set({ status: 'on' }); return true; }
  set({ status: 'asking', error: undefined });
  try {
    access = await (navigator as Navigator & { requestMIDIAccess: (o?: { sysex?: boolean }) => Promise<MIDIAccess> }).requestMIDIAccess({ sysex: false });
    access.onstatechange = () => refreshDevices();
    refreshDevices();
    set({ status: 'on' });
    writePref({ auto: true });
    return true;
  } catch (e) {
    const name = (e as Error)?.name;
    set({ status: name === 'SecurityError' || name === 'NotAllowedError' ? 'denied' : 'error', error: (e as Error)?.message });
    return false;
  }
}

export function disconnectMidi() {
  access?.inputs.forEach((inp) => { inp.onmidimessage = null; });
  if (access) access.onstatechange = null;
  access = null;
  [...down, ...sustained].forEach((m) => keyOff(m));
  down.clear(); sustained.clear();
  writePref({ auto: false });
  set({ status: midiSupported() ? 'off' : 'unsupported', devices: [], held: [], sounding: [], sustain: false });
}

export function setMidiEcho(on: boolean) {
  if (!on) [...down, ...sustained].forEach((m) => keyOff(m));
  writePref({ echo: on });
  set({ echo: on });
}

/** Si el alumno ya conectó su teclado antes, se reconecta solo (el navegador recuerda el permiso). */
export function autoConnectMidi() {
  if (state.status === 'off' && readPref().auto) void connectMidi();
}

export const getMidiState = () => state;
export const subscribeMidi = (l: () => void) => { listeners.add(l); return () => { listeners.delete(l); }; };
export const onMidiNote = (l: (e: MidiNoteEvent) => void) => { noteListeners.add(l); return () => { noteListeners.delete(l); }; };
export function useMidi(): MidiState {
  return useSyncExternalStore(subscribeMidi, getMidiState, getMidiState);
}
/** ¿Hay un teclado conectado y listo? */
export const midiReady = (s: MidiState = state) => s.status === 'on' && s.devices.length > 0;
