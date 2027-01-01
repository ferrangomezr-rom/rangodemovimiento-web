import type { Metadata } from "next";
import { shareMetadata } from "@/lib/share";
import Link from "next/link";

export const metadata: Metadata = {
  ...shareMetadata({ title: "ROMAI", description: "ROMAI está en pausa en esta versión de ROM.", path: "/rom-coach" }),
  robots: { index: false, follow: false },
};

export default function RomCoachPage() {
  return (
    <div className="shell page">
      <div className="measure">
        <p className="kicker">Opcional</p>
        <h1>ROMAI</h1>
        <div className="stack" style={{ marginTop: "1.2rem" }}>
          <p>
            En esta versión, ROMAI está en pausa. Es un apoyo del Mapa, no una pieza del recorrido.
          </p>
          <p>El Mapa y el Diario funcionan enteros en este dispositivo.</p>
        </div>
        <div className="cta-row">
          <Link className="btn btn-primary" href="/self-check">
            Hacer el Mapa ROM
          </Link>
          <Link className="btn btn-secondary" href="/diario-rom">
            Abrir el Diario de Movimientos
          </Link>
        </div>
      </div>
    </div>
  );
}
