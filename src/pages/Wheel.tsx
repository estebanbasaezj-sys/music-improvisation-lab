// Rueda armónica: herramienta para ver y escuchar la armonía de una tonalidad (círculo de quintas en
// tres anillos) y las figuras que dibujan las progresiones más usadas.
import { ChordWheel } from '../components/ChordWheel';

export function WheelPage() {
  return (
    <div className="page wheel-page">
      <h1>Rueda armónica</h1>
      <p className="lead">El círculo de quintas en tres anillos: afuera los acordes mayores, al medio sus relativos menores y adentro los disminuidos. Los 7 acordes de una tonalidad quedan juntos en una ventana, y cada progresión dibuja una figura dentro de ella.</p>
      <ChordWheel initialKey="C" initialShape="ventana" />
      <section className="card">
        <h3>Cómo leerla</h3>
        <ul className="small">
          <li><b>Un paso a la derecha</b> = una quinta arriba (Do → Sol → Re…). Cada paso agrega un sostenido a la armadura; hacia la izquierda, un bemol.</li>
          <li><b>Hacia adentro</b>: el relativo menor comparte las mismas notas que el mayor de afuera (Do mayor y La menor).</li>
          <li><b>La ventana</b> de una tonalidad: IV · I · V arriba, ii · vi · iii al medio y viiø adentro. Es la misma forma en las 12 tonalidades: si la aprendes en Do, la sabes en todas.</li>
          <li><b>Las cadencias giran a la izquierda</b>: V → I, ii → V → I, y los dominantes secundarios entran desde fuera de la ventana.</li>
        </ul>
      </section>
    </div>
  );
}
