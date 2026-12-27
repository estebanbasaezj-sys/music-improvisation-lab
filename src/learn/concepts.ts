// «Enseñar antes de preguntar»: cada ejercicio declara qué conceptos necesita y cada unidad del Camino
// declara qué conceptos enseña (en sus consejos «Aprende»). Una prueba recorre el Camino de cada
// instrumento en orden y falla si algún ejercicio pregunta algo que todavía no se explicó.
import { parseChord } from '../theory/chords';
import { QUIZ_POOLS, SCALE_FOR_CHORD_CASES } from '../content/quiz';
import type { ItemSpec } from './items';

export type Concept =
  | 'pulso' | 'figuras' | 'corcheas' | 'swing' | 'sincopa'
  | 'agudo-grave' | 'mayor-menor' | 'intervalos' | 'pentagrama' | 'cifrado'
  | 'escala-mayor' | 'grados' | 'menor-natural' | 'triadas' | 'dim-aum' | 'circulo'
  | 'i-iv-v' | 'forma-blues' | 'pentatonicas' | 'blues-escala' | 'septimas' | 'm7b5' | 'diatonica'
  | 'ii-v-i' | 'turnaround' | 'notas-guia' | 'modos' | 'modos-todos' | 'menor-armonica' | 'ii-v-i-menor'
  | 'dom-secundarios' | 'bebop' | 'rhythm-changes' | 'transposicion' | 'pregunta-respuesta' | 'aproximacion';

export const CONCEPT_NAME: Record<Concept, string> = {
  pulso: 'el pulso', figuras: 'las figuras', corcheas: 'las corcheas', swing: 'el swing', sincopa: 'la síncopa',
  'agudo-grave': 'agudo y grave', 'mayor-menor': 'mayor y menor', intervalos: 'los intervalos', pentagrama: 'el pentagrama', cifrado: 'el cifrado americano',
  'escala-mayor': 'la escala mayor', grados: 'los grados', 'menor-natural': 'la escala menor natural', triadas: 'las tríadas', 'dim-aum': 'las tríadas disminuida y aumentada', circulo: 'el círculo de quintas',
  'i-iv-v': 'el I-IV-V', 'forma-blues': 'la forma del blues', pentatonicas: 'las pentatónicas', 'blues-escala': 'la escala blues', septimas: 'los acordes de séptima', m7b5: 'el acorde semidisminuido (m7♭5)', diatonica: 'los acordes de la tonalidad',
  'ii-v-i': 'el ii-V-I', turnaround: 'el turnaround I-vi-ii-V', 'notas-guia': 'las notas guía', modos: 'dórico y mixolidio', 'modos-todos': 'los 7 modos', 'menor-armonica': 'la menor armónica', 'ii-v-i-menor': 'el ii-V-i menor',
  'dom-secundarios': 'los dominantes secundarios', bebop: 'la escala bebop', 'rhythm-changes': 'el rhythm changes', transposicion: 'la transposición del saxo', 'pregunta-respuesta': 'pregunta y respuesta', aproximacion: 'las aproximaciones',
};

const SCALE_CONCEPT: Record<string, Concept> = {
  major: 'escala-mayor', ionian: 'modos-todos', minor: 'menor-natural', aeolian: 'modos-todos',
  dorian: 'modos', mixolydian: 'modos', lydian: 'modos-todos', phrygian: 'modos-todos', locrian: 'modos-todos',
  pentMinor: 'pentatonicas', pentMajor: 'pentatonicas', blues: 'blues-escala', bluesMajor: 'blues-escala',
  harmonicMinor: 'menor-armonica', bebopDominant: 'bebop', bebopMajor: 'bebop', bebopDorian: 'bebop',
};
const PROG_CONCEPT: Record<string, Concept[]> = {
  'I-IV-V': ['i-iv-v'], iiVI: ['ii-v-i'], iiVIshort: ['ii-v-i'], 'I-vi-ii-V': ['turnaround'], iiVImin: ['ii-v-i-menor'],
  'I-vi-IV-V': ['diatonica'], secDom: ['dom-secundarios'], rhythmA: ['rhythm-changes'], blues12: ['forma-blues'],
};
function chordConcepts(sym: string): Concept[] {
  const q = parseChord(sym).quality.id;
  return qualityConcepts(q);
}
function qualityConcepts(q: string): Concept[] {
  if (q === 'dim' || q === 'aug') return ['dim-aum'];
  if (q === 'm7b5') return ['m7b5'];
  if (['maj7', 'm7', '7'].includes(q)) return ['septimas'];
  return ['triadas'];
}
const scaleConcepts = (ids: string[]) => ids.map((id) => SCALE_CONCEPT[id]).filter(Boolean) as Concept[];

/** Conceptos que necesita un ejercicio para poder responderse. */
export function conceptsAsked(spec: ItemSpec): Concept[] {
  switch (spec.t) {
    case 'ear-majmin': return ['mayor-menor'];
    case 'ear-interval': return ['intervalos'];
    case 'ear-chord': return spec.qualities.flatMap(qualityConcepts);
    case 'ear-scale': case 'order-scale': case 'play-scale': return scaleConcepts(spec.scales);
    case 'ear-prog': return spec.progs.flatMap((p) => PROG_CONCEPT[p] ?? []);
    case 'build-chord': case 'play-arp': case 'play-chord': return spec.chords.flatMap(chordConcepts);
    case 'read-note': return ['pentagrama'];
    case 'quiz': {
      const pool = spec.pool ?? QUIZ_POOLS[spec.kind] ?? [];
      switch (spec.kind) {
        case 'degree': return ['grados'];
        case 'scale-notes': return scaleConcepts(pool);
        case 'chord-notes': case 'chord-ear': case 'triad-ear': return pool.flatMap(qualityConcepts);
        case 'guide-tone': return ['notas-guia', ...pool.flatMap(qualityConcepts)];
        case 'progression-ear': return pool.flatMap((p) => PROG_CONCEPT[p] ?? []);
        case 'mode-ear': return scaleConcepts(pool);
        case 'scale-for-chord': return ['diatonica', ...scaleConcepts(pool.flatMap((c) => SCALE_FOR_CHORD_CASES[c] ?? []))];
        case 'interval-ear': return ['intervalos'];
        case 'sax-transpose': return ['transposicion'];
        case 'circle': return ['circulo'];
        case 'diatonic': return ['diatonica'];
        default: return [];
      }
    }
    default: return [];
  }
}
