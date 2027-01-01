import Link from "next/link";

export default function NotFound() {
  return (
    <div className="shell page">
      <p className="kicker">404</p>
      <h1>Esta página no está.</h1>
      <p className="hero-lede">El recorrido sigue en el Mapa y en el Diario.</p>
      <div className="cta-row">
        <Link className="btn btn-primary" href="/self-check">
          Hacer el Mapa ROM
        </Link>
        <Link className="btn btn-secondary" href="/">
          Inicio
        </Link>
      </div>
    </div>
  );
}
