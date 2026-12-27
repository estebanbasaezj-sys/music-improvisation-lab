// Frases de vocabulario ORIGINALES (no transcritas de grabaciones), escritas como grados relativos
// a la tónica de la tonalidad. Así se transponen a cualquier tonalidad e instrumento sin duplicar datos.
import { IV, Note, Pitch, midi, transposePitch } from '../theory/notes';

export type PN = [degree: string, octave: number, start: number, dur: number];

export interface Phrase {
  id: string;
  title: string;
  context: 'blues12' | 'iiVI' | 'iiVImin' | 'dorianVamp' | 'minorBlues';
  defaultKey: string; // tonalidad de concierto sugerida
  bars: number;
  notes: PN[];
  concept: string;
  tip: string;
  level: 1 | 2 | 3;
}

export const PHRASES: Phrase[] = [
  {
    id: 'blues-call', title: 'Llamada pentatónica', context: 'blues12', defaultKey: 'F', bars: 2, level: 1,
    notes: [['b7', -1, 0, 0.5], ['1', 0, 0.5, 0.5], ['b3', 0, 1, 0.5], ['1', 0, 1.5, 1.5], ['b7', -1, 3, 0.5], ['1', 0, 3.5, 2]],
    concept: 'Pentatónica menor: b7 → 1 → b3 → 1.', tip: 'Termina en la tónica con una nota larga: así la frase "respira". Deja 2 compases de silencio después.',
  },
  {
    id: 'blues-bluenote', title: 'Blue note de paso', context: 'blues12', defaultKey: 'F', bars: 2, level: 1,
    notes: [['4', 0, 0, 0.5], ['b5', 0, 0.5, 0.5], ['4', 0, 1, 0.5], ['b3', 0, 1.5, 0.5], ['1', 0, 2, 1.5], ['b7', -1, 3.5, 0.5], ['1', 0, 4, 2]],
    concept: 'La b5 es nota de paso entre 4 y 5 (o de vuelta al 4).', tip: 'Toca la b5 corta y ligada: es un adorno, no un destino.',
  },
  {
    id: 'blues-major-minor', title: 'De b3 a 3 (blues mayor)', context: 'blues12', defaultKey: 'F', bars: 2, level: 1,
    notes: [['b3', 0, 0, 0.5], ['3', 0, 0.5, 0.5], ['5', 0, 1, 0.5], ['6', 0, 1.5, 0.5], ['5', 0, 2, 0.5], ['3', 0, 2.5, 0.5], ['1', 0, 3, 1]],
    concept: 'b3 → 3 sobre el I7: la "nota triste" resuelve a la 3ª del acorde.', tip: 'En guitarra haz un bend de cuarto de tono en la b3. En saxo, desliza (scoop).',
  },
  {
    id: 'blues-motif', title: 'Motivo y repetición', context: 'blues12', defaultKey: 'F', bars: 4, level: 1,
    notes: [['5', 0, 0, 0.5], ['b7', 0, 0.5, 0.5], ['1', 1, 1, 1.5], ['5', 0, 4, 0.5], ['b7', 0, 4.5, 0.5], ['b3', 1, 5, 1], ['1', 1, 6, 1.5]],
    concept: 'Un motivo de 3 notas se repite variando solo la nota final.', tip: 'Repite el mismo motivo sobre el IV7: la armonía cambia el color de las mismas notas.',
  },
  {
    id: 'blues-descent', title: 'Bajada por la escala blues', context: 'blues12', defaultKey: 'F', bars: 2, level: 2,
    notes: [['1', 1, 0, 0.5], ['b7', 0, 0.5, 0.5], ['5', 0, 1, 0.5], ['b5', 0, 1.5, 0.5], ['4', 0, 2, 0.5], ['b3', 0, 2.5, 0.5], ['1', 0, 3, 1]],
    concept: 'Escala blues descendente con corcheas swing.', tip: 'Acentúa las corcheas a contratiempo (las del "y").',
  },
  {
    id: 'bebop-dominant', title: 'Escala bebop sobre el I7', context: 'blues12', defaultKey: 'F', bars: 2, level: 3,
    notes: [['1', 1, 0, 0.5], ['7', 0, 0.5, 0.5], ['b7', 0, 1, 0.5], ['6', 0, 1.5, 0.5], ['5', 0, 2, 0.5], ['4', 0, 2.5, 0.5], ['3', 0, 3, 0.5], ['2', 0, 3.5, 0.5], ['1', 0, 4, 1]],
    concept: 'La 7ª mayor de paso hace que 1-3-5-b7 caigan en tiempo fuerte.', tip: 'Comprueba en la notación que en cada tiempo (negra) cae una nota del acorde.',
  },
  {
    id: 'iiVI-arp', title: 'Arpegio del ii y resolución por notas guía', context: 'iiVI', defaultKey: 'C', bars: 3, level: 1,
    notes: [['2', 0, 0, 0.5], ['4', 0, 0.5, 0.5], ['6', 0, 1, 0.5], ['1', 1, 1.5, 1.5], ['7', 0, 3, 1], ['5', 0, 4, 0.5], ['4', 0, 4.5, 0.5], ['2', 0, 5, 0.5], ['4', 0, 5.5, 2.5], ['3', 0, 8, 3]],
    concept: 'La 7ª del ii baja medio tono a la 3ª del V; la 7ª del V baja a la 3ª del I.', tip: 'Escucha el semitono C→B y F→E: es el "imán" del ii-V-I.',
  },
  {
    id: 'iiVI-chromatic', title: 'Aproximaciones cromáticas desde abajo', context: 'iiVI', defaultKey: 'C', bars: 3, level: 2,
    notes: [['3', 0, 0, 0.5], ['4', 0, 0.5, 1], ['6', 0, 1.5, 0.5], ['1', 1, 2, 0.5], ['6', 0, 2.5, 0.5], ['5', 0, 3, 0.5], ['b7', 0, 3.5, 0.5], ['7', 0, 4, 1], ['2', 1, 5, 0.5], ['4', 1, 5.5, 0.5], ['2', 1, 6, 0.5], ['7', 0, 6.5, 0.5], ['5', 0, 7, 0.5], ['#2', 1, 7.5, 0.5], ['3', 1, 8, 3]],
    concept: 'Cada acorde nuevo empieza en su 3ª, alcanzada desde medio tono abajo en el contratiempo anterior.', tip: 'La nota cromática va en tiempo débil; la nota del acorde en tiempo fuerte.',
  },
  {
    id: 'iiVI-enclosure', title: 'Enclosure (rodeo) a la 3ª del I', context: 'iiVI', defaultKey: 'C', bars: 3, level: 2,
    notes: [['1', 1, 0, 0.5], ['6', 0, 0.5, 0.5], ['4', 0, 1, 0.5], ['2', 0, 1.5, 0.5], ['1', 0, 2, 1], ['2', 0, 4, 0.5], ['4', 0, 4.5, 0.5], ['5', 0, 5, 0.5], ['7', 0, 5.5, 0.5], ['2', 1, 6, 0.5], ['4', 0, 6.5, 0.5], ['#2', 0, 7, 0.5], ['4', 0, 7.5, 0.5], ['3', 0, 8, 3]],
    concept: 'Rodear el objetivo: nota de arriba (diatónica) y de abajo (cromática) antes de caer en él.', tip: 'Practica primero solo los compases 2–3: F – D# – F … E.',
  },
  {
    id: 'iiVImin-line', title: 'ii-V-i menor con b9', context: 'iiVImin', defaultKey: 'C', bars: 3, level: 2,
    notes: [['2', 0, 0, 0.5], ['4', 0, 0.5, 0.5], ['b6', 0, 1, 0.5], ['1', 1, 1.5, 1.5], ['7', 0, 3, 1], ['b6', 0, 4, 0.5], ['4', 0, 4.5, 0.5], ['2', 0, 5, 0.5], ['7', -1, 5.5, 0.5], ['b6', -1, 6, 1], ['5', -1, 7, 1], ['b3', 0, 8, 3]],
    concept: 'La b6 de la tonalidad es la b9 del V7: el color de la menor armónica.', tip: 'Destaca el Ab sobre G7: es la nota que diferencia un V7 de un V7b9.',
  },
  {
    id: 'dorian-sixth', title: 'La 6ª dórica', context: 'dorianVamp', defaultKey: 'D', bars: 2, level: 2,
    notes: [['1', 0, 0, 0.5], ['2', 0, 0.5, 0.5], ['b3', 0, 1, 0.5], ['4', 0, 1.5, 0.5], ['5', 0, 2, 0.5], ['6', 0, 2.5, 1.5], ['5', 0, 4, 0.5], ['b3', 0, 4.5, 0.5], ['1', 0, 5, 2]],
    concept: 'La 6ª mayor sostenida sobre el i m7 es el sonido dórico.', tip: 'Compara: toca la misma frase con b6 (eólico) y escucha cómo se oscurece.',
  },
  {
    id: 'minor-blues-call', title: 'Respuesta en blues menor', context: 'minorBlues', defaultKey: 'C', bars: 2, level: 1,
    notes: [['5', 0, 0, 0.5], ['b3', 0, 0.5, 0.5], ['4', 0, 1, 0.5], ['b5', 0, 1.5, 0.5], ['4', 0, 2, 0.5], ['b3', 0, 2.5, 0.5], ['1', 0, 3, 2]],
    concept: 'Escala blues sobre un blues menor.', tip: 'Imítala, luego cambia solo el ritmo manteniendo las notas.',
  },
  {
    id: 'arp-chrom', title: 'Arpegio que sube, cromatismo que baja', context: 'iiVI', defaultKey: 'C', bars: 3, level: 3,
    notes: [['2', 0, 0, 0.5], ['4', 0, 0.5, 0.5], ['6', 0, 1, 0.5], ['1', 1, 1.5, 0.5], ['3', 1, 2, 0.5], ['2', 1, 2.5, 0.5], ['b2', 1, 3, 0.5], ['1', 1, 3.5, 0.5], ['7', 0, 4, 0.5], ['2', 1, 4.5, 0.5], ['4', 1, 5, 0.5], ['6', 1, 5.5, 0.5], ['b6', 1, 6, 0.5], ['5', 1, 6.5, 0.5], ['#4', 1, 7, 0.5], ['4', 1, 7.5, 0.5], ['3', 1, 8, 2]],
    concept: 'Sube por el arpegio del acorde y baja por semitonos hasta la nota guía del siguiente: Re – Re♭ – Do → Si y La – La♭ – Sol – Fa♯ – Fa → Mi.', tip: 'Los cromatismos bajan siempre hacia una nota del acorde siguiente: escucha dónde «aterriza» cada bajada.',
  },
  {
    id: 'diatonic-1235', title: 'Células 1-2-3-5 por el ii-V-I', context: 'iiVI', defaultKey: 'C', bars: 3, level: 2,
    notes: [['2', 0, 0, 0.5], ['3', 0, 0.5, 0.5], ['4', 0, 1, 0.5], ['6', 0, 1.5, 0.5], ['4', 0, 2, 0.5], ['5', 0, 2.5, 0.5], ['6', 0, 3, 0.5], ['1', 1, 3.5, 0.5], ['5', 0, 4, 0.5], ['6', 0, 4.5, 0.5], ['7', 0, 5, 0.5], ['2', 1, 5.5, 0.5], ['7', 0, 6, 0.5], ['1', 1, 6.5, 0.5], ['2', 1, 7, 0.5], ['4', 1, 7.5, 0.5], ['3', 1, 8, 0.5], ['4', 1, 8.5, 0.5], ['5', 1, 9, 0.5], ['7', 1, 9.5, 0.5], ['1', 2, 10, 2]],
    concept: 'La misma célula (1-2-3-5 de la escala) desde la fundamental y desde la 3ª de cada acorde, solo con notas de la tonalidad.', tip: 'Es un patrón diatónico: la forma no cambia, solo la nota de partida. Pruébalo después en las 12 tonalidades.',
  },
  {
    id: 'iiVI-double-approach', title: 'Aproximación doble: dos notas cromáticas', context: 'iiVI', defaultKey: 'C', bars: 3, level: 3,
    notes: [['4', 0, 0, 0.5], ['6', 0, 0.5, 0.5], ['1', 1, 1, 0.5], ['3', 1, 1.5, 0.5], ['2', 1, 2, 1], ['b2', 1, 3, 0.5], ['1', 1, 3.5, 0.5], ['7', 0, 4, 0.5], ['2', 1, 4.5, 0.5], ['4', 1, 5, 0.5], ['6', 1, 5.5, 0.5], ['5', 1, 6, 0.5], ['4', 1, 6.5, 0.5], ['2', 1, 7, 0.5], ['#2', 1, 7.5, 0.5], ['3', 1, 8, 2]],
    concept: 'Llegar a la nota guía por semitonos desde más lejos: Re – Re♭ – Do → Si (desde arriba) y Re – Re♯ → Mi (desde abajo).', tip: 'Las notas de paso van en tiempo débil y la nota objetivo cae en el tiempo 1 del acorde nuevo.',
  },
  {
    id: 'enclosure-chromatic', title: 'Enclosures: por arriba y por abajo', context: 'iiVI', defaultKey: 'C', bars: 3, level: 3,
    notes: [['5', 0, 0, 0.5], ['3', 0, 0.5, 0.5], ['4', 0, 1, 0.5], ['6', 0, 1.5, 0.5], ['1', 1, 2, 0.5], ['3', 1, 2.5, 0.5], ['1', 1, 3, 0.5], ['b7', 0, 3.5, 0.5], ['7', 0, 4, 0.5], ['2', 1, 4.5, 0.5], ['4', 1, 5, 0.5], ['6', 1, 5.5, 0.5], ['b6', 1, 6, 0.5], ['5', 1, 6.5, 0.5], ['4', 1, 7, 0.5], ['#2', 1, 7.5, 0.5], ['3', 1, 8, 2]],
    concept: 'Tres maneras de rodear la nota objetivo: Sol – Mi → Fa (las dos de la escala), Do – Si♭ → Si y Fa – Re♯ → Mi (arriba de la escala, abajo cromática).', tip: 'Canta primero solo las notas objetivo (Fa, Si, Mi) y luego agrega los rodeos.',
  },
  {
    id: 'line-connect', title: 'Una línea larga por el ii-V-I', context: 'iiVI', defaultKey: 'C', bars: 3, level: 3,
    notes: [['6', 0, 0, 0.5], ['1', 1, 0.5, 0.5], ['3', 1, 1, 0.5], ['2', 1, 1.5, 0.5], ['1', 1, 2, 0.5], ['6', 0, 2.5, 0.5], ['4', 0, 3, 0.5], ['3', 0, 3.5, 0.5], ['2', 0, 4, 0.5], ['5', 0, 4.5, 0.5], ['7', 0, 5, 0.5], ['2', 1, 5.5, 0.5], ['4', 1, 6, 0.5], ['5', 1, 6.5, 0.5], ['6', 1, 7, 0.5], ['b6', 1, 7.5, 0.5], ['5', 1, 8, 0.5], ['3', 1, 8.5, 0.5], ['1', 1, 9, 0.5], ['7', 0, 9.5, 0.5], ['6', 0, 10, 0.5], ['5', 0, 10.5, 0.5], ['3', 0, 11, 1]],
    concept: 'Corcheas sin cortar durante tres acordes: escala hacia abajo en el ii, arpegio hacia arriba en el V y un cromatismo (La – La♭ → Sol) para entrar al I.', tip: 'En cada cambio de acorde la línea se mueve por grado conjunto (Mi → Re, La♭ → Sol): así una frase se encadena con la siguiente.',
  },
  {
    id: 'bebop-dorian', title: 'Escala bebop menor (dórica)', context: 'dorianVamp', defaultKey: 'D', bars: 2, level: 3,
    notes: [['1', 1, 0, 0.5], ['7', 0, 0.5, 0.5], ['b7', 0, 1, 0.5], ['6', 0, 1.5, 0.5], ['5', 0, 2, 0.5], ['4', 0, 2.5, 0.5], ['b3', 0, 3, 0.5], ['2', 0, 3.5, 0.5], ['1', 0, 4, 1], ['5', 0, 5, 0.5], ['b7', 0, 5.5, 0.5], ['1', 1, 6, 1.5]],
    concept: 'Dórico con la 7ª mayor de paso (Do♯ en Re menor): bajando en corcheas desde la tónica, 1 – ♭7 – 5 – ♭3 caen en los tiempos.', tip: 'El Do♯ es solo de paso: corto, entre Re y Do.',
  },
  {
    id: 'bebop-major-iiVI', title: 'Escalas bebop menor y mayor en el ii-V-I', context: 'iiVI', defaultKey: 'C', bars: 4, level: 3,
    notes: [['2', 1, 0, 0.5], ['#1', 1, 0.5, 0.5], ['1', 1, 1, 0.5], ['7', 0, 1.5, 0.5], ['6', 0, 2, 0.5], ['5', 0, 2.5, 0.5], ['4', 0, 3, 0.5], ['3', 0, 3.5, 0.5], ['4', 0, 4, 0.5], ['5', 0, 4.5, 0.5], ['7', 0, 5, 0.5], ['2', 1, 5.5, 0.5], ['4', 1, 6, 0.5], ['5', 1, 6.5, 0.5], ['6', 1, 7, 0.5], ['b6', 1, 7.5, 0.5], ['5', 1, 8, 0.5], ['4', 1, 8.5, 0.5], ['3', 1, 9, 0.5], ['2', 1, 9.5, 0.5], ['1', 1, 10, 0.5], ['7', 0, 10.5, 0.5], ['6', 0, 11, 0.5], ['#5', 0, 11.5, 0.5], ['5', 0, 12, 1]],
    concept: 'Sobre Dm7, bebop menor bajando desde Re (Do♯ de paso); sobre Cmaj7, bebop mayor bajando desde Sol (Sol♯ de paso): las notas del acorde caen en los tiempos.', tip: 'La nota de paso de la bebop mayor (♯5) está entre el 5 y el 6: Sol – Sol♯ – La.',
  },
  {
    id: 'triplets-iiVI', title: 'Tresillos de arpegio', context: 'iiVI', defaultKey: 'C', bars: 3, level: 3,
    notes: [['2', 0, 0, 1 / 3], ['4', 0, 1 / 3, 1 / 3], ['6', 0, 2 / 3, 1 / 3], ['1', 1, 1, 0.5], ['6', 0, 1.5, 0.5], ['3', 1, 2, 1 / 3], ['2', 1, 7 / 3, 1 / 3], ['1', 1, 8 / 3, 1 / 3], ['6', 0, 3, 0.5], ['1', 1, 3.5, 0.5], ['7', 0, 4, 1 / 3], ['2', 1, 13 / 3, 1 / 3], ['4', 1, 14 / 3, 1 / 3], ['6', 1, 5, 0.5], ['4', 1, 5.5, 0.5], ['b6', 1, 6, 1 / 3], ['5', 1, 19 / 3, 1 / 3], ['4', 1, 20 / 3, 1 / 3], ['2', 1, 7, 0.5], ['4', 1, 7.5, 0.5], ['3', 1, 8, 2]],
    concept: 'Un tresillo de corchea mete tres notas en un tiempo: sirve para subir un arpegio (Re – Fa – La, Si – Re – Fa) o para un giro rápido que baja (Mi – Re – Do).', tip: 'Cuenta «1-tri-pi 2 y»: el tresillo dura lo mismo que dos corcheas.',
  },
  {
    id: 'iiVI-3to9', title: 'Arpegios de la 3ª a la 9ª', context: 'iiVI', defaultKey: 'C', bars: 3, level: 3,
    notes: [['4', 0, 0, 0.5], ['6', 0, 0.5, 0.5], ['1', 1, 1, 0.5], ['3', 1, 1.5, 0.5], ['2', 1, 2, 0.5], ['1', 1, 2.5, 0.5], ['6', 0, 3, 0.5], ['1', 1, 3.5, 0.5], ['7', 0, 4, 0.5], ['2', 1, 4.5, 0.5], ['4', 1, 5, 0.5], ['6', 1, 5.5, 0.5], ['b6', 1, 6, 0.5], ['4', 1, 6.5, 0.5], ['2', 1, 7, 0.5], ['4', 1, 7.5, 0.5], ['3', 1, 8, 0.5], ['5', 1, 8.5, 0.5], ['7', 1, 9, 0.5], ['2', 2, 9.5, 1.5]],
    concept: 'Empezar el arpegio en la 3ª (3-5-7-9) en vez de la fundamental: Fa-La-Do-Mi sobre Dm7, Si-Re-Fa-La sobre G7, Mi-Sol-Si-Re sobre Cmaj7. La última nota es la 9ª.', tip: 'Es el recurso favorito de Charlie Parker: suena «por encima» del acorde sin salirse de él.',
  },
  {
    id: 'dim-over-V', title: 'Disminuido sobre el V7', context: 'iiVI', defaultKey: 'C', bars: 3, level: 3,
    notes: [['1', 1, 0, 0.5], ['6', 0, 0.5, 0.5], ['4', 0, 1, 0.5], ['2', 0, 1.5, 0.5], ['3', 0, 2, 0.5], ['4', 0, 2.5, 0.5], ['5', 0, 3, 0.5], ['6', 0, 3.5, 0.5], ['7', 0, 4, 0.5], ['2', 1, 4.5, 0.5], ['4', 1, 5, 0.5], ['b6', 1, 5.5, 0.5], ['5', 1, 6, 0.5], ['3', 1, 6.5, 0.5], ['b2', 1, 7, 0.5], ['b7', 0, 7.5, 0.5], ['6', 0, 8, 0.5], ['5', 0, 8.5, 0.5], ['3', 0, 9, 1.5]],
    concept: 'Sobre G7, el arpegio disminuido desde la 3ª (Si – Re – Fa – La♭ = G7♭9 sin fundamental) y luego la escala semitono-tono (Sol – Mi – Re♭ – Si♭).', tip: 'Todas las notas cromáticas de la línea son tensiones del G7: ♭9 (La♭), ♯11 (Re♭), ♯9 (Si♭) y 13 (Mi).',
  },
  {
    id: 'double-time', title: 'Double time: semicorcheas sobre el V', context: 'iiVI', defaultKey: 'C', bars: 3, level: 3,
    notes: [['2', 0, 0, 0.5], ['4', 0, 0.5, 0.5], ['6', 0, 1, 0.5], ['1', 1, 1.5, 0.5], ['3', 1, 2, 0.5], ['2', 1, 2.5, 0.5], ['1', 1, 3, 0.5], ['b7', 0, 3.5, 0.5], ['7', 0, 4, 0.25], ['1', 1, 4.25, 0.25], ['2', 1, 4.5, 0.25], ['4', 1, 4.75, 0.25], ['6', 1, 5, 0.25], ['b6', 1, 5.25, 0.25], ['5', 1, 5.5, 0.25], ['4', 1, 5.75, 0.25], ['4', 1, 6, 0.25], ['2', 1, 6.25, 0.25], ['7', 0, 6.5, 0.25], ['2', 1, 6.75, 0.25], ['4', 1, 7, 0.25], ['6', 1, 7.5 - 0.25, 0.25], ['5', 1, 7.5, 0.25], ['4', 1, 7.75, 0.25], ['3', 1, 8, 2]],
    concept: 'El ii en corcheas y el V al doble de velocidad (semicorcheas): la armonía sigue igual de lenta, solo se divide el pulso en cuatro.', tip: 'Practícalo a la mitad del tempo. Lo difícil no es la velocidad: es volver a las corcheas sin perder el pulso.',
  },
  {
    id: 'pent-groups', title: 'Bajada en grupos de 4', context: 'blues12', defaultKey: 'A', bars: 3, level: 2,
    notes: [['b3', 1, 0, 0.5], ['1', 1, 0.5, 0.5], ['b7', 0, 1, 0.5], ['5', 0, 1.5, 0.5], ['1', 1, 2, 0.5], ['b7', 0, 2.5, 0.5], ['5', 0, 3, 0.5], ['4', 0, 3.5, 0.5], ['b7', 0, 4, 0.5], ['5', 0, 4.5, 0.5], ['4', 0, 5, 0.5], ['b3', 0, 5.5, 0.5], ['5', 0, 6, 0.5], ['4', 0, 6.5, 0.5], ['b3', 0, 7, 0.5], ['1', 0, 7.5, 0.5], ['b7', -1, 8, 0.5], ['1', 0, 8.5, 1.5]],
    concept: 'La pentatónica menor bajando en grupos de cuatro notas: cada grupo empieza una nota más abajo que el anterior.', tip: 'Es la secuencia más usada para recorrer la escala rápido sin sonar a ejercicio. Pruébala también subiendo.',
  },
  {
    id: 'pent-rolling', title: 'El «rodillo» en tresillos', context: 'blues12', defaultKey: 'A', bars: 2, level: 2,
    notes: [['4', 0, 0, 1 / 3], ['b3', 0, 1 / 3, 1 / 3], ['1', 0, 2 / 3, 1 / 3], ['4', 0, 1, 1 / 3], ['b3', 0, 4 / 3, 1 / 3], ['1', 0, 5 / 3, 1 / 3], ['4', 0, 2, 1 / 3], ['b3', 0, 7 / 3, 1 / 3], ['1', 0, 8 / 3, 1 / 3], ['5', -1, 3, 0.5], ['b7', -1, 3.5, 0.5], ['1', 0, 4, 2]],
    concept: 'Tres notas de la pentatónica (4 – ♭3 – 1) repetidas en tresillos: una figura corta que gira crea impulso.', tip: 'Repite la figura hasta que suene pareja y luego sal con una nota larga. Funciona sobre los tres acordes del blues.',
  },
  {
    id: 'pent-repeat', title: 'Repetir y cambiar el final (A A B)', context: 'blues12', defaultKey: 'A', bars: 4, level: 2,
    notes: [['b3', 1, 0, 0.5], ['1', 1, 0.5, 0.5], ['b7', 0, 1, 0.5], ['1', 1, 1.5, 1.5], ['b3', 1, 8, 0.5], ['1', 1, 8.5, 0.5], ['b7', 0, 9, 0.5], ['1', 1, 9.5, 1.5], ['5', 0, 12, 0.5], ['4', 0, 12.5, 0.5], ['b3', 0, 13, 0.5], ['1', 0, 13.5, 2]],
    concept: 'La misma frase dos veces, con silencio entre medio, y una respuesta distinta: la forma A A B de las letras del blues.', tip: 'El silencio es parte de la frase: cuenta los tiempos que no tocas.',
  },
  {
    id: 'pent-superimpose', title: 'Pentatónicas sobre el ii-V-I', context: 'iiVI', defaultKey: 'C', bars: 3, level: 3,
    notes: [['2', 1, 0, 0.5], ['1', 1, 0.5, 0.5], ['6', 0, 1, 0.5], ['5', 0, 1.5, 0.5], ['4', 0, 2, 0.5], ['5', 0, 2.5, 0.5], ['6', 0, 3, 0.5], ['1', 1, 3.5, 0.5], ['2', 1, 4, 0.5], ['4', 1, 4.5, 0.5], ['5', 1, 5, 0.5], ['6', 1, 5.5, 0.5], ['5', 1, 6, 0.5], ['4', 1, 6.5, 0.5], ['2', 1, 7, 0.5], ['1', 1, 7.5, 0.5], ['7', 0, 8, 0.5], ['2', 1, 8.5, 0.5], ['3', 1, 9, 0.5], ['5', 1, 9.5, 0.5], ['3', 1, 10, 2]],
    concept: 'Re menor pentatónica sobre Dm7 y G7 (en G7 da 5 – ♭7 – 1 – 9 – 11) y Mi menor pentatónica sobre Cmaj7 (da 3 – 5 – 6 – 7 – 9).', tip: 'Cambiar de pentatónica justo en el Cmaj7 (Si en vez de Do) es lo que hace que se oiga la resolución.',
  },
  {
    id: 'pent-fourths', title: 'Pentatónica en cuartas', context: 'dorianVamp', defaultKey: 'D', bars: 2, level: 3,
    notes: [['5', -1, 0, 0.5], ['1', 0, 0.5, 0.5], ['b7', -1, 1, 0.5], ['b3', 0, 1.5, 0.5], ['1', 0, 2, 0.5], ['4', 0, 2.5, 0.5], ['4', 0, 3, 0.5], ['b7', 0, 3.5, 0.5], ['5', 0, 4, 0.5], ['1', 1, 4.5, 0.5], ['b7', 0, 5, 0.5], ['5', 0, 5.5, 2]],
    concept: 'Notas de la pentatónica de dos en dos, a distancia de cuarta (La–Re, Do–Fa, Re–Sol, Sol–Do): el sonido abierto del jazz modal.', tip: 'Las cuartas suenan menos «a escala» que los grados conjuntos: úsalas sobre acordes largos.',
  },
];

export const phraseById = (id: string) => PHRASES.find((p) => p.id === id);

/** Alturas de concierto de la frase a partir de la tónica (con octava). */
export function phrasePitches(p: Phrase, tonic: Pitch): Pitch[] {
  return p.notes.map(([deg, oct]) => {
    const iv = IV[deg];
    return transposePitch(tonic, { semitones: iv.semitones + 12 * oct, degree: iv.degree + 7 * oct });
  });
}

export function phraseEvents(p: Phrase, tonic: Pitch) {
  const ps = phrasePitches(p, tonic);
  return p.notes.map(([, , start, dur], i) => ({ midi: midi(ps[i]), start, dur }));
}

/** Elige la octava de la tónica para que la frase quede en un rango dado (MIDI de concierto). */
export function fitTonic(p: Phrase, key: Note, lo: number, hi: number): Pitch {
  let best: Pitch = { ...key, octave: 4 };
  let bestScore = Infinity;
  for (let o = 1; o <= 6; o++) {
    const t = { ...key, octave: o };
    const ms = phrasePitches(p, t).map(midi);
    const min = Math.min(...ms);
    const max = Math.max(...ms);
    const score = Math.max(0, lo - min) + Math.max(0, max - hi) + Math.abs((min + max) / 2 - (lo + hi) / 2) * 0.01;
    if (score < bestScore) { bestScore = score; best = t; }
  }
  return best;
}
