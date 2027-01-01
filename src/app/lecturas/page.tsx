import type { Metadata } from "next";
import { shareMetadata } from "@/lib/share";
import Link from "next/link";
import { LECTURAS, lecturaDimension } from "@/lib/lecturas";

export const metadata: Metadata = {
  ...shareMetadata({ title: "Lecturas", description: "Lecturas para después de mirar el Mapa ROM. Sirven para comprender mejor lo que viste y volver a elegir un movimiento.", path: "/lecturas" }),
};

function MapInvite() {
  return (
    <div className="lecturas-invite">
      <Link className="btn btn-primary" href="/self-check">
        Mirar mi Mapa (2 minutos)
      </Link>
      <p>No esperes a tener tiempo. Marca dónde estás hoy y elige un movimiento.</p>
    </div>
  );
}

export default function LecturasPage() {
  return (
    <article className="shell page guia lecturas">
      <p className="kicker">Lecturas</p>
      <h1>Después de mirar el Mapa.</h1>
      <p className="hero-lede">
        Estas lecturas sirven después de mirar el Mapa, no antes. Empieza por los 2 minutos.
      </p>
      <MapInvite />

      {LECTURAS.map((group) => {
        const dimension = lecturaDimension(group);
        return (
          <section key={group.dimensionId} className="lecturas-group" aria-labelledby={`lectura-${group.dimensionId}`}>
            <p className="kicker">{dimension.es.text}</p>
            <h2 id={`lectura-${group.dimensionId}`}>{dimension.es.name}</h2>
            <p>{group.lead}</p>
            <ol className="lecturas-list">
              {group.readings.map((reading) => (
                <li key={reading.href}>
                  <h3>
                    <a href={reading.href} target="_blank" rel="noreferrer">
                      {reading.title}
                    </a>
                  </h3>
                  <p className="lecturas-author">{reading.author}</p>
                  <p>{reading.use}</p>
                </li>
              ))}
            </ol>
            <MapInvite />
          </section>
        );
      })}

      <section className="lecturas-close" aria-labelledby="lecturas-cierre">
        <h2 id="lecturas-cierre">Esto no sustituye al Mapa. Sirve para usarlo mejor.</h2>
        <MapInvite />
      </section>
    </article>
  );
}
