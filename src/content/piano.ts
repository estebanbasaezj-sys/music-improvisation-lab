// Contenido de la sección de piano: familias de acordes para el entrenador, temas de jazz sencillos (del
// repertorio) y clásicos pop.
//
// Derechos de autor: de los temas pop solo se usa la ARMONÍA (los acordes no están protegidos); no se
// incluyen melodías, letras ni partituras. Los cifrados se contrastaron con varias fuentes (tutoriales de
// piano, cursos y cifrados publicados) el 2026-12-01; donde las fuentes no coinciden se marca
// «versión simplificada» y se dice qué contrastar. Los videos se comprobaron con el servicio oEmbed de
// YouTube ese mismo día (título y canal oficial); la app vuelve a comprobarlos al abrirlos.
import type { BackingStyle } from '../audio/backing';
import type { VideoRef } from '../components/YouTubeEmbed';

export const PIANO_CHECKED = '2026-12-01';

export type ChordFamilyId = 'triadas' | 'inversiones' | 'septimas' | 'shells' | 'rootless' | 'pop';

export interface ChordFamily {
  id: ChordFamilyId;
  name: string;
  level: string;
  what: string;
  /** cualidades (sufijos de cifrado) que se practican */
  qualities: string[];
  /** tipo de voicing que se muestra (ver theory/chords.ts) */
  voicing: 'root' | 'inversions' | 'shell137' | 'rootlessA';
  hand: string;
  fingering: string;
}

export const CHORD_FAMILIES: ChordFamily[] = [
  { id: 'triadas', name: 'Tríadas mayores y menores', level: 'Primeros pasos', what: 'Tres notas: fundamental, 3ª y 5ª. Mayor = 4 + 3 semitonos; menor = 3 + 4.', qualities: ['', 'm'], voicing: 'root', hand: 'Mano derecha', fingering: 'Dedos 1-3-5 (pulgar, medio y meñique).' },
  { id: 'inversiones', name: 'Inversiones de tríadas', level: 'Primeros pasos', what: 'Las mismas notas en otro orden. Sirven para pasar de un acorde a otro moviendo poco la mano, como en el pop.', qualities: ['', 'm'], voicing: 'inversions', hand: 'Mano derecha', fingering: 'Fundamental y 2ª inversión: 1-3-5. 1ª inversión: 1-2-5.' },
  { id: 'septimas', name: 'Acordes de séptima', level: 'Fundamentos', what: 'Cuatro notas: los acordes del jazz. maj7 (tónica), m7 (ii), 7 (dominante, V) y m7♭5 (ii en menor).', qualities: ['maj7', 'm7', '7', 'm7b5'], voicing: 'root', hand: 'Mano derecha', fingering: 'Dedos 1-2-3-5.' },
  { id: 'shells', name: 'Shells de jazz (1-3-7)', level: 'Jazz inicial', what: 'Solo fundamental, 3ª y 7ª en la mano izquierda: las notas que definen el acorde. La 5ª sobra. Es el voicing de Bud Powell para acompañar.', qualities: ['maj7', 'm7', '7'], voicing: 'shell137', hand: 'Mano izquierda', fingering: 'Dedos 5-2-1 (meñique en la fundamental).' },
  { id: 'rootless', name: 'Sin fundamental (tipo A: 3-5-7-9)', level: 'Jazz intermedio', what: 'El bajista toca la fundamental; tú tocas 3ª, 5ª, 7ª y 9ª. Suena «a disco de jazz». Bill Evans lo popularizó.', qualities: ['m7', '7', 'maj7'], voicing: 'rootlessA', hand: 'Mano izquierda', fingering: 'Dedos 5-3-2-1.' },
  { id: 'pop', name: 'Acordes del pop: sus2, sus4 y 6', level: 'Fundamentos', what: 'Colores típicos de baladas y pop: el sus «suspende» la 3ª (ni mayor ni menor) y la 6ª da un final cálido.', qualities: ['sus2', 'sus4', '6'], voicing: 'root', hand: 'Mano derecha', fingering: 'Dedos 1-2-5 (sus2), 1-4-5 (sus4), 1-2-3-5 (6).' },
];

/** Patrones de acompañamiento para piano, con lo que hace cada mano. */
export type PatternId = 'bloques' | 'balada' | 'pop8' | 'gospel' | 'negrasCrom' | 'balada8' | 'rebote' | 'arp332' | 'tresillos' | 'charleston' | 'negras' | 'bossa';
export const PATTERNS: Record<PatternId, { name: string; what: string; lh: string; rh: string; jazz: boolean }> = {
  bloques: { name: 'Acordes en bloque', what: 'Lo más sencillo para empezar.', lh: 'La fundamental, al empezar cada acorde.', rh: 'El acorde completo en los tiempos 1 y 3.', jazz: false },
  balada: { name: 'Balada arpegiada', what: 'El acorde desplegado, nota a nota.', lh: 'Fundamental en el tiempo 1 y la 5ª en el 3.', rh: 'El acorde desplegado en corcheas (1-3-5-8 y de vuelta).', jazz: false },
  pop8: { name: 'Pop en corcheas', what: 'El pulso parejo del pop.', lh: 'Fundamental en los tiempos 1 y 3.', rh: 'El acorde en corcheas, todas iguales.', jazz: false },
  gospel: { name: 'Balada: corcheas y bajo en octavas', what: 'Así se acompaña una balada pop o gospel al piano, con pedal.', lh: 'Octavas largas que sostienen cada acorde; el bajo va bajando por grados (Do – Si – La – Fa…) gracias a los acordes con bajo (G/B, C/E).', rh: 'El acorde en corcheas parejas (ocho por compás), en la inversión más cercana, con el 1 y el 3 un poco más fuertes; en los acordes de un compás, un adorno sus4 → 3.', jazz: false },
  negrasCrom: { name: 'Balada en negras con subida cromática', what: 'Acordes firmes en negras y un bajo que sube por semitonos al acorde siguiente.', lh: 'Octava larga al empezar el acorde; cuando el acorde dura un compás, sube por semitonos hacia el bajo siguiente (La – La♯ – Si → Do).', rh: 'El acorde en negras; en el último tiempo del compás, dos corcheas que empujan al compás siguiente.', jazz: false },
  balada8: { name: 'Balada: acordes en corcheas', what: 'El acompañamiento clásico de una balada de cantautor al piano.', lh: 'Octava larga al empezar cada acorde y otra fundamental a mitad de compás; antes del cambio, una nota de paso hacia el bajo siguiente.', rh: 'El acorde repetido en corcheas parejas y suaves (ocho por compás), moviendo los dedos lo mínimo entre acordes.', jazz: false },
  rebote: { name: 'Bajo que rebota y golpes en 2 y 4', what: 'El acompañamiento del soul y el pop de los 60.', lh: 'Hace de bajista: fundamental, 5ª y octava en un ritmo que rebota (1 … y-2 · 3 · 4 y).', rh: 'Golpes cortos del acorde en los tiempos 2 y 4, como las palmas o la guitarra.', jazz: false },
  arp332: { name: 'Arpegio en 3 + 3 + 2', what: 'El arpegio del piano pop-rock moderno.', lh: 'Una octava larga al empezar cada acorde: sostiene todo.', rh: 'El acorde desplegado de arriba abajo en corcheas, agrupadas de a 3 + 3 + 2: es el ritmo lo que lo hace reconocible.', jazz: false },
  tresillos: { name: 'Balada en tresillos (6/8)', what: 'Para las baladas en 6/8 o 12/8: cada tiempo se divide en tres.', lh: 'Octava al empezar cada acorde y la fundamental a mitad de compás, largas.', rh: 'El acorde desplegado en tresillos (abajo – medio – arriba), sin parar.', jazz: false },
  negras: { name: 'Negras (estilo Freddie Green)', what: 'La base del swing.', lh: 'El voicing en los cuatro tiempos, corto y suave.', rh: 'Libre para la melodía o para improvisar.', jazz: true },
  charleston: { name: 'Charleston', what: 'El ritmo clásico del comping: deja aire para el solista.', lh: 'El voicing en el tiempo 1 y en el «y» del 2.', rh: 'Libre para la melodía o para improvisar.', jazz: true },
  bossa: { name: 'Bossa nova', what: 'Patrón de dos compases.', lh: 'El voicing sincopado (1, «y» del 2 y 4; luego «y» del 1 y 3).', rh: 'Libre para la melodía.', jazz: true },
};

export interface PianoTune {
  id: string;
  title: string;
  artist: string;
  year: number;
  key: string; // de concierto; «m» al final si es menor
  style: BackingStyle;
  tempo: number;
  practiceTempo: number;
  chart: string;
  sections: { label: string; fromBar: number; toBar: number }[];
  pattern: PatternId;
  /** bajo de cada acorde (una nota por acorde del cifrado; «-» = la fundamental), para los acordes con bajo como G/B */
  bass?: string;
  /** qué hace cada mano en este tema, en palabras (no es la parte exacta del disco) */
  hands?: string;
  /** nota central de la mano derecha (MIDI): el registro en que suena el piano del disco */
  rh?: number;
  /** nota más grave del primer acorde de la derecha (MIDI), si importa la inversión con que empieza */
  rhFirst?: number;
  about: string;
  tips: string[];
  /** qué se simplificó y qué contrastar (las fuentes publicadas difieren) */
  versionNote?: string;
  /** fuentes con las que se contrastó el cifrado */
  sources: string[];
  videos: VideoRef[];
  /** tema de jazz del repertorio (se abre allí también) */
  tuneId?: string;
}

const v = (id: string, title: string, channel: string, note?: string): VideoRef => ({ id, title, channel, embed: true, note });

export const POP_TUNES: PianoTune[] = [
  {
    id: 'let-it-be', title: 'Let It Be', artist: 'The Beatles', year: 1970, key: 'C', style: 'pop', tempo: 72, practiceTempo: 66,
    chart: 'C G | Am F | C G | F C Dm7 C | C G | Am F | C G | F C Dm7 C | Am G | F C | C G | F C Dm7 C |',
    sections: [{ label: 'Estrofa', fromBar: 0, toBar: 7 }, { label: 'Estribillo', fromBar: 8, toBar: 11 }],
    pattern: 'gospel',
    bass: '- B - - - B - E - - - B - - - B - E - - - - - - - B - E - -',
    rh: 64,
    hands: 'La derecha toca el acorde en corcheas parejas alrededor del Do central, casi sin moverse (C → G/B → Am → F son inversiones vecinas). La izquierda sostiene el bajo en octavas largas, que bajan por grados: Do – Si – La – Fa. Al cerrar cada vuelta («let it be») el bajo baja Fa – Mi – Re – Do (F – C/E – Dm7 – C), un tiempo cada uno.',
    about: 'Cuatro acordes (I–V–vi–IV) en Do mayor, dos por compás. El estribillo usa los mismos acordes en otro orden. Ideal para aprender a acompañar.',
    tips: ['Mueve la mano derecha lo mínimo: C → G/B → Am → F se tocan casi sin desplazarte (usa inversiones).', 'La mano izquierda puede bajar por grados: Do – Si – La – Sol – Fa.', 'Toca primero solo en los tiempos 1 y 3; luego las ocho corcheas.', 'El cierre F – C/E – Dm7 – C va de a un tiempo: es el bajo Fa – Mi – Re – Do que baja.'],
    versionNote: 'Arreglo de estudio con el ritmo, el registro y el bajo del disco, pero no nota por nota: faltan los adornos de la mano derecha de Paul McCartney. Para tocarlo tal cual suena, sácalo de la grabación.',
    sources: ['Pianote: «How to play Let It Be»', 'Apuntes del curso «The Beatles» del MIT (introducción de 4 compases, 2 acordes por compás)', 'Ultimate Guitar y Justin Guitar'],
    videos: [v('QDYfEBY9NM4', 'Let It Be (Remastered 2009)', 'The Beatles - Topic')],
  },
  {
    id: 'imagine', title: 'Imagine', artist: 'John Lennon', year: 1971, key: 'C', style: 'ballad', tempo: 76, practiceTempo: 70,
    chart: 'C . . Cmaj7 | F | C . . Cmaj7 | F | C . . Cmaj7 | F | C . . Cmaj7 | F | F G | C E7 | F G | C E7 |',
    sections: [{ label: 'Estrofa', fromBar: 0, toBar: 7 }, { label: 'Estribillo', fromBar: 8, toBar: 11 }],
    pattern: 'negrasCrom',
    rh: 66,
    hands: 'La derecha toca el acorde en negras firmes: Do tres tiempos y Cmaj7 en el cuarto (solo cambia una nota, Do → Si), con dos corcheas al final del compás. La izquierda sostiene la octava de Do, pasa por Mi hacia el Fa y, al final del compás de Fa, sube por semitonos La – La♯ – Si para volver al Do.',
    about: 'Una de las grandes canciones de piano: el vaivén C – Cmaj7 – F con la mano derecha y la fundamental en la izquierda.',
    tips: ['En la estrofa, la mano derecha solo cambia una nota: Do → Si (Cmaj7) y luego sube a Fa.', 'El E7 del estribillo lleva un Sol♯: es el acorde que «empuja» de vuelta a Fa.', 'Como en el original: Do tres tiempos y Cmaj7 en el cuarto.', 'La subida La – La♯ – Si de la izquierda es lo que hace reconocible la introducción.'],
    versionNote: 'Arreglo de estudio con el ritmo y el bajo del original, no nota por nota. El estribillo omite el paso Cmaj7 – E y falta la sección puente.',
    sources: ['Pianote', 'Ultimate Guitar (cifrado 9306)', 'Hooktheory'],
    videos: [v('YkgkThdzX-8', 'IMAGINE. (Ultimate Mix, 2020) - John Lennon & The Plastic Ono Band', 'johnlennon')],
  },
  {
    id: 'stand-by-me', title: 'Stand by Me', artist: 'Ben E. King', year: 1961, key: 'A', style: 'pop', tempo: 118, practiceTempo: 96,
    chart: 'A | A | F#m | F#m | D | E | A | A |',
    sections: [{ label: 'Estrofa', fromBar: 0, toBar: 7 }],
    pattern: 'rebote',
    rh: 64,
    hands: 'La izquierda hace el riff de bajo que rebota: fundamental larga, otra vez la fundamental en el «y» del 2, y luego 5ª – 6ª – 5ª. La derecha solo marca los tiempos 2 y 4 con golpes cortos del acorde, como la guitarra y las palmas.',
    about: 'La progresión I–vi–IV–V (la «del doo-wop») en La mayor: la misma vuelta de 8 compases durante toda la canción.',
    tips: ['Practica primero A → F#m: solo cambia una nota (Mi → Fa♯).', 'La mano izquierda puede tocar el riff de bajo: fundamental y 5ª.', 'Cuando te salga, prueba el patrón «Balada arpegiada».'],
    sources: ['Ultimate Guitar', 'Hooktheory', 'Guitarspace (I–vi–IV–V en La mayor)'],
    videos: [v('Us-TVg40ExM', 'Stand By Me | Playing For Change | Song Around The World', 'Playing For Change', 'Versión de Playing For Change (canal oficial); no es la grabación original de 1961.')],
  },
  {
    id: 'clocks', title: 'Clocks', artist: 'Coldplay', year: 2002, key: 'Eb', style: 'pop', tempo: 131, practiceTempo: 96,
    chart: 'Eb | Bbm | Bbm | Fm |',
    sections: [{ label: 'Riff', fromBar: 0, toBar: 3 }],
    pattern: 'arp332',
    rhFirst: 67,
    hands: 'La derecha despliega cada acorde de arriba abajo en corcheas, en el registro agudo, con acentos en la 1ª, 4ª y 7ª corchea (3 + 3 + 2): ese acento es lo que se reconoce. La izquierda sostiene una octava larga en cada acorde.',
    about: 'El riff más famoso del piano pop: tres acordes (Mi♭ – Si♭m – Fa m) en corcheas con ritmo 3-3-2.',
    tips: ['La mano derecha despliega el acorde de arriba abajo; la izquierda mantiene la fundamental en octavas.', 'Agrupa las 8 corcheas del compás de a 3 + 3 + 2.', 'Todas las notas negras que necesitas: Si♭, Mi♭, La♭ y Re♭.'],
    versionNote: 'Los tres acordes coinciden en todas las fuentes; el reparto por compás (Si♭m durante dos compases) sale de una transcripción. Contrástalo con la grabación.',
    sources: ['Pianote', 'E-Chords (teclado)', 'Piano With Jonny (ritmo 3-3-2)'],
    videos: [v('d020hcWA_Wg', 'Coldplay - Clocks (Official Video)', 'Coldplay')],
  },
  {
    id: 'bohemian-rhapsody', title: 'Bohemian Rhapsody (inicio de la balada)', artist: 'Queen', year: 1975, key: 'Bb', style: 'ballad', tempo: 72, practiceTempo: 66,
    chart: 'Bb | Gm | Cm | Cm7 F |',
    bass: '- - - Bb -',
    rh: 65,
    sections: [{ label: 'Balada (inicio)', fromBar: 0, toBar: 3 }],
    pattern: 'balada8',
    hands: 'Balada al piano: la derecha repite el acorde en corcheas suaves, con pedal; la izquierda va en octavas que caminan hacia el bajo siguiente (Si♭ – Sol – Do – Si♭ – Fa: el Cm7 se toca con Si♭ en el bajo).',
    about: 'Freddie Mercury lo compuso al piano. La sección balada arranca en Si♭ mayor con I – vi – ii – V.',
    tips: ['Si♭ → Sol m: solo cambia una nota (Fa → Sol).', 'Cm7 – F7 es un ii–V que devuelve a Si♭: el mismo recurso del jazz.', 'Toca la mano izquierda en octavas para un sonido más lleno.'],
    versionNote: 'Versión simplificada: solo los primeros 4 compases de la sección balada (Si♭ – Sol m – Do m – Do m7/Fa), que coinciden en varias fuentes. El resto de la canción cambia mucho de acordes y las transcripciones no coinciden.',
    sources: ['Ukutabs', 'E-Chords', 'Scribd (cifrado de la balada)'],
    videos: [v('fJ9rUzIMcZQ', 'Queen – Bohemian Rhapsody (Official Video Remastered)', 'Queen Official')],
  },
  {
    id: 'we-are-the-champions', title: 'We Are the Champions (estrofa)', artist: 'Queen', year: 1977, key: 'Cm', style: 'ballad', tempo: 64, practiceTempo: 60,
    chart: 'Cm | Gm | Cm | Gm |',
    sections: [{ label: 'Estrofa', fromBar: 0, toBar: 3 }],
    pattern: 'tresillos',
    rh: 63,
    hands: 'Va en 6/8: cada tiempo se divide en tres. La derecha despliega el acorde en tresillos, con pedal, y la izquierda sostiene la fundamental en octavas largas.',
    about: 'La estrofa alterna Do menor y Sol menor; el estribillo cambia de tonalidad (las transcripciones del estribillo no coinciden, por eso no se incluye).',
    tips: ['Do m → Sol m: la mano derecha puede usar la 2ª inversión de Sol m (Re – Sol – Si♭) para moverse poco.', 'Toca suave y legato: es una balada al piano.', 'El original va en compás de 6/8 (seis corcheas por compás): aquí cada tiempo se divide en tres (tresillos), que suena igual.'],
    versionNote: 'Solo la estrofa, que coincide en todas las fuentes consultadas. El original está en 6/8; aquí se escribe en 4/4 con tresillos (12/8), que suena igual.',
    sources: ['Hooktheory (Do menor)', 'Ultimate Guitar (cifrado 213415)', 'Yousician'],
    videos: [v('04854XqcfCY', 'Queen - We Are The Champions (Official Video Remastered)', 'Queen Official')],
  },
];

/** Temas de jazz sencillos del repertorio, en orden de dificultad para el piano. */
export const JAZZ_FOR_PIANO: { tuneId: string; why: string; pattern: PatternId }[] = [
  { tuneId: 'c-jam-blues', why: 'Blues de 12 compases en Do con solo tres acordes de séptima: el mejor primer tema para practicar shells.', pattern: 'negras' },
  { tuneId: 'blue-monk', why: 'Blues en Si♭ de Monk: los mismos tres acordes, con un disminuido de paso.', pattern: 'charleston' },
  { tuneId: 'cantaloupe-island', why: 'Tres acordes largos (Fa m, Re♭, Re m) con groove funk: perfecto para los voicings sin fundamental.', pattern: 'bloques' },
  { tuneId: 'autumn-leaves', why: 'Casi todo son ii–V–I: aprendes las cadencias más importantes del jazz.', pattern: 'charleston' },
  { tuneId: 'all-of-me', why: 'Dominantes secundarios en Do mayor: excelente para conducir las voces.', pattern: 'negras' },
  { tuneId: 'blue-bossa', why: 'ii–V–i menor y una modulación, con ritmo de bossa.', pattern: 'bossa' },
  { tuneId: 'summertime', why: 'Tema menor lento: mucho tiempo para pensar cada voicing.', pattern: 'charleston' },
];
