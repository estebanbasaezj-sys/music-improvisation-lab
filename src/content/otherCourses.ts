// Otros cursos en video de la carpeta «Métodos de Estudio Saxo» (uso personal): Toca Jazz (español), la lámina de
// aproximaciones de la clase con Edwards Roa y el podcast «250 Jazz Patterns» de Evan Tate. Los videos se
// reproducen desde la carpeta local jazz-everyone/video (convertidos a MP4); aquí van el mapa, las ideas y el
// vocabulario para tocar. Notas de los licks sacadas del audio (saxo alto: escrito en Do = Mi♭ de concierto).
import type { CourseConfig } from '../pages/Willie';
import type { CourseLesson } from './willie';
import { SEQ } from '../learn/courseDrill';

const m = (min: number, s = 0) => min * 60 + s;

// All The Things You Are, compases 1–8 (concierto, La♭): grados respecto a La♭
const ATTYA = 'Fm7 | Bbm7 | Eb7 | Abmaj7 | Dbmaj7 | G7 | Cmaj7 | Cmaj7';

const LESSONS: CourseLesson[] = [
  {
    id: 'protocolo', n: '1', title: 'Protocolo para abordar un tema', subtitle: 'Toca Jazz · de escuchar a improvisar', video: 'tj-07-11-protocolo-tema', minutes: 9,
    ideas: [
      'Paso 1: antes de leer el tema, escucha al menos cinco versiones profesionales durante uno o dos días y canta la melodía con sus detalles (vibratos, inflexiones).',
      'Paso 2: analiza la armonía con colores: marca los ii–V–I y los ii–V, y presta atención especial a los dominantes, que son los que cambian de tonalidad.',
      'Paso 3: memoriza los acordes diciéndolos en voz alta sobre una pista, a tiempo.',
      'Paso 4: canta la melodía diciendo a la vez el acorde de cada pedazo.',
      'Paso 5: díctate los arpegios (al menos la tríada) de memoria y luego tócalos en el instrumento.',
      'Paso 6: toca solo fundamentales, luego solo terceras, quintas y séptimas, para aislar cada grado.',
      'Paso 7: agrega ornamentos cromáticos (por ejemplo, la nota de abajo) a fundamentales, terceras y quintas.',
      'Paso 8: toca la línea de bajo y el ritmo implícito: te acompañas solo y ya no necesitas partitura ni pista.',
      'Una semana por estándar vale la pena: los mismos acordes se repiten en cientos de temas.',
    ],
    chapters: [
      { t: m(0, 30), title: 'Por qué un protocolo' },
      { t: m(1, 0), title: 'Paso 1: escuchar cinco versiones y cantar la melodía' },
      { t: m(2, 5), title: 'Paso 2: análisis armónico con colores' },
      { t: m(2, 40), title: 'Paso 3: memorizar los acordes diciéndolos sobre la pista' },
      { t: m(3, 41), title: 'Paso 4: cantar la melodía diciendo los acordes' },
      { t: m(4, 13), title: 'Paso 5: dictarse los arpegios' },
      { t: m(4, 49), title: 'Tocar: arpegios de All The Things You Are', play: true },
      { t: m(5, 10), title: 'Tocar: solo fundamentales, terceras, quintas, séptimas', play: true },
      { t: m(6, 17), title: 'Tocar: ornamentos cromáticos', play: true },
      { t: m(7, 28), title: 'La línea de bajo y el autoacompañamiento', play: true },
      { t: m(8, 23), title: 'Más capas: inversiones, alteraciones, ♯11' },
    ],
    drills: [
      {
        id: 'tj-arpegios', title: 'Arpegios de All The Things You Are (compases 1–8)', source: 'patron', t: m(4, 49),
        concept: 'Un arpegio de cuatro notas por compás (en D♭maj7 y Cmaj7, invertido para no saltar): es el paso 5 del protocolo llevado al instrumento.',
        tip: 'Primero díctate en voz alta cada acorde y sus notas («Fa menor: fa, la bemol, do, mi bemol») y después tócalo.',
        key: 'Ab', chart: ATTYA,
        notes: [
          ['6', -1, 0, 1], ['1', 0, 1, 1], ['3', 0, 2, 1], ['5', 0, 3, 1],
          ['2', 0, 4, 1], ['4', 0, 5, 1], ['6', 0, 6, 1], ['1', 1, 7, 1],
          ['5', -1, 8, 1], ['7', -1, 9, 1], ['2', 0, 10, 1], ['4', 0, 11, 1],
          ['1', 0, 12, 1], ['3', 0, 13, 1], ['5', 0, 14, 1], ['7', 0, 15, 1],
          ['1', 0, 16, 1], ['3', 0, 17, 1], ['4', 0, 18, 1], ['6', 0, 19, 1],
          ['7', -1, 20, 1], ['#2', 0, 21, 1], ['#4', 0, 22, 1], ['6', 0, 23, 1],
          ['#2', 0, 24, 1], ['3', 0, 25, 1], ['#5', 0, 26, 1], ['7', 0, 27, 1],
          ['#5', 0, 28, 4],
        ],
        phrases: [
          { start: 0, end: 16, title: 'Compases 1–4', text: 'Fm7 – B♭m7 – E♭7 – A♭maj7: un ii–V–I en La♭ precedido del vi.' },
          { start: 16, end: 32, title: 'Compases 5–8', text: 'D♭maj7 – G7 – Cmaj7: el G7 lleva a la nueva tonalidad (Do).' },
        ],
        bpm: 100, style: 'swing',
      },
      {
        id: 'tj-terceras', title: 'Solo las terceras (conducción de voces)', source: 'patron', t: m(5, 10),
        concept: 'La 3ª de cada acorde en redondas: escucha cómo las terceras se mueven casi siempre por grados cercanos.',
        tip: 'Haz lo mismo con fundamentales, quintas y séptimas (paso 6). Si puedes cantarlas, ya conoces la armonía.',
        key: 'Ab', chart: ATTYA,
        notes: [['1', 0, 0, 4], ['4', 0, 4, 4], ['7', -1, 8, 4], ['3', 0, 12, 4], ['6', -1, 16, 4], ['#2', 0, 20, 4], ['#5', 0, 24, 8]],
        phrases: [{ start: 0, end: 32, title: 'Terceras', text: 'A♭ – D♭ – G – C – F – B – E.' }],
        bpm: 100, style: 'swing',
      },
      {
        id: 'tj-ornamento', title: 'Ornamento cromático inferior a la fundamental', source: 'patron', t: m(6, 17),
        concept: 'Medio tono abajo, fundamental, tercera y quinta: el ornamento cromático en tiempo débil hace que el arpegio suene a jazz.',
        tip: 'Después ornamenta solo la tercera o solo la quinta, como en el video.',
        key: 'Ab', chart: ATTYA,
        notes: [
          ['#5', -1, 0, 0.5], ['6', -1, 0.5, 1.5], ['1', 0, 2, 1], ['3', 0, 3, 1],
          ['b2', 0, 4, 0.5], ['2', 0, 4.5, 1.5], ['4', 0, 6, 1], ['6', 0, 7, 1],
          ['#4', -1, 8, 0.5], ['5', -1, 8.5, 1.5], ['7', -1, 10, 1], ['2', 0, 11, 1],
          ['7', -1, 12, 0.5], ['1', 0, 12.5, 1.5], ['3', 0, 14, 1], ['5', 0, 15, 1],
          ['3', 0, 16, 0.5], ['4', 0, 16.5, 1.5], ['6', 0, 18, 1], ['1', 1, 19, 1],
          ['b7', -1, 20, 0.5], ['7', -1, 20.5, 1.5], ['#2', 0, 22, 1], ['#4', 0, 23, 1],
          ['#2', 0, 24, 0.5], ['3', 0, 24.5, 1.5], ['#5', 0, 26, 1], ['7', 0, 27, 1],
          ['#5', 0, 28, 4],
        ],
        bpm: 100, style: 'swing',
      },
    ],
    homework: [
      'Elige un estándar y sigue el protocolo completo durante una semana (empieza por All The Things You Are).',
      'Di los acordes en voz alta sobre la pista hasta que no necesites la partitura.',
      'Arpegios, luego un grado por vez (1, 3, 5, 7) y después con ornamentos cromáticos.',
    ],
  },
  {
    id: 'lick-blues-2', n: '2', title: 'Lick de blues 2', subtitle: 'Toca Jazz · tríada mayor con la sexta', video: 'tj-09-04-lick-blues-2', minutes: 3,
    ideas: [
      'Los licks de blues suelen basarse en la tríada mayor con un ornamento y algún grado cambiado.',
      'Este: tríada mayor con la 6ª, latigazo 6-5-6 y subida a la octava pasando por la ♭7.',
      'Versión con la ♭3 al inicio (1-♭3-3): el roce menor-mayor típico del blues.',
      'Expresión: bending en la 6ª y vibrato en la 5ª y la octava.',
      'Todos estos licks son de la familia dominante: transpórtalos a las 12 tonalidades (Fa, Si♭, Mi♭…).',
    ],
    chapters: [
      { t: m(0, 21), title: 'Los licks: tríada mayor con ornamento' },
      { t: m(0, 42), title: 'Tocar: el lick', play: true },
      { t: m(1, 7), title: 'Con la ♭3 y bending en la 6ª', play: true },
      { t: m(1, 34), title: 'Vibrato en la 5ª y la octava', play: true },
      { t: m(1, 48), title: 'En Fa, Si♭ y Mi♭', play: true },
    ],
    drills: [{
      id: 'tj-lick2', title: 'Lick de blues 2 (y su versión con ♭3)', source: 'transcrito', t: m(0, 42),
      concept: 'Compases 1–2: 1-3-6-5-6-♭7-8. Compases 3–4: 1-♭3-3-5-6-5-6-8.',
      tip: 'Notas sacadas del audio del video; el ritmo está simplificado a corcheas. Vibrato en la nota larga.',
      key: 'C', chart: 'C7 | C7 | C7 | C7',
      notes: [
        ['1', 0, 0, 0.5], ['3', 0, 0.5, 0.5], ['6', 0, 1, 0.5], ['5', 0, 1.5, 0.5], ['6', 0, 2, 0.5], ['b7', 0, 2.5, 0.5], ['1', 1, 3, 3],
        ['1', 0, 8, 0.5], ['b3', 0, 8.5, 0.5], ['3', 0, 9, 0.5], ['5', 0, 9.5, 0.5], ['6', 0, 10, 0.5], ['5', 0, 10.5, 0.5], ['6', 0, 11, 0.5], ['1', 1, 11.5, 3.5],
      ],
      sequence: SEQ.cycle, keys: 4, bpm: 110, style: 'blues',
    }],
    homework: ['El lick en las 12 tonalidades por el círculo (C, F, B♭, E♭…).', 'Úsalo sobre un blues: una vez en el I7 y otra en el IV7.'],
  },
  {
    id: 'lick-blues-3', n: '3', title: 'Lick de blues 3', subtitle: 'Toca Jazz · cromatismo de la ♭3 a la 5ª', video: 'tj-09-05-lick-blues-3', minutes: 3,
    ideas: [
      'Fragmento cromático desde la ♭3 hasta la 5ª (♭3-3-4-♯4-5): usa la 4ª natural y la aumentada.',
      'Con la octava al final es una frase de cierre típica del blues; muy usada por Charlie Parker.',
      'Repetir el roce menor da un color bebop.',
      'Arma un discurso con pocos licks simples pero bien tocados, en todas las tonalidades.',
    ],
    chapters: [
      { t: m(0, 25), title: 'El cromatismo de la ♭3 a la 5ª' },
      { t: m(0, 46), title: 'Tocar: el lick', play: true },
      { t: m(0, 53), title: 'Con la octava', play: true },
      { t: m(1, 6), title: 'Frase de cierre de un blues; al estilo Parker', play: true },
      { t: m(1, 35), title: 'En Fa, Sol y Do', play: true },
      { t: m(1, 49), title: 'Cómo usarlo en un solo', play: true },
    ],
    drills: [{
      id: 'tj-lick3', title: 'Lick de blues 3 (cromatismo ♭3 → 5)', source: 'transcrito', t: m(0, 46),
      concept: 'Compases 1–2: 1-♭3-3-4-♯4-5. Compases 3–4: lo mismo y la octava.',
      tip: 'Notas sacadas del audio del video; ritmo simplificado. Las cromáticas van en tiempo débil y la 5ª cae en el tiempo.',
      key: 'C', chart: 'C7 | C7 | C7 | C7',
      notes: [
        ['1', 0, 0, 0.5], ['b3', 0, 0.5, 0.5], ['3', 0, 1, 0.5], ['4', 0, 1.5, 0.5], ['#4', 0, 2, 0.5], ['5', 0, 2.5, 1.5],
        ['1', 0, 8, 0.5], ['b3', 0, 8.5, 0.5], ['3', 0, 9, 0.5], ['4', 0, 9.5, 0.5], ['#4', 0, 10, 0.5], ['5', 0, 10.5, 0.5], ['1', 1, 11, 3],
      ],
      sequence: SEQ.cycle, keys: 4, bpm: 110, style: 'blues',
    }],
    homework: ['El lick en las 12 tonalidades.', 'Úsalo como final de cada vuelta de blues.'],
  },
  {
    id: 'consolidacion', n: '4', title: 'Consolidación: recursos de expresión', subtitle: 'Toca Jazz · vibrato, bending y dinámica', video: 'tj-06-05-consolidacion-1', minutes: 6,
    ideas: [
      'Junta todos los efectos (subtono, crescendo, bending, vibrato) en un ejercicio sobre la pentatónica menor.',
      'Primero un riff corto (3 o 4 notas de la pentatónica alcanzan), luego enriquecerlo con dinámica.',
      'Vibrato en las notas largas y de reposo (fundamental y 5ª); bending en la tensión blues (♭5) y en la ♭3.',
      'Dinámica y vibrato van juntos: al crecer el volumen, más oscilaciones.',
      'Escucha cantantes e imita con la voz sus detalles expresivos.',
    ],
    chapters: [
      { t: m(0, 23), title: 'El ejercicio de consolidación' },
      { t: m(0, 45), title: 'Pentatónica menor (fa♯ menor escrito)', play: true },
      { t: m(1, 9), title: 'Crear un riff', play: true },
      { t: m(1, 55), title: 'Dinámica: crescendo', play: true },
      { t: m(2, 9), title: 'Vibrato y crescendo juntos', play: true },
      { t: m(2, 26), title: 'Bending en la tensión blues', play: true },
      { t: m(3, 8), title: 'Dónde va el vibrato y dónde el bending' },
      { t: m(4, 10), title: 'En el registro agudo', play: true },
      { t: m(4, 24), title: 'Resumen: cómo diseñar tu ejercicio' },
    ],
    drills: [{
      id: 'tj-expresion', title: 'Riff de pentatónica con tensión blues', source: 'patron', t: m(2, 26),
      concept: 'Sube con la ♭5 de paso hasta la 5ª (vibrato), llega a la octava (vibrato y crescendo) y baja con bending en la ♭5 y la ♭3.',
      tip: 'Tócalo lento. En el video está en fa♯ menor escrito para alto (la menor de concierto).',
      key: 'A', chart: 'Am7 | Am7 | Am7 | Am7',
      notes: [
        ['1', 0, 0, 0.5], ['b3', 0, 0.5, 0.5], ['4', 0, 1, 0.5], ['b5', 0, 1.5, 0.5], ['5', 0, 2, 1.5], ['b7', 0, 3.5, 0.5], ['1', 1, 4, 2],
        ['b7', 0, 6, 0.5], ['5', 0, 6.5, 0.5], ['b5', 0, 7, 0.5], ['4', 0, 7.5, 0.5], ['b3', 0, 8, 1], ['1', 0, 9, 3],
      ],
      phrases: [
        { start: 0, end: 6, title: 'Subida', text: 'Vibrato en la 5ª y en la octava; crescendo hacia arriba.' },
        { start: 6, end: 16, title: 'Bajada', text: 'Bending en la ♭5 y en la ♭3; vibrato en la tónica final.' },
      ],
      bpm: 72, style: 'ballad',
    }],
    homework: ['Diseña tu propio riff con 3–4 notas de la pentatónica y aplícale los cuatro recursos.', 'Grábate y compara con el video.'],
  },
  {
    id: 'aproximaciones', n: '5', title: 'Aproximaciones de 2 notas', subtitle: 'Clase con Edwards Roa · notas del acorde', minutes: 0,
    ideas: [
      'Modelos de aproximaciones tonales: dos corcheas en el tiempo 4 que llegan a una nota del acorde (Cmaj7) en el tiempo 1.',
      'Desde arriba por grado (7-6 → 5), desde abajo por grado (3-4 → 5) o rodeando la nota (6-4 → 5, 4-6 → 5).',
      'Las mismas ideas sirven para llegar a la 3ª (1-2 → 3, 2-4 → 3).',
      'Después: aproximaciones de 3 notas y aproximaciones a la 1ª y la 3ª (audios de la clase).',
    ],
    chapters: [],
    drills: [{
      id: 'er-aprox2', title: 'Seis modelos de aproximación de 2 notas sobre Cmaj7', source: 'lamina',
      concept: 'A la 5ª desde arriba (7-6), rodeando (6-4 y 4-6) y desde abajo (3-4); a la 3ª desde abajo (1-2) y rodeando (2-4). En Do de concierto: B-A → G, A-F → G, F-A → G, E-F → G, C-D → E, D-F → E.',
      tip: 'De la lámina «Modelos de Aproximaciones Tonales» de tu clase. Canta la nota de llegada antes de tocarla.',
      key: 'C', chart: 'Cmaj7 | Cmaj7 | Cmaj7 | Cmaj7 | Cmaj7 | Cmaj7 | Cmaj7 | Cmaj7 | Cmaj7 | Cmaj7 | Cmaj7 | Cmaj7',
      notes: [
        ['7', 0, 3, 0.5], ['6', 0, 3.5, 0.5], ['5', 0, 4, 2],
        ['6', 0, 11, 0.5], ['4', 0, 11.5, 0.5], ['5', 0, 12, 2],
        ['4', 0, 19, 0.5], ['6', 0, 19.5, 0.5], ['5', 0, 20, 2],
        ['3', 0, 27, 0.5], ['4', 0, 27.5, 0.5], ['5', 0, 28, 2],
        ['1', 1, 35, 0.5], ['2', 1, 35.5, 0.5], ['3', 1, 36, 2],
        ['2', 1, 43, 0.5], ['4', 1, 43.5, 0.5], ['3', 1, 44, 2],
      ],
      phrases: [
        { start: 0, end: 8, title: '7-6 → 5', text: 'A la 5ª desde arriba, por grado.' },
        { start: 8, end: 16, title: '6-4 → 5', text: 'A la 5ª rodeando: arriba y abajo.' },
        { start: 16, end: 24, title: '4-6 → 5', text: 'A la 5ª rodeando: abajo y arriba.' },
        { start: 24, end: 32, title: '3-4 → 5', text: 'A la 5ª desde abajo, por grado.' },
        { start: 32, end: 40, title: '1-2 → 3', text: 'A la 3ª desde abajo.' },
        { start: 40, end: 48, title: '2-4 → 3', text: 'A la 3ª rodeando.' },
      ],
      bpm: 100, style: 'swing',
    }],
    homework: ['Los seis modelos en Do y luego en Fa y Si♭.', 'Aplícalos a la 3ª y a la 7ª de cada acorde de un ii–V–I.'],
  },
  {
    id: 'tonalidades', n: '6', title: 'Tonalidades con raíz alterada', subtitle: 'Toca Jazz · teoría', video: 'tj-03-02-tonalidades-2', minutes: 15,
    ideas: [
      'Para transportar la escala mayor: siete notas distintas, terminar donde empezamos, no mezclar sostenidos con bemoles, evitar dobles alteraciones y respetar la fórmula de tonos y semitonos.',
      'De cada par enarmónico al menos uno funciona como tonalidad: D♭, E♭, F♯/G♭, A♭, B♭ y C♭ sí; C♯ también; D♯, G♯ y A♯ no.',
      'Resultado: 15 armaduras válidas (7 con sostenidos, 7 con bemoles y Do).',
    ],
    chapters: [
      { t: m(0, 27), title: 'Enarmonías' },
      { t: m(1, 9), title: 'Do♯ y Re♭' },
      { t: m(3, 21), title: 'Las reglas del transporte' },
      { t: m(4, 4), title: 'Re♯ y Mi♭' },
      { t: m(6, 57), title: 'Fa♯ y Sol♭' },
      { t: m(8, 50), title: 'Sol♯ y La♭' },
      { t: m(10, 39), title: 'La♯, Si♭ y Do♭' },
      { t: m(13, 25), title: 'Resumen: 15 armaduras' },
    ],
    drills: [],
    homework: ['Escribe las 15 escalas mayores con su armadura siguiendo las cinco reglas.'],
  },
  {
    id: 'armonizacion', n: '7', title: 'Armonización hasta la 13ª', subtitle: 'Toca Jazz · teoría', video: 'tj-03-08-armonizacion-3', minutes: 5,
    ideas: [
      'Para saber qué 13ª lleva cada acorde, mira cada modo como si fuera jónico y compara su 6ª verdadera con la nota de la escala.',
      'Resultado en Do: Imaj7(9, 11→♯11 se evita), ii m7(9, 11), iii m7(♭9, 11), IVmaj7(9, ♯11, 13), V7(9, 11, 13), vi m7(9, 11), viiø(♭9, 11, ♭13).',
      'Complementa la sección de teoría de la app (acordes y modos).',
    ],
    chapters: [
      { t: m(0, 27), title: 'Cada modo visto como jónico' },
      { t: m(1, 36), title: 'Relativos menores y sextas' },
      { t: m(2, 29), title: '13 y ♭13' },
      { t: m(3, 14), title: 'Los siete acordes hasta la 13ª' },
    ],
    drills: [],
    homework: ['Escribe los siete acordes de Fa mayor con sus tensiones.'],
  },
  {
    id: 'alcance', n: '8', title: 'El alcance de las escalas sobre cada acorde', subtitle: 'Toca Jazz · teoría', video: 'tj-03-10-alcance-escalas', minutes: 15,
    ideas: [
      'Menú de correlación: clasifica todas las escalas en cuatro categorías de acorde (mayor, menor, dominante, disminuido).',
      'Mayor: jónico, lidio, pentatónica mayor y blues mayor.',
      'Menor: dórico, eólico, menor melódica y armónica, pentatónica menor y blues menor (el frigio casi no se usa en jazz).',
      'Dominante (la categoría con más opciones): mixolidio, lidio dominante, mixolidio ♭6, alterada, disminuida inversa, tonos enteros y blues menor desde distintos grados.',
      'Disminuido: locrio y los grados 7 de la menor armónica y melódica.',
    ],
    chapters: [
      { t: m(0, 45), title: 'El menú de correlación: cuatro categorías' },
      { t: m(1, 11), title: 'Categoría mayor' },
      { t: m(2, 52), title: 'Categoría menor' },
      { t: m(6, 56), title: 'Categoría dominante' },
      { t: m(10, 59), title: 'Categoría disminuida' },
    ],
    drills: [],
    homework: ['Toca cada escala de la categoría dominante sobre G7 con la base del Laboratorio y elige tus dos favoritas.'],
  },
];

export const OTHER_COURSES: CourseConfig = {
  base: 'cursos', title: 'Otros cursos en video', doneKey: 'mil-other-courses-done', sourcePrefix: 'Otros cursos',
  lead: 'Lo más útil de los otros cursos de tu carpeta: Toca Jazz (en español), la lámina de aproximaciones de tu clase con Edwards Roa y el podcast de Evan Tate sobre su libro de patrones.',
  lessons: LESSONS,
  extra: [{
    id: 'evan-tate', title: '250 Jazz Patterns · Evan Tate (inglés)', what: 'El saxofonista presenta su libro de patrones capítulo por capítulo.',
    videos: [
      { file: 'evan-tate-1', label: 'Improv Etudes (Steve Grossman)', minutes: 8, note: 'Estudios de improvisación: escribir y memorizar solos propios sobre una forma, como los estudios clásicos, para aprender el lenguaje.' },
      { file: 'evan-tate-2', label: 'Ejercicios preliminares', minutes: 6, note: 'Tríadas de 2 compases por el círculo de quintas, primero en negras y luego en corcheas.' },
      { file: 'evan-tate-3', label: 'Patrones mayores', minutes: 2, note: 'Patrones melódicos (mitad arpegio, mitad escala) sobre acordes mayores y maj7 por el círculo.' },
      { file: 'evan-tate-4', label: 'Patrones menores', minutes: 3, note: 'Grados 1-2-3-5 de la escala menor y sus permutaciones, en corcheas.' },
      { file: 'evan-tate-5', label: 'Patrones ii–V7', minutes: 4, note: 'Combinaciones de motivos para pasar de Dm7 a G7.' },
      { file: 'evan-tate-6', label: 'Patrones ii–V7(♭9)–I', minutes: 3, note: 'La primera alteración del dominante y cadenas de ii–V7♭9; algunos patrones salen de solos transcritos.' },
      { file: 'evan-tate-8', label: 'Sustitución tritonal', minutes: 5, note: 'Reemplazar el V7 por el dominante a un tritono (D♭7 en lugar de G7) y patrones para usarla.' },
    ],
  }],
  extraTitle: 'Para ver',
  extraNote: 'Videos breves en inglés; complementan las 50 frases ii–V–I.',
};
