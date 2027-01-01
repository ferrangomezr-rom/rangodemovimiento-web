import type { Metadata } from "next";
import { shareMetadata } from "@/lib/share";
import Link from "next/link";

export const metadata: Metadata = {
  ...shareMetadata({ title: "Guía del Mapa · cómo leer tu momento", description: "Sabes qué hacer. Te falta mirar dónde estás. Cómo leer tu momento en el Mapa ROM.", path: "/guia" }),
};

export default function GuiaPage() {
  return (
    <article className="shell page guia">
      <h1>Sabes qué hacer. Te falta mirar dónde estás.</h1>
      <p className="guia-byline">Guía del Mapa · cómo leer tu momento</p>
      <blockquote>
        <em>
          Ya sabes casi todo lo que tendrías que hacer. Solo necesitas mirar dónde estás de verdad y
          tener una práctica sencilla, sin ruido, a la que puedas volver cada día.
        </em>
      </blockquote>

      <p>
        ROM (Rango de Movimiento) es un espacio mental y físico para ampliar tu rango de respuestas en
        el mundo real.
      </p>
      <p>No es un método de productividad. Ni una rutina milagrosa. Ni una lección desde arriba.</p>
      <p>
        Nace de algo que he visto en mí y en casi todos con quienes hablo:{" "}
        <strong>saber qué deberías cuidar y, aun así, pasar semanas sin mirarlo de frente.</strong>
      </p>
      <p>
        Leer el Mapa sirve para ver dónde estás, qué se repite y qué movimiento pequeño cabe.
      </p>

      <h2>1. No falta información. Sobra ruido.</h2>
      <p>Nunca hemos tenido tanto conocimiento a mano. Y nunca ha costado tanto sostener lo básico.</p>
      <p>
        Si quisieras mejorar tu forma física, tus finanzas o tu concentración, tendrías miles de
        libros, pódcasts y vídeos a dos clics. Nadie se atasca por falta de teoría.
      </p>
      <p>
        Lo que sobra es estímulo: el teléfono en el bolsillo, las pestañas abiertas, las horas que se
        escapan entre una pantalla y otra.
      </p>
      <p>
        Terminas la semana cansado, con la sensación de haber hecho mucho y de no haber estado
        presente en lo importante.
      </p>
      <p>
        Empezar un lunes con ganas es fácil. Lo difícil es{" "}
        <strong>persistir cuando baja la energía</strong>, aprieta el trabajo o un imprevisto te
        descoloca.
      </p>
      <p>ROM está pensado para ese punto. Sirve igual si:</p>
      <ul>
        <li>Empujas muy fuerte en una o dos áreas y notas que el resto de tu vida se queda en silencio.</li>
        <li>
          Eres joven, dominas una disciplina y quieres mirar el conjunto antes de encerrarte en una
          sola etiqueta.
        </li>
        <li>Estás atrapado en el ruido del teléfono y necesitas bajar de la teoría a una práctica real.</li>
      </ul>

      <h2>2. La trampa del equilibrio</h2>
      <p>
        Cuando alguien ve que ROM trabaja con seis dimensiones, aparece el mismo reflejo: intentar
        ponerlas todas al diez.
      </p>
      <p>
        Es una trampa. Nadie tiene las seis al máximo a la vez, y perseguir ese equilibrio de manual
        solo produce frustración o postureo.
      </p>
      <p>Las seis dimensiones son un lenguaje común para mirar el terreno completo, sin jerarquía entre ellas:</p>
      <ul className="guia-dims">
        <li className="guia-dim">
          <span className="guia-dim-index">01</span>
          <p className="guia-dim-title">Física</p>
          <p className="guia-dim-keys">cuerpo, movimiento, salud, descanso.</p>
        </li>
        <li className="guia-dim guia-dim-warm">
          <span className="guia-dim-index">02</span>
          <p className="guia-dim-title">Mental</p>
          <p className="guia-dim-keys">pensamiento, emoción, atención.</p>
        </li>
        <li className="guia-dim">
          <span className="guia-dim-index">03</span>
          <p className="guia-dim-title">Social</p>
          <p className="guia-dim-keys">vínculos, comunicación, entorno.</p>
        </li>
        <li className="guia-dim guia-dim-warm">
          <span className="guia-dim-index">04</span>
          <p className="guia-dim-title">Intelectual</p>
          <p className="guia-dim-keys">aprendizaje, creatividad, criterio.</p>
        </li>
        <li className="guia-dim">
          <span className="guia-dim-index">05</span>
          <p className="guia-dim-title">Espiritual</p>
          <p className="guia-dim-keys">valores, sentido, identidad.</p>
        </li>
        <li className="guia-dim guia-dim-warm">
          <span className="guia-dim-index">06</span>
          <p className="guia-dim-title">Financiera</p>
          <p className="guia-dim-keys">ingresos, recursos, planificación.</p>
        </li>
      </ul>
      <p>
        No son compartimentos ni etapas. Dormir mal un mes no es solo físico: te recorta la paciencia,
        te nubla el criterio y empeora tus decisiones.
      </p>
      <p>Por eso el Mapa ROM lo dice claro: no es una puntuación ni un diagnóstico.</p>
      <p>
        Lo que busca ROM no es el equilibrio. Es <strong>telemetría honesta</strong>: ver el tablero
        entero, sin dramatizar y sin engañarte, para distinguir dos situaciones que por fuera se
        parecen.
      </p>
      <p>
        Un desequilibrio elegido es una decisión: sabes qué dejas en segundo plano, por qué y cuándo
        volverás a mirarlo. Un punto ciego se cae en silencio hasta que te obliga a parar.
      </p>
      <p>
        No se trata de juzgarte. Se trata de <strong>decidir con los ojos abiertos.</strong>
      </p>
      <figure className="guia-figure guia-figure-plate">
        <img
          loading="lazy"
          decoding="async"
          src="/images/guia-desequilibrio-vs-punto-ciego.png"
          alt="Comparación entre desequilibrio elegido y punto ciego en las 6 dimensiones del Mapa ROM"
          width={1600}
          height={900}
        />
      </figure>

      <h2>3. Cómo leer el Mapa</h2>
      <p>
        El Mapa tiene seis habitaciones, una por cada dimensión. No es una puntuación ni un
        diagnóstico.
      </p>

      <h3>Paso 1 · Una palabra por dimensión</h3>
      <p>
        Recorre las seis habitaciones y pon una palabra en cada una. Basta con nombrar dónde estás
        hoy, sin adornarlo.
      </p>

      <h3>Paso 2 · Ver las conexiones</h3>
      <p>
        Mira el conjunto. Fíjate en qué se repite y en cómo una dimensión toca a las demás. Dormir
        mal, por ejemplo, no se queda solo en lo físico.
      </p>

      <h3>Paso 3 · Elegir un movimiento</h3>
      <p>
        Elige un movimiento pequeño, el que cabe ahora. No hace falta moverlo todo. A veces lo más
        lúcido es mantener, reducir o dejar algo en pausa.
      </p>
      <p>
        Empieza por donde estés. Vuelve al Mapa cuando cambien tus circunstancias.
      </p>

      <h2>4. El Diario, como apoyo</h2>
      <p>
        Si quieres sostener lo que has visto, el{" "}
        <Link href="/diario-rom">Diario digital</Link> te acompaña. Abre en Hoy: escribe lo del día y
        quédate con un solo movimiento.
      </p>
      <p>
        No es una agenda ni una obligación. Si te saltas unos días, no rellenes lo que falta. Vuelve
        y escribe lo de hoy.
      </p>

      <p>Las ediciones en papel llegarán más adelante.</p>

      <div className="cta-row guia-actions">
        <Link className="btn btn-primary" href="/self-check">
          Mapa
        </Link>
        <Link className="btn btn-secondary" href="/diario-rom">
          Diario
        </Link>
        <a className="btn btn-secondary" href="https://ferrangomez.substack.com">
          Newsletter de ROM
        </a>
      </div>
    </article>
  );
}
