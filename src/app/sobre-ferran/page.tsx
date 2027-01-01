import type { Metadata } from "next";
import { shareMetadata } from "@/lib/share";
import Link from "next/link";
import { JsonLd } from "@/components/JsonLd";
import { SITE } from "@/lib/site";

export const metadata: Metadata = {
  ...shareMetadata({ title: "Ferran Gómez", description: "Ferran Gómez escribe la Newsletter de ROM y construye ROM: el Mapa ROM, el Diario de Movimientos y ROMA.", path: "/sobre-ferran" }),
};

export default function AboutPage() {
  return (
    <div className="shell page">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Person",
          name: "Ferran Gómez",
          description: "Corre distancias, escribe y construye ROM.",
          sameAs: [SITE.substack, SITE.xFerran, SITE.xRom],
        }}
      />
      <div className="measure">
        <h1>Ferran Gómez</h1>
        <div className="stack" style={{ marginTop: "1.6rem" }}>
          <p>Corre distancias, escribe y construye ROM.</p>
          <p>
            ROM es un sistema: el Mapa ROM, el Diario de Movimientos, la Newsletter y ROMA. El Mapa sitúa dónde estás
            en seis áreas: Física, Mental, Social, Intelectual, Espiritual y Financiera. ROMA mira de cerca cada una de esas áreas en dos ramas, doce en total. El Diario sostiene el día. La Newsletter es donde Ferran escribe.
          </p>
          <p>
            Ese trabajo crece hacia un ecosistema de movimiento, aprendizaje y preparación. Empieza
            por el Mapa y el Diario.
          </p>
        </div>
        <div className="link-row">
          <a className="text-link" href={SITE.substack} target="_blank" rel="noreferrer">
            Newsletter
          </a>
          <a className="text-link" href={SITE.xFerran} target="_blank" rel="noreferrer">
            @ferrangomezr
          </a>
          <a className="text-link" href={SITE.xRom} target="_blank" rel="noreferrer">
            @ROMovimiento
          </a>
        </div>
        <aside className="aside">
          <h2>Actividad profesional</h2>
          <p style={{ marginTop: "0.7rem", color: "var(--ink-soft)" }}>
            Al margen de ROM, Ferran es colaborador externo de Santalucía, en vida, decesos y hogar.
            Esa actividad es independiente.
          </p>
          <p style={{ marginTop: "0.8rem" }}>
            <Link className="text-link" href="/seguros">
              Seguros
            </Link>
          </p>
        </aside>
      </div>
    </div>
  );
}
