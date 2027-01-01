import type { Metadata } from "next";
import { shareMetadata } from "@/lib/share";
import Link from "next/link";
import { ObjectPreview } from "@/components/ObjectPreview";
import { WaitlistForm } from "@/components/WaitlistForm";

export const metadata: Metadata = {
  ...shareMetadata({
    title: "Diario ROM y Mapa en papel",
    description:
      "Propuestas en preparación: el Diario ROM mensual para el día a día, el Diario ROM anual para la historia del año y el Mapa ROM mensual.",
    path: "/el-diario",
  }),
};

const MENSUAL_PAGES = [
  {
    src: "/objetos/diario-rom-mensual-portada.webp",
    alt: "Portada del Diario ROM mensual: «Allá donde vayas, ROM te acompaña. Lo que pasa cada día. El mes se mira en el Mapa.»",
    label: "Portada",
  },
  {
    src: "/objetos/diario-rom-mensual-un-dia.webp",
    alt: "Diario ROM mensual, página de un día: cómo fue lo que elegiste ayer, qué pasó hoy y un movimiento para mañana.",
    label: "Un día",
  },
  {
    src: "/objetos/diario-rom-mensual-cerrar-mes.webp",
    alt: "Diario ROM mensual, página «Cerrar el mes».",
    label: "Cerrar el mes",
  },
];

const ANUAL_PAGES = [
  {
    src: "/objetos/diario-rom-anual-portada.webp",
    alt: "Cubierta del Diario ROM anual, en tela verde oscura: «Diario ROM · Un año».",
    label: "Cubierta",
  },
  {
    src: "/objetos/diario-rom-anual-indice.webp",
    alt: "Diario ROM anual, índice de movimientos de enero: un movimiento al día, en una línea.",
    label: "Índice de movimientos",
  },
  {
    src: "/objetos/diario-rom-anual-historia.webp",
    alt: "Diario ROM anual, «La historia de enero».",
    label: "La historia del mes",
  },
  {
    src: "/objetos/diario-rom-anual-doce-meses.webp",
    alt: "Diario ROM anual, «Los doce meses»: una frase por mes.",
    label: "Los doce meses",
  },
];

const MAPA_PAGES = [
  {
    src: "/objetos/mapa-rom-mensual-portada.webp",
    alt: "Portada del Mapa ROM mensual en tríptico: «MAPA ROM · Un mes. Ábrelo una vez por semana. Al final del mes, mira cómo ha cambiado.»",
    label: "Portada",
  },
  {
    src: "/objetos/mapa-rom-mensual-interior.webp",
    alt: "Interior del Mapa ROM mensual en tríptico: cómo estás cada semana, qué se repite y qué se conecta, y un movimiento cada semana.",
    label: "Interior",
  },
];

export default function ObjetosPage() {
  return (
    <div className="shell page">
      <p className="kicker">Objetos físicos · propuestas en preparación</p>
      <h1>El Diario ROM, en papel.</h1>
      <p className="hero-lede">
        Dos diarios y un mapa para el mes. El mensual es para escribir el día a día. El anual guarda
        la historia del año. El Mapa se abre una vez por semana.
      </p>
      <p className="section-lead" style={{ marginTop: "1rem" }}>
        Son propuestas todavía sin imprimir: no están a la venta. Mientras tanto, el Mapa y el Diario
        ya se usan en pantalla.
      </p>

      <ol className="paper-rhythm" aria-label="Cómo encajan durante un mes">
        <li>
          <span>Cada día</span>
          <strong>Diario mensual</strong>
          <p>Escribes lo que pasó y eliges un movimiento.</p>
        </li>
        <li>
          <span>Cada semana</span>
          <strong>Mapa mensual</strong>
          <p>Miras cómo estás en cada dimensión y eliges un movimiento para la semana.</p>
        </li>
        <li>
          <span>Al cerrar el mes</span>
          <strong>Mapa y Diario anual</strong>
          <p>Cierras el mes en el Mapa. En el anual pasas los movimientos que quieras recordar y cuentas la historia del mes.</p>
        </li>
        <li>
          <span>Al cerrar el año</span>
          <strong>Diario anual</strong>
          <p>Los doce meses juntos: qué cambió, qué conservas y la historia de tu año.</p>
        </li>
      </ol>

      <article className="object-preview">
        <div className="object-copy">
          <p className="status">Propuesta · A5 · 48 páginas</p>
          <h2>Diario ROM mensual</h2>
          <p>
            Para escribir el día a día. Cada día, 30 segundos para ver cómo fue el movimiento de ayer
            —me dio energía, igual o me drenó—, unas líneas sobre hoy y un movimiento para mañana. Al
            final, «Cerrar el mes».
          </p>
          <p className="caption">
            No es una agenda: no hace falta escribir todos los días. Vuelve, no acumules.
          </p>
        </div>
        <ObjectPreview title="Diario ROM mensual" pages={MENSUAL_PAGES} />
      </article>

      <article className="object-preview">
        <div className="object-copy">
          <p className="status">Propuesta · A5 · 64 páginas</p>
          <h2>Diario ROM anual</h2>
          <p>
            La historia de un año: 12 meses, 365 movimientos. Cada mes tiene cuatro páginas: abrir el
            mes, un índice con un movimiento al día en una línea, la historia del mes y notas. Puedes
            usarlo junto al mensual o solo.
          </p>
          <p className="caption">Cubierta de tela, lomo con el título y cinta de registro.</p>
        </div>
        <ObjectPreview title="Diario ROM anual" pages={ANUAL_PAGES} />
      </article>

      <article className="object-preview object-preview-wide">
        <div className="object-copy">
          <p className="status">Propuesta · tríptico A3</p>
          <h2>Mapa ROM mensual</h2>
          <p>
            Una hoja para el mes, en tres pasos: observar cómo estás cada semana, comprender qué se
            repite y qué se conecta, y elegir un movimiento cada semana. Al cerrar el mes, miras cómo
            ha cambiado.
          </p>
          <p className="caption">
            Portada e interior de la propuesta. No es una puntuación ni un diagnóstico.
          </p>
        </div>
        <ObjectPreview title="Mapa ROM mensual" pages={MAPA_PAGES} />
      </article>

      <section className="stack" style={{ marginTop: "2rem" }}>
        <h2>Mientras tanto</h2>
        <p className="section-lead">El Mapa y el Diario ya se usan en este dispositivo.</p>
        <div className="link-row">
          <Link className="text-link" href="/self-check">
            Hacer el Mapa ROM
          </Link>
          <Link className="text-link" href="/diario-rom#hoy">
            Ir a Hoy en el Diario
          </Link>
        </div>
      </section>

      <section className="stack" style={{ marginTop: "2.4rem", maxWidth: "40rem" }}>
        <h2>Aviso de la primera edición</h2>
        <p className="section-lead">Si quieres que te avise cuando salga, deja tu email.</p>
        <div style={{ marginTop: "1rem" }}>
          <WaitlistForm />
        </div>
      </section>
    </div>
  );
}
