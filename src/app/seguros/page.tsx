import type { Metadata } from "next";
import { shareMetadata } from "@/lib/share";
import Link from "next/link";
import { JsonLd } from "@/components/JsonLd";

export const metadata: Metadata = {
  ...shareMetadata({ title: "Seguros", description: "Información sobre la actividad de Ferran Gómez como colaborador externo de Santalucía, en vida, decesos y hogar. Independiente de ROM.", path: "/seguros" }),
};

const ramos = [
  {
    title: "Vida",
    body: "Protege económicamente a quienes dependen de tus ingresos si faltas o sufres una invalidez.",
  },
  {
    title: "Decesos",
    body: "Cubre los gastos y la gestión de un fallecimiento.",
  },
  {
    title: "Hogar",
    body: "Cubre los daños en la vivienda y su contenido, y la responsabilidad civil.",
  },
];

export default function SegurosPage() {
  return (
    <div className="shell page">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Person",
          name: "Ferran Gómez",
          jobTitle: "Colaborador externo de Santalucía",
        }}
      />
      <p className="kicker">Independiente de ROM</p>
      <h1>Seguros</h1>
      <div className="measure stack" style={{ marginTop: "1.2rem" }}>
        <p>
          Ferran Gómez es colaborador externo de Santalucía. Explica qué cubre cada ramo —vida,
          decesos y hogar— para que cada persona decida con información. Esta actividad es
          independiente de ROM.
        </p>
        <p>
          Lleva años estudiando cómo se prepara una persona para lo que no controla. Mucha gente cuida
          el cuerpo, el trabajo y los vínculos, y deja la protección para más adelante. Le interesa que
          esa decisión se tome con información.
        </p>
      </div>

      <h2 style={{ marginTop: "2rem" }}>Qué cubre cada ramo</h2>
      <div className="grid-3" style={{ marginTop: "1rem" }}>
        {ramos.map((ramo) => (
          <article className="card" key={ramo.title}>
            <h3 className="card-title">{ramo.title}</h3>
            <p>{ramo.body}</p>
          </article>
        ))}
      </div>

      <div className="measure stack">
        <h2>Cómo trabaja</h2>
        <p>
          Escucha la situación, explica qué cubre cada ramo y si encaja. La decisión es de quien
          consulta. Trabaja en Cataluña, en castellano o català, y por videollamada en toda España.
        </p>
        <h2>Contacto</h2>
        <p>
          Si quieres consultarme algo sobre esta actividad, escríbeme e indícalo en el mensaje. Te
          respondo en 24 horas.
        </p>
        <p>
          <Link className="text-link" href="/trabaja-conmigo">
            Escríbeme
          </Link>
        </p>
        <p>
          ROM es otro proyecto, aparte de esto.{" "}
          <Link className="text-link" href="/">
            Conocer ROM
          </Link>
        </p>
      </div>
    </div>
  );
}
