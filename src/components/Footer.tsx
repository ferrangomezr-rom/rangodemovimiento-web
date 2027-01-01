import Link from "next/link";
import { SITE } from "@/lib/site";

export function Footer() {
  const year = new Date().getFullYear();
  return (
    <footer className="site-footer">
      <div className="shell footer-grid">
        <div className="footer-brand">
          <Link href="/" className="wordmark" aria-label="ROM, inicio">
            <span className="wordmark-mark">ROM</span>
          </Link>
          <p>{SITE.tagline}</p>
        </div>
        <div>
          <h2 className="footer-title">Herramientas</h2>
          <div className="footer-col">
            <Link href="/self-check">Mapa ROM</Link>
            <Link href="/diario-rom">Diario de Movimientos</Link>
            <Link href="/guia">Cómo funciona (guía)</Link>
          </div>
        </div>
        <div>
          <h2 className="footer-title">ROM</h2>
          <div className="footer-col">
            <Link href="/el-diario">Objetos físicos</Link>
            <Link href="/sobre-ferran">Sobre Ferran</Link>
            <Link href="/trabaja-conmigo">Escríbeme</Link>
            <Link href="/privacidad">Privacidad</Link>
          </div>
        </div>
        <div>
          <h2 className="footer-title">Newsletter</h2>
          <div className="footer-col">
            <p>Ensayos, proceso y cuaderno de campo.</p>
            <a href={SITE.substack} target="_blank" rel="noreferrer">
              Leer la newsletter
            </a>
            <div className="x-row">
              <a href={SITE.xFerran} target="_blank" rel="noreferrer">
                @ferrangomezr
              </a>
              <a href={SITE.xRom} target="_blank" rel="noreferrer">
                @ROMovimiento
              </a>
            </div>
          </div>
        </div>
      </div>
      <div className="shell footer-base">Ferran Gómez · {year}</div>
    </footer>
  );
}
