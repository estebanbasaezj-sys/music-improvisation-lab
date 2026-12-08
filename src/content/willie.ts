// «Jazz Everyone…!» de Willie Thomas: curso en video para trompeta, aplicado al saxofón (y a cualquier
// instrumento). Material de uso personal: los videos viven en el computador del alumno (carpeta
// jazz-everyone/video) y aquí solo se guardan el mapa de cada lección, las ideas principales y el
// vocabulario transcrito de las láminas y del audio, listo para tocarlo con partitura y acompañamiento.
import { DrillSpec, SEQ } from '../learn/courseDrill';
import type { BackingStyle } from '../audio/backing';

export interface Chapter { t: number; title: string; play?: boolean }

export interface CourseDrill extends DrillSpec {
  id: string;
  title: string;
  concept: string;
  tip: string;
  /** de dónde salen las notas: lámina leída y confirmada con el audio, o patrón descrito en la lección */
  source: 'transcrito' | 'lamina' | 'patron';
  bpm: number;
  style: BackingStyle;
  /** minuto del video donde se explica / se toca */
  t?: number;
  /** pista del curso para tocar encima (archivo en la carpeta de videos) */
  track?: string;
  /** cuántas tonalidades del recorrido mostrar por defecto */
  keys?: number;
}

export interface PendingTune { id: string; title: string; what: string; t: number; track?: string }

export interface CourseLesson {
  id: string;
  n: string;
  title: string;
  subtitle: string;
  /** video local (sin video: lección basada en una lámina o apunte) */
  video?: string;
  minutes: number;
  ideas: string[];
  chapters: Chapter[];
  drills: CourseDrill[];
  pending?: PendingTune[];
  homework: string[];
}

/** Pistas del curso (carpeta «Audio tracks»), copiadas con estos nombres junto a los videos. */
export const TRACKS: Record<string, string> = {
  'track-01': 'Ciclo de dominantes (4 compases cada uno)',
  'track-02': 'Blues en Si♭ (concierto)',
  'track-03': 'Ciclo de dominantes (8 compases cada uno)',
  'track-04': 'Blues en Fa lento',
  'track-05': 'Blues en Fa moderado',
  'track-06': 'ii–V–I en todas las tonalidades mayores',
  'track-07': "Trailin' On",
  'track-08': 'Entrenamiento auditivo (lección 2)',
  'track-09': "Kickin' Back",
  'track-10': 'Fa menor, Mi♭ menor, Re menor (dórico)',
  'track-11': 'Simplicitude',
  'track-12': 'Rhythm Changes (sección A)',
  'track-13': 'Rhythm Changes (puente)',
  'track-14': 'Rhythm Changes (32 compases)',
  'track-15': 'Entrenamiento auditivo (lección 5)',
  'track-16': 'Nat and Sol',
  'track-17': 'Entrenamiento auditivo (lección 6)',
};

const m = (min: number, s = 0) => min * 60 + s;

export const WILLIE_METHOD = [
  'El vocabulario del jazz son melodías simples —pentatónicas y escala de blues— conectadas con cromatismos y organizadas alrededor de los centros tonales (Wynton Kelly a Willie Thomas).',
  'Los centros tonales se mueven por el círculo de cuartas: cada fundamental es el «tiempo débil» (5) que lleva al siguiente «tiempo fuerte» (1).',
  'Todo se practica en las 12 tonalidades, alrededor del ciclo de dominantes, primero mirando y luego sin mirar.',
  'Escucha → imita → crea: toca encima de Uncle Willie como en una conversación, cópialo y después inventa con lo mismo.',
  'Cada lección termina con un ejercicio de ritmo (aplicar figuras rítmicas al vocabulario) y entrenamiento auditivo (llamada y respuesta sin partitura).',
];

export const COURSE: CourseLesson[] = [
  {
    id: 'gratis', n: '0', title: 'Lección gratuita', subtitle: 'Centros tonales, blues y pares pentatónicos', video: 'free-lesson', minutes: 33,
    ideas: [
      'Cualquiera de las 12 notas puede ser centro tonal: lo que la convierte en «casa» es llegar a ella en tiempo fuerte desde su 5ª en tiempo débil.',
      'El círculo de cuartas (C F B♭ E♭ A♭ D♭ G♭ B E A D G) es el mapa: memoriza las posiciones como un reloj.',
      'El acorde de dominante (1-3-5-♭7) es el «acorde de acción»: su escala propia es la base del vocabulario.',
      'Blues de 12 compases: forma de tres partes con I7, IV7 y V7. Con fundamentales y quintas ya se puede tocar.',
      'Pentatónica de blues (menor): escala menor sin 2ª ni 6ª → 1 ♭3 4 5 ♭7, tocada sobre todo el blues.',
      'Pares pentatónicos: la pentatónica mayor desde su 2º grado (2-3-5-6-1-2) se agrupa en pares de notas que encadenan todo el círculo.',
    ],
    chapters: [
      { t: m(0, 35), title: 'Bienvenida: el lenguaje del jazz según Wynton Kelly' },
      { t: m(3, 10), title: 'Las 12 notas, el círculo de cuartas y los centros tonales' },
      { t: m(4, 50), title: 'Tiempos fuertes y débiles: 5 → 1' },
      { t: m(8, 4), title: 'Tocar: fundamentales alrededor del círculo', play: true },
      { t: m(10, 11), title: 'Teoría: escala de Fa mayor, acordes y escala dominante' },
      { t: m(12, 41), title: 'Tocar: fundamentales y quintas', play: true },
      { t: m(14, 20), title: 'La forma del blues en Si♭' },
      { t: m(15, 52), title: 'Tocar: blues con fundamentales y quintas', play: true },
      { t: m(16, 44), title: 'De la escala menor a la pentatónica de blues' },
      { t: m(18, 31), title: 'Tocar: pentatónica de blues', play: true },
      { t: m(19, 26), title: 'Yo Dude Blues: cómo está hecho' },
      { t: m(20, 53), title: 'Tocar: Yo Dude Blues e improvisación', play: true },
      { t: m(22, 34), title: 'Pares pentatónicos en la escala dominante' },
      { t: m(24, 20), title: 'Tocar: pares alrededor del ciclo de dominantes', play: true },
      { t: m(26, 4), title: 'Ejercicio de ritmo', play: true },
      { t: m(28, 26), title: 'Entrenamiento auditivo: escucha e imita', play: true },
      { t: m(30, 38), title: 'Cierre: tres pares sobre un tema «sofisticado»', play: true },
    ],
    drills: [
      {
        id: 'g-raices', title: 'Fundamental y quinta alrededor del círculo', source: 'lamina', t: m(4, 50), track: 'track-01',
        concept: 'Tiempo débil (4) en la 5ª → tiempo fuerte (1) en la fundamental: así el oído reconoce cada nueva tónica.',
        tip: 'Hazlo primero mirando y luego sin mirar, cantando el nombre de cada tónica. Es la base para «saber dónde estás».',
        key: 'C', chart: 'C7 | C7', notes: [['1', 0, 0, 3], ['5', -1, 3, 1], ['1', 0, 4, 3]], lead: [['5', -1, 7, 1]],
        sequence: SEQ.cycle, keys: 6, bpm: 100, style: 'swing',
      },
      {
        id: 'g-pentablues', title: 'Pentatónica de blues sobre el blues en Si♭', source: 'lamina', t: m(16, 44), track: 'track-02',
        concept: 'La misma escala (1 ♭3 4 5 ♭7) sirve para los tres acordes del blues: sobre el IV7 y el V7 las mismas notas cambian de color.',
        tip: 'Subir y bajar es solo el comienzo: Willie empieza a variar el ritmo y a repetir pedazos enseguida. Haz lo mismo.',
        key: 'Bb', chart: 'Bb7 | Eb7 | Bb7 | Bb7 | Eb7 | Eb7 | Bb7 | Bb7 | F7 | Eb7 | Bb7 | F7',
        notes: [
          ['1', 0, 0, 1], ['b3', 0, 1, 1], ['4', 0, 2, 1], ['5', 0, 3, 1], ['b7', 0, 4, 1], ['1', 1, 5, 3],
          ['1', 1, 8, 1], ['b7', 0, 9, 1], ['5', 0, 10, 1], ['4', 0, 11, 1], ['b3', 0, 12, 1], ['1', 0, 13, 3],
          ['1', 0, 16, 1], ['b3', 0, 17, 1], ['4', 0, 18, 1], ['5', 0, 19, 1], ['b7', 0, 20, 1], ['1', 1, 21, 3],
          ['1', 1, 24, 1], ['b7', 0, 25, 1], ['5', 0, 26, 1], ['4', 0, 27, 1], ['b3', 0, 28, 1], ['1', 0, 29, 3],
          ['5', 0, 32, 1], ['b7', 0, 33, 1], ['1', 1, 34, 2], ['b7', 0, 36, 1], ['5', 0, 37, 1], ['4', 0, 38, 2],
          ['b3', 0, 40, 1], ['4', 0, 41, 1], ['1', 0, 42, 2], ['5', -1, 44, 1], ['b7', -1, 45, 1], ['1', 0, 46, 2],
        ],
        phrases: [
          { start: 0, end: 16, title: 'Compases 1–4', text: 'Sube y baja sobre I7 – IV7 – I7.' },
          { start: 16, end: 32, title: 'Compases 5–8', text: 'Lo mismo sobre el IV7: escucha cómo cambia el color.' },
          { start: 32, end: 48, title: 'Compases 9–12', text: 'V7 – IV7 – I7 – V7: la frase termina en la tónica.' },
        ],
        bpm: 110, style: 'blues',
      },
      {
        id: 'g-yodude', title: 'Yo Dude Blues (tema)', source: 'transcrito', t: m(20, 53), track: 'track-02',
        concept: 'La pentatónica de blues organizada alrededor de los centros tonales: un motivo de tres notas (1-♭3-4) que siempre cae en el tiempo 1 del compás siguiente, y su respuesta ♭7-5-♭7-1.',
        tip: 'Transcrito de la lámina y confirmado con el audio. Fíjate que casi todas las frases empiezan después del tiempo 2: así suena «de jazz».',
        key: 'Bb', chart: 'F7 | Bb7 | Eb7 | Bb7 | Bb7 | Eb7 | Eb7 | Bb7 | Bb7 | F7 | Eb7 | Bb7 | F7',
        notes: [
          ['5', -1, 2.5, 0.5], ['b7', -1, 3, 0.5], ['1', 0, 3.5, 2.5],
          ['1', 0, 6.5, 0.5], ['b3', 0, 7, 0.5], ['4', 0, 7.5, 2.5],
          ['4', 0, 10.5, 0.5], ['b3', 0, 11, 0.5], ['1', 0, 11.5, 2.5],
          ['b7', -1, 14, 0.5], ['5', -1, 14.5, 0.5], ['b7', -1, 15, 0.5], ['1', 0, 15.5, 2.5],
          ['1', 0, 18.5, 0.5], ['b3', 0, 19, 0.5], ['4', 0, 19.5, 2.5],
          ['4', 0, 22.5, 0.5], ['b3', 0, 23, 0.5], ['1', 0, 23.5, 2.5],
          ['b7', -1, 26, 0.5], ['5', -1, 26.5, 0.5], ['b7', -1, 27, 0.5], ['1', 0, 27.5, 1.5],
          ['b3', 0, 29, 0.5], ['1', 0, 29.5, 0.5], ['b7', -1, 30, 0.5], ['5', -1, 30.5, 0.5], ['b7', -1, 31, 0.5], ['1', 0, 31.5, 3.5],
          ['2', 0, 35, 1],
          ['4', 0, 36, 0.5], ['5', 0, 36.5, 2.5], ['1', 0, 39, 1],
          ['b3', 0, 40, 0.5], ['4', 0, 40.5, 1.5], ['5', -1, 42.5, 0.5], ['b7', -1, 43, 0.5], ['1', 0, 43.5, 2.5],
          ['b3', 0, 46, 0.5], ['1', 0, 46.5, 0.5], ['b7', -1, 47, 0.5], ['1', 0, 47.5, 2.5],
          ['5', -1, 50.5, 0.5], ['b7', -1, 51, 0.5], ['1', 0, 51.5, 0.5],
        ],
        phrases: [
          { start: 0, end: 12, title: 'Anacrusa y compases 1–2', text: 'F-A♭-B♭ → la llamada B♭-D♭-E♭ que cae en el tiempo 1 del IV7.' },
          { start: 12, end: 20, title: 'Compases 3–4', text: 'La respuesta A♭-F-A♭-B♭ y otra vez la llamada.' },
          { start: 20, end: 28, title: 'Compases 5–6', text: 'La misma idea sobre el IV7 (E♭7).' },
          { start: 28, end: 36, title: 'Compases 7–8', text: 'Bajada por la pentatónica hasta la tónica larga y el Do acentuado.' },
          { start: 36, end: 44, title: 'Compases 9–10', text: 'E♭-F sobre el V7, y otra vez la respuesta.' },
          { start: 44, end: 52, title: 'Compases 11–12', text: 'Cierre y anacrusa para volver a empezar.' },
        ],
        bpm: 126, style: 'blues',
      },
      {
        id: 'g-pares', title: 'Pares pentatónicos en el ciclo de dominantes', source: 'transcrito', t: m(22, 34), track: 'track-01',
        concept: 'Sobre cada dominante: el par 1-2 y el par 5-6 (de su pentatónica mayor). El 5-6 del final es la anacrusa del acorde siguiente.',
        tip: 'Copiado de la lámina «Pentatonic pairs in dominant 7th cycle». Willie los toca primero tal cual y luego les cambia el ritmo: haz lo mismo cuando ya salgan solos.',
        key: 'C', chart: 'C7 | C7 | C7 | C7',
        notes: [['1', 0, 0, 2], ['2', 0, 2, 2], ['1', 0, 4, 2], ['5', -1, 6, 1], ['6', -1, 7, 1], ['1', 0, 8, 1], ['2', 0, 9, 1], ['1', 0, 10, 1], ['6', -1, 11, 1], ['1', 0, 12, 2]],
        lead: [['5', -1, 14, 1], ['6', -1, 15, 1]],
        sequence: SEQ.cycle, keys: 4, bpm: 116, style: 'swing',
      },
    ],
    homework: [
      'Toca las fundamentales del círculo sin mirar hasta que tus dedos «sepan» cada tónica.',
      'Pentatónica de blues en Si♭ (concierto) sobre la pista 2: sube, baja y luego inventa frases cortas.',
      'Memoriza Yo Dude Blues y tócalo con la pista; después improvisa con las mismas notas.',
      'Pares 1-2 y 5-6 en las 12 tonalidades con la pista 1.',
    ],
  },
  {
    id: 'l1', n: '1', title: 'Lección 1', subtitle: 'Par + 3ª y la escala de blues', video: 'lesson1', minutes: 40,
    ideas: [
      'La escala de Fa mayor «extendida» contiene la escala de C7 (su V): de ahí salen los pares (5-6, 1-2) de la cadena pentatónica.',
      'En el blues, las 3ª y 7ª de I7, IV7 y V7 (los tritonos) se mueven por semitonos: son las notas guía. La sensible sube, la 7ª baja.',
      'Nuevo vocabulario: el par pentatónico + 3ª (5-6-1-2 y arriba la 3ª). Es la «nota nueva» que hay que escuchar.',
      'La escala de blues: a la pentatónica de blues se le agrega la ♭5 de paso (1 ♭3 4 ♭5 5 ♭7). Úsala como nota de paso o para dar la vuelta, no en cada frase.',
      'Mezclar: 4 compases de par + 3ª, 4 de escala de blues y después todo junto. La variedad es lo que hace interesante un solo.',
    ],
    chapters: [
      { t: m(0, 9), title: 'Repaso: la escala de Fa mayor extendida y los pares' },
      { t: m(2, 57), title: 'Al piano: tritonos, notas guía y el sonido del blues' },
      { t: m(7, 0), title: 'Par pentatónico + 3ª' },
      { t: m(9, 28), title: 'Tocar: par + 3ª alrededor del círculo', play: true },
      { t: m(13, 20), title: 'La escala de blues: agregar la ♭5' },
      { t: m(15, 7), title: 'Tocar: escala de blues alrededor del círculo', play: true },
      { t: m(18, 38), title: 'Mezclar las dos ideas' },
      { t: m(19, 40), title: 'Tocar: mezcla, dejando espacio para ti', play: true },
      { t: m(23, 27), title: 'My Baby-Mama Blues: cómo está hecho' },
      { t: m(25, 41), title: 'Tocar: My Baby-Mama Blues e improvisación', play: true },
      { t: m(32, 1), title: 'Ejercicio de ritmo con tresillos', play: true },
      { t: m(34, 52), title: 'Entrenamiento auditivo: llamada y respuesta', play: true },
      { t: m(38, 10), title: 'Cierre: cómo estudiar con las láminas' },
    ],
    drills: [
      {
        id: 'l1-par3', title: 'Par pentatónico + 3ª', source: 'patron', t: m(7, 0), track: 'track-01',
        concept: '5-6-1-2 (dos pares) y la 3ª arriba: toda la pentatónica mayor de cada dominante en una frase.',
        tip: 'Escucha la 3ª: es la nota nueva. Después de la lámina, Willie la desordena y le cambia el ritmo.',
        key: 'C', chart: 'C7 | C7',
        notes: [['5', -1, 0, 1], ['6', -1, 1, 1], ['1', 0, 2, 0.5], ['2', 0, 2.5, 0.5], ['3', 0, 3, 1], ['2', 0, 4, 0.5], ['1', 0, 4.5, 0.5], ['6', -1, 5, 1], ['1', 0, 6, 2]],
        sequence: SEQ.cycle, keys: 6, bpm: 112, style: 'swing',
      },
      {
        id: 'l1-blues', title: 'Escala de blues con la ♭5', source: 'patron', t: m(13, 20), track: 'track-01',
        concept: '1 ♭3 4 ♭5 5 ♭7: la ♭5 conecta el 4 con el 5 por semitonos y es un buen lugar para dar la vuelta.',
        tip: 'Toca la ♭5 corta y de paso. Si la pones en todas las frases suena monótono (lo dice Willie).',
        key: 'C', chart: 'C7 | C7',
        notes: [['1', 0, 0, 0.5], ['b3', 0, 0.5, 0.5], ['4', 0, 1, 0.5], ['b5', 0, 1.5, 0.5], ['5', 0, 2, 0.5], ['b7', 0, 2.5, 0.5], ['1', 1, 3, 0.5], ['b7', 0, 3.5, 0.5], ['5', 0, 4, 0.5], ['b5', 0, 4.5, 0.5], ['4', 0, 5, 0.5], ['b3', 0, 5.5, 0.5], ['1', 0, 6, 2]],
        sequence: SEQ.cycle, keys: 6, bpm: 112, style: 'swing',
      },
    ],
    pending: [{ id: 'l1-babymama', title: 'My Baby-Mama Blues (blues en Fa)', what: 'Tema con el par + 3ª sobre cada acorde del blues. Mientras lo transcribo, tócalo con el video.', t: m(25, 41), track: 'track-05' }],
    homework: [
      'Par + 3ª y escala de blues en las 12 tonalidades (pista 1).',
      'Blues en Fa (pistas 4 y 5): 4 compases de cada idea, luego mezclarlas.',
      'Ejercicio de ritmo: aplica cada figura de tresillos al vocabulario, una por una, y luego combínalas.',
    ],
  },
  {
    id: 'l2', n: '2', title: 'Lección 2', subtitle: 'Pares pentatónicos en el ii–V–I', video: 'lesson2', minutes: 40,
    ideas: [
      'El ii–V–I es la progresión más importante: está en casi todos los temas. Escalas: dórica sobre el ii, dominante sobre el V, mayor sobre el I (las tres son la misma escala mayor).',
      'Los pares de la pentatónica de la tonalidad (2-3, 5-6, 1-2) encajan en el ii, el V y el I: son melodías naturales para la cadencia.',
      'ii–V–I en 12 tonalidades: el I mayor se vuelve menor y pasa a ser el ii de la tonalidad un tono abajo (C → B♭ → A♭ …); a mitad de camino se sube medio tono. Es la armonía de «Tune Up» y «How High the Moon».',
      'Par + 3ª y escala de blues también funcionan en el ii–V–I; la lámina trae un «special lick».',
      'Entrenamiento auditivo: aprender a reconocer si un acorde es menor, dominante o mayor, y su movimiento de fundamentales.',
    ],
    chapters: [
      { t: m(0, 9), title: 'El ii–V–I y el sistema de centros tonales' },
      { t: m(3, 53), title: 'Tritono y pentatónicas a cada lado del círculo' },
      { t: m(4, 33), title: 'Chart 1: escalas del ii, del V y del I' },
      { t: m(6, 48), title: 'Chart 2: pares pentatónicos en el ii–V–I' },
      { t: m(9, 32), title: 'Chart 3: pares en el círculo bajando por tonos' },
      { t: m(11, 39), title: 'Chart 4: ii–V–I en 12 tonalidades' },
      { t: m(14, 25), title: 'Tocar: imitar a Uncle Willie («copycat»)', play: true },
      { t: m(16, 30), title: 'Tocar: pares con el chart', play: true },
      { t: m(19, 33), title: 'Par + 3ª y escalas de blues; «special lick»' },
      { t: m(20, 18), title: 'Tocar: par + 3ª en el ii–V–I', play: true },
      { t: m(24, 5), title: "Trailin' On: forma y armonía" },
      { t: m(26, 5), title: "Tocar: Trailin' On e improvisación", play: true },
      { t: m(28, 18), title: 'Ejercicio de ritmo (tresillos) sobre blues en Fa', play: true },
      { t: m(32, 8), title: 'Entrenamiento auditivo: menor, dominante, mayor' },
      { t: m(35, 58), title: 'Tocar: llamada y respuesta, ii–V en 12 tonalidades', play: true },
      { t: m(38, 46), title: 'Cierre: estudia las láminas y escucha discos' },
    ],
    drills: [
      {
        id: 'l2-pares-iivi', title: 'Pares en el ii–V–I, 12 tonalidades', source: 'patron', t: m(11, 39), track: 'track-06',
        concept: 'Sobre el ii: 2-3-5-6 de la tonalidad; sobre el V: 5-6-1-2; sobre el I: 1-2-3. El I mayor se vuelve menor y empieza la cadencia siguiente.',
        tip: 'Sigue el recorrido de la lámina (Chart 4): C, B♭, A♭, G♭, E, D… y medio tono arriba a D♭. Di en voz alta la tonalidad antes de llegar.',
        key: 'C', chart: 'Dm7 | G7 | Cmaj7 | Cmaj7',
        notes: [['2', 0, 0, 1], ['3', 0, 1, 1], ['5', 0, 2, 1], ['6', 0, 3, 1], ['5', 0, 4, 1], ['6', 0, 5, 1], ['1', 1, 6, 1], ['2', 1, 7, 1], ['3', 1, 8, 2], ['2', 1, 10, 1], ['1', 1, 11, 1], ['6', 0, 12, 2], ['5', 0, 14, 2]],
        sequence: SEQ.down2, keys: 4, bpm: 120, style: 'swing',
      },
    ],
    pending: [
      { id: 'l2-special', title: '«Special lick» (par + 3ª y escala de blues en el ii–V–I)', what: 'Lámina «Pentatonic Pairs + 3rd and Blues Scales».', t: m(19, 33), track: 'track-06' },
      { id: 'l2-trailin', title: "Trailin' On (tema en Fa, forma AABA)", what: 'Tema con ii–V y ii–V–I. Mientras lo transcribo, tócalo con el video.', t: m(26, 5), track: 'track-07' },
    ],
    homework: [
      'ii–V–I con pares en las 12 tonalidades (pista 6), siguiendo el recorrido del Chart 4.',
      "Trailin' On con la pista 7.",
      'Escucha la pista de entrenamiento auditivo (pista 8) e imita cada frase sin partitura.',
    ],
  },
  {
    id: 'l3', n: '3', title: 'Lección 3', subtitle: 'Adornar los pares pentatónicos', video: 'lesson3', minutes: 23,
    ideas: [
      'Adornar un par: rodear sus notas con la nota cromática de abajo (la 7ª natural sobre un dominante). Hay cuatro permutaciones del mismo giro.',
      'Practica una o dos permutaciones hasta que salgan solas, luego las otras, y después alterna entre las cuatro.',
      'Dos adornos sobre un mismo dominante (uno sobre la 5ª, otro sobre la fundamental) dan el sonido del ii–V.',
      "«Kickin' Back»: los pares encadenan cadenas de ii–V–I (el I se vuelve ii del siguiente). Tonalidad difícil (Mi) a propósito.",
      'Las semicorcheas (y no el tresillo) son ideales para los adornos.',
    ],
    chapters: [
      { t: m(0, 7), title: 'Repaso: escala dominante y cadena de pares' },
      { t: m(0, 59), title: 'Adornar los pares: las cuatro permutaciones' },
      { t: m(3, 12), title: 'Tocar: permutaciones 1 y 2', play: true },
      { t: m(4, 42), title: 'Tocar: alternando las cuatro', play: true },
      { t: m(5, 48), title: 'Dos adornos sobre un dominante = sonido ii–V', play: true },
      { t: m(7, 24), title: "Kickin' Back (tema)", play: true },
      { t: m(9, 28), title: "Análisis de Kickin' Back: cadenas ii–V–I" },
      { t: m(13, 0), title: "Tocar: vocabulario de Kickin' Back", play: true },
      { t: m(15, 5), title: 'Cómo practicar con las pistas' },
      { t: m(16, 32), title: 'Ejercicio de ritmo: semicorcheas para los adornos', play: true },
      { t: m(19, 31), title: 'Entrenamiento auditivo: blues en Fa', play: true },
    ],
    drills: [
      {
        id: 'l3-adornos', title: 'Las 4 permutaciones del adorno', source: 'transcrito', t: m(0, 59), track: 'track-01',
        concept: 'Par 1-2 rodeado por la 7ª natural (cromática de abajo): ① 1-2-1-7 → 1 · ② 7-1-2-1 → 1 · ③ 1-7-2-1 → 1 · ④ 2-1-7-2 → 1.',
        tip: 'De la lámina «Embellishing pentatonic pairs», confirmado con el audio (Willie toca «B-C-D-C» sobre C7). Un compás por permutación.',
        key: 'C', chart: 'C7 | C7 | C7 | C7',
        notes: [
          ['1', 0, 0, 0.5], ['2', 0, 0.5, 0.5], ['1', 0, 1, 0.5], ['7', -1, 1.5, 0.5], ['1', 0, 2, 2],
          ['7', -1, 4, 0.5], ['1', 0, 4.5, 0.5], ['2', 0, 5, 0.5], ['1', 0, 5.5, 0.5], ['1', 0, 6, 2],
          ['1', 0, 8, 0.5], ['7', -1, 8.5, 0.5], ['2', 0, 9, 0.5], ['1', 0, 9.5, 0.5], ['1', 0, 10, 2],
          ['2', 0, 12, 0.5], ['1', 0, 12.5, 0.5], ['7', -1, 13, 0.5], ['2', 0, 13.5, 0.5], ['1', 0, 14, 2],
        ],
        sequence: SEQ.cycle, keys: 4, bpm: 112, style: 'swing',
      },
      {
        id: 'l3-iiV', title: 'Dos adornos = sonido ii–V', source: 'lamina', t: m(5, 48), track: 'track-01',
        concept: 'El adorno ① sobre la 5ª del dominante (suena a ii m7) y luego sobre la fundamental: G-7 → C7 con el mismo giro.',
        tip: 'Es la última línea de la lámina. Escucha cómo el mismo dibujo, un quinto más abajo, ya suena a resolución.',
        key: 'C', chart: 'Gm7 | C7',
        notes: [['5', 0, 0, 0.5], ['6', 0, 0.5, 0.5], ['5', 0, 1, 0.5], ['b5', 0, 1.5, 0.5], ['5', 0, 2, 2], ['1', 1, 4, 0.5], ['2', 1, 4.5, 0.5], ['1', 1, 5, 0.5], ['7', 0, 5.5, 0.5], ['1', 1, 6, 2]],
        sequence: SEQ.cycle, keys: 4, bpm: 112, style: 'swing',
      },
    ],
    pending: [{ id: 'l3-kickin', title: "Kickin' Back (tema en Mi) y su vocabulario", what: 'Cadenas de ii–V–I con pares adornados.', t: m(7, 24), track: 'track-09' }],
    homework: [
      'Las 4 permutaciones en las 12 tonalidades: primero una sola, luego alternando.',
      "Kickin' Back con la pista 9.",
      'Ejercicio de ritmo con semicorcheas sobre los adornos.',
    ],
  },
  {
    id: 'l4', n: '4', title: 'Lección 4', subtitle: 'Pares pentatónicos en el modo dórico', video: 'lesson4', minutes: 29,
    ideas: [
      'El sonido modal (Miles, Coltrane, Herbie Hancock): un acorde durante muchos compases, y de pronto todo el modo se mueve a otro lugar.',
      'El modo dórico es el 2º grado de la escala mayor (Re dórico = Do mayor desde Re): se usa sobre todo acorde menor y sobre el ii del ii–V.',
      'En el dórico hay pares por todas partes (Re: D-E, G-A, C-D, F-G…), y la pentatónica de blues menor (1 ♭3 4 5 ♭7) desde la tónica.',
      'Vocabulario dórico especial: patrones de 4ªs y 3ªs por la escala, tríadas sobre cada nota y combinaciones al azar (sonido Coltrane).',
      '«Simplicitude»: 8 compases de Re menor, puente en Mi♭ menor y vuelta (como «So What»).',
    ],
    chapters: [
      { t: m(0, 8), title: 'El sonido modal' },
      { t: m(1, 33), title: 'El modo dórico: Fa, Mi♭ y Re dórico' },
      { t: m(2, 57), title: 'Pares en el dórico y pentatónica de blues menor' },
      { t: m(6, 35), title: 'Tocar: pares dóricos', play: true },
      { t: m(8, 20), title: 'Doble tiempo con los pares', play: true },
      { t: m(10, 42), title: 'Vocabulario dórico especial: 4ªs, 3ªs y tríadas' },
      { t: m(12, 21), title: 'Tocar: vocabulario dórico', play: true },
      { t: m(14, 7), title: 'Simplicitude: Re menor y Mi♭ menor' },
      { t: m(15, 39), title: 'Tocar: Simplicitude', play: true },
      { t: m(21, 34), title: 'Ejercicio de ritmo: contratiempos', play: true },
      { t: m(24, 19), title: 'Entrenamiento auditivo en tres tonalidades menores', play: true },
    ],
    drills: [
      {
        id: 'l4-cuartas', title: 'Patrón de 4ªs por la escala dórica', source: 'lamina', t: m(10, 42), track: 'track-10',
        concept: 'Sobre cada nota de la escala: esa nota, la siguiente y las dos de una 4ª arriba (1-2-4-5, 2-♭3-5-6, ♭3-4-6-♭7…): pares que suben por el modo.',
        tip: 'Recorrido de la pista 10: Fa menor, Mi♭ menor y Re menor (4 compases cada uno). Luego desordénalo como Willie.',
        key: 'F', chart: 'Fm7 | Fm7 | Fm7 | Fm7',
        notes: [
          ['1', 0, 0, 0.5], ['2', 0, 0.5, 0.5], ['4', 0, 1, 0.5], ['5', 0, 1.5, 0.5], ['2', 0, 2, 0.5], ['b3', 0, 2.5, 0.5], ['5', 0, 3, 0.5], ['6', 0, 3.5, 0.5],
          ['b3', 0, 4, 0.5], ['4', 0, 4.5, 0.5], ['6', 0, 5, 0.5], ['b7', 0, 5.5, 0.5], ['4', 0, 6, 0.5], ['5', 0, 6.5, 0.5], ['b7', 0, 7, 0.5], ['1', 1, 7.5, 0.5],
          ['5', 0, 8, 0.5], ['6', 0, 8.5, 0.5], ['1', 1, 9, 0.5], ['2', 1, 9.5, 0.5], ['b7', 0, 10, 0.5], ['5', 0, 10.5, 0.5], ['4', 0, 11, 0.5], ['b3', 0, 11.5, 0.5],
          ['1', 0, 12, 3],
        ],
        sequence: [0, 10, 9], bpm: 120, style: 'swing',
      },
      {
        id: 'l4-pentablues', title: 'Pentatónica de blues menor en el dórico', source: 'lamina', t: m(2, 57), track: 'track-10',
        concept: '1 ♭3 4 5 ♭7 desde la tónica del modo, con la 6ª dórica como color.',
        tip: 'Juega con la 6ª mayor (la nota dórica): es la que diferencia este sonido del blues.',
        key: 'F', chart: 'Fm7 | Fm7 | Fm7 | Fm7',
        notes: [['1', 0, 0, 0.5], ['b3', 0, 0.5, 0.5], ['4', 0, 1, 0.5], ['5', 0, 1.5, 0.5], ['b7', 0, 2, 0.5], ['1', 1, 2.5, 1.5], ['b7', 0, 4, 0.5], ['1', 1, 4.5, 0.5], ['b7', 0, 5, 0.5], ['5', 0, 5.5, 0.5], ['6', 0, 6, 1], ['5', 0, 7, 1], ['4', 0, 8, 0.5], ['b3', 0, 8.5, 0.5], ['1', 0, 9, 1], ['b3', 0, 10, 0.5], ['4', 0, 10.5, 0.5], ['5', 0, 11, 1], ['1', 0, 12, 3]],
        sequence: [0, 10, 9], bpm: 120, style: 'swing',
      },
    ],
    pending: [{ id: 'l4-simplicitude', title: 'Simplicitude (Re menor / Mi♭ menor)', what: 'Tema modal AABA.', t: m(15, 39), track: 'track-11' }],
    homework: [
      'Pares y patrones de 4ªs en Fa, Mi♭ y Re menor (pista 10).',
      'Simplicitude con la pista 11: usa todo el vocabulario dórico.',
      'Ejercicio de ritmo en contratiempos con los patrones dóricos.',
    ],
  },
  {
    id: 'l5', n: '5', title: 'Lección 5', subtitle: 'Conectar los pares con cromatismo · Rhythm Changes', video: 'lesson5', minutes: 37,
    ideas: [
      'Conectar pares con semitonos cromáticos: del par 5-6 al par 1-2 pasando por ♭7 y 7 (G-A-B♭-B-C). Así nace también la escala de blues y la escala bebop.',
      'Pares adornados y conectados: otra dimensión de patrones que hay que llevar por todas las tonalidades.',
      'Rhythm Changes, sección A: I–VI–ii–V en Fa. Los VI y II pueden ser menores o dominantes; se usan 3 notas del par unidas con cromatismo porque la armonía va rápida.',
      'Puente (B): dominantes por el círculo, dos compases cada uno (A7–D7–G7–C7 en Fa). El V7 se puede convertir en ii–V.',
      '«Handy Andy»: tema sobre Rhythm Changes. Transcribe lo que escuchas antes de mirar la solución.',
    ],
    chapters: [
      { t: m(0, 7), title: 'Conectar pares con semitonos cromáticos' },
      { t: m(2, 15), title: 'Tocar: alrededor del círculo', play: true },
      { t: m(4, 7), title: 'Pares adornados y conectados; escala bebop', play: true },
      { t: m(6, 23), title: 'Rhythm Changes, sección A: I–VI–ii–V' },
      { t: m(9, 33), title: 'Tocar: sección A', play: true },
      { t: m(12, 36), title: 'Cómo guiarse con el círculo' },
      { t: m(13, 18), title: 'Sección B (puente): dominantes por el círculo' },
      { t: m(17, 0), title: 'Tocar: el puente', play: true },
      { t: m(18, 47), title: 'Licks de maj7 para Rhythm Changes', play: true },
      { t: m(23, 12), title: 'Handy Andy (tema)', play: true },
      { t: m(27, 41), title: 'Ejercicio de ritmo: semicorcheas sobre bossa lenta', play: true },
      { t: m(31, 6), title: 'Entrenamiento auditivo', play: true },
      { t: m(33, 42), title: 'Cierre: transcribir antes de mirar' },
    ],
    drills: [
      {
        id: 'l5-conectar', title: 'Pares conectados con semitonos', source: 'lamina', t: m(0, 7), track: 'track-01',
        concept: 'Par 5-6, dos semitonos (♭7, 7) y llegada al 1; de vuelta, 1-6-♭6-5. Las notas cromáticas van en tiempo débil.',
        tip: 'De la lámina «Connecting pairs with chromatic half steps». Comprueba que en cada tiempo fuerte caiga una nota del par.',
        key: 'C', chart: 'C7 | C7',
        notes: [['5', -1, 0, 0.5], ['6', -1, 0.5, 0.5], ['b7', -1, 1, 0.5], ['7', -1, 1.5, 0.5], ['1', 0, 2, 0.5], ['6', -1, 2.5, 0.5], ['b6', -1, 3, 0.5], ['5', -1, 3.5, 0.5], ['5', -1, 4, 0.5], ['6', -1, 4.5, 0.5], ['b7', -1, 5, 0.5], ['7', -1, 5.5, 0.5], ['1', 0, 6, 0.5], ['2', 0, 6.5, 0.5], ['3', 0, 7, 1]],
        sequence: SEQ.cycle, keys: 6, bpm: 116, style: 'swing',
      },
      {
        id: 'l5-puente', title: 'Puente de Rhythm Changes', source: 'patron', t: m(13, 18), track: 'track-13',
        concept: 'Dominantes por el círculo, dos compases cada uno: par 5-6, par 1-2 y la 3ª, que es la nota guía de cada acorde.',
        tip: 'Piensa en la 3ª de cada dominante como destino: A7 → C♯, D7 → F♯, G7 → B, C7 → E.',
        key: 'A', chart: 'A7 | A7',
        notes: [['3', 0, 0, 1], ['5', 0, 1, 0.5], ['6', 0, 1.5, 0.5], ['1', 1, 2, 0.5], ['2', 1, 2.5, 0.5], ['3', 1, 3, 1], ['2', 1, 4, 0.5], ['1', 1, 4.5, 0.5], ['6', 0, 5, 1], ['5', 0, 6, 1], ['3', 0, 7, 1]],
        sequence: [0, 5, 10, 3], bpm: 132, style: 'swing',
      },
    ],
    pending: [
      { id: 'l5-licksA', title: 'Licks de maj7 para la sección A', what: 'Tres licks para la A y dos para el puente (se explican en la lección 6).', t: m(18, 47), track: 'track-14' },
      { id: 'l5-handy', title: 'Handy Andy (Rhythm Changes en Fa)', what: 'Tema sobre Rhythm Changes.', t: m(23, 12), track: 'track-14' },
    ],
    homework: [
      'Pares conectados en las 12 tonalidades (pista 1).',
      'Sección A y puente de Rhythm Changes por separado (pistas 12 y 13) y luego la forma completa (pista 14).',
      'Entrenamiento auditivo (pista 15): escribe las frases antes de mirar la solución.',
    ],
  },
  {
    id: 'l6', n: '6', title: 'Lección 6', subtitle: 'Bebop: el patrón ii–V tradicional', video: 'lesson6', minutes: 34,
    ideas: [
      'El bebop cambió el sonido del jazz en los años 40: melodías con las tensiones superiores (9ª, 11ª, 13ª), que en el dominante son notas del ii m7.',
      'Escala bebop dominante: la escala de C7 con un semitono de paso entre la ♭7 y la octava. Así las notas del acorde caen en los tiempos fuertes.',
      'Lick tradicional: bajar por la escala bebop y, desde la ♭7, subir el arpegio maj7 (sobre C7: B♭-D-F-A). La 13ª resuelve en la 3ª del acorde siguiente.',
      'Pares con cromatismo como preparación del maj7 sobre el I.',
      'Antes de tocar un tema, canta sus cadencias (movimiento tonal): Willie lo hace con «Satin Doll», base de «Nat & Sol».',
      'Adelanto: acordes disminuidos y armonía alterada (tres disminuidos dividen las 12 notas).',
    ],
    chapters: [
      { t: m(0, 7), title: 'Bebop: tensiones superiores y la escala bebop dominante' },
      { t: m(2, 27), title: 'La nota de paso cromática y el maj7 sobre la ♭7' },
      { t: m(4, 43), title: 'Tocar: patrón bebop ii–V tradicional', play: true },
      { t: m(6, 26), title: 'Pares con cromatismo hacia el maj7' },
      { t: m(8, 44), title: 'Tocar: ii–V–I bebop', play: true },
      { t: m(11, 55), title: 'Guía de movimiento tonal: cantar las cadencias' },
      { t: m(14, 29), title: 'Nat & Sol (sobre Satin Doll)', play: true },
      { t: m(19, 2), title: 'Adelanto: disminuidos y armonía alterada', play: true },
      { t: m(22, 16), title: 'Nat & Sol con alteraciones', play: true },
      { t: m(23, 54), title: 'Ejercicio de ritmo: doble tiempo en distintos tiempos', play: true },
      { t: m(28, 6), title: 'Entrenamiento auditivo: ii–V subiendo por semitonos', play: true },
      { t: m(30, 27), title: 'Cierre del primer pack y «Ornithology»', play: true },
    ],
    drills: [
      {
        id: 'l6-bebop', title: 'Escala bebop y maj7 desde la ♭7', source: 'lamina', t: m(2, 27), track: 'track-01',
        concept: 'Bajada 1-7-♭7-6-5-4-3-2 (la 7ª natural de paso) y subida ♭7-9-11-13: un maj7 sobre la ♭7. La 13ª del dominante es la 3ª del acorde siguiente.',
        tip: 'Escucha cómo la última nota (la 13ª) cae en la 3ª del siguiente dominante: esa es la «conexión» bebop.',
        key: 'C', chart: 'C7 | C7',
        notes: [['1', 1, 0, 0.5], ['7', 0, 0.5, 0.5], ['b7', 0, 1, 0.5], ['6', 0, 1.5, 0.5], ['5', 0, 2, 0.5], ['4', 0, 2.5, 0.5], ['3', 0, 3, 0.5], ['2', 0, 3.5, 0.5], ['b7', -1, 4, 0.5], ['2', 0, 4.5, 0.5], ['4', 0, 5, 0.5], ['6', 0, 5.5, 2.5]],
        sequence: SEQ.cycle, keys: 4, bpm: 120, style: 'swing',
      },
    ],
    pending: [
      { id: 'l6-licks', title: 'Traditional bebop licks (pares hacia el maj7)', what: 'Lámina «Traditional be-bop licks».', t: m(6, 26), track: 'track-06' },
      { id: 'l6-natsol', title: 'Nat & Sol (sobre la armonía de Satin Doll)', what: 'Tema final del pack.', t: m(14, 29), track: 'track-16' },
    ],
    homework: [
      'Escala bebop y lick del maj7 en las 12 tonalidades.',
      'Canta el movimiento tonal de un tema antes de tocarlo (empieza con Satin Doll).',
      'Nat & Sol con la pista 16 y entrenamiento auditivo con la pista 17.',
    ],
  },
];

/** Módulos avanzados del curso (videos en la misma carpeta; mapa detallado en preparación). */
export const EXTRA_MODULES: { id: string; title: string; videos: { file: string; label: string; minutes: number }[]; what: string }[] = [
  { id: 'cromatico', title: 'Cromatismo y drills', what: 'Patrones cromáticos sobre las pistas «Chrom Drill 1-4».', videos: [{ file: 'chromatic1', label: 'Chromatic 1', minutes: 19 }, { file: 'chromatic2', label: 'Chromatic 2', minutes: 17 }, { file: 'drills3', label: 'Drills 3', minutes: 18 }, { file: 'drills4', label: 'Drills 4', minutes: 21 }] },
  { id: 'disminuido', title: 'Disminuidos', what: '«Diminished start up»: los tres acordes disminuidos y sus pares sobre el ciclo.', videos: [{ file: 'diminished1', label: 'Diminished 1', minutes: 28 }, { file: 'diminished2', label: 'Diminished 2', minutes: 27 }, { file: 'diminished3', label: 'Diminished 3', minutes: 37 }] },
  { id: 'semidisminuido', title: 'Semidisminuidos (ii–V menor)', what: 'Vocabulario para el m7♭5 y el ii–V–i menor, con «Sweet Georgia Brown» y blues en Fa.', videos: [{ file: 'half-dim-1', label: 'Half-dim 1', minutes: 26 }, { file: 'half-dim-2', label: 'Half-dim 2', minutes: 24 }] },
  { id: 'temas', title: 'Temas', what: "Análisis y práctica de temas: Trailin' On, Tune Up, Giant Steps.", videos: [{ file: 'trailin-on1', label: "Trailin' On 1", minutes: 17 }, { file: 'trailin-on2', label: "Trailin' On 2", minutes: 18 }, { file: 'tune-up1', label: 'Tune Up 1', minutes: 13 }, { file: 'tune-up-2', label: 'Tune Up 2', minutes: 15 }, { file: 'tune-up3', label: 'Tune Up 3', minutes: 16 }, { file: 'giansteps', label: 'Giant Steps revealed', minutes: 9 }] },
  { id: 'making', title: 'Making Music', what: 'Willie sobre cómo hacer música con el vocabulario.', videos: [{ file: 'making-music', label: 'Making Music 1', minutes: 18 }, { file: 'making-music2', label: 'Making Music 2', minutes: 20 }, { file: 'making-music3', label: 'Making Music 3', minutes: 20 }, { file: 'willie-intro', label: 'Presentación de Willie', minutes: 13 }] },
];

export const lessonById = (id: string) => COURSE.find((l) => l.id === id);
