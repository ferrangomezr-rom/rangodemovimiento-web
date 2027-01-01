import type { Metadata } from "next";
import { SHARE_DESCRIPTION, SHARE_TITLE, shareMetadata } from "@/lib/share";
import Link from "next/link";
import { EscritosPreview } from "@/components/EscritosPreview";
import { LivingTreeMark } from "@/components/LivingTreeMark";
import { RomaDemo } from "@/components/RomaDemo";
import { MAP_AREAS, SHORT_LABELS } from "@/lib/mapAreas";
import { JsonLd } from "@/components/JsonLd";
import { latestPosts } from "@/lib/substack";

export const metadata: Metadata = {
  ...shareMetadata({ title: SHARE_TITLE, description: SHARE_DESCRIPTION, path: "/", absoluteTitle: true }),
};

export default async function HomePage() {
  const posts = await latestPosts();
  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "WebSite",
          name: "ROM — Rango de Movimiento",
          url: "https://rangodemovimiento.com",
          description: SHARE_DESCRIPTION,
          inLanguage: "es",
          publisher: { "@type": "Person", name: "Ferran Gómez", url: "https://rangodemovimiento.com/sobre-ferran" },
          author: { "@type": "Person", name: "Ferran Gómez", url: "https://rangodemovimiento.com/sobre-ferran" },
        }}
      />
      <section className="shell hero hero-opereit">
        <div className="hero-grid">
          <div>
            <p className="kicker">Rango de Movimiento</p>
            <h1>En dos minutos, ves dónde estás.</h1>
            <p className="hero-thesis">«La tecnología debe ampliar nuestra relación con la realidad, no sustituirla.»</p>
            <p className="hero-lede">
              Ves dónde estás, comprendes qué pasa y sales a moverte. No te falta información: sobra ruido.
            </p>
            <div className="cta-row">
              <Link className="btn btn-primary" href="/self-check">
                Hacer el Mapa · 2 minutos
              </Link>
            </div>
          </div>
          <div className="hero-aside hero-tree" aria-hidden="true">
            <LivingTreeMark decorative />
          </div>
        </div>
      </section>

      <section className="shell home-steps reveal" aria-labelledby="recorrido">
        <h2 id="recorrido" className="sr-only">El recorrido</h2>
        <ol className="home-steps-list">
          <li>
            <span>01</span>
            <strong>Mirar</strong>
            <p>Seis barras en el Mapa, una por área, empezando por el cuerpo. Tu foto de hoy.</p>
          </li>
          <li>
            <span>02</span>
            <strong>Comprender</strong>
            <p>La Lectura nombra el patrón, el punto ciego y un solo ajuste.</p>
          </li>
          <li>
            <span>03</span>
            <strong>Moverte</strong>
            <p>Lo llevas a Hoy en el Diario, cierras la pantalla y lo haces real.</p>
          </li>
        </ol>
      </section>

      <nav className="shell home-go reveal" aria-label="Lo que puedes usar ya">
        <Link href="/self-check">Mapa ROM</Link>
        <Link href="/diario-rom">Diario de Movimientos</Link>
        <a href="#escritos">Newsletter</a>
      </nav>

      <section className="shell home-roma reveal" aria-labelledby="roma">
        <p className="kicker">En construcción</p>
        <h2 id="roma">ROMA. Un compañero, no una app más.</h2>
        <p className="section-lead">
          Hoy empieza en el móvil. Mañana será una voz. Algún día, una presencia a tu lado. Siempre
          con el mismo fin: que lleves tú el mando de tu vida sin dejar ninguna parte atrás.
        </p>
        <div className="roma-branches" aria-labelledby="roma-branches-title">
          <p className="roma-branches-lead" id="roma-branches-title">
            El Mapa te muestra tu vida de lejos, en 6 áreas. ROMA, de cerca, en 12.
          </p>
          <p className="roma-branches-note">
            En el centro del árbol estás tú. Cada área del Mapa se abre en dos ramas.
          </p>
          <dl className="roma-pairs">
            {MAP_AREAS.map((area) => (
              <div key={area.id}>
                <dt>{area.name}</dt>
                <dd>{area.branches.map((id) => SHORT_LABELS[id]).join(" · ")}</dd>
              </div>
            ))}
          </dl>
        </div>
        <RomaDemo />
        <p className="home-roma-note">
          Mientras tanto, puedes empezar por el{" "}
          <Link className="text-link" href="/self-check">
            Mapa
          </Link>{" "}
          y el{" "}
          <Link className="text-link" href="/diario-rom#hoy">
            Diario
          </Link>
          .
        </p>
      </section>

      <EscritosPreview posts={posts} />

      <p className="shell home-paper-note">Las ediciones en papel llegarán más adelante.</p>
    </>
  );
}
