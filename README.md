# Music Improvisation Lab

Entrenador de improvisación para **saxofón, guitarra y piano**: una sola aplicación web instalable (PWA) con una base común de teoría aplicada, una ruta específica para cada instrumento y progreso independiente por instrumento.

## Publicación

Se publica en **Vercel**: proyecto `music-improvisation-lab` → **https://music-improvisation-lab.vercel.app**. Ahí funcionan el micrófono en vivo y la instalación como app.

- Cada push a `main` en GitHub (`estebanbasaezj-sys/music-improvisation-lab`) publica en producción; cada rama o pull request genera una vista previa.
- Vercel ejecuta `npm ci`, `npm test` y `npm run build` (`vercel.json`): si una prueba falla, no se publica y producción sigue con la versión anterior.
- Publicación manual de emergencia: `npx vercel@latest deploy --prod` (sube según `.vercelignore`, que replica `.gitignore`).
- Volver a una versión anterior: Vercel → Deployments → «Instant Rollback», o `npx vercel@latest rollback`.
- Ya no se usa GitHub Pages (antes `estebanbasaezj-sys.github.io/music-improvisation-lab`). El progreso se guarda en cada navegador y por dirección: para pasarlo a la nueva, usa Progreso → «Exportar progreso» en la antigua e «Importar…» en la nueva.

## Ejecutar

```bash
npm install
npm run dev        # desarrollo en http://localhost:5173
npm test           # tests de validación musical y lógica
npm run build      # build de producción en dist/ (estático, funciona sin conexión)
npm run preview    # servir el build
```

Para usarla en el teléfono, sirve `dist/` por HTTPS (cualquier hosting estático) y usa «Añadir a pantalla de inicio». El micrófono requiere HTTPS o `localhost`.

## Arquitectura

```
src/
  theory/       Motor musical común (sin UI): notas con ortografía, intervalos, escalas, modos,
                acordes, voicings, conducción de voces, notas guía, progresiones, análisis ii-V,
                transposición de saxo (Si♭/Mi♭), afinación y formas de acordes de guitarra.
  audio/        Reproductor (Tone.js, síntesis sin muestras externas) y generador de
                acompañamientos: walking bass, comping con voicings sin fundamental, batería
                swing / shuffle / balada / bossa, metrónomo, cuenta previa y frase guía.
  content/      Contenido pedagógico estructurado: módulos y lecciones (teoría compartida +
                3 rutas), frases originales, standards (solo armonía), diagnóstico, quizzes,
                recursos y el generador de la sesión diaria (profesor virtual).
  progress/     Estado y progreso por instrumento (matriz de habilidades con evidencias,
                lecciones, repetición espaciada). Adaptador de almacenamiento intercambiable
                (localStorage hoy; nube en el futuro).
  recording/    Grabación (MediaRecorder + IndexedDB) y detección de altura monofónica (YIN).
  instruments/  Diapasón, teclado, pentagrama y diagramas de acordes (SVG propios).
  components/   Vistas reutilizables: escala, acordes, panel de acompañamiento, ejercicios,
                quiz, grabadora, comprobación de notas.
  pages/        Hoy, Mi ruta / Lección, Laboratorio, Teoría, Canciones, Recursos,
                Grabaciones, Progreso, Diagnóstico.
```

El contenido nunca duplica lógica musical: una lección declara «escala X en tonalidad Y» o «frase Z», y el motor la genera para el instrumento activo (con la transposición correcta para el saxo).

## Apariencia: «sala de ensayo»

Un solo tema oscuro de carbón cálido para todos los equipos (`src/theme-estudio.css`, cargado después de `styles.css`). El dorado se reserva para la acción principal de cada panel y lo que está sonando; el verde apagado confirma y marca el foco del teclado; la terracota es el acento secundario. Los tonos apagados (azul, lavanda, turquesa) distinguen niveles del Camino, estilos del repertorio y pistas. Las teclas y trastes usan versiones algo más intensas para leerse sobre marfil y madera, y la partitura va sobre papel claro. Tipografías incluidas en la app (sin Google Fonts): Inter para el texto y Bricolage Grotesque para títulos y cifras grandes; tempo, compases y puntajes con cifras tabulares. Contraste verificado con axe-core (0 fallas) en 24 pantallas, sin desborde a 320, 390, 768 y 1440 px ni con zoom al 200 %, objetivos táctiles de 44 px y movimiento reducido respetado.

## Práctica primero: «Hoy», navegación y retomar

- **Hoy** empieza con una tarjeta de práctica recomendada: objetivo, duración y un botón principal. En la primera visita propone *Responde a la banda con tres notas* (5 min, sin micrófono): eliges instrumento (y tipo de saxo) y el siguiente toque ya hace sonar el ejemplo. Si hay una práctica empezada, el botón es **Retomar práctica**. Misiones, XP, racha y logros quedan debajo; *Ver mi Camino* y *Ajustar mi nivel* son accesos secundarios.
- **Navegación**: Hoy, Camino, Repertorio y Progreso siempre a la vista; el resto, a un toque desde **Más** (en el celular, una hoja con todas las secciones). La sección activa se marca con color, una barra y el nombre en el botón «Más».
- **Ajustar mi nivel** reúne la prueba de nivel y el diagnóstico (cada uno dice en una línea qué obtienes), quién practica y la meta diaria. El diagnóstico se abre con tus respuestas anteriores y la prueba de nivel parte de lo que contestaste en él.
- **Barra de práctica común** (Taller, sesión guiada, Repertorio, Canciones, Laboratorio, Los grandes): *Escuchar ejemplo · Tocar con la base · Detener · Tempo · Repetir fragmento*, siempre con los mismos nombres y en el mismo lugar. Mientras suena dice **Escucha** o **Tu turno**, el compás y el acorde actual y el siguiente; en el celular esos controles quedan fijos abajo. El mezclador, la tonalidad y las ayudas de lectura están en los controles secundarios.
- **Retomar**: por instrumento se guardan el ejercicio, el fragmento, el tempo y la tonalidad (en la URL y en el progreso), así que «Retomar» abre lo mismo incluso tras recargar. Al cambiar de pantalla (o, en el celular, al salir de la app) el audio se detiene.
- **Cierre de cada intento**: tras tocar con la base, qué lograste y qué hacer ahora (repetir, grabar una toma, escuchar la toma, guardar la frase) y una autoevaluación de un toque. En el ejercicio de pulso, si no se registra ningún golpe: *Repetir este patrón*, *Escuchar la cuenta* o *Bajar el tempo*. El micrófono se pide solo al elegir grabar o medir. Todo uso del micrófono pasa por `src/audio/mic.ts`: se apaga al cambiar de pantalla, al cerrar la página, cuando la app queda en segundo plano (al instante en el celular; al minuto en el computador) y también si se sale mientras el navegador todavía pregunta por el permiso. Mientras está encendido, la barra superior muestra un aviso rojo 🎤 que lo apaga con un toque.
- **Repetir un tramo de la partitura**: en cualquier partitura (Laboratorio, Taller, Repertorio, Los grandes, Vocabulario, rutinas del Camino, escalas y «Sacar solos») se arrastra sobre las notas para elegir un tramo, o se toca una nota y se usa «Empieza aquí» / «Termina aquí» (Mayús + clic extiende la selección). El tramo se repite en bucle: solo la melodía, con la base o solo la base para tocarlo tú, al tempo que elijas. Código: `src/instruments/selection.ts` (pruebas en `selection.test.ts`), `TimeStaff`, `Staff` y `src/components/StaffLoop.tsx`.
- **Canciones ↔ Repertorio**: enlaces en ambos sentidos; cada frase del análisis tiene **Practicar estos compases**, que abre el tema con la base preparada en esos compases. Antes de reproducir se elige entre *Grabación de referencia*, *Ejercicio sobre la armonía* y *Tocar con la base*.

## Piano: teclado MIDI, acordes, temas y acordes de un video

Sección **Piano** (en «Más», o en «Hoy» si tu instrumento es el piano):

- **Teclado MIDI** (Web MIDI: Chrome, Edge y Opera en computador; Chrome en Android. Safari no lo admite). Se conecta por USB o Bluetooth MIDI, se reconecta solo la próxima vez, ilumina en pantalla las teclas que tocas (con pedal de sustain), dice qué acorde formas (inversiones incluidas) y puede sonar con el piano de la app. Los ejercicios del Camino de piano también se responden tocando el teclado.
- **Acordes**: tríadas, inversiones, séptimas, shells de jazz (1-3-7), voicings sin fundamental (A) y acordes del pop, con el teclado en pantalla iluminado (fundamental, notas guía y resto en colores distintos), digitación y «Escuchar». Con MIDI, las teclas correctas se pintan de verde, las sobrantes de rojo, y la app dice qué falta. «Reto: 10 acordes al azar».
- **Temas**: clásicos pop (Let It Be, Imagine, Stand by Me, Clocks y secciones de Bohemian Rhapsody y We Are the Champions; solo los acordes, contrastados con varias fuentes y marcados «versión simplificada» cuando difieren) y jazz sencillo del repertorio. Cada tema pop trae un arreglo con el ritmo, el registro y el bajo del disco (corcheas con bajo en octavas que baja por grados y el cierre F – C/E – Dm7 – C en Let It Be, negras con la subida cromática del bajo en Imagine, el bajo que rebota en Stand by Me, el arpegio 3 + 3 + 2 acentuado en Clocks, tresillos de 6/8), con pedal, acentos del compás y acordes con bajo (G/B); no es la parte exacta nota por nota. En el ejemplo se silencia el bajo de la banda porque lo toca la mano izquierda. En el cifrado, «.» alarga el acorde anterior (C . . Cmaj7). La tarjeta «Qué hace cada mano» lo explica por mano y muestra un rollo de notas (izquierda en azul, derecha en dorado) que avanza con el ejemplo; el teclado marca con I o D qué mano toca cada tecla. También se puede elegir otro patrón (bloques, balada arpegiada, pop en corcheas, negras, Charleston, bossa), voicing (shells o sin fundamental) y mano (izquierda, derecha o ambas). Barra de práctica común, teclado con el acorde actual y el siguiente, y **modo espera**: avanza solo cuando tocas el acorde correcto.
- **Sacar un tema** (`src/pages/piano/SongStudio.tsx`): abre la grabación (archivo, video de YouTube capturado mientras suena, otra pestaña o una grabación tuya), separa el piano con IA si hay voz o banda y transcribe el tema completo nota a nota, con las dos manos (Basic Pitch). Onda con zoom para marcar un tramo, rollo de notas (mano izquierda en azul, derecha en dorado), teclado que muestra lo que suena, velocidad de 25 % a 100 % sin cambiar el tono, bucle, la grabación real o el piano de la app tocando lo transcrito (o las dos), una mano sola y **modo espera** paso a paso con tu teclado MIDI. Se descarga como MIDI (una pista por mano) para verlo en partitura en MuseScore o un DAW. Los clásicos pop enlazan aquí con su video oficial.
- **Acordes en vivo**: la app escucha el audio de la pestaña (un video de YouTube, en computador), el micrófono o un archivo de audio propio, reconoce los acordes de forma aproximada, los ilumina en el teclado y arma la progresión para practicarla con la base y el modo espera. No descarga ni guarda el audio.

## Aprendizaje por niveles (estilo Duolingo)

- **Camino** por instrumento con 6 niveles: 0 Primeros pasos (desde cero) → 1 Fundamentos → 2 Blues e improvisación → 3 Lenguaje del jazz → 4 Standards y bebop → 5 Maestría. Cada unidad tiene nodos *Aprende* (consejos + ejercicios fáciles), *Practica*, *Toca* (taller, acompañamiento, canción o estudio) y *Desafío* (3 vidas). Se puede **saltar con prueba** a cualquier unidad.
- **Pentatónicas a fondo** (nivel 2–3): cinco formas de la escala con rutinas por terceras y grupos de 3 y 4 en muchas tonalidades, las cinco posiciones del mástil en guitarra, frases de recursos conocidos (grupos de 4, el «rodillo» en tresillos, A A B, pregunta y respuesta, ♭3 → 3) y qué pentatónica tocar sobre cada acorde del jazz (superposición en el ii-V-I y cuartas).
- **Ruta bebop** (niveles 4–5), en el orden de un programa de bebop: patrones diatónicos, arpegios que suben y cromatismos que bajan, aproximaciones dobles y enclosures, escalas bebop dominante/menor/mayor, tresillos y tetracordios, construir y combinar líneas, superestructuras (arpegios desde la 3ª hasta la 9ª, 11ª y 13ª), lenguaje disminuido sobre el V7, ciclo de dominantes y blues bebop («Bird blues»), double time y ritmos a contratiempo, desarrollo temático (escribir y grabar un estudio), maestros del bebop y solos completos. Todas las frases son originales (`src/content/phrases.ts`); progresiones nuevas `dominantCycle` y `birdBlues`.
- **Ejercicios cortos con respuesta inmediata**: escuchar y elegir, leer notas, encontrar notas en el teclado o diapasón, digitación de saxo, tocar notas y secuencias **con el micrófono**, tocar ritmos (medidos con el reloj de audio), construir acordes, ordenar escalas, emparejar y teoría. Los errores vuelven al final de la lección y quedan en *Repasar errores*.
- **XP, meta diaria, racha con protectores, estrellas y logros**.
- **Prueba de nivel adaptativa**: preguntas, ejercicios reales de cada nivel (sube si aciertas, se detiene si fallas) e improvisación grabada opcional, analizada por el micrófono (notas en la escala, notas del acorde, registro y frases).

### Enseñar antes de preguntar

Ningún ejercicio pregunta algo que el Camino todavía no explicó. En `src/learn/concepts.ts` cada ejercicio declara qué conceptos necesita y cada unidad qué conceptos enseña; una prueba (`src/learn/drills.test.ts`) recorre el Camino de los tres instrumentos y falla si se rompe el orden. Al agregar una unidad o un ejercicio, declara sus conceptos; los cuestionarios aceptan `pool` para limitar las preguntas a lo ya enseñado.

### Tocar en el Camino

- **«¿Cómo quieres avanzar?»** (en Camino y en Ajustar mi nivel): reparte cada lección entre teoría/oído y ejercicios para tocar, en cinco pasos de *Solo teoría* a *Solo tocar*.
- **Rutinas de técnica** (`src/theory/drills.ts`): escalas subiendo, bajando, sube y baja, por terceras y en grupos de 3 y 4, y arpegios, en un registro cómodo del instrumento. La dificultad del nodo decide qué formas aparecen.

### Rueda armónica

El círculo de quintas en tres anillos (mayores, relativos menores y disminuidos), en su propia sección y dentro de «Aprende». Muestra los 7 acordes de la tonalidad como una ventana y las progresiones como figuras: triángulo I-IV-V, cuadrilátero I-vi-IV-V, flecha ii-V-I, zigzag del turnaround y dominante secundario. Código: `src/theory/wheel.ts` y `src/components/ChordWheel.tsx`.

### Micrófono en los ejercicios

- **Detección de notas** (`src/recording/pitch.ts`): filtros de entrada, compuerta de ruido que se adapta a la sala y tolerancia a vibrato, sonido con aire y cortes breves; cuenta las notas repetidas.
- **Medidor de nivel**: avisa si la señal satura o casi no llega. El micrófono de entrada se elige en Progreso → Sonido.
- **Transposición a la vista**: avisa cuando lo tocado calza con el otro saxo (tenor en Si♭ / alto en Mi♭) y permite cambiarlo con un toque.

## Sacar solos (estudio tipo Transcribe! / Amazing Slow Downer + separación con IA)

1. **Abrir un audio**: archivo de audio o video (se usa su audio), enlace directo, una grabación tuya o un proyecto guardado. Con un **enlace de YouTube** el video se reproduce dentro de la app y puedes **capturar su audio mientras suena** (o capturar cualquier otra pestaña): la app no descarga nada de YouTube, graba en tu equipo lo que suena, para estudio personal.
2. **Elegir el instrumento** que quieres sacar: saxo, trompeta, voz, guitarra, piano, bajo, batería o «instrumento principal».
3. **Editor**: onda con zoom y vista general, loop A-B, marcas, velocidad de 25 % a 150 % sin cambiar el tono, tono ±12 semitonos (botón «afinar a mi saxo»), volumen y atajos de teclado (espacio, [ ], L, M, flechas).
4. **Separar instrumentos con IA** en el navegador: modelo **SCNet** (Tong et al., ICASSP 2024; pesos con licencia MIT) mediante `@audio/neural-separate` y ONNX Runtime Web, en la tarjeta gráfica (WebGPU) o en el procesador. Pistas: voz/solista, batería, bajo y resto (piano, guitarra…). La primera vez descarga ≈13 MB desde Hugging Face (comprobados por SHA-256) y quedan en caché. Mezclador por pista (volumen, silencio, solo, WAV) y combinaciones: solo el instrumento, instrumento al frente o **todo menos el instrumento** para tocar encima. También hay una separación sin IA (centro/lados del estéreo) y un **realce de la melodía** que, con las notas transcritas, deja pasar solo los armónicos del solo.
5. **Armonía y tempo** del acompañamiento (sin el solista), con acordes editables.
6. **Partitura** del loop desde la pista del instrumento (Basic Pitch), filtrada a su registro y en la notación de tu instrumento.
7. **Partitura y base** (3ª sección del editor, junto a «Canción completa» y «Pistas separadas»): con un botón detecta armonía y tempo y escribe en partitura el solo de la pista separada (el loop marcado o hasta 90 s), con el cifrado encima. Mientras suena la grabación la partitura marca la nota que va sonando; se puede escuchar solo el instrumento, el acompañamiento real sin él o una **base generada** con los acordes detectados (estilo a elección, a cualquier tempo). Un tramo elegido en la partitura se repite en la grabación o con la base, y cada nota se corrige (½ tono, octava, borrar). Con el piano, además, el rollo con todas las notas de las dos manos.
8. **Explicación del solo**: escala general y escala sobre cada acorde, notas guía, aproximaciones cromáticas, encierros, arpegios, pasajes de escala, blue notes, tensiones, secuencias y motivos, frase por frase y qué practicar, siempre con los compases donde ocurre.

Los proyectos (audio, pistas, loop, marcas y ajustes) se guardan en el navegador (IndexedDB). Separar un tema entero puede tardar varios minutos: conviene marcar el solo con el loop y separar solo esa parte.

## Para todas las edades, planes y administración

- **¿Quién va a practicar?** Niño (6–12), adolescente (13–17) o adulto. Los perfiles de niño y adolescente usan el **menú simple** (lo esencial + «Más»), los niños tienen lecciones más cortas, meta de 10 XP y controles más grandes. Se cambia en Progreso → Ajustes.
- **Misiones del día** (XP, 2 lecciones, una lección con 90 %) con cofre de recompensa, **nivel de jugador**, rachas con pantalla de celebración y meta diaria.
- **Planes Gratis / Pro** (`src/product/plans.ts`): lo educativo es gratis; la separación con IA, la transcripción con explicación, el repertorio completo, los proyectos ilimitados y el Profesor IA son Pro (con cupos gratuitos mensuales). Aún no se cobra: el plan está en «Pro» y Administración permite previsualizar el gratuito.
- **Administración** (`#/admin`, enlace en Progreso): observabilidad local y privada (uso por día, pantallas y funciones, operaciones de IA con tiempo, dispositivo y audio procesado, errores, capacidades del equipo), **calculadora de costo del Profesor IA** con los precios oficiales de Claude y el **plan de lanzamiento** con casillas.
- **Plan de producto**: [`docs/PRODUCTO.md`](docs/PRODUCTO.md) — dónde corre la IA y cuánto cuesta, versiones, pasos para cobrar licencias, temas legales y lanzamiento.

## Sonido

Instrumentos sampleados (no síntesis): piano **Salamander Grand Piano V3** (Alexander Holm, CC-BY 3.0); saxo tenor y alto, contrabajo pizzicato, guitarra jazz, Rhodes y baterías de jazz y de escobillas renderizados desde **MuseScore General** (S. Christian Collins, MIT). Se regeneran con:

```bash
sudo apt-get install -y fluidsynth ffmpeg musescore-general-soundfont-lossless
python3 tools/render_samples.py /usr/share/sounds/sf2/MuseScore_General_Full.sf2 <carpeta salamander de github.com/Tonejs/audio> public/samples
```

Cada instrumento es un único mp3 «sprite» (unos 6,4 MB en total) que la app recorta al cargarlo. Los acompañamientos tienen humanización (tiempo y dinámica), swing que se ajusta al tempo, walking bass variado, comping con voicings sin fundamental y anticipaciones. **Salida MIDI** opcional para usar tus propios plugins (Pianoteq, Kontakt, un DAW…): Progreso → Sonido → Avanzado.

## Repertorio (tipo «Real Book»)

32 temas clásicos (blues, standards, bebop, modal, bossa, funk/soul jazz y tradicionales) con **cifrado completo** transpuesto para tu instrumento (saxo tenor/alto escrito), forma y secciones, tonalidad elegible, **tempo libre** (practica lento y sube), bucle por sección y tres modos:

- **Tema**: la melodía real en los temas de dominio público; en los temas con derechos, una **melodía de estudio original** generada sobre la armonía (claramente rotulada). No se reproducen melodías ni solos grabados protegidos.
- **Solos de ejemplo**: solos originales explicados nota a nota con las siete ideas del taller.
- **Improvisa tú**: la base completa para tocar encima, con escalas/notas guía del acorde que suena y análisis opcional por micrófono.

Cada tema enlaza la **grabación oficial en YouTube**. Los enlaces se comprobaron con el servicio oEmbed de YouTube (`node tools/check-links.mjs`, requiere red) y la app los vuelve a comprobar al abrirlos con la API oficial del reproductor: si un video falla prueba el siguiente y, si ninguno funciona, ofrece búsquedas en YouTube y Spotify.

## Mezclador global y botón «Detener audio»

- **Mezcla** (barra superior): elige qué suena en todos los acompañamientos —batería, bajo, piano, guitarra, melodía y clic— en cualquier combinación (solo batería, batería + clic, solo piano, trío para solear…). Se aplica en vivo.
- **Detener audio**: aparece un botón flotante mientras suena cualquier cosa (acompañamientos, frases, metrónomo, estudio, demostraciones, video); también con la tecla Esc.

## Explorar una cadencia (Laboratorio)

La primera pestaña del Laboratorio guía en tres pasos:

1. **Elige la cadencia**: V7→I, ii–V–I mayor, blues de 12 compases, turnaround I–vi–ii–V, vamp dórico, ii–V–i menor, iii–VI7–ii–V, backdoor y sustitución tritonal, en cualquier tonalidad (nombres transpuestos para saxo).
2. **Elige qué escala tocar**: modo fácil (una escala para toda la cadencia, con el modo que forma sobre cada acorde) o una escala por acorde con etiquetas *recomendada*, *segura*, *color*, *tensión*, *bebop* y *blues*, y el porqué de cada una (dórico, mixolidio, alterada, disminuida, lidio dominante, locrio #2, menor melódica, bebop…).
3. **Prueba ideas de menos a más**: recorrer la escala (desde la fundamental, desde la 3ª, conectada sin cortar) → tríadas y arpegios (1-3-5-8, 1-3-5-7, conectados, 3-5-7-9) → ideas compuestas (1-2-3-5, terceras, notas guía, motivo) → bebop (aproximación cromática, enclosure, escala bebop, línea completa) → frases clave (b9 que resuelve, sustituto tritonal, pentatónicas superpuestas, b3→3 del blues).

Cada idea se genera para la cadencia, la tonalidad, las escalas elegidas y el registro del instrumento; se ve en partitura con la función de cada nota, suena con acompañamiento, se repite frase a frase y tiene un reto. «¡Lo probé!» suma XP y cuenta para la racha. Las «frases clave» indican de dónde viene cada recurso; son frases originales construidas con ese recurso, no transcripciones. Código: `src/theory/cadence.ts` (pruebas en `cadence.test.ts`) y `src/components/CadenceExplorer.tsx`.

## Generador de solos: formas de tocar × niveles 1–5 (Taller)

En «Escucha ideas» del Taller (y en canciones, lecciones y transcripciones que lo usan):

- **Pasaje:** toda la progresión, bloques de 4 compases o cada ii–V(–I) detectado (se repite en bucle con la base).
- **Nivel 1–5:** blancas con notas seguras → negras → corcheas con respiraciones → líneas con aproximación cromática a cada acorde → líneas con enclosures.
- **Figura:** según el nivel, o negras, corcheas o semicorcheas (los tiempos con semicorcheas suenan rectos aunque la base vaya en swing).
- **Formas de tocar:**
  - *Escalas:* una escala para todo, modos, pentatónicas, escala blues, por terceras.
  - *Acordes:* arpegios, tríadas + escalas, patrón 1-2-3-5, notas guía.
  - *Frases:* motivo, pregunta y respuesta, ritmo y espacio, grupos de 3 y 5, desplazamiento.
  - *Jazz:* aproximaciones, enclosures, bebop, sustituto tritonal, b9.
  - *Estilos:* Parker, Coltrane, Miles, Lester Young, Rollins, Cannonball, B.B. King.
  - *Mezcla* de formas.
- **Controles:** ◀ ▶ recorre las formas sobre el mismo pasaje, 🎲 da otra versión y hay velocidad lenta, normal o rápida. Muestra la escala de cada acorde (con el modo que forma) y un reto.

Código: `src/theory/ways.ts` (pruebas en `ways.test.ts`) y `src/components/WayPicker.tsx`.

## El lenguaje de los grandes

Sección `#/grandes`:

- **Ficha de cada músico:** Charlie Parker, John Coltrane, Miles Davis, Lester Young, Sonny Rollins, Cannonball Adderley y B.B. King. Incluye sus rasgos, qué escuchar y los libros oficiales con sus solos transcritos, en la clave de tu instrumento (enlaces comprobados en la editorial).
- **Recursos emblemáticos:** cada recurso es una frase que se escucha sobre la cadencia elegida, se ve en partitura y se **copia a «Mi vocabulario»** para practicarla en las 12 tonalidades.
- **Derechos de autor:** las frases son originales, construidas con los recursos de cada músico. No se reproducen sus solos ni sus transcripciones, que tienen derechos de autor. Datos en `src/content/greats.ts`.

El explorador de cadencias también tiene ahora los pasos:
- *Sin cuadratura:* tríada + escala, grupos de 3 y de 5, desplazamiento.
- *Aproximaciones:* cromática desde abajo, diatónica desde arriba, enclosures, dobles cromáticas y enclosure de 3 notas, hacia la 1, 3, 5 o 7, en negras, corcheas o semicorcheas.
- *Estilos de los grandes.*

## Taller de improvisación

Generador de solos de ejemplo **originales y explicados** sobre cualquier progresión y tonalidad, con siete ideas: notas guía, líneas a notas objetivo, arpegios desde la 3ª, motivo y desarrollo, pregunta-respuesta de blues, ritmo y espacio, y bebop. Cada nota se analiza respecto al acorde que suena (nota guía, nota del acorde, tensión, blue note, aproximación, nota de paso) y se colorea en la partitura. Flujo: escuchar → repetir después de la base → transformar (desplazar, cambiar el final…) → tu turno con un reto → grabarte → guardar en **Mi vocabulario** y practicarlo en las 12 tonalidades con repaso espaciado.

**Profesor IA**: cuando la app se abre dentro de Claude (claude.ai), Claude puede escribir solos de ejemplo y responder preguntas. La app valida y analiza cada nota que propone la IA; fuera de Claude esta pestaña se oculta y todo lo demás funciona sin conexión.

## Metodología

Cada lección responde a seis preguntas (qué, para qué, cómo suena, cómo se toca en tu instrumento, en qué canciones, cómo improvisar con ello). Sus ejercicios siguen la secuencia Escuchar → Imitar → Comprender → Visualizar → Aplicar → Crear → Evaluar → Consolidar.

## Estado de funciones (honesto)

| Función | Estado |
|---|---|
| Selección de instrumento, saxo tenor/alto, progreso separado por instrumento | ✅ |
| Diagnóstico (cuestionario + pruebas) y matriz de habilidades | ✅ (las pruebas de ejecución son autoevaluadas; las de teoría y oído se corrigen) |
| Teoría común (niveles 1–4) y rutas de saxo, guitarra y piano | ✅ fase 1; módulos de fase 2–3 con lecciones iniciales |
| Escalas, modos, acordes, inversiones, voicings y conducción de voces | ✅ |
| Diapasón, teclado y pentagrama transpuesto interactivos | ✅ |
| Acompañamientos (swing, shuffle, balada, bossa) en 12 tonalidades, tempo en vivo | ✅ |
| Sesión diaria de 10/20/30/45 min con repetición espaciada | ✅ |
| Grabación, reproducción, comparación, comentarios y autoevaluación | ✅ |
| Instrumentos sampleados, mezclador y salida MIDI | ✅ |
| Taller: solos de ejemplo explicados, repite después de mí, transformar, retos, vocabulario | ✅ |
| Profesor IA (solo dentro de Claude) | ✅ con validación de notas |
| Detección de notas individuales y comparación de alturas en frases | 🟡 beta (solo alturas, monofónico) |
| Medición de precisión rítmica (botón, barra espaciadora o **palmas por micrófono**) | ✅ medida con el reloj de audio |
| Reconocimiento de acordes por micrófono | 🟡 beta (cromagrama) |
| Sacar un tema completo al piano (dos manos, modo espera, MIDI) | 🟡 beta: transcripción automática; puede sumar ecos o perder notas suaves o tapadas por la voz |
| Biblioteca de standards (progresiones + análisis + tareas por instrumento) | ✅ 9 temas con análisis ampliado |
| Repertorio tipo Real Book con enlaces oficiales verificados | ✅ 32 temas (24 con video oficial que se reproduce dentro de la app); melodía real solo en temas de dominio público |
| Sacar solos: separación con IA, editor con loop, partitura y explicación del solo | 🟡 beta: la calidad depende de la grabación; la separación con IA requiere la versión publicada en Vercel (en claude.ai el navegador bloquea el modelo) |
| Rachas, meta diaria y pantallas de celebración estilo Duolingo | ✅ |
| Recursos externos | ✅ enlaces a páginas principales, marcados como «no verificados» hasta que el usuario los confirme |

## Validación musical

`src/theory/theory.test.ts`, `src/content/content.test.ts` y `src/audio/backing.test.ts` comprueban, entre otras cosas:
- ortografía de escalas en las 12 tonalidades y modos derivados de su escala madre;
- construcción de acordes, voicings A/B, conducción de voces del ii-V-I y notas guía;
- **todas** las formas de acordes de guitarra producen exactamente notas del acorde en las 12 tonalidades;
- transposición de saxo tenor (+9ª mayor) y alto (+6ª mayor), incluida la octava;
- progresiones y standards con el número correcto de compases;
- acompañamientos: el bajo toca la fundamental en el tiempo 1 de cada acorde y el piano solo toca notas del acorde o tensiones 9/13;
- detección de altura con señales sintéticas.
