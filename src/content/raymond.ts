// John Raymond (trompeta y fliscorno; profesor de jazz en Indiana University): sus clases gratuitas de YouTube
// («The Workshop»), ordenadas por tema, con el índice de capítulos que él publica en cada video y un resumen en
// español. Videos comprobados con oEmbed (existen y permiten insertarse) en RAYMOND_CHECKED.
// Los ejercicios para tocar NO son transcripciones de sus videos: son ejercicios de la app que aplican la idea de
// cada clase (lo dice la tarjeta). Sus ejemplos escritos están en su plataforma de pago, Jazz Trumpet Routine.
import type { PlayableDrill } from '../components/DrillPlayer';
import { SEQ } from '../learn/courseDrill';

export const RAYMOND_CHECKED = '2026-12-08';
export const RAYMOND_SITE = 'https://www.jazztrumpetroutine.com';
export const RAYMOND_CHANNEL = 'https://www.youtube.com/johnraymondmusic';

export interface RaymondDrill extends PlayableDrill { concept: string; tip: string }
export interface RaymondLesson {
  id: string; yt: string; title: string; original: string; minutes: number;
  summary: string; chapters: { t: number; title: string }[];
  practice: string; links?: { label: string; href: string }[];
  drill?: RaymondDrill;
}
export interface RaymondBlock { id: string; title: string; why: string; lessons: RaymondLesson[] }

const m = (min: number, s = 0) => min * 60 + s;
const IIVI3 = 'Dm7 | G7 | Cmaj7 | Cmaj7 | Dm7 | G7 | Cmaj7 | Cmaj7 | Dm7 | G7 | Cmaj7 | Cmaj7';

export const RAYMOND: RaymondBlock[] = [
  {
    id: 'practica', title: '1 · Cómo practicar', why: 'Su idea central: una rutina con estructura y libertad. Empieza aquí y arma tu sesión diaria.',
    lessons: [
      {
        id: 'rutina', yt: 'lXFO-vGcoUY', title: 'Cómo armar una rutina de práctica', original: 'How to Form an Effective Practice Routine', minutes: 5,
        summary: 'Toda rutina tiene tres bloques: fundamentos (sonido, flexibilidad, técnica), crecimiento (lo que estás aprendiendo ahora: un tema, vocabulario, una escala nueva) y exploración (improvisar libremente con lo aprendido).',
        chapters: [{ t: 26, title: 'Las tres partes de una rutina' }, { t: 38, title: 'Fundamentos' }, { t: m(1, 29), title: 'Crecimiento' }, { t: m(3, 19), title: 'Exploración' }, { t: m(4, 58), title: 'Resumen' }],
        practice: 'Divide tu sesión en tres: 15 min de sonido y escalas, 20 min de lo nuevo (un ejercicio de esta página o del curso) y 10 min improvisando sobre la base.',
        links: [{ label: 'Hoy: sesión del día', href: '#/hoy' }],
      },
      {
        id: 'creativa', yt: '7EluVSJYLRk', title: 'Práctica creativa y productiva', original: 'Creative and Productive Practice', minutes: 5,
        summary: 'Equilibra estructura y libertad: date una meta concreta, improvisa con reglas (solo tres notas, solo un ritmo) y conoce tus tendencias para desafiarlas a propósito.',
        chapters: [{ t: 32, title: 'Estructura y libertad' }, { t: 48, title: 'Darte una meta' }, { t: m(2, 9), title: 'Improvisar con reglas' }, { t: m(3, 4), title: 'Productivo y creativo a la vez' }, { t: m(4, 23), title: 'Conoce tus tendencias y desafíalas' }],
        practice: 'Improvisa 2 minutos con una regla distinta cada día: solo 3 notas, solo negras, empezar cada frase en el tiempo 2…',
      },
      {
        id: 'por-que', yt: '4b-oNSmj1-Y', title: '¿Para qué practicamos improvisación?', original: 'Why Do We Practice Improvisation?', minutes: 3,
        summary: 'Para contar historias y conectar con quien escucha: la técnica y el vocabulario son herramientas, no la meta.',
        chapters: [], practice: 'Antes de improvisar, piensa en qué quieres decir (tranquilo, alegre, con tensión) y toca solo eso.',
      },
      {
        id: 'burnout', yt: '3dhscmCn7uM', title: 'Cómo evitar el agotamiento', original: 'How to Avoid Burnout in Music School', minutes: 9,
        summary: 'Cuídate, ten una rutina de mañana y de noche, haz ejercicio, administra bien el tiempo y recuerda por qué haces música; ten proyectos propios.',
        chapters: [{ t: m(1, 4), title: 'Cuidarte' }, { t: m(1, 40), title: 'Rutina de mañana y de noche' }, { t: m(2, 5), title: 'Ejercicio físico' }, { t: m(2, 29), title: 'Administrar el tiempo' }, { t: m(3, 11), title: 'Recordar por qué lo haces' }, { t: m(4, 18), title: 'Proyectos propios' }],
        practice: 'Si llevas días sin ganas, vuelve a tocar un tema que te guste, sin metas.',
      },
    ],
  },
  {
    id: 'cambios', title: '2 · Tocar sobre los acordes', why: 'El corazón del método: apuntar a notas del acorde y unirlas. Tiene ejercicios para tocar con la base.',
    lessons: [
      {
        id: 'pensar-acordes', yt: 'GIHQCKeK66s', title: 'Cómo pensar los acordes de un tema', original: 'How to Think About Chord Changes', minutes: 9,
        summary: 'Aprende y memoriza la armonía de cada tema (por oído, cantando las fundamentales), decide cuándo tocar los acordes al pie de la letra y cuándo pensar en la tonalidad, y escucha lo que tocan los demás.',
        chapters: [{ t: m(1, 33), title: 'Cómo aprender los acordes de un tema' }, { t: m(3, 53), title: 'Cuándo tocar los cambios literalmente y cuándo no' }, { t: m(5, 46), title: 'Pensar los acordes tocando con otros' }],
        practice: 'Elige un tema del repertorio: canta las fundamentales sobre la base y luego tócalas sin partitura.',
        links: [{ label: 'Repertorio', href: '#/repertorio' }],
      },
      {
        id: 'hacer-cambios', yt: 'Y8WkdFlFZcs', title: '3 pasos para «hacer los cambios»', original: '3 Step Process for Making The Changes', minutes: 14,
        summary: 'Aísla una nota del acorde por compás (por ejemplo la 3ª) y llega a ella en el tiempo 1. Une esas notas de tres maneras: por escala, con enclosures (rodear la nota) y con arpegios. Despacio, y luego mézclalas.',
        chapters: [{ t: 38, title: 'Qué significa «hacer los cambios»' }, { t: m(1, 40), title: 'Aislar y apuntar a notas del acorde' }, { t: m(3, 1), title: 'Paso 1: unir por escala' }, { t: m(6, 27), title: 'Paso 2: unir con enclosures' }, { t: m(8, 40), title: 'Paso 3: unir con arpegios' }, { t: m(10, 21), title: '¡Despacio!' }, { t: m(11, 0), title: 'Mezclar los tres' }],
        practice: 'Toca el ejercicio de abajo (los tres pasos sobre el ii–V–I) y después inventa tus propias líneas apuntando a la 3ª.',
        links: [{ label: 'Cadencias ii–V–I', href: '#/lab?tab=cadencias' }],
        drill: {
          id: 'jr-cambios', title: 'Llegar a la 3ª de cada acorde: escala, enclosure y arpegio', concept: 'Fa (3ª de Dm7) → Si (3ª de G7) → Mi (3ª de Cmaj7), cada una en el tiempo 1. Vuelta 1 por escala, vuelta 2 con enclosures, vuelta 3 con arpegios.',
          tip: 'Ejercicio de la app que aplica los tres pasos del video (no es una transcripción). Toca primero solo las tres notas de llegada.',
          key: 'C', chart: IIVI3,
          notes: [
            ['4', 0, 0, .5], ['3', 0, .5, .5], ['2', 0, 1, .5], ['1', 0, 1.5, .5], ['7', -1, 2, .5], ['6', -1, 2.5, .5], ['5', -1, 3, .5], ['6', -1, 3.5, .5],
            ['7', -1, 4, .5], ['1', 0, 4.5, .5], ['2', 0, 5, .5], ['4', 0, 5.5, .5], ['3', 0, 6, .5], ['2', 0, 6.5, .5], ['1', 0, 7, .5], ['2', 0, 7.5, .5],
            ['3', 0, 8, 4],
            ['4', 0, 16, 1], ['6', 0, 17, 1], ['2', 0, 18, 1], ['1', 0, 19, .5], ['b7', -1, 19.5, .5],
            ['7', -1, 20, 1], ['2', 0, 21, 1], ['5', 0, 22, 1], ['4', 0, 23, .5], ['#2', 0, 23.5, .5],
            ['3', 0, 24, 4],
            ['4', 0, 32, 1], ['6', 0, 33, 1], ['1', 1, 34, 1], ['6', 0, 35, 1],
            ['7', 0, 36, 1], ['5', 0, 37, 1], ['4', 0, 38, 1], ['2', 0, 39, 1],
            ['3', 0, 40, 4],
          ],
          phrases: [
            { start: 0, end: 16, title: 'Paso 1: por escala', text: 'Corcheas por la escala de Do; las notas de llegada caen en el tiempo 1.' },
            { start: 16, end: 32, title: 'Paso 2: enclosures', text: 'Antes de cada llegada, nota de arriba y nota cromática de abajo (Do-Si♭ → Si y Fa-Re♯ → Mi).' },
            { start: 32, end: 48, title: 'Paso 3: arpegios', text: 'Arpegio desde la 3ª (3-5-7-9) y bajada por el arpegio de G7 hasta la 3ª de Cmaj7.' },
          ],
          bpm: 100, style: 'swing',
        },
      },
      {
        id: 'voice-leading', yt: 'TXU4qOfwbT4', title: 'Conducción de voces para instrumentos de viento', original: 'Voice Leading for Horn Players', minutes: 8,
        summary: 'Los instrumentos melódicos también pueden «conducir voces»: une notas del acorde por grado conjunto (3ª → 7ª → 3ª), luego cromáticamente, y al final adórnalas sin perder la línea de fondo.',
        chapters: [{ t: m(1, 29), title: '¿Qué es la conducción de voces?' }, { t: m(2, 37), title: 'Paso 1: unir notas del acorde por grado' }, { t: m(5, 17), title: 'Paso 2: unirlas cromáticamente' }, { t: m(6, 35), title: 'Paso 3: adornar alrededor de las notas del acorde' }],
        practice: 'Toca las dos líneas de notas guía del ejercicio y después adórnalas como en la vuelta 3.',
        links: [{ label: 'Vocabulario: notas guía', href: '#/vocabulario' }],
        drill: {
          id: 'jr-guias', title: 'Notas guía (3ª y 7ª) y su adorno', concept: 'Línea 1: Fa → Fa → Mi (3ª de Dm7, 7ª de G7, 3ª de C). Línea 2: Do → Si → Si (7ª, 3ª, 7ª). Vuelta 3: la línea 1 adornada.',
          tip: 'Ejercicio de la app con la idea del video (no es una transcripción). Canta cada línea antes de tocarla: casi no se mueve.',
          key: 'C', chart: IIVI3,
          notes: [
            ['4', 0, 0, 4], ['4', 0, 4, 4], ['3', 0, 8, 8],
            ['1', 0, 16, 4], ['7', -1, 20, 4], ['7', -1, 24, 8],
            ['5', 0, 32, .5], ['3', 0, 32.5, .5], ['4', 0, 33, 3],
            ['5', 0, 36, .5], ['3', 0, 36.5, .5], ['4', 0, 37, 3],
            ['4', 0, 40, .5], ['#2', 0, 40.5, .5], ['3', 0, 41, 7],
          ],
          phrases: [
            { start: 0, end: 16, title: 'Línea 1', text: '3ª → 7ª → 3ª: Fa, Fa, Mi.' },
            { start: 16, end: 32, title: 'Línea 2', text: '7ª → 3ª → 7ª: Do, Si, Si.' },
            { start: 32, end: 48, title: 'Adornada', text: 'Rodea cada nota guía con la de arriba y la de abajo.' },
          ],
          bpm: 90, style: 'swing',
        },
      },
    ],
  },
  {
    id: 'vocabulario', title: '3 · Vocabulario', why: 'Escalas bebop y ii–V menor: ideas cortas para llevar a las 12 tonalidades.',
    lessons: [
      {
        id: 'bebop-dom', yt: 'we5hQV0-vio', title: 'Escala bebop sobre dominantes', original: 'Bebop Scale Vocabulary Ideas (Part 1: Dominant Chords)', minutes: 7,
        summary: 'La escala bebop dominante es el mixolidio con una 7ª mayor de paso: con 8 notas, las notas del acorde caen en los tiempos fuertes. Tres ideas de vocabulario, cómo variarlas y cómo meterlas en la música.',
        chapters: [{ t: 34, title: '¿Qué es la escala bebop dominante?' }, { t: m(2, 10), title: 'Idea 1' }, { t: m(3, 25), title: 'Idea 2' }, { t: m(4, 10), title: 'Idea 3' }, { t: m(4, 49), title: 'Crear tus variaciones' }, { t: m(5, 36), title: 'Usarlas en la música' }],
        practice: 'Toca el ejercicio por el círculo de cuartas y fíjate en qué nota cae en cada tiempo.',
        drill: {
          id: 'jr-bebop', title: 'Escala bebop dominante bajando desde la fundamental y desde la 3ª', concept: 'Desde la fundamental: 8-7-♭7-6-5-4-3-2 → 1. Desde la 3ª, con la 7ª mayor de paso entre la fundamental y la ♭7: 3-2-1-7-♭7-6-5-4 → 3.',
          tip: 'Ejercicio de la app con la idea del video (no es una transcripción). Las notas del acorde (1, 3, 5, ♭7) caen en el tiempo.',
          key: 'G', chart: 'G7 | G7 | G7 | G7',
          notes: [
            ['1', 1, 0, .5], ['7', 0, .5, .5], ['b7', 0, 1, .5], ['6', 0, 1.5, .5], ['5', 0, 2, .5], ['4', 0, 2.5, .5], ['3', 0, 3, .5], ['2', 0, 3.5, .5], ['1', 0, 4, 2],
            ['3', 1, 8, .5], ['2', 1, 8.5, .5], ['1', 1, 9, .5], ['7', 0, 9.5, .5], ['b7', 0, 10, .5], ['6', 0, 10.5, .5], ['5', 0, 11, .5], ['4', 0, 11.5, .5], ['3', 0, 12, 2],
          ],
          sequence: SEQ.cycle, keys: 4, bpm: 110, style: 'swing',
        },
      },
      {
        id: 'bebop-mayor', yt: 'VgDj853i6Yk', title: 'Escala bebop sobre acordes mayores', original: 'Bebop Scale Vocabulary Ideas (Part 2: Major Chords)', minutes: 6,
        summary: 'La escala bebop mayor agrega la ♯5 (♭6) de paso entre la 5ª y la 6ª. Tres ideas, empezarlas en distintos lugares del compás y usarlas sobre un tema.',
        chapters: [{ t: 42, title: 'La escala bebop mayor' }, { t: m(1, 38), title: 'Idea 1' }, { t: m(2, 18), title: 'Idea 2' }, { t: m(2, 59), title: 'Idea 3' }, { t: m(3, 44), title: 'Empezar en distintos tiempos' }, { t: m(4, 27), title: 'En distintos contextos' }, { t: m(5, 24), title: 'Sobre un tema' }],
        practice: 'Baja la escala bebop mayor desde la octava en corcheas sobre Cmaj7 y luego empieza en el tiempo 2.',
        links: [{ label: 'Escalas en el Laboratorio', href: '#/lab?tab=escalas' }],
      },
      {
        id: 'ii-v-menor', yt: 'um0KX7g61Nk', title: 'Primeras frases para el ii–V–i menor', original: 'Minor ii-V Vocabulary Starters', minutes: 9,
        summary: 'Cuatro ideas para el ii–V–i menor: dos de un compás (el ii y el V en el mismo compás) y dos de dos compases, con la explicación para inventar las tuyas.',
        chapters: [{ t: m(1, 26), title: 'Ideas de un compás' }, { t: m(1, 45), title: 'Idea 1' }, { t: m(3, 31), title: 'Idea 2' }, { t: m(4, 51), title: 'Ideas de dos compases' }, { t: m(5, 11), title: 'Idea 3' }, { t: m(6, 37), title: 'Idea 4' }],
        practice: 'Aprende el ejercicio de abajo y luego saca de oído una de sus cuatro ideas con el video a 0,75×.',
        links: [{ label: 'Cadencias: ii–V–i menor', href: '#/lab?tab=cadencias' }],
        drill: {
          id: 'jr-menor', title: 'ii–V–i menor: arpegio del iiø, 3-♭9-7-5 del V y llegada a la ♭3', concept: 'Em7♭5: Mi-Sol-Si♭-Re. A7♭9: Do♯-Si♭-Sol-Mi (3ª, ♭9, ♭7, 5ª). Dm: Fa, la 3ª menor, por grado.',
          tip: 'Ejercicio de la app con la idea del video (no es una transcripción). La ♭9 (Si♭) es la nota que da el color menor.',
          key: 'D', chart: 'Em7b5 | A7b9 | Dm6 | Dm6',
          notes: [['2', 0, 0, 1], ['4', 0, 1, 1], ['b6', 0, 2, 1], ['1', 1, 3, 1], ['7', 0, 4, 1], ['b6', 0, 5, 1], ['4', 0, 6, 1], ['2', 0, 7, 1], ['b3', 0, 8, 6]],
          sequence: SEQ.cycle, keys: 4, bpm: 100, style: 'swing',
        },
      },
      {
        id: 'transcripcion', yt: 't7Q4PQ1Kagc', title: 'Cómo aplicar una transcripción en 3 pasos', original: 'How To Apply A Transcription in 3 Steps', minutes: 4,
        summary: 'Para que lo transcrito llegue a tu forma de tocar: 1) entiende a dónde va la idea (sobre qué acorde y a qué nota llega), 2) inventa tus variaciones, 3) úsala en otros temas.',
        chapters: [{ t: 44, title: 'Paso 1: saber a dónde va la idea' }, { t: m(1, 33), title: 'Paso 2: tus variaciones' }, { t: m(2, 34), title: 'Paso 3: en otros temas' }, { t: m(3, 32), title: 'Repaso' }],
        practice: 'Aplícalo a una de las 50 frases ii–V–I: analízala, cámbiale el ritmo o el final y úsala en un tema.',
        links: [{ label: '50 frases ii–V–I', href: '#/frases251' }, { label: 'Sacar solos', href: '#/estudio' }],
      },
    ],
  },
  {
    id: 'escalas', title: '4 · Escalas y modos', why: 'Practicar escalas como música y no como gimnasia.',
    lessons: [
      {
        id: 'modos', yt: 'ozjT9LkyGg4', title: 'Una mejor forma de practicar los modos', original: 'A Better Way to Practice MODES', minutes: 5,
        summary: 'Piensa cada modo como un sonido propio, con su acorde, y no como «la escala mayor desde otra nota». Trae un PDF gratuito (enlace en la descripción del video).',
        chapters: [], practice: 'Toca cada modo desde su propia fundamental sobre su acorde con la base del Laboratorio.',
        links: [{ label: 'Escalas y modos', href: '#/lab?tab=escalas' }],
      },
      {
        id: 'modos-2', yt: 'RrQvFFov50Q', title: 'Practicar los modos (2.ª parte)', original: 'Practicing Modes Part II', minutes: 7,
        summary: 'Tres ejercicios: el modo con su acorde, ampliar el vocabulario sobre el modo e improvisar con él; la meta es que el modo suene sin pensarlo.',
        chapters: [{ t: 35, title: 'El modo con su acorde' }, { t: m(2, 44), title: 'Ampliar el vocabulario sobre el modo' }, { t: m(4, 12), title: 'Improvisar sobre el modo' }, { t: m(6, 35), title: 'La meta' }],
        practice: 'Elige el dórico: 5 minutos sobre Dm7 solo con ese modo, buscando frases y no recorridos.',
      },
      {
        id: 'escalas-1', yt: 'ji07_QK7FGQ', title: 'Escalas sin aburrirse (1.ª parte)', original: 'How to Practice Scales (and Have Fun Doing It): Part 1', minutes: 9,
        summary: 'Convierte las escalas en vocabulario: intervalos (terceras, cuartas…) y patrones o células de pocas notas, sin olvidar la técnica. La meta es la fluidez.',
        chapters: [{ t: m(1, 22), title: 'Vocabulario mientras practicas escalas' }, { t: m(2, 43), title: 'Intervalos' }, { t: m(5, 18), title: 'Patrones y células' }, { t: m(7, 27), title: 'No olvides la técnica' }, { t: m(8, 44), title: 'La meta: fluidez' }],
        practice: 'La escala de la semana en terceras y con la célula 1-2-3-5 en cada grado.',
        links: [{ label: 'Laboratorio: patrones', href: '#/lab?tab=escalas' }],
      },
      {
        id: 'escalas-2', yt: '26rhyF5xh5A', title: 'Escalas sin aburrirse (2.ª parte)', original: 'How to Practice Scales (and Have Fun Doing It): Part 2', minutes: 8,
        summary: 'La escala sobre un acorde, luego sobre una progresión y luego sobre un tema: la meta es la libertad.',
        chapters: [{ t: m(1, 3), title: 'Sobre un acorde' }, { t: m(2, 41), title: 'Sobre una progresión' }, { t: m(4, 31), title: 'Sobre un tema' }, { t: m(6, 54), title: 'La meta: libertad' }, { t: m(7, 30), title: 'No olvides la técnica' }],
        practice: 'Improvisa solo con la escala sobre un acorde, luego sobre un ii–V–I y luego sobre un blues.',
      },
    ],
  },
  {
    id: 'colores', title: '5 · Acordes de color', why: 'Sus, maj7(♯11) y acordes con barra: lo que aparece en el jazz moderno.',
    lessons: [
      {
        id: 'sus', yt: '15G3-CT8CSI', title: '6 maneras de tocar sobre acordes sus', original: '6 Ways to Play Over SUS Chords', minutes: 5,
        summary: 'Teoría del sus y seis enfoques: escalas, pensarlo como ii–V, voicing 1-4-5, pares de tríadas, pentatónicas y dentro/fuera; y cómo practicar cada uno.',
        chapters: [{ t: 15, title: 'Teoría del acorde sus' }, { t: m(1, 33), title: 'Qué escalas usar' }, { t: m(2, 21), title: 'Pensarlo como ii–V' }, { t: m(2, 47), title: 'Voicing sus (1-4-5)' }, { t: m(3, 18), title: 'Pares de tríadas' }, { t: m(3, 58), title: 'Pentatónicas' }, { t: m(4, 29), title: 'Dentro y fuera' }, { t: m(5, 24), title: 'Cómo practicar cada uno' }],
        practice: 'Sobre G7sus4 toca la pentatónica de Fa mayor (como si fuera Dm7 → G7) y escucha cómo suena.',
      },
      {
        id: 'lidio', yt: 'KzdJo09O14w', title: 'Trucos para acordes maj7(♯11)', original: 'Major7(#11) Chord Hacks', minutes: 9,
        summary: 'No marques la fundamental. Usa escalas desde la 7ª o la 3ª, pentatónicas menores desde la 7ª o la 3ª, y pares de tríadas.',
        chapters: [{ t: m(1, 5), title: 'Dónde aparecen los maj7(♯11)' }, { t: m(2, 58), title: 'No marques la fundamental' }, { t: m(4, 1), title: 'Escalas desde la 7ª o la 3ª' }, { t: m(5, 42), title: 'Pentatónica menor desde la 7ª o la 3ª' }, { t: m(7, 11), title: 'Pares de tríadas' }],
        practice: 'Sobre Cmaj7(♯11): pentatónica menor de Si (desde la 7ª) y de Mi (desde la 3ª).',
      },
      {
        id: 'slash', yt: 'ISDcH-mh6qQ', title: 'Acordes con barra, sin misterio', original: 'Demystifying Slash Chords', minutes: 9,
        summary: 'Un acorde con barra es una tríada sobre un bajo. Toca melodías con las notas de la tríada de arriba o tradúcelo a un acorde conocido. Recorre las 12 tríadas sobre Do.',
        chapters: [{ t: 24, title: '¿Qué son los acordes con barra?' }, { t: m(1, 18), title: 'Melodías con la tríada de arriba' }, { t: m(1, 35), title: 'Traducirlos a acordes conocidos' }, { t: m(2, 11), title: 'Las tríadas sobre Do: C/C, D♭/C, D/C…' }],
        practice: 'Sobre un pedal de Do, toca las tríadas de Re, Mi♭ y Fa♯ y escucha el color de cada una.',
      },
    ],
  },
  {
    id: 'fraseo', title: '6 · Fraseo y tiempo', why: 'Lo que hace que una idea simple suene con fuerza.',
    lessons: [
      {
        id: 'fraseo', yt: '138xFyWXsRM', title: '3 ejercicios de fraseo', original: '3 Simple Phrasing Exercises', minutes: 11,
        summary: 'El fraseo es como la puntuación de una frase hablada. Tres ejercicios: adornar la melodía del tema, cantar y tocar a la vez, y terminar las frases con intención y claridad.',
        chapters: [{ t: m(1, 3), title: 'El fraseo es gramática' }, { t: m(2, 36), title: 'Ejercicio 1: adornar la melodía' }, { t: m(4, 40), title: 'Ejercicio 2: cantar y tocar' }, { t: m(7, 13), title: 'Ejercicio 3: terminar las frases a propósito' }, { t: m(10, 14), title: 'Cierre' }],
        practice: 'Graba un coro y escucha solo los finales de frase: ¿se entiende dónde termina cada una?',
        links: [{ label: 'Grabaciones', href: '#/grabaciones' }],
      },
      {
        id: 'tiempo', yt: 'Wp6m0ABn8bc', title: 'Tiempo, sensación rítmica y articulación', original: 'Time, Time Feel, and Articulation', minutes: 10,
        summary: 'Tres conceptos: encontrar el pulso, tocar encima, delante o detrás del tiempo, y la articulación (cómo «pronuncias» las notas respecto del pulso).',
        chapters: [{ t: m(1, 8), title: 'Tres conceptos' }, { t: m(2, 4), title: 'Encontrar el pulso' }, { t: m(4, 56), title: 'Encima, delante y detrás del tiempo' }, { t: m(8, 4), title: 'Articulación' }],
        practice: 'Con el metrónomo en 2 y 4, toca una escala en corcheas primero encima del tiempo y luego un poco detrás.',
      },
    ],
  },
  {
    id: 'escuchar', title: '7 · Escucharlo tocar', why: 'Su sonido en fliscorno: para escuchar el fraseo de todas estas clases aplicado.',
    lessons: [
      {
        id: 'be-still', yt: 'fMSVlEDogbY', title: 'Real Feels: «Be Still, My Soul» (en vivo)', original: 'John Raymond & Real Feels - Be Still, My Soul (Live in Russia)', minutes: 12,
        summary: 'Trío sin bajo: John Raymond (fliscorno), Gilad Hekselman (guitarra) y Colin Stranahan (batería). Fíjate en el sonido, los finales de frase y el espacio.',
        chapters: [], practice: 'Elige una frase corta, sácala de oído a 0,75× y tócala en tres tonalidades.',
        links: [{ label: 'Sacar solos', href: '#/estudio' }],
      },
    ],
  },
];

export const RAYMOND_DRILLS: RaymondDrill[] = RAYMOND.flatMap((b) => b.lessons.flatMap((l) => (l.drill ? [l.drill] : [])));
