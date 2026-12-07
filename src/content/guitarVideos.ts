// Ruta de video para guitarra: del blues al jazz. Cada video se comprobó con el servicio oEmbed de YouTube
// (existe y permite verse insertado) en la fecha de GUITAR_CHECKED. Se reproducen con el reproductor oficial.
import type { VideoRef } from '../components/YouTubeEmbed';

export const GUITAR_CHECKED = '2026-12-06';

export interface GuitarStep {
  id: string;
  title: string;
  goal: string;
  practice: string;
  /** dónde practicarlo dentro de la app */
  links: { label: string; href: string }[];
  videos: VideoRef[];
}

const v = (id: string, channel: string, title: string, note?: string): VideoRef => ({ id, channel, title, note });

export const GUITAR_PATH: GuitarStep[] = [
  {
    id: 'ritmo', title: '1 · El ritmo del blues',
    goal: 'Shuffle, el patrón de quinta-sexta y la forma de 12 compases: sin un buen ritmo, el solo no suena a blues.',
    practice: 'Toca la forma completa en La y en Mi con la base de la app a 80 bpm y luego súbela. Cuenta los compases en voz alta.',
    links: [{ label: 'Progresiones: blues de 12 compases', href: '#/lab?tab=progresiones' }],
    videos: [v('gB7dw7uNepM', 'Emanuel Hedberg', 'How To Play Blues Rhythm Guitar - Must Know Basics')],
  },
  {
    id: 'primer-solo', title: '2 · Primer solo sobre 12 compases',
    goal: 'Una sola posición de la pentatónica menor, pocas notas y apuntar a la fundamental, la 4ª y la 5ª, que son las de los acordes I, IV y V.',
    practice: 'Durante una semana usa solo la posición 1. Frases cortas, con silencio entre ellas (llamada y respuesta).',
    links: [{ label: 'Escalas: pentatónica menor', href: '#/lab?tab=escalas' }, { label: 'Jazz Everyone: pentatónica de blues', href: '#/willie/gratis' }],
    videos: [
      v('A67-Uee4iSI', 'JustinGuitar', 'Basic Blues Improvisation (BC-196)'),
      v('hvIA6r_WYkI', 'Learning Guitar Now', 'How a beginner can start improvising over a 12 bar blues'),
      v('Kql4s9Bq2dE', 'Active Melody', 'Is ONE position of the Minor Pentatonic scale enough?'),
    ],
  },
  {
    id: 'mastil', title: '3 · Pentatónica y escala de blues por el mástil',
    goal: 'Unir las posiciones, añadir la ♭5 (escala de blues) y aprender licks clásicos que se puedan mover a cualquier tonalidad.',
    practice: 'Aprende un lick por día y tócalo en 3 tonalidades. Después, encadena las posiciones 1 y 2 subiendo y bajando.',
    links: [{ label: 'Escalas: escala de blues', href: '#/lab?tab=escalas' }, { label: 'Jazz Everyone L1: la ♭5', href: '#/willie/l1' }],
    videos: [
      v('W5HHy9-jsIU', 'JustinGuitar', 'Blues Lead Guitar: Linking Blues Scale Patterns (BL-018)'),
      v('cL2fdZjzEvo', 'Active Melody', 'Play an entire blues lead in 1 position (E shape, CAGED)'),
      v('L3wZsxRXgsU', 'Tao Of Twang', 'A minor pentatonic 12 bar blues improvisation'),
      v('V-bfXGUmSuA', 'Marc Guitar', '6 blues licks in G minor pentatonic'),
    ],
  },
  {
    id: 'mayor-menor', title: '4 · Mezclar pentatónica mayor y menor',
    goal: 'El sonido de B.B. King y T-Bone Walker: la pentatónica mayor (dulce) sobre el I7 y la menor (áspera) sobre el IV7, en la misma posición.',
    practice: 'En cada vuelta del blues: 4 compases con la mayor, 4 con la menor y luego mézclalas dentro de la misma frase.',
    links: [{ label: 'Jazz Everyone: pares pentatónicos', href: '#/willie/gratis' }],
    videos: [
      v('_ZGW3Snjy1c', 'Active Melody', 'Blending the major and minor pentatonic scales in 1 position'),
      v('e1JCFZISTG8', 'Marc Guitar', 'Mixing major & minor pentatonic in blues'),
      v('-dvvXrlG9SM', 'Jamey Arent', 'Three pentatonic scales to use over a 12-bar blues'),
    ],
  },
  {
    id: 'jazz-blues', title: '5 · Del blues al jazz blues',
    goal: 'La forma de jazz blues (con ii–V y VI7), los acordes de séptima en la guitarra y cómo seguir sonando a blues al cambiar de armonía.',
    practice: 'Toca la armonía del jazz blues en Fa con acordes de 3 notas (fundamental, 3ª y 7ª) y luego improvisa con la pentatónica sobre ella.',
    links: [{ label: 'Progresiones: jazz blues', href: '#/lab?tab=progresiones' }],
    videos: [
      v('1u5gOCEBujY', 'Jens Larsen', 'Make sure you practice jazz blues like this!'),
      v('LCFQ0ZpTGNI', 'Jens Larsen', 'Great jazz blues tricks with G7 chords'),
      v('3o1ep83arp8', 'Tim Lerch', 'Jazz Blues Foundations'),
      v('SFy9blGhQj8', 'Tim Lerch', 'Jazz Blues Lessons, parts 1, 2 and 3'),
      v('DtHNXGRGBxc', 'Tim Lerch', 'Jazz Blues Harmony for Solo Guitar'),
    ],
  },
  {
    id: 'arpegios', title: '6 · Arpegios y notas del acorde',
    goal: 'Que el solo «dibuje» los acordes: arpegios de cada acorde del jazz blues, en una posición, y cómo convertirlos en frases.',
    practice: 'Primero solo arpegios en negras sobre la base; luego empieza cada compás en la 3ª o la 7ª del acorde.',
    links: [{ label: 'Acordes: arpegios', href: '#/lab?tab=acordes' }, { label: 'Vocabulario: notas guía', href: '#/vocabulario' }],
    videos: [
      v('qTu6PVgd9P8', 'Jens Larsen', 'Diatonic arpeggios: how to use and practice them'),
      v('yYJpR_MlTDE', 'Tom Conlon', 'Jazz blues arpeggios'),
      v('vrpO7lyL_BQ', 'Jens Larsen', 'F jazz blues soloing: improvise with arpeggios'),
      v('tK6vvKFNCP0', 'Jens Larsen', 'Jazz blues soloing'),
    ],
  },
  {
    id: 'iivi', title: '7 · La cadencia ii–V–I',
    goal: 'Las notas del acorde y las notas guía en la progresión más común del jazz, y las primeras frases sobre ella.',
    practice: 'ii–V–I en Do, Fa y Si♭ con la base: arpegios, luego notas guía (3ª → 7ª) y después las frases del curso Jazz Everyone L2.',
    links: [{ label: 'Cadencias ii–V–I', href: '#/lab?tab=cadencias' }, { label: 'Jazz Everyone L2: pares en el ii–V–I', href: '#/willie/l2' }],
    videos: [
      v('TPAj4GJDbY0', 'Jens Larsen', 'Chord tones on a II V I'),
      v('PyHXN3Vxhz4', 'Jens Larsen', 'How to start soloing over a II V I with arpeggios'),
      v('bPox00DPx5U', 'Jamey Arent', 'How to play ii-V-I lines on guitar (beginner)'),
    ],
  },
];

/** Emanuel Hedberg: solos de blues y jazz blues para escuchar, imitar y sacar de oído. */
export const HEDBERG: VideoRef[] = [
  v('jQS_vSxW1Xk', 'Emanuel Hedberg', 'Blues Shuffle Solo'),
  v('gbmK2q3AwWo', 'Emanuel Hedberg', 'Tasty Blues Solo (E minor)'),
  v('KbI46PtvWs4', 'Emanuel Hedberg', 'Two Guitars & One Blues'),
  v('FJNE0kRNiEQ', 'Emanuel Hedberg', 'Jazz Blues Soloing'),
  v('LQV_HQMblTc', 'Guitar Pro', 'Blues lick tab: Emanuel Hedberg'),
  v('BE2b42yin-8', 'Coffee Break Grooves', 'Emanuel Hedberg: Blues 1-6'),
];
