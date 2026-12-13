// Rueda armónica: el círculo de quintas en tres anillos concéntricos.
//  · anillo exterior: acordes mayores (Do arriba; cada paso a la derecha sube una quinta)
//  · anillo del medio: su relativo menor
//  · anillo interior: el acorde disminuido (m7♭5) de esa tonalidad (su vii)
// Los 7 acordes de una tonalidad mayor quedan juntos en una «ventana»: tres mayores vecinos (IV-I-V),
// los tres menores debajo (ii-vi-iii) y el disminuido bajo la tónica (vii). Las progresiones dibujan
// figuras dentro de esa ventana: el I-IV-V es un triángulo, el ii-V-I una flecha, etc.

export const FIFTHS = ['C', 'G', 'D', 'A', 'E', 'B', 'F#', 'Db', 'Ab', 'Eb', 'Bb', 'F'];
export const REL_MINOR = ['A', 'E', 'B', 'F#', 'C#', 'G#', 'D#', 'Bb', 'F', 'C', 'G', 'D'];
export const DIM_ROOT = ['B', 'F#', 'C#', 'G#', 'D#', 'A#', 'F', 'C', 'G', 'D', 'A', 'E'];

export type Ring = 'major' | 'minor' | 'dim';
export interface WheelCell { ring: Ring; pos: number }
export type Roman = 'I' | 'ii' | 'iii' | 'IV' | 'V' | 'vi' | 'vii' | 'VI7';

const mod = (n: number) => ((n % 12) + 12) % 12;
export const keyPos = (key: string) => {
  const i = FIFTHS.indexOf(key);
  if (i >= 0) return i;
  const alias: Record<string, string> = { Gb: 'F#', 'C#': 'Db', 'G#': 'Ab', 'D#': 'Eb', 'A#': 'Bb' };
  return Math.max(0, FIFTHS.indexOf(alias[key] ?? 'C'));
};

/** Dónde está cada grado de la tonalidad (posición k) en la rueda. */
export function romanCell(k: number, r: Roman): WheelCell {
  switch (r) {
    case 'I': return { ring: 'major', pos: k };
    case 'IV': return { ring: 'major', pos: mod(k - 1) };
    case 'V': return { ring: 'major', pos: mod(k + 1) };
    case 'vi': return { ring: 'minor', pos: k };
    case 'ii': return { ring: 'minor', pos: mod(k - 1) };
    case 'iii': return { ring: 'minor', pos: mod(k + 1) };
    case 'vii': return { ring: 'dim', pos: k };
    case 'VI7': return { ring: 'major', pos: mod(k + 3) }; // dominante secundario V7/ii: fuera de la ventana
  }
}

/** Nombre del acorde de una celda: tríada (`seventh` = false) o con séptima según su función en la tonalidad. */
export function cellChord(c: WheelCell, seventh: false | Roman = false): string {
  const root = c.ring === 'major' ? FIFTHS[c.pos] : c.ring === 'minor' ? REL_MINOR[c.pos] : DIM_ROOT[c.pos];
  if (!seventh) return c.ring === 'major' ? root : c.ring === 'minor' ? `${root}m` : `${root}dim`;
  if (c.ring === 'dim') return `${root}m7b5`;
  if (c.ring === 'minor') return `${root}m7`;
  return seventh === 'V' || seventh === 'VI7' ? `${root}7` : `${root}maj7`;
}

export const DIATONIC: Roman[] = ['I', 'ii', 'iii', 'IV', 'V', 'vi', 'vii'];
export const ROMAN_LABEL: Record<Roman, string> = { I: 'I', ii: 'ii', iii: 'iii', IV: 'IV', V: 'V', vi: 'vi', vii: 'viiø', VI7: 'VI7 (V/ii)' };

export type WheelShapeId = 'ventana' | 'I-IV-V' | 'I-vi-IV-V' | 'ii-V-I' | 'I-vi-ii-V' | 'V-de-ii';
export interface WheelShape { id: WheelShapeId; name: string; figure: string; steps: Roman[]; closed: boolean; text: string }

export const WHEEL_SHAPES: WheelShape[] = [
  { id: 'ventana', name: 'Los 7 acordes de la tonalidad', figure: 'ventana', steps: ['IV', 'I', 'V', 'iii', 'vii', 'vi', 'ii'], closed: true,
    text: 'Tres mayores vecinos arriba (IV, I, V), sus tres relativos menores abajo (ii, vi, iii) y el disminuido bajo la tónica (vii). Esa ventana se mueve completa al cambiar de tonalidad: la forma es la misma en las 12.' },
  { id: 'I-IV-V', name: 'I – IV – V', figure: 'triángulo', steps: ['I', 'IV', 'V'], closed: true,
    text: 'Los tres mayores vecinos forman un triángulo: casa (I), alejarse (IV) y tensión (V). Es la base del blues, el rock y el folk.' },
  { id: 'I-vi-IV-V', name: 'I – vi – IV – V', figure: 'cuadrilátero', steps: ['I', 'vi', 'IV', 'V'], closed: true,
    text: 'Baja de la tónica a su relativo menor, cruza al IV y sube al V: un cuadrilátero. Es la progresión de cientos de canciones pop y de los años 50.' },
  { id: 'ii-V-I', name: 'ii – V – I', figure: 'flecha', steps: ['ii', 'V', 'I'], closed: false,
    text: 'Preparación (ii) → tensión (V) → reposo (I). Las raíces bajan por quintas (Re → Sol → Do): en la rueda, giran hacia la izquierda hasta caer en la tónica. Es la cadencia del jazz.' },
  { id: 'I-vi-ii-V', name: 'I – vi – ii – V (turnaround)', figure: 'zigzag', steps: ['I', 'vi', 'ii', 'V'], closed: false,
    text: 'Un zigzag entre los anillos que vuelve a empezar: I, su relativo menor, el ii y el V que lleva otra vez al I. Se usa para «dar la vuelta» al final de un tema.' },
  { id: 'V-de-ii', name: 'I – VI7 – ii – V (dominante secundario)', figure: 'flecha desde fuera', steps: ['I', 'VI7', 'ii', 'V'], closed: false,
    text: 'El VI7 está fuera de la ventana: es el V del ii (La7 → Rem en Do). Un dominante secundario entra desde fuera de la tonalidad y empuja hacia el acorde siguiente.' },
];
export const wheelShape = (id: WheelShapeId) => WHEEL_SHAPES.find((s) => s.id === id)!;

/** Símbolo para mostrar: alteraciones de la fundamental con ♯/♭ (Bbmaj7 → B♭maj7, F#m7b5 → F♯m7♭5). */
export const prettyChord = (sym: string) => sym.replace(/^([A-G])(#|b)?/, (_m, l, a) => l + (a === '#' ? '♯' : a === 'b' ? '♭' : '')).replace('m7b5', 'm7♭5').replace('dim', '°');
